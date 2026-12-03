import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import styles from "./page.module.css";
import { getCurrentUser } from "@/lib/auth";
import { listDeadlines } from "@/lib/db";
import { KINDS, REPEATS, daysUntil, dueLabel, needsAttention } from "@/lib/deadlines";
import { FREE_DEADLINE_LIMIT, PLAN_NAMES, isPro, type Plan } from "@/lib/plans";
import { addDeadline } from "./actions";
import { logout } from "./auth-actions";
import { DeadlineList } from "./deadline-list";
import { Logo } from "./logo";
import { Nav } from "./nav";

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
  // Session + clock are request-time data; opt this boundary out of prerender.
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.brand}>
            <Logo className={styles.logo} />
            <h1 className={styles.title}>Deadline tracker</h1>
          </div>
          <div className={styles.account}>
            <Link
              href="/pricing"
              className={`${styles.planBadge} ${isPro(user.plan) ? styles.planBadgePro : ""}`}
            >
              {PLAN_NAMES[user.plan]} plan
            </Link>
            <span className={styles.user}>{user.email}</span>
            <form action={logout}>
              <button className={styles.logout} type="submit">
                Log out
              </button>
            </form>
          </div>
        </div>
        <Nav active="deadlines" />
        <p className={styles.subtitle}>
          Never miss a filing or hearing date. Saved on the server, so it works from any device.
        </p>
      </header>
      <Suspense fallback={<div className={styles.empty}>Loading deadlines…</div>}>
        <Dashboard userId={user.id} plan={user.plan} />
      </Suspense>
    </>
  );
}

async function Dashboard({ userId, plan }: { userId: number; plan: Plan }) {
  // Read freshly on every request instead of at build time.
  await connection();
  const items = listDeadlines(userId);

  const openCount = items.filter((d) => !d.done).length;
  const overdueCount = items.filter((d) => !d.done && daysUntil(d.due) < 0).length;
  const atLimit = plan === "free" && openCount >= FREE_DEADLINE_LIMIT;

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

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

      {plan === "free" && !atLimit ? (
        <div className={styles.usage}>
          Free plan · {openCount} of {FREE_DEADLINE_LIMIT} open deadlines used ·{" "}
          <Link href="/pricing">Upgrade</Link>
        </div>
      ) : null}

      {atLimit ? (
        <div className={styles.upgrade}>
          <div className={styles.upgradeText}>
            <strong>You&rsquo;ve reached the Free plan limit.</strong> Free keeps up to{" "}
            {FREE_DEADLINE_LIMIT} open deadlines. Upgrade to Pro for unlimited deadlines and
            appointments.
          </div>
          <Link className={styles.upgradeBtn} href="/pricing">
            Upgrade to Pro
          </Link>
        </div>
      ) : (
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
      )}

      <DeadlineList items={items} today={todayISO} />
    </>
  );
}


