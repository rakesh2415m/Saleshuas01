import { desc } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { adminNames, fmtDT } from "@/lib/requests";

export const metadata = { title: "Activity log" };

export default async function ActivityPage() {
  await requireAdmin(can.team);
  const db = await getDb();
  const [rows, admins] = await Promise.all([db.select().from(schema.auditLog).orderBy(desc(schema.auditLog.createdAt)).limit(300), adminNames()]);
  const who = (id: number | null) => admins.find((a) => a.id === id)?.name ?? "System";
  return (
    <>
      <div className="adm-top"><div><h1>Activity log</h1><p>The last 300 changes made in this admin panel.</p></div></div>
      {rows.length ? (
        <div className="atbl-wrap">
          <table className="atbl">
            <thead><tr><th>When</th><th>Who</th><th>What</th><th>On</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td className="sub">{fmtDT(r.createdAt)}</td><td>{who(r.adminId)}</td><td>{r.action}</td><td className="sub mono" style={{ fontSize: 12 }}>{r.target}</td></tr>)}</tbody>
          </table>
        </div>
      ) : <div className="empty-a">Nothing yet.</div>}
    </>
  );
}
