import { FOOTER_HTML } from "./chrome";
import type { SiteSettings } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Footer shared with the GitHub site (see chrome.ts), filled with Admin → Settings. */
export default function Footer({ site }: { site: SiteSettings }) {
  let html = FOOTER_HTML
    .replace("<span>Bengaluru, India</span>", `<span>${esc(site.address)}</span>`)
    .replace("<br><span>[YOUR EMAIL]</span>", site.contactEmail ? `<br><span>${esc(site.contactEmail)}</span>` : "")
    .replace("<br><span>[YOUR PHONE]</span>", site.salesPhone ? `<br><span>${esc(site.salesPhone)}</span>` : "")
    .replace(/© \d{4}/, `© ${new Date().getFullYear()}`);
  const social: Record<string, string> = { linkedin: site.linkedin, instagram: site.instagram, youtube: site.youtube, facebook: "", x: "" };
  html = html.replace(/<a href="#(linkedin|instagram|youtube|facebook|x)">([^<]*)<\/a>/g, (_m, k: string, label: string) =>
    social[k] ? `<a href="${esc(social[k])}" rel="noopener">${label}</a>` : "");
  html = html.replace('<span class="social-row"></span>', "");
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
