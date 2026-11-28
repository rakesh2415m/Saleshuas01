import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/forms/ContactForm";
import { PageHero } from "@/components/site/ui";
import { getSite } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Talk to Saleshaus sales or support." };

export default async function ContactPage() {
  const s = await getSite();
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to us." sub="Questions about Saleshaus, pricing or partnerships? Write to us and we'll reply within one working day." ctas={false} center />
      <section className="sec">
        <div className="wrap split-form">
          <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="h3">Reach us directly</h2>
            {s.contactEmail && <div className="contact-card"><span className="small muted">Email</span><span className="v">{s.contactEmail}</span></div>}
            {s.salesPhone && <div className="contact-card"><span className="small muted">Sales</span><span className="v">{s.salesPhone}</span></div>}
            {s.whatsapp && <div className="contact-card"><span className="small muted">WhatsApp</span><span className="v">{s.whatsapp}</span></div>}
            <div className="contact-card"><span className="small muted">Office</span><span>{s.address}</span></div>
            <div className="box" style={{ marginTop: 8 }}>
              <h3>Want to see the product?</h3>
              <p>A demo is the fastest way to see Saleshaus with your own project.</p>
              <Link className="btn btn-vio" href="/demo" style={{ alignSelf: "flex-start" }}>Book a free demo</Link>
            </div>
          </aside>
          <div className="form-card"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
