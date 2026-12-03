// Dependency-free unit tests: execute the actual service modules with mocked DBs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function load(file, imports) {
  let code = fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  code = code.replace(/^import\s+(.+?)\s+from\s+"([^"]+)";\s*$/gm,(_, names, mod)=>`const ${names.replace(/\s+as\s+/g,": ")} = imports[${JSON.stringify(mod)}];`);
  const names=[];
  code=code.replace(/export\s+(async function|function|const)\s+(\w+)/g,(_,kind,name)=>{names.push(name);return `${kind} ${name}`;});
  return vm.runInNewContext(`${code}\n({${names.join(',')}})`,{imports,console});
}
class AppError extends Error {constructor(msg,status){super(msg);this.status=status;}}
const errors={'@/lib/error-handling':{AppError}};
test('BOM uses material quantities, fractional units, and computed cost',async()=>{
  const calls=[];const bom=load('src/features/inventory/stock/bom.js',{...errors,'./repository':{updateStock:async x=>calls.push(x),insertMovement:async x=>calls.push(x)}});
  const db={execute:async sql=>sql.includes('FROM mst_items WHERE')?[[{id:404,name:'Bundle',type:'P',cost:0,is_bom:1,is_serial:0,state:1}]]:[[{itemId:401,quantity:'2',cost:'30',type:'P',state:1,is_bom:0,is_serial:0},{itemId:403,quantity:'0.5',cost:'40',type:'P',state:1,is_bom:0,is_serial:0}]]};
  const resolved=await bom.resolveSaleItem({itemId:404,quantity:3},db);assert.equal(resolved.cost,80);await bom.consumeSaleItem(resolved,'INV',99,db);assert.equal(calls.length,4);assert.equal(calls[0].quantity,6);assert.equal(calls[2].quantity,1.5);assert.equal(calls[3].reference,'INV');assert.ok(calls.every(c=>c.itemId!==404));
});
test('reversal uses historical stock movements, not current recipes',async()=>{
  const calls=[];const bom=load('src/features/inventory/stock/bom.js',{...errors,'./repository':{updateStock:async x=>calls.push(x),insertMovement:async x=>calls.push(x)}});
  await bom.reverseSaleStock('JOB',123,{execute:async (sql,args)=>{assert.match(sql,/stock_movements/);assert.equal(args[0],'JOB');return [[{itemId:401,quantity:'2.5'}]];}});assert.equal(calls[0].type,'IN');assert.equal(calls[0].quantity,'2.5');assert.equal(calls[1].referenceId,123);
});
const ledger = load("src/features/payments/invoiceLedger.js",{});
function paymentFixture(initialPaid=200) {
  let paid=initialPaid, state=paid?'PARTIAL':'UNPAID', requests=new Map(), updates=[], rollback=0;
  const db={beginTransaction:async()=>{},commit:async()=>{},rollback:async()=>{rollback++},release:()=>{},execute:async(sql,args)=>{
    if(sql.startsWith('SELECT * FROM inv_header'))return [[{id:1,doc_type:'INVOICE',state:'ACTIVE',settlement:'CREDIT',payment_state:state,net_total:'1000',inv_no:'INV-1'}]];
    if(sql.includes('WHERE request_key'))return [[requests.get(args[0])].filter(Boolean)];
    if(sql.startsWith('INSERT INTO trn_payments')){const id=requests.size+1;requests.set(args[7],{id,reference:'INV',reference_id:args[0],payment_method:args[1],amount:args[2]});paid+=Number(args[2]);return [{insertId:id}];}
    if(sql.startsWith('UPDATE inv_header')){assert.equal(sql,'UPDATE inv_header SET payment_state=? WHERE id=?');updates.push(args);state=args[0];return [{affectedRows:1}];}
    throw Error(sql);
  }};
  const service=load('src/features/payments/service.js',{...errors,'@/lib/db':{getConnection:async()=>db},'./repository':{getOutstandingInvoices:async()=>[],getInvoicePaymentTotal:async()=>paid},'./invoiceLedger':ledger});
  return {service,updates,requests,getRollback:()=>rollback};
}
const request=(amount,requestId='1234567890123456')=>({invoiceId:1,amount,paymentMethod:'CASH',requestId});
test('partial and final payments update only invoice header; retry does not add payment',async()=>{
  const f=paymentFixture();let r=await f.service.createCreditPayment(request('300'));assert.equal(r.balance,500);assert.equal(r.paymentState,'PARTIAL');r=await f.service.createCreditPayment(request('300'));assert.equal(f.requests.size,1);assert.equal(r.balance,500);r=await f.service.createCreditPayment(request('500','abcdefghijklmnop'));assert.equal(r.balance,0);assert.equal(r.paymentState,'PAID');assert.equal(f.updates.length,2);assert.deepEqual(Array.from(f.updates[0]),['PARTIAL',1]);assert.deepEqual(Array.from(f.updates[1]),['PAID',1]);
});
test('overpayment is rejected and rolled back',async()=>{const f=paymentFixture();await assert.rejects(f.service.createCreditPayment(request('801')),/exceeds/);assert.equal(f.requests.size,0);assert.equal(f.getRollback(),1);});
test('unpaid invoice moves to partial after first payment',async()=>{const f=paymentFixture(0);const r=await f.service.createCreditPayment(request('100'));assert.equal(r.paymentState,'PARTIAL');assert.equal(r.balance,900);});

function resetFixture({designation='Root',passwordOK=true,fail=false,active=true}={}) {
 const calls=[];
 const db={beginTransaction:async()=>calls.push('begin'),commit:async()=>calls.push('commit'),rollback:async()=>calls.push('rollback'),release:()=>calls.push('release')};
 const service=load('src/features/settings/service.js',{
  ...errors,'@/lib/db':{getConnection:async()=>db},bcrypt:{compare:async()=>passwordOK},'@/constant/Company':{COMPANY_FIELDS:[]},
  './repository':{getCompanySettings:async()=>({}),saveCompanySettings:async()=>{},findActiveAdmin:async()=>active?{designation,password:'mock'}:null,clearBusinessData:async()=>{calls.push('delete');if(fail)throw Error('DB error');return {inv_header:1};}}
 });
 return {service,calls};
}
test('root reset requires confirmation and password, then commits once',async()=>{
 const f=resetFixture();
 await assert.rejects(f.service.resetDatabase({}, {confirmation:'no',password:'x'}),/Type RESET/);
 assert.equal(f.calls.length,0);
 const r=await f.service.resetDatabase({}, {confirmation:'RESET',password:'x'});
 assert.equal(r.success,true);assert.deepEqual(f.calls,['begin','delete','commit','release']);
});
test('reset denies non-root, inactive users and bad passwords before deletion',async()=>{
 for(const options of [{designation:'Admin'},{active:false},{passwordOK:false}]){
  const f=resetFixture(options);
  await assert.rejects(f.service.resetDatabase({}, {confirmation:'RESET',password:'x'}));
  assert.deepEqual(f.calls,['begin','rollback','release']);
 }
});
test('failed reset rolls back the transaction',async()=>{
 const f=resetFixture({fail:true});
 await assert.rejects(f.service.resetDatabase({}, {confirmation:'RESET',password:'x'}),/DB error/);
 assert.deepEqual(f.calls,['begin','delete','rollback','release']);
});

test('payment calculations preserve database four-decimal precision',()=>{
 assert.equal(ledger.invoiceLedger('10.0001','10').balance,0.0001);
 assert.equal(ledger.invoiceLedger('10.0001','10').paymentState,'PARTIAL');
 assert.equal(ledger.invoiceLedger('0.3',0.1+0.2).paymentState,'PAID');
 assert.equal(ledger.invoiceLedger('0.0000','0.0000').paymentState,'PAID');
});
