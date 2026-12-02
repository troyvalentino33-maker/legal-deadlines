"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import styles from "./page.module.css";
import {
  KINDS,
  daysUntil,
  dueLabel,
  loadDeadlines,
  newId,
  saveDeadlines,
  type Deadline,
  type DeadlineKind,
} from "@/lib/deadlines";

function badgeClass(days: number): string {
  if (days < 0) return styles.badgeOverdue;
  if (days <= 3) return styles.badgeSoon;
  return styles.badgeOk;
}

export default function Home() {
  const [items, setItems] = useState<Deadline[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [title, setTitle] = useState("");
  const [matter, setMatter] = useState("");
  const [due, setDue] = useState("");
  const [kind, setKind] = useState<DeadlineKind>("Filing");

  // Load once when the page opens (browser only).
  useEffect(() => {
    setItems(loadDeadlines());
    setLoaded(true);
  }, []);

  // Save every time the list changes, but only after the first load.
  useEffect(() => {
    if (loaded) saveDeadlines(items);
  }, [items, loaded]);

  const sorted = useMemo(
    () =>
      [...items].sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return a.due.localeCompare(b.due);
      }),
    [items],
  );

  const openCount = items.filter((d) => !d.done).length;
  const overdueCount = items.filter((d) => !d.done && daysUntil(d.due) < 0).length;

  function addDeadline(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !due) return;
    const item: Deadline = {
      id: newId(),
      title: title.trim(),
      matter: matter.trim(),
      due,
      kind,
      done: false,
    };
    setItems((prev) => [...prev, item]);
    setTitle("");
    setMatter("");
    setDue("");
    setKind("Filing");
  }

  function toggle(id: string) {
    setItems((prev) => prev.map((d) => (d.id === id ? { ...d, done: !d.done } : d)));
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((d) => d.id !== id));
  }

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <h1 className={styles.title}>Deadline tracker</h1>
          <p className={styles.subtitle}>
            Never miss a filing or hearing date. Everything is saved in this browser.
          </p>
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
        </header>

        <form className={styles.form} onSubmit={addDeadline}>
          <div className={styles.formRow}>
            <label className={styles.field}>
              <span className={styles.label}>What is due?</span>
              <input
                className={styles.input}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. File statement of appeal"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Matter / client</span>
              <input
                className={styles.input}
                value={matter}
                onChange={(e) => setMatter(e.target.value)}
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
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Type</span>
              <select
                className={styles.select}
                value={kind}
                onChange={(e) => setKind(e.target.value as DeadlineKind)}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button className={styles.submit} type="submit">
            Add deadline
          </button>
        </form>

        {sorted.length === 0 ? (
          <div className={styles.empty}>
            No deadlines yet. Add your first one above.
          </div>
        ) : (
          <ul className={styles.list}>
            {sorted.map((d) => {
              const days = daysUntil(d.due);
              return (
                <li key={d.id} className={`${styles.item} ${d.done ? styles.done : ""}`}>
                  <input
                    className={styles.check}
                    type="checkbox"
                    checked={d.done}
                    onChange={() => toggle(d.id)}
                    aria-label={d.done ? "Mark as not done" : "Mark as done"}
                  />
                  <div className={styles.itemMain}>
                    <div className={styles.itemTitle}>{d.title}</div>
                    <div className={styles.itemMeta}>
                      <span className={styles.kind}>{d.kind}</span>
                      {d.matter ? `${d.matter} · ` : ""}
                      {d.due}
                    </div>
                  </div>
                  {!d.done && (
                    <span className={`${styles.badge} ${badgeClass(days)}`}>{dueLabel(days)}</span>
                  )}
                  <button
                    className={styles.del}
                    onClick={() => remove(d.id)}
                    aria-label="Delete deadline"
                    type="button"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
