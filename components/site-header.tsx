import Link from "next/link";
import { formats } from "@/lib/shop-navigation";

export function SiteHeader() {
  return <header className="atelier-nav"><div className="atelier-nav__row">
    <Link href="/" className="color-logo" aria-label="صفحه اصلی دارما"><img src="/media/darma-logo.webp" width="71" height="50" alt="دارما"/></Link>
    <nav aria-label="فهرست اصلی">
      <details className="model-menu"><summary>مدل‌ها</summary><div>{formats.map(f => <Link key={f.slug} href={"/shop/"+f.slug}>{f.name}</Link>)}<Link href="/shop">همه مدل‌ها</Link></div></details>
      <Link href="/#collections">مجموعه‌ها</Link><Link href="/size-guide">راهنمای انتخاب سایز</Link><Link href="/magazine">مجله دارما</Link>
    </nav>
    <Link href="/contact" className="nav-contact">تماس با ما</Link>
  </div></header>;
}
