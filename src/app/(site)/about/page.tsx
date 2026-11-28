import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead } from "@/components/site/ui";

export const metadata: Metadata = { title: "About", description: "Saleshaus builds the Sales and Post-Sales CRM for Indian real estate builders, from Bengaluru." };

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Saleshaus"
        title="We build the CRM Indian builders deserve."
        sub="Saleshaus is a Bengaluru company building one place for everything between a buyer's first enquiry and the day they get their keys."
        art="hausi-wave"
        ctas={false}
      />
      <section className="sec">
        <div className="wrap g2" style={{ alignItems: "start", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="eyebrow rv">Why we started</span>
            <h2 className="h2 rv">Most builders run sales on spreadsheets and WhatsApp.</h2>
          </div>
          <div className="prose rv" style={{ fontSize: 18 }}>
            <p>Leads arrive from five places and nobody owns them. Site visits are booked on the phone and forgotten. After the booking, KYC papers, demand letters and payments move between Excel sheets, email and courier, and buyers call the office to ask what is due.</p>
            <p>Global CRMs weren&apos;t made for this. They don&apos;t know what a slab, a cost sheet, a token amount or a possession letter is. So we built Saleshaus around how Indian builders actually sell and hand over homes, with an AI assistant that speaks the buyer&apos;s language.</p>
          </div>
        </div>
      </section>
      <section className="icons">
        <div className="wrap">
          <SecHead eyebrow="What we believe" title="How we build Saleshaus" />
          <div className="igrid">
            <Feature icon="i3d-house" title="Made for builders">Towers, units, slabs and handovers are part of the product, not custom fields.</Feature>
            <Feature icon="i3d-shield" title="Buyers' data is sacred">Stored in India, encrypted, and never shown to Hausi.</Feature>
            <Feature icon="i3d-coin" title="Honest pricing">Prices on the website, and AI paid only when you use it.</Feature>
          </div>
        </div>
      </section>
      <CtaBand title="Let's sell your next project together." />
    </>
  );
}
