import { formats, patterns } from "@/lib/shop-navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

import { JsonLd } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { getDigikalaCards, getCmsHome, getCmsCategories, getCmsArticles, publicCmsImage, validatedHeroFont } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [copy, categories, articles, cards] = await Promise.all([getCmsHome(), getCmsCategories(), getCmsArticles(), getDigikalaCards()]);
  const heroDesktop = publicCmsImage(copy.hero_image) ?? "/media/color/hero.webp";
  const heroMobile = publicCmsImage(copy.hero_mobile_image) ?? heroDesktop;
  const font = validatedHeroFont(copy.hero_persian_font, copy.hero_licensed_font);
  const patternSlots = {
    everyday: {image: "solid_image", label: "solid_label"},
    striped: {image: "stripes_image", label: "stripes_label"},
    printed: {image: "print_image", label: "print_label"}
  } as const;
  const dailyImage = publicCmsImage(copy.daily_image);
  const bestImage = publicCmsImage(copy.best_image);
  return (<>
    <SiteHeader />
    <main className="atelier">
      <section className="opening hero--product" data-hero-font={font} aria-labelledby="hero-title">
        {font === "licensed" && <style>{`@font-face{font-family:"Darma Licensed Webfont";src:url("/api/font/${copy.hero_licensed_font}") format("woff2");font-weight:100 900;font-display:swap}`}</style>}
        <div className="opening-accessible-copy">
          <h1 id="hero-title" data-text="hero_title">{copy.hero_title ?? "دارما"}</h1>
          <p data-text="hero_subtitle">{copy.hero_subtitle ?? "شورت‌های زنانه؛ راحتی رنگی برای هر روز"}</p>
        </div>
        <figure className="opening-photo" data-edit="hero_image">
          <Link className="opening-banner-link" href="/shop">
            <picture><source media="(max-width: 650px)" srcSet={heroMobile}/><img src={heroDesktop} alt="ویترین لباس زیر زنانه دارما" width="2000" height="700" fetchPriority="high"/></picture>
            <span className="opening-accessible-copy" data-text="hero_cta_label">{copy.hero_cta_label ?? "مشاهده مدل‌ها"}</span>
          </Link>
        </figure>
      </section>
      <nav className="quick-row" aria-label="انتخاب سریع">
        <Link data-edit="single_image" className="quick single" href="/shop/single"><img src={publicCmsImage(copy.single_image) ?? "/media/color/single.webp"} alt=""/><b data-text="single_label">{copy.single_label ?? "مدل‌های تکی"}</b></Link>
        <Link data-edit="daily_image" className="quick deal" href="/offers">{dailyImage && <img src={dailyImage} alt=""/>}<i hidden={!!dailyImage} aria-hidden="true">٪</i><b data-text="discount_label">{copy.discount_label ?? "تخفیف امروز"}</b></Link>
        <Link data-edit="fit_image" className="quick fit" href="/size-guide">{copy.fit_image && <img src={publicCmsImage(copy.fit_image)} alt=""/>}<i hidden={!!copy.fit_image} aria-hidden="true">M · L · XL</i><b data-text="fit_label">{copy.fit_label ?? "راهنمای انتخاب سایز"}</b></Link>
      </nav>
      <section className="pattern-section" id="collections"><h2 data-text="patterns_heading">{copy.patterns_heading ?? "مجموعه‌ها"}</h2>
        <div className="fabric-shelf">{patterns.map(p => {
          const record = categories.find(c => c.slug === p.slug);
          if (record && !record.visible) return null;
          const slot = patternSlots[p.slug as keyof typeof patternSlots];
          return <Link data-fallback={publicCmsImage(record?.image) ?? "/media/color/"+p.photo+".webp"} data-edit={slot.image} key={p.slug} href={"/shop/"+p.slug}><img loading="lazy" src={publicCmsImage(copy[slot.image]) ?? publicCmsImage(record?.image) ?? "/media/color/"+p.photo+".webp"} alt=""/><b data-text={slot.label}>{copy[slot.label] ?? p.name}</b></Link>;
        })}</div>
      </section>
      <section className="pack-banner" data-edit="best_image"><img loading="lazy" src={bestImage ?? "/media/color/pack.webp"} alt=""/><div><h2 data-text="packs_heading">{copy.packs_heading ?? "پک‌های دارما"}</h2>
        <div className="format-links">{formats.filter(f=>f.count>1).map(f => <Link key={f.slug} href={"/shop/"+f.slug}>{f.name}</Link>)}<Link href="/shop/packs">همه پک‌ها</Link></div></div></section>
      {cards.length > 0 && <section className="dk-shelf" aria-labelledby="dk-heading">
        <h2 id="dk-heading">خرید از دیجی‌کالا</h2>
        <div className="dk-products">{cards.map(card => <a key={card.id} href={card.url}>
          <img loading="lazy" src={publicCmsImage(card.image)} alt=""/>{card.title}
        </a>)}</div>
      </section>}
      <section className="journal" data-edit="journal_image">{copy.journal_image && <img className="journal-cover" src={publicCmsImage(copy.journal_image)} alt=""/>}<h2 data-text="magazine_title">{copy.magazine_title ?? "مجله دارما"}</h2><p data-text="magazine_text">{copy.magazine_text ?? "راهنمای سایز، شناخت پارچه و مراقبت از لباس زیر"}</p>{articles.map(a => <article key={a.slug}><h3>{a.title}</h3><p>{a.summary}</p></article>)}<Link href="/magazine" data-text="journal_cta">{copy.journal_cta ?? "ورود به مجله"}</Link></section>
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
