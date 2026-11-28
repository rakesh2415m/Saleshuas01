import Link from "next/link";

export default function NotFound() {
  return (
    <main className="sec nf">
      <div className="wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <img src="/img/hausi-shrug.webp" alt="" style={{ width: 180 }} />
        <h1 className="h2">Page not found</h1>
        <Link className="btn btn-vio" href="/">Go to the home page</Link>
      </div>
    </main>
  );
}
