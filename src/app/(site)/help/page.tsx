import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, PageHero } from "@/components/site/ui";
import { getFaqs } from "@/lib/content";
import { FAQ_CATEGORIES } from "@/lib/options";

export const metadata: Metadata = { title: "Help and FAQ", description: "Answers to common questions about Saleshaus, pricing, security, partners and Hausi AI." };

export default async function HelpPage() {
  const faqs = await getFaqs();
  const cats = FAQ_CATEGORIES.filter((c) => faqs.some((f) => f.category === c));
  return (
    <>
      <PageHero eyebrow="Help" title="Questions? Hausi has answers." sub="Can't find what you need? Write to us and we'll reply within one working day." art="hausi-shrug" ctas={<div className="ctas"><Link className="btn btn-vio" href="/contact">Contact us</Link></div>} />
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 920 }}>
          <nav className="faq-cats" aria-label="Topics">{cats.map((c) => <a key={c} className="tag" href={`#${c.toLowerCase()}`} style={{ textDecoration: "none", padding: "8px 14px", fontSize: 14 }}>{c}</a>)}</nav>
          <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
            {cats.map((c) => (
              <div key={c} id={c.toLowerCase()} style={{ scrollMarginTop: 100 }}>
                <h2 className="h3" style={{ marginBottom: 16 }}>{c}</h2>
                <FaqList items={faqs.filter((f) => f.category === c)} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
