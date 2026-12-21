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
 for(const name of ['stores','zoumourd','contractor']){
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
