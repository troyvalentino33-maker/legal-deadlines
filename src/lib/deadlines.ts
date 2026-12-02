export type DeadlineKind = "Filing" | "Hearing" | "Meeting" | "Other";

/** How a deadline repeats. "" means it happens once. */
export type Repeat = "" | "weekly" | "monthly" | "yearly";

export type Deadline = {
  id: number;
  title: string;
  matter: string;
  due: string; // YYYY-MM-DD
  kind: DeadlineKind;
  repeat: Repeat;
  done: boolean;
};

export const KINDS: DeadlineKind[] = ["Filing", "Hearing", "Meeting", "Other"];

export const REPEATS: { value: Repeat; label: string }[] = [
  { value: "", label: "Does not repeat" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

/** Short label for a repeat rule ("" for one-off deadlines). */
export function repeatLabel(repeat: Repeat): string {
  return REPEATS.find((r) => r.value === repeat)?.label ?? "";
}

/** Whole days from `from` (today by default) until the due date. Negative means overdue. */
export function daysUntil(due: string, from: Date = new Date()): number {
  const today = new Date(from);
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${due}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** Short human label for the days-remaining value. */
export function dueLabel(days: number): string {
  if (days < 0) {
    const n = Math.abs(days);
    return `${n} day${n === 1 ? "" : "s"} overdue`;
  }
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

/**
 * How urgent a deadline is, for reminding the lawyer.
 * null means it's still far off and doesn't need a nudge yet.
 */
export const REMINDER_WINDOW_DAYS = 7;

export type ReminderLevel = "overdue" | "today" | "soon";

export function reminderLevel(days: number): ReminderLevel | null {
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= REMINDER_WINDOW_DAYS) return "soon";
  return null;
}

/** True when an undone deadline is overdue or lands within the reminder window. */
export function needsAttention(due: string): boolean {
  return reminderLevel(daysUntil(due)) !== null;
}

function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The nth occurrence (n >= 1) of a series that started on `due`. */
function occurrence(due: string, repeat: Repeat, n: number): Date {
  const base = new Date(`${due}T00:00:00`);
  if (repeat === "weekly") {
    const d = new Date(base);
    d.setDate(d.getDate() + 7 * n);
    return d;
  }
  const months = repeat === "yearly" ? 12 * n : n;
  const day = base.getDate();
  const d = new Date(base);
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  // Clamp to the last valid day (Jan 31 -> Feb 28) without drifting the anchor day.
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}

/**
 * The next date a repeating deadline lands on, always strictly after `from`.
 * Returns `due` unchanged when the deadline does not repeat.
 */
export function nextDue(due: string, repeat: Repeat, from: Date = new Date()): string {
  if (!repeat) return due;
  const today = new Date(from);
  today.setHours(0, 0, 0, 0);
  let n = 1;
  let candidate = occurrence(due, repeat, n);
  while (candidate.getTime() <= today.getTime() && n < 600) {
    n += 1;
    candidate = occurrence(due, repeat, n);
  }
  return toISODate(candidate);
}
