import type { Metadata } from "next";
import Link from "next/link";
import { PricingProvider, PriceToggles } from "@/components/pricing/PricingState";
import PlanCards from "@/components/pricing/PlanCards";
import Calculator from "@/components/pricing/Calculator";
import { CtaBand, FaqList, SecHead, img } from "@/components/site/ui";
import { getFaqs, getPricing, getSite } from "@/lib/content";
import { creditRates, inr } from "@/lib/pricing";
import { COMPARE } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Saleshaus pricing for builders and brokers: per-user prices that go down as your team grows, a price calculator, add-ons and Hausi AI credits.",
};

const mark = (c: "y" | "n" | "a") => (c === "y" ? <span className="yes" aria-label="Included">✓</span> : c === "a" ? <span aria-label="With the add-on">+</span> : <span aria-label="Not included" style={{ color: "var(--ink-3)" }}>—</span>);

export default async function PricingPage() {
  const [p, faqs, site] = await Promise.all([getPricing(), getFaqs("Pricing"), getSite()]);
  const f = p.founding;
  const ex = (u: number, per: number) => inr(u * per);
  const tierName = (min: number, max: number | null) => (max ? `${min} to ${max} users` : `${min} users or more`);
  return (
    <PricingProvider pricing={p}>
      <section className="pricing" aria-labelledby="price-h">
        <div className="wrap" style={{ paddingTop: "clamp(64px,8vw,96px)" }}>
          <span className="eyebrow">Pricing</span>
          <h1 id="price-h" style={{ fontSize: "clamp(40px,6vw,72px)", lineHeight: 1, fontWeight: 800, letterSpacing: "-.05em", maxWidth: "15ch" }}>One price per user. Everything a builder needs.</h1>
          <p className="lead" style={{ color: "#C9C6E6", margin: 0 }}>
            Every plan includes unlimited projects and units, {p.freeLeads.toLocaleString("en-IN")} stored leads, free partner logins, data stored in India and setup support. Pay for AI and email only when you use them.
          </p>
          <PriceToggles />
          {f.enabled && <p className="mono" style={{ fontSize: 13, color: "#A6A2CF", margin: 0 }}>Founding prices: first {f.slotsTotal} builders only, locked for {f.lockYears} years</p>}
          <PlanCards />
          <div className="assure4">
            <div><img src={img("i3d-shield")} alt="" />Data stored in India, on AWS Mumbai</div>
            <div><img src={img("i3d-people")} alt="" />Admins are ordinary users, no admin fee</div>
            <div><img src={img("i3d-calendar")} alt="" />Monthly plans, no long lock-in</div>
            <div><img src={img("i3d-chat")} alt="" />{p.credits.trialBuilder} free Hausi AI credits to start</div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <SecHead eyebrow="How the price is set" title="Bigger teams pay less per user." lead="Your price depends on how many paid users you have in total, across Close and Keys. Every user pays the same rate. When your team grows into the next band, every user moves to the lower price from your next bill." />
          <div className="tscroll rv">
            <table className="tbl minw">
              <thead><tr><th>Team size (paid users)</th><th className="n">Close</th><th className="n">Keys</th><th className="n">Close + Keys</th><th>Example monthly bill</th></tr></thead>
              <tbody>
                {p.tiers.map((t) => {
                  const u = t.max ? Math.min(Math.max(15, t.min), t.max) : Math.max(60, t.min);
                  const uu = t.min >= 20 && t.max ? 30 : u;
                  return (
                    <tr key={t.min}>
                      <td><b>{tierName(t.min, t.max)}</b></td><td className="n">{inr(t.close)}</td><td className="n">{inr(t.keys)}</td><td className="n">{inr(t.both)}</td>
                      <td className="muted">{uu} Close users: {ex(uu, t.close)}</td>
                    </tr>
                  );
                })}
                {f.enabled && (
                  <tr className="found">
                    <td><b style={{ color: "var(--vio-d)" }}>Founding builders</b><br /><span className="small muted">First {f.slotsTotal} builders, any team size, locked {f.lockYears} years</span></td>
                    <td className="n yes">{inr(f.close)}</td><td className="n yes">{inr(f.keys)}</td><td className="n yes">{inr(f.both)}</td>
                    <td className="muted">15 Close users: {ex(15, f.close)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="fine-l" style={{ marginTop: 16 }}>Per user per month, billed monthly. Pay yearly and you pay for {p.yearlyMonthsCharged} months and get 12. A user who works in both Close and Keys pays the Close + Keys price, not both prices.</p>
        </div>
      </section>

      <section className="sec" id="calculator" style={{ paddingTop: 40, scrollMarginTop: 80 }}>
        <div className="wrap"><Calculator /></div>
      </section>

      <section className="sec grid-bg" id="addons">
        <div className="wrap">
          <SecHead eyebrow="Add-ons" title="Add only what your business uses." />
          <div className="g3">
            <article className="box hl rv">
              <img src={img("i3d-people")} alt="" />
              <h3>Channel partners</h3>
              <div className="big">{inr(p.channelPartners)}<small> /month</small></div>
              {f.enabled && <p className="note">{inr(f.channelPartners)} a month for founding builders</p>}
              <p>One flat price for your whole partner network. Partners log in free.</p>
              <ul className="chk muted" style={{ fontSize: 15 }}>
                <li>Partner portal with your projects and inventory</li><li>Lead registration with duplicate rules and approvals</li><li>Protection days per project</li><li>Commission rules and partner invoices</li><li>Unlimited partners and projects</li>
              </ul>
              <Link className="explore" href="/channel-partners" style={{ fontSize: 17 }}>About Channel partners <span>→</span></Link>
            </article>
            <article className="box rv">
              <img src={img("i3d-doc")} alt="" />
              <h3>Extra leads</h3>
              <div className="big">{inr(p.extraLeadsPerLakh)}<small> /month</small></div>
              <p className="note">For each extra 1,00,000 stored leads</p>
              <p>Every account stores up to {p.freeLeads.toLocaleString("en-IN")} leads free. Most builders never need more. If you do, you pay only for the extra blocks, worked out on your bill date.</p>
            </article>
            <article className="box rv">
              <img src={img("i3d-calendar")} alt="" />
              <h3>Onboarding and data import</h3>
              <div className="big">{inr(p.onboarding)}<small> one time</small></div>
              <p className="note">Free for founding builders and on yearly plans</p>
              <p>We set up your projects, towers, units and price lists, import your old leads and bookings from Excel or your current CRM, connect your lead sources and train your team. Usually {site.onboardingTime}.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="sec" id="credits" style={{ scrollMarginTop: 80 }}>
        <div className="wrap">
          <SecHead eyebrow="Hausi AI and email credits" title="Pay for AI only when your team uses it." lead={`No platform fee for AI. 1 credit is ₹1. Buy a pack, and each Hausi action or email uses a few credits. Every builder starts with ${p.credits.trialBuilder} free credits.`}>
            <img src={img("i3d-chat")} alt="" style={{ width: 120, height: 120 }} />
          </SecHead>
          <div className="g2" style={{ alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontSize: 20 }}>Credit packs</h3>
              <div className="packs">
                {p.credits.packs.map((k, i) => {
                  const bonus = Math.round((k.credits / k.price - 1) * 100);
                  return (
                    <div key={k.price} className={`pack${i === p.credits.packs.length - 1 ? " hl" : ""}`}>
                      <b>{inr(k.price)}</b>
                      <span>{k.credits.toLocaleString("en-IN")} credits {bonus > 0 && <em>+{bonus}%</em>}</span>
                    </div>
                  );
                })}
              </div>
              <div className="ctrl">
                <b>You stay in control</b>
                <ul className="chk">
                  <li>Admins choose who can use Hausi</li><li>Daily limit per person (100 credits by default)</li><li>Saved results are never charged again</li><li>Stops at zero balance, so no surprise bills</li><li>Credits stay valid for 12 months, with optional auto top-up</li>
                </ul>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontSize: 20 }}>What credits buy</h3>
              <div className="tscroll">
                <table className="tbl">
                  <thead><tr><th>Use</th><th className="n">Credits</th></tr></thead>
                  <tbody>{creditRates.map((r) => <tr key={r.use}><td>{r.use}</td><td className={`n${r.credits === "0" ? " free" : ""}`}>{r.credits === "0" ? "Free" : r.credits}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="fine-l">Example: a team that drafts 20 messages and reviews 10 five-minute calls a day uses 240 credits a day, about 5,300 credits (₹5,300) over 22 working days.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec mist" id="compare">
        <div className="wrap">
          <SecHead eyebrow="Compare plans" title="Everything in each plan" />
          <div className="tscroll">
            <table className="tbl minw">
              <thead><tr><th>Feature</th><th className="c">Close</th><th className="c">Keys</th><th className="c" style={{ color: "var(--vio-d)" }}>Close + Keys</th></tr></thead>
              <tbody>
                {COMPARE.map((r, i) =>
                  "cat" in r ? (
                    <tr key={i} className="cat"><td colSpan={4}>{r.cat}</td></tr>
                  ) : (
                    <tr key={i}><td>{r.f}</td><td className="c">{mark(r.c)}</td><td className="c">{mark(r.k)}</td><td className="c">{mark(r.b)}</td></tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
          <p className="fine-l" style={{ marginTop: 14 }}>✓ included · + with the Channel partners add-on · — not in this plan</p>
        </div>
      </section>

      <section className="sec" id="brokers">
        <div className="wrap">
          <SecHead eyebrow="For broker firms and agents" title="Saleshaus Partner, the CRM for brokers" lead="Everything builders get in Close, plus projects from any builder, commission rules, bills with or without GST, and TDS tracking.">
            <Link className="btn btn-light" href="/brokers">See Saleshaus Partner →</Link>
          </SecHead>
          <div className="g3">
            <div className="box rv"><h3>Partner Free</h3><div className="big">₹0</div><p>A login on any Saleshaus builder&apos;s partner portal. Register leads, follow their status and see your commission.</p></div>
            <div className="box hl rv"><h3>Broker firm</h3><div className="big">{inr(p.broker.firmPerUser)}<small> /user/mo</small></div><p>The full broker CRM for your team. Minimum {p.broker.firmMinUsers} users. {p.credits.trialBroker} free Hausi credits to start.</p></div>
            <div className="box rv"><h3>Individual agent</h3><div className="big">{inr(p.broker.agent)}<small> /month</small></div><p>The same CRM for one person working on their own.</p></div>
          </div>
        </div>
      </section>

      <section className="sec tight" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="wrap g4" style={{ gap: 28 }}>
          <div className="rv"><h3 style={{ fontSize: 18, marginBottom: 8 }}>How you pay</h3><p className="muted" style={{ margin: 0, fontSize: 15 }}>UPI, cards, net banking or bank transfer. Invoices are emailed on every bill date and stay in your admin panel.</p></div>
          <div className="rv"><h3 style={{ fontSize: 18, marginBottom: 8 }}>Adding users</h3><p className="muted" style={{ margin: 0, fontSize: 15 }}>Add a user any day. You pay for the rest of the month on your next bill, at your team-size rate.</p></div>
          <div className="rv"><h3 style={{ fontSize: 18, marginBottom: 8 }}>Yearly plans</h3><p className="muted" style={{ margin: 0, fontSize: 15 }}>Pay for {p.yearlyMonthsCharged} months and use 12. Onboarding and data import are free. Your price is fixed for the year.</p></div>
          <div className="rv"><h3 style={{ fontSize: 18, marginBottom: 8 }}>Stopping</h3><p className="muted" style={{ margin: 0, fontSize: 15 }}>See our <Link href="/legal/refunds">refunds and cancellation policy</Link>. You can export all your data at any time.</p></div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="sec mist" id="faq">
          <div className="wrap" style={{ maxWidth: 920 }}>
            <div className="faq-head" style={{ marginBottom: 20 }}><img src={img("hausi-shrug")} alt="" /><div><span className="eyebrow">Pricing questions</span><h2 className="h2" style={{ fontSize: "clamp(30px,4vw,46px)" }}>Questions? Hausi has answers.</h2></div></div>
            <FaqList items={faqs} openFirst />
          </div>
        </section>
      )}

      <CtaBand title="Get your exact price in a demo." sub="We'll show Saleshaus with your own project and work out the price for your team." />
    </PricingProvider>
  );
}
