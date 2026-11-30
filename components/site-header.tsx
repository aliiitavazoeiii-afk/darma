import Link from "next/link";
import { formats } from "@/lib/shop-navigation";

export function SiteHeader() {
  return (
    <header className="atelier-nav">
      <div className="atelier-nav__row">
        <nav className="header-links" aria-label="خرید">
          <details className="model-menu">
            <summary>مدل‌ها</summary>
            <div>
              {formats.map(format => <Link key={format.slug} href={"/shop/" + format.slug}>{format.name}</Link>)}
              <Link href="/shop">همه مدل‌ها</Link>
            </div>
          </details>
          <Link href="/#collections">مجموعه‌ها</Link>
        </nav>
        <Link href="/" className="color-logo" aria-label="صفحه اصلی دارما">
          <img src="/media/darma-logo-blue.webp" width="320" height="226" alt="دارما"/>
        </Link>
        <nav className="header-links" aria-label="فروش و ارتباط">
          <Link href="/contact#wholesale">فروش عمده</Link>
          <Link href="/contact" className="header-contact">تماس با ما</Link>
        </nav>
      </div>
    </header>
  );
}
