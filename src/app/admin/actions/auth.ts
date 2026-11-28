"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { verifyPassword, hashPassword } from "@/lib/password";
import { signSession, SESSION_COOKIE, SESSION_DAYS } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { audit, requireAdmin } from "@/lib/auth";

export async function login(_prev: { error?: string } | undefined, fd: FormData): Promise<{ error?: string }> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const next = String(fd.get("next") || "/admin");
  const ip = ((await headers()).get("x-forwarded-for") || "local").split(",")[0].trim();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60 * 1000) || !rateLimit(`login:${email}`, 6, 15 * 60 * 1000))
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  const db = await getDb();
  const [a] = await db.select().from(schema.admins).where(eq(schema.admins.email, email));
  if (!a || !a.active || !(await verifyPassword(password, a.passwordHash))) return { error: "That email and password don't match." };
  let token: string;
  try {
    token = await signSession({ sub: String(a.id), role: a.role, name: a.name });
  } catch {
    return { error: "Sign-in is not set up on the server yet (SESSION_SECRET is missing)." };
  }
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400 });
  await db.update(schema.admins).set({ lastLoginAt: new Date() }).where(eq(schema.admins.id, a.id));
  await audit(a.id, "signed in");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function changePassword(_prev: unknown, fd: FormData): Promise<{ ok?: string; error?: string }> {
  const me = await requireAdmin();
  const cur = String(fd.get("current") || "");
  const nw = String(fd.get("new") || "");
  if (nw.length < 10) return { error: "Use at least 10 characters for the new password." };
  const db = await getDb();
  const [a] = await db.select().from(schema.admins).where(eq(schema.admins.id, me.id));
  if (!(await verifyPassword(cur, a.passwordHash))) return { error: "Your current password is wrong." };
  await db.update(schema.admins).set({ passwordHash: await hashPassword(nw) }).where(eq(schema.admins.id, me.id));
  await audit(me.id, "changed own password");
  return { ok: "Password changed." };
}
