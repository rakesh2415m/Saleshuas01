"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Pricing } from "@/lib/pricing";

export type Cycle = "m" | "q" | "y";
type Ctx = { p: Pricing; founding: boolean; yearly: boolean; quarterly: boolean; cycle: Cycle; setFounding: (v: boolean) => void; setCycle: (v: Cycle) => void };
const C = createContext<Ctx | null>(null);

export function PricingProvider({ pricing, children }: { pricing: Pricing; children: ReactNode }) {
  const [founding, setFounding] = useState(pricing.founding.enabled);
  const [cycle, setCycle] = useState<Cycle>("m");
  return <C.Provider value={{ p: pricing, founding: founding && pricing.founding.enabled, yearly: cycle === "y", quarterly: cycle === "q", cycle, setFounding, setCycle }}>{children}</C.Provider>;
}

export function usePricing() {
  const c = useContext(C);
  if (!c) throw new Error("usePricing outside PricingProvider");
  return c;
}

export function PriceToggles({ light, billing = true }: { light?: boolean; billing?: boolean }) {
  const { p, founding, cycle, setFounding, setCycle } = usePricing();
  const pct = Math.round((1 - p.founding.close / p.tiers[0].close) * 100);
  return (
    <div className="toggles">
      {p.founding.enabled && (
        <div className={`seg${light ? " lt" : ""}`} role="group" aria-label="Price type">
          <button type="button" className={founding ? "on" : undefined} aria-pressed={founding} onClick={() => setFounding(true)}>Founding <small>−{pct}%</small></button>
          <button type="button" className={!founding ? "on" : undefined} aria-pressed={!founding} onClick={() => setFounding(false)}>Standard</button>
        </div>
      )}
      {billing && (
        <div className={`seg${light ? " lt" : ""}`} role="group" aria-label="Billing">
          <button type="button" className={cycle === "m" ? "on" : undefined} aria-pressed={cycle === "m"} onClick={() => setCycle("m")}>Monthly</button>
          <button type="button" className={cycle === "q" ? "on" : undefined} aria-pressed={cycle === "q"} onClick={() => setCycle("q")}>Quarterly <small className="g">{p.quarterlyDiscount ?? 5}% off</small></button>
          <button type="button" className={cycle === "y" ? "on" : undefined} aria-pressed={cycle === "y"} onClick={() => setCycle("y")}>Yearly <small className="g">2 months free</small></button>
        </div>
      )}
    </div>
  );
}
