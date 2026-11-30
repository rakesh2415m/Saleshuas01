import { HEADER_HTML } from "./chrome";
import type { SiteSettings } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Offer ribbon, header with menus, and the phone menu. The markup is shared with the GitHub site
 *  (see chrome.ts); menus, the phone menu and the ribbon's close button are run by /assets/nav.js. */
export default function Header({ site }: { site: SiteSettings }) {
  let html = HEADER_HTML.split('href="#login"').join(`href="${esc(site.crmLoginUrl || "#")}"`);
  if (!site.promoOn) {
    html = html.slice(html.indexOf("<header"));
  } else if (site.promoText) {
    const [lead, ...rest] = site.promoText.split(":");
    const text = rest.length ? `<b>${esc(lead)}:</b>${esc(rest.join(":"))}` : esc(site.promoText);
    html = html.replace(/(<span><svg class="ai-sp"[\s\S]*?<\/svg>)<b>[\s\S]*?<\/span>/, `$1${text}</span>`);
  }
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
