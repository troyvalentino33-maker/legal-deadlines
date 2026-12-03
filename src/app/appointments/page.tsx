import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import styles from "../page.module.css";
import { getCurrentUser } from "@/lib/auth";
import { listAppointments } from "@/lib/db";
import { daysUntil } from "@/lib/deadlines";
import { FREE_APPOINTMENT_LIMIT, PLAN_NAMES, isPro, type Plan } from "@/lib/plans";
import { dateLabel, timeLabel, whenLabel, type Appointment } from "@/lib/appointments";
import { addAppointment, editAppointment, removeAppointment } from "../appointment-actions";
import { logout } from "../auth-actions";
import { Logo } from "../logo";
import { Nav } from "../nav";

export const metadata = { title: "Appointments · Deadline Tracker" };

function badgeClass(days: number): string {
  if (days === 0 || days === 1) return styles.badgeSoon;
  return styles.badgeOk;
}

export default function AppointmentsPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <Suspense fallback={<div className={styles.empty}>Loading…</div>}>
          <AuthenticatedAppointments />
        </Suspense>
      </div>
    </div>
  );
}

async function AuthenticatedAppointments() {
  // Session is request-time data; opt this boundary out of prerender.
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.brand}>
            <Logo className={styles.logo} />
            <h1 className={styles.title}>Appointments</h1>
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
        <Nav active="appointments" />
        <p className={styles.subtitle}>
          Client meetings, consultations and court appearances — with the time and the place.
        </p>
      </header>
      <Suspense fallback={<div className={styles.empty}>Loading appointments…</div>}>
        <AppointmentsBoard userId={user.id} plan={user.plan} />
      </Suspense>
    </>
  );
}

async function AppointmentsBoard({ userId, plan }: { userId: number; plan: Plan }) {
  // Read freshly on every request instead of at build time.
  await connection();
  const items = listAppointments(userId);
  const atLimit = plan === "free" && items.length >= FREE_APPOINTMENT_LIMIT;

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const today = new Date(`${todayISO}T00:00:00`);

  const todayItems: Appointment[] = [];
  const tomorrow: Appointment[] = [];
  const thisWeek: Appointment[] = [];
  const later: Appointment[] = [];
  const past: Appointment[] = [];

  for (const a of items) {
    const days = daysUntil(a.date, today);
    if (days < 0) past.push(a);
    else if (days === 0) todayItems.push(a);
    else if (days === 1) tomorrow.push(a);
    else if (days <= 7) thisWeek.push(a);
    else later.push(a);
  }

  return (
    <>
      {plan === "free" && !atLimit ? (
        <div className={styles.usage}>
          Free plan · {items.length} of {FREE_APPOINTMENT_LIMIT} appointments used ·{" "}
          <Link href="/pricing">Upgrade</Link>
        </div>
      ) : null}

      {atLimit ? (
        <div className={styles.upgrade}>
          <div className={styles.upgradeText}>
            <strong>You&rsquo;ve reached the Free plan limit.</strong> Free keeps up to{" "}
            {FREE_APPOINTMENT_LIMIT} appointments. Upgrade to Pro for unlimited appointments
            and deadlines.
          </div>
          <Link className={styles.upgradeBtn} href="/pricing">
            Upgrade to Pro
          </Link>
        </div>
      ) : (
      <form className={styles.form} action={addAppointment}>
        <div className={styles.formRow}>
          <label className={styles.field}>
            <span className={styles.label}>What is the appointment?</span>
            <input
              className={styles.input}
              name="title"
              placeholder="e.g. Client consultation"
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
            <span className={styles.label}>Date</span>
            <input className={styles.input} type="date" name="date" required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Time</span>
            <input className={styles.input} type="time" name="time" />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Location</span>
            <input className={styles.input} name="location" placeholder="e.g. Courtroom 3" />
          </label>
        </div>
        <label className={styles.field}>
          <span className={styles.label}>Notes</span>
          <input className={styles.input} name="notes" placeholder="Anything to remember" />
        </label>
        <button className={styles.submit} type="submit">
          Add appointment
        </button>
      </form>
      )}

      {items.length === 0 ? (
        <div className={styles.empty}>No appointments yet. Add your first one above.</div>
      ) : (
        <div className={styles.groups}>
          <ApptGroup title="Today" items={todayItems} today={today} />
          <ApptGroup title="Tomorrow" items={tomorrow} today={today} />
          <ApptGroup title="This week" items={thisWeek} today={today} />
          <ApptGroup title="Later" items={later} today={today} />
          <ApptGroup title="Past" items={past} today={today} />
        </div>
      )}
    </>
  );
}

function ApptGroup({ title, items, today }: { title: string; items: Appointment[]; today: Date }) {
  if (items.length === 0) return null;

  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>
        {title}
        <span className={styles.groupCount}>{items.length}</span>
      </h2>
      <ul className={styles.list}>
        {items.map((a) => (
          <ApptItem key={a.id} a={a} today={today} />
        ))}
      </ul>
    </section>
  );
}

function ApptItem({ a, today }: { a: Appointment; today: Date }) {
  const days = daysUntil(a.date, today);

  return (
    <li className={styles.item}>
      <div className={styles.row}>
        <div className={styles.itemMain}>
          <div className={styles.itemTitle}>{a.title}</div>
          <div className={styles.itemMeta}>
            <span className={styles.kind}>{timeLabel(a.time)}</span>
            {dateLabel(a.date)}
            {a.matter ? ` · ${a.matter}` : ""}
            {a.location ? ` · ${a.location}` : ""}
          </div>
          {a.notes ? <div className={styles.notes}>{a.notes}</div> : null}
        </div>
        <span className={`${styles.badge} ${badgeClass(days)}`}>{whenLabel(days)}</span>
        <form className={styles.iconForm} action={removeAppointment}>
          <input type="hidden" name="id" value={a.id} />
          <button className={styles.del} type="submit" aria-label="Delete appointment">
            ×
          </button>
        </form>
      </div>
      <details className={styles.edit}>
        <summary className={styles.editToggle}>Edit</summary>
        <form className={styles.editForm} action={editAppointment}>
          <input type="hidden" name="id" value={a.id} />
          <div className={styles.formRow}>
            <label className={styles.field}>
              <span className={styles.label}>What is the appointment?</span>
              <input className={styles.input} name="title" defaultValue={a.title} required />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Matter / client</span>
              <input className={styles.input} name="matter" defaultValue={a.matter} />
            </label>
          </div>
          <div className={styles.formRow}>
            <label className={styles.field}>
              <span className={styles.label}>Date</span>
              <input className={styles.input} type="date" name="date" defaultValue={a.date} required />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Time</span>
              <input className={styles.input} type="time" name="time" defaultValue={a.time} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Location</span>
              <input className={styles.input} name="location" defaultValue={a.location} />
            </label>
          </div>
          <label className={styles.field}>
            <span className={styles.label}>Notes</span>
            <input className={styles.input} name="notes" defaultValue={a.notes} />
          </label>
          <button className={styles.submit} type="submit">
            Save changes
          </button>
        </form>
      </details>
    </li>
  );
}
