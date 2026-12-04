const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const fsp=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const vm=require('node:vm');
let sharp;try{sharp=require('sharp')}catch{}
class AppError extends Error{constructor(message,status){super(message);this.status=status;}}
test('real logo upload converts image, serves bytes, rejects invalid files and traversal',{skip:!sharp},async()=>{
 const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'kchord-logo-'));
 try{
  const source=fs.readFileSync(path.join(__dirname,'../src/features/settings/logoStorage.js'),'utf8').replace(/^import .*?;\s*$/gm,'').replace(/export /g,'');
  const storage=vm.runInNewContext(source+'\n({storeCompanyLogo,readCompanyLogo})',{...fsp,path,sharp,AppError,randomUUID:require('node:crypto').randomUUID,process:{cwd:()=>dir},Buffer});
  const png=await sharp({create:{width:1500,height:500,channels:3,background:'#aaa'}}).png().toBuffer();
  const url=await storage.storeCompanyLogo(new File([png],'logo.png',{type:'image/png'}));
  assert.match(url,/^\/api\/company\/logo\/[a-f0-9-]+\.png$/);
  const name=path.basename(url), bytes=await storage.readCompanyLogo(name), metadata=await sharp(bytes).metadata();
  assert.equal(metadata.width,1200);assert.equal(metadata.height,400);assert.equal(metadata.format,'png');
  assert.equal(await storage.readCompanyLogo('../secret.png'),null);
  assert.equal(await storage.readCompanyLogo('00000000-0000-0000-0000-000000000000.png'),null);
  await assert.rejects(storage.storeCompanyLogo(new File(['not an image'],'fake.png',{type:'image/png'})),/Invalid or unsupported/);
  await assert.rejects(storage.storeCompanyLogo(new File(['test'],'fake.svg',{type:'image/svg+xml'})),/Choose a PNG/);
  await assert.rejects(storage.storeCompanyLogo(new File([Buffer.alloc(5*1024*1024+1)],'too-large.png',{type:'image/png'})),/under 5 MB/);
 }finally{await fsp.rm(dir,{recursive:true,force:true});}
});
