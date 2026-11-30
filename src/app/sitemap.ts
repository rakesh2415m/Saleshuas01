import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/content";
import { LEGAL_DOCS } from "@/lib/legal";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = (process.env.SITE_URL || "https://www.saleshaus.in").replace(/\/$/, "");
  const pages = ["", "/pricing", "/close", "/keys", "/hausi-ai", "/channel-partners", "/customer-portal", "/brokers", "/demo", "/contact", "/about", "/careers", "/blog", "/customers", "/help", "/security", "/solutions", "/company-profile", ...Object.keys(LEGAL_DOCS).map((k) => `/legal/${k}`)];
  const [blog, stories] = await Promise.all([getPosts("blog", 500), getPosts("story", 500)]);
  return [
    ...pages.map((p) => ({ url: site + p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...blog.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: p.updatedAt })),
    ...stories.map((p) => ({ url: `${site}/customers/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
