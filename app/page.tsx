import { collectionSwatches } from "@/lib/collection-swatches";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { collections } from "@/lib/catalog";
import { JsonLd } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { getCmsHome, getCmsCategories, getCmsArticles, publicCmsImage, validatedHeroFont } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [copy, categories, articles] = await Promise.all([getCmsHome(), getCmsCategories(), getCmsArticles()]);
  const heroDesktop = publicCmsImage(copy.hero_image) ?? "/media/hero-desktop.webp";
  const heroMobile = publicCmsImage(copy.hero_mobile_image) ?? (copy.hero_image ? heroDesktop : "/media/hero-mobile.webp");
  const font = validatedHeroFont(copy.hero_persian_font, copy.hero_licensed_font);
  const dailyImage = publicCmsImage(copy.daily_image);
  const bestImage = publicCmsImage(copy.best_image);
  return (<>
    <SiteHeader />
    <main className="atelier">
      <section className="opening hero--product" data-hero-font={font} aria-labelledby="hero-title">
        {font === "licensed" && <style>{`@font-face{font-family:"Darma Licensed Webfont";src:url("/api/font/${copy.hero_licensed_font}") format("woff2");font-weight:100 900;font-display:swap}`}</style>}
        <div className="opening-copy hero__copy">
          <span className="kicker">{copy.hero_eyebrow ?? "DARMA INTIMATES"}</span>
          <h1 id="hero-title">برای هر روز،<br/><em>دارما.</em></h1>
          <p>{copy.hero_subtitle ?? "مجموعه لباس زیر زنانه دارما؛ از مدل‌های ساده و راحتی تا بافت‌های توری و پک‌های چندعددی."}</p>
          <div className="opening-actions"><Link className="studio-button" href="/shop">{copy.hero_cta_label ?? "مشاهده مجموعه‌ها"}</Link><a href="#size-guide">راهنمای سایز</a></div>
        </div>
        <figure className="opening-photo">
          <picture><source media="(max-width: 650px)" srcSet={heroMobile}/><img src={heroDesktop} alt="مجموعه لباس زیر زنانه دارما" width="960" height="540" fetchPriority="high"/></picture>
          <figcaption><span lang="en">Darma.</span><small lang="en">INTIMATES</small></figcaption>
        </figure>
      </section>
      <section className="fabric-section" aria-labelledby="fabric-title">
        <header className="section-heading"><div><span className="kicker">THE COLLECTIONS</span><h2 id="fabric-title">{copy.collections_title ?? "مجموعه‌های دارما"}</h2>{copy.collections_text && <p>{copy.collections_text}</p>}</div><Link href="/shop">همه مجموعه‌ها</Link></header>
        <div className="fabric-shelf">{["everyday", "lace", "comfort", "packs"].map(slug => {
          const entry = collections.find(c => c.slug === slug)!;
          const category = categories.find(c => c.slug === slug);
          if (category && !category.visible) return null;
          return <Link key={slug} className={"fabric fabric-" + slug} href={"/shop/" + slug}>
            <div className="fabric-image"><img src={publicCmsImage(category?.image) ?? collectionSwatches[slug]} alt="" loading="lazy"/></div>
            <div className="fabric-caption"><strong>{category?.name ?? entry.name}</strong><span lang="en">{entry.eyebrow}</span></div>
          </Link>;
        })}</div>
      </section>
      <section className="fit-panel" id="size-guide" aria-labelledby="fit-title">
        <div><span className="kicker">SIZE GUIDE</span><h2 id="fit-title">سایز من کدام است؟</h2><p>سایز معمول لباس خود را با سایزبندی دارما تطبیق دهید.</p></div>
        <details><summary>جدول سایزبندی دارما</summary><table><thead><tr><th>سایز دارما</th><th>سایز لباس</th></tr></thead><tbody>
          {[["M","۳۶ تا ۳۸"],["L","۳۸ تا ۴۰"],["XL","۴۰ تا ۴۲"],["2XL","۴۲ تا ۴۴"],["3XL","۴۴ تا ۴۶"]].map(([label,range]) => <tr key={label}><th scope="row" dir="ltr">{label}</th><td>{range}</td></tr>)}
        </tbody></table></details>
      </section>
      {dailyImage && copy.daily_title && <section className="atelier-feature"><img src={dailyImage} alt="" loading="lazy"/><div><span className="kicker">{copy.daily_eyebrow}</span><h2>{copy.daily_title}</h2><p>{copy.daily_text}</p><Link href="/shop">{copy.daily_cta_label ?? "مشاهده مجموعه"}</Link></div></section>}
      {bestImage && <section className="atelier-feature"><img src={bestImage} alt="" loading="lazy"/><div><span className="kicker">{copy.best_eyebrow}</span><h2>{copy.best_title ?? "پک‌های دارما"}</h2><p>{copy.best_text}</p><Link href="/shop/packs">{copy.best_cta_label ?? "مشاهده پک‌ها"}</Link></div></section>}
      <section className="journal"><span className="kicker">DARMA JOURNAL</span><h2>{copy.magazine_title ?? "مجله دارما"}</h2>{copy.magazine_text && <p>{copy.magazine_text}</p>}{articles.map(a => <article key={a.slug}><h3>{a.title}</h3><p>{a.summary}</p></article>)}<Link href="/magazine">مشاهده موضوعات مجله</Link></section>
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
