import { formats, patterns } from "@/lib/shop-navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

import { JsonLd } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { getCmsHome, getCmsCategories, getCmsArticles, publicCmsImage, validatedHeroFont } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [copy, categories, articles] = await Promise.all([getCmsHome(), getCmsCategories(), getCmsArticles()]);
  const heroDesktop = publicCmsImage(copy.hero_image) ?? "/media/color/hero.webp";
  const heroMobile = publicCmsImage(copy.hero_mobile_image) ?? heroDesktop;
  const font = validatedHeroFont(copy.hero_persian_font, copy.hero_licensed_font);
  const dailyImage = publicCmsImage(copy.daily_image);
  const bestImage = publicCmsImage(copy.best_image);
  return (<>
    <SiteHeader />
    <main className="atelier">
      <section className="opening hero--product" data-hero-font={font} aria-labelledby="hero-title">
        {font === "licensed" && <style>{`@font-face{font-family:"Darma Licensed Webfont";src:url("/api/font/${copy.hero_licensed_font}") format("woff2");font-weight:100 900;font-display:swap}`}</style>}
        <div className="opening-copy hero__copy">
          <h1 id="hero-title">دارما</h1>
          <p>{copy.hero_subtitle ?? "شورت‌های زنانه؛ راحتی رنگی برای هر روز"}</p>
          <Link className="studio-button" href="/shop">{copy.hero_cta_label ?? "مشاهده مدل‌ها"}</Link>
        </div>
        <figure className="opening-photo"><picture><source media="(max-width: 650px)" srcSet={heroMobile}/><img src={heroDesktop} alt="ویترین لباس زیر زنانه دارما" width="800" height="480" fetchPriority="high"/></picture></figure>
      </section>
      <nav className="quick-row" aria-label="انتخاب سریع">
        <Link className="quick single" href="/shop/single"><img src="/media/color/single.webp" alt=""/><b>مدل‌های تکی</b></Link>
        <Link className="quick deal" href="/offers">{dailyImage ? <img src={dailyImage} alt=""/> : <i aria-hidden="true">٪</i>}<b>تخفیف امروز</b></Link>
        <Link className="quick fit" href="/size-guide"><i aria-hidden="true">M · L · XL</i><b>راهنمای انتخاب سایز</b></Link>
      </nav>
      <section className="pattern-section" id="collections"><h2>مجموعه‌ها</h2>
        <div className="fabric-shelf">{patterns.map(p => {
          const record = categories.find(c => c.slug === p.slug);
          if (record && !record.visible) return null;
          return <Link key={p.slug} href={"/shop/"+p.slug}><img loading="lazy" src={publicCmsImage(record?.image) ?? "/media/color/"+p.photo+".webp"} alt=""/><b>{p.name}</b></Link>;
        })}</div>
      </section>
      <section className="pack-banner"><img loading="lazy" src={bestImage ?? "/media/color/pack.webp"} alt=""/><div><h2>پک‌های دارما</h2>
        <div className="format-links">{formats.filter(f=>f.count>1).map(f => <Link key={f.slug} href={"/shop/"+f.slug}>{f.name}</Link>)}<Link href="/shop/packs">همه پک‌ها</Link></div></div></section>
      <section className="journal"><h2>{copy.magazine_title ?? "مجله دارما"}</h2><p>{copy.magazine_text ?? "راهنمای سایز، شناخت پارچه و مراقبت از لباس زیر"}</p>{articles.map(a => <article key={a.slug}><h3>{a.title}</h3><p>{a.summary}</p></article>)}<Link href="/magazine">ورود به مجله</Link></section>
    </main>
    <SiteFooter />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": SITE_URL + "/#organization",
        "name": "دارما",
        "alternateName": "DARMA",
        "url": SITE_URL
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": SITE_URL + "/#website",
        "name": "DARMA",
        "inLanguage": "fa-IR",
        "url": SITE_URL,
        "publisher": { "@id": SITE_URL + "/#organization" }
      }} />
    </>
  );
}
