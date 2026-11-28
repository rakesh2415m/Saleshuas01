import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Customer portal for home buyers",
  description: "Give buyers their own login for payment schedules, receipts, documents, construction updates and service requests.",
};

export default function PortalPage() {
  return (
    <>
      <PageHero
        crumb={[{ href: "/", label: "Home" }, { href: "/customer-portal", label: "Customer portal" }]}
        eyebrow="Customer portal · included in Keys"
        title="Give buyers answers before they call."
        sub="Each buyer gets a secure login to see their unit, what they have paid and what is due, their documents and how construction is going, and to raise service requests."
        art="i3d-house"
        artSmall="i3d-key"
      />
      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="What buyers see" title="Everything about their home, in one place" />
          <div className="igrid">
            <Feature icon="i3d-coin" title="Payments">Payment schedule, receipts, dues and how to pay.</Feature>
            <Feature icon="i3d-doc" title="Documents">Allotment letter, agreement, demand letters and receipts to download.</Feature>
            <Feature icon="i3d-calendar" title="Construction updates">Progress by stage, with photos you share.</Feature>
            <Feature icon="i3d-chat" title="Service requests">Raise a request and follow it to the end.</Feature>
            <Feature icon="i3d-shield" title="Secure KYC upload">Upload documents through an encrypted link.</Feature>
            <Feature icon="i3d-key" title="Handover">Snag list, possession date and handover day.</Feature>
          </div>
        </div>
      </section>
      <section className="sec mist">
        <div className="wrap g2" style={{ alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="eyebrow rv">Your brand</span>
            <h2 className="h2 rv">It looks like your company, not ours.</h2>
            <p className="lead rv" style={{ margin: 0 }}>Your logo and colours on the portal and on every email buyers get. Buyers sign in with their phone number and a one-time code.</p>
          </div>
          <div className="panel p4 rv">
            <div className="card"><div className="app-h">Hi Meera · Unit B-1204</div><div className="log"><span>Next payment: Slab 5 · ₹12,40,000 · due 15 Dec</span><span>Construction: 8th floor roof done</span><span>2 documents waiting for you</span></div><small>Customer portal · example</small></div>
          </div>
        </div>
      </section>
      <CtaBand title="Fewer calls. Happier buyers." sub="The customer portal comes with Saleshaus Keys." />
    </>
  );
}
