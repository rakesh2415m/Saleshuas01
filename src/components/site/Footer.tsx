import Link from "next/link";
import { PRODUCTS, COMPANY, RESOURCES, LEGAL } from "@/lib/nav";
import type { SiteSettings } from "@/lib/site";

export default function Footer({ site }: { site: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="wrap">
        <div>
          <b style={{ fontSize: 22, letterSpacing: "-.04em" }}>saleshaus</b>
          The CRM for Indian real estate builders.
          <br />
          <br />
          <span>{site.address}</span>
          {site.contactEmail && (<><br /><span>{site.contactEmail}</span></>)}
          {site.salesPhone && (<><br /><span>{site.salesPhone}</span></>)}
        </div>
        <div>
          <b>Products</b>
          {PRODUCTS.map((p) => <Link key={p.href} href={p.href}>{p.title.replace("Saleshaus ", "")}</Link>)}
          <Link href="/brokers">For brokers</Link>
          <Link href="/pricing">Pricing</Link>
        </div>
        <div>
          <b>Company</b>
          {COMPANY.map((p) => <Link key={p.href} href={p.href}>{p.title}</Link>)}
          {RESOURCES.slice(0, 3).map((p) => <Link key={p.href} href={p.href}>{p.title}</Link>)}
        </div>
        <div>
          <b>Trust</b>
          <Link href="/security">Security</Link>
          {LEGAL.map((p) => <Link key={p.href} href={p.href}>{p.title}</Link>)}
        </div>
        <div className="legal">
          <span>© {year} Saleshaus Private Limited</span>
          <span style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            {site.linkedin && <a href={site.linkedin} style={{ display: "inline" }}>LinkedIn</a>}
            {site.instagram && <a href={site.instagram} style={{ display: "inline" }}>Instagram</a>}
            {site.youtube && <a href={site.youtube} style={{ display: "inline" }}>YouTube</a>}
            <span>All prices in Indian rupees.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
