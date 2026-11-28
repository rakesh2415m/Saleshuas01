"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { audit, can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { saveImage } from "@/lib/storage";
import { renderMarkdown } from "@/lib/markdown";
import { FAQ_CATEGORIES } from "@/lib/options";
import type { StoryMeta } from "@/lib/db/schema";

type Res = { ok?: string; error?: string };
const s = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const b = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const n = (fd: FormData, k: string) => Number(fd.get(k) || 0) || 0;

const slugify = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post";

/* ---------- Posts: blog and customer stories ---------- */
export async function savePost(_p: Res | undefined, fd: FormData): Promise<Res> {
  const me = await requireAdmin(can.content);
  const db = await getDb();
  const id = n(fd, "id");
  const type = s(fd, "type") === "story" ? "story" : "blog";
  const title = s(fd, "title", 200);
  if (title.length < 3) return { error: "Add a title." };
  let slug = slugify(s(fd, "slug", 100) || title);
  const clash = await db.select({ id: schema.posts.id }).from(schema.posts).where(and(eq(schema.posts.type, type), eq(schema.posts.slug, slug), id ? ne(schema.posts.id, id) : undefined));
  if (clash.length) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  let coverUrl = s(fd, "coverUrl", 600) || null;
  const file = fd.get("cover");
  if (file instanceof File && file.size > 0) {
    try { coverUrl = await saveImage(file, "covers"); } catch (e) { return { error: (e as Error).message }; }
  }
  if (fd.get("removeCover") === "on") coverUrl = null;
  const published = b(fd, "published");
  const meta: StoryMeta = type === "story"
    ? {
        company: s(fd, "company", 160), city: s(fd, "city", 80), quote: s(fd, "quote", 600), quoteBy: s(fd, "quoteBy", 160),
        results: [1, 2, 3].map((i) => ({ value: s(fd, `rv${i}`, 30), label: s(fd, `rl${i}`, 80) })).filter((r) => r.value && r.label),
        logoUrl: s(fd, "logoUrl", 600) || undefined,
      }
    : {};
  const values = {
    type, slug, title,
    excerpt: s(fd, "excerpt", 400),
    body: String(fd.get("body") ?? "").slice(0, 100000),
    author: s(fd, "author", 100) || null,
    tags: s(fd, "tags", 200).split(",").map((t) => t.trim()).filter(Boolean).slice(0, 6),
    coverUrl, meta, published, updatedAt: new Date(),
  };
  let saved = id;
  if (id) {
    const [cur] = await db.select({ p: schema.posts.published, at: schema.posts.publishedAt }).from(schema.posts).where(eq(schema.posts.id, id));
    await db.update(schema.posts).set({ ...values, publishedAt: published ? cur?.at ?? new Date() : cur?.at ?? null }).where(eq(schema.posts.id, id));
  } else {
    const [r] = await db.insert(schema.posts).values({ ...values, publishedAt: published ? new Date() : null }).returning({ id: schema.posts.id });
    saved = r.id;
  }
  await audit(me.id, id ? "edited post" : "created post", `${type}:${saved}`, { title, published });
  revalidatePath("/blog"); revalidatePath("/customers"); revalidatePath(`/${type === "blog" ? "blog" : "customers"}/${slug}`);
  if (!id) redirect(`/admin/posts/${type}/${saved}?saved=1`);
  return { ok: published ? "Saved and live on the website." : "Saved as a draft." };
}

export async function deletePost(fd: FormData) {
  const me = await requireAdmin(can.content);
  if (fd.get("confirm") !== "yes") return;
  const id = n(fd, "id");
  const type = s(fd, "type") === "story" ? "story" : "blog";
  const db = await getDb();
  await db.delete(schema.posts).where(eq(schema.posts.id, id));
  await audit(me.id, "deleted post", `${type}:${id}`);
  revalidatePath("/blog"); revalidatePath("/customers");
  redirect(`/admin/posts/${type}?deleted=1`);
}

export async function previewMarkdown(md: string): Promise<string> {
  await requireAdmin(can.content);
  return renderMarkdown(md.slice(0, 100000));
}

/* ---------- FAQs ---------- */
export async function saveFaq(fd: FormData) {
  const me = await requireAdmin(can.content);
  const db = await getDb();
  const id = n(fd, "id");
  const category = FAQ_CATEGORIES.includes(s(fd, "category")) ? s(fd, "category") : "General";
  const v = { question: s(fd, "question", 300), answer: s(fd, "answer", 3000), category, sort: n(fd, "sort"), published: b(fd, "published") };
  if (!v.question || !v.answer) return;
  if (id) await db.update(schema.faqs).set(v).where(eq(schema.faqs.id, id));
  else await db.insert(schema.faqs).values(v);
  await audit(me.id, id ? "edited FAQ" : "added FAQ", `faq:${id || "new"}`, { question: v.question });
  revalidatePath("/admin/faqs"); revalidatePath("/"); revalidatePath("/help"); revalidatePath("/pricing");
}

/* ---------- Jobs ---------- */
export async function saveJob(fd: FormData) {
  const me = await requireAdmin(can.content);
  const db = await getDb();
  const id = n(fd, "id");
  const v = { title: s(fd, "title", 160), team: s(fd, "team", 80), location: s(fd, "location", 120), type: s(fd, "type", 40) || "Full-time", summary: s(fd, "summary", 300), body: String(fd.get("body") ?? "").slice(0, 20000), sort: n(fd, "sort"), published: b(fd, "published") };
  if (!v.title) return;
  if (id) await db.update(schema.jobs).set(v).where(eq(schema.jobs.id, id));
  else await db.insert(schema.jobs).values(v);
  await audit(me.id, id ? "edited job" : "added job", `job:${id || "new"}`, { title: v.title });
  revalidatePath("/admin/jobs"); revalidatePath("/careers");
}

/* ---------- Logos ---------- */
export async function saveLogo(_p: Res | undefined, fd: FormData): Promise<Res> {
  const me = await requireAdmin(can.content);
  const db = await getDb();
  const id = n(fd, "id");
  let imageUrl = s(fd, "imageUrl", 600);
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    try { imageUrl = await saveImage(file, "logos"); } catch (e) { return { error: (e as Error).message }; }
  }
  if (!imageUrl) return { error: "Upload a logo image." };
  const v = { name: s(fd, "name", 120), imageUrl, link: s(fd, "link", 400) || null, group: s(fd, "group") === "integration" ? "integration" : "customer", sort: n(fd, "sort"), published: b(fd, "published") };
  if (!v.name) return { error: "Add the company name." };
  if (v.link && !/^https?:\/\//.test(v.link)) return { error: "The link must start with https://" };
  if (id) await db.update(schema.logos).set(v).where(eq(schema.logos.id, id));
  else await db.insert(schema.logos).values(v);
  await audit(me.id, id ? "edited logo" : "added logo", `logo:${id || "new"}`, { name: v.name });
  revalidatePath("/admin/logos"); revalidatePath("/"); revalidatePath("/customers");
  return { ok: "Saved." };
}

/* ---------- Delete a row (FAQ, job, logo) ---------- */
export async function deleteRow(fd: FormData) {
  const me = await requireAdmin(can.content);
  const kind = s(fd, "kind");
  const id = n(fd, "id");
  const db = await getDb();
  if (kind === "faq") await db.delete(schema.faqs).where(eq(schema.faqs.id, id));
  else if (kind === "job") await db.delete(schema.jobs).where(eq(schema.jobs.id, id));
  else if (kind === "logo") await db.delete(schema.logos).where(eq(schema.logos.id, id));
  else return;
  await audit(me.id, `deleted ${kind}`, `${kind}:${id}`);
  revalidatePath(`/admin/${kind}s`); revalidatePath("/"); revalidatePath("/help"); revalidatePath("/careers"); revalidatePath("/customers");
}
