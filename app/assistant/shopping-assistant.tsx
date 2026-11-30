"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import styles from "./assistant.module.css";

function Headset({className}:{className?:string}) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 28V22a16 16 0 0 1 32 0v7M40 31c0 8-7 12-14 12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/><rect x="5" y="21" width="9" height="15" rx="4" fill="currentColor"/><rect x="34" y="21" width="9" height="15" rx="4" fill="currentColor"/><rect x="21" y="40" width="8" height="5" rx="2.5" fill="currentColor"/></svg>;
}
function Avatar() {
  return <svg viewBox="0 0 160 160" aria-hidden="true" className={styles.avatar}>
    <defs><clipPath id="darma-avatar-round"><circle cx="80" cy="80" r="77"/></clipPath></defs>
    <circle cx="80" cy="80" r="77" fill="#ffe1c1" stroke="#f4d0ad"/>
    <g clipPath="url(#darma-avatar-round)" stroke="#33241e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M45 145c1-15 18-21 25-23h20c13 3 25 10 26 23l4 15H41z" fill="#f3b981"/>
      <path d="M69 112v12c0 8 22 8 22 0v-12" fill="#f6b48a"/>
      <ellipse cx="92" cy="28" rx="20" ry="18" fill="#69402c"/>
      <path d="M39 92c-6-44 13-65 42-65 30 0 47 23 43 63l-8 22-69-1z" fill="#69402c"/>
      <path d="M42 77c-1-26 14-45 38-45 26 0 42 17 42 45" fill="none" stroke="#eee1c5" strokeWidth="6"/>
      <path d="M48 75c14-3 26-11 34-28 9 15 18 23 32 29v15c0 25-15 36-34 36S46 112 46 92z" fill="#ffd0a6"/>
      <path d="M57 89q5-7 11 0m25 0q5-7 11 0" fill="none"/>
      <path d="M72 106q8 11 16 0" fill="#fff5e8"/>
      <path d="M79 94l-2 5h4" fill="none" stroke="#bb825d"/>
      <ellipse cx="57" cy="100" rx="6" ry="4" fill="#ef947c" stroke="none"/><ellipse cx="104" cy="100" rx="6" ry="4" fill="#ef947c" stroke="none"/>
      <rect x="35" y="72" width="15" height="31" rx="7" fill="#50352c"/><rect x="112" y="72" width="15" height="31" rx="7" fill="#50352c"/>
      <path d="M120 99q0 17-28 17" fill="none" strokeWidth="4"/><rect x="87" y="113" width="12" height="6" rx="3" fill="#33241e"/>
      <path d="M61 132q19 15 38 0" stroke="#fff1dd" strokeWidth="4" fill="none"/>
    </g>
  </svg>;
}
function Briefs({className}:{className:string}) {
  return <svg className={className} viewBox="0 0 100 70" fill="none" aria-hidden="true"><path d="M8 10Q50 20 92 10L95 27Q67 38 59 63H41Q33 38 5 27Z M8 18Q50 28 92 18 M6 28Q33 45 39 61 M94 28Q67 45 61 61" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>;
}
function Smile() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/><path d="M8 14c2 4 6 4 8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="8.5" cy="9" r="1" fill="currentColor"/><circle cx="15.5" cy="9" r="1" fill="currentColor"/></svg>; }
type Message = {role:"user"|"assistant";text:string};
const sizeRanges = [["M","۳۶ تا ۳۸"],["L","۳۸ تا ۴۰"],["XL","۴۰ تا ۴۲"],["2XL","۴۲ تا ۴۴"],["3XL","۴۴ تا ۴۶"]] as const;
export function ShoppingAssistant({title}:{title:ReactNode}) {
  const [name,setName]=useState("");
  const [input,setInput]=useState("");
  const [messages,setMessages]=useState<Message[]>([]);
  const [chooseSize,setChooseSize]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [emojiOpen,setEmojiOpen]=useState(false);
  const inFlight=useRef(false);
  const field=useRef<HTMLTextAreaElement>(null);
  const bottom=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if(messages.length) bottom.current?.scrollIntoView({block:"nearest"}); },[messages,busy]);
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value=input.trim();
    if(!value || inFlight.current) return;
    setEmojiOpen(false);setError("");
    if(!name){
      setName(value);
      setMessages([{role:"user",text:value},{role:"assistant",text:value+" عزیز، خوشحالم که اینجایی! می‌تونی برای انتخاب سایز یا دیدن محصولات از من کمک بگیری. از کجا شروع کنیم؟"}]);
    } else {
      const next:Message[]=[...messages,{role:"user",text:value}];
      setMessages(next);setInput("");setChooseSize(false);
      inFlight.current=true;setBusy(true);
      try {
        const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:(next.length>24?[next[0],...next.slice(-23)]:next).map(m=>({role:m.role,content:m.text}))})});
        const data=await response.json();
        if(!response.ok || typeof data.answer!=="string")throw new Error(typeof data.error==="string"?data.error:"ارتباط با مشاور برقرار نشد.");
        setMessages([...next,{role:"assistant",text:data.answer}]);
      } catch(e) {
        setMessages(messages);setInput(value);setError(e instanceof Error?e.message:"ارتباط با مشاور برقرار نشد.");
      } finally {inFlight.current=false;setBusy(false);}
      return;
    }
    setInput("");
  }
  function showSizes(){
    if(inFlight.current)return;setError("");
    setChooseSize(true);
    setMessages(prev=>[...prev,{role:"user",text:"راهنمای سایز"},{role:"assistant",text:"بازه سایز معمول لباس زنانه‌ات رو انتخاب کن."}]);
  }
  function selectSize(size:string,range:string){
    if(inFlight.current)return;setError("");
    setChooseSize(false);
    setMessages(prev=>[...prev,{role:"user",text:range},{role:"assistant",text:"طبق جدول دارما، سایز متناظر "+size+" است. برای اطمینان، راهنمای سایز مدل موردنظرت را هم بررسی کن."}]);
  }
  function reset(){if(inFlight.current)return;setName("");setInput("");setMessages([]);setChooseSize(false);setError("");setEmojiOpen(false);field.current?.focus();}
  useEffect(()=>{const el=field.current;if(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight,128)+"px";}},[input]);
  function addEmoji(emoji:string){
    const el=field.current;const start=el?.selectionStart??input.length,end=el?.selectionEnd??start;
    const updated=input.slice(0,start)+emoji+input.slice(end);
    if(updated.length>(name?1000:60))return;
    setInput(updated);setEmojiOpen(false);
    requestAnimationFrame(()=>{el?.focus();el?.setSelectionRange(start+emoji.length,start+emoji.length);});
  }
  return <main className={styles.page} dir="rtl">
    <section className={styles.panel} aria-labelledby="assistant-title">
      <header className={styles.header}>
        <div className={styles.identity}><Headset className={styles.headset}/><div>{title}<span className={styles.status}>راهنمای دارما</span></div></div>
        <Link href="/" className={styles.logo} aria-label="بازگشت به صفحه اصلی دارما"><span dir="ltr">DARMA</span><small>دارما</small></Link>
      </header>
      <div className={styles.conversation}>
        {!name ? <div className={styles.welcome}>
          <Briefs className={styles.patternA}/><Briefs className={styles.patternB}/><Briefs className={styles.patternC}/><Briefs className={styles.patternD}/>
          <div className={styles.avatarWrap}><Avatar/><span className={styles.rays} aria-hidden="true"><i/><i/><i/></span></div>
          <h2>سلام به دارما خوش اومدی 👋</h2>
          <p>من مشاور خرید و راهنمای سایز شما هستم.<br/>به چه اسمی می‌تونم صداتون بکنم؟</p>
        </div> : <div className={styles.history} role="log" aria-live="polite">
          {messages.map((m,i)=><div key={i} className={m.role==="user"?styles.userMessage:styles.assistantMessage}>{m.text}</div>)}
          {busy && <div className={styles.assistantMessage} role="status">مشاور در حال نوشتن… <span aria-hidden="true">● ● ●</span></div>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.actions}>
            {chooseSize ? sizeRanges.map(([size,range])=><button type="button" disabled={busy} key={size} onClick={()=>selectSize(size,range)}>{range}</button>) : <button type="button" disabled={busy} onClick={showSizes}>راهنمای سایز</button>}
            <Link href="/shop">مشاهده محصولات</Link><Link href="/size-guide">جدول سایز</Link><button type="button" disabled={busy} onClick={reset}>شروع دوباره</button>
          </div><div ref={bottom}/>
        </div>}
      </div>
      <form className={styles.composer} onSubmit={send}>
        <textarea rows={1} ref={field} aria-label={name?"پیام شما":"اسم شما"} placeholder={name?"پیامت رو بنویس...":"اسم خودتون رو بنویسید..."} value={input} onChange={e=>setInput(e.target.value)} maxLength={name?1000:60} autoComplete="off" enterKeyHint="send" disabled={busy} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}if(e.key==="Escape")setEmojiOpen(false);}} required/>
        <button type="button" disabled={busy} className={styles.smile} aria-label="انتخاب ایموجی" aria-expanded={emojiOpen} onClick={()=>setEmojiOpen(!emojiOpen)}><Smile/></button>
        {emojiOpen && <div className={styles.emojiPicker} role="group" aria-label="ایموجی‌ها">{["😊","❤️","😍","🙏","😂","😘","🥰","🤔","👍","👋","✨","🌸","💛","💚","👌","🙈","😅","😢","😎","🛍️","🎁","💜","🤍","🙌"].map(emoji=><button type="button" key={emoji} onClick={()=>addEmoji(emoji)}>{emoji}</button>)}</div>}
        <button type="submit" disabled={busy} className={styles.send} aria-label="ارسال"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
      </form>
      <small className={styles.privacy}>مشاور هوش مصنوعی دارما؛ برای پاسخ‌گویی، پیام‌ها به OpenAI ارسال می‌شوند. اطلاعات حساس وارد نکنید.</small>
    </section>
  </main>;
}
