import Link from "next/link";
import HeroPeek from "@/components/home/HeroPeek";
import HausiSpin from "@/components/home/HausiSpin";
import Walkthrough from "@/components/home/Walkthrough";
import { Floaties, HausiAccordion, Roles, RunBand, StickyTabs, Ticker, Typing } from "@/components/home/bits";
import { PricingProvider, PriceToggles } from "@/components/pricing/PricingState";
import PlanCards from "@/components/pricing/PlanCards";
import { CtaBand, FaqList, Feature, img } from "@/components/site/ui";
import { getFaqs, getLogos, getPricing } from "@/lib/content";
import { inr } from "@/lib/pricing";
import AskHausi from "@/components/site/AskHausi";

export default async function Home() {
  const [pricing, faqs, logos] = await Promise.all([getPricing(), getFaqs(), getLogos("customer")]);
  const f = pricing.founding;
  const t1 = pricing.tiers[0];
  const pct = Math.round((1 - f.close / t1.close) * 100);
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <Floaties />
        <div className="wrap">
          <Link className="chip rv" href="/hausi-ai"><img src={img("i3d-chat")} alt="" />Meet Hausi, our new AI assistant<b>›</b></Link>
          <h1 id="hero-h" className="rv">Sell homes faster. <span className="grad">Hand over keys smoother.</span></h1>
          <p className="sub rv">The Sales and Post-Sales CRM made for Indian real estate builders. Leads, site visits, bookings, KYC, demands and handover, all in one place.</p>
          {f.enabled ? (
            <div className="offer rv"><span className="badge-off">−{pct}%</span><span className="was">{inr(t1.close)}</span><span className="now">{inr(f.close)}</span><span className="per">/ user / month</span></div>
          ) : (
            <div className="offer rv"><span className="per">From</span><span className="now">{inr(pricing.tiers[pricing.tiers.length - 1].close)}</span><span className="per">/ user / month</span></div>
          )}
          <div className="hero-ctas rv"><Link className="btn btn-vio" href="/demo">Book a free demo</Link><Link className="btn btn-ghost" href="/pricing">Compare plans</Link></div>
          <div className="hero-note rv"><span>{pricing.credits.trialBuilder} free Hausi AI credits</span><span>Data stored in India</span><span>Unlimited partner logins</span></div>
          <HeroPeek />
        </div>
        <div className="rainbow" />
      </section>

      <Walkthrough />
      <Ticker />

      {logos.length > 0 && (
        <section className="sec tight" aria-label="Builders who use Saleshaus">
          <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
            <span className="eyebrow">Trusted by builders across India</span>
            <div className="logos">
              {logos.map((l) => (l.link ? <a key={l.id} href={l.link}><img src={l.imageUrl} alt={l.name} /></a> : <img key={l.id} src={l.imageUrl} alt={l.name} />))}
            </div>
          </div>
        </section>
      )}

      <PricingProvider pricing={pricing}>
        <section className="pricing" id="pricing" aria-labelledby="price-h">
          <div className="wrap">
            <span className="eyebrow rv">{f.enabled ? "Founding prices" : "Pricing"}</span>
            <h2 id="price-h" className="h2 rv">{f.enabled ? "Secure your founding price" : "Simple prices per user"}</h2>
            <PriceToggles billing={false} />
            <div className="assure rv"><span>🔒 Data stored in India</span><span>🎧 Setup support included</span><span>🤝 {f.enabled ? "Free onboarding for founding builders" : "Unlimited partner logins"}</span></div>
            <PlanCards compact />
            <p className="fine rv">
              {f.enabled ? `Founding prices are locked for ${f.lockYears} years for the first ${f.slotsTotal} builders. ` : ""}
              Standard prices go down as your team grows. Hausi AI and email run on prepaid credits.
            </p>
            <div className="addons">
              <div className="addon rv"><img src={img("i3d-people")} alt="" /><div><h3>Channel partners add-on</h3><div className="p">{inr(pricing.channelPartners)}<small> /month</small></div><p>{f.enabled ? `${inr(f.channelPartners)} a month for founding builders. ` : ""}Unlimited partners and projects; partner logins are always free.</p><ul><li>Partner sign-up and approval</li><li>Lead registration with duplicate check</li><li>Commission tracking and payouts</li><li>Partner portal with your inventory</li></ul></div></div>
              <div className="addon rv"><img src={img("i3d-chat")} alt="" /><div><h3>Credits for Hausi AI and email</h3><div className="p">₹1<small> = 1 credit, prepaid</small></div><p>No platform fee. Pay only for what your team uses. Credits stay valid for 12 months.</p><ul><li>Packs from {inr(pricing.credits.packs[0]?.price ?? 2000)} to {inr(pricing.credits.packs[pricing.credits.packs.length - 1]?.price ?? 25000)}</li><li>Email: {pricing.credits.emailsPerCredit} emails per credit</li><li>{pricing.credits.trialBuilder} free Hausi credits to start</li><li>E-sign and WhatsApp from the same wallet, later</li></ul></div></div>
            </div>
            <Link className="btn btn-white" href="/pricing">See full pricing and calculator</Link>
          </div>
        </section>
      </PricingProvider>

      <section className="partners" id="partners" aria-labelledby="pt-h">
        <div className="wrap">
          <div className="pt-head">
            <div className="txt"><span className="eyebrow rv">For channel partners</span><h2 id="pt-h" className="h2 rv">Saleshaus Partner: the CRM for brokers</h2><p className="lead rv">Everything builders get in Close, plus what brokers need to run their own business: projects from any builder, commission rules, bills and payments.</p></div>
            <Link className="btn btn-vio rv" href="/brokers">See Saleshaus Partner</Link>
          </div>
          <div className="pt-grid">
            <article className="pt-plan rv">
              <h3>Partner Free</h3>
              <div className="price">₹0<small> forever</small></div>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>For brokers working with builders on Saleshaus.</p>
              <ul><li>1 user</li><li>Register leads with Saleshaus builders</li><li>See lead status and site visits</li><li>See your commissions and payouts</li></ul>
            </article>
            <article className="pt-plan main rv">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}><h3>Partner</h3><span className="tag">Broker firms</span></div>
              <div className="price">{inr(pricing.broker.firmPerUser)}<small> /user/month</small></div>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>Minimum {pricing.broker.firmMinUsers} users. Individual agents: {inr(pricing.broker.agent)} a month. Billed monthly, or yearly with 2 months free.</p>
              <ul><li>Full CRM: leads, calls, follow-ups, site visits</li><li>Add projects from any builder</li><li>Commission rules per project</li><li>Bills with or without GST</li><li>Payments, pending and TDS tracking</li><li>Team, reports and Hausi AI credits</li></ul>
              <Link className="btn btn-vio" href="/brokers">Start with Partner</Link>
            </article>
          </div>
          <div className="pt-feats">
            <Feature icon="i3d-house" title="Any builder's projects">Add projects and price lists yourself. Saleshaus builders sync on their own.</Feature>
            <Feature icon="i3d-percent" title="Commission rules">Percent of value, slabs, or paid at booking, agreement and registration.</Feature>
            <Feature icon="i3d-doc" title="Bills in one click">Raised when a milestone is reached, and sent straight to the builder.</Feature>
            <Feature icon="i3d-coin" title="Get paid faster">Invoiced, received and pending in one view, with TDS worked out.</Feature>
          </div>
        </div>
      </section>

      <section className="feat" aria-labelledby="feat-h">
        <StickyTabs />
        <div className="wrap">
          <div className="feat-head"><span className="eyebrow rv">One platform</span><h2 id="feat-h" className="h2 rv">From first enquiry to the keys</h2><p className="lead rv">Two products that work alone or together, with Hausi AI built into both.</p></div>

          <div className="block" id="close">
            <div className="mock m1 rv" aria-hidden="true">
              <img className="float3d" src={img("i3d-phone")} alt="" style={{ right: -10, top: -14, width: 120 }} />
              <div className="pipe">
                <div className="pcol"><h4>New <span>12</span></h4><div className="ld"><b>Rohan M.</b><span>3 BHK · ₹1.2 Cr</span><div className="row"><span className="tag">99acres</span><small>2m ago</small></div></div><div className="ld"><b>Priya S.</b><span>2 BHK · ₹85 L</span><div className="row"><span className="tag p">Instagram</span><small>9m ago</small></div></div></div>
                <div className="pcol"><h4>Site visit <span>5</span></h4><div className="ld"><b>Arjun K.</b><span>Sat · 11:00 am</span><div className="row"><span className="tag o">Virtual</span><small>Tower B</small></div></div></div>
                <div className="pcol"><h4>Booked <span>3</span></h4><div className="ld"><b>Meera R.</b><span>B-1204 · ₹1.4 Cr</span><div className="row"><span className="tag g">Token paid</span></div></div></div>
                <div className="ld mover"><b>Kavya N.</b><span>3 BHK · ₹1.1 Cr</span><div className="row"><span className="tag">Hot · 92</span><small>Partner</small></div></div>
              </div>
            </div>
            <div className="txt">
              <span className="eyebrow rv">Saleshaus Close</span>
              <h3 className="rv">Never lose a lead again.</h3>
              <p className="rv">Every enquiry from portals, ads and channel partners lands in one place, gets assigned, and gets followed up on time.</p>
              <ul className="rv"><li><img src={img("i3d-calendar")} alt="" />Site visits and virtual site visits, booked and reminded</li><li><img src={img("i3d-people")} alt="" />Channel partners add-on with unlimited partner logins</li><li><img src={img("i3d-coin")} alt="" />Live inventory, cost sheets and bookings</li></ul>
              <Link className="explore rv" href="/close">Explore Close <span>→</span></Link>
            </div>
          </div>

          <div className="block rev" id="keys">
            <div className="mock m2 rv" aria-hidden="true">
              <img className="float3d" src={img("i3d-shield")} alt="" style={{ left: -6, bottom: 10, width: 120, animationDelay: "-2s" }} />
              <div className="kyc">
                <div className="app-h">Unit B-1204 · Meera R. <span className="tag o">Restricted</span></div>
                <div className="krow"><span className="box" />PAN card<span className="mask">XXXXX1234X</span></div>
                <div className="krow"><span className="box" />Aadhaar<span className="mask">XXXX XXXX 4821</span></div>
                <div className="krow"><span className="box" />Agreement for sale</div>
                <div className="krow"><span className="box" />Home loan sanction</div>
                <div className="krow"><span className="box" />Demand letter · Slab 4</div>
              </div>
              <div className="stamp">E-SIGNED<br />✓</div>
            </div>
            <div className="txt">
              <span className="eyebrow rv">Saleshaus Keys</span>
              <h3 className="rv">Paperwork, payments and possession, sorted.</h3>
              <p className="rv">Buyers upload KYC through a secure link. Agreements go out for e-sign. Demands follow your construction stages.</p>
              <ul className="rv"><li><img src={img("i3d-shield")} alt="" />Encrypted KYC, stored in India, every view logged</li><li><img src={img("i3d-doc")} alt="" />Agreements and e-sign</li><li><img src={img("i3d-chart")} alt="" />Demand letters and collections tracking</li></ul>
              <Link className="explore rv" href="/keys">Explore Keys <span>→</span></Link>
            </div>
          </div>

          <div className="block" id="hausi-f">
            <div className="mock m3 rv" aria-hidden="true">
              <img className="float3d" src={img("i3d-chat")} alt="" style={{ right: -8, top: -10, width: 120, animationDelay: "-1s" }} />
              <div className="chat">
                <div className="bub me">Rewrite this for WhatsApp in Hinglish: &quot;Your site visit is confirmed for Saturday.&quot;</div>
                <div className="bub hz"><img src={img("i3d-house")} alt="" /><Typing /></div>
                <div className="chips2"><span>Shorter</span><span>More formal</span><span>Add location</span></div>
              </div>
            </div>
            <div className="txt">
              <span className="eyebrow rv">Hausi AI</span>
              <h3 className="rv">An assistant that sells with you.</h3>
              <p className="rv">Hausi drafts messages, scores calls and builds reports when you ask in plain words. It never sees customer documents.</p>
              <ul className="rv"><li><img src={img("i3d-lang")} alt="" />Hindi, English and Hinglish</li><li><img src={img("i3d-chart")} alt="" />Reports from a simple question</li><li><img src={img("i3d-pin")} alt="" />Nearby places and distances for buyers</li></ul>
              <Link className="explore rv" href="/hausi-ai">Meet Hausi <span>→</span></Link>
            </div>
          </div>
        </div>
      </section>


      <RunBand />

      <section className="agent" id="hausi" aria-labelledby="hausi-h">
        <div className="wrap">
          <div className="agent-top">
            <div className="txt">
              <span className="eyebrow rv">Hausi AI</span>
              <h2 id="hausi-h" className="h2 rv">Your AI co-worker, built into Saleshaus.</h2>
              <p className="rv">Hausi works for your team in your language. You buy credits only for what you use, and every builder starts with {pricing.credits.trialBuilder} free.</p>
              <div className="credits rv"><span><b>{pricing.credits.trialBuilder}</b> free credits</span><span><b>Credit-based</b>, no surprise bills</span><span><b>No access</b> to customer documents</span></div>
            </div>
            <HausiSpin />
          </div>
          <HausiAccordion />
        </div>
      </section>

      <Roles />

      <section className="icons" aria-labelledby="ic-h">
        <div className="wrap">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}><span className="eyebrow rv">Everything included</span><h2 id="ic-h" className="h2 rv">Built for how builders really work</h2></div>
          <div className="igrid">
            <Feature icon="i3d-people" title="Lead capture">Portals, ads, walk-ins and partners in one list.</Feature>
            <Feature icon="i3d-calendar" title="Site visits">Book, remind and record every visit.</Feature>
            <Feature icon="i3d-doc" title="Agreements and e-sign">Generate, send and track signed documents.</Feature>
            <Feature icon="i3d-coin" title="Demands and collections">Stage-wise demand letters and payment tracking.</Feature>
            <Feature icon="i3d-chart" title="Owner dashboards">Bookings, collections and team performance.</Feature>
            <Feature icon="i3d-shield" title="Secure KYC">Encrypted, stored in India, every view logged.</Feature>
          </div>
        </div>
      </section>

      <section className="faq" id="faq" aria-labelledby="faq-h">
        <div className="wrap">
          <div className="faq-head"><img src={img("hausi-shrug")} alt="" /><div><span className="eyebrow">Help</span><h2 id="faq-h" className="h2" style={{ fontSize: "clamp(30px,4vw,46px)" }}>Questions? Hausi has answers.</h2></div></div>
          <FaqList items={faqs.slice(0, 7)} />
          <Link className="explore" href="/help" style={{ marginTop: 12 }}>See all questions <span>→</span></Link>
        </div>
      </section>

      <CtaBand stage />
      <AskHausi />
    </>
  );
}
