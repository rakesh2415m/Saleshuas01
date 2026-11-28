import type { Metadata } from "next";
import HausiSpin from "@/components/home/HausiSpin";
import { CtaBand, Feature, SecHead, Split, img } from "@/components/site/ui";
import { getPricing } from "@/lib/content";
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
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Split
            eyebrow="Hausi Live"
            title="Help while the buyer is still on the call"
            text="Hausi Live listens during the call and shows the right answer on screen: the price of the unit, the possession date, the bank offers, or the next question to ask."
            media={
              <div className="panel p3">
                <div className="card" style={{ background: "rgba(255,255,255,.08)", borderColor: "rgba(255,255,255,.14)", color: "#fff" }}><div className="app-h">Live · 03:41 <span className="tag">Hausi Live</span></div><span>Buyer asked: &quot;When is possession for Tower B?&quot;</span></div>
                <div className="card" style={{ background: "#fff" }}><b>Suggested answer</b><span>Tower B possession is planned for March 2028, RERA-registered. Offer to share the construction update.</span><small>Example</small></div>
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

      <section className="icons">
        <div className="wrap">
          <SecHead eyebrow="What Hausi can do" title="Six jobs Hausi takes off your team" />
          <div className="igrid">
            <Feature icon="i3d-chat" title="Drafts and rewrites">WhatsApp, email and payment reminders in English, Hindi or Hinglish.</Feature>
            <Feature icon="i3d-phone" title="Call reviews">Scores each call and notes budget, objections and next step.</Feature>
            <Feature icon="i3d-people" title="Coaching reports">A weekly report for each salesperson on what to improve.</Feature>
            <Feature icon="i3d-house" title="Property match">Finds units that fit a buyer&apos;s budget, size and floor.</Feature>
            <Feature icon="i3d-chart" title="Reports">Bookings, sources and collections from a plain question.</Feature>
            <Feature icon="i3d-pin" title="Nearby places">Schools, hospitals and metro distances for buyers.</Feature>
          </div>
          <div className="inline-cta rv" style={{ marginTop: 28 }}>
            <span><b>Pay only for what you use</b><br /><span className="muted">1 credit is ₹1. A message draft uses 2 credits. Every builder starts with {p.credits.trialBuilder} free.</span></span>
            <Link className="btn btn-light" href="/pricing#credits">See credit prices →</Link>
          </div>
        </div>
      </section>

      <CtaBand title="Meet Hausi in a demo." />
    </>
  );
}
