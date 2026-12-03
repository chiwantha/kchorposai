// Node 22.13+: offline regression checks against a SQLite compatibility copy of the MariaDB demo data.
// Not a substitute for a real MariaDB integration test.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {DatabaseSync} = require('node:sqlite');
const root = path.join(__dirname,'..');
const dump = fs.readFileSync(path.join(root,'db/kchordpos.sql'),'utf8');
function fixture(){
 const db = new DatabaseSync(':memory:');
 for(const match of dump.matchAll(/CREATE TABLE `([^`]+)` \(([\s\S]*?)\)\s*(?:ENGINE|;)/g)){
  const [,table,body]=match;
  if(table==='vw_item_bom_costs')continue;
  const fields=[...body.matchAll(/^\s*`([^`]+)`\s+([^\n]+)/gm)].map(([,name,type])=>`\`${name}\` ${/^(int|bigint|tinyint|decimal)/.test(type)?'NUMERIC':'TEXT'}`);
  if(table==='job_header')fields.push('payment_state TEXT');
  if(table==='trn_payments')fields.push('request_key TEXT');
  db.exec(`CREATE TABLE \`${table}\` (${fields.join(',')})`);
 }
 for(const match of dump.matchAll(/^INSERT INTO [\s\S]*?;$/gm))db.exec(match[0]);
 // SQLite ignores MySQL defaults in this compatibility copy, restore the handful used in reporting.
 for(const table of ['inv_details','stock_movements','job_items','ord_items','stock_items_serials','mst_items','customers','mst_brand','mst_category','mst_warranty','mst_suppliers','emp_master','grn_header','adj_header']){
  if(db.prepare(`PRAGMA table_info(\`${table}\`)`).all().some(x=>x.name==='state')) db.exec(`UPDATE \`${table}\` SET state=1 WHERE state IS NULL`);
 }
 db.function('DATE_FORMAT',(v,f)=>v==null?null:f==='%H:%i'?String(v).slice(11,16):String(v).slice(0,10));
 db.function('CONCAT_WS',{varargs:true},(sep,...xs)=>xs.filter(x=>x!=null).join(sep));
 db.function('GREATEST',{varargs:true},(...xs)=>Math.max(...xs));
 db.function('CURDATE',()=> '2026-12-03');
 db.function('CONCAT',{varargs:true},(...xs)=>xs.some(x=>x===null)?null:xs.join(''));
 return db;
}
function moduleExports(relative, bindings, names) {
 const code=fs.readFileSync(path.join(root,relative),'utf8').replace(/^import .*?;\s*$/gm,'').replace(/export /g,'');
 return vm.runInNewContext(code+`\n({${names.join(',')}})`,bindings);
}
const ledger=moduleExports('src/features/payments/invoiceLedger.js',{},['invoicePaymentPredicate','invoicePaidSql','invoiceBalanceSql','invoiceStatusSql','invoiceLedger','moneyUnits']);
function sqlAdapter(db,sqls=[]) {
 return {execute:async(sql,args=[])=>{sqls.push(sql);sql=sql.replace(/GROUP_CONCAT\(\s*DISTINCT p\.payment_method\s+ORDER BY p\.payment_method\s+SEPARATOR ', '\s*\)/g,'GROUP_CONCAT(DISTINCT p.payment_method)');return [db.prepare(sql).all(...args)];}};
}
function loadReport(db,session={user:{role:1}}){
 const sqls=[];
 const adapter=sqlAdapter(db,sqls);
 const connection={...adapter,query:async()=>{},beginTransaction:async()=>db.exec('BEGIN'),commit:async()=>db.exec('COMMIT'),rollback:async()=>db.exec('ROLLBACK'),release:()=>{}};
 const pool={getConnection:async()=>connection};
 const {GET}=moduleExports('src/app/api/admin/reports/sales/route.js',{...ledger,pool,auth:async()=>session,NextResponse:{json:(body,options)=>({body,status:options?.status??200})},process:{env:{REPORT_LOCAL_OFFSET_MINUTES:'0'}},URL,console},['GET']);
 return {GET,sqls};
}
test('fresh demo database preserves original credit amounts at issuance and reconciles expense/stock ledgers',()=>{
 const db=fixture();
 const result=db.prepare(`SELECT h.id FROM inv_header h WHERE h.doc_type='INVOICE' AND h.state='ACTIVE' AND ABS(h.net_total-h.credit_amount-COALESCE((SELECT SUM(CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END) FROM trn_payments p WHERE p.state=1 AND p.created_at<=h.created_at AND ((p.reference='INV' AND p.reference_id=h.id) OR (h.reference IN ('JOB','ORD') AND p.reference=h.reference AND p.reference_id=h.reference_id))),0))>0.00001`).all();
 assert.equal(result.length,0);
 assert.ok(db.prepare("SELECT COUNT(*) n FROM inv_header WHERE settlement='CREDIT' AND payment_state='PAID' AND credit_amount>0").get().n>0);
 const statusMismatches=db.prepare(`SELECT h.id FROM inv_header h WHERE h.doc_type='INVOICE' AND h.state='ACTIVE' AND h.payment_state<>CASE WHEN COALESCE((SELECT SUM(CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END) FROM trn_payments p WHERE p.state=1 AND ((p.reference='INV' AND p.reference_id=h.id) OR (h.reference IN ('JOB','ORD') AND p.reference=h.reference AND p.reference_id=h.reference_id))),0)>=h.net_total THEN 'PAID' WHEN COALESCE((SELECT SUM(CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END) FROM trn_payments p WHERE p.state=1 AND ((p.reference='INV' AND p.reference_id=h.id) OR (h.reference IN ('JOB','ORD') AND p.reference=h.reference AND p.reference_id=h.reference_id))),0)>0 THEN 'PARTIAL' ELSE 'UNPAID' END`).all();
 assert.equal(statusMismatches.length,0);
 assert.equal(db.prepare(`SELECT COUNT(*) n FROM trn_expenses e WHERE ABS(CASE WHEN e.state='ACTIVE' THEN e.amount ELSE 0 END - COALESCE((SELECT SUM(p.amount) FROM trn_payments p WHERE p.state=1 AND p.reference='EXP' AND p.reference_id=e.id AND p.type='OUT'),0))>0.00001`).get().n,0);
 assert.equal(db.prepare(`SELECT COUNT(*) n FROM stock s WHERE ABS(s.quantity-COALESCE((SELECT SUM(CASE WHEN m.type='IN' THEN m.quantity ELSE -m.quantity END) FROM stock_movements m WHERE m.item_id=s.item_id AND m.state=1),0))>0.00001`).get().n,0);
 assert.equal(db.prepare(`SELECT COUNT(*) n FROM stock s JOIN mst_items m ON m.id=s.item_id WHERE m.is_serial=1 AND s.quantity<>(SELECT COUNT(*) FROM stock_items_serials z WHERE z.item_id=s.item_id AND z.stock=1)`).get().n,0);
 db.close();
});
for(const [from,to] of [['2026-11-20','2026-12-03'],['2026-12-03','2026-12-03']])test(`sales report SQL executes with demo schema: ${from} to ${to}`,async()=>{
 const db=fixture(),{GET,sqls}=loadReport(db);
 const response=await GET({url:`http://localhost/api/admin/reports/sales?from=${from}&to=${to}`});
 assert.equal(response.status,200);assert.equal(sqls.length,10);
 const summary=response.body.summary;
 const expected=db.prepare(`SELECT COUNT(*) n, SUM(net_total) net, SUM(MAX(0,h.net_total-COALESCE((SELECT SUM(CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END) FROM trn_payments p WHERE p.state=1 AND ((p.reference='INV' AND p.reference_id=h.id) OR (h.reference IN ('JOB','ORD') AND p.reference=h.reference AND p.reference_id=h.reference_id))),0))) outstanding FROM inv_header h WHERE state='ACTIVE' AND doc_type='INVOICE' AND DATE(date) BETWEEN ? AND ?`).get(from,to);
 const expenses=db.prepare(`SELECT SUM(amount) n FROM trn_expenses WHERE state='ACTIVE' AND DATE(created_at) BETWEEN ? AND ?`).get(from,to).n;
 assert.equal(summary.invoiceCount,expected.n);assert.equal(summary.netInvoiced,expected.net);assert.equal(summary.outstanding,expected.outstanding);assert.equal(summary.expenses,expenses);assert.ok(summary.expenses>0);assert.ok(summary.costOfSale>0);assert.ok(summary.outstanding>0);assert.equal(summary.profit,summary.revenue-summary.costOfSale-summary.expenses);
 db.close();
});

// Execute the real reset repository against a populated SQLite compatibility copy.
function loadSettingsRepository(db) {
 const code=fs.readFileSync(path.join(root,'src/features/settings/repository.js'),'utf8').replace(/^import .*?;\s*$/gm,'').replace(/export /g,'');
 const adapter={execute:async(sql,args=[])=>{
   const result=db.prepare(sql).run(...args);
   return [{affectedRows:Number(result.changes)}];
 }};
 return {...vm.runInNewContext(code+'\n({RESET_TABLES,clearBusinessData})',{pool:adapter,CompanyData:{},COMPANY_FIELDS:[]}),adapter};
}
test('reset deletes every known business table in foreign-key-safe order and preserves only company and root identity',async()=>{
 const db=fixture();
 const {RESET_TABLES,clearBusinessData,adapter}=loadSettingsRepository(db);
 const ordered=Array.from(RESET_TABLES).concat(['emp_users','emp_master','emp_designation']);
 const tableNames=db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);
 assert.deepEqual([...ordered,'mst_company'].sort(),tableNames.sort());
 for(const match of dump.matchAll(/ALTER TABLE `([^`]+)`\s+ADD CONSTRAINT [\s\S]*?;/g)){
   const child=match[1];
   for(const fk of match[0].matchAll(/REFERENCES `([^`]+)`/g)){
      if(child!==fk[1])assert.ok(ordered.indexOf(child)<ordered.indexOf(fk[1]),`${child} must precede ${fk[1]}`);
   }
 }
 const before=db.prepare('SELECT * FROM mst_company').all();
 const adminBefore=db.prepare('SELECT * FROM emp_users WHERE id=1').get();
 db.exec('BEGIN');
 await clearBusinessData({user_id:1,emp_id:1,designation_id:1},adapter);
 // Verify complete rollback is possible; DELETE does not implicitly commit.
 db.exec('ROLLBACK');
 assert.equal(db.prepare('SELECT COUNT(*) n FROM inv_header').get().n,241);
 db.exec('BEGIN');
 await clearBusinessData({user_id:1,emp_id:1,designation_id:1},adapter);
 db.exec('COMMIT');
 for(const t of RESET_TABLES) assert.equal(db.prepare(`SELECT COUNT(*) n FROM \`${t}\``).get().n,0,t);
 assert.deepEqual(db.prepare('SELECT * FROM mst_company').all(),before);
 assert.deepEqual(db.prepare('SELECT * FROM emp_users').all(),[adminBefore]);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM emp_master WHERE id=1 AND created_by=1').get().n,1);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM emp_master').get().n,1);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM emp_designation').get().n,1);
 db.close();
});

test('payment after report end changes current invoice status without changing historic collections or original credit',async()=>{
 const db=fixture(), {GET}=loadReport(db);
 const date='2026-11-20'; const url=`http://localhost/api/admin/reports/sales?from=${date}&to=${date}`;
 const before=(await GET({url})).body;
 const row=before.invoices.find(x=>x.balance>0 && x.settlement==='CREDIT');
 assert.ok(row,'fixture must contain an outstanding old invoice');
 const headerBefore=db.prepare('SELECT * FROM inv_header WHERE id=?').get(row.id);
 db.prepare("INSERT INTO trn_payments(id,reference,reference_id,type,payment_method,amount,created_at,state) VALUES(99999,'INV',?,'IN','CASH',?,'2026-12-03 23:59:00',1)").run(row.id,row.balance);
 db.prepare("UPDATE inv_header SET payment_state='PAID' WHERE id=?").run(row.id);
 const after=(await GET({url})).body;
 const settled=after.invoices.find(x=>x.id===row.id);
 assert.equal(settled.paymentState,'PAID');assert.equal(settled.balance,0);assert.equal(settled.paid,settled.net);
 assert.equal(after.summary.totalCollected,before.summary.totalCollected);assert.equal(after.summary.netInvoiced,before.summary.netInvoiced);assert.equal(after.summary.creditIssued,before.summary.creditIssued);
 assert.equal(after.summary.outstanding,before.summary.outstanding-row.balance);
 assert.deepEqual({...db.prepare('SELECT * FROM inv_header WHERE id=?').get(row.id)},{...headerBefore,payment_state:'PAID'});
 const repo=moduleExports('src/features/payments/repository.js',{...ledger,pool:sqlAdapter(db)},['getOutstandingInvoices','getInvoicePaymentTotal']);
 assert.ok(!(await repo.getOutstandingInvoices()).some(x=>x.id===row.id));assert.equal(await repo.getInvoicePaymentTotal(row.id),settled.net);
 const invRepo=moduleExports('src/features/invoices/repository.js',{...ledger,pool:sqlAdapter(db)},['getRptInvoiceList']);
 const list=(await invRepo.getRptInvoiceList({fromDate:date,toDate:date})).RptInvList;
 assert.equal(list.find(x=>x.id===row.id).payment_state,'PAID');assert.equal(list.find(x=>x.id===row.id).balance,0);
 db.close();
});

test('all active credit balances, report statuses and outstanding list reconcile, including linked advances',async()=>{
 const db=fixture(),{GET}=loadReport(db);
 const result=(await GET({url:'http://localhost/api/admin/reports/sales?from=2026-11-20&to=2026-12-03'})).body;
 const repo=moduleExports('src/features/payments/repository.js',{...ledger,pool:sqlAdapter(db)},['getOutstandingInvoices']);
 const rows=await repo.getOutstandingInvoices();
 const outstanding=result.invoices.filter(x=>x.settlement==='CREDIT'&&x.balance>0);
 assert.equal(rows.length,outstanding.length);
 for(const r of rows){const x=outstanding.find(x=>x.id===r.id);assert.ok(x);assert.equal(r.balance,x.balance);assert.equal(r.paid,x.paid);assert.equal(r.payment_state,x.paymentState);}
 assert.equal(result.summary.paymentStateMismatches,0);
 const jobRepo=moduleExports('src/features/jobs/repository.js',{...ledger,pool:sqlAdapter(db)},['getRptJobList']);
 const ordRepo=moduleExports('src/features/orders/repository.js',{...ledger,pool:sqlAdapter(db)},['getRptOrderist']);
 const range={fromDate:'2026-11-20',toDate:'2026-12-03'};
 const jobs=(await jobRepo.getRptJobList(range)).RptJobList, orders=(await ordRepo.getRptOrderist(range)).RptOrderList;
 for(const inv of result.invoices.filter(x=>x.source==='JOB'||x.source==='ORDER')){
   const row=(inv.source==='JOB'?jobs:orders).find(x=>x.id===inv.referenceId);assert.ok(row);
   if(inv.source==='JOB')assert.ok(row.state.startsWith(inv.paymentState+' - '));else assert.equal(row.settlement,inv.paymentState);
 }
 db.close();
});

test('report flags inconsistent stored payment state, keeps receipt history unchanged and rejects unauthenticated requests',async()=>{
 const db=fixture();const {GET}=loadReport(db);
 const url='http://localhost/api/admin/reports/sales?from=2026-11-20&to=2026-12-03';
 const [[paid]]= [db.prepare("SELECT id FROM inv_header WHERE doc_type='INVOICE' AND state='ACTIVE' AND settlement='CREDIT' AND payment_state='PAID' LIMIT 1").all()];
 db.prepare("UPDATE inv_header SET payment_state='UNPAID' WHERE id=?").run(paid.id);
 const result=await GET({url}); const row=result.body.invoices.find(x=>x.id===paid.id);
 assert.equal(row.paymentState,'PAID');assert.equal(row.paymentStateMismatch,true);assert.equal(result.body.summary.paymentStateMismatches,1);
 assert.equal(db.prepare('SELECT payment_state FROM inv_header WHERE id=?').get(paid.id).payment_state,'UNPAID');
 assert.equal((await loadReport(db,null).GET({url})).status,401);assert.equal((await loadReport(db,{user:{role:0}}).GET({url})).status,403);
 db.close();
});

test('actual credit service and shared repository settle a linked invoice; reports see the result and all other header fields stay unchanged',async()=>{
 const db=fixture();
 const repo=moduleExports('src/features/payments/repository.js',{...ledger,pool:sqlAdapter(db)},['getOutstandingInvoices','getInvoicePaymentTotal']);
 const row=(await repo.getOutstandingInvoices()).find(x=>x.balance>0&&db.prepare("SELECT reference FROM inv_header WHERE id=?").get(x.id).reference==='ORD');
 assert.ok(row);
 const before={...db.prepare('SELECT * FROM inv_header WHERE id=?').get(row.id)};
 const originalOrder={...db.prepare('SELECT * FROM ord_header WHERE id=?').get(before.reference_id)};
 const adapter=sqlAdapter(db);
 const connection={...adapter,beginTransaction:async()=>db.exec('BEGIN'),commit:async()=>db.exec('COMMIT'),rollback:async()=>db.exec('ROLLBACK'),release:()=>{},execute:async(sql,args=[])=>{
   if(sql.startsWith('INSERT INTO trn_payments')){const id=db.prepare('SELECT MAX(id)+1 id FROM trn_payments').get().id;db.prepare("INSERT INTO trn_payments(id,reference,reference_id,type,payment_method,amount,card_type,card_digits,receipt_no,note,request_key,created_at,state) VALUES(?,'INV',?,'IN',?,?,?,?,?,?,?,'2026-12-03 23:59:00',1)").run(id,...args);return [{insertId:id}];}
   if(sql.startsWith('UPDATE inv_header')){assert.equal(sql,'UPDATE inv_header SET payment_state=? WHERE id=?');return [{affectedRows:db.prepare(sql).run(...args).changes}];}
   return adapter.execute(sql.replace(/ FOR UPDATE$/,''),args);
 }};
 class AppError extends Error {constructor(message,status){super(message);this.status=status;}}
 const svc=moduleExports('src/features/payments/service.js',{...ledger,units:ledger.moneyUnits,...repo,pool:{getConnection:async()=>connection},AppError},['createCreditPayment']);
 const request={invoiceId:row.id,amount:String(row.balance),paymentMethod:'CASH',requestId:'regression-payment-0001'};
 const result=await svc.createCreditPayment(request);assert.equal(result.paymentState,'PAID');assert.equal(result.balance,0);
 const again=await svc.createCreditPayment(request);assert.equal(result.paymentId,again.paymentId);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM trn_payments WHERE request_key=?').get(request.requestId).n,1);
 assert.deepEqual({...db.prepare('SELECT * FROM inv_header WHERE id=?').get(row.id)},{...before,payment_state:'PAID'});
 assert.deepEqual({...db.prepare('SELECT * FROM ord_header WHERE id=?').get(before.reference_id)},originalOrder);
 const report=(await loadReport(db).GET({url:'http://localhost/api/admin/reports/sales?from=2026-11-20&to=2026-12-03'})).body;
 assert.equal(report.invoices.find(x=>x.id===row.id).paymentState,'PAID');
 assert.equal(report.invoices.find(x=>x.id===row.id).balance,0);
 assert.ok(!(await repo.getOutstandingInvoices()).some(x=>x.id===row.id));
 db.close();
});
