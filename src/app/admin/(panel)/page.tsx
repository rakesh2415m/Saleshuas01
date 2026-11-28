import Link from "next/link";
import { and, desc, gt, gte, sql, eq } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { fmtDT } from "@/lib/requests";
import { labelOf, INTERESTS } from "@/lib/options";
import StatusPill from "./StatusPill";

export const metadata = { title: "Dashboard" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const me = await requireAdmin();
  const { denied } = await searchParams;
  const db = await getDb();
  const e = schema.enquiries;
  const n = async (w: ReturnType<typeof and>) => (await db.select({ n: sql<number>`count(*)::int` }).from(e).where(w))[0].n;
  const [fresh, week, upcoming, won, recent, sources] = await Promise.all([
    n(eq(e.status, "new")),
    n(and(gt(e.createdAt, sql`now() - interval '7 days'`), sql`${e.status} <> 'spam'`)),
    n(and(eq(e.status, "scheduled"), gte(e.demoAt, sql`now()`))),
    n(and(eq(e.status, "won"), gt(e.updatedAt, sql`date_trunc('month', now())`))),
    db.select().from(e).where(sql`${e.status} <> 'spam'`).orderBy(desc(e.createdAt)).limit(8),
    db
      .select({ src: sql<string>`coalesce(${e.source}->>'utm_source', case when ${e.source}->>'referrer' is not null then 'other website' end, 'direct')`, n: sql<number>`count(*)::int` })
      .from(e)
      .where(and(gt(e.createdAt, sql`now() - interval '30 days'`), sql`${e.status} <> 'spam'`))
      .groupBy(sql`1`)
      .orderBy(sql`2 desc`)
      .limit(6),
  ]);
  const maxSrc = Math.max(1, ...sources.map((s) => s.n));
  return (
    <>
      {denied && <div className="flash err">You don&apos;t have access to that page. Ask an owner if you need it.</div>}
      <div className="adm-top"><div><h1>Hello, {me.name.split(" ")[0]}</h1><p>Here is what&apos;s happening on the website.</p></div>{can.requests(me.role) && <Link className="btn btn-vio" href="/admin/requests?status=new">Open new requests</Link>}</div>
      <div className="adm-grid" style={{ marginBottom: 16 }}>
        <Link className="kpi" href="/admin/requests?status=new"><b>{fresh}</b><span>New requests to call</span></Link>
        <Link className="kpi" href="/admin/requests"><b>{week}</b><span>Requests in the last 7 days</span></Link>
        <Link className="kpi" href="/admin/requests?status=scheduled"><b>{upcoming}</b><span>Upcoming demos</span></Link>
        <Link className="kpi" href="/admin/requests?status=won"><b>{won}</b><span>Won this month</span></Link>
      </div>
      <div className="det">
        <div className="adm-card">
          <h2>Latest requests</h2>
          {recent.length ? (
            <div className="atbl-wrap" style={{ border: 0 }}>
              <table className="atbl" style={{ minWidth: 520 }}>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id}>
                      <td><Link className="rl" href={`/admin/requests/${r.id}`}>{r.name}</Link><div className="sub">{r.company || r.email}</div></td>
                      <td className="sub">{r.kind === "demo" ? labelOf(INTERESTS, r.interest) : r.topic}</td>
                      <td><StatusPill s={r.status} /></td>
                      <td className="sub">{fmtDT(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-a">No requests yet. When someone fills the demo or contact form, it shows up here.</div>
          )}
        </div>
        <div className="adm-card">
          <h2>Where requests came from (30 days)</h2>
          {sources.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sources.map((s) => (
                <div key={s.src} style={{ display: "grid", gridTemplateColumns: "120px minmax(0,1fr) 36px", gap: 10, alignItems: "center", fontSize: 14 }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.src}</span>
                  <span style={{ height: 10, borderRadius: 6, background: "var(--vio)", width: `${(s.n / maxSrc) * 100}%`, minWidth: 6 }} />
                  <b style={{ textAlign: "right" }}>{s.n}</b>
                </div>
              ))}
              <p className="sub" style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-3)" }}>From utm_source tags on your ad links. Untagged visits show as direct or other website.</p>
            </div>
          ) : (
            <div className="empty-a">No data yet.</div>
          )}
        </div>
      </div>
    </>
  );
}
