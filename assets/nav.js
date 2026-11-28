/* Saleshaus website: offer bar close button and the header menus (every page) */
(function () {
  var promo = document.getElementById("promo");
  if (promo) {
    var x = promo.querySelector(".promo-x");
    if (x) x.addEventListener("click", function () {
      promo.remove();
      try { localStorage.setItem("sh_promo_closed", "1"); } catch (e) {}
    });
  }
  var dds = Array.prototype.slice.call(document.querySelectorAll("[data-dd]"));
  var hover = matchMedia("(hover: hover) and (min-width: 761px)");
  var timer;
  function setOpen(d, o) { d.classList.toggle("open", o); d.querySelector("button").setAttribute("aria-expanded", o); }
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) setOpen(d, false); }); }
  dds.forEach(function (d) {
    var b = d.querySelector("button");
    b.addEventListener("click", function (e) { e.stopPropagation(); var o = !d.classList.contains("open"); closeAll(d); setOpen(d, o); });
    // open on hover on desktop, like hostinger.com
    d.addEventListener("mouseenter", function () { if (!hover.matches) return; clearTimeout(timer); closeAll(d); setOpen(d, true); });
    d.addEventListener("mouseleave", function () { if (!hover.matches) return; timer = setTimeout(function () { setOpen(d, false); }, 300); });
    // sidebar categories: hover or click switches the content
    var tabs = Array.prototype.slice.call(d.querySelectorAll(".mm-tab"));
    var panes = Array.prototype.slice.call(d.querySelectorAll(".mm-pane"));
    tabs.forEach(function (t, i) {
      function show() { tabs.forEach(function (x, j) { x.classList.toggle("on", j === i); }); panes.forEach(function (p, j) { p.classList.toggle("on", j === i); }); }
      // switch only when the pointer rests on a category, so moving across to the items doesn't flip it
      var dwell;
      t.addEventListener("mouseenter", function () { clearTimeout(dwell); dwell = setTimeout(show, 140); });
      t.addEventListener("mouseleave", function () { clearTimeout(dwell); });
      t.addEventListener("click", function (e) { e.stopPropagation(); show(); });
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("[data-dd]")) closeAll(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  // close an open menu once the page scrolls away (desktop)
  var lastY = scrollY;
  addEventListener("scroll", function () { if (hover.matches && Math.abs(scrollY - lastY) > 60) { closeAll(); lastY = scrollY; } else if (!dds.some(function (d) { return d.classList.contains("open"); })) lastY = scrollY; }, { passive: true });
  // phone menu: fill the screen below the header and stop the page scrolling behind it
  var navEl = document.getElementById("mainNav"), hdr = document.querySelector("header.top");
  if (navEl && hdr) {
    var sync = function () {
      var o = navEl.classList.contains("open");
      if (o) document.documentElement.style.setProperty("--hdr-b", Math.round(hdr.getBoundingClientRect().bottom) + "px");
      document.documentElement.classList.toggle("menu-open", o && innerWidth <= 760);
    };
    new MutationObserver(sync).observe(navEl, { attributes: true, attributeFilter: ["class"] });
    addEventListener("resize", sync);
  }
})();
