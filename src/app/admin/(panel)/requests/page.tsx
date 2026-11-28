import Link from "next/link";
import { can, requireAdmin } from "@/lib/auth";
import { fmtDT, listRequests, statusCounts } from "@/lib/requests";
import { INTERESTS, STATUSES, labelOf } from "@/lib/options";
import StatusPill from "../StatusPill";

export const metadata = { title: "Requests" };
type SP = Promise<{ status?: string; kind?: string; q?: string; page?: string; assigned?: string; deleted?: string }>;

export default async function RequestsPage({ searchParams }: { searchParams: SP }) {
  const me = await requireAdmin(can.requests);
  const sp = await searchParams;
  const f = { status: sp.status || "", kind: sp.kind || "all", q: sp.q || "", assigned: sp.assigned || "", page: Number(sp.page || 1) };
  const [{ rows, total, page, pages }, counts] = await Promise.all([listRequests(f, me.id), statusCounts()]);
  const qs = (o: Record<string, string | number>) => {
    const u = new URLSearchParams();
    const m = { status: f.status, kind: f.kind, q: f.q, assigned: f.assigned, ...o };
    for (const [k, v] of Object.entries(m)) if (v && v !== "all" && !(k === "page" && Number(v) === 1)) u.set(k, String(v));
    const s = u.toString();
    return s ? `?${s}` : "";
  };
  const all = Object.entries(counts).filter(([k]) => k !== "spam").reduce((a, [, v]) => a + v, 0);
  return (
    <>
      <div className="adm-top">
        <div><h1>Requests</h1><p>Demo requests and contact messages from the website.</p></div>
        <a className="btn btn-ghost-d" href={`/api/admin/requests${qs({ page: 1 })}`}>Download CSV</a>
      </div>
      {sp.deleted && <div className="flash ok">Request deleted.</div>}
      <nav className="stabs" aria-label="Status">
        <Link href={`/admin/requests${qs({ status: "", page: 1 })}`} className={!f.status ? "on" : undefined}>All<small>{all}</small></Link>
        {STATUSES.map((s) => <Link key={s.id} href={`/admin/requests${qs({ status: s.id, page: 1 })}`} className={f.status === s.id ? "on" : undefined}>{s.label}<small>{counts[s.id] || 0}</small></Link>)}
      </nav>
      <form className="filters" method="get">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <input type="search" name="q" defaultValue={f.q} placeholder="Search name, company, phone, email, city" aria-label="Search" />
        <select name="kind" defaultValue={f.kind} aria-label="Type"><option value="all">Demo and contact</option><option value="demo">Demo requests</option><option value="contact">Contact messages</option></select>
        <select name="assigned" defaultValue={f.assigned} aria-label="Owner"><option value="">Everyone&apos;s</option><option value="me">Assigned to me</option></select>
        <button className="btn btn-ghost-d" type="submit">Filter</button>
      </form>
      {rows.length ? (
        <div className="atbl-wrap">
          <table className="atbl">
            <thead><tr><th>Person</th><th>Company</th><th>Phone</th><th>Wants</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link className="rl" href={`/admin/requests/${r.id}`}>{r.name}</Link><div className="sub">{r.email}</div></td>
                  <td>{r.company || "—"}<div className="sub">{[r.city, r.teamSize && `${r.teamSize} people`].filter(Boolean).join(" · ")}</div></td>
                  <td className="mono" style={{ fontSize: 13 }}>{r.phone || "—"}</td>
                  <td>{r.kind === "demo" ? <>Demo<div className="sub">{labelOf(INTERESTS, r.interest)}</div></> : <>Message<div className="sub">{r.topic}</div></>}</td>
                  <td><StatusPill s={r.status} /></td>
                  <td className="sub">{fmtDT(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-a">{f.q || f.status || f.kind !== "all" ? "No requests match these filters." : "No requests yet. When someone fills the demo or contact form, it shows up here."}</div>
      )}
      <div className="pager">
        <span>{total} request{total === 1 ? "" : "s"}</span>
        <span style={{ display: "flex", gap: 8 }}>
          {page > 1 && <Link className="btn btn-ghost-d btn-xs" href={`/admin/requests${qs({ page: page - 1 })}`}>← Newer</Link>}
          <span style={{ alignSelf: "center" }}>Page {page} of {pages}</span>
          {page < pages && <Link className="btn btn-ghost-d btn-xs" href={`/admin/requests${qs({ page: page + 1 })}`}>Older →</Link>}
        </span>
      </div>
    </>
  );
}
