import {defineInterface,useApi} from '@directus/extensions-sdk';
import {defineComponent,h,inject,ref,watch,onMounted,onBeforeUnmount,resolveComponent} from 'vue';

const slots={
  hero_image:'بنر دسکتاپ',hero_mobile_image:'بنر موبایل',single_image:'مدل‌های تکی',daily_image:'تخفیف امروز',
  fit_image:'راهنمای سایز',solid_image:'مجموعه ساده',stripes_image:'مجموعه راه‌راه',print_image:'مجموعه چاپی',
  best_image:'پک‌های دارما',journal_image:'مجله دارما'
};
const labels={hero_title:'عنوان بنر',hero_subtitle:'متن بنر',hero_cta_label:'دکمه بنر',single_label:'عنوان تکی‌ها',
  discount_label:'عنوان تخفیف',fit_label:'عنوان راهنمای سایز',patterns_heading:'عنوان مجموعه‌ها',solid_label:'عنوان ساده',
  stripes_label:'عنوان راه‌راه',print_label:'عنوان چاپی',packs_heading:'عنوان پک‌ها',magazine_title:'عنوان مجله',
  magazine_text:'متن مجله',journal_cta:'دکمه مجله',footer_about_text:'معرفی دارما',footer_location_text:'متن موقعیت'};
const names={...slots,...labels};
const assetBase='/darma-home-preview/display';
const toolbar={display:'flex',alignItems:'center',gap:'12px',flexWrap:'wrap',marginBlock:'10px'};
const control={background:'var(--theme--background-normal)',color:'inherit',padding:'8px',border:'1px solid var(--theme--border-color)',borderRadius:'6px'};

function cleanPreview(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,base,iframe,form,object,embed,meta[http-equiv],link:not([rel=stylesheet])').forEach(n=>n.remove());
  for(const node of doc.querySelectorAll('*')){
    for(const attr of [...node.attributes]){
      if(attr.name.startsWith('on'))node.removeAttribute(attr.name);
      if(['src','srcset','href'].includes(attr.name) && attr.value.startsWith('/') && node.tagName!=='A')
        node.setAttribute(attr.name,assetBase+attr.value);
    }
  }
  for(const a of doc.querySelectorAll('a')){a.removeAttribute('href');a.tabIndex=0;}
  for(const s of doc.querySelectorAll('style'))s.textContent=s.textContent.replaceAll('/api/font/',assetBase+'/api/font/');
  const style=doc.createElement('style');
  style.textContent='[data-edit],[data-text]{cursor:pointer!important}[data-edit]:hover,[data-text]:hover,[data-selected]{outline:3px dashed #d51c50!important;outline-offset:-3px}';
  doc.head.append(style);
  return '<!doctype html>'+doc.documentElement.outerHTML;
}

const editor=defineComponent({
  props:{disabled:Boolean,nonEditable:Boolean,primaryKey:[Number,String]},
  emits:['setFieldValue'],
  setup(props,{emit}){
    const api=useApi(),values=inject('values',ref({})),frame=ref(),source=ref(''),selected=ref('hero_image'),mobile=ref(false);
    const error=ref(''),loading=ref(false),baseline={},initialText={},urls=new Map();
    let sequence=0,disposed=false;
    const id=value => typeof value==='string'?value:value?.id;
    const doc=()=>frame.value?.contentDocument;
    const selector=key=>'[data-edit="'+(key==='hero_mobile_image'?'hero_image':key)+'"]';
    const queryText=key=>doc()?.querySelector('[data-text="'+key+'"]');
    function change(key,value){
      if(!props.disabled && !props.nonEditable) emit('setFieldValue',{field:key,value});
    }
    async function refresh(){
      const d=doc();if(!d?.querySelector('main'))return;
      const seq=++sequence;
      for(const [key] of Object.entries(labels)){
        const node=queryText(key);if(node)node.textContent=values.value[key] || initialText[key] || '';
      }
      for(const el of d.querySelectorAll('[data-selected]'))el.removeAttribute('data-selected');
      (queryText(selected.value)||d.querySelector(selector(selected.value)))?.setAttribute('data-selected','');
      for(const [key] of Object.entries(slots)){
        if(key==='hero_mobile_image')continue;
        const el=d.querySelector(key==='hero_image'?'figure[data-edit="hero_image"]':selector(key));
        if(!el)continue;
        const slot=key==='hero_image' && mobile.value && id(values.value.hero_mobile_image)?'hero_mobile_image':key;
        const value=id(values.value[slot]);
        let url=baseline[key]?.src || '';
        if(value){
          if(!urls.has(value)){
            const fetchImage=api.get('/assets/'+encodeURIComponent(value),{responseType:'blob'}).then(r=>{
              if(disposed)return '';
              return URL.createObjectURL(r.data);
            }).catch(()=>{urls.delete(value);return '';});
            urls.set(value,fetchImage);
          }
          url=await urls.get(value);
          if(seq!==sequence || disposed)return;
          if(!url){error.value='بارگیری یکی از عکس‌ها ممکن نشد.';continue;}
        }else if(baseline[key]?.assigned)url=baseline[key].fallback;
        let img=el.querySelector('img');
        if(url){
          if(!img){img=d.createElement('img');img.alt='';if(key==='journal_image')img.className='journal-cover';el.prepend(img);}
          img.src=url;img.loading='eager';
        }else if(img)img.remove();
        const icon=el.querySelector('i');if(icon)icon.hidden=!!url;
      }
    }
    const defaults={hero_image:'hero',single_image:'single',solid_image:'solid',stripes_image:'stripes',print_image:'print',best_image:'pack'};
    function ready(){
      const d=doc();if(!d?.querySelector('main'))return;
      d.querySelectorAll('source').forEach(el=>el.remove());
      for(const key of Object.keys(slots)){
        const el=d.querySelector(key==='hero_image'?'figure[data-edit="hero_image"]':selector(key));
        if(el)baseline[key]={src:el.querySelector('img')?.getAttribute('src'),assigned:!!id(values.value[key]),
          fallback:el.dataset.fallback ? assetBase+el.dataset.fallback : defaults[key]?assetBase+'/media/color/'+defaults[key]+'.webp':''};
      }
      for(const key of Object.keys(labels))initialText[key]=queryText(key)?.textContent;
      d.addEventListener('click',e=>{
        const target=e.target.closest('[data-text],[data-edit],a,summary');
        if(!target)return;
        e.preventDefault();
        const key=target.dataset.text || target.closest('[data-edit]')?.dataset.edit;
        if(key)selected.value=key==='hero_image'&&mobile.value?'hero_mobile_image':key;
      },true);
      refresh();
    }
    async function load(){
      loading.value=true;error.value='';
      try{const result=await api.get('/darma-home-preview');source.value=cleanPreview(result.data.html);}
      catch{error.value='پیش‌نمایش فروشگاه در دسترس نیست.';}
      finally{loading.value=false;}
    }
    watch([values,selected,mobile],refresh,{deep:true});
    onMounted(load);
    onBeforeUnmount(()=>{disposed=true;sequence++;for(const url of urls.values())url.then(v=>{if(v)URL.revokeObjectURL(v)});});
    return ()=>h('section',{dir:'rtl',style:{width:'100%'}},[
      h('p','روی عکس یا نوشتهٔ ویترین کلیک کنید. تغییرات را با دکمهٔ ذخیرهٔ بالای صفحه منتشر کنید.'),
      h('div',{style:toolbar},[
        h('a',{href:'/admin/content/darma_digikala',target:'_blank',rel:'noopener',style:control},'مدیریت کالاهای دیجی‌کالا'),
        h('select',{style:control,'aria-label':'بخش ویترین',value:selected.value,onChange:e=>{selected.value=e.target.value;if(selected.value==='hero_mobile_image')mobile.value=true;if(selected.value==='hero_image')mobile.value=false;}},Object.entries(names).map(([k,v])=>h('option',{value:k},v))),
        h('button',{type:'button',style:control,onClick:()=>{mobile.value=!mobile.value;if(selected.value.startsWith('hero_') && selected.value.endsWith('image'))selected.value=mobile.value?'hero_mobile_image':'hero_image';}},mobile.value?'نمای دسکتاپ':'نمای موبایل')
      ]),
      slots[selected.value]?h(resolveComponent('interface-file-image'),{key:selected.value,value:id(values.value[selected.value])??null,collection:'darma_content',field:selected.value,primaryKey:props.primaryKey,disabled:props.disabled||props.nonEditable,onInput:v=>change(selected.value,id(v)??null)}):
        h('textarea',{key:selected.value,'aria-label':names[selected.value],style:{...control,width:'100%'},disabled:props.disabled||props.nonEditable,value:values.value[selected.value]??initialText[selected.value]??'',onInput:e=>change(selected.value,e.target.value)}),
      error.value?h('p',{role:'alert'},[error.value,' ',h('button',{type:'button',onClick:load},'تلاش دوباره')]):null,
      loading.value?h('p','در حال بارگیری ویترین…'):null,
      source.value?h('iframe',{ref:frame,srcdoc:source.value,sandbox:'allow-same-origin',title:'پیش‌نمایش قابل ویرایش صفحه اصلی',onLoad:ready,style:{display:'block',width:mobile.value?'390px':'100%',maxWidth:'100%',height:'72vh',margin:'14px auto',border:'1px solid #8886',background:'#fff'}}):null
    ]);
  }
});
export default defineInterface({id:'darma-home-canvas',name:'ویرایش تصویری ویترین دارما',icon:'web',component:editor,types:['alias'],localTypes:['presentation'],group:'presentation',hideLabel:true,options:null});
