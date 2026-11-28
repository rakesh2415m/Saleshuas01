"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PRODUCTS, RESOURCES, COMPANY } from "@/lib/nav";

type Item = { href: string; title: string; sub: string; icon: string };

function Caret() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Drop({ id, label, items, open, setOpen }: { id: string; label: string; items: Item[]; open: string | null; setOpen: (v: string | null) => void }) {
  const isOpen = open === id;
  return (
    <div className={`dd${isOpen ? " open" : ""}`}>
      <button type="button" aria-expanded={isOpen} aria-controls={`dd-${id}`} onClick={() => setOpen(isOpen ? null : id)}>
        {label}
        <Caret />
      </button>
      <div className="dd-menu" id={`dd-${id}`}>
        {items.map((it) => (
          <Link key={it.href} href={it.href} onClick={() => setOpen(null)}>
            <img src={`/img/${it.icon}.webp`} alt="" width={40} height={40} />
            <span>
              <b>{it.title}</b>
              <small>{it.sub}</small>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Header({ loginUrl }: { loginUrl: string }) {
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const path = usePathname();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenu(false);
    setOpen(null);
  }, [path]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMenu(false);
      }
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const cur = (h: string) => (path === h || path.startsWith(h + "/") ? "cur" : undefined);

  return (
    <header className="top" ref={ref}>
      <div className="wrap">
        <Link className="logo" href="/">saleshaus</Link>
        <nav className={`nav${menu ? " open" : ""}`} id="mainNav" aria-label="Main">
          <Drop id="products" label="Products" items={PRODUCTS} open={open} setOpen={setOpen} />
          <Link href="/pricing" className={cur("/pricing")}>Pricing</Link>
          <Link href="/brokers" className={cur("/brokers")}>For brokers</Link>
          <Drop id="resources" label="Resources" items={RESOURCES} open={open} setOpen={setOpen} />
          <Drop id="company" label="Company" items={COMPANY} open={open} setOpen={setOpen} />
          <a className="m-only" href={loginUrl}>Log in to Saleshaus</a>
        </nav>
        <div className="hdr-cta">
          <a className="login" href={loginUrl}>Log in</a>
          <Link className="btn btn-vio" href="/demo">Book a demo</Link>
          <button className="menu-btn" type="button" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="mainNav" onClick={() => setMenu(!menu)}>
            {menu ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}
