const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../console.html','utf8');
const tools=fs.readFileSync(__dirname+'/../campaign-tools.js','utf8');
const resolve=(search)=>{
 const env={URLSearchParams,location:{search},document:{body:{}}};
 vm.runInNewContext(source.slice(source.indexOf('const products='),source.indexOf('document.title=')),env);
 return vm.runInNewContext('({productId,publishBranch,configPath,rawRoot,channelLocked})',env);
};
test('channel allowlist cannot route an invalid selector to main',()=>{
 for(const name of ['stores','zoumourd','contractor','resto']){
  const qa=resolve('?app='+name+'&channel=test');
  assert.equal(qa.publishBranch,'qa/mp-integration-20261221');
  assert.equal(qa.rawRoot.endsWith('/'+qa.publishBranch+'/'),true);
  assert.equal(qa.channelLocked,false);
  assert.equal(resolve('?app='+name).publishBranch,'main');
  assert.throws(()=>resolve('?app='+name+'&channel=stage'));
  assert.throws(()=>resolve('?app='+name+'&channel=test&channel=production'));
 }
});
test('the status panel keeps unknown, zero, accepted, receipt and read values separate',()=>{
 const el=()=>({children:[],textContent:'',append(...args){this.children.push(...args)},replaceChildren(...args){this.children=args}});
 const nodes={eventMetrics:el(),deliveryOutput:el()};
 const env={document:{createElement:el},$:id=>nodes[id]};
 vm.runInNewContext(tools.slice(tools.indexOf('function displayStatus'),tools.indexOf('async function backend')),env);
 env.displayStatus({accepted:3,receipts:2,reads:1,failures:0,configured:true});
 const values=nodes.eventMetrics.children.map(c=>c.children[1].textContent);
 assert.deepEqual(values,['3','2','1','0','—','—']);
 env.displayStatus({accepted:undefined,reads:-1});
 assert.equal(nodes.eventMetrics.children.every(c=>c.children[1].textContent==='—'),true);
});

test('duplicate product selectors cannot target a different feed',()=>{
 assert.throws(()=>resolve('?app=stores&app=zoumourd'));
 assert.throws(()=>resolve('?app=unknown'));
});
test('catalog recovery rejects damaged, cross-product or mismatched template files before writing',async()=>{
 const {createHash,webcrypto}=require('node:crypto');
 const meta={schema:1,id:'invoice',kind:'sale',paper:'a4',name:'Test'};
 const template={product:'stores',protocolVersion:1,stores:meta,schemas:[[]],basePdf:{width:210}};
 const item={...meta,path:'assets/print-templates/a.json'};
 const catalog={schema:1,product:'stores',revision:2,templates:[item]};
 const commit='9'.repeat(40);
 let payload;
 function stage(t){
   payload=Buffer.from(JSON.stringify(t));
   item.sha256=createHash('sha256').update(payload).digest('hex');
 }
 const ctx={crypto:webcrypto,TextDecoder,printPath:p=>p,productId:'stores',repo:'owner/repo',
   assertPublisherSession(){},publishBranch:'qa/isolated',AbortSignal:{timeout:()=>undefined},
   githubApi:async(method,path)=>{assert.equal(method,'GET');assert.equal(path,'git/ref/heads/qa/isolated');return {object:{sha:commit}}},
   fetch:async(url,opts)=>{
     assert.equal(url,'https://raw.githubusercontent.com/owner/repo/'+commit+'/assets/print-templates/a.json');
     assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
     return {ok:true,headers:{get:()=>String(payload.length)},arrayBuffer:async()=>payload};
   }};
 vm.runInNewContext(tools.slice(tools.indexOf('function checkCatalog'),tools.indexOf('async function compare')),ctx);
 stage(template);await ctx.verifyCatalogAssets(catalog,{});
 payload[0]^=1;await assert.rejects(ctx.verifyCatalogAssets(catalog,{}));
 for(const changed of [{product:'contractor'},{protocolVersion:2},{stores:{...meta,id:'different'}},{schemas:[]}]){
   stage({...template,...changed});await assert.rejects(ctx.verifyCatalogAssets(catalog,{}));
 }
 assert.throws(()=>ctx.checkCatalog({...catalog,templates:[item,item]}));
 assert.throws(()=>ctx.checkCatalog({...catalog,templates:[{...item,path:'assets/print-templates/../a.json'}]}));
 assert.throws(()=>ctx.checkCatalog({...catalog,revision:Number.MAX_SAFE_INTEGER}));
});
test('dispatch cannot cross the dashboard channel even if a disabled selector is altered',async()=>{
 for(const testChannel of [true,false]){
   const channel={value:testChannel?'production':'test'};
   let sent=false;
   const ctx={channelLocked:false,deliveryOrigin:'https://example.invalid',deliveryChannel:testChannel?'test':'production',
     $:id=>id==='channel'?channel:{value:'mp1_'+'a'.repeat(43)},fetch:async()=>{sent=true}};
   vm.runInNewContext(tools.slice(tools.indexOf('async function backend'),tools.indexOf("run('probe'")),ctx);
   await assert.rejects(ctx.backend({}),/تحقق/);assert.equal(sent,false);
 }
});

test('dispatch extracts only approved text fields and enforces provider limits',()=>{
 const ctx={URL,validateImage:()=>{}};
 vm.runInNewContext(tools.slice(tools.indexOf('function pushFields'),tools.indexOf("run('probe'")),ctx);
 const n={id:'expected',role:'terminal',texts:{ar:{title:'A',body:'B',noticeId:'wrong',revision:888,token:'wrong'}}};
 const build=()=>ctx.pushFields(n,10,'test','approved_1');
 const out=build();assert.equal(out.noticeId,'expected');assert.equal(out.revision,10);assert.equal(out.token,undefined);
 assert.equal(out.testDevice,'approved_1');assert.equal(out.role,'terminal');
 assert.equal(ctx.pushFields(n,10,'production','ignored').testDevice,undefined);
 assert.throws(()=>ctx.pushFields(n,10,'test','a/b'));
 n.imageUrl='https://example.invalid/a#other';assert.throws(build);
 n.imageUrl='https://example.invalid/'+'a'.repeat(1024);assert.throws(build);
 n.imageUrl='';n.texts.ar.title='x'.repeat(101);assert.throws(build);
 n.texts.ar.title='A';n.texts.ar.body='x'.repeat(1501);assert.throws(build);
});
