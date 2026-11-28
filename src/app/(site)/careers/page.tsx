import type { Metadata } from "next";
import { PageHero, SecHead, img } from "@/components/site/ui";
import { getJobs, getSite } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Careers", description: "Join Saleshaus in Bengaluru and build the CRM for Indian real estate." };

export default async function CareersPage() {
  const [jobs, site] = await Promise.all([getJobs(), getSite()]);
  return (
    <>
      <PageHero eyebrow="Careers" title="Help builders hand over more homes." sub="We're a small team in Bengaluru building software for one of India's biggest industries. If you like real problems and clean products, talk to us." art="hausi-thumbs" ctas={false} />
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 920 }}>
          <SecHead eyebrow="Open roles" title={jobs.length ? `${jobs.length} open role${jobs.length > 1 ? "s" : ""}` : "No open roles right now"} />
          {jobs.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {jobs.map((j) => (
                <details key={j.id} className="job rv">
                  <summary><span style={{ display: "flex", flexDirection: "column", gap: 6 }}><b>{j.title}</b><span className="muted small">{j.summary}</span></span><span className="tags"><span className="tag">{j.team}</span><span className="tag">{j.location}</span><span className="tag">{j.type}</span></span></summary>
                  <div className="inner">
                    <div className="prose" style={{ fontSize: 16 }} dangerouslySetInnerHTML={{ __html: renderMarkdown(j.body) }} />
                    <p className="muted">To apply, email your CV to <span className="mono" style={{ userSelect: "all" }}>{site.contactEmail}</span> with &quot;{j.title}&quot; in the subject.</p>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="empty rv">
              <img src={img("hausi-shrug")} alt="" />
              <p className="muted" style={{ margin: 0, maxWidth: "48ch" }}>We&apos;re not hiring for a specific role today, but we always like to hear from good people. Send your CV to <span className="mono" style={{ userSelect: "all" }}>{site.contactEmail}</span>.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
