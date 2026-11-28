import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, Feature, PageHero, SecHead } from "@/components/site/ui";
import { getPricing } from "@/lib/content";
import { inr } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Saleshaus Partner: the CRM for real estate brokers",
  description: "A CRM for broker firms and agents: projects from any builder, commission rules, bills with or without GST, payments and TDS.",
};

export default async function BrokersPage() {
  const p = await getPricing();
  return (
    <>
      <PageHero
        crumb={[{ href: "/", label: "Home" }, { href: "/brokers", label: "For brokers" }]}
        eyebrow="Saleshaus Partner · for broker firms and agents"
        title="Run your brokerage like a builder runs sales."
        sub="Everything builders get in Close, plus what brokers need: projects from any builder, commission rules, bills with or without GST, and payments with TDS worked out."
        art="i3d-percent"
        artSmall="i3d-people"
        ctas={<div className="ctas rv"><Link className="btn btn-vio" href="/demo?type=broker_firm">Book a demo</Link><Link className="btn btn-ghost" href="#plans">See plans</Link></div>}
      />
      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="Built for brokers" title="Leads, projects and commissions together" />
          <div className="igrid">
            <Feature icon="i3d-house" title="Any builder's projects">Add projects and price lists yourself. Saleshaus builders sync on their own.</Feature>
            <Feature icon="i3d-percent" title="Commission rules">Percent of value, slabs, or paid at booking, agreement and registration.</Feature>
            <Feature icon="i3d-doc" title="Bills in one click">Raised when a milestone is reached, with or without GST, and sent to the builder.</Feature>
            <Feature icon="i3d-coin" title="Get paid faster">Invoiced, received and pending in one view, with 2% TDS worked out.</Feature>
            <Feature icon="i3d-people" title="Full CRM">Leads, calls, follow-ups and site visits for your team.</Feature>
            <Feature icon="i3d-chat" title="Hausi AI">Drafts and call reviews, with {p.credits.trialBroker} free credits.</Feature>
          </div>
        </div>
      </section>
      <section className="sec mist" id="plans">
        <div className="wrap">
          <SecHead eyebrow="Plans" title="Simple prices for brokers" />
          <div className="g3">
            <div className="box rv"><h3>Partner Free</h3><div className="big">₹0</div><p>A login on any Saleshaus builder&apos;s partner portal. Register leads, follow their status and see your commission.</p></div>
            <div className="box hl rv"><h3>Broker firm</h3><div className="big">{inr(p.broker.firmPerUser)}<small> /user/mo</small></div><p>The full broker CRM for your team. Minimum {p.broker.firmMinUsers} users.</p><Link className="btn btn-vio" href="/demo?type=broker_firm" style={{ alignSelf: "flex-start", marginTop: 8 }}>Book a demo</Link></div>
            <div className="box rv"><h3>Individual agent</h3><div className="big">{inr(p.broker.agent)}<small> /month</small></div><p>The same CRM for one person working on their own.</p><Link className="btn btn-light" href="/demo?type=agent" style={{ alignSelf: "flex-start", marginTop: 8 }}>Get started</Link></div>
          </div>
          <p className="fine-l" style={{ marginTop: 16 }}>Billed monthly. Pay yearly and get 2 months free. Hausi AI and email run on prepaid credits.</p>
        </div>
      </section>
      <CtaBand title="Grow your brokerage with Saleshaus." />
    </>
  );
}
