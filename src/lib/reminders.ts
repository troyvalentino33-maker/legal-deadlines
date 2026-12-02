import { listAllUsers, listDeadlines, recordReminder, reminderSentOn } from "./db";
import { sendEmail } from "./email";
import { daysUntil, dueLabel, needsAttention } from "./deadlines";

/** Local calendar day as YYYY-MM-DD, used to send at most one digest per day. */
function today(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type ReminderResult = {
  email: string;
  status: "sent" | "dry-run" | "already-sent-today" | "nothing-due" | "error";
  count?: number;
  error?: string;
};

/**
 * Find every user with a deadline that needs attention and email them a
 * single digest. Runs at most once per user per day.
 */
export async function sendDueReminders(): Promise<ReminderResult[]> {
  const day = today();
  const results: ReminderResult[] = [];

  for (const user of listAllUsers()) {
    const due = listDeadlines(user.id)
      .filter((d) => !d.done && needsAttention(d.due))
      .sort((a, b) => daysUntil(a.due) - daysUntil(b.due));

    if (due.length === 0) {
      results.push({ email: user.email, status: "nothing-due" });
      continue;
    }
    if (reminderSentOn(user.id, day)) {
      results.push({ email: user.email, status: "already-sent-today", count: due.length });
      continue;
    }

    const plainLines = due.map(
      (d) =>
        `- ${d.title}${d.matter ? ` (${d.matter})` : ""} — ${dueLabel(daysUntil(d.due))} · due ${d.due}`,
    );
    const htmlItems = due
      .map(
        (d) =>
          `<li><strong>${escapeHtml(d.title)}</strong>${
            d.matter ? ` (${escapeHtml(d.matter)})` : ""
          } — ${dueLabel(daysUntil(d.due))} · due ${d.due}</li>`,
      )
      .join("");

    const count = due.length;
    const subject = `${count} legal deadline${count === 1 ? "" : "s"} need your attention`;

    const result = await sendEmail({
      to: user.email,
      subject,
      text: `You have ${count} deadline${count === 1 ? "" : "s"} needing attention:\n\n${plainLines.join(
        "\n",
      )}\n\n— Deadline Tracker`,
      html: `<p>You have <strong>${count}</strong> deadline${
        count === 1 ? "" : "s"
      } needing attention:</p><ul>${htmlItems}</ul><p>— Deadline Tracker</p>`,
    });

    if (!result.ok) {
      results.push({ email: user.email, status: "error", error: result.error });
      continue;
    }

    recordReminder(user.id, day);
    results.push({ email: user.email, status: result.dryRun ? "dry-run" : "sent", count });
  }

  return results;
}
