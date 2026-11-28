"use client";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { PLAN_COPY } from "@/lib/plans";
import { usePricing } from "./PricingState";

export default function PlanCards({ compact }: { compact?: boolean }) {
  const { p, founding, yearly, quarterly } = usePricing();
  const qf = 1 - (p.quarterlyDiscount ?? 5) / 100;
  const t1 = p.tiers[0];
  const order = ["close", "both", "keys"] as const;
  const months = p.yearlyMonthsCharged;
  return (
    <div className="plans full">
      {order.map((k) => {
        const c = PLAN_COPY[k];
        const base = founding ? p.founding[k] : t1[k];
        const shown = yearly ? (base * months) / 12 : quarterly ? base * qf : base;
        const min = k === "keys" ? p.minUsers.keys : p.minUsers.close;
        const pct = Math.round((1 - p.founding[k] / t1[k]) * 100);
        const soon = (k === "keys" || k === "both") && !p.keysOnSale;
        const bill =
          (yearly ? `Billed ${inr(base * months)} per user a year.` : quarterly ? `Billed ${inr(base * qf * 3)} per user every 3 months.` : "Billed monthly.") +
          (founding ? ` Founding price, locked for ${p.founding.lockYears} years.` : ` For ${t1.min}–${t1.max} users; less for bigger teams.`);
        return (
          <article key={k} className={`plan rv${k === "both" ? " pop" : ""}`}>
            {k === "both" ? <span className="tag2">Most popular</span> : founding ? <span className="off">{pct}% off</span> : soon ? <span className="tag2 mute">Coming soon</span> : null}
            <img className="pi" src={`/img/${c.icon}.webp`} alt="" />
            <div>
              <h3>{c.name}</h3>
              <p className="d" style={{ margin: "4px 0 0", minHeight: 0 }}>{c.desc}</p>
            </div>
            <div style={{ minHeight: 24 }}>{founding && <span className="was">{inr(t1[k])}</span>}</div>
            <div className="price">{inr(shown)}<small> /user/mo</small></div>
            <span className="bill">{bill} Min {min} users.</span>
            <Link className={`btn ${k === "both" ? "btn-vio" : "btn-line"}`} href={`/demo?plan=${k}`}>{soon ? "Join the waitlist" : c.cta}</Link>
            {!compact && <p className="who">{c.who}</p>}
            <ul className="chk">{(compact ? c.points.slice(0, 5) : c.points).map((x) => <li key={x}>{x}</li>)}</ul>
            {!compact && <p className="min">{soon ? "Available when Keys launches · " : ""}Minimum {min} users</p>}
          </article>
        );
      })}
    </div>
  );
}
