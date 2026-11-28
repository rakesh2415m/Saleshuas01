"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Fades sections up as they scroll into view. Content stays visible without JavaScript. */
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("js");
    const els = [...document.querySelectorAll<HTMLElement>(".rv:not(.in)")];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.1 },
    );
    els.forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("in");
      else io.observe(el);
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
