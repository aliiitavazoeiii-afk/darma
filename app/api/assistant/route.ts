import { NextResponse } from "next/server";
import { privateCmsRead } from "@/lib/cms";
import { parseSettings, parseFaq, localReply, relevantFacts, compactHistory, buildInstructions } from "@/lib/assistant-brain.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type StudioConfig={settings:ReturnType<typeof parseSettings>;faq:ReturnType<typeof parseFaq>;expires:number};
let cachedConfig:StudioConfig|null=null;
let loadingConfig:Promise<StudioConfig>|null=null;
async function getStudioConfig():Promise<StudioConfig>{
  if(cachedConfig && cachedConfig.expires>Date.now())return cachedConfig;
  if(loadingConfig)return loadingConfig;
  loadingConfig=(async()=>{
    const [settings,faq]=await Promise.all([
      privateCmsRead("/items/darma_assistant_settings?fields=enabled,tone,sales_notes,fit_notes,max_reply_tokens&limit=1"),
      privateCmsRead("/items/darma_assistant_faq?fields=enabled,question,aliases,answer&filter[enabled][_eq]=true&limit=100&sort=id")
    ]);
    // Keep an already-observed pause in effect during a CMS outage; do not serve stale FAQ facts.
    const next={settings:settings===null?(cachedConfig?.settings??parseSettings(null)):parseSettings(settings),faq:parseFaq(faq),expires:Date.now()+(settings===null||faq===null?5000:30000)};
    cachedConfig=next;return next;
  })();
  try{return await loadingConfig;}finally{loadingConfig=null;}
}
function answer(text:string){return NextResponse.json({answer:text},{headers:{"Cache-Control":"no-store"}});}
type Message = {role:"user"|"assistant";content:string};
const buckets = new Map<string,{count:number;until:number}>();
let day = "", used = 0, active = 0;
function reply(error:string,status:number){return NextResponse.json({error},{status,headers:{"Cache-Control":"no-store"}});}
function quota(ip:string){
  const now=Date.now(), date=new Date(now).toISOString().slice(0,10);
  if(day!==date){day=date;used=0;}
  const configured=Number(process.env.DARMA_ASSISTANT_DAILY_LIMIT || 100);
  const limit=Number.isFinite(configured)?Math.max(1,Math.min(10000,Math.floor(configured))):100;
  for(const [key,value] of buckets){if(value.until<=now)buckets.delete(key);}
  const bucket=buckets.get(ip) || {count:0,until:now+60000};
  if(used>=limit || active>=4 || bucket.count>=8 || buckets.size>=5000)return false;
  bucket.count++;buckets.set(ip,bucket);used++;active++;return true;
}
export async function POST(request:Request){
  const origin=request.headers.get("origin");
  if(origin && origin!=="https://darmawear.ir" && origin!==new URL(request.url).origin)return reply("درخواست نامعتبر است.",403);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return reply("درخواست نامعتبر است.",415);
  const reader=request.body?.getReader();
  if(!reader)return reply("پیام خالی است.",400);
  const decoder=new TextDecoder();let raw="",bytes=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>48000){await reader.cancel();return reply("پیام بیش از حد طولانی است.",413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
  }catch{return reply("درخواست نامعتبر است.",400);}
  let data:unknown;try{data=JSON.parse(raw);}catch{return reply("درخواست نامعتبر است.",400);}
  if(!data || typeof data!=="object" || !("messages" in data) || !Array.isArray(data.messages) || data.messages.length<1 || data.messages.length>24)return reply("پیام نامعتبر است.",400);
  const messages:Message[]=[];
  for(const m of data.messages){
    if(!m || !["user","assistant"].includes(m.role) || typeof m.content!=="string" || !m.content.trim() || m.content.length>4000)return reply("پیام نامعتبر است.",400);
    messages.push({role:m.role,content:m.content});
  }
  if(messages.at(-1)?.role!=="user")return reply("پیام نامعتبر است.",400);
  const config=await getStudioConfig();
  if(!config.settings.enabled)return reply("مشاور موقتاً در دسترس نیست. از جدول سایز یا فروشگاه استفاده کن.",503);
  const latest=messages[messages.length-1].content;
  const direct=localReply(latest,config.settings,config.faq);
  if(direct){console.info("DARMA_ASSISTANT_USAGE",JSON.stringify({source:"local",input_tokens:0,output_tokens:0}));return answer(direct);}
  const key=process.env.OPENAI_API_KEY?.trim();
  if(!key)return reply("مشاور هوشمند هنوز فعال نشده است. می‌تونی از جدول سایز استفاده کنی.",503);
  const ip=(request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown").slice(0,80);
  if(!quota(ip))return reply("ظرفیت گفتگو موقتاً پر شده؛ کمی بعد دوباره امتحان کن.",429);
  try{
    const model=process.env.OPENAI_MODEL?.trim() || "gpt-6-luna";
    const input=compactHistory(messages);
    const instructions=buildInstructions(config.settings,relevantFacts(latest,config.faq));
    const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,...(model==="gpt-6-luna"?{reasoning:{effort:"none"}}:{}),instructions,input,store:false,max_output_tokens:config.settings.maxReplyTokens}),cache:"no-store",signal:AbortSignal.timeout(30000)});
    if(!response.ok){console.warn("Darma assistant upstream status",response.status);return reply("مشاور الان در دسترس نیست. لطفاً کمی بعد دوباره امتحان کن.",502);}
    const result=await response.json() as {output?:{type?:string;content?:{type?:string;text?:string;refusal?:string}[]}[];usage?:{input_tokens?:number;output_tokens?:number;input_tokens_details?:{cached_tokens?:number}}};
    console.info("DARMA_ASSISTANT_USAGE",JSON.stringify({source:"openai",model,input_tokens:result.usage?.input_tokens??null,output_tokens:result.usage?.output_tokens??null,cached_tokens:result.usage?.input_tokens_details?.cached_tokens??null}));
    const text=(result.output || []).flatMap(item=>item.type==="message"?(item.content || []):[]).map(part=>part.type==="output_text"?part.text:part.type==="refusal"?part.refusal:"").filter(Boolean).join("\n").trim();
    if(!text)return reply("پاسخی دریافت نشد؛ لطفاً دوباره امتحان کن.",502);
    return answer(text.slice(0,4000));
  }catch{ return reply("ارتباط با مشاور برقرار نشد. دوباره امتحان کن.",502); }
  finally{active--;}
}
