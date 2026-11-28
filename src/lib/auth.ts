import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { readSession, SESSION_COOKIE } from "./session";

export type Role = "owner" | "editor" | "sales";
export type Admin = { id: number; name: string; email: string; role: Role };

/** What each role may do. */
export const can = {
  requests: (r: Role) => r === "owner" || r === "sales" || r === "editor",
  content: (r: Role) => r === "owner" || r === "editor",
  prices: (r: Role) => r === "owner",
  settings: (r: Role) => r === "owner",
  team: (r: Role) => r === "owner",
};

export async function currentAdmin(): Promise<Admin | null> {
  const jar = await cookies();
  const s = await readSession(jar.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const db = await getDb();
  const [a] = await db.select().from(schema.admins).where(eq(schema.admins.id, Number(s.sub)));
  if (!a || !a.active) return null;
  return { id: a.id, name: a.name, email: a.email, role: a.role as Role };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(check?: (r: Role) => boolean): Promise<Admin> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  if (check && !check(a.role)) redirect("/admin?denied=1");
  return a;
}

export async function audit(adminId: number | null, action: string, target?: string, detail?: unknown) {
  const db = await getDb();
  await db.insert(schema.auditLog).values({ adminId, action, target, detail: (detail ?? null) as never });
}
