"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children, count }: { href: string; children: React.ReactNode; count?: number }) {
  const p = usePathname();
  const on = href === "/admin" ? p === "/admin" : p.startsWith(href);
  return (
    <Link className={`it${on ? " on" : ""}`} href={href} aria-current={on ? "page" : undefined}>
      <span>{children}</span>
      {count ? <span className="count">{count}</span> : null}
    </Link>
  );
}
