"use client";
import { useEffect, useRef, useState } from "react";

/** GitHub Pages build: no server, so forms go to a form service or to an email draft. */
const STATIC = process.env.NEXT_PUBLIC_STATIC === "1";
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

function checkLocally(kind: "demo" | "contact", d: Record<string, unknown>) {
  const f: Record<string, string> = {};
  const str = (k: string) => String(d[k] ?? "").trim();
  if (str("name").length < 2) f.name = "Enter your name";
  if (!/^\S+@\S+\.\S+$/.test(str("email"))) f.email = "Enter a valid email address";
  const ph = str("phone").replace(/[\s()-]/g, "");
  if (kind === "demo") {
    if (!/^(\+?91)?[6-9]\d{9}$/.test(ph)) f.phone = "Enter a 10-digit mobile number";
    if (str("company").length < 2) f.company = "Enter your company name";
    if (str("city").length < 2) f.city = "Enter your city";
  } else if (str("message").length < 10) f.message = "Tell us a little more";
  if (!d.consent) f.consent = "Please agree so we can contact you";
  return f;
}

export function useEnquiry() {
  const [mail, setMail] = useState("");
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
    if (STATIC) {
      if (data.website) { setDone(true); setBusy(false); return; }
      const f = checkLocally(kind, data);
      if (Object.keys(f).length) {
        setFields(f); setError("Please check the highlighted fields."); setBusy(false);
        (form.elements.namedItem(Object.keys(f)[0]) as HTMLElement | null)?.focus?.();
        return;
      }
      const { startedAt: _s, website: _w, consent: _c, kind: _k, source: src, ...rest } = data as Record<string, unknown>;
      const lines = Object.entries(rest).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
      const subject = kind === "demo" ? `Demo request: ${rest.company} (${rest.name})` : `Website message from ${rest.name}`;
      if (ENDPOINT) {
        try {
          const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _subject: subject, _template: "table", type: kind, ...rest, ...(src as object) }) });
          if (!r.ok) throw new Error();
          setDone(true);
        } catch {
          setError("We couldn't send this. Please try again, or email us.");
        }
      } else {
        setMail(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`);
        setDone(true);
      }
      setBusy(false);
      return;
    }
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
  return { busy, error, fields, done, submit, mail };
}
