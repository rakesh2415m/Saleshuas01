"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

const I = (n: string) => `/img/${n}.webp`;
const STEPS: { label: string; a: ReactNode; b: ReactNode }[] = [
  {
    label: "Capture the lead",
    a: (<><div className="app-h">New lead <span className="tag">99acres</span></div><div className="card"><b>Kavya N.</b><span>3 BHK · Budget ₹1.1 Cr · Whitefield</span><small>Assigned to Rahul · just now</small></div><div className="log"><span>Duplicate check: no match</span><span>Auto-assigned by round robin</span><span>Welcome message sent</span></div></>),
    b: (<><div className="app-h">Follow-up plan</div><div className="card"><b>Call within 5 minutes</b><small>Leads called in 5 minutes convert better</small></div><div className="card"><b>Send brochure</b><small>Tower B · 3 BHK floor plans</small></div></>),
  },
  {
    label: "Hausi scores the call",
    a: (<><div className="app-h">Call with Kavya · 6m 12s <span className="tag">Hausi</span></div><div className="msg h"><img src={I("i3d-house")} alt="" /><span>She wants a 3 BHK above the 10th floor, east facing. Worried about the loan process.</span></div><div className="log"><span>Budget confirmed: ₹1.1 Cr</span><span>Objection: home loan</span></div></>),
    b: (<><div className="app-h">Call score</div><div className="score"><div className="ring" style={{ ["--p" as string]: 86 }}><b>86</b></div><div><b>Hot lead</b><br /><small style={{ color: "var(--ink-3)" }}>Ready for a site visit</small></div></div><div className="card"><b>Next step</b><span>Offer a site visit this Saturday and share our bank partners.</span></div></>),
  },
  {
    label: "Book the site visit",
    a: (<><div className="app-h">Site visit <span className="tag o">Saturday</span></div><div className="card"><b>Sat, 11:00 am · Tower B</b><span>Kavya N. + family (4)</span><small>Pickup from Marathahalli</small></div><div className="log"><span>Reminder set for Friday 6 pm</span><span>Sales manager notified</span></div></>),
    b: (<><div className="app-h">Message to buyer <span className="tag">Drafted by Hausi</span></div><div className="msg">Namaste Kavya ji! Aapki site visit Saturday 11 baje confirm hai. Tower B ka location pin bhej rahe hain.</div><div className="card"><small>Sent · Read 2 min ago</small></div></>),
  },
  {
    label: "Close the booking",
    a: (<><div className="app-h">Booking <span className="tag g">Token received</span></div><div className="card"><b>Unit B-1204 · 3 BHK</b><span>₹1,08,50,000 · East facing · 12th floor</span><small>Cost sheet v2 approved</small></div><div className="log"><span>Unit blocked in inventory</span><span>Partner commission recorded</span></div></>),
    b: (<><div className="app-h">Moved to Keys <span className="tag">Post-Sales</span></div><div className="card"><b>KYC link sent</b><small>Secure upload · expires in 7 days</small></div><div className="card"><b>Agreement for sale</b><small>Ready for e-sign</small></div></>),
  },
  {
    label: "Hand over the keys",
    a: (<><div className="app-h">Handover <span className="tag g">Ready</span></div><div className="card"><b>All demands paid</b><small>Slabs 1 to 8 cleared</small></div><div className="log"><span>Snag list closed</span><span>Possession letter generated</span><span>Handover booked for Sunday</span></div></>),
    b: (<><div className="app-h">Keys handed over</div><div className="card" style={{ alignItems: "center", textAlign: "center" }}><img src={I("i3d-key")} alt="" style={{ width: 120 }} /><b>Welcome home, Kavya!</b><small>One buyer record, enquiry to keys</small></div></>),
  },
];
const DUR = 5200;

export default function Walkthrough() {
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(0);
  const [out, setOut] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const stepsRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true); }, []);
  useEffect(() => {
    setOut(true);
    const t = setTimeout(() => { setShown(cur); setOut(false); }, 250);
    const on = stepsRef.current?.querySelector<HTMLButtonElement>(`[data-s="${cur}"]`);
    if (on && stepsRef.current && matchMedia("(max-width:760px)").matches)
      stepsRef.current.scrollTo({ left: on.offsetLeft - stepsRef.current.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
    return () => clearTimeout(t);
  }, [cur]);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setCur((c) => (c + 1) % STEPS.length), DUR);
    return () => clearTimeout(t);
  }, [cur, paused, tick]);

  return (
    <section className="walk" aria-label="Product walkthrough">
      <span className="pixels-corner" style={{ left: "var(--gutter-l)" }} />
      <span className="pixels-corner" style={{ right: "calc(var(--gutter-r) + 10px)" }} />
      <div className="wrap">
        <div className="app" aria-live="polite">
          <aside className="app-side" aria-hidden="true">
            {["Leads", "Site visits", "Inventory", "Bookings", "KYC & documents", "Demands", "Handover"].map((x, i) => (
              <span key={x} className={`it${i === 0 ? " on" : ""}`}><i />{x}</span>
            ))}
            <span className="proj">Projects · example</span>
            <span className="it"><i />Sample Heights</span>
            <span className="it"><i />Sample Greens</span>
          </aside>
          <div className={`app-col stage${out ? " out" : ""}`}>{STEPS[shown].a}</div>
          <div className={`app-col stage${out ? " out" : ""}`}>{STEPS[shown].b}</div>
        </div>
        <div className={`steps${paused ? " paused" : ""}`} ref={stepsRef} role="group" aria-label="Walkthrough steps">
          {STEPS.map((s, i) => (
            <button
              key={`${s.label}-${i === cur ? tick : 0}`}
              type="button"
              data-s={i}
              className={i === cur ? "on" : undefined}
              aria-pressed={i === cur}
              style={{ ["--dur" as string]: `${DUR}ms` }}
              onClick={() => { setCur(i); setTick((t) => t + 1); }}
            >
              {s.label}
            </button>
          ))}
          <button type="button" className="pause" aria-label={paused ? "Play walkthrough" : "Pause walkthrough"} onClick={() => setPaused(!paused)}>
            {paused ? "▶" : "❚❚"}
          </button>
        </div>
      </div>
    </section>
  );
}
