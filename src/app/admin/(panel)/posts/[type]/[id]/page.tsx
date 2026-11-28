import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { deletePost } from "../../../../actions/content";
import PostEditor from "./PostEditor";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: { params: Promise<{ type: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin(can.content);
  const { type, id } = await params;
  const { saved } = await searchParams;
  if (type !== "blog" && type !== "story") notFound();
  let post = null;
  if (id !== "new") {
    const db = await getDb();
    [post] = await db.select().from(schema.posts).where(eq(schema.posts.id, Number(id)));
    if (!post || post.type !== type) notFound();
  }
  const base = type === "blog" ? "blog" : "customers";
  return (
    <>
      <div className="adm-top">
        <div>
          <p style={{ margin: "0 0 6px" }}><Link href={`/admin/posts/${type}`}>← {type === "blog" ? "Blog" : "Customer stories"}</Link></p>
          <h1>{post ? post.title : type === "blog" ? "New article" : "New customer story"}</h1>
        </div>
        {post?.published && <a className="btn btn-ghost-d" href={`/${base}/${post.slug}`} target="_blank" rel="noreferrer">View on website ↗</a>}
      </div>
      {saved && <div className="flash ok">Saved.</div>}
      <PostEditor type={type} post={post ? { id: post.id, slug: post.slug, title: post.title, excerpt: post.excerpt, body: post.body, coverUrl: post.coverUrl, author: post.author, tags: post.tags, meta: post.meta, published: post.published } : null} />
      {post && (
        <details className="adm-card" style={{ marginTop: 16 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Delete this {type === "blog" ? "article" : "story"}</summary>
          <form action={deletePost} className="af" style={{ marginTop: 12 }}>
            <input type="hidden" name="id" value={post.id} /><input type="hidden" name="type" value={type} />
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>This removes it from the website permanently. To hide it for now, untick &quot;Published&quot; instead.</p>
            <label className="inline"><input type="checkbox" name="confirm" value="yes" required />Yes, delete it permanently</label>
            <div className="actions"><button className="btn btn-danger" type="submit">Delete</button></div>
          </form>
        </details>
      )}
    </>
  );
}
