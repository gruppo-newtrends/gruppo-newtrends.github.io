/* Landing Residenza Ferrari (14.12.2026): modulo «Richiedi il dossier» -> CRM (stessa porta dei moduli del sito) e pianta 3D caricata solo quando serve.
   Il CRM riconosce l'unità da «immobile-3006-x» nella prima riga del messaggio e la provenienza (utm_* o src o sito di arrivo) dalla riga «Provenienza».
   Prova senza creare niente nel CRM: aggiungere ?prova=1 all'indirizzo (il campo trappola «website» viene riempito: il CRM risponde ok e scarta). */
(function () {
  var d = document, de = d.documentElement;
  var C = JSON.parse(d.getElementById('lt-data').textContent);
  var BASE = (d.currentScript && d.currentScript.src) || location.href;
  var T = C.t;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };

  // ---------- provenienza (come app.js del sito: primo ingresso della visita, solo in questa scheda) ----------
  function provenienza() {
    var o = null;
    try { o = JSON.parse(sessionStorage.getItem('nt_src') || 'null'); } catch (e) {}
    if (o && o.s) return o;
    try {
      var q = new URLSearchParams(location.search), u = [];
      ['src', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
        var v = q.get(k); if (v) { v = String(v).replace(/[^\w .:\/-]/g, '').slice(0, 60); if (v) u.push(k + '=' + v); }
      });
      if (q.get('fbclid')) u.push('fbclid');
      if (!u.length && d.referrer) { var h = ''; try { h = new URL(d.referrer).hostname.replace(/^(www|m|l|lm)\./, ''); } catch (e) {} if (h && h !== location.hostname) u.push('da ' + h.slice(0, 60)); }
      if (u.length) return { s: u.join('; '), p: location.pathname.replace(/^.*\/newtrends\//, '/').slice(0, 80) };
    } catch (e) {}
    return null;
  }

  // ---------- modulo ----------
  var f = $('#lt-form');
  if (f) {
    var prova = /[?&]prova=1\b/.test(location.search);
    var code = function () { return 'RF' + Date.now().toString(36).toUpperCase().slice(-6); };
    var waUrl = function (txt) { return 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(txt); };
    var fe = function (x, msg) {
      var p = d.getElementById(x.getAttribute('aria-describedby'));
      if (msg) { x.setAttribute('aria-invalid', 'true'); if (p) { p.textContent = msg; p.hidden = false; } }
      else { x.removeAttribute('aria-invalid'); if (p) { p.hidden = true; p.textContent = ''; } }
      return !!msg;
    };
    var check = function (x) {
      var v = String(x.value || '').trim();
      if (x.name === 'name') return v.length < 2 ? T.e_name : '';
      if (x.name === 'phone') return v.replace(/\D/g, '').length < 7 || /[^\d\s+().\/-]/.test(v) ? T.e_phone : '';
      if (x.name === 'email') return v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? T.e_email : '';
      if (x.name === 'consent') return x.checked ? '' : T.e_consent;
      return '';
    };
    var fields = ['name', 'phone', 'email', 'consent'].map(function (n) { return f.elements[n]; });
    fields.forEach(function (x) {
      x.addEventListener(x.type === 'checkbox' ? 'change' : 'blur', function () { if (x.type === 'checkbox' || x.value) fe(x, check(x)); });
      x.addEventListener('input', function () { if (x.getAttribute('aria-invalid')) fe(x, check(x)); });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields.filter(function (x) { return fe(x, check(x)); });
      var er = $('.err', f);
      if (bad.length) { er.textContent = T.e_top; er.hidden = false; bad[0].focus(); return; }
      er.hidden = true;
      var btn = $('button[type=submit]', f), old = btn.innerHTML; btn.disabled = true; btn.textContent = T.sending;
      var k = code(), src = provenienza(), lingua = f.elements.lingua.value;
      var name = f.elements.name.value.trim(), phone = f.elements.phone.value.trim(), email = f.elements.email.value.trim();
      var lines = ['Modulo: landing-tesserete-immobile-' + C.slug + ' · ' + location.pathname + ' · ' + C.lang + ' · ' + k,
        'Richiesta: dossier ' + C.rif + ' · ' + C.unit + ' (Residenza Ferrari, Tesserete)',
        'Fonte: Sito / landing Tesserete',
        'Lingua per il contatto: ' + lingua];
      if (src) lines.push('Provenienza: ' + src.s + ' (entrata ' + src.p + ')');
      var crm = { company: 'newtrends', name: name, email: email, phone: phone, kind: 'Sito / landing Tesserete · Dossier · Comprare', town: '',
        message: lines.join('\n'), consent: true, newsletter: false, website: prova ? 'prova-landing-1412' : (f.elements.website.value || '') };
      var waTxt = C.waText + '\n' + name + ' · ' + phone + (email ? ' · ' + email : '') + ' · ' + lingua + ' (' + k + ')';
      var box = d.createElement('div'); box.className = 'lt-done'; box.setAttribute('role', 'status'); box.tabIndex = -1;
      function render(ok) {
        box.innerHTML = ok
          ? '<h3></h3><p class="p1"></p><a class="btn btn-line" target="_blank" rel="noopener"></a>'
          : '<p class="p1" role="alert"></p><a class="btn btn-gold" target="_blank" rel="noopener"></a>';
        if (ok) $('h3', box).textContent = T.ok_h + (prova ? ' (prova)' : '');
        $('.p1', box).textContent = ok ? T.ok_p : T.ko_p;
        var a = $('a', box); a.textContent = T.ok_wa; a.href = waUrl(waTxt);
        if (!box.parentNode) { f.replaceWith(box); }
        box.focus({ preventScroll: true }); box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      var ep = (window.NT && window.NT.endpoint) || C.endpoint;
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
      fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(crm), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(tm); render(r.ok); }, function () { clearTimeout(tm); render(false); })
        .then(null, function () { btn.disabled = false; btn.innerHTML = old; });
    });
  }

  // ---------- pianta 3D ----------
  var stage = $('.p3');
  if (!stage) return;
  var wrap = $('.p3-wrap'), lvBtns = $$('.p3-lv button'), lists = $$('.p3-list'), live = $('.p3-live'), tip = $('.p3-tip'), reset = $('.p3-reset');
  var svgs = $$('.p3-svg', stage), api = null, cur = Object.keys(C.levels)[0];
  function setLevel(lv) {
    cur = lv;
    lvBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lv === lv ? 'true' : 'false'); });
    lists.forEach(function (l) { l.hidden = l.dataset.lv !== lv; });
    svgs.forEach(function (s) { s.hidden = s.dataset.lv !== lv; });
    mark(null);
    if (api) api.level(lv);
  }
  function mark(sel) {   // sel = {lv, key} o null
    $$('.p3-list button').forEach(function (b) { b.setAttribute('aria-pressed', sel && b.dataset.k === sel.key && b.dataset.lv === sel.lv ? 'true' : 'false'); });
    $$('.p3-svg path[data-k]').forEach(function (p) { p.classList.toggle('sel', !!sel && p.closest('svg').dataset.lv === sel.lv && p.dataset.k === sel.key); });
    var r = sel && (C.rooms[sel.lv] || {})[sel.key];
    if (r) {
      $('b', tip).textContent = r.n; $('span', tip).textContent = r.a; $('span', tip).hidden = !r.a;
      live.textContent = r.n + (r.a ? ', ' + r.a : '');
    } else { tip.hidden = true; live.textContent = ''; }
  }
  setLevel(cur);
  lvBtns.forEach(function (b) { b.addEventListener('click', function () { setLevel(b.dataset.lv); }); });
  $$('.p3-list button').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      if (api) { if (on) api.clear(); else api.select(b.dataset.lv, b.dataset.k); }
      else mark(on ? null : { lv: b.dataset.lv, key: b.dataset.k });
    });
  });
  if (reset) reset.addEventListener('click', function () { if (api) { api.clear(); api.reset(); } });

  function webgl() { try { var c = d.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  if (!webgl() || !('IntersectionObserver' in window)) return;          // resta la pianta 2D
  var started = false, btn = $('.p3-load');
  function start() {
    if (started) return; started = true; if (btn) btn.hidden = true;
    var url = new URL(C.three, BASE).href, plan = new URL(stage.dataset.plan, location.href).href;
    Promise.all([import(url), fetch(plan).then(function (r) { if (!r.ok) throw 0; return r.json(); })]).then(function (res) {
      var m = res[0], data = res[1];
      api = m.mount(stage, data, { rooms: C.rooms, tip: tip, onSelect: function (u) { mark(u ? { lv: u.lv, key: u.key } : null); } });
      if (!api) return;
      stage.classList.add('p3-on'); wrap.classList.add('p3-ready'); if (reset) reset.hidden = false;
      if (cur !== Object.keys(C.levels)[0]) api.level(cur);
    }).catch(function () { started = false; stage.classList.remove('p3-on'); });
  }
  if (de.classList.contains('lite') && btn) {     // telefoni lenti / risparmio dati: la 3D solo su richiesta
    btn.hidden = false; btn.addEventListener('click', start);
  } else {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px 0px' });
    io.observe(stage);
  }
})();
