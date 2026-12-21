// Run from the dashboard root using Node 22+ with pdf-lib installed locally.
// Reads public pinned QA commits only. No publisher credentials or device traffic.
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';
const mpWork='./qa-output';
const mpCrypt={webcrypto};
const mpHash=b=>createHash('sha256').update(b).digest('hex');
const mpLog=console.log;
const mpfs=await import('node:fs/promises'),mpPath=await import('node:path');
const mpDF={'print-designer/products.js':readFileSync('print-designer/products.js','utf8')};
const mpDesignerBundle=readFileSync('print-designer/designer.js','utf8');
const s=readFileSync('console.html','utf8');
const codec=s.slice(s.indexOf("function versionParts"),s.indexOf("function deliveryStatus"))+
 s.slice(s.indexOf("function windowFields"),s.indexOf("$('notice').onsubmit"))+
 s.slice(s.indexOf("function readFeed"),s.indexOf("function load(s)"));
const mpQa=[
  {
    "p": "stores",
    "head": "aebc1be9d0e0a5cd9fe9330349c03ae3fc026037",
    "cp": "config.json",
    "tp": "print-templates.json",
    "path": "assets/print-templates/qa_stores_1.json",
    "revision": 27,
    "n": 1,
    "sha256": "3cf35aa5d86bce06835715688c3231e55e412f3a23a05e0ac389b4b2c683f89f",
    "img": {
      "path": "assets/campaigns/qa_20261221.webp",
      "color": "#008987",
      "sha": "f5656543a668bad233fdaa7882216945a07f503f"
    }
  },
  {
    "p": "zoumourd",
    "head": "90ef22d87b958f18f558cbe78cc1fd7b19cb421c",
    "cp": "config.json",
    "tp": "print-templates.json",
    "path": "assets/print-templates/qa_zoumourd_1.json",
    "revision": 7,
    "n": 1,
    "sha256": "d8b7e7cac64baf5db82c51da0d43af3e178aa122b93c04bd2921fbc20ec23444",
    "img": {
      "path": "public-assets/qa_20261221/image.webp",
      "color": "#b68b32",
      "sha": "5259dff7b6902283b9d19ebb70635babd4765e7e"
    }
  },
  {
    "p": "contractor",
    "head": "bf9b922f0eb9567c02fe38baccebdf31bac4b9f3",
    "cp": "contractor-config.json",
    "tp": "contractor-print-templates.json",
    "path": "contractor-assets/print-templates/qa_contractor_1.json",
    "revision": 4,
    "n": 1,
    "sha256": "12bb86d86e263252dfeae011dd25ff0f954b12f2464594cebf39bd7fd35dffa3",
    "img": {
      "path": "assets/contractor-campaigns/qa_20261221.webp",
      "color": "#175e40",
      "sha": "3ce8eadcc88e98a9d5b60aed7d84c403cf776998"
    }
  },
  {
    "p": "resto",
    "head": "67988062d6cac38a8e7da342c1c65e8fd34196bf",
    "cp": "resto-config.json",
    "tp": "resto-print-templates.json",
    "path": "resto-assets/print-templates/qa_resto_1.json",
    "revision": 12,
    "n": 1,
    "sha256": "73892b14cef259341466d63b64efe081a1fef49071d5dce50e6ad38c672bded4",
    "img": {
      "path": "assets/resto-campaigns/qa_20261221.webp",
      "color": "#39a650",
      "sha": "e160e90249a8fe19b53ab46e58a906c72c6db013"
    }
  },
  {
    "p": "stores",
    "head": "88e8a360237f5fa144bb46964484799718ba770b",
    "cp": "config.json",
    "tp": "print-templates.json",
    "path": "assets/print-templates/qa_stores_2.json",
    "revision": 28,
    "n": 2,
    "sha256": "1930a39bc3f2bd153f03bf3fb90cb618ecedd535a10b73f305326c97184c6ece",
    "img": {
      "path": "assets/campaigns/qa_20261221.webp",
      "color": "#008987",
      "sha": "f5656543a668bad233fdaa7882216945a07f503f"
    }
  },
  {
    "p": "resto",
    "head": "f7fec7bec275bf7a68bd4f876ffe17faf0c80bc2",
    "cp": "resto-config.json",
    "tp": "resto-print-templates.json",
    "path": "resto-assets/print-templates/qa_resto_2.json",
    "revision": 13,
    "n": 2,
    "sha256": "44698b915324d72acaf0d8eabf8c3e8a3ebc6c53fb899aee23ce3da53409f537",
    "img": {
      "path": "assets/resto-campaigns/qa_20261221.webp",
      "color": "#39a650",
      "sha": "e160e90249a8fe19b53ab46e58a906c72c6db013"
    }
  },
  {
    "p": "zoumourd",
    "head": "42d16151306f5a10184d1f3a8aa1a956449d5938",
    "cp": "config.json",
    "tp": "print-templates.json",
    "path": "assets/print-templates/qa_zoumourd_2.json",
    "revision": 8,
    "n": 2,
    "sha256": "806b7529a1d1c3f6888087d1ab783e71fc677dcc949b9a2dcde4f6c125e832af",
    "img": {
      "path": "public-assets/qa_20261221/image.webp",
      "color": "#b68b32",
      "sha": "5259dff7b6902283b9d19ebb70635babd4765e7e"
    }
  },
  {
    "p": "contractor",
    "head": "c03a2ffb4f2bc79e2eb959fb8e73cef1ff46020b",
    "cp": "contractor-config.json",
    "tp": "contractor-print-templates.json",
    "path": "contractor-assets/print-templates/qa_contractor_2.json",
    "revision": 5,
    "n": 2,
    "sha256": "3a4344ff4265c84e747209a650d22b07e945cee33057f950ab249d6880275a5c",
    "img": {
      "path": "assets/contractor-campaigns/qa_20261221.webp",
      "color": "#175e40",
      "sha": "3ce8eadcc88e98a9d5b60aed7d84c403cf776998"
    }
  }
];
for(const r of mpQa){
 const repo='tarekdev33-ops/'+(r.p==='zoumourd'?'zoumourd':'stores')+'-mobile-updates';
 const api=runInNewContext(codec+';({readFeed,validate})',{URL,testChannel:true,productId:r.p,repo,rawRoot:'https://raw.githubusercontent.com/'+repo+'/'+r.head+'/'});
 const get=async path=>{
  const res=await fetch('https://raw.githubusercontent.com/'+repo+'/'+r.head+'/'+path);
  if(!res.ok)throw Error(path+' '+res.status);
  return Buffer.from(await res.arrayBuffer());
 };
 const [c,t,b,img]=await Promise.all([r.cp,r.tp,r.path,r.img.path].map(get));
 const feed=JSON.parse(c),cat=JSON.parse(t),data=api.readFeed(feed);
 api.validate(data);
 if(feed.product!==r.p||feed.revision!==r.revision||cat.product!==r.p||cat.revision!==r.n||
    cat.templates[0].path!==r.path||cat.templates[0].sha256!==mpHash(b)||mpHash(b)!==r.sha256||
    JSON.parse(b).product!==r.p||img.toString('ascii',8,12)!=='WEBP'||!data.notices[0].texts.en||
    data.notices.length!==2)throw Error('Artifact mismatch');
 for(const product of Object.keys({"stores":["sale","purchase","saleReturn","purchaseReturn","receipt","payment"],"zoumourd":["sale","purchase","saleReturn","purchaseReturn","receipt","payment","metalReceipt","metalPayment","pointOfSale","currencyExchange","warehouseEntry","warehouseIssue","itemConversion","materialTransfer"],"contractor":["contract","boq","progress","quotation","statement","expense","receipt","payment","costReport","materialDelivery","subcontractorStatement"],"resto":["sale","purchase","saleReturn","purchaseReturn","receipt","payment","kitchenOrder","tableOrder","takeaway","delivery","cashierClosing","shiftReport","cancellation"]}).filter(p=>p!==r.p)){
   let rejected=false;
   try{api.readFeed({...feed,product})}catch{rejected=true}
   if(!rejected)throw Error('cross-product acceptance');
 }
}
globalThis.mpGetRenderer=async p=>{
const v=await import('node:vm'),env={EventTarget:class{},Event:class{},CustomEvent:class{},AbortController,AbortSignal,performance:{now:Date.now},queueMicrotask:fn=>Promise.resolve().then(fn),structuredClone,URL,TextEncoder,TextDecoder,Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,Float32Array,Float64Array,ArrayBuffer,DataView,Blob,crypto:mpCrypt.webcrypto,atob,btoa,setTimeout,clearTimeout,console:{warn(){},log(){},error(){},debug(){}}};v.createContext(env);
const config={structuredClone,document:{querySelector:()=>({style:{}}),getElementById:()=>({add(){}})},location:{search:'?app='+p},URLSearchParams,Option:function(){}};
env.mpDesigner=v.runInNewContext(mpDF['print-designer/products.js']+'\n;mpDesigner',config);
let bundle=mpDesignerBundle.slice(0,mpDesignerBundle.indexOf('var nYe={')).replaceAll('import.meta.url','"https://example.invalid/print-designer/designer.js"');
return v.runInContext(bundle+';({Npe,N5,Lpe,XL,T5})',env,{timeout:10000});
};
globalThis.mpPdfs=[];globalThis.mpRenderAll=async()=>{
const {PDFDocument}=await import('pdf-lib');
for(const p of ['stores','zoumourd','contractor','resto']){
 const engine=await mpGetRenderer(p);
 const render=async(t,label)=>{try{
 const pdf=await engine.Npe(t,engine.Lpe(t,2));
 const bytes=Buffer.from(pdf);const doc=await PDFDocument.load(bytes);
 if(doc.getPageCount()<1||Math.abs(doc.getPage(0).getWidth()*25.4/72-t.basePdf.width)>1)throw Error('Invalid page geometry');
 const path=mpWork+'/PDF/'+p+'/'+label+'.pdf';
 await mpfs.mkdir(mpPath.dirname(path),{recursive:true});await mpfs.writeFile(path,bytes);
 mpPdfs.push({p,label,sha256:mpHash(bytes),pages:doc.getPageCount(),bytes:bytes.length});
 }catch(e){mpPdfs.push({p,label,error:e.message.slice(0,140)})}};
 for(const k of Object.keys(engine.T5))for(const paper of ['a4','thermal80'])await render(engine.XL(k,paper),k+'-'+paper);
 for(const r of mpQa.filter(r=>r.p===p)){
 const resp=await fetch('https://raw.githubusercontent.com/tarekdev33-ops/'+(p==='zoumourd'?'zoumourd':'stores')+'-mobile-updates/'+r.head+'/'+r.path);
 const b=Buffer.from(await resp.arrayBuffer());if(mpHash(b)!==r.sha256)throw Error('hash');
 await render(JSON.parse(b),'qa-revision-'+r.revision);
 }
}
mpLog([mpPdfs.length,mpPdfs.filter(x=>x.error).slice(0,9)]);await mpfs.writeFile(mpWork+'/PDF/results.json',JSON.stringify(mpPdfs,null,2))};await mpRenderAll()
if(mpPdfs.length!==102||mpPdfs.some(r=>r.error))throw Error('Render check failed');
