import { asc } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { FAQ_CATEGORIES } from "@/lib/options";
import { deleteRow, saveFaq } from "../../actions/content";

export const metadata = { title: "FAQs" };

type F = { id?: number; question?: string; answer?: string; category?: string; sort?: number; published?: boolean };
function FaqFields({ f }: { f: F }) {
  return (
    <form action={saveFaq} className="af">
      <input type="hidden" name="id" value={f.id ?? ""} />
      <label>Question<input name="question" defaultValue={f.question} required maxLength={300} /></label>
      <label>Answer<textarea name="answer" defaultValue={f.answer} required style={{ fontFamily: "inherit", fontSize: 15 }} /></label>
      <div className="row">
        <label>Topic<select name="category" defaultValue={f.category ?? "General"}>{FAQ_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Order <span className="h">Lower shows first</span><input name="sort" type="number" defaultValue={f.sort ?? 0} /></label>
      </div>
      <label className="inline"><input type="checkbox" name="published" defaultChecked={f.published ?? true} />Show on the website</label>
      <div className="actions"><button className="btn btn-vio" type="submit">{f.id ? "Save" : "Add question"}</button></div>
    </form>
  );
}

export default async function FaqsPage() {
  await requireAdmin(can.content);
  const db = await getDb();
  const rows = await db.select().from(schema.faqs).orderBy(asc(schema.faqs.category), asc(schema.faqs.sort), asc(schema.faqs.id));
  return (
    <>
      <div className="adm-top"><div><h1>FAQs</h1><p>Questions shown on the home page (General), the pricing page (Pricing) and the Help page (all topics).</p></div></div>
      <details className="adm-card" style={{ marginBottom: 16 }}><summary style={{ cursor: "pointer", fontWeight: 800 }}>+ Add a question</summary><div style={{ marginTop: 14 }}><FaqFields f={{}} /></div></details>
      <div className="list-rows">
        {rows.map((f) => (
          <details key={f.id} className="lrow">
            <summary><b>{f.question}</b><span className="meta2"><span className="st vio">{f.category}</span>{f.published ? <span className="st green">Live</span> : <span className="st gray">Hidden</span>}</span></summary>
            <div className="in">
              <FaqFields f={f} />
              <form action={deleteRow} style={{ marginTop: 10 }}><input type="hidden" name="kind" value="faq" /><input type="hidden" name="id" value={f.id} /><button className="btn btn-danger btn-xs" type="submit">Delete question</button></form>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
