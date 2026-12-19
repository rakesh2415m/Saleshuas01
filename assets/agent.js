/* Hausi Agent: the Saleshaus website assistant.
   Answers from the website's own content (pricing, FAQs, products), picks a plan, books demos.
   To switch on a real AI model later, set AGENT_ENDPOINT to your backend (for example AWS Lambda + Bedrock).
   The backend receives {message, history, page} as JSON and returns {reply: "text"}. Never put an API key here. */
(function () {
  var AGENT_ENDPOINT = "";                 // e.g. "https://xxxx.lambda-url.ap-south-1.on.aws/" (leave empty to answer from the website)
  var CONTACT_EMAIL = "sales@saleshauscrm.com";                  // same as assets/site.js
  var FORM_ENDPOINT = "";                  // same as assets/site.js
  /* A page can override these with window.SH_CONFIG = { api, contactEmail, agentEndpoint, cleanUrls, pricing }.
     The Next.js site sets it so chat bookings go into the admin panel and prices follow Admin → Prices. */
  var CFG = window.SH_CONFIG || {};
  if (CFG.contactEmail) CONTACT_EMAIL = CFG.contactEmail;
  if (CFG.agentEndpoint) AGENT_ENDPOINT = CFG.agentEndpoint;
  var API = CFG.api || "";
  /* links work from any page: on GitHub Pages they are relative to the site folder, on the Next.js site they are clean routes */
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/assets\/agent\.js.*$/, "");
  var LEGAL = { "privacy.html": 1, "terms.html": 1, "refunds.html": 1, "cookies.html": 1 };
  var U = function (p) {
    if (!CFG.cleanUrls) return BASE + p;
    var m = p.match(/^([^#?]*)(.*)$/), f = m[1], rest = m[2];
    if (/^img\//.test(f)) return "/" + f + rest;
    if (f === "index.html") return "/" + rest;
    if (LEGAL[f]) return "/legal/" + f.replace(".html", "") + rest;
    return "/" + f.replace(/\.html$/, "") + rest;
  };

  var MARK = '<svg aria-hidden="true" viewBox="-10 -10 20 20"><path d="M0 -9C1 -2.5 2.5 -1 9 0C2.5 1 1 2.5 0 9C-1 2.5 -2.5 1 -9 0C-2.5 -1 -1 -2.5 0 -9Z" fill="#F5B53F"/></svg>';
  var BIG = '<svg aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#0B0920"/><g transform="translate(24 24) scale(1.45)"><path d="M0 -9C1 -2.5 2.5 -1 9 0C2.5 1 1 2.5 0 9C-1 2.5 -2.5 1 -9 0C-2.5 -1 -1 -2.5 0 -9Z" fill="#F5B53F"/></g></svg>';
  var SPARK = '<svg class="ai-sp" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4Q11.62 11.38 19 13Q11.62 14.62 10 22Q8.38 14.62 1 13Q8.38 11.38 10 4Z" fill="#F06BA8"/><path d="M20.5 1.0Q21.13 3.87 24.0 4.5Q21.13 5.13 20.5 8.0Q19.87 5.13 17.0 4.5Q19.87 3.87 20.5 1.0Z" fill="#FFC24B"/></svg>', SPARKW = '<svg class="ai-sp" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4Q11.62 11.38 19 13Q11.62 14.62 10 22Q8.38 14.62 1 13Q8.38 11.38 10 4Z" fill="currentColor"/><path d="M20.5 1.0Q21.13 3.87 24.0 4.5Q21.13 5.13 20.5 8.0Q19.87 5.13 17.0 4.5Q19.87 3.87 20.5 1.0Z" fill="#FFD36B"/></svg>';
  window.HAUSI_MARK = MARK; window.HAUSI_FACE = BIG;

  var P = {
    minUsers: 8, minBoth: 15, tiers: [[8, 19, 2399], [20, 49, 2199], [50, 1e9, 1999]],
    founding: { one: 1899, cp: 3499 }, cp: 4999, onboarding: 19999, broker: 1899, qOff: 5, yMonths: 10
  };
  if (CFG.pricing && CFG.pricing.tiers) {
    var cp_ = CFG.pricing;
    P.minUsers = cp_.minUsers || 8;
    P.tiers = cp_.tiers.map(function (t) { return [t.min, t.max == null ? 1e9 : t.max, t.close]; });
    P.founding = { one: cp_.founding.close, cp: cp_.founding.channelPartners };
    P.cp = cp_.channelPartners; P.onboarding = cp_.onboarding; P.broker = cp_.founding.close;
    P.qOff = cp_.quarterlyDiscount == null ? 5 : cp_.quarterlyDiscount; P.yMonths = cp_.yearlyMonthsCharged || 10;
  }
  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- knowledge from the website ---------- */
  var L = function (href, t) { return '<a href="' + U(href) + '">' + t + "</a>"; };
  var KB = [
    { k: ["\\bhi\\b", "hello", "\\bhey\\b", "namaste", "good (morning|evening|afternoon)"], a: "Hi! I'm Hausi. I can explain plans and prices, help you pick the right one, or book a demo with your own project.", c: ["Help me pick a plan", "Book a demo", "What is the founding offer?"] },
    { k: ["thank", "\\bok\\b", "okay", "great", "cool", "perfect"], a: "Happy to help. Anything else about Saleshaus?", c: ["Book a demo", "See pricing"] },
    { k: ["quarter", "yearly", "annual", "monthly", "billing", "pay (every|per)"], a: "You can pay <b>monthly</b>, <b>quarterly with 5% off</b>, or <b>yearly: pay for 10 months, get 12</b>.", c: ["Show me the prices", "Help me pick a plan"] },
    { k: ["lakh", "100000", "1,00,000", "extra leads?", "leads? limit", "how many leads", "unlimited leads", "per lead", "(charge|pay|cost|price).*\\bleads?\\b"], a: "<b>Leads are unlimited</b>, with no charge per lead. Call recordings are kept for up to 1 year.", c: ["Show me the prices"] },
    { k: ["founding", "offer", "discount", "\\bdeal", "early bird", "launch"], a: "<b>Founding offer:</b> you pay <b>₹1,899 per user</b> for the Sales CRM or the Post-Sales CRM, at any team size, <b>locked for 2 years</b>. Each portal is ₹3,499 a month instead of ₹4,999.", c: ["Book a demo", "Help me pick a plan"] },
    { k: ["price", "pricing", "cost", "how much", "kitna", "\\bplans?\\b", "per user", "charges?", "\\bfees?\\b", "expensive", "cheap", "rate"], a: "The Sales CRM and the Post-Sales CRM cost the same per user:<table class=\"hz-t\"><tr><th>Team</th><th>Per user a month</th></tr><tr><td>8–19</td><td>₹2,399</td></tr><tr><td>20–49</td><td>₹2,199</td></tr><tr><td>50+</td><td>₹1,999</td></tr><tr><td><b>Founding</b></td><td><b>₹1,899</b></td></tr></table>Minimum 8 users for one CRM, 15 in all for both. Admins open both at no extra cost. Add-ons: the channel partner portal with Close, and the customer portal with Keys, ₹4,999 a month each (founding ₹3,499). Implementation is paid once, by number of projects. Tell me your team size and I'll work out the total.", c: ["Price for 15 users", "Help me pick a plan", "Open the calculator"] },
    { k: ["minimum", "min(imum)? users", "small team", "fewer", "only (2|3|4) "], a: "The Sales CRM or the Post-Sales CRM alone starts at <b>8 users</b>. Both together start at <b>15 users in all</b>. A smaller team can start too: it pays for the minimum. Broker firms start at 3 users.", c: ["Show me the prices"] },
    { k: ["set ?up", "onboard", "implement", "training", "how long", "go live", "import", "excel", "migrat", "\\bcsv"], a: "Setup usually takes <b>2 to 3 weeks</b>: your projects, units, old leads and team training. Implementation is paid once: <b>₹19,999</b> for 1 project, ₹49,999 for 2–3, ₹79,999 for 4–6 and ₹99,999 for 7 or more. Add projects later and you pay only the difference.", c: ["Book a demo"] },
    { k: ["99acres", "magic ?bricks", "housing", "facebook", "instagram", "google ads", "portal leads?", "lead sources?", "integrat", "website form", "walk.?in"], a: "Leads come in automatically from <b>99acres, MagicBricks, Housing.com</b>, Facebook and Instagram lead ads, Google Ads, your website forms, Saleshaus landing pages, walk-ins and channel partners, all in one list.", c: ["How fast do leads get assigned?", "Book a demo"] },
    { k: ["credit", "wallet", "top.?up", "recharge"], a: "Hausi AI and Saleshaus emails use prepaid credits: <b>1 credit = ₹1</b>. Packs: ₹2,000, ₹5,000 (+5%), ₹10,000 (+10%), ₹25,000 (+15%). Every builder gets <b>500 free credits</b>. WhatsApp and SMS go through your own providers and cost nothing on Saleshaus.", c: ["What can Hausi AI do?"] },
    { k: ["what can hausi", "hausi ai", "\\bai\\b", "artificial", "draft", "summar", "call review", "coaching", "lead scor"], a: "Hausi AI drafts WhatsApp and email replies, summarises calls, scores leads, matches buyers to units and builds reports from a plain question. " + L("hausi-ai.html", "See Hausi AI") + ".", c: ["Which languages?", "How do credits work?"] },
    { k: ["language", "hindi", "hinglish", "kannada", "tamil", "telugu", "marathi"], a: "Hausi writes in <b>English, Hindi, Hinglish, Kannada, Tamil, Telugu and Marathi</b>. It understands calls in English, Hindi, Kannada, Tamil and Telugu.", c: [] },
    { k: ["secur", "\\bsafe", "\\bdata\\b", "stored", "server", "\\baws\\b", "backup", "privacy", "encrypt"], a: "Your data is stored <b>in India, on AWS in Mumbai</b>, with encrypted backups, and never shared with other builders. You can export all of it at any time. " + L("security.html", "Security details") + ".", c: ["Who can see KYC documents?"] },
    { k: ["kyc", "aadha+r", "\\bpan\\b", "documents?", "who can see"], a: "KYC is encrypted, and only the roles you allow can open it. Every view and download is logged. Hausi never sees customer documents: PAN, Aadhaar, card and bank numbers are masked first.", c: [] },
    { k: ["channel partner", "\\bcps?\\b", "partner portal", "commission", "brokerage"], a: "The <b>channel partner portal</b> gives your brokers their own login: they register leads, you approve duplicates, set protection days and track commissions. <b>₹4,999 a month</b> (founding ₹3,499), with unlimited partners. It is an add-on for Close, and partner logins are free. " + L("channel-partners.html", "See how it works") + ".", c: ["Book a demo"] },
    { k: ["broker", "\\bagent", "realtor", "\\bfirm"], a: "Channel partner and broker firms get the <b>same Sales CRM at the same price as builders</b>: ₹2,399 per user a month, founding <b>₹1,899</b>, minimum 3 users. It adds projects from many builders, commissions, bills with or without GST, and TDS. " + L("brokers.html", "See the CRM for partners") + ".", c: ["Book a demo"] },
    { k: ["customer portal", "buyer portal", "buyer app", "customers? log ?in"], a: "The <b>customer portal</b> lets your buyers see their unit, payments, receipts, documents and construction progress, and raise requests. It is an add-on for Keys: <b>₹4,999 a month</b> for all your buyers (founding ₹3,499). " + L("customer-portal.html", "See the portal") + ".", c: [] },
    { k: ["post.?sales", "\\bkeys\\b", "collection", "demand letter", "payment schedule", "handover", "possession", "agreement", "registration"], a: "<b>Saleshaus Keys</b> is the Post-Sales CRM: KYC, agreements, stage-wise demand letters, collections and handover. Founding builders pay <b>₹1,899 per user</b>, locked for 2 years. " + L("keys.html", "See Keys") + ".", c: ["Can I buy only Post-Sales?"] },
    { k: ["\\be[- ]?sign(ing|ed|ature)?\\b", "digital sign", "sign online"], a: "E-sign is not part of Saleshaus yet. Keys makes the agreement from your own template, and you can send it and track it.", c: [] },
    { k: ["only post", "buy only", "separately"], a: "Yes. The Sales CRM and the Post-Sales CRM are sold separately and you can add the other any time. Each person uses one of them. Admins open both at no extra cost.", c: [] },
    { k: ["\\bclose\\b", "sales crm", "pipeline", "site visit", "follow.?up", "lead management", "pre.?sales", "assign"], a: "<b>Saleshaus Close</b> is the Sales CRM: every lead in one list, assigned in seconds, follow-up reminders, site visit booking, and owner dashboards for bookings and team performance. " + L("close.html", "See Close") + ".", c: ["Which lead sources connect?", "Book a demo"] },
    { k: ["whatsapp", "\\bsms\\b"], a: "WhatsApp and SMS go through your own providers, so they cost nothing on Saleshaus. Hausi can draft messages in English and five Indian languages.", c: [] },
    { k: ["gst", "\\btax", "invoice"], a: "All prices on the website are <b>before GST</b>. Your invoice shows any tax that applies.", c: [] },
    { k: ["cancel", "refund", "lock.?in", "contract", "export"], a: "You can export all your data at any time. For the details, see the " + L("refunds.html", "refunds and cancellation policy") + ".", c: [] },
    { k: ["sell\\.?do", "leadrat", "leadsquared", "zoho", "kylas", "salesforce", "compar", "better than", "difference", "why saleshaus"], a: "Saleshaus does what a builder sales CRM should, and adds a <b>channel partner portal</b>, a <b>customer portal</b> for buyers, and <b>Hausi AI</b>, all in one place.", c: ["Book a demo", "Show me the prices"] },
    { k: ["job", "career", "hiring", "vacanc", "work (at|with) you"], a: "We're a Bengaluru team. See open roles on the " + L("careers.html", "careers page") + ".", c: [] },
    { k: ["who are you", "about (you|saleshaus)", "company", "founder", "where are you", "bengaluru", "located"], a: "Saleshaus is a Bengaluru company building one place for everything between a buyer's first enquiry and the keys. " + L("company-profile.html", "Company profile") + ".", c: [] },
    { k: ["contact", "e.?mail (id|address)", "phone number", "call you", "address", "reach (you|the team)", "talk to (a )?human", "support"], a: "Write to <b>sales@saleshauscrm.com</b> or use the " + L("contact.html", "contact page") + ", or I can book a demo call for you right here.", c: ["Book a demo"] }
  ];

  /* ---------- DOM ---------- */
  var css = document.createElement("style");
  css.textContent = [
    ".hz-mk{display:inline-block;width:20px;height:20px;flex:none}.hz-mk svg{width:100%;height:100%;display:block}",
    ".hz-agent{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:90;width:400px;height:min(680px,calc(100dvh - 104px));display:flex;flex-direction:column;background:#fff;color:var(--ink,#14122B);border-radius:24px;box-shadow:0 24px 70px rgba(11,9,32,.35),0 0 0 1px rgba(11,9,32,.06);overflow:hidden;font-size:15px;line-height:1.5;transform-origin:bottom right;animation:hzIn .28s cubic-bezier(.2,.9,.2,1)}",
    "@keyframes hzIn{from{opacity:0;transform:translateY(16px) scale(.97)}}",
    ".hz-agent[hidden],.hz-agent [hidden]{display:none!important}",
    ".hz-hd{display:flex;align-items:center;gap:10px;padding:14px 12px 12px 18px;border-bottom:1px solid var(--line,#E7E5F5)}",
    ".hz-hd .hz-mk{width:28px;height:28px}",
    ".hz-hd b{font-size:15px}.hz-hd small{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--vio,#5B4FE9);background:var(--vio-xl,#EEEDFD);border-radius:999px;padding:2px 8px}",
    ".hz-hd .sp{flex:1}",
    ".hz-ib{width:36px;height:36px;border-radius:10px;border:0;background:none;color:var(--ink-2,#4E4B6B);display:grid;place-items:center;cursor:pointer}.hz-ib:hover{background:var(--mist,#F5F4FF)}.hz-ib svg{width:20px;height:20px}",
    ".hz-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 16px 8px;scroll-behavior:smooth}",
    ".hz-hello{display:flex;flex-direction:column;align-items:center;text-align:center;padding:8px 4px 4px}",
    ".hz-hello .big{width:72px;height:72px;filter:drop-shadow(0 10px 14px rgba(91,79,233,.25));animation:hzFloat 4s ease-in-out infinite}",
    "@keyframes hzFloat{50%{transform:translateY(-6px) rotate(-3deg)}}",
    ".hz-hello h2{font-size:28px;line-height:1.2;font-weight:600;margin:14px 0 18px;letter-spacing:-.01em;text-wrap:balance}",
    ".hz-feat{width:100%;display:flex;gap:12px;align-items:flex-start;text-align:left;border:0;border-radius:18px;padding:16px;background:var(--vio,#5B4FE9);color:#fff;cursor:pointer;font:inherit;transition:background .2s,transform .2s}.hz-feat:hover{background:var(--vio-d,#4335D6);transform:translateY(-1px)}",
    ".hz-feat b{display:block;font-size:15px}.hz-feat span{font-size:14px;opacity:.9}.hz-feat i{font-style:normal;font-size:18px;line-height:1.2}",
    ".hz-sug{width:100%;margin-top:10px;background:var(--mist,#F5F4FF);border-radius:18px;padding:4px 14px;text-align:left}",
    ".hz-sug button{width:100%;display:flex;gap:12px;align-items:center;border:0;background:none;padding:12px 2px;font:inherit;font-size:15px;color:var(--ink,#14122B);cursor:pointer;text-align:left}.hz-sug button+button{border-top:1px solid var(--line,#E7E5F5)}.hz-sug button:hover{color:var(--vio,#5B4FE9)}",
    ".hz-sug .hz-ic{width:22px;text-align:center;color:var(--vio,#5B4FE9);font-weight:800;flex:none}",
    ".hz-log{display:flex;flex-direction:column;gap:12px}",
    ".hz-m{max-width:88%;padding:11px 15px;border-radius:18px;word-wrap:break-word}",
    ".hz-m.u{align-self:flex-end;background:var(--vio-xl,#EEEDFD);color:var(--ink,#14122B);border-bottom-right-radius:6px}",
    ".hz-m.b{align-self:flex-start;background:#F3F2F8;border-bottom-left-radius:6px}",
    ".hz-m a{color:var(--vio,#5B4FE9);font-weight:700}",
    ".hz-t{border-collapse:collapse;margin:8px 0;font-size:14px;width:100%}.hz-t th,.hz-t td{text-align:left;padding:5px 8px 5px 0;border-bottom:1px solid var(--line,#E7E5F5)}.hz-t th{font-size:12px;color:var(--ink-3,#7C7998);font-weight:600}",
    ".hz-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:-4px}",
    ".hz-chips button,.hz-chips a{border:1px solid var(--vio-l,#C9C4FA);background:#fff;color:var(--vio-d,#4335D6);border-radius:999px;padding:7px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none}.hz-chips button:hover,.hz-chips a:hover{background:var(--vio-xl,#EEEDFD)}",
    ".hz-dots{display:inline-flex;gap:4px;padding:4px 0}.hz-dots i{width:7px;height:7px;border-radius:50%;background:var(--ink-3,#7C7998);animation:hzDot 1s infinite}.hz-dots i:nth-child(2){animation-delay:.15s}.hz-dots i:nth-child(3){animation-delay:.3s}",
    "@keyframes hzDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}",
    ".hz-card{align-self:stretch;background:#F3F2F8;border-radius:18px;padding:14px}",
    ".hz-q{display:flex;justify-content:space-between;font-size:12px;color:var(--ink-3,#7C7998)}.hz-q button{border:0;background:none;color:var(--ink-3,#7C7998);font:inherit;cursor:pointer}.hz-q button:hover{color:var(--ink,#14122B)}",
    ".hz-card h4{margin:4px 0 8px;font-size:15px}",
    ".hz-bar{height:4px;border-radius:4px;background:var(--line,#E7E5F5);margin-bottom:12px;overflow:hidden}.hz-bar i{display:block;height:100%;background:var(--vio,#5B4FE9);border-radius:4px;transition:width .3s}",
    ".hz-opt{width:100%;display:flex;align-items:center;gap:12px;background:#fff;border:1px solid transparent;border-radius:14px;padding:10px 12px;margin-top:8px;font:inherit;font-size:15px;color:var(--ink,#14122B);cursor:pointer;text-align:left}.hz-opt:hover{border-color:var(--vio-l,#C9C4FA)}",
    ".hz-opt img{width:28px;height:28px;flex:none}.hz-opt span{flex:1}.hz-opt small{display:block;font-size:12px;color:var(--ink-3,#7C7998)}",
    ".hz-opt::after{content:'';width:18px;height:18px;border-radius:50%;border:2px solid var(--ink-3,#7C7998);flex:none;box-sizing:border-box}.hz-opt.on::after{border:6px solid var(--vio,#5B4FE9)}",
    ".hz-res{background:#fff;border-radius:14px;padding:12px;margin:8px 0}.hz-res .pr{font-size:26px;font-weight:800;letter-spacing:-.01em}.hz-res .pr small{font-size:13px;font-weight:600;color:var(--ink-3,#7C7998)}",
    ".hz-res ul{margin:8px 0 0;padding-left:18px;font-size:14px;color:var(--ink-2,#4E4B6B)}",
    ".hz-f{display:grid;gap:8px}.hz-f input{width:100%;box-sizing:border-box;min-height:42px;border:1px solid var(--line,#E7E5F5);border-radius:12px;padding:0 12px;font:inherit;font-size:15px;background:#fff;color:var(--ink,#14122B)}.hz-f input:focus{outline:2px solid var(--vio,#5B4FE9);outline-offset:-1px}",
    ".hz-f .lb{font-size:12px;font-weight:700;color:var(--ink-3,#7C7998);margin-top:4px}",
    ".hz-days,.hz-slots{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.hz-days::-webkit-scrollbar,.hz-slots::-webkit-scrollbar{display:none}.hz-slots{flex-wrap:wrap}",
    ".hz-days button,.hz-slots button{flex:none;border:1px solid var(--line,#E7E5F5);background:#fff;border-radius:12px;padding:7px 10px;font:inherit;font-size:13px;cursor:pointer;color:var(--ink,#14122B);line-height:1.25;text-align:center}.hz-days button b{display:block;font-size:16px}",
    ".hz-days button.on,.hz-slots button.on{background:var(--vio,#5B4FE9);border-color:var(--vio,#5B4FE9);color:#fff}",
    ".hz-go{min-height:44px;border:0;border-radius:12px;background:var(--vio,#5B4FE9);color:#fff;font:inherit;font-weight:700;cursor:pointer;margin-top:6px}.hz-go:hover{background:var(--vio-d,#4335D6)}",
    ".hz-err{color:#C0264B;font-size:13px;min-height:0}",
    ".hz-ok{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;line-height:1.4;color:var(--ink-2,#4E4B6B);margin-top:4px}.hz-ok input{width:16px;height:16px;min-height:0;margin-top:1px;accent-color:var(--vio,#5B4FE9);flex:none}",
    ".hz-in{margin:6px 12px 0;display:flex;align-items:flex-end;gap:8px;padding:6px 6px 6px 16px;border-radius:22px;border:2px solid transparent;background-image:linear-gradient(#fff,#fff),linear-gradient(90deg,var(--vio,#5B4FE9),var(--pink,#F06BA8),var(--sky,#4FA3F7));background-origin:border-box;background-clip:padding-box,border-box}",
    ".hz-in textarea{flex:1;min-width:0;border:0;outline:0;resize:none;font:inherit;font-size:15px;line-height:1.45;padding:7px 0;max-height:120px;background:none;color:var(--ink,#14122B)}",
    ".hz-send{width:36px;height:36px;border-radius:50%;border:0;background:var(--vio,#5B4FE9);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none;transition:opacity .2s}.hz-send:disabled{opacity:.35;cursor:default}.hz-send svg{width:18px;height:18px}",
    ".hz-note{margin:6px 0 10px;text-align:center;font-size:12px;color:var(--ink-3,#7C7998)}",
    ".hz-cf{position:absolute;inset:0;background:rgba(11,9,32,.45);display:grid;place-items:center;padding:20px;z-index:2}.hz-cf[hidden]{display:none}",
    ".hz-cf div{background:#fff;border-radius:22px;padding:22px;text-align:center;max-width:320px}.hz-cf h3{margin:0 0 6px;font-size:18px}.hz-cf p{margin:0 0 16px;font-size:14px;color:var(--ink-2,#4E4B6B)}",
    ".hz-cf .r{display:flex;gap:8px}.hz-cf button{flex:1;min-height:42px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid var(--line,#E7E5F5);background:#fff;color:var(--ink,#14122B)}.hz-cf button.k{background:var(--night,#0B0920);color:#fff;border-color:var(--night,#0B0920)}",
                ".hz-dock{display:none}",
    "@media (max-width:760px){.hz-dock{display:flex;position:fixed;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:80;align-items:center;gap:6px;padding:5px 5px 5px 14px;border-radius:999px;border:1.5px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(90deg,#7B6FFF,#F06BA8,#4FA3F7) border-box;box-shadow:0 12px 30px rgba(11,9,32,.28);transform:translateY(0);transition:transform .3s}.hz-dock.away{transform:translateY(140%)}.askbar,.ask-fab{display:none!important}main,footer{scroll-margin-bottom:80px}footer{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}}",
    ".hz-dock-q{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:0;background:none;font:inherit;font-size:14px;color:var(--ink-2,#4E4B6B);cursor:pointer;text-align:left;padding:0}",
    ".hz-dock-q .hz-mk{width:30px;height:30px}.hz-dock-q .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".hz-dock-go{flex:none;border:0;border-radius:999px;background:var(--vio,#5B4FE9);color:#fff;font:inherit;font-weight:700;font-size:14px;padding:0 16px;height:38px;cursor:pointer}",
    "body.hz-open .hz-dock,body.hz-open .askbar,body.hz-open .ask-fab{visibility:hidden}",
    "@media (max-width:600px){.hz-agent{inset:0;width:auto;height:auto;border-radius:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.hz-hd{padding-left:max(18px,env(safe-area-inset-left,0px))}body.hz-open{overflow:hidden}}",
    ".ai-sp{display:inline-block;width:14px;height:14px;flex:none}",
    ".hz-hd small{display:inline-flex;align-items:center;gap:4px}.hz-hd small .ai-sp{width:12px;height:12px}",
    ".hz-feat i .ai-sp{width:22px;height:22px;display:block}",
    ".hz-think{display:inline-flex;align-items:center;gap:8px}.hz-think .ai-sp{width:18px;height:18px}",
    ".hz-think .ai-sp path,.hz-hello .big svg>path:nth-last-child(-n+2),.hz-dock-q svg>path:nth-last-child(-n+2),.hz-hd .hz-face svg>path:nth-last-child(-n+2){transform-box:fill-box;transform-origin:center;animation:hzTw 2.4s ease-in-out infinite}",
    ".hz-think .ai-sp path:last-child,.hz-hello .big svg>path:last-child,.hz-dock-q svg>path:last-child,.hz-hd .hz-face svg>path:last-child{animation-delay:.8s}",
    ".hz-think .ai-sp path{animation-duration:1.2s}",
    "@keyframes hzTw{0%,100%{transform:scale(1) rotate(0);opacity:1}50%{transform:scale(.55) rotate(45deg);opacity:.75}}",
    ".hz-m.b{position:relative;margin-left:34px;max-width:calc(100% - 34px)}",
    ".hz-chips{margin-left:34px}.hz-res .pr small{white-space:nowrap}",
    ".hz-m.b::before{content:'';position:absolute;left:-34px;bottom:0;width:28px;height:28px;background:var(--hz-face) center/contain no-repeat}",
    ".hz-card{margin-left:34px;align-self:stretch}",
    "@media (prefers-reduced-motion:reduce){.hz-agent svg path{animation:none!important}}",
    "@media (prefers-reduced-motion:reduce){.hz-agent,.hz-hello .big,.hz-dots i{animation:none}}",
    ".ask-pill .hz-nm{font-size:1.5em}.hz-nm{font-family:Damion,cursive;font-weight:400;font-style:normal;letter-spacing:0;line-height:1;font-size:1.32em;white-space:nowrap}.hz-nm i{font-style:normal;color:#5B4FE9}.ask-pill .hz-nm i,.nav-ask .hz-nm i,.hz-dock-go .hz-nm i,.dark .hz-nm i{color:#C9C4FA}.hz-nsp{display:inline-block;width:.32em;height:.32em;vertical-align:top;margin-left:1px}.hz-hd b.hz-nm{font-size:30px;font-weight:400;color:#14122B}@media (max-width:374px){.ask-pill{padding:0 10px 0 9px!important;gap:5px!important}.ask-pill .hz-nm{font-size:1.3em}}.hz-hello .big.hz-nm{width:auto;height:auto;font-size:64px;color:#14122B;filter:none;animation:none}"
  ].join("\n");
  document.head.appendChild(css);
  if (!document.querySelector('link[href*="family=Damion"]')) { var fl = document.createElement("link"); fl.rel = "stylesheet"; fl.href = "https://fonts.googleapis.com/css2?family=Damion&display=swap"; document.head.appendChild(fl); }
  document.documentElement.style.setProperty('--hz-face', 'url("data:image/svg+xml,' + encodeURIComponent(BIG.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')) + '")');

  var ICON = {
    nw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>'
  };

  var el = document.createElement("div");
  el.className = "hz-agent"; el.hidden = true;
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Hausi, the Saleshaus assistant");
  el.innerHTML =
    '<div class="hz-hd"><b class="hz-nm">haus<i>i</i><svg class="hz-nsp" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0 -9C1 -2.5 2.5 -1 9 0C2.5 1 1 2.5 0 9C-1 2.5 -2.5 1 -9 0C-2.5 -1 -1 -2.5 0 -9Z" fill="#F5B53F"/></svg></b><small>' + SPARK + 'AI agent</small><span class="sp"></span>' +
    '<button class="hz-ib" type="button" data-hz="new" aria-label="Start a new chat" title="New chat">' + ICON.nw + '</button>' +
    '<button class="hz-ib" type="button" data-hz="min" aria-label="Close Hausi" title="Close">' + ICON.dn + '</button></div>' +
    '<div class="hz-body"><div class="hz-hello"><div class="big hz-nm" role="img" aria-label="hausi">haus<i>i</i><svg class="hz-nsp" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0 -9C1 -2.5 2.5 -1 9 0C2.5 1 1 2.5 0 9C-1 2.5 -2.5 1 -9 0C-2.5 -1 -1 -2.5 0 -9Z" fill="#F5B53F"/></svg></div><h2>Hi! How can I help you today?</h2>' +
    '<button class="hz-feat" type="button" data-hz="quiz"><i>' + SPARKW + '</i><div><b>Help me find the right plan</b><span>Answer three quick questions and I\'ll show your price.</span></div></button>' +
    '<div class="hz-sug">' +
    '<button type="button" data-ask="What is the founding offer?"><span class="hz-ic">%</span>Founding offer: ₹1,899 per user, locked 2 years</button>' +
    '<button type="button" data-hz="demo"><span class="hz-ic">◷</span>Book a demo with my own project</button>' +
    '<button type="button" data-ask="Which lead sources connect?"><span class="hz-ic">⇄</span>Get leads from 99acres, MagicBricks, ads</button>' +
    '<button type="button" data-ask="What does the channel partner portal do?"><span class="hz-ic">◎</span>How the channel partner portal works</button>' +
    '<button type="button" data-ask="Where is our data stored?"><span class="hz-ic">◈</span>Is our data safe?</button>' +
    '</div></div><div class="hz-log" aria-live="polite"></div></div>' +
    '<form class="hz-in"><textarea rows="1" placeholder="Ask anything about Saleshaus..." aria-label="Message Hausi"></textarea>' +
    '<button class="hz-send" type="submit" aria-label="Send" disabled>' + ICON.up + '</button></form>' +
    '<p class="hz-note">Hausi can make mistakes. Check prices on the ' + L("pricing.html", "pricing page") + '.</p>' +
    '<div class="hz-cf" hidden><div><h3>Start a new chat?</h3><p>This clears your conversation with Hausi.</p><div class="r"><button type="button" data-hz="keep">Keep chatting</button><button type="button" class="k" data-hz="clear">Start new chat</button></div></div></div>';
  document.body.appendChild(el);

  var body = el.querySelector(".hz-body"), log = el.querySelector(".hz-log"), hello = el.querySelector(".hz-hello"),
      form = el.querySelector(".hz-in"), ta = form.querySelector("textarea"), send = form.querySelector(".hz-send"), cf = el.querySelector(".hz-cf");

  /* phone launcher: a bar at the bottom of the screen, like hostinger.com */
  var path = location.pathname.split("/").pop() || "index.html";
  var BAR = {
    "pricing.html": ["Not sure which plan?", "Help me pick a plan", "Find my plan"],
    "demo.html": ["Questions before your demo?", "", 'Ask <span class="hz-nm">haus<i>i</i></span>'],
    "brokers.html": ["Which broker plan fits you?", "Help me pick a plan", "Ask"],
    "channel-partners.html": ["How do partner portals work?", "What does the channel partner portal do?", "Ask"],
    "security.html": ["Is our data safe?", "Where is our data stored?", "Ask"]
  }[path] || ["Not sure which plan?", "Help me pick a plan", 'Ask <span class="hz-nm">haus<i>i</i></span>'];
  var bar = document.createElement("div");
  bar.className = "hz-dock";
  bar.innerHTML = '<button type="button" class="hz-dock-q"><span class="hz-mk hz-face">' + BIG + '</span><span class="t">' + BAR[0] + '</span></button><button type="button" class="hz-dock-go">' + BAR[2] + "</button>";
  document.body.appendChild(bar);
  bar.addEventListener("click", function (e) { var go = e.target.closest(".hz-dock-go"); open(go && BAR[1] ? BAR[1] : ""); });

  /* ---------- state ---------- */
  var hist = store.get("hz_log") || [];
  var history = store.get("hz_hist") || [];
  function save() { store.set("hz_log", hist.slice(-60)); store.set("hz_hist", history.slice(-20)); }
  function scroll() { requestAnimationFrame(function () { body.scrollTop = body.scrollHeight; }); }
  function setHello() { hello.hidden = hist.length > 0 || log.children.length > 0; }

  function addMsg(who, html, keep) {
    var d = document.createElement("div");
    d.className = "hz-m " + who; d.innerHTML = html; log.appendChild(d);
    if (keep !== false) { hist.push({ r: who, h: html }); save(); }
    setHello(); scroll(); return d;
  }
  function addChips(list) {
    if (!list || !list.length) return;
    var d = document.createElement("div"); d.className = "hz-chips";
    list.forEach(function (c) {
      if (c === "Open the calculator" || c === "See pricing") { d.insertAdjacentHTML("beforeend", '<a href="' + U("pricing.html#calculator") + '">' + c + "</a>"); return; }
      var b = document.createElement("button"); b.type = "button"; b.textContent = c;
      b.addEventListener("click", function () { d.remove(); ask(c); }); d.appendChild(b);
    });
    log.appendChild(d); scroll();
  }
  function botSay(html, chips, done) {
    var t = addMsg("b", '<span class="hz-think">' + SPARK + '<span class="hz-dots"><i></i><i></i><i></i></span></span>', false);
    setTimeout(function () {
      t.innerHTML = html; hist.push({ r: "b", h: html }); save();
      if (!reduce) { t.style.opacity = 0; t.style.transition = "opacity .25s"; requestAnimationFrame(function () { t.style.opacity = 1; }); }
      addChips(chips); scroll(); if (done) done();
    }, reduce ? 50 : 550 + Math.min(html.length, 400));
  }
  function restore() {
    log.innerHTML = "";
    hist.forEach(function (m) { var d = document.createElement("div"); d.className = "hz-m " + m.r; d.innerHTML = m.h; log.appendChild(d); });
    setHello();
  }

  /* ---------- answering ---------- */
  function tierOf(u) { for (var i = 0; i < P.tiers.length; i++) if (u >= P.tiers[i][0] && u <= P.tiers[i][1]) return P.tiers[i]; return P.tiers[0]; }
  function quoteHtml(users, both, cp, pn) {
    var least = both ? P.minBoth : P.minUsers, billed = Math.max(users, least), t = tierOf(billed), per = t[2];
    var m = billed * per + (cp ? P.cp : 0), fm = billed * P.founding.one + (cp ? P.founding.cp : 0);
    return '<div class="hz-res"><div class="pr">' + inr(m) + ' <small>a month</small></div>' +
      "<ul>" + "<li>" + billed + " users × " + inr(per) + "</li>" +
      (cp ? "<li>" + (pn || "Channel partner portal") + " " + inr(P.cp) + "</li>" : "") +
      "<li>Quarterly: " + inr(m * 3 * (1 - P.qOff / 100)) + " (" + P.qOff + "% off)</li><li>Yearly: " + inr(m * P.yMonths) + " (" + (12 - P.yMonths) + " months free)</li>" +
      "<li><b>Founding price: " + inr(fm) + " a month</b>, locked 2 years</li></ul></div>" +
      (users < least ? (both ? "Both CRMs together start at " : "Saleshaus starts at ") + least + " users, so this is priced for " + least + "." : "");
  }
  function match(q) {
    var s = " " + q.toLowerCase() + " ", best = null, score = 0;
    KB.forEach(function (e) {
      var n = 0; e.k.forEach(function (k) { if (new RegExp(k).test(s)) n += k.length > 6 ? 2 : 1; });
      if (n > score) { score = n; best = e; }
    });
    return best;
  }
  function local(q) {
    var s = q.toLowerCase();
    if (/\b(demo|book|meeting|schedule|call me|callback|call back|free trial|trial|try it)\b/.test(s)) { demoFlow(); return; }
    if (/(help me pick|which plan|right plan|suggest a plan|recommend)/.test(s)) { quiz(); return; }
    var num = s.match(/(\d{1,4})\s*(users?|people|members?|staff|sales ?(people|team)?|seats?|logins?)/) || (/(price|cost|how much|quote|total)/.test(s) && s.match(/\b(\d{1,4})\b/));
    if (num) {
      var u = parseInt(num[1], 10), both = /\bboth\b|close\b.*\bkeys|keys\b.*\bclose|sales (crm )?(and|&|\+) post/.test(s), buy = /(customer|buyer) portal/.test(s), cp = buy || /(channel|partner|\bcp\b)/.test(s), pn = buy ? "Customer portal" : "";
      if (u > 0) { botSay("Here's the estimate for " + u + " users:" + quoteHtml(u, both, cp, pn), [cp ? "Help me pick a plan" : "Add channel partners", "Book a demo", "Open the calculator"]); lastUsers = u; lastBoth = both; return; }
    }
    if (/add channel partners/.test(s) && lastUsers) { botSay("With the channel partner portal:" + quoteHtml(lastUsers, lastBoth, true), ["Book a demo"]); return; }
    var e = match(q);
    if (e) botSay(e.a, e.c);
    else botSay("I don't have a sure answer for that yet. Our team can answer it on a short call, with your own project on screen.", ["Book a demo", "Show me the prices", "Help me pick a plan"]);
  }
  var lastUsers = 0, lastBoth = false, lastTeam = "", lastType = "", lastInterest = "";

  function ask(q) {
    q = String(q).trim(); if (!q) return;
    addMsg("u", esc(q));
    history.push({ role: "user", content: q }); save();
    if (/^(book a demo|help me pick a plan)$/i.test(q)) return local(q);
    if (AGENT_ENDPOINT) {
      var t = addMsg("b", '<span class="hz-think">' + SPARK + '<span class="hz-dots"><i></i><i></i><i></i></span></span>', false);
      fetch(AGENT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, history: history.slice(-10), page: location.pathname }) })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          var txt = esc(d.reply || "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
          t.innerHTML = txt; hist.push({ r: "b", h: txt }); history.push({ role: "assistant", content: d.reply || "" }); save(); scroll();
        })
        .catch(function () { t.remove(); local(q); });
      return;
    }
    local(q);
  }

  /* ---------- plan finder (question cards) ---------- */
  function quiz() {
    var Q = [
      { t: "What do you need Saleshaus for?", o: [["sales", "i3d-chart", "Selling units", "Leads, follow-ups, site visits"], ["post", "i3d-key", "After the booking", "Demands, collections, handover"], ["both", "i3d-house", "Both", "One place from enquiry to keys"], ["broker", "i3d-people", "I'm a channel partner", "A firm with a team"]] },
      { t: "How many people will use it?", o: [["8", "i3d-people", "Up to 19 people", "Minimum 8 users"], ["30", "i3d-people", "20 to 49", ""], ["60", "i3d-people", "50 or more", ""]] },
      { t: "Do you sell through channel partners?", o: [["y", "i3d-percent", "Yes, brokers bring us buyers", ""], ["n", "i3d-house", "No, mostly direct", ""]] }
    ];
    var ans = [], step = 0;
    var card = document.createElement("div"); card.className = "hz-card"; log.appendChild(card); setHello();
    function draw() {
      var q = step === 2 && ans[0] === "post" ? { t: "Do you want a login for your buyers?", o: [["y", "i3d-key", "Yes, a customer portal", ""], ["n", "i3d-house", "Not now", ""]] } : Q[step];
      card.innerHTML = '<div class="hz-q"><span>Question ' + (step + 1) + " of " + (ans[0] === "broker" ? 1 : 3) + '</span><button type="button" data-skip>Skip</button></div><h4>' + q.t + '</h4><div class="hz-bar"><i style="width:' + ((step + 1) / (ans[0] === "broker" ? 1 : 3) * 100) + '%"></i></div>' +
        q.o.map(function (o) { return '<button type="button" class="hz-opt" data-v="' + o[0] + '"><img src="' + U("img/" + o[1] + ".webp") + '" alt=""><span>' + o[2] + (o[3] ? "<small>" + (ans[0] === "both" ? o[3].replace("Minimum 8 users", "Minimum 15 users") : o[3]) + "</small>" : "") + "</span></button>"; }).join("");
      scroll();
    }
    card.addEventListener("click", function (e) {
      if (e.target.closest("[data-skip]")) { card.remove(); botSay("No problem. Ask me anything, or see every price on the " + L("pricing.html", "pricing page") + ".", ["Book a demo"]); return; }
      var b = e.target.closest(".hz-opt"); if (!b) return;
      b.classList.add("on"); ans.push(b.dataset.v);
      setTimeout(function () {
        step++;
        var last = ans[0] === "broker" ? 1 : 3;
        if (step < last) return draw();
        card.remove(); finish();
      }, 220);
    });
    function finish() {
      if (ans[0] === "broker") {
        lastType = "broker_firm"; lastInterest = "partner"; lastTeam = "1–7";
        addMsg("u", "I'm a channel partner");
        return botSay("The <b>Channel partner CRM</b> fits you." + '<div class="hz-res"><div class="pr">' + inr(P.broker) + ' <small>per user a month, founding price (min 3)</small>' + '</div><ul><li>Projects from many builders in one place</li><li>Commission rules and TDS tracking</li><li>Bills with or without GST</li></ul></div>' + L("brokers.html", "See the CRM for partners"), ["Book a demo"]);
      }
      var both = ans[0] === "both", users = both ? Math.max(+ans[1], P.minBoth) : +ans[1], cp = ans[2] === "y";
      lastTeam = { 8: "8–19", 30: "20–49", 60: "50–99" }[ans[1]]; lastType = "builder"; lastInterest = { sales: "close", post: "keys", both: "both" }[ans[0]];
      var name = ans[0] === "post" ? "Saleshaus Keys (Post-Sales CRM)" : both ? "Close + Keys (Sales and Post-Sales)" : "Saleshaus Close (Sales CRM)";
      addMsg("u", { sales: "Selling units", post: "After the booking", both: "Both" }[ans[0]] + ", " + { 8: "up to 19", 30: "20–49", 60: "50+" }[ans[1]] + " people, " + (cp ? "with" : "no") + (ans[0] === "post" ? " customer portal" : " channel partners"));
      lastUsers = users; lastBoth = both;
      botSay("I'd suggest <b>" + name + "</b>" + (cp ? " with the <b>" + (ans[0] === "post" ? "customer portal" : "channel partner portal") + "</b>" : "") + ". For about " + users + " users:" + quoteHtml(users, both, cp, ans[0] === "post" ? "Customer portal" : "") +
        "Change the numbers in the " + L("pricing.html#calculator", "calculator") + ".", ["Book a demo", "What is the founding offer?"]);
    }
    draw();
  }

  /* ---------- demo booking in chat ---------- */
  function demoFlow() {
    botSay("Let's book your demo. It takes 30 minutes on a video call, with your own project on screen.", null, function () {
      var card = document.createElement("div"); card.className = "hz-card";
      var days = [], d = new Date(); d.setHours(0, 0, 0, 0);
      while (days.length < 7) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days.push(new Date(d)); }
      var isoL = function (x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
      var slots = ["10:00", "11:00", "12:00", "14:30", "15:30", "16:30", "17:30"];
      var fmt = function (t) { var h = +t.split(":")[0], m = t.split(":")[1]; return (h > 12 ? h - 12 : h) + ":" + m + (h >= 12 ? " pm" : " am"); };
      card.innerHTML = '<form class="hz-f" novalidate><input name="name" placeholder="Your name" autocomplete="name"><input name="phone" placeholder="Mobile number" inputmode="tel" autocomplete="tel"><input name="company" placeholder="Company or project name" autocomplete="organization"><input name="email" type="email" placeholder="Work email" autocomplete="email"><input name="city" placeholder="City" autocomplete="address-level2">' +
        '<div class="lb">Pick a day</div><div class="hz-days">' + days.map(function (x, i) { return '<button type="button" data-d="' + isoL(x) + '"' + (i === 0 ? ' class="on"' : "") + ">" + x.toLocaleDateString("en-IN", { weekday: "short" }) + "<b>" + x.getDate() + "</b>" + x.toLocaleDateString("en-IN", { month: "short" }) + "</button>"; }).join("") + "</div>" +
        '<div class="lb">Pick a time (IST)</div><div class="hz-slots">' + slots.map(function (s, i) { return '<button type="button" data-t="' + s + '"' + (i === 1 ? ' class="on"' : "") + ">" + fmt(s) + "</button>"; }).join("") + "</div>" +
        '<label class="hz-ok"><input type="checkbox" name="consent"> Saleshaus may contact me by phone, WhatsApp and email about this demo.</label><div class="hz-err" role="alert"></div><button class="hz-go" type="submit">Book my demo</button></form>';
      log.appendChild(card); scroll();
      var f = card.querySelector("form");
      f.addEventListener("click", function (e) {
        var b = e.target.closest(".hz-days button,.hz-slots button"); if (!b) return;
        b.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on");
      });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = { name: f.name.value.trim(), phone: f.phone.value.replace(/[\s-]/g, ""), company: f.company.value.trim(), email: f.email.value.trim(), city: f.city.value.trim() };
        var err = v.name.length < 2 ? "Please add your name." : !/^(\+?91)?[6-9]\d{9}$/.test(v.phone) ? "Please add a 10-digit mobile number." : v.company.length < 2 ? "Please add your company or project name." :
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) ? "Please add a valid email address." : v.city.length < 2 ? "Please add your city." : !f.consent.checked ? "Please tick the box so we can contact you." : "";
        card.querySelector(".hz-err").textContent = err; if (err) return;
        var day = f.querySelector(".hz-days .on").dataset.d, time = f.querySelector(".hz-slots .on").dataset.t;
        var when = new Date(day + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) + ", " + fmt(time);
        var data = { name: v.name, phone: v.phone, email: v.email, company: v.company, city: v.city, preferredDate: day, preferredSlot: fmt(time) + " IST", source: "Hausi chat on " + location.pathname };
        var ok = function () { botSay("Done! Your demo request for <b>" + esc(when) + "</b> is in. Our team will call <b>" + esc(v.phone) + "</b> to confirm.", ["What is the founding offer?"]); };
        if (API) {
          var go = card.querySelector(".hz-go"); go.disabled = true; go.textContent = "Booking...";
          fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
            kind: "demo", name: v.name, phone: v.phone, email: v.email, company: v.company, city: v.city,
            customerType: lastType || "builder", teamSize: lastTeam || "8–19", interest: lastInterest || "unsure",
            preferredDate: day, preferredSlot: fmt(time) + " IST", consent: true, website: "",
            message: "Booked in the Hausi chat.", source: { via: "Hausi chat", page: location.pathname }
          }) })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              if (res && res.ok) { card.remove(); addMsg("u", "Demo for " + esc(v.company) + " on " + esc(when)); ok(); return; }
              go.disabled = false; go.textContent = "Book my demo";
              var fe = res && res.fields ? Object.keys(res.fields).map(function (k) { return res.fields[k]; })[0] : "";
              card.querySelector(".hz-err").textContent = fe || (res && res.error) || "Something went wrong. Please try again.";
            })
            .catch(function () { go.disabled = false; go.textContent = "Book my demo"; card.querySelector(".hz-err").textContent = "We couldn't reach the server. Please try again, or use the demo page."; });
          return;
        }
        card.remove();
        addMsg("u", "Demo for " + esc(v.company) + " on " + esc(when));
        if (FORM_ENDPOINT) {
          fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.assign({ _subject: "Demo request (Hausi chat): " + v.company }, data)) })
            .then(function (r) { if (!r.ok) throw 0; ok(); })
            .catch(function () { mailFallback(data, when); });
        } else mailFallback(data, when);
      });
    });
  }
  function mailFallback(data, when) {
    if (!CONTACT_EMAIL) { botSay("Sorry, I couldn't send this request, so nothing has been booked. Please try again later.", ["Show me the prices"]); return; }
    var bodyTxt = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n");
    var href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("Demo request (Hausi chat): " + data.company) + "&body=" + encodeURIComponent(bodyTxt);
    botSay("Almost done. Your email app will open with the details for <b>" + esc(when) + "</b>; press send and we'll call <b>" + esc(data.phone) + "</b> to confirm. " +
      '<a href="' + href + '">Open email again</a> or use the ' + L("demo.html", "demo page") + ".", null, function () { location.href = href; });
  }

  /* ---------- open / close ---------- */
  function open(q) {
    if (window.SH_closeMenu) window.SH_closeMenu();
    if (el.hidden) { el.hidden = false; document.body.classList.add("hz-open"); restore(); store.set("hz_open", 1); }
    document.querySelectorAll("[data-open-ask]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    if (q) ask(q); else setTimeout(function () { if (matchMedia("(hover:hover)").matches) ta.focus(); }, 50);
    if (hist.length || q) scroll(); else body.scrollTop = 0;
  }
  function close() {
    el.hidden = true; document.body.classList.remove("hz-open"); store.set("hz_open", 0); cf.hidden = true;
    document.querySelectorAll("[data-open-ask]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  window.HausiAgent = { open: open, close: close, ask: function (q) { open(q); } };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-ask],#askBtn,#askFab"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (!el.hidden && t.id !== "askBtn") { close(); return; }
    var q = t.id === "askBtn" ? (document.getElementById("askQ") || {}).textContent : "";
    open(q);
  }, true);

  el.addEventListener("click", function (e) {
    var a = e.target.closest("[data-hz],[data-ask]"); if (!a) return;
    var k = a.getAttribute("data-hz");
    if (a.hasAttribute("data-ask")) ask(a.getAttribute("data-ask"));
    else if (k === "min") close();
    else if (k === "new") { if (hist.length || log.children.length) cf.hidden = false; }
    else if (k === "keep") cf.hidden = true;
    else if (k === "clear") { hist = []; history = []; lastUsers = 0; save(); log.innerHTML = ""; cf.hidden = true; setHello(); body.scrollTop = 0; }
    else if (k === "quiz") { addMsg("u", "Help me find the right plan"); quiz(); }
    else if (k === "demo") { addMsg("u", "Book a demo"); demoFlow(); }
  });
  ta.addEventListener("input", function () { send.disabled = !ta.value.trim(); ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  form.addEventListener("submit", function (e) { e.preventDefault(); var q = ta.value; ta.value = ""; ta.style.height = "auto"; send.disabled = true; ask(q); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) { if (!cf.hidden) cf.hidden = true; else close(); } });

  if (store.get("hz_open") === 1 && innerWidth > 600) open();
})();
