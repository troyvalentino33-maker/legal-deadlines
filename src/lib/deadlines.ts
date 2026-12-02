export type DeadlineKind = "Filing" | "Hearing" | "Meeting" | "Other";

export type Deadline = {
  id: number;
  title: string;
  matter: string;
  due: string; // YYYY-MM-DD
  kind: DeadlineKind;
  done: boolean;
};

export const KINDS: DeadlineKind[] = ["Filing", "Hearing", "Meeting", "Other"];

/** Whole days from today until the due date. Negative means overdue. */
export function daysUntil(due: string): number {
  const today = new Date();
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
