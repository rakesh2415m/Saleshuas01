import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/site/ui";
import { getPost } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = await getPost("story", (await params).slug);
  return s ? { title: s.title, description: s.excerpt } : {};
}

export default async function StoryPage({ params }: P) {
  const s = await getPost("story", (await params).slug);
  if (!s) notFound();
  const m = s.meta;
  return (
    <>
      <section className="phero center">
        <div className="wrap">
          <div className="txt">
            <nav className="crumb" aria-label="Breadcrumb"><Link href="/customers">Customer stories</Link></nav>
            <span className="eyebrow" style={{ color: "#B7B0FF" }}>{[m.company, m.city].filter(Boolean).join(" · ")}</span>
            <h1 style={{ fontSize: "clamp(34px,5vw,58px)", maxWidth: "20ch" }}>{s.title}</h1>
            <p className="sub">{s.excerpt}</p>
          </div>
        </div>
      </section>
      {m.results && m.results.length > 0 && (
        <section className="sec tight mist"><div className="wrap g3">{m.results.map((r) => <div key={r.label} className="stat-tile"><b>{r.value}</b><span className="muted">{r.label}</span></div>)}</div></section>
      )}
      <article className="sec">
        <div className="wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          {m.quote && <figure style={{ margin: 0, maxWidth: 820, textAlign: "center" }}><blockquote className="quote" style={{ margin: 0 }}>&ldquo;{m.quote}&rdquo;</blockquote>{m.quoteBy && <figcaption className="muted" style={{ marginTop: 14 }}>{m.quoteBy}</figcaption>}</figure>}
          <div className="prose" style={{ width: "100%" }} dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
        </div>
      </article>
      <CtaBand />
    </>
  );
}
