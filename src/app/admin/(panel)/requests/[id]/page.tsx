import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { adminNames, fmtDT } from "@/lib/requests";
import { CUSTOMER_TYPES, INTERESTS, STATUSES, labelOf } from "@/lib/options";
import { addNote, deleteRequest, quickStatus, updateRequest } from "../../../actions/requests";
import StatusPill from "../../StatusPill";

export const metadata = { title: "Request" };

const toLocalInput = (d: Date | null) => {
  if (!d) return "";
  const ist = new Date(d.getTime() + 5.5 * 3600000);
  return ist.toISOString().slice(0, 16);
};

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin(can.requests);
  const rid = Number((await params).id);
  if (!Number.isFinite(rid)) notFound();
  const db = await getDb();
  const [r] = await db.select().from(schema.enquiries).where(eq(schema.enquiries.id, rid));
  if (!r) notFound();
  const [notes, admins] = await Promise.all([
    db.select().from(schema.enquiryNotes).where(eq(schema.enquiryNotes.enquiryId, rid)).orderBy(asc(schema.enquiryNotes.createdAt)),
    adminNames(),
  ]);
  const nameOf = (id: number | null) => admins.find((a) => a.id === id)?.name ?? "Website";
  const phoneDigits = (r.phone || "").replace(/\D/g, "");
  const wa = phoneDigits ? `https://wa.me/${phoneDigits.length === 10 ? "91" + phoneDigits : phoneDigits}` : "";
  const src = r.source || {};
  const rows: [string, React.ReactNode][] = [
    ["Email", <span key="e" className="mono" style={{ userSelect: "all" }}>{r.email}</span>],
    ["Phone", r.phone ? <span key="p" className="mono" style={{ userSelect: "all" }}>{r.phone}</span> : "—"],
    ["Company", r.company || "—"],
    ...(r.kind === "demo"
      ? ([
          ["Role", r.role || "—"],
          ["City", r.city || "—"],
          ["They are a", labelOf(CUSTOMER_TYPES, r.customerType)],
          ["Team size", r.teamSize ? `${r.teamSize} people` : "—"],
          ["Wants to see", labelOf(INTERESTS, r.interest)],
          ["Preferred", [r.preferredDate, r.preferredSlot].filter(Boolean).join(" · ") || "Any time"],
        ] as [string, React.ReactNode][])
      : ([["Topic", r.topic]] as [string, React.ReactNode][])),
    ["Message", r.message ? <span key="m" style={{ whiteSpace: "pre-wrap" }}>{r.message}</span> : "—"],
    ["Came from", [src.utm_source, src.utm_medium, src.utm_campaign].filter(Boolean).join(" / ") || src.referrer || "Direct"],
    ["Form page", src.page || "—"],
  ];
  return (
    <>
      <div className="adm-top">
        <div>
          <p style={{ margin: "0 0 6px" }}><Link href="/admin/requests">← All requests</Link></p>
          <h1>{r.name}{r.company ? ` · ${r.company}` : ""}</h1>
          <p>{r.kind === "demo" ? "Demo request" : "Contact message"} · received {fmtDT(r.createdAt)} · <StatusPill s={r.status} /></p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {r.phone && <a className="btn btn-ghost-d" href={`tel:${r.phone}`}>Call</a>}
          {wa && <a className="btn btn-ghost-d" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
          <a className="btn btn-ghost-d" href={`mailto:${r.email}`}>Email</a>
        </div>
      </div>
      <div className="det">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="adm-card">
            <h2>Details</h2>
            <dl className="dl">{rows.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}</dl>
          </div>
          <div className="adm-card">
            <h2>Notes and history</h2>
            <form action={addNote} className="af">
              <input type="hidden" name="id" value={r.id} />
              <label>Add a note<textarea name="body" placeholder="Called, will send brochure on Monday…" style={{ minHeight: 80, fontFamily: "inherit", fontSize: 15 }} required /></label>
              <div className="actions"><button className="btn btn-vio" type="submit">Save note</button></div>
            </form>
            <div className="timeline">
              {[...notes].reverse().map((n) => (
                <div key={n.id} className={`ev ${n.kind}`}><span className="dot" /><div><span style={{ whiteSpace: "pre-wrap" }}>{n.body}</span><small>{nameOf(n.adminId)} · {fmtDT(n.createdAt)}</small></div></div>
              ))}
              <div className="ev"><span className="dot" /><div>Request received from the website<small>{fmtDT(r.createdAt)}</small></div></div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="adm-card">
            <h2>Quick status</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {STATUSES.filter((s) => s.id !== r.status).map((s) => (
                <form key={s.id} action={quickStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={s.id} /><button className="btn btn-ghost-d btn-xs" type="submit">{s.label}</button></form>
              ))}
            </div>
          </div>
          <div className="adm-card">
            <h2>Follow-up</h2>
            <form action={updateRequest} className="af">
              <input type="hidden" name="id" value={r.id} />
              <label>Status<select name="status" defaultValue={r.status}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
              <label>Assigned to<select name="assignedTo" defaultValue={r.assignedTo ?? ""}><option value="">Nobody</option>{admins.filter((a) => a.active).map((a) => <option key={a.id} value={a.id}>{a.name}{a.id === me.id ? " (me)" : ""}</option>)}</select></label>
              <label>Demo date and time (IST)<input type="datetime-local" name="demoAt" defaultValue={toLocalInput(r.demoAt)} /></label>
              <div className="actions"><button className="btn btn-vio" type="submit">Save</button></div>
            </form>
          </div>
          {me.role === "owner" && (
            <details className="adm-card">
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>Delete this request</summary>
              <form action={deleteRequest} className="af" style={{ marginTop: 12 }}>
                <input type="hidden" name="id" value={r.id} />
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>This permanently removes the request and its notes. It can&apos;t be undone. For spam, you can mark it as Spam instead.</p>
                <label className="inline"><input type="checkbox" name="confirm" value="yes" required />Yes, delete it permanently</label>
                <div className="actions"><button className="btn btn-danger" type="submit">Delete request</button></div>
              </form>
            </details>
          )}
        </div>
      </div>
    </>
  );
}
