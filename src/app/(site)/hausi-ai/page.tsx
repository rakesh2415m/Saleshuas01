import type { Metadata } from "next";
import HausiSpin from "@/components/home/HausiSpin";
import { HausiAccordion, Typing } from "@/components/home/bits";
import { CtaBand, SecHead, Split, img } from "@/components/site/ui";
import { getPricing } from "@/lib/content";
import { creditRates } from "@/lib/pricing";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hausi AI: the AI assistant built into Saleshaus",
  description: "Hausi drafts messages in English, Hindi and Hinglish, reviews sales calls, matches properties and builds reports. Pay with credits, only for what you use.",
};

export default async function HausiPage() {
  const p = await getPricing();
  return (
    <>
      <section className="agent" aria-labelledby="h-h">
        <div className="wrap" style={{ paddingTop: "clamp(64px,8vw,104px)" }}>
          <div className="agent-top">
            <div className="txt">
              <span className="eyebrow">Hausi AI</span>
              <h1 id="h-h" className="h2" style={{ fontSize: "clamp(40px,6vw,72px)", lineHeight: 1, letterSpacing: "-.05em", fontWeight: 800 }}>Your AI co-worker, built into Saleshaus.</h1>
              <p>Hausi works for your team in English, Hindi and Hinglish. Ask in plain words: draft a message, review a call, find a matching unit, build a report.</p>
              <div className="credits"><span><b>{p.credits.trialBuilder}</b> free credits</span><span><b>Pay as you use</b>, no platform fee</span><span><b>No access</b> to customer documents</span></div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><Link className="btn btn-vio" href="/demo">See Hausi in a demo</Link><Link className="btn btn-ghost" href="/pricing#credits">How credits work</Link></div>
            </div>
            <HausiSpin />
          </div>
          <HausiAccordion />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Split
            eyebrow="Messages"
            title="The right words, in the buyer's language"
            text="Hausi drafts WhatsApp messages, emails and payment reminders, and can make them shorter, more formal or switch to Hindi or Hinglish."
            media={
              <div className="mock m3" style={{ minHeight: 320 }}>
                <div className="chat">
                  <div className="bub me">Rewrite this for WhatsApp in Hinglish: &quot;Your site visit is confirmed for Saturday.&quot;</div>
                  <div className="bub hz"><img src={img("i3d-house")} alt="" /><Typing /></div>
                  <div className="chips2"><span>Shorter</span><span>More formal</span><span>Add location</span></div>
                </div>
              </div>
            }
          />
          <Split
            rev
            eyebrow="Calls"
            title="Every call reviewed, every rep coached"
            text="Hausi listens to recorded calls, scores them, notes the buyer's budget and objections, and suggests the next step. Weekly coaching reports show each person what to improve."
            media={
              <div className="panel p1">
                <div className="card"><div className="score"><div className="ring" style={{ ["--p" as string]: 86 }}><b>86</b></div><div><b>Hot lead</b><br /><small>Ready for a site visit · example</small></div></div></div>
                <div className="card"><b>Next step</b><span>Offer a site visit this Saturday and share our bank partners.</span></div>
              </div>
            }
          />
          <Split
            eyebrow="Reports"
            title="Ask a question, get the chart"
            text="&quot;Show bookings by source this month.&quot; Hausi builds the report from your data and you can save it to your dashboard."
            media={
              <div className="panel p4">
                <div className="card"><div className="app-h">Bookings by source · example</div>
                  {[["Channel partners", 42], ["99acres", 28], ["Facebook", 18], ["Walk-ins", 12]].map(([k, v]) => (
                    <div key={k as string} style={{ display: "grid", gridTemplateColumns: "120px minmax(0,1fr) 32px", gap: 8, alignItems: "center", fontSize: 13 }}>
                      <span>{k}</span><span style={{ height: 10, borderRadius: 6, background: "var(--vio)", width: `${(v as number) * 2}%` }} /><b>{v}%</b>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
        </div>
      </section>

      <section className="sec mist" id="privacy">
        <div className="wrap g2" style={{ alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="eyebrow rv">Privacy first</span>
            <h2 className="h2 rv">Hausi never sees customer documents.</h2>
            <p className="lead rv" style={{ margin: 0 }}>PAN, Aadhaar, card and bank numbers are masked before anything reaches Hausi. KYC files are never shared with it. Admins choose who can use Hausi, and every action is logged.</p>
          </div>
          <div className="box rv" style={{ alignItems: "center", textAlign: "center" }}>
            <img src={img("i3d-shield")} alt="" style={{ width: 120, height: 120, margin: 0 }} />
            <b>Masked before it leaves your account</b>
            <span className="mono small">XXXXX1234X · XXXX XXXX 4821</span>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="Credits" title="What each Hausi action costs" lead="1 credit is ₹1. Buy prepaid packs and set a daily limit per person." />
          <div className="tscroll rv" style={{ maxWidth: 760 }}>
            <table className="tbl"><thead><tr><th>Use</th><th className="n">Credits</th></tr></thead>
              <tbody>{creditRates.map((r) => <tr key={r.use}><td>{r.use}</td><td className={`n${r.credits === "0" ? " free" : ""}`}>{r.credits === "0" ? "Free" : r.credits}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <CtaBand title="Meet Hausi in a demo." />
    </>
  );
}
