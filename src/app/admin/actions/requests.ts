"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { audit, can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { STATUSES, statusLabel } from "@/lib/options";

const id = (fd: FormData) => Number(fd.get("id"));

export async function updateRequest(fd: FormData) {
  const me = await requireAdmin(can.requests);
  const db = await getDb();
  const rid = id(fd);
  const [cur] = await db.select().from(schema.enquiries).where(eq(schema.enquiries.id, rid));
  if (!cur) return;
  const status = String(fd.get("status") || cur.status);
  const assigned = fd.get("assignedTo") ? Number(fd.get("assignedTo")) || null : null;
  const demoRaw = String(fd.get("demoAt") || "");
  const demoAt = demoRaw ? new Date(demoRaw + ":00+05:30") : null;
  if (!STATUSES.some((s) => s.id === status)) return;
  const notes: { kind: string; body: string }[] = [];
  if (status !== cur.status) notes.push({ kind: "status", body: `Status: ${statusLabel(cur.status)} → ${statusLabel(status)}` });
  if (assigned !== cur.assignedTo) {
    const [a] = assigned ? await db.select({ name: schema.admins.name }).from(schema.admins).where(eq(schema.admins.id, assigned)) : [];
    notes.push({ kind: "assign", body: assigned ? `Assigned to ${a?.name ?? "someone"}` : "Unassigned" });
  }
  if ((demoAt?.getTime() ?? 0) !== (cur.demoAt?.getTime() ?? 0))
    notes.push({ kind: "status", body: demoAt ? `Demo set for ${demoAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}` : "Demo time cleared" });
  await db.update(schema.enquiries).set({ status, assignedTo: assigned, demoAt, updatedAt: new Date() }).where(eq(schema.enquiries.id, rid));
  if (notes.length) await db.insert(schema.enquiryNotes).values(notes.map((n) => ({ ...n, enquiryId: rid, adminId: me.id })));
  await audit(me.id, "updated request", `request:${rid}`, notes.map((n) => n.body));
  revalidatePath(`/admin/requests/${rid}`);
  revalidatePath("/admin/requests");
}

export async function addNote(fd: FormData) {
  const me = await requireAdmin(can.requests);
  const body = String(fd.get("body") || "").trim().slice(0, 4000);
  const rid = id(fd);
  if (!body) return;
  const db = await getDb();
  await db.insert(schema.enquiryNotes).values({ enquiryId: rid, adminId: me.id, kind: "note", body });
  await db.update(schema.enquiries).set({ updatedAt: new Date() }).where(eq(schema.enquiries.id, rid));
  revalidatePath(`/admin/requests/${rid}`);
}

export async function quickStatus(fd: FormData) {
  const me = await requireAdmin(can.requests);
  const rid = id(fd);
  const status = String(fd.get("status"));
  if (!STATUSES.some((s) => s.id === status)) return;
  const db = await getDb();
  const [cur] = await db.select({ s: schema.enquiries.status }).from(schema.enquiries).where(eq(schema.enquiries.id, rid));
  if (!cur || cur.s === status) return;
  await db.update(schema.enquiries).set({ status, updatedAt: new Date() }).where(eq(schema.enquiries.id, rid));
  await db.insert(schema.enquiryNotes).values({ enquiryId: rid, adminId: me.id, kind: "status", body: `Status: ${statusLabel(cur.s)} → ${statusLabel(status)}` });
  revalidatePath(`/admin/requests/${rid}`);
  revalidatePath("/admin/requests");
}

export async function deleteRequest(fd: FormData) {
  const me = await requireAdmin((r) => r === "owner");
  if (fd.get("confirm") !== "yes") return;
  const rid = id(fd);
  const db = await getDb();
  await db.delete(schema.enquiryNotes).where(eq(schema.enquiryNotes.enquiryId, rid));
  await db.delete(schema.enquiries).where(eq(schema.enquiries.id, rid));
  await audit(me.id, "deleted request", `request:${rid}`);
  redirect("/admin/requests?deleted=1");
}
