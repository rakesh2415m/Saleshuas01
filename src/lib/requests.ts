import "server-only";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "./db";

export type ReqFilter = { status?: string; kind?: string; q?: string; assigned?: string; page?: number };
export const PAGE_SIZE = 25;

export function reqWhere(f: ReqFilter): SQL | undefined {
  const e = schema.enquiries;
  const parts: SQL[] = [];
  if (f.status && f.status !== "all") parts.push(eq(e.status, f.status));
  else parts.push(sql`${e.status} <> 'spam'`);
  if (f.kind && f.kind !== "all") parts.push(eq(e.kind, f.kind));
  if (f.assigned === "me") parts.push(sql`true`);
  if (f.q) {
    const q = `%${f.q.trim().replace(/[%_]/g, "")}%`;
    parts.push(or(ilike(e.name, q), ilike(e.email, q), ilike(e.company, q), ilike(e.phone, q), ilike(e.city, q))!);
  }
  return parts.length ? and(...parts) : undefined;
}

export async function listRequests(f: ReqFilter, meId?: number) {
  const db = await getDb();
  const e = schema.enquiries;
  let where = reqWhere(f);
  if (f.assigned === "me" && meId) where = and(where, eq(e.assignedTo, meId));
  const page = Math.max(1, f.page || 1);
  const rows = await db.select().from(e).where(where).orderBy(desc(e.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(e).where(where);
  return { rows, total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export async function statusCounts() {
  const db = await getDb();
  const e = schema.enquiries;
  const r = await db.select({ s: e.status, n: sql<number>`count(*)::int` }).from(e).groupBy(e.status);
  return Object.fromEntries(r.map((x) => [x.s, x.n])) as Record<string, number>;
}

export async function adminNames() {
  const db = await getDb();
  const r = await db.select({ id: schema.admins.id, name: schema.admins.name, active: schema.admins.active }).from(schema.admins);
  return r;
}

export function csvCell(v: unknown): string {
  let s = v == null ? "" : v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formulas
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const fmtDT = (d: Date | string | null) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "";
