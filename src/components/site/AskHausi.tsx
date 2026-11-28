"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const QS: [string, string][] = [
  ["Which plan fits my sales team?", "/pricing#calculator"],
  ["Can I buy only the Post-Sales CRM?", "/help#pricing"],
  ["Where is our data stored?", "/security"],
  ["Does Hausi read customer KYC?", "/hausi-ai#privacy"],
  ["How do Hausi credits work?", "/pricing#credits"],
  ["Is there a CRM for brokers?", "/brokers"],
  ["Can I see it with my own project?", "/demo"],
];

/** The floating "Ask Hausi" bar: a quick way to the most asked questions. */
export default function AskHausi() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [qi, setQi] = useState(0);
  const [swap, setSwap] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setShow(scrollY > 500);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (menu) return;
      setSwap(true);
      setTimeout(() => { setQi((i) => (i + 1) % QS.length); setSwap(false); }, 300);
    }, 3400);
    return () => clearInterval(t);
  }, [menu]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setMenu(false); setSheet(false); }
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const go = (h: string) => { setMenu(false); setSheet(false); router.push(h); };

  return (
    <div ref={ref}>
      <button className={`ask-fab${show ? " show" : ""}`} type="button" aria-label="Ask Hausi a question" aria-expanded={sheet} onClick={(e) => { e.stopPropagation(); setSheet(!sheet); setMenu(!sheet); }}>
        <img src="/img/i3d-chat.webp" alt="" />
      </button>
      <div className={`askbar${show && !closed ? " show" : ""}${sheet ? " sheet" : ""}`}>
        <button type="button" className="bar" aria-haspopup="true" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <img src="/img/i3d-chat.webp" alt="" />
          <span className={`q${swap ? " swap" : ""}`}>{QS[qi][0]}</span>
          <span className="go" aria-hidden="true">↑</span>
        </button>
        <button type="button" className="x" aria-label="Hide Ask Hausi" onClick={() => { setClosed(true); setMenu(false); }}>✕</button>
        <div className="askmenu" hidden={!menu}>
          <small>Ask Hausi. Pick a question:</small>
          {QS.map(([q, h]) => <button type="button" key={q} onClick={() => go(h)}>{q}</button>)}
        </div>
      </div>
    </div>
  );
}
