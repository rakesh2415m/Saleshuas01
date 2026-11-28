import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead } from "@/components/site/ui";

export const metadata: Metadata = { title: "Security", description: "How Saleshaus protects builders' and buyers' data: stored in India, encrypted, with access controls and audit logs." };

export default function SecurityPage() {
  return (
    <>
      <PageHero eyebrow="Security" title="Your buyers' data, kept safe in India." sub="Builders trust us with buyers' identity documents, agreements and payments. Here is how we protect them." art="i3d-shield" ctas={false} />
      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="How we protect data" title="Security built into every layer" />
          <div className="igrid">
            <Feature icon="i3d-pin" title="Stored in India">Data and backups stay on AWS in India (Mumbai region).</Feature>
            <Feature icon="i3d-shield" title="Encrypted">Encrypted in transit and at rest, including every KYC file.</Feature>
            <Feature icon="i3d-people" title="Access by role">Each person sees only what their role allows. Restrict a unit&apos;s documents to named people.</Feature>
            <Feature icon="i3d-doc" title="Every view logged">Every document view, download and change is recorded in the activity log.</Feature>
            <Feature icon="i3d-chat" title="AI with limits">Identity numbers are masked before anything reaches Hausi, and KYC files are never shared with it.</Feature>
            <Feature icon="i3d-calendar" title="Backups">Encrypted backups, so your data can be restored if anything goes wrong.</Feature>
          </div>
        </div>
      </section>
      <section className="sec mist">
        <div className="wrap g2" style={{ alignItems: "start", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="eyebrow rv">Your data, your rules</span>
            <h2 className="h2 rv">You own your data.</h2>
          </div>
          <ul className="chk rv" style={{ fontSize: 17 }}>
            <li>Export all your leads, units, bookings and documents at any time.</li>
            <li>We never sell your data or show it to other builders.</li>
            <li>Found a security issue? Write to us and we&apos;ll look into it straight away.</li>
          </ul>
        </div>
      </section>
      <CtaBand title="Questions about security?" sub="Ask us anything in a demo, or write to us." />
    </>
  );
}
