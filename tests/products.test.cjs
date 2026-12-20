const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/../console.html','utf8');
const env={productId:'zoumourd',repo:'tarekdev33-ops/zoumourd-mobile-updates'};
vm.runInNewContext(script.slice(script.indexOf('function readFeed('),script.indexOf('function load(s)')),env);
test('legacy Zoumourd feed survives roundtrip and new audience options persist',()=>{
 const times={startsAt:1700000000000,endsAt:1700100000000};
 const old={schemaVersion:1,revision:8,serverTime:0,announcements:[{id:'one',title:'زمرد',body:'خبر',imagePath:'public-assets/example/image.webp',...times}],appearance:{enabled:true,mode:'image',target:'logo',color:'#AB1234',imagePath:'public-assets/demo/image.png',...times}};
 const local=env.readFeed(old);local.notices[0].repeatDays=3;
 const saved=env.writeFeed(local);
 assert.equal(env.readFeed(saved).notices[0].repeatDays,3);
 delete saved.appearance.dashboard;delete saved.announcements[0].dashboard;
 assert.deepEqual(JSON.parse(JSON.stringify(saved)),old);
 local.notices[0].imageUrl='https://invalid.invalid/one';
 assert.throws(()=>env.writeFeed(local));
});
test('catalogs and template files are scoped by product and repository',()=>{
 const paths=new Set();
 for(const productId of ['contractor','stores','resto','zoumourd']){
 const context={productId};
 vm.runInNewContext(script.slice(script.indexOf('function printPath('),script.indexOf('async function github(method')),context);
 for(const p of ['print-templates.json','assets/print-templates/test.json'])paths.add((productId==='zoumourd'?'z':'s')+context.printPath(p));
 }
 assert.equal(paths.size,8);
});
