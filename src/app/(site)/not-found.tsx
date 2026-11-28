import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sec nf">
      <div className="wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <img src="/img/hausi-shrug.webp" alt="" style={{ width: 180 }} />
        <h1 className="h2">This page has moved out.</h1>
        <p className="muted" style={{ margin: 0 }}>We couldn&apos;t find that page. Try the home page or ask us.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}><Link className="btn btn-vio" href="/">Go home</Link><Link className="btn btn-light" href="/contact">Contact us</Link></div>
      </div>
    </section>
  );
}
