#!/usr/bin/env node
// Additive, isolated migration: no updates to existing storefront collections.
const base="http://127.0.0.1:8055", token=process.env.ADMIN_TOKEN;
if(!token) throw Error("ADMIN_TOKEN is missing");
async function api(method,path,body){
  const res=await fetch(base+path,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error(method+" "+path+" HTTP "+res.status);
  if(res.status===204)return null;
  return (await res.json()).data;
}
const tr=label=>["fa-IR","en-US"].map(language=>({language,translation:label}));
const field=(name,type,label,note,defaultValue)=>({field:name,type,schema:defaultValue===undefined?{}:{default_value:defaultValue},meta:{interface:type==="text"?"input-multiline":type==="boolean"?"boolean":"input",translations:tr(label),...(note?{note}:{})}});
const definitions=[
  {name:"darma_assistant_settings",label:"مدیریت مشاور هوشمند",icon:"support_agent",singleton:true,fields:[
    field("enabled","boolean","فعال بودن گفتگو","خاموش کردن پاسخ‌گویی سرور مشاور",true),
    {...field("tone","string","لحن پاسخ",undefined,"friendly"),meta:{interface:"select-dropdown",translations:tr("لحن پاسخ"),options:{choices:[{text:"صمیمی و محترمانه",value:"friendly"},{text:"رسمی و محترمانه",value:"formal"},{text:"مختصر و خودمانی",value:"casual"}]}}},
    field("sales_notes","text","قوانین و شیوه فروش","حداکثر ۷۰۰ نویسه؛ فقط دستورالعمل واقعی و غیرمحرمانه. اطلاعات حساس یا کلید API وارد نکنید."),
    field("fit_notes","text","نکات تأییدشده سایزبندی","حداکثر ۵۰۰ نویسه؛ نکات واقعی فیت مدل‌ها و موارد استثنا. جدول پایه تغییر نمی‌کند."),
    field("max_reply_tokens","integer","حداکثر توکن هر پاسخ","بین ۹۶ تا ۳۵۰؛ پیش‌فرض ۲۲۰",220)
  ]},
  {name:"darma_assistant_faq",label:"دانش و پاسخ‌های مشاور",icon:"quiz",singleton:false,fields:[
    field("enabled","boolean","تأیید و فعال‌سازی","فقط اطلاعات تأییدشده و قابل انتشار را فعال کنید.",false),
    field("question","string","سؤال اصلی","سؤال دقیق مشتری"),
    field("aliases","text","عبارت‌های جایگزین","هر عبارت دقیق در یک خط؛ برای پاسخ مستقیم بدون مصرف API."),
    field("answer","text","پاسخ تأییدشده","حداکثر ۵۰۰ نویسه؛ قیمت، موجودی یا وعده زمان‌دار را در این پاسخ ثابت ننویسید.")
  ]}
];
const known=await api("GET","/collections");
for(const c of definitions){
  if(!known.some(x=>x.collection===c.name)){
    await api("POST","/collections",{collection:c.name,schema:{name:c.name},meta:{icon:c.icon,singleton:c.singleton,translations:tr(c.label)},fields:[{field:"id",type:"integer",schema:{is_primary_key:true,has_auto_increment:true},meta:{hidden:true}},...c.fields]});
  }else{
    const fields=await api("GET","/fields/"+c.name);
    for(const f of c.fields){
      const existing=fields.find(x=>x.field===f.field);
      if(!existing)await api("POST","/fields/"+c.name,f);
      else if(existing.type!==f.type)throw Error("Schema mismatch: "+c.name+"."+f.field);
    }
  }
}
const data=await api("GET","/items/darma_assistant_settings?fields=id&limit=1");
const row=Array.isArray(data)?data[0]:data;
if(!row?.id)await api("PATCH","/items/darma_assistant_settings",{enabled:true,tone:"friendly",max_reply_tokens:220});
console.log("DARMA_ASSISTANT_STUDIO_READY");
