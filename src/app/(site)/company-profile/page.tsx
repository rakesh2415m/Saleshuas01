import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SecHead, img } from "@/components/site/ui";

export const metadata: Metadata = { title: "Company profile", description: "Saleshaus at a glance: who we are, what we build, who it is for and how to reach us." };

export default function ProfilePage() {
  return (
    <>
      <PageHero eyebrow="Company profile" title="Saleshaus at a glance." sub="Everything partners, investors, journalists and future team members ask about us, on one page." art="hausi-wave" ctas={<div className="ctas rv"><Link className="btn btn-vio" href="/contact">Contact us</Link><Link className="btn btn-ghost" href="/about">Our story</Link></div>} />
      <section className="sec">
        <div className="wrap">
          <div className="tscroll rv" style={{ maxWidth: 920 }}>
            <table className="tbl">
              <tbody>
                <tr><th style={{ width: 220 }}>Company</th><td>Saleshaus Private Limited</td></tr>
                <tr><th>Headquarters</th><td>Bengaluru, Karnataka, India</td></tr>
                <tr><th>What we do</th><td>Sales and Post-Sales CRM software for Indian real estate builders, with an AI assistant, Hausi, built in</td></tr>
                <tr><th>Founder and CEO</th><td>Rakesh</td></tr>
                <tr><th>Customers</th><td>Real estate builders and developers, broker firms and individual agents</td></tr>
                <tr><th>Data</th><td>Stored in India, on AWS in Mumbai</td></tr>
                <tr><th>Founded</th><td>[YEAR]</td></tr>
                <tr><th>CIN</th><td>[CIN NUMBER]</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="sec mist">
        <div className="wrap">
          <SecHead eyebrow="What we build" title="Four products, one buyer record" />
          <div className="g4">
            <Link href="/close" className="box rv"><img src={img("i3d-phone")} alt="" /><h3>Saleshaus Close</h3><p>Sales CRM: leads, calls, site visits, inventory and bookings.</p></Link>
            <Link href="/keys" className="box rv"><img src={img("i3d-key")} alt="" /><h3>Saleshaus Keys</h3><p>Post-Sales CRM: KYC, agreements, demands, collections and handover.</p></Link>
            <Link href="/hausi-ai" className="box rv"><img src={img("i3d-chat")} alt="" /><h3>Hausi AI</h3><p>Drafts, call reviews and reports, in English, Hindi and Hinglish.</p></Link>
            <Link href="/brokers" className="box rv"><img src={img("i3d-percent")} alt="" /><h3>Saleshaus Partner</h3><p>The CRM for broker firms and agents, with commissions and bills.</p></Link>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap g2" style={{ alignItems: "start", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="eyebrow rv">Mission</span>
            <h2 className="h2 rv">Help every Indian builder sell faster and hand over smoother.</h2>
          </div>
          <ul className="chk rv" style={{ fontSize: 17 }}>
            <li>Made for how Indian builders sell: towers, units, slabs, cost sheets, channel partners and possession.</li>
            <li>One record for each buyer, from the first enquiry to the keys.</li>
            <li>Honest, published prices, with AI paid only when it is used.</li>
            <li>Buyers&apos; data kept in India and protected at every step.</li>
          </ul>
        </div>
      </section>
      <section className="sec mist tight">
        <div className="wrap g3">
          <div className="box rv"><h3>Press and partnerships</h3><p>For interviews, partnerships and integrations, write to us through the contact page.</p><Link className="explore" href="/contact" style={{ fontSize: 17 }}>Contact us <span>→</span></Link></div>
          <div className="box rv"><h3>Brand assets</h3><p>Our name is written Saleshaus, one word. The wordmark is all lowercase. Ask us for logo files.</p></div>
          <div className="box rv"><h3>Careers</h3><p>We are building a small team in Bengaluru.</p><Link className="explore" href="/careers" style={{ fontSize: 17 }}>See open roles <span>→</span></Link></div>
        </div>
      </section>
    </>
  );
}
