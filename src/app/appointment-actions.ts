"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { deleteAppointment, insertAppointment, updateAppointment } from "@/lib/db";

function readFields(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    matter: String(formData.get("matter") ?? "").trim(),
    date: String(formData.get("date") ?? "").trim(),
    time: String(formData.get("time") ?? "").trim(),
    location: String(formData.get("location") ?? "").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
  };
}

export async function addAppointment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const a = readFields(formData);
  if (!a.title || !a.date) return;

  insertAppointment(user.id, a);
  revalidatePath("/appointments");
}

export async function editAppointment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const a = readFields(formData);
  if (!a.title || !a.date) return;

  updateAppointment(user.id, id, a);
  revalidatePath("/appointments");
}

export async function removeAppointment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  deleteAppointment(user.id, id);
  revalidatePath("/appointments");
}
