import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL_DOCS, LEGAL_UPDATED } from "@/lib/legal";
import { renderMarkdown } from "@/lib/markdown";

type P = { params: Promise<{ doc: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = LEGAL_DOCS[(await params).doc];
  return d ? { title: d.title, description: d.description } : {};
}

export default async function LegalPage({ params }: P) {
  const { doc } = await params;
  const d = LEGAL_DOCS[doc];
  if (!d) notFound();
  return (
    <>
      <section className="phero center"><div className="wrap" style={{ paddingBlock: "64px 56px" }}><div className="txt"><span className="eyebrow" style={{ color: "#B7B0FF" }}>Legal</span><h1 style={{ fontSize: "clamp(34px,5vw,56px)" }}>{d.title}</h1><p className="sub">Last updated {LEGAL_UPDATED}</p></div></div></section>
      <section className="sec">
        <div className="wrap legal-wrap">
          <nav className="legal-nav" aria-label="Legal pages">
            {Object.entries(LEGAL_DOCS).map(([k, v]) => <Link key={k} href={`/legal/${k}`} className={k === doc ? "cur" : undefined} aria-current={k === doc ? "page" : undefined}>{v.title}</Link>)}
          </nav>
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.body) }} />
        </div>
      </section>
    </>
  );
}
