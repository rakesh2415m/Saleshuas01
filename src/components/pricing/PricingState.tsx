"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Pricing } from "@/lib/pricing";

type Ctx = { p: Pricing; founding: boolean; yearly: boolean; setFounding: (v: boolean) => void; setYearly: (v: boolean) => void };
const C = createContext<Ctx | null>(null);

export function PricingProvider({ pricing, children }: { pricing: Pricing; children: ReactNode }) {
  const [founding, setFounding] = useState(pricing.founding.enabled);
  const [yearly, setYearly] = useState(false);
  return <C.Provider value={{ p: pricing, founding: founding && pricing.founding.enabled, yearly, setFounding, setYearly }}>{children}</C.Provider>;
}

export function usePricing() {
  const c = useContext(C);
  if (!c) throw new Error("usePricing outside PricingProvider");
  return c;
}

export function PriceToggles({ light, billing = true }: { light?: boolean; billing?: boolean }) {
  const { p, founding, yearly, setFounding, setYearly } = usePricing();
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
          <button type="button" className={!yearly ? "on" : undefined} aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
          <button type="button" className={yearly ? "on" : undefined} aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly <small className="g">2 months free</small></button>
        </div>
      )}
    </div>
  );
}
