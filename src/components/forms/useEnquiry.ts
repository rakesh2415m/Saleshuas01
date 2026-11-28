"use client";
import { useEffect, useRef, useState } from "react";

export function useEnquiry() {
  const startedAt = useRef(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [source, setSource] = useState<Record<string, string>>({});

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const s: Record<string, string> = { page: location.pathname };
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "plan", "users"]) {
      const v = q.get(k);
      if (v) s[k] = v.slice(0, 200);
    }
    if (document.referrer && !document.referrer.startsWith(location.origin)) s.referrer = document.referrer.slice(0, 300);
    setSource(s);
  }, []);

  async function submit(form: HTMLFormElement, kind: "demo" | "contact") {
    setBusy(true);
    setError("");
    setFields({});
    const fd = new FormData(form);
    const data: Record<string, unknown> = { kind, startedAt: startedAt.current, source };
    fd.forEach((v, k) => { data[k] = typeof v === "string" ? v : ""; });
    data.consent = fd.get("consent") === "on";
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const j = await r.json();
      if (j.ok) {
        setDone(true);
        window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + scrollY - 120), behavior: "smooth" });
      } else {
        setError(j.error || "Something went wrong. Please try again.");
        setFields(j.fields || {});
        const first = j.fields && Object.keys(j.fields)[0];
        if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus?.();
      }
    } catch {
      setError("We couldn't send this. Check your internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, fields, done, submit };
}
