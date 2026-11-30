import Script from "next/script";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Reveal from "@/components/site/Reveal";
import { getSite, getPricing } from "@/lib/content";
import "../site-extra.css";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, pricing] = await Promise.all([getSite(), getPricing()]);
  // Settings for the Hausi agent: bookings go into Admin → Requests, prices follow Admin → Prices
  const cfg = { api: "/api/enquiry", cleanUrls: true, contactEmail: site.contactEmail, pricing };
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header site={site} />
      <main id="main">{children}</main>
      <Footer site={site} />
      <Reveal />
      <script dangerouslySetInnerHTML={{ __html: `window.SH_CONFIG=${JSON.stringify(cfg).replace(/</g, "\\u003c")};` }} />
      <Script src="/assets/nav.js" strategy="afterInteractive" />
      <Script src="/assets/agent.js" strategy="afterInteractive" />
    </>
  );
}
