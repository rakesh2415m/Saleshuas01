/* Saleshaus website: shared script for the inner pages */
(function () {
  /* ---- Settings: change these two lines when ready ---- */
  var CONTACT_EMAIL = "[YOUR EMAIL]";      // where form details go when no form service is set
  var FORM_ENDPOINT = "";                  // e.g. "https://formsubmit.co/ajax/you@yourdomain.com" to receive forms by email

  var PRICES = {
    founding: { close: 1499, keys: 1499, both: 2299, cp: 3499 },
    tiers: [
      { min: 5, max: 19, close: 1999, keys: 1999, both: 2999 },
      { min: 20, max: 49, close: 1799, keys: 1799, both: 2699 },
      { min: 50, max: 1e9, close: 1599, keys: 1599, both: 2399 }
    ],
    cp: 4999, onboarding: 24999, yearlyMonths: 10, quarterOff: 0.05, min: { close: 5, keys: 3, both: 5 }
  };

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  document.documentElement.classList.add("js");

  /* reveal */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.1 });
  $$(".rv").forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + "ms"; if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else io.observe(el); });

  /* mobile menu */
  var menuBtn = $("#menuBtn"), nav = $("#mainNav");
  if (menuBtn && nav) menuBtn.addEventListener("click", function () {
    var o = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", o); menuBtn.textContent = o ? "✕" : "☰"; menuBtn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  });

  /* typing message (Hausi pages) */
  var TYPE = "Hi Kavya ji! Aapki site visit Saturday 11 baje confirm hai. Location pin bhej rahe hain, milte hain!";
  $$(".typing").forEach(function (el) {
    if (reduce) { el.textContent = TYPE; return; }
    var i = 0, started = false;
    function step() { if (i <= TYPE.length) { el.textContent = TYPE.slice(0, i++); setTimeout(step, 32); } else setTimeout(function () { i = 0; step(); }, 3200); }
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting && !started) { started = true; step(); o.disconnect(); } }).observe(el);
  });

  /* Hausi accordion */
  var acs = $$(".acc .ac"), ai = 0, aTimer;
  function openAc(i, user) {
    ai = i; acs.forEach(function (a, j) { a.classList.toggle("on", j === i); a.setAttribute("aria-expanded", j === i); });
    clearTimeout(aTimer); if (!reduce && !user) aTimer = setTimeout(function () { openAc((ai + 1) % acs.length); }, 6000);
  }
  acs.forEach(function (a, i) {
    a.addEventListener("click", function () { openAc(i, true); });
    a.addEventListener("mouseenter", function () { openAc(i, true); });
    a.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAc(i, true); } });
  });
  if (acs.length) openAc(0);

  /* ---- pricing: switches, plan cards and calculator ---- */
  var state = { founding: true, cycle: "m", plan: "close", users: 15, cp: true };
  // price per user-month after the billing discount, and months on one bill
  function eff(n) { return state.cycle === "y" ? n * PRICES.yearlyMonths / 12 : state.cycle === "q" ? n * (1 - PRICES.quarterOff) : n; }
  function months() { return state.cycle === "y" ? 12 : state.cycle === "q" ? 3 : 1; }
  var cards = $$(".plans.full .plan"), ORDER = ["close", "both", "keys"];
  function tierFor(u) { for (var i = 0; i < PRICES.tiers.length; i++) { var t = PRICES.tiers[i]; if (u >= t.min && u <= t.max) return t; } return PRICES.tiers[0]; }
  function segs() {
    $$(".seg").forEach(function (g) {
      $$("button", g).forEach(function (b) {
        var t = b.textContent;
        var on = /Founding/.test(t) ? state.founding : /Standard/.test(t) ? !state.founding : /Monthly/.test(t) ? state.cycle === "m" : /Quarterly/.test(t) ? state.cycle === "q" : /Yearly/.test(t) ? state.cycle === "y" : false;
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      });
    });
  }
  function renderCards() {
    cards.forEach(function (c, i) {
      var k = ORDER[i]; if (!k) return;
      var base = state.founding ? PRICES.founding[k] : PRICES.tiers[0][k];
      var shown = eff(base);
      var price = $(".price", c); if (price) price.firstChild.nodeValue = inr(shown);
      var was = $(".was", c); if (was) was.style.visibility = state.founding ? "visible" : "hidden";
      var off = $(".off", c); if (off) off.style.visibility = state.founding ? "visible" : "hidden";
      var bill = $(".bill", c);
      if (bill) bill.textContent = (state.cycle === "y" ? "Billed " + inr(base * PRICES.yearlyMonths) + " per user a year." : state.cycle === "q" ? "Billed " + inr(eff(base) * 3) + " per user every 3 months." : "Billed monthly.") +
        (state.founding ? " Founding price, locked for 2 years." : " For 5–19 users; less for bigger teams.") + " Min " + PRICES.min[k] + " users.";
    });
  }
  var calc = $(".calc");
  var LABEL = { close: "Close", both: "Close + Keys", keys: "Keys" };
  function renderCalc() {
    if (!calc) return;
    var min = PRICES.min[state.plan], billed = Math.max(state.users, min), t = tierFor(billed);
    var per = state.founding ? PRICES.founding[state.plan] : t[state.plan];
    var seats = billed * per, cp = state.cp ? (state.founding ? PRICES.founding.cp : PRICES.cp) : 0, monthly = seats + cp, mo = months();
    var bill = eff(monthly) * mo, seatsBill = eff(seats) * mo, cpBill = eff(cp) * mo;
    var onb = state.founding || state.cycle === "y" ? 0 : PRICES.onboarding;
    var NAME = { m: "monthly", q: "quarterly", y: "yearly" }, PER = { m: "/month", q: "/quarter", y: "/year" };
    $$(".chips .chipbtn", calc).forEach(function (b, i) { var on = ["close", "both", "keys"][i] === state.plan; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    var lab = $('label[for="calc-users"] .mono', calc); if (lab) lab.textContent = state.users + " users";
    var out = $(".out", calc);
    $("span.mono", out).textContent = "Your " + NAME[state.cycle] + " bill · " + LABEL[state.plan];
    $(".total", out).innerHTML = inr(bill) + "<small> " + PER[state.cycle] + "</small>";
    $(".total + p", out).textContent = state.cycle === "y" ? "That is " + inr(bill / 12) + " a month, with 2 months free." : state.cycle === "q" ? "That is " + inr(bill / 3) + " a month, 5% off monthly billing." : "Billed every month. Quarterly saves 5%, yearly gets 2 months free.";
    var lines = $$(".line", out);
    lines[0].children[0].textContent = billed + " users × " + inr(per) + (state.cycle === "y" ? " × 10 months" : state.cycle === "q" ? " × 3 months, less 5%" : "");
    lines[0].children[1].textContent = inr(seatsBill);
    lines[1].children[1].textContent = state.cp ? inr(cpBill) : "Not added";
    lines[2].children[1].textContent = onb ? inr(onb) : "Free";
    var a = $("a.btn", out); if (a) a.setAttribute("href", "demo.html?plan=" + state.plan + "&users=" + state.users);
    var note = $$("p", out).pop();
    note.textContent = (state.founding ? "Founding price for any team size." : "Price for " + t.min + (t.max < 1e9 ? "–" + t.max : "+") + " users.") + (state.users < min ? " Minimum " + min + " users billed." : "") + " Hausi credits are bought separately.";
  }
  function renderAll() { segs(); renderCards(); renderCalc(); }
  $$(".seg button").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.textContent;
      if (/Founding/.test(t)) state.founding = true; else if (/Standard/.test(t)) state.founding = false;
      else if (/Monthly/.test(t)) state.cycle = "m"; else if (/Quarterly/.test(t)) state.cycle = "q"; else if (/Yearly/.test(t)) state.cycle = "y";
      renderAll();
    });
  });
  if (calc) {
    $$(".chips .chipbtn", calc).forEach(function (b, i) { b.addEventListener("click", function () { state.plan = ["close", "both", "keys"][i]; renderCalc(); }); });
    var r = $("#calc-users", calc); r.addEventListener("input", function () { state.users = +r.value; renderCalc(); });
    var cb = $('input[type="checkbox"]', calc); cb.addEventListener("change", function () { state.cp = cb.checked; renderCalc(); });
  }
  if (cards.length || calc) renderAll();

  /* ---- forms: demo and contact ---- */
  var q = new URLSearchParams(location.search);
  var demoForm = $("form.form #name") && $("form.form #name").form;
  if (demoForm) {
    var plan = q.get("plan"), type = q.get("type"), users = +(q.get("users") || 0);
    var interest = plan && /^(close|keys|both)$/.test(plan) ? plan : (type === "broker_firm" || type === "agent") ? "partner" : null;
    if (interest) { var radio = $('input[name="interest"][value="' + interest + '"]', demoForm); if (radio) radio.checked = true; }
    if (type) { var ct = $("#customerType"); if (ct && $('option[value="' + type + '"]', ct)) ct.value = type; }
    if (users) { var ts = $("#teamSize"); ts.value = users >= 100 ? "100+" : users >= 50 ? "50–99" : users >= 20 ? "20–49" : users >= 5 ? "5–19" : "1–4"; }
    // preferred day: next 10 working days
    var pd = $("#preferredDate");
    if (pd && pd.options.length <= 1) {
      var d = new Date(), n = 0;
      while (n < 10) { d.setDate(d.getDate() + 1); if (d.getDay() === 0) continue; n++;
        var v = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        pd.add(new Option(d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }), v)); }
    }
  }

  function setErr(form, name, msg) {
    var el = form.elements[name]; if (!el) return;
    var holder = el.closest(".field") || el.closest(".full") || el.parentNode;
    var e = holder.querySelector(".err");
    if (msg) { if (!e) { e = document.createElement("span"); e.className = "err"; holder.appendChild(e); } e.textContent = msg; el.setAttribute("aria-invalid", "true"); }
    else { if (e) e.remove(); el.removeAttribute("aria-invalid"); }
  }

  $$("form.form").forEach(function (form) {
    var isDemo = !!form.elements["company"] && !!form.elements["city"];
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = function (k) { return form.elements[k] ? String(form.elements[k].value || "").trim() : ""; };
      var errs = {};
      if (v("name").length < 2) errs.name = "Enter your name";
      if (!/^\S+@\S+\.\S+$/.test(v("email"))) errs.email = "Enter a valid email address";
      var ph = v("phone").replace(/[\s()-]/g, "");
      if (isDemo) {
        if (!/^(\+?91)?[6-9]\d{9}$/.test(ph)) errs.phone = "Enter a 10-digit mobile number";
        if (v("company").length < 2) errs.company = "Enter your company name";
        if (v("city").length < 2) errs.city = "Enter your city";
      } else if (v("message").length < 10) errs.message = "Tell us a little more";
      if (!form.elements["consent"].checked) errs.consent = "Please agree so we can contact you";
      ["name", "email", "phone", "company", "city", "message", "consent"].forEach(function (k) { setErr(form, k, errs[k]); });
      var alertBox = $(".alert.err", form);
      if (Object.keys(errs).length) {
        if (!alertBox) { alertBox = document.createElement("div"); alertBox.className = "alert err full"; alertBox.setAttribute("role", "alert"); form.prepend(alertBox); }
        alertBox.textContent = "Please check the highlighted fields.";
        form.elements[Object.keys(errs)[0]].focus();
        return;
      }
      if (alertBox) alertBox.remove();
      if (v("website")) return; // bot
      var fields = ["name", "phone", "email", "company", "role", "city", "customerType", "teamSize", "interest", "topic", "preferredDate", "preferredSlot", "message"];
      var data = {}; fields.forEach(function (k) { var el = form.elements[k]; if (el && el.value) data[k] = (el.type === "radio" || el.length) && el.value === undefined ? "" : el.value; });
      var r = $('input[name="interest"]:checked', form); if (r) data.interest = r.value;
      ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) { if (q.get(k)) data[k] = q.get(k); });
      var subject = isDemo ? "Demo request: " + data.company + " (" + data.name + ")" : "Website message from " + data.name;
      var card = form.parentNode, btn = $('button[type="submit"]', form);
      function done(title, text, extra) {
        card.innerHTML = '<div class="done" role="status"><img src="img/' + (isDemo ? "hausi-celebrate" : "hausi-thumbs") + '.webp" alt=""><h2 class="h3"></h2><p class="muted" style="margin:0;max-width:46ch"></p>' + (extra || "") + "</div>";
        $("h2", card).textContent = title; $("p", card).textContent = text;
        window.scrollTo({ top: Math.max(0, card.getBoundingClientRect().top + scrollY - 120), behavior: "smooth" });
      }
      if (FORM_ENDPOINT) {
        btn.disabled = true; btn.textContent = "Sending…";
        fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.assign({ _subject: subject, _template: "table" }, data)) })
          .then(function (res) { if (!res.ok) throw 0; done(isDemo ? "Thank you! Your demo request is in." : "Message sent. Thank you!", isDemo ? "We'll call you within one working day to fix a time." : "We reply within one working day."); })
          .catch(function () { btn.disabled = false; btn.textContent = isDemo ? "Book my free demo" : "Send message"; alert("We couldn't send this. Please try again."); });
      } else {
        var body = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n");
        var href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        done("One more step: send it to us", "Your email app will open with your details filled in. Press send and we'll get back within one working day.",
          '<a class="btn btn-vio" href="' + href.replace(/"/g, "&quot;") + '">Open email and send</a><p class="fine-l" style="margin:0">Or write to <span class="mono" style="user-select:all">' + CONTACT_EMAIL + "</span></p>");
      }
    });
  });
})();
