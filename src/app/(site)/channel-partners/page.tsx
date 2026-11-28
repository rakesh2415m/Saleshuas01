import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead, Split, img } from "@/components/site/ui";
import { getPricing } from "@/lib/content";
import { inr } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Channel partner portal for builders",
  description: "Give your channel partners a free portal: lead registration with duplicate rules, protection days, commissions and partner invoices.",
};

export default async function CpPage() {
  const p = await getPricing();
  return (
    <>
      <PageHero
        crumb={[{ href: "/", label: "Home" }, { href: "/channel-partners", label: "Channel partners" }]}
        eyebrow="Channel partners add-on"
        title="Your partner network, without the WhatsApp chaos."
        sub={`A free portal for every channel partner, with clear duplicate rules, protection days and commissions. One flat price: ${inr(p.channelPartners)} a month${p.founding.enabled ? `, or ${inr(p.founding.channelPartners)} for founding builders` : ""}.`}
        art="i3d-people"
        artSmall="i3d-percent"
      />
      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="How it works" title="From registration to commission" />
          <ol className="steps-n">
            <li className="rv"><b>Partner signs up</b><span>Partners join your portal for free. You approve them once.</span></li>
            <li className="rv"><b>Registers a lead</b><span>The duplicate check runs at once against your leads and other partners.</span></li>
            <li className="rv"><b>Follows progress</b><span>Partners see site visits, bookings and agreements for their leads.</span></li>
            <li className="rv"><b>Gets paid</b><span>Commission is worked out by your rules and invoices are raised at each milestone.</span></li>
          </ol>
        </div>
      </section>
      <section className="sec mist" style={{ paddingBlock: 40 }}>
        <div className="wrap">
          <Split
            eyebrow="Fair rules"
            title="No more fights over who brought the buyer"
            text="Set duplicate rules and protection days per project. When two people claim the same buyer, the portal shows who registered first and whether the protection is still valid."
            points={[{ icon: "i3d-shield", text: "Duplicate check on registration" }, { icon: "i3d-calendar", text: "Protection days per project" }, { icon: "i3d-people", text: "Approvals for leads that need a decision" }]}
            media={
              <div className="panel p1">
                <div className="card"><div className="row-b"><b>Arjun K.</b><span className="tag o">Partner lead</span></div><span>Registered by Sharma Realty · 3 Nov</span><small>Protected until 3 Dec · example</small></div>
                <div className="card"><div className="row-b"><b>Duplicate found</b><span className="tag p">Needs review</span></div><small>Same phone number registered by another partner 2 days later</small></div>
              </div>
            }
          />
          <Split
            rev
            eyebrow="Commissions"
            title="Commission rules everyone can read"
            text="Percent of agreement value, slabs by volume, or paid in parts at booking, agreement and registration. Partners raise invoices against real milestones, and you approve them in one place."
            points={[{ icon: "i3d-percent", text: "Rules per project and per partner" }, { icon: "i3d-doc", text: "Partner invoices with or without GST" }, { icon: "i3d-coin", text: "Paid, pending and TDS in one view" }]}
            media={
              <div className="panel p2">
                <img className="float3d" src={img("i3d-percent")} alt="" style={{ right: -6, top: -6 }} />
                <div className="card"><div className="app-h">Commission · Unit B-1204 <span className="tag">Example</span></div><div className="log"><span>2% of ₹1,08,50,000 = ₹2,17,000</span><span>50% at booking · paid</span><span>50% at registration · pending</span></div></div>
              </div>
            }
          />
        </div>
      </section>
      <section className="icons">
        <div className="wrap">
          <SecHead eyebrow="Included" title="Everything in the Channel partners add-on" />
          <div className="igrid">
            <Feature icon="i3d-house" title="Your projects and inventory">Partners see what is available and the current price list.</Feature>
            <Feature icon="i3d-people" title="Unlimited partners">Partner logins are always free.</Feature>
            <Feature icon="i3d-chart" title="Partner reports">Leads, visits and bookings by partner.</Feature>
          </div>
        </div>
      </section>
      <CtaBand title="Bring your partners on board." />
    </>
  );
}
