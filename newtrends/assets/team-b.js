/* 02.12.2026 · Sezione team v2, variante B «Cerchi». Nessuna libreria.
   Tocca/clic/Invio su un volto: si apre il pannello con nome, ruolo, una riga e (agenti) WhatsApp/Chiama; altro volto = cambia persona;
   stesso volto, X o Esc = chiude (il focus torna al volto). Frecce sinistra/destra tra i volti. Entrata a cascata una volta sola. */
(function () {
  var root = document.querySelector("[data-tmb]");
  if (!root) return;
  var btns = [].slice.call(root.querySelectorAll(".tmb-d")), panel = root.querySelector(".tmb-panel"), box = root.querySelector(".tmb-box");
  var caret = root.querySelector(".tmb-caret"), x = root.querySelector(".tmb-x"), cur = -1;
  var rm = matchMedia("(prefers-reduced-motion: reduce)");
  function pane(k) { return document.getElementById(btns[k].getAttribute("aria-controls")); }
  function place() {
    if (cur < 0) return;
    /* il pannello si mette sotto la persona scelta (computer) e la punta indica il volto */
    var a = btns[cur].querySelector(".tmb-av").getBoundingClientRect(), r = root.getBoundingClientRect(), bw = box.offsetWidth;
    var room = box.parentNode.clientWidth - bw - 4; /* spazio libero accanto al pannello (0 sul telefono) */
    var ac = a.left + a.width / 2 - r.left, bx = room > 8 ? Math.max(0, Math.min(room, ac - bw / 2)) : 0;
    box.style.setProperty("--bx", bx.toFixed(1) + "px");
    caret.style.setProperty("--cx", Math.max(22, Math.min(bw - 22, ac - bx)).toFixed(1) + "px");
  }
  function close(back) {
    if (cur < 0) return;
    var k = cur; cur = -1;
    btns[k].setAttribute("aria-expanded", "false");
    root.classList.remove("has-sel"); panel.classList.remove("is-open"); x.hidden = true;
    setTimeout(function () { if (cur < 0) pane(k).hidden = true; }, rm.matches ? 0 : 500);
    if (back) btns[k].focus();
  }
  function open(k) {
    if (k === cur) { close(false); return; }
    var was = cur, h0 = box.getBoundingClientRect().height;
    btns.forEach(function (b, n) { b.setAttribute("aria-expanded", n === k ? "true" : "false"); });
    btns.forEach(function (b, n) { var p = pane(n); if (n !== k) { p.hidden = true; p.classList.remove("is-new"); } });
    var p = pane(k); p.hidden = false;
    cur = k;
    if (was < 0) { box.style.transition = "none"; caret.style.transition = "none"; place(); void box.offsetWidth; box.style.transition = ""; caret.style.transition = ""; }
    else place();
    x.hidden = false; root.classList.add("has-sel"); panel.classList.add("is-open");
    if (was >= 0 && !rm.matches) {
      /* cambio persona a pannello aperto: altezza e contenuto scorrono morbidi */
      p.classList.remove("is-new"); void p.offsetWidth; p.classList.add("is-new");
      var h1 = box.getBoundingClientRect().height;
      if (Math.abs(h1 - h0) > 1 && box.animate) box.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
    /* se il pannello finisce sotto lo schermo, lo porta in vista */
    setTimeout(function () {
      var r = box.getBoundingClientRect();
      /* spazio occupato in basso dalla barra fissa del telefono (.mobbar) o dal pulsante WhatsApp flottante */
      var mb = document.querySelector(".mobbar"), mr = mb && getComputedStyle(mb).display !== "none" ? mb.getBoundingClientRect() : null;
      var lim = innerHeight - 16 - (mr && mr.height && mr.top < innerHeight ? innerHeight - mr.top : (innerWidth < 761 ? 0 : 72));
      if (r.bottom > lim) scrollBy({ top: r.bottom - lim, behavior: rm.matches ? "auto" : "smooth" });
    }, rm.matches ? 0 : 420);
  }
  btns.forEach(function (b, n) {
    b.addEventListener("click", function () { open(n); });
    b.addEventListener("keydown", function (e) {
      /* Tab da un volto aperto: entra nel pannello (pulsanti), non passa prima per tutti gli altri volti */
      if (e.key === "Tab" && !e.shiftKey && n === cur) { var f = focusables(); if (f.length) { e.preventDefault(); f[0].focus(); } return; }
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault(); btns[(n + d + btns.length) % btns.length].focus();
    });
  });
  function focusables() { return cur < 0 ? [] : [].slice.call(pane(cur).querySelectorAll("a[href]")).concat([x]); }
  /* nel pannello: Maiusc+Tab dal primo torna al volto, Tab dall'ultimo va al volto successivo */
  box.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || cur < 0) return;
    var f = focusables(), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); btns[cur].focus(); }
    else if (!e.shiftKey && i === f.length - 1 && cur < btns.length - 1) { e.preventDefault(); btns[cur + 1].focus(); }
  });
  x.addEventListener("click", function () { close(true); });
  x.hidden = true; /* chiuso: la X non è raggiungibile col Tab */
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur >= 0) close(root.contains(document.activeElement) || document.activeElement === document.body); });
  addEventListener("resize", place);

  /* entrata a cascata (solo se la sezione è sotto lo schermo all'apertura della pagina) */
  if (!rm.matches && "IntersectionObserver" in window) {
    if (root.getBoundingClientRect().top > innerHeight) root.classList.add("is-pre");
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      root.classList.add("is-in");
      setTimeout(function () { root.classList.remove("is-pre", "is-in"); }, 1600);
    }, { threshold: 0.3 }).observe(root);
  }
})();
