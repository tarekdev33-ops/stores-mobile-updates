// Exercise WebCrypto with a transaction adapter. Browser storage policy still needs device QA.
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const test=require('node:test');
const assert=require('node:assert/strict');
const code=readFileSync(__dirname+'/../publisher-store.js','utf8');
test('migrate, encrypt, reopen, replace, ignore stale rejection, logout',async()=>{
 const legacy='stores.console.publish-token.v1',storage=new Map([[legacy,'example-one']]);
 const next=fn=>Promise.resolve().then(fn);
 let data;
 const connect=()=>{
  const window={};
  const indexedDB={open(){
   const req={result:{transaction(){
    const tx={objectStore:()=>({
      get:()=>({result:structuredClone(data)}),
      put:v=>{data=structuredClone(v);return {}},
      delete:()=>{data=undefined;return {}}
    })};
    next(()=>tx.oncomplete());return tx;
   }}};
   next(()=>req.onsuccess());return req;
  }};
  const localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)};
  vm.runInNewContext(code,{indexedDB,localStorage,window,crypto:webcrypto,navigator:{locks:{request:(_,fn)=>fn()}},TextEncoder,TextDecoder});
  return window.publisherStore;
 };
 const first=connect();
 assert.equal(await first.get(legacy),'example-one');
 await first.save('example-one',()=>true);
 assert.equal(storage.has(legacy),false);
 assert.equal(data.key.extractable,false);
 assert.equal(new TextDecoder().decode(data.ciphertext).includes('example-one'),false);
 const reopened=connect();
 assert.equal(await reopened.get(),'example-one');
 await reopened.save('example-two',()=>true);
 await first.clear('example-one');
 assert.equal(await connect().get(),'example-two');
 assert.equal(await first.save('stale',()=>false),false);
 assert.equal(await reopened.get(),'example-two');
 await reopened.clear();
 assert.equal(await connect().get(),'');
});
