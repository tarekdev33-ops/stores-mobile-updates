'use strict';
(() => {
  const run=(id,fn)=>{$(id).onclick=async()=>{
    $(id).disabled=true;
    try {await fn()}catch(e){status(e.message)}finally{$(id).disabled=false}
  }};
  const requirePublisher=()=>{
    if(!auth||!sha||!writeReady||publishing)throw Error('اتصل بالنشر وتحقق من آخر مراجعة');
  };
  const selected=()=>{
    const i=$('edit').value;
    if(i===''||!state.notices[i])throw Error('اختر إعلاناً من القائمة');
    return state.notices[i];
  };
  const draftKey=testChannel?productId+'.test':productId;
  const db=new Promise((ok,fail)=>{
    const req=indexedDB.open('metaplus.drafts.v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('drafts');
    req.onsuccess=()=>ok(req.result);
    req.onerror=()=>fail(req.error);
  });
  db.catch(()=>{});
  async function local(action){
    const conn=await db;
    return new Promise((ok,fail)=>{
      const tx=conn.transaction('drafts','readwrite');
      const op=action(tx.objectStore('drafts'));
      tx.oncomplete=()=>ok(op.result);
      tx.onabort=()=>fail(tx.error);
    });
  }
  const describe=d=>$('localState').textContent=d?'نسخة محلية • '+new Date(d.saved).toLocaleString()+' • '+d.data.revision:'لا توجد نسخة محلية';
  const get=()=>local(s=>s.get(draftKey));
  get().then(describe).catch(()=>describe(null));
  const fields=['edit',...noticeInputIds,...appearanceInputIds].filter(key=>$(key)&&$(key).type!=='file');
  let timer;
  async function save(){
    clearTimeout(timer);
    const form=Object.fromEntries(fields.map(k=>[k,$(k).type==='checkbox'?$(k).checked:$(k).value]));
    const d={product:productId,branch:publishBranch,data:structuredClone(state),baseSha,form,saved:Date.now(),uploads:[...uploads],noticeImageUrl,iconImageUrl,nameImageUrl,appearanceEdited};
    await local(s=>s.put(d,draftKey));describe(d);
  }
  const schedule=()=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{if(hasDraftChanges())save().catch(()=>status('تعذّر حفظ المسودة محلياً'))},650);
  };
  function ornaments(){
    const el=$('brandPreview');
    el.dataset.motion=String($('motion').checked);
    el.dataset.ornament=({crescent:'☾',sparkles:'✦',gift:'🎁'})[$('decoration').value]||'';
  }
  window.onCampaignUpdate=()=>{schedule();ornaments()};
  for(const k of ['motion','decoration'])$(k).addEventListener('change',ornaments);
  ornaments();
  window.addEventListener('online',async()=>{
    const gen=connectionGeneration;
    try {
      const saved=await window.publisherStore.get(publishTokenKey);
      if(saved&&gen===connectionGeneration&&!auth&&!publishing)await connectPublisher(saved,true);
    }catch{status('تعذّر استرجاع جلسة النشر')}
  });
  document.addEventListener('input',e=>{if(fields.includes(e.target.id))schedule()});
  document.addEventListener('change',e=>{if(e.target.type==='file')schedule()});
  run('saveLocal',save);
  run('clearLocal',async()=>{clearTimeout(timer);await local(s=>s.delete(draftKey));describe(null)});
  run('restoreLocal',async()=>{
    const d=await get();
    if(!d||d.product!==productId||(d.branch??'main')!==publishBranch)throw Error('لا توجد مسودة لهذا التطبيق');
    if(d.baseSha&&baseSha&&baseSha!==d.baseSha)throw Error('تختلف المراجعة المنشورة. راجع النسخة الحالية قبل الاسترجاع.');
    if(!confirm('استرجاع النسخة المحلية بدلاً من حقول التحرير الحالية؟'))return;
    validate(d.data);
    const revision=baseSha?state.revision:d.data.revision;
    if(!baseSha&&d.baseSha)baseSha=d.baseSha;
    uploads.clear();
    for(const [url,file] of d.uploads){
      if(!file.path.startsWith(artworkFolder)||url!==rawRoot+file.path)throw Error('مسار غير صالح');
      const bytes=Uint8Array.from(atob(file.content),x=>x.charCodeAt(0));
      uploads.set(url,{...file,preview:URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))});
    }
    load({...d.data,revision});
    for(const k of fields)if(k in d.form)$(k)[$(k).type==='checkbox'?'checked':'value']=d.form[k];
    noticeImageUrl=d.noticeImageUrl;iconImageUrl=d.iconImageUrl;nameImageUrl=d.nameImageUrl;
    appearanceEdited=d.appearanceEdited;draftTouched=true;brandOptions();imagePreview();preview();
  });
  run('duplicateNotice',()=>{
    const copy=structuredClone(selected());
    copy.id='notice_'+crypto.randomUUID();
    const next={...state,notices:[...state.notices,copy]};
    validate(next);state=next;draftTouched=true;update();edit(state.notices.length-1);
  });
  for(const [id,decoration,color] of [['ramadan','crescent','#238065'],['eid','gift','#c39137']]){
    run(id,()=>{
      $('appearance').checked=true;$('brandMode').value='color';$('brandTarget').value='both';
      $('color').value=color;$('textColor').value=accent;$('decoration').value=decoration;$('motion').checked=true;
      dates('appearance');brandOptions();appearanceEdited=true;draftTouched=true;schedule();
    });
  }
  const build=({stores:'1.0.1+2256',zoumourd:'1.3.3+30',contractor:'0.12.0+27',resto:'0.2.27+2199'})[productId];
  const topics={stores:'stores_mobile',zoumourd:'zoumourd-news-v1',contractor:'contractor_mobile',resto:'restoplus_mobile'};
  $('featureStatus').textContent=[brand,build,'v1',testChannel?'أجهزة اختبار معتمدة فقط':topics[productId],
    'إعلانات ومظهر وقوالب • اختبار الملفات فقط',
    'يلزم اختبار الجهاز قبل الإصدار'].join(' • ');
  run('productCheck',async()=>{
    const baseUrl=rawRoot;
    const output=$('publicHealth');
    const checks=await Promise.all([configPath,catalogFile].map(async path=>{
      try{
        const res=await fetch(baseUrl+path,{redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
        if(!res.ok)throw Error('HTTP '+res.status);
        const body=await res.json();
        if(path===configPath)validate(readFeed(body));
        else if(body.schema!==1||!Array.isArray(body.templates)||!Number.isInteger(body.revision)||
          (body.product!==undefined&&body.product!==productId)||(body.protocolVersion!==undefined&&(body.protocolVersion!==1||body.product!==productId)))throw Error('Invalid catalog');
        return path+' • '+body.revision+' • '+new Date().toLocaleString();
      }catch{ return path+' • تعذّر التحقق' }
    }));
    output.textContent=checks.join('\n');
  });
  $('releaseVersion').value=version;
  $('releaseStatus').textContent=brand+' • '+version+' • '+configPath+' • '+catalogFile;
  run('releaseDraft',()=>{
    const v=$('releaseVersion').value.trim(),url=$('releaseLink').value.trim();
    versionParts(v);validateImage(url);
    const parts=versionParts(v);
    let i=2;while(i>=0&&!parts[i]){parts[i]=9999;i--}
    if(i<0)throw Error('رقم إصدار غير صالح');
    parts[i]--;fresh();
    $('title').value='تحديث '+productName+' '+v;$('body').value='يتوفر إصدار جديد للتنزيل';
    $('titleEn').value=brand+' '+v;$('bodyEn').value='An update is available for download.';
    $('url').value=url;$('maxVersion').value=parts.join('.');preview();draftTouched=true;schedule();
    $('title').scrollIntoView({block:'center'});
  });
  const historyFile=()=>$('historyKind').value==='feed'?configPath:catalogFile;
  $('historyKind').onchange=()=>{$('historyList').replaceChildren();$('historyOutput').textContent=''};
  run('historyLoad',async()=>{
    requirePublisher();
    const path=historyFile(), rows=await githubApi('GET','commits?sha='+encodeURIComponent(publishBranch)+'&per_page=40&path='+encodeURIComponent(path));
    if(path!==historyFile())return;
    $('historyList').replaceChildren(...rows.map(x=>new Option(x.commit.author.date+' • '+x.sha.slice(0,8),x.sha)));
  });
  function checkCatalog(catalog){
    const prefix=printPath('assets/print-templates/');
    if(catalog?.schema!==1||!Number.isSafeInteger(catalog.revision)||catalog.revision<0||
      catalog.revision>=Number.MAX_SAFE_INTEGER||!Array.isArray(catalog.templates)||catalog.templates.length>100||
      (catalog.product!==undefined&&catalog.product!==productId)||
      (catalog.protocolVersion!==undefined&&(catalog.protocolVersion!==1||catalog.product!==productId)))throw Error('فهرس غير صالح');
    const ids=new Set(),paths=new Set();
    for(const item of catalog.templates){
      if(typeof item?.path!=='string'||!item.path.startsWith(prefix)||!/^[-_a-zA-Z0-9]+\.json$/.test(item.path.slice(prefix.length))||
        !/^[a-f0-9]{64}$/.test(item.sha256)||typeof item.id!=='string'||!/^[-_a-zA-Z0-9]{1,80}$/.test(item.id)||
        ids.has(item.id)||paths.has(item.path))throw Error('قالب غير صالح');
      ids.add(item.id);paths.add(item.path);
    }
  }
  async function verifyCatalogAssets(catalog,session){
    // Old catalogs refer to immutable files. They must still exist on the destination branch.
    checkCatalog(catalog);
    const ref=await githubApi('GET','git/ref/heads/'+publishBranch,undefined,session);
    const commit=ref.object?.sha;
    if(!/^[a-f0-9]{40}$/.test(commit))throw Error('تعذّر توثيق المراجعة');
    for(const item of catalog.templates){
      assertPublisherSession(session);
      const response=await fetch('https://raw.githubusercontent.com/'+repo+'/'+commit+'/'+item.path,
        {credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
      const limit=6*1024*1024;
      if(!response.ok||Number(response.headers.get('content-length'))>limit)throw Error('تعذّر تنزيل القالب');
      const bytes=new Uint8Array(await response.arrayBuffer());
      if(bytes.length>limit)throw Error('قالب كبير جداً');
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==item.sha256)throw Error('بصمة القالب غير متطابقة');
      const template=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if((template.product!==undefined&&template.product!==productId)||
        (template.protocolVersion!==undefined&&(template.protocolVersion!==1||template.product!==productId))||
        template.stores?.schema!==1||!['id','kind','paper','name'].every(key=>template.stores[key]===item[key])||
        !Array.isArray(template.schemas)||!template.schemas.length||!template.basePdf)throw Error('محتوى القالب لا يطابق الفهرس');
    }
    assertPublisherSession(session);
  }
  async function compare(){
    requirePublisher();
    const path=historyFile(),ref=$('historyList').value;
    if(!/^[a-f0-9]{40}$/.test(ref))throw Error('اختر مراجعة');
    const session=publisherSession();
    const file=await githubApi('GET','contents/'+path+'?ref='+ref,undefined,session);
    const past=JSON.parse(decode(file.content));
    if(past.product!==undefined&&past.product!==productId)throw Error('منتج مختلف');
    if(past.protocolVersion!==undefined&&(past.protocolVersion!==1||past.product!==productId))throw Error('إصدار غير صالح');
    let current=state,prior,latest;
    if(path===configPath){prior=readFeed(past);validate(prior)}
    else{
      latest=await github('GET',undefined,path,session);
      current=JSON.parse(decode(latest.content));prior=past;
      checkCatalog(prior);checkCatalog(current);
    }
    assertPublisherSession(session);
    $('historyOutput').textContent=JSON.stringify({current,prior},null,2);
    return {session,path,current,prior,latest};
  }
  run('historyCompare',compare);
  run('historyRestore',async()=>{
    const {session,path,current,prior,latest}=await compare();
    if(path===configPath){
      if(state!==current||!confirm('استرجاع المراجعة كمسودة؟ يلزم النشر لتفعيلها.'))return;
      load({...prior,revision:current.revision});fresh();draftTouched=true;schedule();return;
    }
    if(!confirm('نشر الفهرس السابق كمراجعة جديدة؟'))return;
    await verifyCatalogAssets(prior,session);
    if(path!==historyFile()||printPublishing)throw Error('تغيّر الفهرس');
    const next={...prior,revision:current.revision+1,product:productId,protocolVersion:1};
    await github('PUT',{message:'Restore '+productId+' template catalog',sha:latest.sha,branch:publishBranch,content:encode(JSON.stringify(next))},path,session);
    status('تم استرجاع الفهرس');
  });
  // Set only after provisioning the independent service. Never read this from a URL or storage.
  const deliveryChannel=testChannel?'test':'production';
  $('channel').value=deliveryChannel;$('channel').disabled=true;
  const deliveryOrigin='';
  $('deliveryState').textContent=deliveryOrigin?'إحصائيات القبول والاستلام والقراءة':'خدمة الإرسال غير مهيأة. لا تتوفر إحصائيات.';
  for(const id of ['operator','probe','dispatch'])$(id).disabled=!deliveryOrigin||channelLocked;
  $('device').disabled=!testChannel||!deliveryOrigin||channelLocked;
  let requestIndex=0;
  function resetMetrics(){
    requestIndex++;
    $('eventMetrics').replaceChildren();$('deliveryOutput').textContent='';
  }
  $('channel').addEventListener('change',resetMetrics);
  $('operator').addEventListener('input',resetMetrics);
  $('disconnect').addEventListener('click',resetMetrics);
  function displayStatus(data) {
    const fields=[['accepted','قبول Firebase'],['receipts','استلام التطبيق'],['reads','قراءة مؤكدة'],['failures','إخفاق الإرسال'],['pending','قيد المعالجة'],['testDeviceCount','أجهزة اختبار']];
    const showTime=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString():'—';
    const cards=fields.map(([k,label])=>{
      const div=document.createElement('div'),title=document.createElement('small'),number=document.createElement('b');
      title.textContent=label;
      number.textContent=Number.isSafeInteger(data[k])&&data[k]>=0?String(data[k]):'—';
      div.append(title,number);return div;
    });
    $('eventMetrics').replaceChildren(...cards);
    $('deliveryOutput').textContent=[
      data.configured===true?'Firebase • مهيأ':'Firebase • غير مهيأ',
      data.productionEnabled===true?'الإنتاج متاح':'الإنتاج معطّل',
      'آخر قبول • '+showTime(data.lastAcceptedAt),
      'آخر مزامنة مسجلة • '+showTime(data.lastSyncAt),
      'آخر خطأ • '+(/^[a-z_0-9-]{1,80}$/i.test(data.lastFailureCode||'')?data.lastFailureCode:'—')
    ].join('\n');
  }
  async function backend(body){
    const token=$('operator').value.trim(),channel=$('channel').value;
    if(channelLocked||channel!==deliveryChannel||!deliveryOrigin||!/^mp1_[\w-]{43}$/.test(token))throw Error('تحقق من إعدادات الإرسال');
    resetMetrics();
    const request=requestIndex;
    const res=await fetch(deliveryOrigin+'/v1/'+(body?'push':'status?product='+productId+'&channel='+channel),{
      method:body?'POST':'GET',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000),
      headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},
      body:body?JSON.stringify({...body,product:productId,channel}):undefined});
    const data=await res.json();
    if(request!==requestIndex||channel!==$('channel').value||token!==$('operator').value.trim())return;
    if(!res.ok||!data.ok||data.product!==productId||data.channel!==channel)throw Error('فشل التحقق من الاستجابة '+res.status);
    if(!body){displayStatus(data);return}
    if(data.accepted!==true)throw Error('لم يتأكد قبول الإرسال');
    $('deliveryOutput').textContent=data.duplicate?'تم قبول هذا الإرسال مسبقاً':'قبل Firebase الطلب. لا يوجد تأكيد استلام بعد.';
  }
  function pushFields(n,revision,channel,device){
    const {title,body}=n.texts.ar;
    if(typeof title!=='string'||!title.trim()||title.length>100||typeof body!=='string'||body.length>1500)
      throw Error('يتطلب إشعار الهاتف عنواناً حتى 100 حرف ونصاً حتى 1500 حرف. يبقى الإعلان المنشور دون تعديل.');
    if(n.imageUrl){
      validateImage(n.imageUrl);
      if(n.imageUrl.length>1024||new URL(n.imageUrl).hash)throw Error('رابط صورة الإشعار طويل أو يحتوي على جزء غير مدعوم');
    }
    if(channel==='test'&&!/^[a-zA-Z0-9_-]{1,64}$/.test(device))throw Error('حدّد اسم جهاز اختبار معتمد');
    return {noticeId:n.id,revision,title,body,imageUrl:n.imageUrl||undefined,role:n.role||'all',testDevice:channel==='test'?device:undefined};
  }
  run('probe',()=>backend());
  run('dispatch',async()=>{
    requirePublisher();
    const n=selected(),channel=$('channel').value,device=$('device').value.trim(),operator=$('operator').value;
    const revision=state.revision,original=JSON.stringify(state);
    if(!baseContent||JSON.stringify(state)!==baseContent||Date.parse(n.start)>Date.now()||Date.parse(n.end)<=Date.now())throw Error('اختر إعلاناً منشوراً وسارياً');
    const fields=pushFields(n,revision,channel,device);
    if(!confirm(productName+' • '+channel+(channel==='test'?' • '+device:'')+' • '+n.texts.ar.title+'؟'))return;
    const file=await github('GET');
    if(file.sha!==sha||channel!==$('channel').value||device!==$('device').value.trim()||operator!==$('operator').value||original!==JSON.stringify(state)||!state.notices.includes(n)||Date.now()>=Date.parse(n.end))throw Error('تغيّرت المراجعة أو القناة');
    await backend(fields);
  });
  window.mpBatch={
    check(){requirePublisher();validate(state);if(appearanceEdited)throw Error("احفظ تعديلات المظهر أولاً");return {productId,publishBranch,revision:state.revision,sha,content:JSON.stringify(state),generation:connectionGeneration}},
    async publish(expected){
      const check=this.check();
      if(JSON.stringify(check)!==JSON.stringify(expected))throw Error('تغيّرت المسودة');
      return $('publish').onclick();
    }
  };
})();