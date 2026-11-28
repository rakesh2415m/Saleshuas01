import type { Metadata } from "next";
import { CtaBand, Feature, PageHero, SecHead, Split, img } from "@/components/site/ui";
import { getPricing } from "@/lib/content";
import { inr } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Saleshaus Close: Sales CRM for real estate builders",
  description: "Capture every lead from portals, ads and partners, call within minutes, book site visits and close bookings with live inventory and cost sheets.",
};

export default async function ClosePage() {
  const p = await getPricing();
  const from = p.founding.enabled ? p.founding.close : p.tiers[0].close;
  return (
    <>
      <PageHero
        crumb={[{ href: "/", label: "Home" }, { href: "/close", label: "Close" }]}
        eyebrow="Saleshaus Close · Sales CRM"
        title="Never lose a lead again."
        sub={`Every enquiry from portals, ads, your website and channel partners lands in one list, gets an owner in seconds and a follow-up until it books. From ${inr(from)} per user a month.`}
        art="i3d-phone"
        artSmall="i3d-calendar"
      />

      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="The sales journey" title="From enquiry to booking, in one place" />
          <ol className="steps-n">
            <li className="rv"><b>Capture</b><span>Leads from 99acres, MagicBricks, Housing.com, Facebook, Google, your website, walk-ins and partners arrive in one list.</span></li>
            <li className="rv"><b>Assign and call</b><span>Round robin, by project or by language. The executive gets a reminder to call within 5 minutes.</span></li>
            <li className="rv"><b>Visit</b><span>Book site visits or virtual visits, send the location pin and remind the buyer and the team.</span></li>
            <li className="rv"><b>Book</b><span>Pick a unit from live inventory, share the cost sheet, take the token and block the unit.</span></li>
          </ol>
        </div>
      </section>

      <section className="sec mist" style={{ paddingBlock: 40 }}>
        <div className="wrap">
          <Split
            eyebrow="Lead capture"
            title="Every source in one list"
            text="Connect your portals, ad accounts and website once. New enquiries arrive with their source and campaign, and the duplicate check runs before anyone calls."
            points={[
              { icon: "i3d-people", text: "Portals, Facebook and Instagram lead ads, Google Ads and website forms" },
              { icon: "i3d-shield", text: "Duplicate check on phone number, with clear rules for partner leads" },
              { icon: "i3d-doc", text: "Landing pages and lead forms built in Saleshaus" },
            ]}
            media={
              <div className="panel p1">
                <img className="float3d" src={img("i3d-people")} alt="" style={{ right: -6, top: -6 }} />
                <div className="card"><div className="row-b"><b>Rohan M.</b><span className="tag">99acres</span></div><span>3 BHK · ₹1.2 Cr · Whitefield</span><small>Assigned to Rahul · 2 min ago · example</small></div>
                <div className="card"><div className="row-b"><b>Priya S.</b><span className="tag p">Instagram</span></div><span>2 BHK · ₹85 L · Sarjapur</span><small>Duplicate check: no match</small></div>
                <div className="card"><div className="row-b"><b>Arjun K.</b><span className="tag o">Partner</span></div><span>Registered by a channel partner</span><small>Protected for 30 days</small></div>
              </div>
            }
          />
          <Split
            rev
            eyebrow="Follow-ups and calls"
            title="Call faster, follow up every time"
            text="Every lead has an owner and a next step. Calls are tracked and recorded, and Hausi can score them and suggest what to say next."
            points={[
              { icon: "i3d-calendar", text: "Follow-up reminders until a lead is booked or closed" },
              { icon: "i3d-chat", text: "Call tracking, recordings and Hausi call reviews" },
              { icon: "i3d-lang", text: "WhatsApp, SMS and email templates in English and Hindi" },
            ]}
            media={
              <div className="panel p2">
                <img className="float3d" src={img("i3d-calendar")} alt="" style={{ left: -6, bottom: 6, animationDelay: "-2s" }} />
                <div className="card"><div className="app-h">Today&apos;s follow-ups <span className="tag">12</span></div><div className="log"><span>10:30 · Call Kavya N. about Tower B</span><span>12:00 · Send cost sheet to Arjun K.</span><span>4:00 · Remind Meera R. of Saturday visit</span></div></div>
                <div className="card"><div className="score"><div className="ring" style={{ ["--p" as string]: 82 }}><b>82</b></div><div><b>Call score</b><br /><small>Asked about parking twice · example</small></div></div></div>
              </div>
            }
          />
          <Split
            eyebrow="Inventory and bookings"
            title="Live inventory your whole team trusts"
            text="See every tower, floor and unit with its status and price. Share cost sheets, block units and record bookings without calling the office."
            points={[
              { icon: "i3d-house", text: "Tower and floor view with available, blocked and booked units" },
              { icon: "i3d-coin", text: "Cost sheets with price lists, offers and payment plans" },
              { icon: "i3d-key", text: "Property Finder matches units to a buyer's budget and needs" },
            ]}
            media={
              <div className="panel p4">
                <img className="float3d" src={img("i3d-coin")} alt="" style={{ right: -6, top: -6 }} />
                <div className="card"><div className="app-h">Tower B · Floor 12 <span className="tag g">4 available</span></div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 6 }}>
                    {["1201", "1202", "1203", "1204", "1205", "1206", "1207", "1208"].map((u, i) => (
                      <span key={u} className={`tag${i % 3 === 0 ? " g" : i % 3 === 1 ? " o" : ""}`} style={{ justifyContent: "center" }}>{u}</span>
                    ))}
                  </div>
                  <small>Green: available · Amber: blocked · Violet: booked · example</small>
                </div>
              </div>
            }
          />
        </div>
      </section>

      <section className="icons">
        <div className="wrap">
          <SecHead eyebrow="Also in Close" title="Everything a sales team needs" />
          <div className="igrid">
            <Feature icon="i3d-pin" title="Virtual site visits">Show the project on a video call and record it like any visit.</Feature>
            <Feature icon="i3d-chart" title="Owner dashboards">Bookings by source, team, project and week.</Feature>
            <Feature icon="i3d-doc" title="Automation flows">If this, then that: assign, remind, message, escalate.</Feature>
            <Feature icon="i3d-people" title="Channel partners">Add the partner portal for your partner network.</Feature>
            <Feature icon="i3d-chat" title="Hausi AI">Drafts, call reviews and reports from a plain question.</Feature>
            <Feature icon="i3d-shield" title="Roles and permissions">Each person sees what their job needs.</Feature>
          </div>
        </div>
      </section>

      <CtaBand title="See Close with your own project." />
    </>
  );
}
