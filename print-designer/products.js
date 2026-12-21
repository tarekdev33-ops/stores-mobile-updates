'use strict';
const mpDesigner = (() => {
 const id = new URLSearchParams(location.search).get('app') ?? 'stores';
 const supported={"stores":["sale","purchase","saleReturn","purchaseReturn","receipt","payment"],"zoumourd":["sale","purchase","saleReturn","purchaseReturn","receipt","payment","metalReceipt","metalPayment","pointOfSale","currencyExchange","warehouseEntry","warehouseIssue","itemConversion","materialTransfer"],"contractor":["contract","boq","progress","quotation","statement","expense","receipt","payment","costReport","materialDelivery","subcontractorStatement"],"resto":["sale","purchase","saleReturn","purchaseReturn","receipt","payment","kitchenOrder","tableOrder","takeaway","delivery","cashierClosing","shiftReport","cancellation"]};
 if (!Object.hasOwn(supported,id)) throw Error('Unknown product');
 const labels={sale:'فاتورة مبيع',purchase:'فاتورة شراء',saleReturn:'مرتجع مبيع',purchaseReturn:'مرتجع شراء',receipt:'سند قبض',payment:'سند دفع',statement:'كشف الحساب',metalReceipt:'قبض ذهب',metalPayment:'دفع ذهب',pointOfSale:'نقطة البيع',currencyExchange:'صرف عملات',warehouseEntry:'إدخال مخزون',warehouseIssue:'إخراج مخزون',itemConversion:'تحويل صنف',materialTransfer:'نقل مواد',contract:'عقد مشروع',boq:'جدول كميات',progress:'مستخلص',quotation:'عرض سعر',expense:'مصروف',costReport:'تكلفة مشروع',materialDelivery:'تسليم مواد',subcontractorStatement:'كشف مقاول فرعي',kitchenOrder:'طلب المطبخ',tableOrder:'طلب طاولة',takeaway:'سفري',delivery:'توصيل',cashierClosing:'إقفال الصندوق',shiftReport:'تقرير الوردية',cancellation:'إلغاء الطلب'};
 const fields=id==='contractor'?{'project.name':'المشروع','project.location':'الموقع','project.client':'العميل','project.number':'رقم المشروع','totals.retention':'المحتجز','totals.recovery':'الاسترداد','totals.budget':'الميزانية','totals.cost':'التكلفة'}:
 id==='zoumourd'?{'totals.grossWeight':'الوزن الإجمالي','totals.fineWeight':'الوزن الصافي','totals.quantity':'العدد','party.currentGold':'رصيد الذهب','party.currentCash':'الرصيد النقدي','document.branch':'الفرع'}:{};
 const columns=id==='zoumourd'?{karat:'العيار',grossWeight:'الوزن الإجمالي',fineWeight:'الصافي',metalRate:'سعر المعدن',laborRate:'المصنعية'}:
 id==='resto'?{currency:'العملة',opening:'الافتتاح',received:'المقبوض',paid:'المدفوع',expected:'المتوقع',counted:'الفعلي',difference:'الفرق',reason:'السبب'}:{};
 const [title,color]=({stores:['ستورز','#10262e'],contractor:['المقاول','#154936'],zoumourd:['زمرد','#20190b'],resto:['ريستو','#146139']})[id];
 document.querySelector('header').style.background=color;
 document.title=document.querySelector('h1').textContent=title+' • محرّر الطباعة';
 document.querySelector('header a').href='../#'+id;
 document.querySelector('header a').textContent='لوحة '+title;
 if(Object.keys(columns).length)document.getElementById('columnPreset').add(new Option(Object.values(columns).join('، '),Object.keys(columns).join(',')));
 function validate(template){
   if(template && ((Object.hasOwn(template,'product')&&template.product!==id)||(Object.hasOwn(template,'protocolVersion')&&(template.protocolVersion!==1||template.product!==id))))throw Error('ملف يخص تطبيقاً آخر أو إصداراً غير مدعوم');
   if(id==='resto' && Array.isArray(template?.stores?.columns)){
     const closing=['cashierClosing','shiftReport'].includes(template.stores.kind);
     for(const c of template.stores.columns)if(closing?![...Object.keys(columns),'code','name','total','specifications'].includes(c):Object.hasOwn(columns,c))throw Error('راجع أعمدة التقرير');
   }
 }
 return {id,fields,columns,validate,kinds:Object.fromEntries(supported[id].map(k=>[k,labels[k]]))};
})();