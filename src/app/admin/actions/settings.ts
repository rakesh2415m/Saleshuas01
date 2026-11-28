"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { audit, can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { getPricing, getSite } from "@/lib/content";
import { hashPassword } from "@/lib/password";
import type { Pricing } from "@/lib/pricing";
import type { SiteSettings } from "@/lib/site";

type Res = { ok?: string; error?: string };
const num = (fd: FormData, k: string) => {
  const v = Number(String(fd.get(k) ?? "").replace(/[,₹\s]/g, ""));
  return Number.isFinite(v) && v >= 0 ? Math.round(v) : NaN;
};

async function put(key: string, value: unknown, adminId: number) {
  const db = await getDb();
  await db.insert(schema.settings).values({ key, value, updatedBy: adminId, updatedAt: new Date() }).onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedBy: adminId, updatedAt: new Date() } });
}

export async function savePricing(_p: Res | undefined, fd: FormData): Promise<Res> {
  const me = await requireAdmin(can.prices);
  const old = await getPricing();
  const tiers = [0, 1, 2].map((i) => ({
    min: num(fd, `t${i}min`),
    max: i === 2 ? null : num(fd, `t${i}max`),
    close: num(fd, `t${i}close`), keys: num(fd, `t${i}keys`), both: num(fd, `t${i}both`),
  }));
  const p: Pricing = {
    founding: {
      enabled: fd.get("fEnabled") === "on",
      slotsTotal: num(fd, "fSlots"), slotsTaken: num(fd, "fTaken"), lockYears: num(fd, "fLock"),
      close: num(fd, "fClose"), keys: num(fd, "fKeys"), both: num(fd, "fBoth"), channelPartners: num(fd, "fCp"),
    },
    tiers,
    minUsers: { close: num(fd, "minClose"), keys: num(fd, "minKeys") },
    keysOnSale: fd.get("keysOnSale") === "on",
    channelPartners: num(fd, "cp"),
    extraLeadPrice: Number(String(fd.get("extraLeads") ?? "").replace(/[,₹\s]/g, "")) || 0,
    freeLeads: num(fd, "freeLeads"),
    onboarding: num(fd, "onboarding"),
    yearlyMonthsCharged: num(fd, "yearlyMonths"),
    quarterlyDiscount: num(fd, "quarterlyOff"),
    broker: { firmPerUser: num(fd, "bFirm"), firmMinUsers: num(fd, "bMin"), agent: num(fd, "bAgent") },
    credits: {
      packs: [0, 1, 2, 3].map((i) => ({ price: num(fd, `pk${i}p`), credits: num(fd, `pk${i}c`) })).filter((x) => x.price > 0 && x.credits > 0),
      trialBuilder: num(fd, "trialB"), trialBroker: num(fd, "trialP"), emailsPerCredit: num(fd, "emailsPer"),
    },
  };
  const flat = [p.founding.close, p.founding.keys, p.founding.both, p.channelPartners, p.onboarding, p.broker.agent, p.broker.firmPerUser, ...tiers.flatMap((t) => [t.min, t.close, t.keys, t.both])];
  if (flat.some((v) => Number.isNaN(v))) return { error: "Every price must be a number (no letters)." };
  if (tiers[0].max == null || tiers[1].max == null || tiers[0].max! >= tiers[1].min || tiers[1].max! >= tiers[2].min) return { error: "Team-size bands must follow each other, e.g. 5–19, 20–49, 50+." };
  if (p.yearlyMonthsCharged < 1 || p.yearlyMonthsCharged > 12) return { error: "Yearly billing must charge between 1 and 12 months." };
  await put("pricing", p, me.id);
  await audit(me.id, "changed prices", "pricing", { before: old, after: p });
  revalidatePath("/", "layout");
  return { ok: "Prices saved. The website shows them now. Remember to change the same prices in the Saleshaus console." };
}

export async function saveSite(_p: Res | undefined, fd: FormData): Promise<Res> {
  const me = await requireAdmin(can.settings);
  const old = await getSite();
  const t = (k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);
  const url = (k: string) => { const v = t(k, 400); return v && !/^https?:\/\//.test(v) ? "BAD" : v; };
  const s: SiteSettings = {
    contactEmail: t("contactEmail", 160), salesPhone: t("salesPhone", 40), whatsapp: t("whatsapp", 40), address: t("address", 300),
    onboardingTime: t("onboardingTime", 60), crmLoginUrl: url("crmLoginUrl"), promoOn: fd.get("promoOn") === "on", promoText: t("promoText", 200),
    notifyEmails: t("notifyEmails", 500), autoReply: fd.get("autoReply") === "on", linkedin: url("linkedin"), instagram: url("instagram"), youtube: url("youtube"),
  };
  if (Object.values(s).includes("BAD")) return { error: "Links must start with https://" };
  if (s.contactEmail && !/^\S+@\S+\.\S+$/.test(s.contactEmail)) return { error: "The contact email doesn't look right." };
  if (s.notifyEmails && s.notifyEmails.split(",").some((e) => !/^\S+@\S+\.\S+$/.test(e.trim()))) return { error: "Check the alert emails: separate them with commas." };
  await put("site", s, me.id);
  await audit(me.id, "changed site settings", "site", { before: old, after: s });
  revalidatePath("/", "layout");
  return { ok: "Settings saved." };
}

/* ---------- Team ---------- */
const ROLES = ["owner", "editor", "sales"];

export async function addAdmin(_p: Res | undefined, fd: FormData): Promise<Res> {
  const me = await requireAdmin(can.team);
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const name = String(fd.get("name") || "").trim().slice(0, 80);
  const role = String(fd.get("role"));
  const password = String(fd.get("password") || "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Add a name and a valid email." };
  if (!ROLES.includes(role)) return { error: "Pick a role." };
  if (password.length < 10) return { error: "Use a temporary password of at least 10 characters." };
  const db = await getDb();
  const [ex] = await db.select({ id: schema.admins.id }).from(schema.admins).where(eq(schema.admins.email, email));
  if (ex) return { error: "Someone with that email already has access." };
  await db.insert(schema.admins).values({ name, email, role, passwordHash: await hashPassword(password) });
  await audit(me.id, "added team member", email, { role });
  revalidatePath("/admin/team");
  return { ok: `${name} can now sign in. Share the temporary password with them privately and ask them to change it.` };
}

export async function updateAdmin(fd: FormData) {
  const me = await requireAdmin(can.team);
  const id = Number(fd.get("id"));
  const role = String(fd.get("role"));
  const active = fd.get("active") === "on";
  if (!ROLES.includes(role)) return;
  if (id === me.id && (role !== "owner" || !active)) return; // can't lock yourself out
  const db = await getDb();
  const pw = String(fd.get("password") || "");
  await db.update(schema.admins).set({ role, active, ...(pw.length >= 10 ? { passwordHash: await hashPassword(pw) } : {}) }).where(eq(schema.admins.id, id));
  await audit(me.id, "updated team member", `admin:${id}`, { role, active, passwordReset: pw.length >= 10 });
  revalidatePath("/admin/team");
}
