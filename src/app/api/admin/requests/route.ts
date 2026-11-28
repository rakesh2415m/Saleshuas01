import { desc } from "drizzle-orm";
import { can, currentAdmin, audit } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { csvCell, reqWhere } from "@/lib/requests";
import { labelOf, CUSTOMER_TYPES, INTERESTS, statusLabel } from "@/lib/options";

/** CSV export of requests, using the same filters as the list. */
export async function GET(req: Request) {
  const me = await currentAdmin();
  if (!me || !can.requests(me.role)) return new Response("Not allowed", { status: 403 });
  const u = new URL(req.url);
  const where = reqWhere({ status: u.searchParams.get("status") || undefined, kind: u.searchParams.get("kind") || undefined, q: u.searchParams.get("q") || undefined });
  const db = await getDb();
  const rows = await db.select().from(schema.enquiries).where(where).orderBy(desc(schema.enquiries.createdAt)).limit(20000);
  const head = ["ID", "Received", "Type", "Status", "Name", "Company", "Role", "Phone", "Email", "City", "Customer type", "Team size", "Interested in", "Topic", "Preferred day", "Preferred time", "Demo at", "Message", "Source", "Campaign", "Page"];
  const lines = [head.join(",")].concat(
    rows.map((r) =>
      [r.id, r.createdAt, r.kind, statusLabel(r.status), r.name, r.company, r.role, r.phone, r.email, r.city, labelOf(CUSTOMER_TYPES, r.customerType), r.teamSize, labelOf(INTERESTS, r.interest), r.topic, r.preferredDate, r.preferredSlot, r.demoAt, r.message, r.source?.utm_source || r.source?.referrer || "", r.source?.utm_campaign || "", r.source?.page || ""].map(csvCell).join(","),
    ),
  );
  await audit(me.id, "exported requests", undefined, { count: rows.length });
  const date = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="saleshaus-requests-${date}.csv"`, "Cache-Control": "no-store" },
  });
}
