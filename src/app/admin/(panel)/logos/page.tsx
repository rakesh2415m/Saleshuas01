import { asc } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { deleteRow, saveLogo } from "../../actions/content";
import ActionForm from "../../ActionForm";

export const metadata = { title: "Logos" };

type L = { id?: number; name?: string; imageUrl?: string; link?: string | null; group?: string; sort?: number; published?: boolean };
function LogoFields({ l }: { l: L }) {
  return (
    <ActionForm action={saveLogo} encType submit={l.id ? "Save" : "Add logo"}>
      <input type="hidden" name="id" value={l.id ?? ""} />
      <input type="hidden" name="imageUrl" value={l.imageUrl ?? ""} />
      <div className="row">
        <label>Company name<input name="name" defaultValue={l.name} required /></label>
        <label>Shown as<select name="group" defaultValue={l.group ?? "customer"}><option value="customer">Customer (Trusted by)</option><option value="integration">Integration (Works with)</option></select></label>
      </div>
      <label>Logo image <span className="h">PNG, SVG or WebP with a transparent background, up to 2 MB</span><input type="file" name="image" accept="image/png,image/svg+xml,image/webp,image/jpeg" /></label>
      <div className="row">
        <label>Link <span className="h">Optional</span><input name="link" defaultValue={l.link ?? ""} placeholder="https://" /></label>
        <label>Order<input name="sort" type="number" defaultValue={l.sort ?? 0} /></label>
      </div>
      <label className="inline"><input type="checkbox" name="published" defaultChecked={l.published ?? true} />Show on the website</label>
    </ActionForm>
  );
}

export default async function LogosPage() {
  await requireAdmin(can.content);
  const db = await getDb();
  const rows = await db.select().from(schema.logos).orderBy(asc(schema.logos.group), asc(schema.logos.sort));
  return (
    <>
      <div className="adm-top"><div><h1>Logos</h1><p>Customer logos appear in &quot;Trusted by&quot; on the home and customer stories pages. Add a customer only with their permission.</p></div></div>
      <details className="adm-card" style={{ marginBottom: 16 }}><summary style={{ cursor: "pointer", fontWeight: 800 }}>+ Add a logo</summary><div style={{ marginTop: 14 }}><LogoFields l={{}} /></div></details>
      <div className="list-rows">
        {rows.length ? rows.map((l) => (
          <details key={l.id} className="lrow">
            <summary><span style={{ display: "flex", gap: 12, alignItems: "center" }}><img className="thumb" src={l.imageUrl} alt="" /><b>{l.name}</b></span><span className="meta2"><span className="st vio">{l.group === "customer" ? "Customer" : "Integration"}</span>{l.published ? <span className="st green">Live</span> : <span className="st gray">Hidden</span>}</span></summary>
            <div className="in">
              <p className="mono" style={{ fontSize: 12, color: "var(--ink-3)", userSelect: "all", wordBreak: "break-all" }}>{l.imageUrl}</p>
              <LogoFields l={l} />
              <form action={deleteRow} style={{ marginTop: 10 }}><input type="hidden" name="kind" value="logo" /><input type="hidden" name="id" value={l.id} /><button className="btn btn-danger btn-xs" type="submit">Delete logo</button></form>
            </div>
          </details>
        )) : <div className="empty-a">No logos yet. The &quot;Trusted by&quot; strip stays hidden until you add one.</div>}
      </div>
    </>
  );
}
