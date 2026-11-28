import Link from "next/link";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Reveal from "@/components/site/Reveal";
import AskHausi from "@/components/site/AskHausi";
import { getSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {site.promoOn && site.promoText && (
        <div className="promo"><div className="wrap"><span>{site.promoText}</span><Link href="/pricing">See plans →</Link></div></div>
      )}
      <Header loginUrl={site.crmLoginUrl} />
      <main id="main">{children}</main>
      <Footer site={site} />
      <AskHausi />
      <Reveal />
    </>
  );
}
