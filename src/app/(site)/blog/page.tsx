import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, img } from "@/components/site/ui";
import { getPosts } from "@/lib/content";
import { fmtDate, readingMinutes } from "@/lib/markdown";

export const metadata: Metadata = { title: "Blog", description: "Practical ideas for real estate sales, post-sales and channel partner teams." };
const ICONS = ["i3d-people", "i3d-coin", "i3d-chart", "i3d-doc", "i3d-calendar", "i3d-key"];

export default async function BlogPage() {
  const posts = await getPosts("blog");
  return (
    <>
      <PageHero eyebrow="Blog" title="Ideas for selling and handing over homes." sub="Practical guides for sales, CRM and channel partner teams at Indian builders." ctas={false} center />
      <section className="sec">
        <div className="wrap">
          {posts.length ? (
            <div className="g3">
              {posts.map((p, i) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="post-card rv">
                  <div className="cover">{p.coverUrl ? <img src={p.coverUrl} alt="" /> : <img className="ic" src={img(ICONS[i % ICONS.length])} alt="" />}</div>
                  <div className="body">
                    <div className="meta"><span>{fmtDate(p.publishedAt)}</span><span>{readingMinutes(p.body)} min read</span>{p.tags[0] && <span>{p.tags[0]}</span>}</div>
                    <h3>{p.title}</h3>
                    <p>{p.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty"><img src={img("hausi-shrug")} alt="" /><p className="muted">The first articles are on their way.</p></div>
          )}
        </div>
      </section>
    </>
  );
}
