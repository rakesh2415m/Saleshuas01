import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import { fmtDate, readingMinutes, renderMarkdown } from "@/lib/markdown";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getPost("blog", (await params).slug);
  return p ? { title: p.title, description: p.excerpt, openGraph: { type: "article", images: p.coverUrl ? [p.coverUrl] : undefined } } : {};
}

export default async function PostPage({ params }: P) {
  const p = await getPost("blog", (await params).slug);
  if (!p) notFound();
  const more = (await getPosts("blog", 4)).filter((x) => x.id !== p.id).slice(0, 3);
  return (
    <>
      <section className="phero center">
        <div className="wrap">
          <div className="txt">
            <nav className="crumb" aria-label="Breadcrumb"><Link href="/blog">Blog</Link></nav>
            <h1 style={{ fontSize: "clamp(34px,5vw,58px)", maxWidth: "20ch" }}>{p.title}</h1>
            <p className="sub">{p.excerpt}</p>
            <div className="meta" style={{ color: "#A6A2CF" }}><span>{p.author}</span><span>{fmtDate(p.publishedAt)}</span><span>{readingMinutes(p.body)} min read</span></div>
          </div>
        </div>
      </section>
      <article className="sec">
        <div className="wrap" style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ maxWidth: 720, width: "100%" }}>
            {p.coverUrl && <img src={p.coverUrl} alt="" style={{ borderRadius: 18, marginBottom: 32, width: "100%" }} />}
            <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.body) }} />
            <div className="inline-cta" style={{ marginTop: 40 }}><span><b>See it with your own project</b><br /><span className="muted">A free 30-minute Saleshaus demo.</span></span><Link className="btn btn-vio" href="/demo">Book a free demo</Link></div>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="sec mist tight">
          <div className="wrap">
            <h2 className="h3" style={{ marginBottom: 20 }}>More from the blog</h2>
            <div className="g3">{more.map((m) => <Link key={m.id} href={`/blog/${m.slug}`} className="box"><h3 style={{ fontSize: 18 }}>{m.title}</h3><p>{m.excerpt}</p></Link>)}</div>
          </div>
        </section>
      )}
    </>
  );
}
