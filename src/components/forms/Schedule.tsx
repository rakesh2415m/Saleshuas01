"use client";
import { useMemo, useState } from "react";

const DAYS_AHEAD = 30;
const CLOSED = [0]; // Sundays
const SLOTS: Record<string, string[]> = {
  Morning: ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30"],
  Afternoon: ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30"],
  Evening: ["16:00", "16:30", "17:00", "17:30", "18:00", "18:30"],
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const label12 = (t: string) => { const h = +t.slice(0, 2); return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? "am" : "pm"}`; };
const long = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
const short = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

/** Calendar and time slots for the demo form (same look as the GitHub site). Sends preferredDate and preferredSlot. */
export default function Schedule() {
  const { today, first, last, startView } = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const first = new Date(today); first.setDate(first.getDate() + 1);
    const last = new Date(today); last.setDate(last.getDate() + DAYS_AHEAD);
    let startView = new Date(first.getFullYear(), first.getMonth(), 1);
    // near the end of a month, open on the next one so there are days to choose from
    let n = 0; const d = new Date(first);
    while (d.getMonth() === first.getMonth()) { if (!CLOSED.includes(d.getDay())) n++; d.setDate(d.getDate() + 1); }
    if (n < 6) startView = new Date(first.getFullYear(), first.getMonth() + 1, 1);
    return { today, first, last, startView };
  }, []);
  const [view, setView] = useState(startView);
  const [picked, setPicked] = useState<Date | null>(null);
  const [time, setTime] = useState("");

  const lead = (view.getDay() + 6) % 7;
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const prevOff = view <= new Date(first.getFullYear(), first.getMonth(), 1);
  const nextOff = new Date(view.getFullYear(), view.getMonth() + 1, 1) > last;

  return (
    <div className="field full sched">
      <span className="sched-l">Pick a time for your demo <span className="opt">(optional, India time)</span></span>
      <input type="hidden" name="preferredDate" value={picked ? iso(picked) : ""} />
      <input type="hidden" name="preferredSlot" value={time ? label12(time) + " IST" : ""} />
      <div className="sched-box">
        <div className="cal" aria-label="Choose a day">
          <div className="cal-h">
            <button type="button" className="cal-nav" aria-label="Previous month" disabled={prevOff} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}>‹</button>
            <b className="cal-m">{MONTHS[view.getMonth()]} {view.getFullYear()}</b>
            <button type="button" className="cal-nav" aria-label="Next month" disabled={nextOff} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}>›</button>
          </div>
          <div className="cal-w"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>
          <div className="cal-g" role="grid">
            {Array.from({ length: lead }, (_, i) => <span key={"l" + i} />)}
            {Array.from({ length: days }, (_, i) => {
              const dt = new Date(view.getFullYear(), view.getMonth(), i + 1);
              const off = dt < first || dt > last || CLOSED.includes(dt.getDay());
              const on = !!picked && +dt === +picked;
              return (
                <button key={i} type="button" disabled={off} aria-pressed={on || undefined}
                  className={[+dt === +today ? "today" : "", on ? "on" : ""].filter(Boolean).join(" ") || undefined}
                  aria-label={long(dt) + (off ? ", not available" : "")}
                  onClick={() => { setPicked(dt); setTime(""); }}>{i + 1}</button>
              );
            })}
          </div>
        </div>
        <div className="slots">
          <div className="slots-h">{picked ? long(picked) : "Choose a day first"}</div>
          <div className="slots-b">
            {picked && Object.entries(SLOTS).map(([part, ts]) => (
              <div className="slot-g" key={part}>
                <span className="slot-p">{part}</span>
                <div className="slot-r">
                  {ts.map((t) => (
                    <button key={t} type="button" className={t === time ? "on" : undefined} aria-pressed={t === time || undefined} onClick={() => setTime(t)}>{label12(t)}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={`sched-sum${picked && time ? " ok" : ""}`} aria-live="polite">
        {picked && time ? <><b>{short(picked)} at {label12(time)}</b> India time · 30 minutes</> : picked ? `Now pick a time on ${short(picked)}.` : "No time chosen. We'll call to fix one."}
      </div>
    </div>
  );
}
