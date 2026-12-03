// The business rules that make the app profitable: a free tier that is
// genuinely useful, and a paid Pro tier that removes the limits and unlocks
// the extras. Change the numbers below in one place to re-price the app.

export type Plan = "free" | "pro";

/** Pro price, in Kenyan shillings, per lawyer, per month. */
export const PRO_PRICE_KES = 2000;

/** The same price in US dollars, shown only as a reference. */
export const PRO_PRICE_USD = 15;

/** Render a shilling amount the local way, e.g. 2000 -> "KES 2,000". */
export function kes(amount: number): string {
  return `KES ${amount.toLocaleString("en-US")}`;
}

/** How the Pro price is shown on the pricing page. */
export const PRO_PRICE_DISPLAY = kes(PRO_PRICE_KES);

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
