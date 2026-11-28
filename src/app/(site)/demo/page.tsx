import type { Metadata } from "next";
import { Suspense } from "react";
import DemoForm from "@/components/forms/DemoForm";
import { img } from "@/components/site/ui";

export const metadata: Metadata = { title: "Book a free demo", description: "See Saleshaus with your own project in a free 30-minute demo." };

export default function DemoPage() {
  return (
    <>
      <section className="phero center">
        <div className="wrap" style={{ paddingBottom: 140 }}>
          <div className="txt">
            <span className="eyebrow" style={{ color: "#B7B0FF" }}>Free 30-minute demo</span>
            <h1>See Saleshaus with your own project.</h1>
            <p className="sub">Tell us a little about your team. We&apos;ll call within one working day and show you Close, Keys and Hausi with your towers and units.</p>
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap split-form" style={{ marginTop: -110 }}>
          <aside className="side-list" style={{ paddingTop: 140 }}>
            <div><img src={img("i3d-calendar")} alt="" /><span><b>30 minutes, at your time</b>On Google Meet or Zoom, or at your office in Bengaluru.</span></div>
            <div><img src={img("i3d-house")} alt="" /><span><b>Your own project</b>Send a brochure or price list and we&apos;ll load it before the call.</span></div>
            <div><img src={img("i3d-coin")} alt="" /><span><b>Your exact price</b>We work out the price for your team size and add-ons.</span></div>
            <div><img src={img("i3d-shield")} alt="" /><span><b>No obligation</b>No card, no commitment. Your details stay with us.</span></div>
          </aside>
          <div className="form-card"><Suspense><DemoForm /></Suspense></div>
        </div>
      </section>
    </>
  );
}
