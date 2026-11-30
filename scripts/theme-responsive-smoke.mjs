#!/usr/bin/env node
/**
 * Chromium layout/color smoke for the real Next.js production build.
 * Uses dummy/no CMS connection (preserves editorial defaults and real hero).
 * Non-mutating; captures desktop/tablet/mobile screenshots as CI artifacts.
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import fs from "node:fs";
import assert from "node:assert/strict";
const port="31427",origin="http://127.0.0.1:"+port;
const server=spawn(process.execPath,[
  "node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",port
],{env:{...process.env,NEXT_PUBLIC_SITE_LIVE:"false",DARMA_CMS_URL:"",DARMA_CMS_TOKEN:""},stdio:["ignore","pipe","pipe"]});
let output="";
server.stdout.on("data",d=>output+=d);
server.stderr.on("data",d=>output+=d);
const viewports=[
  {name:"mobile",width:375,height:812},
  {name:"tablet",width:768,height:1024},
  {name:"desktop",width:1440,height:900}
];
const pages=["/","/shop","/shop/packs","/magazine","/about","/contact","/offers","/size-guide","/assistant","/shop/striped","/shop/printed","/shop/single","/shop/pack-3","/shop/pack-4","/shop/pack-5"];
let browser;
try{
  let ready=false;
  for(let i=0;i<80;i++){
    try{
      const response=await fetch(origin+"/",{signal:AbortSignal.timeout(1600)});
      if(response.status===200){ready=true;break;}
    }catch{}
    await delay(450);
  }
  assert.ok(ready,"Production Next.js server did not start: "+output.slice(-1500));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || undefined,args:["--no-sandbox"]});
  fs.mkdirSync("test-artifacts/mocha-elegance",{recursive:true});
  for(const viewport of viewports){
    const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},
      deviceScaleFactor:1,locale:"fa-IR",reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    for(const route of pages){
      const r=await page.goto(origin+route,{waitUntil:"domcontentloaded",timeout:30000});
      assert.equal(r?.status(),200,viewport.name+" "+route+" must HTTP 200");
      assert.equal(await page.locator("h1").count(),1,viewport.name+" "+route+" single H1");
      const measure=await page.evaluate(()=>{
        const root=document.documentElement,style=getComputedStyle(root);
        const rgb=(str)=>str.replace(/\s+/g,"");
        const footer=document.querySelector(".site-footer");
        return {
          documentWidth:root.scrollWidth,viewportWidth:root.clientWidth,
          palette:{
            espresso:style.getPropertyValue("--brand-espresso").trim(),
            mocha:style.getPropertyValue("--brand-mocha").trim(),
            sage:style.getPropertyValue("--brand-sage").trim(),
            cream:style.getPropertyValue("--brand-cream").trim()
          },
          footerBg:footer?rgb(getComputedStyle(footer).backgroundColor):""
        };
      });
      assert.ok(measure.documentWidth<=measure.viewportWidth+2,
        viewport.name+" "+route+" horizontal body overflow "+
        measure.documentWidth+">"+measure.viewportWidth);
      assert.equal(measure.palette.espresso.toLowerCase(),"#49362f");
      assert.equal(measure.palette.mocha.toLowerCase(),"#c7ad96");
      assert.equal(measure.palette.sage.toLowerCase(),"#788779");
      assert.equal(measure.palette.cream.toLowerCase(),"#f8f5f0");
      if(route!=="/assistant") assert.equal(measure.footerBg,"rgb(18,57,132)",viewport.name+" "+route+" footer must use brand blue");
      if(route==="/"){
        const hero=page.locator(".opening-photo img");
        assert.equal(await hero.count(),1,"Approved real hero image must still render");
        const img=await hero.evaluate(async node=>{await node.decode().catch(()=>{});return {src:node.getAttribute("src"),valid:node.complete&&node.naturalWidth>0}});
        assert.equal(img.src,"/media/color/hero.webp","Owner photo URL may not be changed");
        assert.ok(img.valid,"Hero photo must decode in "+viewport.name);
        assert.equal(await page.locator(".fabric-shelf a").count(),3);
        assert.equal(await page.locator(".quick-row a").count(),3);
        const fit=page.locator(".quick.fit");
        const fitState=await fit.evaluate(node=>{
          const label=node.querySelector('b[data-text="fit_label"]');
          const other=[...node.parentElement.querySelectorAll('.quick:not(.fit) > b')];
          const original=getComputedStyle(label).position;
          const image=document.createElement("img");image.alt="";image.src="/media/color/hero.webp";node.prepend(image);
          const clipped=getComputedStyle(label).clipPath;
          const width=label.getBoundingClientRect().width;
          const otherPositions=other.map(x=>getComputedStyle(x).position);
          image.remove();
          return {original,clipped,width,otherPositions,restored:getComputedStyle(label).position};
        });
        assert.equal(fitState.original,"static","Size-guide fallback label remains visible");
        assert.equal(fitState.clipped,"inset(50%)","Uploaded size-guide image must not have a duplicate visible label");
        assert.equal(fitState.width,1,"Label remains accessible but visually hidden");
        assert.equal(fitState.restored,"static","Removing the artwork restores the fallback label");
        assert.deepEqual(fitState.otherPositions,["static","static"],"Other quick card labels remain unchanged");
        assert.equal(await fit.getAttribute("href"),"/assistant");
        await page.locator(".model-menu summary").click();
        assert.ok(await page.locator(".model-menu a[href='/shop/pack-4']").isVisible());
        const menu=page.locator(".model-menu[open] div");
        const layering=await menu.evaluate(node=>{
          const rect=node.getBoundingClientRect(),header=node.closest(".atelier-nav");
          const stripeY=header.getBoundingClientRect().bottom-9;
          const stripeX=rect.left+rect.width/2;
          const overlaps=stripeY>rect.top&&stripeY<rect.bottom;
          return {overlaps,menuOnTop:!overlaps||node.contains(document.elementFromPoint(stripeX,stripeY)),
            rowZ:Number(getComputedStyle(header.querySelector(".atelier-nav__row")).zIndex),
            stripeZ:Number(getComputedStyle(header,"::after").zIndex)};
        });
        assert.ok(layering.rowZ>layering.stripeZ&&layering.menuOnTop,"Menu must paint above the decorative header stripe");
        for(const link of await menu.locator("a").all()){
          await link.click({trial:true});
        }
        const logoHeight=await page.locator(".color-logo img").evaluate(node=>node.getBoundingClientRect().height);
        assert.ok(Math.abs(logoHeight-Math.max(44,Math.min(88,viewport.width*.073)))<1,"Logo must render at the approved larger responsive size");
        const logo = await page.locator(".color-logo").boundingBox();
        const header = await page.locator(".atelier-nav").boundingBox();
        assert.ok(Math.abs(logo.x + logo.width / 2 - header.x - header.width / 2) < 1, "Logo is centered in the header");
        await page.locator(".model-menu summary").click();
        assert.equal(await page.locator(".opening .opening-copy").count(),0,"No separate yellow text panel");
        assert.equal(await page.locator(".opening .studio-button").count(),0,"No separate hero CTA");
        assert.equal(await page.locator(".opening-banner-link").getAttribute("href"),"/shop","Full hero remains a real shop link");
        const banner=await hero.evaluate(node=>{
          const rect=node.getBoundingClientRect(),section=node.closest(".opening").getBoundingClientRect();
          return {width:rect.width,height:rect.height,sectionWidth:section.width,sectionHeight:section.height,naturalWidth:node.naturalWidth,naturalHeight:node.naturalHeight,fit:getComputedStyle(node).objectFit};
        });
        assert.ok(Math.abs(banner.width-banner.sectionWidth)<=2,"Hero image fills full width");
        assert.ok(Math.abs(banner.height-banner.sectionHeight)<=2,"No extra hero panel or vertical whitespace");
        assert.ok(Math.abs(banner.height-banner.width*banner.naturalHeight/banner.naturalWidth)<=2,"Hero preserves original image ratio");
        assert.equal(banner.fit,"contain","Hero must not crop the artwork");
      }
      if(route==="/assistant"){
        const name=page.getByRole("textbox",{name:"اسم شما"});
        await page.evaluate(()=>document.fonts.ready);
        await page.screenshot({path:"test-artifacts/mocha-elegance/"+viewport.name+"-assistant.png",fullPage:true,animations:"disabled"});
        await name.fill("سارا");
        await page.getByRole("button",{name:"ارسال",exact:true}).click();
        await page.getByRole("log").getByText("سارا عزیز،",{exact:false}).waitFor();
        await page.getByRole("button",{name:"راهنمای سایز",exact:true}).click();
        await page.getByRole("button",{name:"۳۶ تا ۳۸",exact:true}).click();
        await page.getByRole("log").getByText("طبق جدول دارما، سایز متناظر M است.",{exact:false}).waitFor();
        const message=page.getByRole("textbox",{name:"پیام شما"});
        await message.fill("سلام");
        await page.getByRole("button",{name:"انتخاب ایموجی"}).click();
        await page.getByRole("button",{name:"😊",exact:true}).click();
        assert.ok((await message.inputValue()).includes("😊"));
        await page.route("**/api/assistant",async route=>{
          const payload=route.request().postDataJSON();
          assert.ok(payload.messages.at(-1).content.includes("😊"));
          await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({answer:"سلام سارا، چطور کمکت کنم؟ 😊"})});
        });
        await message.press("Enter");
        await page.getByRole("log").getByText("سلام سارا، چطور کمکت کنم؟ 😊",{exact:true}).waitFor();
        await page.getByRole("button",{name:"شروع دوباره",exact:true}).click();
        await name.waitFor();
      }
      if(route==="/size-guide"){
        const option=page.locator(".size-choices details").first();
        await option.locator("summary").click();
        assert.ok(await option.locator("strong").isVisible());
      }
      if(route==="/"||route==="/shop"||route==="/shop/packs"){
        await page.evaluate(()=>document.fonts.ready);
        const name=route==="/"? "home" : route.slice(1).replace(/\//g,"-");
        await page.screenshot({
          path:"test-artifacts/mocha-elegance/"+viewport.name+"-"+name+".png",
          fullPage:true,animations:"disabled",timeout:25000
        });
      }
    }
    assert.deepEqual(errors,[],viewport.name+" unexpected JS runtime errors");
    console.log("DARMA VIEWPORT PASS "+viewport.name+" "+viewport.width+"px / "+pages.length+" routes");
    await page.close();
  }
  console.log("DARMA MOCHA RESPONSIVE BROWSER / SCREENSHOT SMOKE: PASS");
}catch(e){
  console.error("DARMA MOCHA RESPONSIVE TEST FAILED:",e);
  process.exitCode=1;
}finally{
  if(browser)await browser.close();
  server.kill("SIGTERM");
  await delay(300);
}
