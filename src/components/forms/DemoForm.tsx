"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CUSTOMER_TYPES, INTERESTS, SLOTS, TEAM_SIZES } from "@/lib/options";
import { Field, inv } from "./Field";
import { CONTACT_EMAIL, useEnquiry } from "./useEnquiry";

function nextDays(n: number) {
  const out: { v: string; l: string }[] = [];
  const d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue; // no Sundays
    const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ v, l: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) });
  }
  return out;
}

export default function DemoForm() {
  const sp = useSearchParams();
  const { busy, error, fields, done, submit, mail } = useEnquiry();
  if (done && mail)
    return (
      <div className="done" role="status">
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/img/hausi-thumbs.webp`} alt="" />
        <h2 className="h3">One more step: send it to us</h2>
        <p className="muted" style={{ margin: 0, maxWidth: "46ch" }}>Your email app will open with your details filled in. Press send and we&apos;ll get back within one working day.</p>
        <a className="btn btn-vio" href={mail}>Open email and send</a>
        <p className="fine-l" style={{ margin: 0 }}>Or write to <span className="mono" style={{ userSelect: "all" }}>{CONTACT_EMAIL}</span></p>
      </div>
    );
  const planQ = sp.get("plan");
  const typeQ = sp.get("type");
  const interest = planQ && ["close", "keys", "both"].includes(planQ) ? planQ : typeQ === "broker_firm" || typeQ === "agent" ? "partner" : "close";
  const ctype = typeQ && CUSTOMER_TYPES.some((c) => c.id === typeQ) ? typeQ : "builder";
  const users = Number(sp.get("users") || 0);
  const team = users >= 100 ? "100+" : users >= 50 ? "50–99" : users >= 20 ? "20–49" : users >= 5 ? "5–19" : users > 0 ? "1–4" : "5–19";

  if (done)
    return (
      <div className="done" role="status">
        <img src="/img/hausi-celebrate.webp" alt="" />
        <h2 className="h3">Thank you! Your demo request is in.</h2>
        <p className="muted" style={{ margin: 0, maxWidth: "46ch" }}>We&apos;ll call you within one working day to fix a time. If you have a brochure or price list, keep it handy and we&apos;ll show Saleshaus with your own project.</p>
        <Link className="btn btn-light" href="/pricing">Look at pricing meanwhile</Link>
      </div>
    );

  return (
    <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget, "demo"); }}>
      {error && <div className="alert err full" role="alert">{error}</div>}
      <Field id="name" label="Your name" error={fields.name}><input id="name" name="name" autoComplete="name" required {...inv(fields, "name")} /></Field>
      <Field id="phone" label="Mobile number" error={fields.phone}><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" required {...inv(fields, "phone")} /></Field>
      <Field id="email" label="Work email" error={fields.email}><input id="email" name="email" type="email" autoComplete="email" required {...inv(fields, "email")} /></Field>
      <Field id="company" label="Company" error={fields.company}><input id="company" name="company" autoComplete="organization" required {...inv(fields, "company")} /></Field>
      <Field id="role" label="Your role" optional error={fields.role}><input id="role" name="role" autoComplete="organization-title" placeholder="Owner, sales head, CRM head…" /></Field>
      <Field id="city" label="City" error={fields.city}><input id="city" name="city" autoComplete="address-level2" required {...inv(fields, "city")} /></Field>
      <Field id="customerType" label="You are a" error={fields.customerType}>
        <select id="customerType" name="customerType" defaultValue={ctype}>{CUSTOMER_TYPES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
      </Field>
      <Field id="teamSize" label="Sales and CRM team size" error={fields.teamSize}>
        <select id="teamSize" name="teamSize" defaultValue={team}>{TEAM_SIZES.map((t) => <option key={t} value={t}>{t} people</option>)}</select>
      </Field>
      <fieldset className="field full" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend>What would you like to see?</legend>
        <div className="radios" style={{ marginTop: 6 }}>
          {INTERESTS.map((i) => <label key={i.id}><input type="radio" name="interest" value={i.id} defaultChecked={i.id === interest} />{i.label}</label>)}
        </div>
      </fieldset>
      <Field id="preferredDate" label="Preferred day" optional>
        <select id="preferredDate" name="preferredDate" defaultValue=""><option value="">Any day</option>{nextDays(10).map((d) => <option key={d.v} value={d.v}>{d.l}</option>)}</select>
      </Field>
      <Field id="preferredSlot" label="Preferred time" optional>
        <select id="preferredSlot" name="preferredSlot" defaultValue=""><option value="">Any time</option>{SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
      </Field>
      <Field id="message" label="Anything we should know?" optional full>
        <textarea id="message" name="message" placeholder="Number of projects, current CRM, what's not working today…" maxLength={2000} />
      </Field>
      <div className="hp" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="full">
        <label className="consent"><input type="checkbox" name="consent" {...inv(fields, "consent")} />I agree that Saleshaus may contact me by phone, WhatsApp and email about this request, as described in the <Link href="/legal/privacy">privacy policy</Link>.</label>
        {fields.consent && <span className="err" id="consent-err" style={{ color: "#B42318", fontSize: 13 }}>{fields.consent}</span>}
      </div>
      <div className="full" style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn btn-vio" type="submit" disabled={busy}>{busy ? "Sending…" : "Book my free demo"}</button>
        <span className="fine-l">Takes 30 minutes, on Google Meet or Zoom.</span>
      </div>
    </form>
  );
}
