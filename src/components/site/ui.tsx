import Link from "next/link";
import type { ReactNode } from "react";

export const img = (name: string) => `/img/${name}.webp`;

export function PageHero({
  eyebrow, title, sub, art, artSmall, ctas = true, center, crumb, children,
}: {
  eyebrow: string; title: ReactNode; sub?: ReactNode; art?: string; artSmall?: string; ctas?: boolean | ReactNode; center?: boolean; crumb?: { href: string; label: string }[]; children?: ReactNode;
}) {
  return (
    <section className={`phero${center || !art ? " center" : ""}`}>
      <div className="wrap">
        <div className="txt">
          {crumb && (
            <nav className="crumb" aria-label="Breadcrumb">
              {crumb.map((c, i) => (<span key={c.href}>{i > 0 && "/ "}<Link href={c.href}>{c.label}</Link></span>))}
            </nav>
          )}
          <span className="eyebrow rv" style={{ color: "#B7B0FF" }}>{eyebrow}</span>
          <h1 className="rv">{title}</h1>
          {sub && <p className="sub rv">{sub}</p>}
          {ctas === true ? (
            <div className="ctas rv">
              <Link className="btn btn-vio" href="/demo">Book a free demo</Link>
              <Link className="btn btn-ghost" href="/pricing">See pricing</Link>
            </div>
          ) : ctas || null}
          {children}
        </div>
        {art && (
          <div className="art rv" aria-hidden="true">
            <img src={img(art)} alt="" />
            {artSmall && <img className="sm" src={img(artSmall)} alt="" style={{ right: "4%", top: "6%" }} />}
          </div>
        )}
      </div>
      <div className="rainbow" />
    </section>
  );
}

export function SecHead({ eyebrow, title, lead, center, children }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; center?: boolean; children?: ReactNode }) {
  return (
    <div className={`sec-head${center ? " c" : ""}${children ? " row" : ""}`}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 760 }}>
        {eyebrow && <span className="eyebrow rv">{eyebrow}</span>}
        <h2 className="h2 rv">{title}</h2>
        {lead && <p className="lead rv">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

export function Feature({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className="ic rv">
      <img src={img(icon)} alt="" />
      <b>{title}</b>
      <span>{children}</span>
    </div>
  );
}

export function Split({ eyebrow, title, text, points, media, rev, link }: {
  eyebrow?: string; title: ReactNode; text: ReactNode; points?: { icon: string; text: ReactNode }[]; media: ReactNode; rev?: boolean; link?: { href: string; label: string };
}) {
  return (
    <div className={`split${rev ? " rev" : ""}`}>
      <div className="media rv">{media}</div>
      <div className="txt">
        {eyebrow && <span className="eyebrow rv">{eyebrow}</span>}
        <h3 className="block-h rv" style={{ fontSize: "clamp(28px,3.4vw,42px)", lineHeight: 1.06, letterSpacing: "-.035em", fontWeight: 700 }}>{title}</h3>
        <p className="rv">{text}</p>
        {points && (
          <ul className="rv" style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {points.map((p, i) => (
              <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <img src={img(p.icon)} alt="" style={{ width: 34, height: 34, flex: "none", marginTop: -4 }} />
                <span>{p.text}</span>
              </li>
            ))}
          </ul>
        )}
        {link && <Link className="explore rv" href={link.href}>{link.label} <span>→</span></Link>}
      </div>
    </div>
  );
}

export function CtaBand({ title = "Your next project, sold out.", sub = "We'll show you Saleshaus with your own projects and inventory.", eyebrow = "Free 30-minute demo", stage = false }: { title?: string; sub?: string; eyebrow?: string; stage?: boolean }) {
  return (
    <section className={`cta slim${stage ? "" : " plain"}`} aria-label="Book a demo">
      <div className="wrap">
        <span className="eyebrow" style={{ color: "#B7B0FF" }}>{eyebrow}</span>
        <h2>{title}</h2>
        <p>{sub}</p>
        <div className="contact">
          <Link className="btn btn-vio" href="/demo">Book a free demo</Link>
          <Link className="btn btn-ghost" href="/contact">Talk to sales</Link>
        </div>
        {stage && <div className="cta-stage" aria-hidden="true">
          <div className="o" style={{ left: "6%", top: "30%" }}><img src={img("i3d-key")} alt="" /></div>
          <div className="o" style={{ left: "22%", top: 0 }}><img src={img("i3d-calendar")} alt="" style={{ animationDelay: "-1s" }} /></div>
          <div className="o" style={{ right: "22%", top: "2%" }}><img src={img("i3d-doc")} alt="" style={{ animationDelay: "-2s" }} /></div>
          <div className="o" style={{ right: "6%", top: "34%" }}><img src={img("i3d-coin")} alt="" style={{ animationDelay: "-3s" }} /></div>
          <img className="m" src={img("hausi-celebrate")} alt="" />
        </div>}
      </div>
    </section>
  );
}

export function FaqList({ items, openFirst }: { items: { id: number; question: string; answer: string }[]; openFirst?: boolean }) {
  return (
    <div className="faq-list">
      {items.map((f, i) => (
        <details key={f.id} id={`faq-${f.id}`} open={openFirst && i === 0}>
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function Chk({ items }: { items: ReactNode[] }) {
  return <ul className="chk">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}
