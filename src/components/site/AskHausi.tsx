"use client";
import { useEffect, useState } from "react";

const QS = [
  "Which plan fits my sales team?",
  "Can I buy only the Post-Sales CRM?",
  "Where is our data stored?",
  "Does Hausi read customer KYC?",
  "How do Hausi credits work?",
  "Is there a CRM for brokers?",
  "Can I see it with my own project?",
];

type Agent = { open: (q?: string) => void; ask: (q: string) => void };
const agent = () => (window as unknown as { HausiAgent?: Agent }).HausiAgent;

/** Home page "Ask Hausi" bar: rotates common questions and opens the Hausi agent (/assets/agent.js) with the one shown. */
export default function AskHausi() {
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  const [qi, setQi] = useState(0);
  const [swap, setSwap] = useState(false);

  useEffect(() => {
    const on = () => setShow(scrollY > 500);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setSwap(true);
      setTimeout(() => { setQi((i) => (i + 1) % QS.length); setSwap(false); }, 300);
    }, 3400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`askbar${show && !closed ? " show" : ""}`}>
      <button type="button" className="bar" onClick={() => agent()?.ask(QS[qi])}>
        <img src="/img/hausi-icon.svg" alt="" style={{ width: 34, height: 34 }} />
        <span className={`q${swap ? " swap" : ""}`}>{QS[qi]}</span>
        <span className="go" aria-hidden="true">↑</span>
      </button>
      <button type="button" className="x" aria-label="Hide Ask Hausi" onClick={() => setClosed(true)}>✕</button>
    </div>
  );
}
