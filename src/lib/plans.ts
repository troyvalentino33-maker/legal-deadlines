// The business rules that make the app profitable: a free tier that is
// genuinely useful, and a paid Pro tier that removes the limits and unlocks
// the extras. Change the numbers below in one place to re-price the app.

export type Plan = "free" | "pro";

/** Currencies the pricing page can show. */
export type CurrencyCode = "KES" | "USD" | "EUR" | "GBP" | "ZAR" | "NGN";

export type Currency = {
  code: CurrencyCode;
  /** Pro price per lawyer, per month, as a friendly rounded local amount. */
  pro: number;
};

/**
 * Kenya is home, so KES is the base price. The other amounts are rounded
 * local equivalents so a lawyer anywhere sees a familiar-looking price.
 * Adjust any number here to re-price that market.
 */
export const CURRENCIES: readonly Currency[] = [
  { code: "KES", pro: 2000 },
  { code: "USD", pro: 15 },
  { code: "EUR", pro: 14 },
  { code: "GBP", pro: 12 },
  { code: "ZAR", pro: 280 },
  { code: "NGN", pro: 22000 },
];

/** Format an amount in a currency, e.g. (2000, "KES") -> "KES 2,000". */
export function formatPrice(amount: number, code: CurrencyCode): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** How many open deadlines a free account may keep. */
export const FREE_DEADLINE_LIMIT = 5;

/** How many appointments a free account may keep. */
export const FREE_APPOINTMENT_LIMIT = 5;

export const PLAN_NAMES: Record<Plan, string> = { free: "Free", pro: "Pro" };

/** What a lawyer gets on the paid plan. */
export const PRO_PERKS = [
  "Unlimited deadlines",
  "Unlimited appointments",
  "Document vault (coming soon)",
  "Automatic email reminders (coming soon)",
  "Priority support",
];

export function isPro(plan: Plan): boolean {
  return plan === "pro";
}
