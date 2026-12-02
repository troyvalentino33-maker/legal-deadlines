"use client";

import { useMemo, useState } from "react";
import styles from "./page.module.css";
import { editDeadline, removeDeadline, toggleDone } from "./actions";
import {
  KINDS,
  REPEATS,
  REMINDER_WINDOW_DAYS,
  daysUntil,
  dueLabel,
  repeatLabel,
  type Deadline,
  type DeadlineKind,
} from "@/lib/deadlines";

type Status = "all" | "open" | "done";

const STATUS_LABELS: Record<Status, string> = { all: "All", open: "Open", done: "Done" };

function badgeClass(days: number): string {
  if (days < 0) return styles.badgeOverdue;
  if (days <= 3) return styles.badgeSoon;
  return styles.badgeOk;
}

export function DeadlineList({ items, today }: { items: Deadline[]; today: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [kind, setKind] = useState<DeadlineKind | "all">("all");

  const todayDate = useMemo(() => new Date(`${today}T00:00:00`), [today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((d) => {
      if (status === "open" && d.done) return false;
      if (status === "done" && !d.done) return false;
      if (kind !== "all" && d.kind !== kind) return false;
      if (q && !`${d.title} ${d.matter}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, status, kind]);

  const open = filtered.filter((d) => !d.done);
  const overdue = open.filter((d) => daysUntil(d.due, todayDate) < 0);
  const dueSoon = open.filter((d) => {
    const days = daysUntil(d.due, todayDate);
    return days >= 0 && days <= REMINDER_WINDOW_DAYS;
  });
  const upcoming = open.filter((d) => daysUntil(d.due, todayDate) > REMINDER_WINDOW_DAYS);
  const completed = filtered.filter((d) => d.done);

  return (
    <>
      {items.length > 0 && (
        <div className={styles.filters}>
          <input
            className={styles.search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or matter…"
            aria-label="Search deadlines"
          />
          <div className={styles.tabs} role="group" aria-label="Filter by status">
            {(["all", "open", "done"] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`${styles.tab} ${status === s ? styles.tabActive : ""}`}
                onClick={() => setStatus(s)}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          <select
            className={styles.select}
            value={kind}
            onChange={(e) => setKind(e.target.value as DeadlineKind | "all")}
            aria-label="Filter by type"
          >
            <option value="all">All types</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          {items.length === 0
            ? "No deadlines yet. Add your first one above."
            : "No deadlines match your search."}
        </div>
      ) : (
        <div className={styles.groups}>
          <DeadlineGroup title="Overdue" items={overdue} today={todayDate} />
          <DeadlineGroup title="Due soon" items={dueSoon} today={todayDate} />
          <DeadlineGroup title="Upcoming" items={upcoming} today={todayDate} />
          <DeadlineGroup title="Completed" items={completed} today={todayDate} />
        </div>
      )}
    </>
  );
}

function DeadlineGroup({ title, items, today }: { title: string; items: Deadline[]; today: Date }) {
  if (items.length === 0) return null;

  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>
        {title}
        <span className={styles.groupCount}>{items.length}</span>
      </h2>
      <ul className={styles.list}>
        {items.map((d) => (
          <DeadlineItem key={d.id} d={d} today={today} />
        ))}
      </ul>
    </section>
  );
}

function DeadlineItem({ d, today }: { d: Deadline; today: Date }) {
  const days = daysUntil(d.due, today);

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
