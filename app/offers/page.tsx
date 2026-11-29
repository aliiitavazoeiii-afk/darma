import Link from "next/link";
import { getCmsHome, publicCmsImage } from "@/lib/cms";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { seoMetadata } from "@/lib/metadata";
export const dynamic = "force-dynamic";
export const metadata = seoMetadata({title:"تخفیف امروز دارما",description:"کمپین‌های روز دارما",path:"/offers",indexable:false});
export default async function Offers() {
  const copy=await getCmsHome();
  const image=publicCmsImage(copy.daily_image);
  return <><SiteHeader/><main className="guide-page"><h1>تخفیف امروز</h1>{image && copy.daily_title ? <article><img className="offer-photo" src={image} alt=""/><h2>{copy.daily_title}</h2><p>{copy.daily_text}</p></article> : <p>امروز پیشنهاد تخفیفی منتشر نشده است.</p>}<Link className="studio-button" href="/shop">{copy.daily_cta_label ?? "مشاهده مدل‌ها"}</Link></main><SiteFooter/></>;
}
