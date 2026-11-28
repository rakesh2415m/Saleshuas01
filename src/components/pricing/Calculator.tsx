"use client";
import Link from "next/link";
import { useState } from "react";
import { inr, quote } from "@/lib/pricing";
import { PriceToggles, usePricing } from "./PricingState";

const LABEL = { close: "Close", both: "Close + Keys", keys: "Keys" } as const;

export default function Calculator() {
  const { p, founding, yearly, quarterly } = usePricing();
  const [plan, setPlan] = useState<"close" | "keys" | "both">("close");
  const [users, setUsers] = useState(15);
  const [cp, setCp] = useState(true);
  const q = quote(p, { plan, users, channelPartners: cp, founding, yearly });
  const m = yearly ? p.yearlyMonthsCharged : quarterly ? 3 * (1 - (p.quarterlyDiscount ?? 5) / 100) : 1;
  const total = yearly ? q.yearly : quarterly ? q.quarterly : q.monthly;
  const min = plan === "keys" ? p.minUsers.keys : p.minUsers.close;
  return (
    <div className="calc rv">
      <div className="in">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eyebrow">Price calculator</span>
          <h2 style={{ fontSize: 34, lineHeight: 1.1, fontWeight: 700, letterSpacing: "-.03em" }}>Work out your monthly bill</h2>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          <legend style={{ fontWeight: 700, marginBottom: 10 }}>Plan</legend>
          <div className="chips">
            {(["close", "both", "keys"] as const).map((k) => (
              <button key={k} type="button" className={`chipbtn${plan === k ? " on" : ""}`} aria-pressed={plan === k} onClick={() => setPlan(k)}>{LABEL[k]}</button>
            ))}
          </div>
        </fieldset>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label htmlFor="calc-users" style={{ fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
            <span>Number of users</span><span className="mono" style={{ color: "var(--vio-d)" }}>{users} users</span>
          </label>
          <input id="calc-users" type="range" min={1} max={150} value={users} onChange={(e) => setUsers(Number(e.target.value))} />
          <div className="ticks"><span>1</span><span>20</span><span>50</span><span>150</span></div>
        </div>
        <label style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer" }}>
          <input type="checkbox" checked={cp} onChange={() => setCp(!cp)} style={{ width: 22, height: 22, accentColor: "var(--vio)", marginTop: 2 }} />
          <span><b>Add Channel partners</b><br /><span className="muted" style={{ fontSize: 15 }}>Partner portal for unlimited partners and projects</span></span>
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontWeight: 700 }}>Price and billing</span>
          <div style={{ display: "flex" }}><PriceToggles light /></div>
        </div>
      </div>
      <div className="out" aria-live="polite">
        <span className="mono" style={{ fontSize: 13, color: "#B7B0FF", textTransform: "uppercase", letterSpacing: ".08em" }}>
          {yearly ? "Your yearly bill" : quarterly ? "Your quarterly bill" : "Your monthly bill"} · {LABEL[plan]}
        </span>
        <div className="total">{inr(total)}<small> {yearly ? "/year" : quarterly ? "/quarter" : "/month"}</small></div>
        <p style={{ color: "#A6A2CF", fontSize: 14, margin: 0 }}>
          {yearly ? `That is ${inr(q.yearly / 12)} a month, with 2 months free.` : quarterly ? `That is ${inr(q.quarterly / 3)} a month, ${p.quarterlyDiscount ?? 5}% off monthly billing.` : "Billed every month. Quarterly saves 5%, yearly gets 2 months free."}
        </p>
        <div style={{ borderTop: "1px solid rgba(255,255,255,.1)", marginTop: 6 }}>
          <div className="line"><span>{q.billedUsers} users × {inr(q.perUser)}{yearly ? ` × ${p.yearlyMonthsCharged} months` : quarterly ? " × 3 months, less 5%" : ""}</span><b>{inr(q.seats * m)}</b></div>
          <div className="line"><span>Channel partners</span><b>{cp ? inr(q.cp * m) : "Not added"}</b></div>
          <div className="line"><span>Onboarding and data import (one time)</span><b>{q.onboarding ? inr(q.onboarding) : "Free"}</b></div>
          <div className="line"><span>Hausi AI and email</span><b>Prepaid credits, as used</b></div>
        </div>
        <Link className="btn btn-vio" href={`/demo?plan=${plan}&users=${users}`} style={{ marginTop: "auto" }}>Get this quote in a demo</Link>
        <p style={{ fontSize: 13, color: "#8F8BB8", margin: 0 }}>
          {q.tierLabel === "Founding price" ? "Founding price for any team size." : `Price for ${q.tierLabel}.`}
          {users < min ? ` Minimum ${min} users billed.` : ""} Hausi credits are bought separately.
        </p>
      </div>
    </div>
  );
}
