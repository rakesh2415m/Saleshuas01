import Link from "next/link";
import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead, Split, img } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Saleshaus Keys: Post-Sales CRM for real estate builders",
  description: "KYC, agreements and e-sign, stage-wise demand letters, collections, customer portal and handover, in one Post-Sales CRM.",
};

export default function KeysPage() {
  return (
    <>
      <PageHero
        crumb={[{ href: "/", label: "Home" }, { href: "/keys", label: "Keys" }]}
        eyebrow="Saleshaus Keys · Post-Sales CRM"
        title="Paperwork, payments and possession, sorted."
        sub="From booking to handover: buyers upload KYC through a secure link, agreements go out for e-sign, demands follow your construction stages and every payment is tracked."
        art="i3d-key"
        artSmall="i3d-shield"
        ctas={
          <div className="ctas rv">
            <Link className="btn btn-vio" href="/demo?plan=keys">Join the Keys waitlist</Link>
            <Link className="btn btn-ghost" href="/pricing">See pricing</Link>
          </div>
        }
      />

      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="After the booking" title="Every step to the keys, in order" />
          <ol className="steps-n">
            <li className="rv"><b>KYC and documents</b><span>A secure link for buyers to upload PAN, Aadhaar and photos. Encrypted, with every view logged.</span></li>
            <li className="rv"><b>Agreement</b><span>Generate the agreement for sale from your template and send it for e-sign.</span></li>
            <li className="rv"><b>Demands and collections</b><span>Raise stage-wise demand letters, record payments, loans and TDS, and remind on time.</span></li>
            <li className="rv"><b>Handover</b><span>Close the snag list, issue the possession letter and book the handover.</span></li>
          </ol>
        </div>
      </section>

      <section className="sec mist" style={{ paddingBlock: 40 }}>
        <div className="wrap">
          <Split
            eyebrow="KYC and documents"
            title="Buyer documents, safe and in one place"
            text="Send a secure link instead of collecting photocopies on WhatsApp. Identity numbers are masked, files are encrypted and stored in India, and you choose who can open them."
            points={[
              { icon: "i3d-shield", text: "Encrypted storage in India, every view and download logged" },
              { icon: "i3d-doc", text: "Checklists per unit: PAN, Aadhaar, photos, loan papers" },
              { icon: "i3d-people", text: "Restrict a unit's documents to named people" },
            ]}
            media={
              <div className="panel p2">
                <img className="float3d" src={img("i3d-shield")} alt="" style={{ left: -6, bottom: 6, animationDelay: "-2s" }} />
                <div className="card"><div className="app-h">KYC link sent <span className="tag g">Secure</span></div><span>To Meera R. · Unit B-1204</span><small>Expires in 7 days · example</small></div>
                <div className="card"><div className="app-h">Uploaded today <span className="tag">3 of 5</span></div><div className="log"><span>PAN card · masked</span><span>Aadhaar · masked</span><span>Passport photo</span></div></div>
                <div className="card"><div className="row-b"><b>Viewed by Anita (CRM)</b><small>10:42 am</small></div><small>Every view is logged</small></div>
              </div>
            }
          />
          <Split
            rev
            eyebrow="Demands and collections"
            title="Demand letters that follow construction"
            text="Set each project's payment plan once. When a stage is complete, demand letters for every unit go out together with the right amounts, and payments are tracked to the rupee."
            points={[
              { icon: "i3d-coin", text: "Stage-wise demands, receipts and reminders" },
              { icon: "i3d-chart", text: "Due, received and overdue by project and unit" },
              { icon: "i3d-doc", text: "Home loan disbursements and TDS tracking" },
            ]}
            media={
              <div className="panel p1">
                <img className="float3d" src={img("i3d-coin")} alt="" style={{ right: -6, top: -6 }} />
                <div className="card"><div className="app-h">Slab 4 · Roof of 8th floor <span className="tag">Example</span></div>
                  <div className="log"><span>48 demand letters generated</span><span>₹3.2 Cr due by 15 Dec</span><span>Reminders set for 7 and 1 days before</span></div>
                </div>
                <div className="card"><div className="row-b"><b>Collected this month</b><span className="tag g">71%</span></div><small>Example figures</small></div>
              </div>
            }
          />
          <Split
            eyebrow="Customer portal"
            title="Fewer calls from buyers"
            text="Buyers see their unit, payment schedule, receipts, documents and construction updates on their own login, and raise service requests there."
            points={[
              { icon: "i3d-house", text: "Payment schedule, receipts and dues" },
              { icon: "i3d-calendar", text: "Construction progress and site updates" },
              { icon: "i3d-chat", text: "Service requests and customer meetings" },
            ]}
            link={{ href: "/customer-portal", label: "About the customer portal" }}
            media={
              <div className="panel p4">
                <img className="float3d" src={img("i3d-house")} alt="" style={{ right: -6, top: -6 }} />
                <div className="card"><div className="app-h">Hi Meera · Unit B-1204</div><div className="log"><span>Next payment: Slab 5 · ₹12,40,000</span><span>Construction: 8th floor roof done</span><span>2 documents waiting for you</span></div><small>Customer portal · example</small></div>
              </div>
            }
          />
        </div>
      </section>

      <section className="icons">
        <div className="wrap">
          <SecHead eyebrow="Also in Keys" title="Built for CRM, accounts and legal teams" />
          <div className="igrid">
            <Feature icon="i3d-doc" title="Agreements and e-sign">Templates per project, sent and tracked.</Feature>
            <Feature icon="i3d-calendar" title="Customer meetings">Book, remind and record every meeting.</Feature>
            <Feature icon="i3d-key" title="Possession and handover">Snag list, possession letter and handover day.</Feature>
            <Feature icon="i3d-chart" title="Owner dashboards">Collections, dues and handovers at a glance.</Feature>
            <Feature icon="i3d-chat" title="Hausi AI">Payment reminders drafted in English and Hindi.</Feature>
            <Feature icon="i3d-shield" title="Audit trail">Every change and document view is recorded.</Feature>
          </div>
        </div>
      </section>

      <CtaBand title="Hand over keys smoother." sub="Keys is launching soon. Book a demo to see it early and join the waitlist." />
    </>
  );
}
