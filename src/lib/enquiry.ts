import "server-only";
import { z } from "zod";
import { and, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { getSite } from "./content";
import { sendMail, escapeHtml } from "./email";
import { rateLimit } from "./rate-limit";
import { CUSTOMER_TYPES, INTERESTS, SLOTS, TEAM_SIZES, TOPICS, labelOf } from "./options";

const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s()-]/g, ""))
  .refine((s) => /^(\+?91)?[6-9]\d{9}$/.test(s) || /^\+\d{8,15}$/.test(s), "Enter a 10-digit mobile number");

const base = {
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  message: z.string().trim().max(2000).optional().default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree so we can contact you" }) }),
  website: z.string().max(0).optional().default(""), // honeypot, must stay empty
  startedAt: z.number().optional(),
  source: z.record(z.string().max(300)).optional().default({}),
};

export const demoSchema = z.object({
  kind: z.literal("demo"),
  ...base,
  phone,
  company: z.string().trim().min(2, "Enter your company name").max(160),
  role: z.string().trim().max(100).optional().default(""),
  city: z.string().trim().min(2, "Enter your city").max(80),
  customerType: z.enum(CUSTOMER_TYPES.map((c) => c.id) as [string, ...string[]]),
  teamSize: z.enum(TEAM_SIZES as [string, ...string[]]),
  interest: z.enum(INTERESTS.map((c) => c.id) as [string, ...string[]]),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")).default(""),
  // a part of the day (older form) or an exact time from the booking calendar, e.g. "11:30 am IST"
  preferredSlot: z.union([z.enum(SLOTS as [string, ...string[]]), z.string().regex(/^(1[0-2]|[1-9]):[0-5]\d (am|pm) IST$/), z.literal("")]).optional().default(""),
});

export const contactSchema = z.object({
  kind: z.literal("contact"),
  ...base,
  phone: phone.optional().or(z.literal("")).default(""),
  company: z.string().trim().max(160).optional().default(""),
  topic: z.enum(TOPICS as [string, ...string[]]),
  message: z.string().trim().min(10, "Tell us a little more").max(2000),
});

export const enquirySchema = z.discriminatedUnion("kind", [demoSchema, contactSchema]);
export type EnquiryInput = z.infer<typeof enquirySchema>;

export type SubmitResult = { ok: true; id: number } | { ok: false; error: string; fields?: Record<string, string> };

export async function submitEnquiry(raw: unknown, meta: { ip: string; userAgent: string }): Promise<SubmitResult> {
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    if (fields.website) return { ok: true, id: 0 }; // bot: pretend success
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const d = parsed.data;
  if (d.startedAt && Date.now() - d.startedAt < 2500) return { ok: true, id: 0 }; // filled faster than a person can
  if (!rateLimit(`ip:${meta.ip}`, 8) || !rateLimit(`em:${d.email}`, 4)) {
    return { ok: false, error: "We've received several requests from you already. We'll be in touch soon." };
  }

  const db = await getDb();
  // Same person asking again within a day: add a note to the open request instead of a duplicate
  const [dupe] = await db
    .select({ id: schema.enquiries.id })
    .from(schema.enquiries)
    .where(and(eq(schema.enquiries.email, d.email), eq(schema.enquiries.kind, d.kind), gt(schema.enquiries.createdAt, sql`now() - interval '1 day'`)))
    .limit(1);
  if (dupe) {
    await db.insert(schema.enquiryNotes).values({ enquiryId: dupe.id, kind: "system", body: `Submitted the ${d.kind} form again.${d.message ? " Message: " + d.message : ""}` });
    return { ok: true, id: dupe.id };
  }

  const [row] = await db
    .insert(schema.enquiries)
    .values({
      kind: d.kind,
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      company: d.company || null,
      role: d.kind === "demo" ? d.role || null : null,
      city: d.kind === "demo" ? d.city : null,
      customerType: d.kind === "demo" ? d.customerType : null,
      teamSize: d.kind === "demo" ? d.teamSize : null,
      interest: d.kind === "demo" ? d.interest : null,
      topic: d.kind === "contact" ? d.topic : null,
      preferredDate: d.kind === "demo" ? d.preferredDate || null : null,
      preferredSlot: d.kind === "demo" ? d.preferredSlot || null : null,
      message: d.message || null,
      source: d.source,
      ip: meta.ip,
      userAgent: meta.userAgent.slice(0, 300),
    })
    .returning({ id: schema.enquiries.id });

  void notify(row.id, d).catch((e) => console.error("[saleshaus] notify failed", e));
  return { ok: true, id: row.id };
}

async function notify(id: number, d: EnquiryInput) {
  const site = await getSite();
  const url = (process.env.SITE_URL || "").replace(/\/$/, "");
  const lines: [string, string][] =
    d.kind === "demo"
      ? [["Name", d.name], ["Company", d.company], ["Role", d.role], ["Phone", d.phone], ["Email", d.email], ["City", d.city], ["Type", labelOf(CUSTOMER_TYPES, d.customerType)], ["Team size", d.teamSize], ["Interested in", labelOf(INTERESTS, d.interest)], ["Preferred", [d.preferredDate, d.preferredSlot].filter(Boolean).join(", ")], ["Message", d.message]]
      : [["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["Company", d.company], ["Topic", d.topic], ["Message", d.message]];
  const text = lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + (url ? `\n\nOpen: ${url}/admin/requests/${id}` : "");
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">${lines.filter(([, v]) => v).map(([k, v]) => `<tr><td style="color:#6E6A8C">${k}</td><td><b>${escapeHtml(String(v))}</b></td></tr>`).join("")}</table>${url ? `<p><a href="${url}/admin/requests/${id}">Open in the admin panel</a></p>` : ""}`;
  const to = site.notifyEmails.split(",").map((s) => s.trim()).filter(Boolean);
  await sendMail({ to, subject: d.kind === "demo" ? `New demo request: ${d.company} (${d.name})` : `New message: ${d.topic} from ${d.name}`, text, html, replyTo: d.email });

  if (d.kind === "demo" && site.autoReply) {
    const first = d.name.split(" ")[0];
    await sendMail({
      to: [d.email],
      replyTo: site.contactEmail,
      subject: "Your Saleshaus demo request",
      text: `Hi ${first},\n\nThanks for asking for a Saleshaus demo. We'll call you on ${d.phone} within one working day to fix a time${d.preferredDate ? ` (you asked for ${d.preferredDate}${d.preferredSlot ? ", " + d.preferredSlot : ""})` : ""}.\n\nIf you have a project brochure or price list, reply with it and we'll show Saleshaus with your own inventory.\n\nTeam Saleshaus\n${site.contactEmail}${site.salesPhone ? " · " + site.salesPhone : ""}`,
    });
  }
}
