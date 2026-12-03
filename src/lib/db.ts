import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Deadline, DeadlineKind, Repeat } from "./deadlines";
import type { Appointment } from "./appointments";
import type { Plan } from "./plans";

const globalForDb = globalThis as unknown as { deadlineDb?: DatabaseSync };

function ensureColumn(db: DatabaseSync, table: string, column: string, type: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
}

function open(): DatabaseSync {
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "deadlines.db"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS deadlines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      matter TEXT NOT NULL DEFAULT '',
      due TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'Other',
      repeat TEXT NOT NULL DEFAULT '',
      done INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS reminder_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      sent_on TEXT NOT NULL,
      UNIQUE(user_id, sent_on)
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      matter TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      time TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT ''
    );
  `);
  ensureColumn(db, "deadlines", "user_id", "INTEGER");
  ensureColumn(db, "deadlines", "repeat", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "users", "plan", "TEXT NOT NULL DEFAULT 'free'");
  return db;
}

function getDb(): DatabaseSync {
  if (!globalForDb.deadlineDb) globalForDb.deadlineDb = open();
  return globalForDb.deadlineDb;
}

/* ---------- users ---------- */

export type User = { id: number; email: string; plan: Plan };
type UserRow = { id: number; email: string; password_hash: string };

export function createUser(email: string, passwordHash: string): User | null {
  try {
    const info = getDb()
      .prepare("INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)")
      .run(email, passwordHash, new Date().toISOString());
    return { id: Number(info.lastInsertRowid), email, plan: "free" };
  } catch {
    return null; // email already registered
  }
}

export function findUserByEmail(email: string): UserRow | null {
  const row = getDb()
    .prepare("SELECT id, email, password_hash FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;
  return row ?? null;
}

export function findUserById(id: number): User | null {
  const row = getDb().prepare("SELECT id, email, plan FROM users WHERE id = ?").get(id) as
    | User
    | undefined;
  return row ?? null;
}

/* ---------- sessions ---------- */

export function createSession(token: string, userId: number, expiresAt: number): void {
  getDb()
    .prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)")
    .run(token, userId, expiresAt);
}

export function getSession(token: string): { user_id: number; expires_at: number } | null {
  const row = getDb()
    .prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?")
    .get(token) as { user_id: number; expires_at: number } | undefined;
  return row ?? null;
}

export function deleteSession(token: string): void {
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

/* ---------- reminder log (one digest per user per day) ---------- */

export function listAllUsers(): User[] {
  return getDb().prepare("SELECT id, email FROM users").all() as User[];
}

export function reminderSentOn(userId: number, day: string): boolean {
  const row = getDb()
    .prepare("SELECT 1 AS x FROM reminder_log WHERE user_id = ? AND sent_on = ?")
    .get(userId, day);
  return row !== undefined;
}

export function recordReminder(userId: number, day: string): void {
  getDb()
    .prepare("INSERT OR IGNORE INTO reminder_log (user_id, sent_on) VALUES (?, ?)")
    .run(userId, day);
}

/* ---------- deadlines (scoped to a user) ---------- */

type Row = {
  id: number;
  title: string;
  matter: string;
  due: string;
  kind: string;
  repeat: string;
  done: number;
};

function toDeadline(r: Row): Deadline {
  return {
    id: r.id,
    title: r.title,
    matter: r.matter,
    due: r.due,
    kind: r.kind as DeadlineKind,
    repeat: r.repeat as Repeat,
    done: r.done === 1,
  };
}

export function listDeadlines(userId: number): Deadline[] {
  const rows = getDb()
    .prepare(
      "SELECT id, title, matter, due, kind, repeat, done FROM deadlines WHERE user_id = ?",
    )
    .all(userId) as Row[];

  return rows.map(toDeadline).sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.due.localeCompare(b.due);
  });
}

/** How many unfinished deadlines this account is currently tracking. */
export function countOpenDeadlines(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM deadlines WHERE user_id = ? AND done = 0")
    .get(userId) as { n: number };
  return row.n;
}

export function getDeadline(userId: number, id: number): Deadline | null {
  const row = getDb()
    .prepare(
      "SELECT id, title, matter, due, kind, repeat, done FROM deadlines WHERE id = ? AND user_id = ?",
    )
    .get(id, userId) as Row | undefined;
  return row ? toDeadline(row) : null;
}

/** True when an identical open deadline already exists (guards against duplicates). */
export function openOccurrenceExists(
  userId: number,
  d: { title: string; matter: string; due: string; repeat: Repeat },
): boolean {
  const row = getDb()
    .prepare(
      "SELECT 1 AS x FROM deadlines WHERE user_id = ? AND title = ? AND matter = ? AND due = ? AND repeat = ? AND done = 0",
    )
    .get(userId, d.title, d.matter, d.due, d.repeat);
  return row !== undefined;
}

export function insertDeadline(
  userId: number,
  d: { title: string; matter: string; due: string; kind: DeadlineKind; repeat: Repeat },
): void {
  getDb()
    .prepare(
      "INSERT INTO deadlines (user_id, title, matter, due, kind, repeat, done) VALUES (?, ?, ?, ?, ?, ?, 0)",
    )
    .run(userId, d.title, d.matter, d.due, d.kind, d.repeat);
}

export function updateDeadline(
  userId: number,
  id: number,
  d: { title: string; matter: string; due: string; kind: DeadlineKind; repeat: Repeat },
): void {
  getDb()
    .prepare(
      "UPDATE deadlines SET title = ?, matter = ?, due = ?, kind = ?, repeat = ? WHERE id = ? AND user_id = ?",
    )
    .run(d.title, d.matter, d.due, d.kind, d.repeat, id, userId);
}

export function setDone(userId: number, id: number, done: boolean): void {
  getDb().prepare("UPDATE deadlines SET done = ? WHERE id = ? AND user_id = ?").run(
    done ? 1 : 0,
    id,
    userId,
  );
}

export function deleteDeadline(userId: number, id: number): void {
  getDb().prepare("DELETE FROM deadlines WHERE id = ? AND user_id = ?").run(id, userId);
}

/* ---------- appointments (scoped to a user) ---------- */

type ApptRow = {
  id: number;
  title: string;
  matter: string;
  date: string;
  time: string;
  location: string;
  notes: string;
};

function toAppointment(r: ApptRow): Appointment {
  return {
    id: r.id,
    title: r.title,
    matter: r.matter,
    date: r.date,
    time: r.time,
    location: r.location,
    notes: r.notes,
  };
}

export function listAppointments(userId: number): Appointment[] {
  const rows = getDb()
    .prepare(
      "SELECT id, title, matter, date, time, location, notes FROM appointments WHERE user_id = ?",
    )
    .all(userId) as ApptRow[];

  // Chronological, earliest first.
  return rows
    .map(toAppointment)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

/** How many appointments this account is currently holding. */
export function countAppointments(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS n FROM appointments WHERE user_id = ?")
    .get(userId) as { n: number };
  return row.n;
}

export function insertAppointment(
  userId: number,
  a: { title: string; matter: string; date: string; time: string; location: string; notes: string },
): void {
  getDb()
    .prepare(
      "INSERT INTO appointments (user_id, title, matter, date, time, location, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(userId, a.title, a.matter, a.date, a.time, a.location, a.notes);
}

export function updateAppointment(
  userId: number,
  id: number,
  a: { title: string; matter: string; date: string; time: string; location: string; notes: string },
): void {
  getDb()
    .prepare(
      "UPDATE appointments SET title = ?, matter = ?, date = ?, time = ?, location = ?, notes = ? WHERE id = ? AND user_id = ?",
    )
    .run(a.title, a.matter, a.date, a.time, a.location, a.notes, id, userId);
}

export function deleteAppointment(userId: number, id: number): void {
  getDb().prepare("DELETE FROM appointments WHERE id = ? AND user_id = ?").run(id, userId);
}
