// The business rules that make the app profitable: a free tier that is
// genuinely useful, and a paid Pro tier that removes the limits and unlocks
// the extras. Change the numbers below in one place to re-price the app.

export type Plan = "free" | "pro";

/** Pro price, in US dollars, per lawyer, per month. */
export const PRO_PRICE_PER_MONTH = 15;

/** How many open deadlines a free account may keep. */
export const FREE_DEADLINE_LIMIT = 20;

/** How many appointments a free account may keep. */
export const FREE_APPOINTMENT_LIMIT = 20;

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
