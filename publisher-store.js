// Keep publishing credentials off the page's localStorage and out of event payloads.
// IndexedDB holds a non-extractable origin key. Same-origin script remains trusted.
(() => {
  const legacy = ['stores.console.publish-token.v1','zoumourd.campaigns.github-token.v1'];
  const notify = 'metaplus.publisher.session.changed.v1';
  const db = new Promise((ok,fail) => {
    const req = indexedDB.open('metaplus.publisher.v1',1);
    req.onupgradeneeded = () => req.result.createObjectStore('session');
    req.onerror = () => fail(req.error);
    req.onsuccess = () => ok(req.result);
  });
  db.catch(()=>{});
  async function transaction(mode, op) {
    const connection=await db;
    return new Promise((resolve,reject)=>{
      const tx=connection.transaction('session',mode);
      const q=op(tx.objectStore('session'));
      tx.oncomplete=()=>resolve(q.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  const read=()=>transaction('readonly',s=>s.get('current'));
  const locked=fn=>navigator.locks.request('metaplus-publisher',fn);
  function removeLegacy(){for (const k of legacy) localStorage.removeItem(k)}
  function broadcast(){try{localStorage.setItem(notify,crypto.randomUUID())}catch{}}
  async function decrypt(saved) {
    if (!saved) return '';
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},saved.key,saved.ciphertext);
    return new TextDecoder().decode(raw);
  }
  window.publisherStore={
    notify,
    async get(preferred) {
      const saved=await read();
      if(saved)return decrypt(saved);
      return localStorage.getItem(preferred)||legacy.map(k=>localStorage.getItem(k)).find(Boolean)||'';
    },
    save(token,active) {
      return locked(async()=>{
        const saved=await read();
        if(saved && await decrypt(saved)===token){removeLegacy();return true}
        const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(token));
        if(!active())return false;
        await transaction('readwrite',s=>s.put({key,iv,ciphertext},'current'));
        removeLegacy(); broadcast(); return true;
      });
    },
    clear(rejected) {
      return locked(async()=>{
        const saved=await read();
        if(rejected && saved && await decrypt(saved)!==rejected)return;
        if(!rejected || saved)await transaction('readwrite',s=>s.delete('current'));
        for(const k of legacy)if(!rejected || localStorage.getItem(k)===rejected)localStorage.removeItem(k);
        broadcast();
      });
    }
  };
})();
