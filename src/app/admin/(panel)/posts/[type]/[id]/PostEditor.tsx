"use client";
import { startTransition, useActionState, useState } from "react";
import { previewMarkdown, savePost } from "../../../../actions/content";
import type { StoryMeta } from "@/lib/db/schema";

type Post = { id: number; slug: string; title: string; excerpt: string; body: string; coverUrl: string | null; author: string | null; tags: string[]; meta: StoryMeta; published: boolean };

export default function PostEditor({ type, post }: { type: "blog" | "story"; post: Post | null }) {
  const [state, run, pending] = useActionState(savePost, undefined);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [body, setBody] = useState(post?.body ?? "");
  const [html, setHtml] = useState("");
  const m = post?.meta ?? {};
  const showPreview = async () => { setTab("preview"); setHtml(await previewMarkdown(body)); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => run(fd)); }} className="af">
      {state?.ok && <div className="flash ok" role="status" style={{ margin: 0 }}>{state.ok}</div>}
      {state?.error && <div className="flash err" role="alert" style={{ margin: 0 }}>{state.error}</div>}
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <input type="hidden" name="type" value={type} />
      <div className="det">
        <div className="adm-card af">
          <label>Title<input name="title" defaultValue={post?.title} required maxLength={200} /></label>
          <label>Short summary <span className="h">Shown on cards and in Google results</span><textarea name="excerpt" defaultValue={post?.excerpt} maxLength={400} style={{ minHeight: 70, fontFamily: "inherit", fontSize: 15 }} /></label>
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" className={`btn btn-xs ${tab === "write" ? "btn-vio" : "btn-ghost-d"}`} onClick={() => setTab("write")}>Write</button>
            <button type="button" className={`btn btn-xs ${tab === "preview" ? "btn-vio" : "btn-ghost-d"}`} onClick={showPreview}>Preview</button>
          </div>
          <label style={{ display: tab === "write" ? "flex" : "none" }}>
            Text <span className="h">Markdown: ## heading, **bold**, - list, [link](https://…)</span>
            <textarea className="prose-in" name="body" value={body} onChange={(e) => setBody(e.target.value)} />
          </label>
          {tab === "preview" && <div className="preview prose" style={{ fontSize: 16 }} dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="adm-card af">
            <label className="inline"><input type="checkbox" name="published" defaultChecked={post?.published} />Published (live on the website)</label>
            <label>Web address <span className="h">Leave empty to make one from the title</span><input name="slug" defaultValue={post?.slug} placeholder="how-to-stop-losing-leads" /></label>
            <label>Author<input name="author" defaultValue={post?.author ?? "Saleshaus team"} /></label>
            <label>Tags <span className="h">Separate with commas</span><input name="tags" defaultValue={post?.tags.join(", ")} /></label>
          </div>
          <div className="adm-card af">
            <h2 style={{ margin: 0 }}>Cover image</h2>
            {post?.coverUrl && <><img src={post.coverUrl} alt="" style={{ borderRadius: 10, maxHeight: 160, objectFit: "cover" }} /><label className="inline"><input type="checkbox" name="removeCover" />Remove this image</label></>}
            <input type="hidden" name="coverUrl" value={post?.coverUrl ?? ""} />
            <label>Upload <span className="h">PNG, JPG or WebP, up to 2 MB, 1600×900 is ideal</span><input type="file" name="cover" accept="image/png,image/jpeg,image/webp" /></label>
          </div>
          {type === "story" && (
            <div className="adm-card af">
              <h2 style={{ margin: 0 }}>Story details</h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Use only facts and quotes your customer has approved in writing.</p>
              <div className="row"><label>Company<input name="company" defaultValue={m.company} /></label><label>City<input name="city" defaultValue={m.city} /></label></div>
              <label>Company logo URL<input name="logoUrl" defaultValue={m.logoUrl} placeholder="Upload it in Logos and paste its address" /></label>
              <label>Quote<textarea name="quote" defaultValue={m.quote} style={{ minHeight: 70, fontFamily: "inherit", fontSize: 15 }} /></label>
              <label>Quote by<input name="quoteBy" defaultValue={m.quoteBy} placeholder="Name, role" /></label>
              {[1, 2, 3].map((i) => (
                <div className="row" key={i}><label>Result {i}<input name={`rv${i}`} defaultValue={m.results?.[i - 1]?.value} placeholder="2×" /></label><label>Means<input name={`rl${i}`} defaultValue={m.results?.[i - 1]?.label} placeholder="more site visits" /></label></div>
              ))}
            </div>
          )}
          <button className="btn btn-vio" type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </form>
  );
}
