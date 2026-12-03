"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  countOpenDeadlines,
  deleteDeadline,
  getDeadline,
  insertDeadline,
  openOccurrenceExists,
  setDone,
  updateDeadline,
} from "@/lib/db";
import { KINDS, REPEATS, nextDue, type DeadlineKind, type Repeat } from "@/lib/deadlines";
import { FREE_DEADLINE_LIMIT } from "@/lib/plans";

function parseRepeat(raw: string): Repeat {
  return REPEATS.some((r) => r.value === raw) ? (raw as Repeat) : "";
}

export async function addDeadline(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  // Free accounts stop at the limit; the page shows the upgrade prompt too.
  if (user.plan === "free" && countOpenDeadlines(user.id) >= FREE_DEADLINE_LIMIT) {
    redirect("/pricing");
  }

  const title = String(formData.get("title") ?? "").trim();
  const due = String(formData.get("due") ?? "").trim();
  if (!title || !due) return;

  const matter = String(formData.get("matter") ?? "").trim();
  const rawKind = String(formData.get("kind") ?? "Other");
  const kind = (KINDS.includes(rawKind as DeadlineKind) ? rawKind : "Other") as DeadlineKind;
  const repeat = parseRepeat(String(formData.get("repeat") ?? ""));

  insertDeadline(user.id, { title, matter, due, kind, repeat });
  revalidatePath("/");
}

export async function editDeadline(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const title = String(formData.get("title") ?? "").trim();
  const due = String(formData.get("due") ?? "").trim();
  if (!title || !due) return;

  const matter = String(formData.get("matter") ?? "").trim();
  const rawKind = String(formData.get("kind") ?? "Other");
  const kind = (KINDS.includes(rawKind as DeadlineKind) ? rawKind : "Other") as DeadlineKind;
  const repeat = parseRepeat(String(formData.get("repeat") ?? ""));

  updateDeadline(user.id, id, { title, matter, due, kind, repeat });
  revalidatePath("/");
}

export async function toggleDone(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const currentlyDone = formData.get("done") === "1";
  setDone(user.id, id, !currentlyDone);

  // Completing a repeating deadline queues up its next occurrence.
  if (!currentlyDone) {
    const deadline = getDeadline(user.id, id);
    if (deadline && deadline.repeat) {
      const next = {
        title: deadline.title,
        matter: deadline.matter,
        due: nextDue(deadline.due, deadline.repeat),
        kind: deadline.kind,
        repeat: deadline.repeat,
      };
      if (!openOccurrenceExists(user.id, next)) {
        insertDeadline(user.id, next);
      }
    }
  }

  revalidatePath("/");
}

export async function removeDeadline(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  deleteDeadline(user.id, id);
  revalidatePath("/");
}
