'use strict';

const modes=new URLSearchParams(location.search).getAll('channel');
if(modes.length>1||(modes.length&&!['test','production'].includes(modes[0])))throw Error('Invalid channel');
const qa=modes[0]==='test';
const modeLink=document.querySelector('#channelSwitch');
if(qa){
  modeLink.textContent='العودة إلى النشر العام';
  modeLink.href='?channel=production';
  document.querySelector('#channelTitle').textContent='اختبار معزول • QA';
  document.querySelector('#batch input[value="resto"]').disabled=true;
  for(const panel of document.querySelectorAll('[role="tabpanel"]'))panel.dataset.dashboard+='&channel=test';
}
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const openDashboard = document.querySelector('#open-dashboard');

function activate(tab) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;

    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.hidden = !selected;
    if (!selected) continue;

    openDashboard.href = panel.dataset.dashboard;
    openDashboard.textContent = 'فتح ' + item.textContent + ' ↗';
    if (!panel.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.title = 'داش ' + item.textContent;
      frame.src = panel.dataset.dashboard;
      frame.referrerPolicy = 'no-referrer';
      panel.append(frame);
    }
  }
}

function fromLocation() {
  activate(tabs.find((tab) => location.hash === '#' + tab.id.slice(4)) ?? tabs[0]);
}

function select(tab) {
  const hash = '#' + tab.id.slice(4);
  if (location.hash !== hash) history.pushState(null, '', hash);
  activate(tab);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      Home: 0,
      End: tabs.length - 1,
      ArrowLeft: (index + 1) % tabs.length,
      ArrowRight: (index + tabs.length - 1) % tabs.length,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const destination = tabs[destinations[event.key]];
    select(destination);
    destination.focus();
  });
});

window.addEventListener('hashchange', fromLocation);
window.addEventListener('popstate', fromLocation);
fromLocation();

const sendBatch=document.querySelector('#sendBatch');
sendBatch.onclick=async()=>{
 const report=document.querySelector('#batchReport');
 sendBatch.disabled=true;
 try{
   const list=Array.from(document.querySelectorAll('#batch input:checked'),input=>{
     const frame=document.getElementById('panel-'+input.value).firstElementChild;
     const api=frame?.contentWindow?.mpBatch;
     if(!api)throw Error('افتح التطبيق أولاً • '+input.value);
     const info=api.check();
     if(info.productId!==input.value||info.publishBranch!==(qa?'qa/mp-integration-20261221':'main'))throw Error('تطبيق مختلف');
     return {api,info};
   });
   if(!list.length)throw Error('حدّد تطبيقاً واحداً على الأقل');
   const revisions=list.map(x=>x.info.productId+' → '+(x.info.revision+1));
   if(!confirm((qa?'تأكيد نشر الاختبار فقط؟':'تأكيد النشر للجمهور؟')+'\n'+revisions.join('\n')))return;
   const results=[];
   for(const {api,info} of list){
     let ok=false;
     try{ok=await api.publish(info)}catch{}
     results.push(info.productId+' • '+(ok?'تم النشر':'توقّف، راجع التطبيق'));
     report.textContent=results.join(' | ');
   }
 }catch(err){report.textContent=err.message}
 finally{sendBatch.disabled=false}
};
