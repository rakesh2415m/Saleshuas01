import { asc } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { deleteRow, saveJob } from "../../actions/content";

export const metadata = { title: "Jobs" };

type J = { id?: number; title?: string; team?: string; location?: string; type?: string; summary?: string; body?: string; sort?: number; published?: boolean };
function JobFields({ j }: { j: J }) {
  return (
    <form action={saveJob} className="af">
      <input type="hidden" name="id" value={j.id ?? ""} />
      <label>Job title<input name="title" defaultValue={j.title} required /></label>
      <div className="row">
        <label>Team<input name="team" defaultValue={j.team} placeholder="Sales" /></label>
        <label>Location<input name="location" defaultValue={j.location ?? "Bengaluru"} /></label>
        <label>Type<select name="type" defaultValue={j.type ?? "Full-time"}><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select></label>
        <label>Order<input name="sort" type="number" defaultValue={j.sort ?? 0} /></label>
      </div>
      <label>One-line summary<input name="summary" defaultValue={j.summary} maxLength={300} /></label>
      <label>Full description <span className="h">Markdown</span><textarea name="body" defaultValue={j.body} style={{ minHeight: 200 }} /></label>
      <label className="inline"><input type="checkbox" name="published" defaultChecked={j.published ?? false} />Show on the careers page</label>
      <div className="actions"><button className="btn btn-vio" type="submit">{j.id ? "Save" : "Add job"}</button></div>
    </form>
  );
}

export default async function JobsPage() {
  await requireAdmin(can.content);
  const db = await getDb();
  const rows = await db.select().from(schema.jobs).orderBy(asc(schema.jobs.sort), asc(schema.jobs.id));
  return (
    <>
      <div className="adm-top"><div><h1>Jobs</h1><p>Open roles on the careers page. People apply by emailing your contact address.</p></div></div>
      <details className="adm-card" style={{ marginBottom: 16 }}><summary style={{ cursor: "pointer", fontWeight: 800 }}>+ Add a job</summary><div style={{ marginTop: 14 }}><JobFields j={{}} /></div></details>
      <div className="list-rows">
        {rows.length ? rows.map((j) => (
          <details key={j.id} className="lrow">
            <summary><b>{j.title}</b><span className="meta2"><span className="sub" style={{ color: "var(--ink-3)", fontSize: 13 }}>{j.team} · {j.location}</span>{j.published ? <span className="st green">Live</span> : <span className="st gray">Hidden</span>}</span></summary>
            <div className="in">
              <JobFields j={j} />
              <form action={deleteRow} style={{ marginTop: 10 }}><input type="hidden" name="kind" value="job" /><input type="hidden" name="id" value={j.id} /><button className="btn btn-danger btn-xs" type="submit">Delete job</button></form>
            </div>
          </details>
        )) : <div className="empty-a">No jobs yet.</div>}
      </div>
    </>
  );
}
