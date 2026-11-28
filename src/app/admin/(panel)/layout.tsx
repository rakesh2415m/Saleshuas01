import { count, eq, and } from "drizzle-orm";
import { can, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import NavLink from "../NavLink";
import { logout } from "../actions/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(schema.enquiries).where(and(eq(schema.enquiries.status, "new")));
  return (
    <div className="adm">
      <aside className="adm-side" aria-label="Admin">
        <a className="brand" href="/admin">saleshaus</a>
        <span className="sub">Website admin</span>
        <NavLink href="/admin">Dashboard</NavLink>
        {can.requests(me.role) && <NavLink href="/admin/requests" count={n}>Requests</NavLink>}
        {can.content(me.role) && (
          <>
            <span className="grp">Content</span>
            <NavLink href="/admin/posts/blog">Blog</NavLink>
            <NavLink href="/admin/posts/story">Customer stories</NavLink>
            <NavLink href="/admin/faqs">FAQs</NavLink>
            <NavLink href="/admin/jobs">Jobs</NavLink>
            <NavLink href="/admin/logos">Logos</NavLink>
          </>
        )}
        {(can.prices(me.role) || can.settings(me.role)) && <span className="grp">Business</span>}
        {can.prices(me.role) && <NavLink href="/admin/prices">Prices</NavLink>}
        {can.settings(me.role) && <NavLink href="/admin/settings">Settings</NavLink>}
        {can.team(me.role) && <NavLink href="/admin/team">Team</NavLink>}
        {can.team(me.role) && <NavLink href="/admin/activity">Activity log</NavLink>}
        <div className="me">
          <span>{me.name} · {me.role}</span>
          <a href="/admin/account">My account</a>
          <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
          <form action={logout}><button type="submit">Sign out</button></form>
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
