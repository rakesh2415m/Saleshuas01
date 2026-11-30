"use client";
import Link from "next/link";
import { TOPICS } from "@/lib/options";
import Select from "./Select";
import { Field, inv } from "./Field";
import { CONTACT_EMAIL, useEnquiry } from "./useEnquiry";

export default function ContactForm() {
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
  if (done)
    return (
      <div className="done" role="status">
        <img src="/img/hausi-thumbs.webp" alt="" />
        <h2 className="h3">Message sent. Thank you!</h2>
        <p className="muted" style={{ margin: 0 }}>We reply within one working day.</p>
      </div>
    );
  return (
    <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget, "contact"); }}>
      {error && <div className="alert err full" role="alert">{error}</div>}
      <Field id="c-name" label="Your name" error={fields.name}><input id="c-name" name="name" autoComplete="name" {...inv(fields, "name")} /></Field>
      <Field id="c-email" label="Email" error={fields.email}><input id="c-email" name="email" type="email" autoComplete="email" {...inv(fields, "email")} /></Field>
      <Field id="c-phone" label="Mobile number" optional error={fields.phone}><input id="c-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" {...inv(fields, "phone")} /></Field>
      <Field id="c-company" label="Company" optional><input id="c-company" name="company" autoComplete="organization" /></Field>
      <Field id="c-topic" label="Topic" full error={fields.topic}>
        <Select id="c-topic" name="topic" defaultValue="Sales" options={TOPICS.map((t) => ({ value: t, label: t }))} />
      </Field>
      <Field id="c-message" label="Message" full error={fields.message}><textarea id="c-message" name="message" maxLength={2000} {...inv(fields, "message")} /></Field>
      <div className="hp" aria-hidden="true"><label htmlFor="c-website">Website</label><input id="c-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="full">
        <label className="consent"><input type="checkbox" name="consent" /><span>I agree that Saleshaus may reply to me about this message, as described in the <Link href="/legal/privacy">privacy policy</Link>.</span></label>
        {fields.consent && <span className="err" style={{ color: "#B42318", fontSize: 13 }}>{fields.consent}</span>}
      </div>
      <div className="full"><button className="btn btn-vio" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button></div>
    </form>
  );
}
