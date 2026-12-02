"use server";

import { revalidatePath } from "next/cache";
import { deleteDeadline, insertDeadline, setDone } from "@/lib/db";
import { KINDS, type DeadlineKind } from "@/lib/deadlines";

export async function addDeadline(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const due = String(formData.get("due") ?? "").trim();
  if (!title || !due) return;

  const matter = String(formData.get("matter") ?? "").trim();
  const rawKind = String(formData.get("kind") ?? "Other");
  const kind = (KINDS.includes(rawKind as DeadlineKind) ? rawKind : "Other") as DeadlineKind;

  insertDeadline({ title, matter, due, kind });
  revalidatePath("/");
}

export async function toggleDone(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const currentlyDone = formData.get("done") === "1";
  setDone(id, !currentlyDone);
  revalidatePath("/");
}

export async function removeDeadline(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  deleteDeadline(id);
  revalidatePath("/");
}
