"use server";

import { redirect } from "next/navigation";
import { createUser, findUserByEmail } from "@/lib/db";
import { endSession, hashPassword, startSession, verifyPassword } from "@/lib/auth";

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || password.length < 8) redirect("/signup?error=invalid");
  if (findUserByEmail(email)) redirect("/signup?error=exists");

  const user = createUser(email, hashPassword(password));
  if (!user) redirect("/signup?error=exists");

  await startSession(user.id);
  redirect("/");
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) redirect("/login?error=invalid");

  await startSession(user.id);
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
