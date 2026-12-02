export type DeadlineKind = "Filing" | "Hearing" | "Meeting" | "Other";

export type Deadline = {
  id: string;
  title: string;
  matter: string;
  due: string; // YYYY-MM-DD
  kind: DeadlineKind;
  done: boolean;
};

export const KINDS: DeadlineKind[] = ["Filing", "Hearing", "Meeting", "Other"];

const STORAGE_KEY = "legal-deadlines:v1";

/** Read the saved deadlines from this browser (empty list on first visit). */
export function loadDeadlines(): Deadline[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Deadline[]) : [];
  } catch {
    return [];
  }
}

/** Save the deadlines to this browser. */
export function saveDeadlines(list: Deadline[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function newId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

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
