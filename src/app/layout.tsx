import type { Metadata, Viewport } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/dm-sans/800.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./base.css";
import "./site.css";


const site = process.env.SITE_URL || "https://www.saleshaus.in";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Saleshaus: Sales and Post-Sales CRM for real estate builders", template: "%s · Saleshaus" },
  description: "The Sales and Post-Sales CRM made for Indian real estate builders. Leads, site visits, bookings, KYC, demands and handover, with Hausi AI built in.",
  openGraph: { type: "website", siteName: "Saleshaus", images: ["/img/hausi-wave.webp"] },
  icons: { icon: [{ url: "/img/favicon.ico", sizes: "any" }, { url: "/img/favicon.svg", type: "image/svg+xml" }], apple: "/img/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0B0920", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* hide the offer ribbon before the page paints if the visitor closed it earlier */}
        <script dangerouslySetInnerHTML={{ __html: 'try{if(localStorage.getItem("sh_promo_closed"))document.documentElement.classList.add("no-promo")}catch(e){}try{if(sessionStorage.getItem("sh_intro"))document.documentElement.classList.add("no-intro");sessionStorage.setItem("sh_intro","1")}catch(e){}' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
