// Run inside the existing Directus container. Only the home singleton is modified.
const collection='darma_content';
const token=process.env.ADMIN_TOKEN;
if(!token)throw Error('ADMIN_TOKEN is missing inside Directus');
async function api(method,path,body) {
  const response=await fetch('http://127.0.0.1:8055'+path,{method,
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error(method+' '+path+' HTTP '+response.status);
  return response.status===204?null:(await response.json()).data;
}
const images={single_image:'مدل‌های تکی',fit_image:'راهنمای سایز',solid_image:'مجموعه ساده',stripes_image:'مجموعه راه‌راه',print_image:'مجموعه چاپی',journal_image:'تصویر مجله'};
const texts={hero_title:'عنوان بنر',single_label:'عنوان تکی‌ها',discount_label:'عنوان تخفیف',fit_label:'عنوان راهنمای سایز',patterns_heading:'عنوان مجموعه‌ها',solid_label:'عنوان ساده',stripes_label:'عنوان راه‌راه',print_label:'عنوان چاپی',packs_heading:'عنوان پک‌ها',journal_cta:'دکمه مجله'};
const fields=await api('GET','/fields/'+collection);
const known=new Map(fields.map(f=>[f.field,f]));
const relations=await api('GET','/relations/'+collection);
const advanced='studio_settings';
const translated=name=>[{language:'fa-IR',translation:name},{language:'en-US',translation:name}];
async function ensure(field,type,meta){
  if(!known.has(field)){
    await api('POST','/fields/'+collection,{field,type,meta});
  }else if(known.get(field).type!==type)throw Error('Unexpected field type: '+field);
}
await ensure(advanced,'alias',{interface:'group-detail',special:['alias','group','no-data'],options:{start:'closed'},sort:2,width:'full',translations:translated('تنظیمات تکمیلی و سایر صفحات')});
for(const [field,name] of Object.entries(images)){
  await ensure(field,'uuid',{interface:'file-image',special:['file'],group:advanced,translations:translated(name)});
  if(!relations.some(r=>r.field===field && r.related_collection==='directus_files')){
    await api('POST','/relations',{collection,field,related_collection:'directus_files',meta:{one_deselect_action:'nullify'},schema:{on_delete:'SET NULL'}});
  }
}
for(const [field,name] of Object.entries(texts))await ensure(field,'string',{interface:'input',group:advanced,translations:translated(name)});
await ensure('studio_canvas','alias',{interface:'darma-home-canvas',special:['alias','no-data'],sort:1,width:'full',translations:translated('ویترین دارما')});
for(const f of fields){
  if(f.schema?.is_primary_key || f.meta?.hidden || f.meta?.group || ['studio_canvas',advanced].includes(f.field))continue;
  await api('PATCH','/fields/'+collection+'/'+f.field,{meta:{group:advanced}});
}
console.log('DARMA_HOME_FIELDS_READY');

const shelf = 'darma_digikala';
const collections = await api('GET','/collections');
if (!collections.some(entry => entry.collection === shelf)) {
  await api('POST','/collections',{
    collection:shelf, meta:{icon:'storefront',translations:translated('کالاهای دیجی‌کالا')},
    fields:[{field:'id',type:'integer',schema:{is_primary_key:true,has_auto_increment:true},meta:{hidden:true}}]
  });
}
const shelfFields = await api('GET','/fields/'+shelf);
const definitions = [
  {field:'title',type:'string',meta:{interface:'input',required:true,translations:translated('نام کالا')}},
  {field:'url',type:'text',meta:{interface:'input',required:true,translations:translated('لینک صفحه کالا در دیجی‌کالا'),note:'https://www.digikala.com/product/dkp-…',validation:{_and:[{url:{_regex:'^https://(www[.])?digikala[.]com/product/dkp-[0-9]+(/|$)'}}]}}},
  {field:'image',type:'uuid',meta:{interface:'file-image',special:['file'],required:true,translations:translated('عکس کالا')}},
  {field:'sort',type:'integer',meta:{interface:'input',translations:translated('ترتیب نمایش')}},
  {field:'visible',type:'boolean',schema:{default_value:false},meta:{interface:'boolean',special:['cast-boolean'],translations:translated('نمایش در فروشگاه')}}
];
for (const definition of definitions) {
  if (!shelfFields.some(entry=>entry.field === definition.field)) await api('POST','/fields/'+shelf,definition);
}
const shelfRelations = await api('GET','/relations/'+shelf);
if (!shelfRelations.some(entry=>entry.field === 'image')) {
  await api('POST','/relations',{collection:shelf,field:'image',related_collection:'directus_files',schema:{on_delete:'SET NULL'}});
}
await api('PATCH','/collections/'+shelf,{meta:{sort_field:'sort',display_template:'{{title}}'}});
console.log('DARMA_DIGIKALA_READY');
