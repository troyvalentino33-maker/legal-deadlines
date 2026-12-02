import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import styles from "./page.module.css";
import { getCurrentUser } from "@/lib/auth";
import { listDeadlines } from "@/lib/db";
import {
  KINDS,
  REPEATS,
  REMINDER_WINDOW_DAYS,
  daysUntil,
  dueLabel,
  needsAttention,
  repeatLabel,
  type Deadline,
} from "@/lib/deadlines";
import { addDeadline, editDeadline, removeDeadline, toggleDone } from "./actions";
import { logout } from "./auth-actions";

function badgeClass(days: number): string {
  if (days < 0) return styles.badgeOverdue;
  if (days <= 3) return styles.badgeSoon;
  return styles.badgeOk;
}

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        {/* Reading the session cookie can't be prerendered, so it streams in
            behind a Suspense boundary while the static shell loads instantly. */}
        <Suspense fallback={<div className={styles.empty}>Loading…</div>}>
          <AuthenticatedHome />
        </Suspense>
      </div>
    </div>
  );
}

async function AuthenticatedHome() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>Deadline tracker</h1>
          <div className={styles.account}>
            <span className={styles.user}>{user.email}</span>
            <form action={logout}>
              <button className={styles.logout} type="submit">
                Log out
              </button>
            </form>
          </div>
        </div>
        <p className={styles.subtitle}>
          Never miss a filing or hearing date. Saved on the server, so it works from any device.
        </p>
      </header>
      <Suspense fallback={<div className={styles.empty}>Loading deadlines…</div>}>
        <Dashboard userId={user.id} />
      </Suspense>
    </>
  );
}

async function Dashboard({ userId }: { userId: number }) {
  // Read freshly on every request instead of at build time.
  await connection();
  const items = listDeadlines(userId);

  const open = items.filter((d) => !d.done);
  const overdue = open.filter((d) => daysUntil(d.due) < 0);
  const dueSoon = open.filter(
    (d) => daysUntil(d.due) >= 0 && daysUntil(d.due) <= REMINDER_WINDOW_DAYS,
  );
  const upcoming = open.filter((d) => daysUntil(d.due) > REMINDER_WINDOW_DAYS);
  const completed = items.filter((d) => d.done);

  const openCount = open.length;
  const overdueCount = overdue.length;

  const reminders = items
    .filter((d) => !d.done && needsAttention(d.due))
    .sort((a, b) => daysUntil(a.due) - daysUntil(b.due));

  return (
    <>
      {reminders.length > 0 ? (
        <section className={styles.reminders}>
          <div className={styles.remindersHead}>
            <span className={styles.remindersTitle}>
              {reminders.length} deadline{reminders.length === 1 ? "" : "s"} need
              {reminders.length === 1 ? "s" : ""} your attention
            </span>
            <span className={styles.remindersHint}>Overdue first, then anything due within 7 days.</span>
          </div>
          <ul className={styles.remindersList}>
            {reminders.map((d) => {
              const days = daysUntil(d.due);
              return (
                <li key={d.id} className={styles.reminderItem}>
                  <span className={styles.reminderText}>
                    <strong>{d.title}</strong>
                    {d.matter ? ` · ${d.matter}` : ""}
                  </span>
                  <span className={`${styles.badge} ${badgeClass(days)}`}>{dueLabel(days)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <div className={styles.allClear}>You&rsquo;re all clear — nothing due in the next 7 days.</div>
      )}

      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statValue}>{openCount}</div>
          <div className={styles.statLabel}>Open deadlines</div>
        </div>
        <div className={`${styles.stat} ${overdueCount > 0 ? styles.statDanger : ""}`}>
          <div className={styles.statValue}>{overdueCount}</div>
          <div className={styles.statLabel}>Overdue</div>
        </div>
      </div>

      <form className={styles.form} action={addDeadline}>
        <div className={styles.formRow}>
          <label className={styles.field}>
            <span className={styles.label}>What is due?</span>
            <input
              className={styles.input}
              name="title"
              placeholder="e.g. File statement of appeal"
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Matter / client</span>
            <input className={styles.input} name="matter" placeholder="e.g. Okafor v. State" />
          </label>
        </div>
        <div className={styles.formRow}>
          <label className={styles.field}>
            <span className={styles.label}>Due date</span>
            <input className={styles.input} type="date" name="due" required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Type</span>
            <select className={styles.select} name="kind" defaultValue="Filing">
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Repeat</span>
            <select className={styles.select} name="repeat" defaultValue="">
              {REPEATS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button className={styles.submit} type="submit">
          Add deadline
        </button>
      </form>

      {items.length === 0 ? (
        <div className={styles.empty}>No deadlines yet. Add your first one above.</div>
      ) : (
        <div className={styles.groups}>
          <DeadlineGroup title="Overdue" items={overdue} />
          <DeadlineGroup title="Due soon" items={dueSoon} />
          <DeadlineGroup title="Upcoming" items={upcoming} />
          <DeadlineGroup title="Completed" items={completed} />
        </div>
      )}
    </>
  );
}

function DeadlineGroup({ title, items }: { title: string; items: Deadline[] }) {
  if (items.length === 0) return null;

  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>
        {title}
        <span className={styles.groupCount}>{items.length}</span>
      </h2>
      <ul className={styles.list}>
        {items.map((d) => (
          <DeadlineItem key={d.id} d={d} />
        ))}
      </ul>
    </section>
  );
}

function DeadlineItem({ d }: { d: Deadline }) {
  const days = daysUntil(d.due);

  return (
    <li className={`${styles.item} ${d.done ? styles.done : ""}`}>
      <div className={styles.row}>
        <form className={styles.iconForm} action={toggleDone}>
          <input type="hidden" name="id" value={d.id} />
          <input type="hidden" name="done" value={d.done ? "1" : "0"} />
          <button
            className={styles.check}
            type="submit"
            aria-label={d.done ? "Mark as not done" : "Mark as done"}
          >
            {d.done ? "✓" : ""}
          </button>
        </form>
        <div className={styles.itemMain}>
          <div className={styles.itemTitle}>{d.title}</div>
          <div className={styles.itemMeta}>
            <span className={styles.kind}>{d.kind}</span>
            {d.repeat ? (
              <span className={styles.repeat}>&#8635; {repeatLabel(d.repeat)}</span>
            ) : null}
            {d.matter ? `${d.matter} · ` : ""}
            {d.due}
          </div>
        </div>
        {!d.done && (
          <span className={`${styles.badge} ${badgeClass(days)}`}>{dueLabel(days)}</span>
        )}
        <form className={styles.iconForm} action={removeDeadline}>
          <input type="hidden" name="id" value={d.id} />
          <button className={styles.del} type="submit" aria-label="Delete deadline">
            ×
          </button>
        </form>
      </div>
      <details className={styles.edit}>
        <summary className={styles.editToggle}>Edit</summary>
        <form className={styles.editForm} action={editDeadline}>
          <input type="hidden" name="id" value={d.id} />
          <div className={styles.formRow}>
            <label className={styles.field}>
              <span className={styles.label}>What is due?</span>
              <input className={styles.input} name="title" defaultValue={d.title} required />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Matter / client</span>
              <input
                className={styles.input}
                name="matter"
                defaultValue={d.matter}
                placeholder="e.g. Okafor v. State"
              />
            </label>
          </div>
          <div className={styles.formRow}>
            <label className={styles.field}>
              <span className={styles.label}>Due date</span>
              <input
                className={styles.input}
                type="date"
                name="due"
                defaultValue={d.due}
                required
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Type</span>
              <select className={styles.select} name="kind" defaultValue={d.kind}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Repeat</span>
              <select className={styles.select} name="repeat" defaultValue={d.repeat}>
                {REPEATS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button className={styles.submit} type="submit">
            Save changes
          </button>
        </form>
      </details>
    </li>
  );
}
