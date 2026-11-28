/* Saleshaus website: offer bar close button and the Resources menu (every page) */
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
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); } }); }
  dds.forEach(function (d) {
    var b = d.querySelector("button");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var o = !d.classList.contains("open");
      closeAll(d); d.classList.toggle("open", o); b.setAttribute("aria-expanded", o);
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("[data-dd]")) closeAll(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
})();
