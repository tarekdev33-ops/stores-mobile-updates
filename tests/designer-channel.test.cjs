const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const code=require('node:fs').readFileSync(__dirname+'/../print-designer/products.js','utf8');
function launch(search,publisher){
 let click,prevented=0;
 const el={style:{},add(){},addEventListener(name,cb,capture){if(name==='click'&&capture)click=cb}};
 const config={structuredClone,document:{querySelector:()=>el,getElementById:()=>el},location:{search},URLSearchParams,
    window:{opener:{storesPrintPublisher:publisher}},Option:function(){}};
 vm.runInNewContext(code,config);
 click({preventDefault(){prevented++},stopImmediatePropagation(){prevented++}});
 return prevented;
}
test('an open print designer cannot publish through an unrelated product or channel',()=>{
 for(const productId of ['stores','contractor','zoumourd','resto']){
  const editor='?app='+productId;
  const qa={productId,publishBranch:'qa/mp-integration-20261221'},prod={productId,publishBranch:'main'};
  assert.equal(launch(editor,prod),0);
  assert.equal(launch(editor+'&channel=test',qa),0);
  assert.equal(launch(editor+'&channel=test',prod),2);
  assert.equal(launch(editor,qa),2);
  assert.equal(launch(editor,{...prod,productId:'other'}),2);
  assert.equal(launch(editor,null),2);
  assert.throws(()=>launch(editor+'&app=contractor',prod));
  assert.throws(()=>launch(editor+'&channel=invalid',prod));
 }
});