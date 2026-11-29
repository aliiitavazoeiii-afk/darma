import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { seoMetadata } from "@/lib/metadata";
export const metadata = seoMetadata({title:"راهنمای انتخاب سایز دارما",description:"جدول تبدیل سایز لباس زنانه به سایز دارما",path:"/size-guide",indexable:false});
export default function SizeGuide() {
  const sizes = [["M","۳۶ تا ۳۸"],["L","۳۸ تا ۴۰"],["XL","۴۰ تا ۴۲"],["2XL","۴۲ تا ۴۴"],["3XL","۴۴ تا ۴۶"]];
  return <><SiteHeader/><main className="guide-page"><h1>راهنمای انتخاب سایز</h1><p>بازهٔ سایز معمول لباست را انتخاب کن.</p>
    <div className="size-choices">{sizes.map(([size,range]) => <details name="fit" key={size}><summary>{range}</summary><p>سایز متناظر دارما <strong dir="ltr">{size}</strong> است.</p></details>)}</div>
    <p>پاسخ‌ها از جدول سایزبندی دارما هستند. گفت‌وگو با دستیار هوشمند در مرحلهٔ بعد اضافه می‌شود.</p></main><SiteFooter/></>;
}
