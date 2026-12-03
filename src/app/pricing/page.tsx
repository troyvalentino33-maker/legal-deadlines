import Link from "next/link";
import { Logo } from "../logo";
import {
  FREE_APPOINTMENT_LIMIT,
  FREE_DEADLINE_LIMIT,
  PRO_PERKS,
  PRO_PRICE_DISPLAY,
  PRO_PRICE_USD,
} from "@/lib/plans";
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

        <div className={styles.grid}>
          <section className={styles.card}>
            <h2 className={styles.planName}>Free</h2>
            <div className={styles.price}>
              <span className={styles.amount}>KES 0</span>
              <span className={styles.per}>forever</span>
            </div>
            <p className={styles.cardNote}>Everything a solo practice needs to get organised.</p>
            <ul className={styles.features}>
              <li>Up to {FREE_DEADLINE_LIMIT} deadlines</li>
              <li>Up to {FREE_APPOINTMENT_LIMIT} appointments</li>
              <li>Recurring deadlines</li>
              <li>Works on any device</li>
            </ul>
            <Link className={styles.freeBtn} href="/signup">
              Create free account
            </Link>
          </section>

          <section className={`${styles.card} ${styles.cardPro}`}>
            <div className={styles.ribbon}>Most popular</div>
            <h2 className={styles.planName}>Pro</h2>
            <div className={styles.price}>
              <span className={styles.amount}>{PRO_PRICE_DISPLAY}</span>
              <span className={styles.per}>/ lawyer / month</span>
            </div>
            <p className={styles.cardNote}>
              For practices that run on the app every day. About ${PRO_PRICE_USD}.
            </p>
            <ul className={styles.features}>
              {PRO_PERKS.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
            <div className={styles.proCta}>Upgrade to Pro — coming soon</div>
            <p className={styles.proNote}>
              Pay by M-Pesa, Visa or Mastercard when the app launches. Cancel any time.
            </p>
          </section>
        </div>

        <p className={styles.foot}>
          Prices in Kenyan shillings. Pay by M-Pesa, Visa or Mastercard. No setup fees.
        </p>
      </div>
    </div>
  );
}
