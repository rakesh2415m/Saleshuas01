import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { defaultPricing, type Pricing } from "./pricing";
import { defaultSite, type SiteSettings } from "./site";

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  if (!row) return fallback;
  if (typeof fallback === "object" && fallback && !Array.isArray(fallback)) return { ...fallback, ...(row.value as object) } as T;
  return row.value as T;
}

export const getPricing = () => getSetting<Pricing>("pricing", defaultPricing);
export const getSite = () => getSetting<SiteSettings>("site", defaultSite);

export async function getFaqs(category?: string) {
  const db = await getDb();
  const where = category
    ? and(eq(schema.faqs.published, true), eq(schema.faqs.category, category))
    : eq(schema.faqs.published, true);
  return db.select().from(schema.faqs).where(where).orderBy(asc(schema.faqs.sort), asc(schema.faqs.id));
}

export async function getPosts(type: "blog" | "story", limit = 50) {
  const db = await getDb();
  return db
    .select()
    .from(schema.posts)
    .where(and(eq(schema.posts.type, type), eq(schema.posts.published, true)))
    .orderBy(desc(schema.posts.publishedAt))
    .limit(limit);
}

export async function getPost(type: "blog" | "story", slug: string) {
  const db = await getDb();
  const [p] = await db
    .select()
    .from(schema.posts)
    .where(and(eq(schema.posts.type, type), eq(schema.posts.slug, slug), eq(schema.posts.published, true)));
  return p ?? null;
}

export async function getJobs() {
  const db = await getDb();
  return db.select().from(schema.jobs).where(eq(schema.jobs.published, true)).orderBy(asc(schema.jobs.sort), asc(schema.jobs.id));
}

export async function getLogos(group: "customer" | "integration") {
  const db = await getDb();
  return db
    .select()
    .from(schema.logos)
    .where(and(eq(schema.logos.group, group), eq(schema.logos.published, true)))
    .orderBy(asc(schema.logos.sort), asc(schema.logos.id));
}
