export type Appointment = {
  id: number;
  title: string;
  matter: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24-hour) or "" when no time is set
  location: string;
  notes: string;
};

/** "9:30 AM" style label, or "All day" when no time was given. */
export function timeLabel(time: string): string {
  if (!time) return "All day";
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h)) return time;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? "AM" : "PM";
  return `${hour12}:${String(m ?? 0).padStart(2, "0")} ${suffix}`;
}

/** "Mon 8 Dec" style label for an ISO date. */
export function dateLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

/** Friendly relative label for a day offset (days from today). */
export function whenLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `In ${days} days`;
}
