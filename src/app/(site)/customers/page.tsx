import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero, img } from "@/components/site/ui";
import { getLogos, getPosts } from "@/lib/content";

export const metadata: Metadata = { title: "Customer stories", description: "How builders and brokers use Saleshaus." };

export default async function CustomersPage() {
  const [stories, logos] = await Promise.all([getPosts("story"), getLogos("customer")]);
  return (
    <>
      <PageHero eyebrow="Customer stories" title="Builders who sell with Saleshaus." sub="Real stories, in our customers' own words." ctas={false} center />
      <section className="sec">
        <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          {logos.length > 0 && <div className="logos">{logos.map((l) => <img key={l.id} src={l.imageUrl} alt={l.name} />)}</div>}
          {stories.length ? (
            <div className="g2">
              {stories.map((s) => (
                <Link key={s.id} href={`/customers/${s.slug}`} className="box rv" style={{ gap: 14 }}>
                  {s.meta.logoUrl ? <img src={s.meta.logoUrl} alt="" style={{ height: 40, width: "auto", margin: 0 }} /> : <span className="eyebrow">{s.meta.company}</span>}
                  <h3 style={{ fontSize: 24 }}>{s.title}</h3>
                  {s.meta.quote && <p style={{ fontSize: 17 }}>&ldquo;{s.meta.quote}&rdquo;</p>}
                  {s.meta.results && s.meta.results.length > 0 && <div className="g3" style={{ gap: 12 }}>{s.meta.results.slice(0, 3).map((r) => <div key={r.label} className="stat-tile"><b>{r.value}</b><span className="small muted">{r.label}</span></div>)}</div>}
                  <span className="explore" style={{ fontSize: 17 }}>Read the story <span>→</span></span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty rv">
              <img src={img("hausi-wave")} alt="" />
              <h2 className="h3">Our first stories are being written.</h2>
              <p className="muted" style={{ margin: 0, maxWidth: "52ch" }}>Saleshaus is working with its first founding builders now. Want to be one of them, with a founding price locked for 2 years?</p>
              <Link className="btn btn-vio" href="/demo">Become a founding builder</Link>
            </div>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
