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
    d.addEventListener("mouseleave", function () { if (!hover.matches) return; timer = setTimeout(function () { setOpen(d, false); }, 180); });
    // sidebar categories: hover or click switches the content
    var tabs = Array.prototype.slice.call(d.querySelectorAll(".mm-tab"));
    var panes = Array.prototype.slice.call(d.querySelectorAll(".mm-pane"));
    tabs.forEach(function (t, i) {
      function show() { tabs.forEach(function (x, j) { x.classList.toggle("on", j === i); }); panes.forEach(function (p, j) { p.classList.toggle("on", j === i); }); }
      t.addEventListener("mouseenter", show);
      t.addEventListener("click", function (e) { e.stopPropagation(); show(); });
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("[data-dd]")) closeAll(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
})();
