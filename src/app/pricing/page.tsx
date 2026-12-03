import Link from "next/link";
import { Logo } from "../logo";
import { PricingGrid } from "./pricing-grid";
import styles from "./pricing.module.css";

export const metadata = { title: "Pricing · Muntino" };

export default function PricingPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.top}>
          <Link className={styles.brand} href="/">
            <Logo className={styles.logo} />
            <span className={styles.brandName}>Muntino</span>
          </Link>
          <nav className={styles.topNav}>
            <Link href="/login">Log in</Link>
            <Link className={styles.topCta} href="/signup">
              Start free
            </Link>
          </nav>
        </header>

        <div className={styles.hero}>
          <h1 className={styles.h1}>Simple pricing for busy lawyers</h1>
          <p className={styles.lede}>Start free. Upgrade when your practice outgrows the limits.</p>
        </div>

        <PricingGrid />

        <p className={styles.foot}>
          Shown in your chosen currency. Pay by M-Pesa, card or bank transfer. No setup fees.
        </p>
      </div>
    </div>
  );
}
