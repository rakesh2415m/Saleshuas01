"use client";
import { useEffect, useRef, useState } from "react";

const TK: [string, string, string][] = [
  ["i3d-calendar", "Site visit booked", "Tower B · example"], ["stat", "2-in-1", "Sales + Post-Sales CRM"], ["i3d-doc", "Agreement e-signed", "Unit B-1204 · example"],
  ["i3d-coin", "Demand letter sent", "Slab 4 · example"], ["stat", "500", "free Hausi AI credits"], ["i3d-people", "New partner lead", "Channel partner · example"],
  ["i3d-key", "Keys handed over", "Unit A-0902 · example"], ["stat", "25%", "founding discount"], ["i3d-chat", "Follow-up drafted", "In Hinglish · example"], ["stat", "IN", "data stored in India"],
];

export function Ticker() {
  const [paused, setPaused] = useState(false);
  const row = [...TK, ...TK];
  return (
    <div className={`ticker${paused ? " paused" : ""}`}>
      <div className="ticker-row" aria-hidden="true">
        {row.map(([i, a, b], k) =>
          i === "stat" ? (
            <div key={k} className="tk stat"><b>{a}</b><small>{b}</small></div>
          ) : (
            <div key={k} className="tk"><b><img src={`/img/${i}.webp`} alt="" />{a}</b><small>{b}</small></div>
          ),
        )}
      </div>
      <button className="tick-pause" type="button" aria-label={paused ? "Play the activity strip" : "Pause the activity strip"} onClick={() => setPaused(!paused)}>
        {paused ? "▶" : "❚❚"}
      </button>
    </div>
  );
}

const TYPE = "Hi Kavya ji! Aapki site visit Saturday 11 baje confirm hai. Location pin bhej rahe hain, milte hain!";
export function Typing() {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(TYPE.length); return; }
    let i = 0, t: ReturnType<typeof setTimeout>, started = false;
    const step = () => { if (i <= TYPE.length) { setN(i++); t = setTimeout(step, 32); } else t = setTimeout(() => { i = 0; step(); }, 3200); };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !started) { started = true; step(); } });
    if (ref.current) io.observe(ref.current);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  return <span ref={ref} className="typing">{TYPE.slice(0, n)}</span>;
}

const AC = [
  { h: "Listens on calls", q: "How did my call with Arjun go?", a: "Score 82. He liked Tower B but asked about parking twice. Next step: send the parking plan today.", pose: "hausi-call" },
  { h: "Drafts messages", q: "Write a polite payment reminder for Slab 4.", a: "Done, in English and Hindi. Want me to add the due amount and bank details?", pose: "hausi-thumbs" },
  { h: "Answers buyers", q: "How far is the nearest metro from the project?", a: "I'll check the distance and nearby schools and hospitals, then share them with the buyer.", pose: "hausi-shrug" },
  { h: "Builds reports", q: "Show bookings by source this month.", a: "Here's the chart. Channel partners brought the most bookings. Save it to your dashboard?", pose: "hausi-celebrate" },
];
export function HausiAccordion() {
  const [on, setOn] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setOn((i) => (i + 1) % AC.length), 6000);
    return () => clearTimeout(t);
  }, [on, auto]);
  return (
    <div className="acc">
      {AC.map((c, i) => (
        <div
          key={c.h}
          className={`ac${i === on ? " on" : ""}`}
          tabIndex={0}
          role="button"
          aria-expanded={i === on}
          onClick={() => { setOn(i); setAuto(false); }}
          onMouseEnter={() => setOn(i)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOn(i); setAuto(false); } }}
        >
          <h4>{c.h}</h4>
          <div className="body">
            <div className="q">{c.q}</div>
            <div className="a"><img src="/img/i3d-house.webp" alt="" />{c.a}</div>
          </div>
          <img className="pose" src={`/img/${c.pose}.webp`} alt="" />
        </div>
      ))}
    </div>
  );
}

export function Floaties() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...(ref.current?.querySelectorAll<HTMLElement>(".floaty") ?? [])];
    const on = (e: PointerEvent) => {
      const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
      els.forEach((f) => { const d = Number(f.dataset.depth); f.style.transform = `translate(${mx * d}px,${my * d}px)`; });
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, []);
  return (
    <div ref={ref} aria-hidden="true">
      <div className="floaty" data-depth="30" style={{ left: "6%", top: "16%" }}><img src="/img/i3d-key.webp" alt="" /></div>
      <div className="floaty" data-depth="-24" style={{ right: "7%", top: "12%" }}><img src="/img/i3d-coin.webp" alt="" style={{ animationDelay: "-2s" }} /></div>
      <div className="floaty" data-depth="18" style={{ left: "11%", top: "58%", width: "clamp(60px,7vw,110px)" }}><img src="/img/i3d-calendar.webp" alt="" style={{ animationDelay: "-1s" }} /></div>
      <div className="floaty" data-depth="-36" style={{ right: "10%", top: "56%" }}><img src="/img/i3d-chat.webp" alt="" style={{ animationDelay: "-3s" }} /></div>
    </div>
  );
}

export function StickyTabs() {
  const [on, setOn] = useState("close");
  useEffect(() => {
    const ids = ["close", "keys", "hausi-f"];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: "-45% 0px -45% 0px" });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <div className="tabs-sticky">
      <nav className="tabs" aria-label="Products">
        {[["close", "Close"], ["keys", "Keys"], ["hausi-f", "Hausi"]].map(([id, l]) => <a key={id} href={`#${id}`} className={on === id ? "on" : undefined}>{l}</a>)}
      </nav>
    </div>
  );
}

export function RunBand() {
  const pixRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const runRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(48);
  useEffect(() => { setCols(innerWidth < 700 ? 20 : 48); }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const band = bandRef.current!, runner = runRef.current!, cells = [...pixRef.current!.children] as HTMLElement[];
    const rows = 8, pal = ["#5B4FE9", "#8F86F5", "#C9C4FA", "#E3E0FD"];
    let t0: number | null = null, running = false, lastCol = -1, raf = 0;
    const frame = (t: number) => {
      if (t0 === null) t0 = t;
      const W = band.clientWidth, p = Math.min(1, (t - t0) / 6500), x = -180 + p * (W + 360);
      runner.style.transform = `translateX(${x}px)`;
      const col = Math.floor(((x + 70) / W) * cols);
      if (col !== lastCol) {
        lastCol = col;
        for (let r = 2; r < rows; r++) {
          const cc = col - 1;
          if (cc < 0 || cc >= cols || Math.random() >= 0.32) continue;
          const c = cells[r * cols + cc];
          if (!c) continue;
          c.classList.add("lit");
          c.style.background = pal[(Math.random() * pal.length) | 0];
          setTimeout(() => { c.classList.remove("lit"); c.style.background = ""; }, 700 + Math.random() * 600);
        }
      }
      if (p < 1) raf = requestAnimationFrame(frame); else { running = false; lastCol = -1; }
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !running) { running = true; t0 = null; raf = requestAnimationFrame(frame); } }, { threshold: 0.6 });
    io.observe(band);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [cols]);
  // pixels follow the mouse, like github.com
  useEffect(() => {
    const pix = pixRef.current!, cells = [...pix.children] as HTMLElement[];
    const rows = 8, pal = ["#5B4FE9", "#8F86F5", "#C9C4FA", "#E3E0FD"];
    const timers = new Map<HTMLElement, number>();
    let last = -1;
    const light = (c: HTMLElement | undefined, ms: number, col: string) => {
      if (!c) return;
      c.classList.add("lit"); c.style.background = col;
      clearTimeout(timers.get(c));
      timers.set(c, window.setTimeout(() => { c.classList.remove("lit"); c.style.background = ""; }, ms));
    };
    const move = (e: PointerEvent) => {
      const b = pix.getBoundingClientRect();
      const cx = Math.floor(((e.clientX - b.left) / b.width) * cols), cy = Math.floor(((e.clientY - b.top) / b.height) * rows);
      if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return;
      const id = cy * cols + cx;
      if (id === last) return;
      last = id;
      light(cells[id], 900, pal[0]);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (!dx && !dy) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (Math.random() < (d === 1 ? 0.45 : 0.18)) light(cells[y * cols + x], 500 + Math.random() * 700, pal[d === 1 ? 1 + ((Math.random() * 2) | 0) : 3]);
      }
    };
    const leave = () => { last = -1; };
    pix.addEventListener("pointermove", move);
    pix.addEventListener("pointerleave", leave);
    return () => { pix.removeEventListener("pointermove", move); pix.removeEventListener("pointerleave", leave); timers.forEach((t) => clearTimeout(t)); };
  }, [cols]);
  const dims = useRef<boolean[]>([]);
  if (dims.current.length !== cols * 8) dims.current = Array.from({ length: cols * 8 }, (_, i) => ((i * 7919) % 100) < 12);
  return (
    <div className="runband" ref={bandRef} aria-hidden="true">
      <span className="cap mono">▍from enquiry to keys</span>
      <div className="clip">
        <div className="pix" ref={pixRef} style={{ ["--cols" as string]: cols }}>
          {dims.current.map((d, i) => <i key={i} className={d ? "dim" : undefined} />)}
        </div>
        <div className="runner" ref={runRef}><img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/img/hausi-run.webp`} alt="" /></div>
      </div>
    </div>
  );
}

const ROLES = ["Pre-sales", "Sales", "Channel partners", "Site team", "CRM team", "Accounts", "Legal", "Owners"];
export function Roles() {
  const r = [...ROLES, ...ROLES];
  return <div className="roles" aria-label="Teams that use Saleshaus"><div className="row">{r.map((x, i) => <span key={i} aria-hidden={i >= ROLES.length}>{x}</span>)}</div></div>;
}
