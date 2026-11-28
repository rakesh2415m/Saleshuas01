import { asc } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { fmtDT } from "@/lib/requests";
import { addAdmin, updateAdmin } from "../../actions/settings";
import ActionForm from "../../ActionForm";

export const metadata = { title: "Team" };
const ROLE_HELP = { owner: "Everything, including prices, settings and team", editor: "Requests and all content", sales: "Requests only" };

export default async function TeamPage() {
  const me = await requireAdmin(can.team);
  const db = await getDb();
  const rows = await db.select().from(schema.admins).orderBy(asc(schema.admins.id));
  return (
    <>
      <div className="adm-top"><div><h1>Team</h1><p>People who can sign in to this admin panel.</p></div></div>
      <div className="det">
        <div className="list-rows">
          {rows.map((a) => (
            <details key={a.id} className="lrow">
              <summary><span><b>{a.name}</b>{a.id === me.id && " (you)"}<div style={{ color: "var(--ink-3)", fontSize: 13 }}>{a.email} · last sign-in {fmtDT(a.lastLoginAt) || "never"}</div></span><span className="meta2"><span className="st vio">{a.role}</span>{!a.active && <span className="st gray">No access</span>}</span></summary>
              <div className="in">
                <form action={updateAdmin} className="af">
                  <input type="hidden" name="id" value={a.id} />
                  <label>Role<select name="role" defaultValue={a.role} disabled={a.id === me.id}>{Object.entries(ROLE_HELP).map(([k, v]) => <option key={k} value={k}>{k}: {v}</option>)}</select></label>
                  {a.id === me.id && <input type="hidden" name="role" value={a.role} />}
                  <label className="inline"><input type="checkbox" name="active" defaultChecked={a.active} disabled={a.id === me.id} />Can sign in</label>
                  {a.id === me.id && <input type="hidden" name="active" value="on" />}
                  <label>Set a new password <span className="h">Optional, at least 10 characters</span><input name="password" type="password" autoComplete="new-password" minLength={10} /></label>
                  <div className="actions"><button className="btn btn-vio" type="submit">Save</button></div>
                </form>
              </div>
            </details>
          ))}
        </div>
        <div className="adm-card">
          <h2>Add someone</h2>
          <ActionForm action={addAdmin} submit="Give access">
            <label>Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Role<select name="role" defaultValue="sales">{Object.entries(ROLE_HELP).map(([k, v]) => <option key={k} value={k}>{k}: {v}</option>)}</select></label>
            <label>Temporary password <span className="h">At least 10 characters. Share it privately.</span><input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
