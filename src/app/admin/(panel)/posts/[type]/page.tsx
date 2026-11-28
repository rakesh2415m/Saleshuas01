import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { fmtDate } from "@/lib/markdown";

export const metadata = { title: "Posts" };

export default async function PostsPage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ deleted?: string }> }) {
  await requireAdmin(can.content);
  const { type } = await params;
  if (type !== "blog" && type !== "story") notFound();
  const { deleted } = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.posts).where(eq(schema.posts.type, type)).orderBy(desc(schema.posts.updatedAt));
  const label = type === "blog" ? "Blog" : "Customer stories";
  return (
    <>
      <div className="adm-top">
        <div><h1>{label}</h1><p>{type === "blog" ? "Articles shown on /blog." : "Stories shown on /customers. Publish only real stories your customer has approved."}</p></div>
        <Link className="btn btn-vio" href={`/admin/posts/${type}/new`}>{type === "blog" ? "New article" : "New story"}</Link>
      </div>
      {deleted && <div className="flash ok">Deleted.</div>}
      {rows.length ? (
        <div className="atbl-wrap">
          <table className="atbl">
            <thead><tr><th>Title</th><th>Status</th><th>Published</th><th>Last edited</th><th></th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td><Link className="rl" href={`/admin/posts/${type}/${p.id}`}>{p.title}</Link><div className="sub">/{type === "blog" ? "blog" : "customers"}/{p.slug}</div></td>
                  <td>{p.published ? <span className="st green">Live</span> : <span className="st gray">Draft</span>}</td>
                  <td className="sub">{fmtDate(p.publishedAt) || "—"}</td>
                  <td className="sub">{fmtDate(p.updatedAt)}</td>
                  <td>{p.published && <a className="btn btn-ghost-d btn-xs" href={`/${type === "blog" ? "blog" : "customers"}/${p.slug}`} target="_blank" rel="noreferrer">View ↗</a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-a">Nothing here yet.</div>
      )}
    </>
  );
}
