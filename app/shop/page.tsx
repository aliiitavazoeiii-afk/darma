import { formats, patterns } from "@/lib/shop-navigation";
import type { Metadata } from "next";
import Link from "next/link";

import { seoMetadata } from "@/lib/metadata";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCmsHome, getCmsCategories, publicCmsImage } from "@/lib/cms";
import { getCmsPublishedProducts } from "@/lib/cms-products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = seoMetadata({
  title: "مجموعه شورت زنانه دارما",
  description: "مجموعه‌های شورت زنانه دارما را بر اساس نوع مدل و بسته‌بندی بررسی کنید. فهرست محصولات پس از تأیید مشخصات و موجودی منتشر می‌شود.",
  path: "/shop",
  indexable: false
});

export default async function ShopPage() {
  const [copy,editorCategories,products]=await Promise.all([
    getCmsHome(),getCmsCategories(),getCmsPublishedProducts()
  ]);
  const shownCollections = patterns.flatMap(c => {
    const editor = editorCategories.find(item => item.slug === c.slug);
    if (editor && !editor.visible) return [];
    return [{...c, name: c.name, image: publicCmsImage(editor?.image) ?? "/media/color/"+c.photo+".webp"}];
  });
  return (
    <>
      <SiteHeader />
      <main className="inner-shell">
        <header className="inner-hero">
          <span className="editorial-label">THE COLLECTIONS</span>
          <h1>فروشگاه دارما</h1>
          <p>{copy.shop_page_intro??"از بافت توری تا مدل‌های روزمره، مجموعه دلخواهتان را انتخاب کنید."}</p>
        </header>
        <div className="inner-body">
          <div className="inner-breadcrumbs"><Link href="/">خانه</Link><span>/</span><span>فروشگاه</span></div>
          <h2>مدل‌ها بر اساس تعداد</h2><div className="format-links">{formats.map(f => <Link key={f.slug} href={"/shop/"+f.slug}>{f.name}</Link>)}</div>
          <h2>مجموعه‌ها</h2>
          <div className="collection-links">
            {shownCollections.map((collection) => (
              <Link href={"/shop/" + collection.slug} className="collection-link" key={collection.slug}>
                <img className="shop-swatch" src={collection.image} alt="" loading="lazy"/><strong>{collection.name}</strong><small></small>
              </Link>
            ))}
          </div>
          {products.length>0&&<section aria-labelledby="published-products-title">
            <h2 id="published-products-title">محصولات تأییدشده دارما</h2>
            <div className="darma-product-grid">
              {products.map(p=>(
                <Link key={p.slug} className="darma-product-tile" href={"/product/"+p.slug}>
                  {p.image&&<img src={p.image} alt={p.title} loading="lazy" decoding="async"/>}
                  <strong>{p.title}</strong>
                  <span>{new Intl.NumberFormat("fa-IR").format(Math.min(...p.variants.map(v=>v.priceIrr))/10)} تومان</span>
                </Link>
              ))}
            </div>
          </section>}
          <p className="note-panel">خرید آنلاین هنوز فعال نشده است.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
