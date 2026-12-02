import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Deadline, DeadlineKind } from "./deadlines";

type Row = {
  id: number;
  title: string;
  matter: string;
  due: string;
  kind: string;
  done: number;
};

// Reuse one connection across hot reloads so we don't open many files.
const globalForDb = globalThis as unknown as { deadlineDb?: DatabaseSync };

function open(): DatabaseSync {
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "deadlines.db"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS deadlines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      matter TEXT NOT NULL DEFAULT '',
      due TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'Other',
      done INTEGER NOT NULL DEFAULT 0
    )
  `);
  return db;
}

function getDb(): DatabaseSync {
  if (!globalForDb.deadlineDb) globalForDb.deadlineDb = open();
  return globalForDb.deadlineDb;
}

export function listDeadlines(): Deadline[] {
  const rows = getDb()
    .prepare("SELECT id, title, matter, due, kind, done FROM deadlines")
    .all() as Row[];

  return rows
    .map((r) => ({
      id: r.id,
      title: r.title,
      matter: r.matter,
      due: r.due,
      kind: r.kind as DeadlineKind,
      done: r.done === 1,
    }))
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.due.localeCompare(b.due);
    });
}

export function insertDeadline(d: {
  title: string;
  matter: string;
  due: string;
  kind: DeadlineKind;
}): void {
  getDb()
    .prepare("INSERT INTO deadlines (title, matter, due, kind, done) VALUES (?, ?, ?, ?, 0)")
    .run(d.title, d.matter, d.due, d.kind);
}

export function setDone(id: number, done: boolean): void {
  getDb().prepare("UPDATE deadlines SET done = ? WHERE id = ?").run(done ? 1 : 0, id);
}

export function deleteDeadline(id: number): void {
  getDb().prepare("DELETE FROM deadlines WHERE id = ?").run(id);
}
