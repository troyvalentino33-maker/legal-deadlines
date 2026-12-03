"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CURRENCIES,
  FREE_APPOINTMENT_LIMIT,
  FREE_DEADLINE_LIMIT,
  PRO_PERKS,
  formatPrice,
  type CurrencyCode,
} from "@/lib/plans";
import styles from "./pricing.module.css";

// The two plan cards plus a small currency picker, so a lawyer anywhere can
// see the price in a currency that looks familiar. Defaults to KES.
export function PricingGrid() {
  const [code, setCode] = useState<CurrencyCode>("KES");
  const currency = CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];

  return (
    <>
      <div className={styles.currencyPicker}>
        <span className={styles.currencyLabel}>Show prices in</span>
        {CURRENCIES.map((c) => (
          <button
            key={c.code}
            type="button"
            className={c.code === code ? styles.curActive : styles.cur}
            aria-pressed={c.code === code}
            onClick={() => setCode(c.code)}
          >
            {c.code}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2 className={styles.planName}>Free</h2>
          <div className={styles.price}>
            <span className={styles.amount}>{formatPrice(0, currency.code)}</span>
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
            <span className={styles.amount}>{formatPrice(currency.pro, currency.code)}</span>
            <span className={styles.per}>/ lawyer / month</span>
          </div>
          <p className={styles.cardNote}>For practices that run on the app every day.</p>
          <ul className={styles.features}>
            {PRO_PERKS.map((perk) => (
              <li key={perk}>{perk}</li>
            ))}
          </ul>
          <div className={styles.proCta}>Upgrade to Pro — coming soon</div>
          <p className={styles.proNote}>
            Pay by M-Pesa, card or bank transfer when the app launches. Cancel any time.
          </p>
        </section>
      </div>
    </>
  );
}
