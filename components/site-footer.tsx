import Link from "next/link";
import { getCmsHome } from "@/lib/cms";

export async function SiteFooter() {
  const copy = await getCmsHome();
  return <footer className="site-footer atelier-footer">
    <div><Link href="/" className="wordmark" lang="en">Darma.</Link><p data-text="footer_about_text">{copy.footer_about_text ?? "مجموعه‌های لباس زیر زنانه دارما"}</p>{copy.footer_location_text && <p data-text="footer_location_text">{copy.footer_location_text}</p>}</div>
    <nav aria-label="پاورقی"><Link href="/shop">فروشگاه</Link><Link href="/about">داستان دارما</Link><Link href="/contact">تماس با دارما</Link></nav>
  </footer>;
}
