"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createUser, findUserByEmail } from "@/lib/db";
import { endSession, hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

/** Best-effort client address, used only to slow abuse down. */
async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "unknown").split(",")[0].trim();
}

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  // Slow down automated account creation from a single address.
  const ip = await clientIp();
  if (!allow(`signup:${ip}`, 10, ONE_HOUR)) redirect("/signup?error=slow");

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

  // Block password guessing: a handful of tries per email and per address.
  const ip = await clientIp();
  const okHere = allow(`login:${email}`, 5, FIFTEEN_MINUTES);
  const okIp = allow(`login-ip:${ip}`, 25, FIFTEEN_MINUTES);
  if (!okHere || !okIp) redirect("/login?error=slow");

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) redirect("/login?error=invalid");

  await startSession(user.id);
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
