import Link from "next/link";

export function SiteHeader() {
  return <header className="atelier-nav">
    <div className="atelier-nav__row">
      <Link href="/" className="wordmark" lang="en" aria-label="دارما، صفحه اصلی">Darma<span>.</span></Link>
      <nav aria-label="فهرست اصلی"><Link href="/shop">مجموعه‌ها</Link><Link href="/shop/packs">پک‌های دارما</Link><Link href="/magazine">مجله</Link><Link href="/about">درباره دارما</Link></nav>
      <Link href="/contact" className="nav-contact">تماس با دارما</Link>
    </div>
  </header>;
}
