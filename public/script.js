var root = document.documentElement;
function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

function render() {
  document.querySelectorAll('.themeLabel').forEach(function (label) { label.textContent = root.dataset.theme === 'dark' ? 'Dark' : 'Light'; });
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === root.lang));
  });
}
document.querySelectorAll('[data-lang]').forEach(function (b) {
  b.addEventListener('click', function () { root.lang = b.dataset.lang; save('lang', root.lang); render(); });
});
document.querySelectorAll('[data-theme-btn]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme', root.dataset.theme); render();
  });
});

/* Menu su telefono: una sola riga in alto, le voci si aprono a tutto schermo */
(function () {
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (!btn || !menu) return;
  function set(open) {
    menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }
  btn.addEventListener('click', function () { set(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 720) set(false); });
})();

/* Testo lungo su telefono: si apre con "Leggi tutto" */
document.querySelectorAll('.more').forEach(function (m) {
  m.addEventListener('click', function () {
    var p = m.previousElementSibling; if (!p) return;
    var open = p.classList.toggle('open'); m.setAttribute('aria-expanded', String(open));
  });
});
render();

/* Pagina contatti: il testo intro arriva al massimo fino alla fine del titolo (i puntini di sospensione) */
function fitIntro() {
  var ci = document.querySelector('.contact-info'), h = document.querySelector('.crow h2');
  if (!ci || !h) return;
  if (window.innerWidth <= 720) { ci.style.removeProperty('--intro-w'); return; }
  var sp = [].slice.call(h.children).filter(function (e) { return e.offsetParent !== null; })[0] || h;
  var r = document.createRange(); r.selectNodeContents(sp);
  var w = r.getBoundingClientRect().right - ci.getBoundingClientRect().left;
  if (w > 100) ci.style.setProperty('--intro-w', Math.round(w) + 'px');
}
fitIntro();
window.addEventListener('resize', fitIntro);
window.addEventListener('load', fitIntro);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitIntro);
document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(fitIntro, 0); }); });


/* Proporzioni delle foto: si leggono dalla foto vera appena si carica, così nessuna foto può occupare più spazio del dovuto (niente buchi) */
/* Righe giustificate della galleria: ogni riga riempie tutta la larghezza, foto della stessa riga alla stessa altezza.
   Le sequenze (.unit con più foto) non si spezzano mai. */
function justify() {
  [].forEach.call(document.querySelectorAll('.gallery .jgroup'), function (g) {
    var W = g.clientWidth; if (!W) return;
    var GAP = parseFloat(getComputedStyle(g).columnGap) || 16;
    var mob = window.innerWidth <= 720;
    var target = mob ? Math.round((W - GAP) / 2 / 0.8) : Math.max(200, Math.min(420, window.innerWidth * 0.24));
    var units = [].slice.call(g.children).map(function (u) {
      return { el: u, R: parseFloat(u.style.getPropertyValue('--r')) || 0.8, n: +u.getAttribute('data-n') || 1 };
    });
    function h(row) { var R = 0, n = 0; row.forEach(function (u) { R += u.R; n += u.n; }); return (W - GAP * (n - 1)) / R; }
    function apply(row, H) { row.forEach(function (u) { u.el.style.flex = 'none'; u.el.style.width = Math.floor(H * u.R + GAP * (u.n - 1)) + 'px'; }); }
    // Divide tutte le unita' in righe tutte giustificate, scegliendo la divisione con altezze piu' vicine a quella ideale (nessun buco sull'ultima riga)
    var n = units.length; if (!n) return;
    function cost(i, j) {
      if (mob && j - i > 2) return 1e9; /* telefono: al massimo due colonne */
      var H = h(units.slice(i, j)), l = Math.log(H / target); return l * l + (mob && j - i === 1 ? 0.35 : 0);
    }
    var best = null, INF = 1e18, k, j2, i2;
    for (k = 1; k <= n; k++) {
      var dp = [], from = [];
      for (j2 = 0; j2 <= n; j2++) { dp.push(INF); from.push(-1); }
      dp[0] = 0;
      for (var r = 1; r <= k; r++) {
        var nd = [], nf = [];
        for (j2 = 0; j2 <= n; j2++) { nd.push(INF); nf.push(-1); }
        for (j2 = r; j2 <= n; j2++) for (i2 = r - 1; i2 < j2; i2++) {
          if (dp[i2] >= INF) continue;
          var c = dp[i2] + cost(i2, j2);
          if (c < nd[j2]) { nd[j2] = c; nf[j2] = i2; }
        }
        dp = nd; from.push(nf); from = from.length ? from : from;
        if (r === k) { if (!best || dp[n] < best.c) best = { c: dp[n], k: k }; }
      }
    }
    // ricostruzione con k righe
    var cuts = [], bk = best.k;
    (function () {
      var D = [], F = [], r, jj, ii;
      D[0] = []; for (jj = 0; jj <= n; jj++) D[0][jj] = jj === 0 ? 0 : INF;
      for (r = 1; r <= bk; r++) { D[r] = []; F[r] = []; for (jj = 0; jj <= n; jj++) { D[r][jj] = INF; F[r][jj] = -1; }
        for (jj = r; jj <= n; jj++) for (ii = r - 1; ii < jj; ii++) { if (D[r-1][ii] >= INF) continue; var c = D[r-1][ii] + cost(ii, jj); if (c < D[r][jj]) { D[r][jj] = c; F[r][jj] = ii; } } }
      var e = n; for (r = bk; r >= 1; r--) { cuts.unshift([F[r][e], e]); e = F[r][e]; }
    })();
    cuts.forEach(function (c) {
      var rw = units.slice(c[0], c[1]), H = h(rw), cap = target * 2;
      rw.forEach(function (u) { u.el.style.marginLeft = ''; });
      if (H > cap) {
        /* riga troppo alta (poche foto): si ferma a un'altezza ragionevole e resta al centro, senza ingrandire oltre */
        apply(rw, cap);
        var used = 0, n2 = 0; rw.forEach(function (u) { used += Math.floor(cap * u.R + GAP * (u.n - 1)); n2++; });
        used += GAP * (n2 - 1);
        rw[0].el.style.marginLeft = Math.max(0, Math.floor((W - used) / 2)) + 'px';
      } else apply(rw, H);
    });
  });
}
window.addEventListener('resize', justify);
window.addEventListener('load', justify);
justify();

(function () {
  function fix(im) {
    var host = im.closest('.zoom, .arch');
    if (!host || !im.naturalWidth || !im.naturalHeight || im.offsetParent === null) return;
    host.style.setProperty('--r', (im.naturalWidth / im.naturalHeight).toFixed(4));
    var unit = host.closest('.unit');
    if (unit) {
      var sum = 0;
      [].forEach.call(unit.querySelectorAll('.zoom, .arch'), function (z) { sum += parseFloat(z.style.getPropertyValue('--r')) || 0.8; });
      unit.style.setProperty('--r', sum.toFixed(4));
    }
    justify();
  }
  [].forEach.call(document.querySelectorAll('.zoom img, .arch img'), function (im) {
    if (im.complete) fix(im); else im.addEventListener('load', function () { fix(im); });
  });
})();

/* Archivio e gallerie dei progetti: le immagini si ingrandiscono (Esc per chiudere, frecce per scorrere) */
(function () {
  var items = [].slice.call(document.querySelectorAll('.arch, .zoom, .vid-zoom'));
  if (!items.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Immagine ingrandita');
  box.innerHTML = '<div class="lb-stage"></div><p class="lb-cap" hidden></p><div class="lb-bar">' +
    '<button type="button" data-lb="prev" aria-label="Precedente">\u2190</button>' +
    '<button type="button" data-lb="close" aria-label="Chiudi">\u00d7</button>' +
    '<button type="button" data-lb="next" aria-label="Successiva">\u2192</button></div>';
  document.body.appendChild(box);
  var stage = box.querySelector('.lb-stage'), current = 0, opener = null, paused = [];
  // i video della pagina fermati per aprire l'ingrandimento ripartono quando si chiude o si passa ad un altro
  function resume() { paused.forEach(function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }); paused = []; }

  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current], el, img = null;
    [].forEach.call(it.querySelectorAll('img'), function (x) { if (!img || x.offsetParent !== null) img = x; });
    stage.innerHTML = ''; resume();
    if (it.classList.contains('vid-zoom')) {
      if (it.dataset.file) {
        el = document.createElement('video'); el.src = it.dataset.file; el.controls = true; el.autoplay = true; el.playsInline = true;
        if (it.dataset.loop) { el.loop = true; el.muted = true; }
      } else { el = document.createElement('iframe'); el.src = it.dataset.embed; el.title = 'Video'; el.allow = 'fullscreen; picture-in-picture'; el.allowFullscreen = true; }
      var src = it.closest('.vid-box') && it.closest('.vid-box').querySelector('video'); if (src && !src.paused) { src.pause(); paused.push(src); }
    } else if (img) { el = document.createElement('img'); el.src = img.dataset.full || img.src; el.alt = img.alt || ''; }
    else { el = document.createElement('div'); el.className = 'thumb lb-placeholder'; }
    stage.appendChild(el);
    var cp = it.parentNode && it.parentNode.querySelector('.cap'), lc = box.querySelector('.lb-cap');
    lc.innerHTML = cp ? cp.innerHTML : ''; lc.hidden = !cp;
  }
  function open(i) {
    opener = document.activeElement; show(i); box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('[data-lb="close"]').focus();
  }
  function close() {
    box.hidden = true; document.body.style.overflow = '';
    stage.innerHTML = ''; resume();
    if (opener) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
  }
  items.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
  box.addEventListener('click', function (e) {
    var a = e.target.dataset && e.target.dataset.lb;
    if (a === 'close' || e.target === box || e.target === stage) close();
    else if (a === 'prev') show(current - 1);
    else if (a === 'next') show(current + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });
})();

/* Showreel: pulsante audio + video IT/EN (parte solo quello della lingua attiva) */
(function () {
  var secs = document.querySelectorAll('.showreel');
  secs.forEach(function (sec) {
    var btn = sec.querySelector('.sound'), vid = sec.querySelector('video');
    if (!btn || !vid) return;
    vid.loop = true; vid.addEventListener('ended', function () { vid.currentTime = 0; var p = vid.play(); if (p && p.catch) p.catch(function () {}); });
    var fs = sec.querySelector('.fs');
    if (fs) fs.addEventListener('click', function () {
      var d = document;
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
      var r = sec.requestFullscreen || sec.webkitRequestFullscreen;
      if (r) { var p = r.call(sec); if (p && p.catch) p.catch(function () { if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen(); }); }
      else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
    });
    function label() { btn.textContent = vid.muted ? 'Sound off' : 'Sound on'; }
    btn.addEventListener('click', function () { vid.muted = !vid.muted; label(); });
    label();
  });
  function sync() {
    document.querySelectorAll('.showreel video').forEach(function (v) {
      if (v.offsetParent === null) { v.pause(); v.muted = true; }
      else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(sync, 0); }); });
  sync();
})();

/* Torna in alto */
(function () {
  var b = document.querySelector('.to-top'); if (!b) return;
  function check() { b.classList.toggle('show', window.scrollY > Math.max(30, Math.min(window.innerHeight * 0.6, 400, (document.documentElement.scrollHeight - window.innerHeight) * 0.5))); }
  window.addEventListener('scroll', check, { passive: true }); check();
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();




/* Copertine dei progetti: scorrimento laterale (trascinamento, frecce, barra di avanzamento) */
document.querySelectorAll('.main-projects').forEach(function (st) {
  var ctl = st.nextElementSibling;
  if (!ctl || !ctl.classList.contains('hs-ctl')) return;
  var bar = ctl.querySelector('i');
  function upd() {
    var over = st.scrollWidth - st.clientWidth > 4;
    ctl.classList.toggle('off', !over);
    if (!over) return;
    var w = st.clientWidth / st.scrollWidth * 100, m = st.scrollWidth - st.clientWidth;
    bar.style.width = w + '%'; bar.style.left = (st.scrollLeft / m * (100 - w)) + '%';
  }
  st.addEventListener('scroll', upd); window.addEventListener('resize', upd); window.addEventListener('load', upd); upd();
  ctl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hs]'); if (!b) return;
    if (st.classList.contains('pinned')) window.scrollBy({ top: +b.dataset.hs * st.clientWidth * .6, behavior: 'smooth' });
    else st.scrollBy({ left: +b.dataset.hs * st.clientWidth * .6, behavior: 'smooth' });
  });
  var down = false, sx = 0, sl = 0, moved = 0;
  st.addEventListener('mousedown', function (e) { if (e.button) return; st._lx = null; down = true; sx = e.pageX; sl = st.scrollLeft; moved = 0; });
  window.addEventListener('mousemove', function (e) {
    if (!down) return; moved = Math.abs(e.pageX - sx);
    if (moved > 4) {
      st.classList.add('drag');
      if (st.classList.contains('pinned')) { window.scrollBy(0, -(e.pageX - (st._lx == null ? sx : st._lx))); st._lx = e.pageX; }
      else st.scrollLeft = sl - (e.pageX - sx);
    }
  });
  window.addEventListener('mouseup', function () { down = false; setTimeout(function () { st.classList.remove('drag'); }, 0); });
  st.addEventListener('click', function (e) { if (moved > 4) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  st.querySelectorAll('img').forEach(function (i) { i.addEventListener('load', upd); });
});


/* Testi che si accendono parola per parola mentre scorri: dal grigio al colore di contrasto */
(function () {
  var els = [].slice.call(document.querySelectorAll('.intro, .lead, .summary, .contact-info > p.bio'));
  if (!els.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mix = window.CSS && CSS.supports && CSS.supports('color', 'color-mix(in srgb, red 50%, blue)');
  els.forEach(function (el) {
    var words = [];
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (s) {
            if (!s) return;
            if (/^\s+$/.test(s)) { frag.appendChild(document.createTextNode(s)); return; }
            var sp = document.createElement('span'); sp.className = 'rw'; sp.textContent = s; frag.appendChild(sp); words.push(sp);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    el._rw = words;
  });
  function paint(w, t) {
    if (mix) w.style.color = 'color-mix(in srgb, var(--fg) ' + Math.round(t * 100) + '%, var(--muted))';
    else w.style.opacity = String(0.3 + 0.7 * t);
  }
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight, de = document.documentElement;
    var atEnd = reduce || de.scrollHeight - vh <= 4 || window.scrollY >= de.scrollHeight - vh - 4;
    els.forEach(function (el) {
      var ws = el._rw.filter(function (w) { return w.offsetParent !== null; });
      if (!ws.length) return;
      // Ogni parola si accende in base alla sua posizione sullo schermo: grigia sotto, accesa quando arriva alla "linea di lettura"
      var about = el.closest && el.closest('.about-n'), from = about ? vh * 0.98 : vh * 0.8, to = about ? vh * 0.8 : vh * 0.45;
      ws.forEach(function (w) {
        var t = atEnd ? 1 : Math.max(0, Math.min(1, (from - w.getBoundingClientRect().top) / (from - to)));
        paint(w, t);
        if (about && mix) {
          if (t >= 1) { w.style.textShadow = ''; }
          else {
            w.style.color = 'color-mix(in srgb, var(--fg) ' + Math.round(t * 100) + '%, transparent)';
            w.style.textShadow = '0 0 ' + ((1 - t) * 7).toFixed(1) + 'px color-mix(in srgb, var(--fg) ' + Math.round((1 - t) * 85) + '%, transparent)';
          }
        }
      });
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  window.addEventListener('load', req);
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(update, 0); }); });
  update();
})();


/* Pagina progetto: testo lungo accorciato, "Leggi tutto" lo apre */
(function () {
  var w = document.querySelector('.sum-wrap'); if (!w) return;
  var s = w.querySelector('.summary'), b = w.querySelector('.pmore');
  function measure() {
    if (w.classList.contains('open')) return;
    w.classList.remove('clamped'); s.style.maxHeight = '';
    if (window.innerWidth > 720) { b.hidden = true; return; }
    var line = parseFloat(getComputedStyle(s).lineHeight) || 24;
    var tall = s.scrollHeight > line * 12.1;
    w.classList.toggle('clamped', tall);
    b.hidden = !tall;
  }
  b.addEventListener('click', function () {
    var open = !w.classList.contains('open');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      w.classList.add('open'); s.style.maxHeight = s.scrollHeight + 'px';
      setTimeout(function () { if (w.classList.contains('open')) s.style.maxHeight = 'none'; }, 400);
    } else {
      s.style.maxHeight = s.scrollHeight + 'px'; void s.offsetHeight;
      w.classList.remove('open'); s.style.maxHeight = '';
    }
  });
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  document.querySelectorAll('[data-lang]').forEach(function (x) { x.addEventListener('click', function () { setTimeout(measure, 0); }); });
})();


/* Copertine dei progetti su computer: quando la riga è davanti a te la pagina si ferma, la riga scorre di lato
   fino all'ultimo progetto (e un po' oltre), poi la pagina riprende a scendere */
(function () {
  var strips = [].slice.call(document.querySelectorAll('.main-projects'));
  if (!strips.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = strips.map(function (st) {
    var ctl = st.nextElementSibling;
    if (!ctl || !ctl.classList.contains('hs-ctl')) return null;
    var pin = document.createElement('div'); pin.className = 'hpin';
    var inn = document.createElement('div'); inn.className = 'hpin-in';
    st.parentNode.insertBefore(pin, st); pin.appendChild(inn); inn.appendChild(st); inn.appendChild(ctl);
    st.style.scrollSnapType = 'none';
    return { st: st, pin: pin, inn: inn, over: 0, dist: 0, top: 64, cur: 0, tgt: 0 };
  }).filter(Boolean);
  var raf = 0;
  function layout() {
    var vh = window.innerHeight;
    items.forEach(function (it) {
      it.pin.style.height = ''; it.inn.style.position = ''; it.over = 0; it.st.classList.remove('pinned');
      var over = it.st.scrollWidth - it.st.clientWidth, ih = it.inn.offsetHeight;
      if (reduce || over <= 4 || ih > vh - 72) return;
      it.over = over; it.dist = over * 1.7; it.lead = vh * 0.35; it.tail = vh * 0.6; it.st.classList.add('pinned');
      it.top = Math.max(64, Math.round((vh - ih) / 2));
      it.pin.style.height = Math.round(ih + it.lead + it.dist + it.tail) + 'px';   // sosta iniziale + scorrimento lento + sosta finale
      it.inn.style.position = 'sticky'; it.inn.style.top = it.top + 'px';
    });
    go();
  }
  function go() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0; var again = false;
    items.forEach(function (it) {
      if (!it.over) return;
      var t = -(it.pin.getBoundingClientRect().top - it.top);
      it.tgt = Math.max(0, Math.min(1, (t - it.lead) / it.dist)) * it.over;
      it.cur += (it.tgt - it.cur) * 0.12;
      if (Math.abs(it.tgt - it.cur) < 0.5) it.cur = it.tgt; else again = true;
      it.st.scrollLeft = it.cur;
    });
    if (again) raf = requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', go, { passive: true });
  // su telefono la barra del browser cambia l'altezza mentre scorri: si ricalcola solo se cambia davvero la finestra
  var lw = window.innerWidth, lh = window.innerHeight;
  window.addEventListener('resize', function () {
    var w = window.innerWidth, h = window.innerHeight;
    if (w === lw && Math.abs(h - lh) < 160) return;
    lw = w; lh = h; layout();
  });
  window.addEventListener('load', layout);
  document.querySelectorAll('.main-projects img').forEach(function (i) { i.addEventListener('load', layout); });
  items.forEach(function (it) {
    it.st.addEventListener('click', function () {}, true);
    var ctl = it.inn.querySelector('.hs-ctl');
    // frecce: fanno avanzare la pagina (e quindi la riga)
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hs]'); if (!b || !it.over) return;
      e.stopImmediatePropagation(); window.scrollBy({ top: +b.dataset.hs * it.dist * 0.3, behavior: 'smooth' });
    }, true);
  });
  layout();
})();

/* Home nuova: ogni progetto è una schermata. Entra ingrandendosi (angoli arrotondati che si squadrano),
   poi quello dopo gli scorre sopra e lui si rimpicciolisce e si spegne un po'. Solo transform e opacità. */
(function () {
  var pj = [].slice.call(document.querySelectorAll('.stk .pj'));
  if (!pj.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  function C(x) { return Math.max(0, Math.min(1, x)); } function E(t) { return t * t * (3 - 2 * t); }
  var raf = 0;
  function upd() {
    raf = 0; var H = 46, vh = window.innerHeight, span = vh - H;
    pj.forEach(function (p, i) {
      var s = p.firstElementChild, e = E(C(1 - (p.getBoundingClientRect().top - H) / (span * .85)));
      var n = pj[i + 1], x = n ? E(C(1 - (n.getBoundingClientRect().top - H) / span)) : 0;
      s.style.transform = 'scale(' + ((.9 + .1 * e) * (1 - .08 * x)).toFixed(4) + ')';
      s.style.setProperty('--rad', (20 * (1 - e) + 16 * x).toFixed(1) + 'px');
      s.style.opacity = (1 - .65 * x).toFixed(3);
    });
  }
  function go() { if (!raf) raf = requestAnimationFrame(upd); }
  window.addEventListener('scroll', go, { passive: true }); window.addEventListener('resize', go); upd();
})();

/* Nome nell'header, come la GIF: si scrive, resta col cursore che lampeggia, si cancella lettera per lettera, e ricomincia. Non sfuma mai.
   Lo spazio è riservato, l'header non si muove. */
(function () {
  var nm = document.getElementById('name'), nt = document.getElementById('nt'), cur = nm && nm.querySelector('.cur');
  if (!nm || !nt || !cur || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var FULL = 'Silvia Acquistapace', i = FULL.length;
  function draw() { nt.textContent = FULL.slice(0, i); }
  function hold(ms, next) { cur.className = 'cur on blink'; setTimeout(function () { cur.className = 'cur on'; next(); }, ms); }
  function del() { if (i > 0) { i--; draw(); setTimeout(del, 55); } else setTimeout(write, 500); }
  function write() { if (i < FULL.length) { i++; draw(); setTimeout(write, FULL.charAt(i - 1) === ' ' ? 150 : 90); } else hold(2200, del); }
  hold(1800, del);
})();

/* Home nuova: video e GIF dei progetti. Prendo le proporzioni vere appena il file è carico e riadatto la riga; i video partono solo quando si vedono. */
(function () {
  var els = [].slice.call(document.querySelectorAll('.pj-r [data-m]'));
  function fit(el) {
    var w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
    if (!w || !h) return; el.style.setProperty('--r', (w / h).toFixed(4));
    var row = el.parentNode, kids = [].slice.call(row.querySelectorAll('img,video')), sum = 0;
    kids.forEach(function (k) { sum += parseFloat(k.style.getPropertyValue('--r')) || 1; });
    var box = row.parentNode; box.style.setProperty('--sr', sum.toFixed(4)); box.style.setProperty('--r1', (parseFloat(kids[0].style.getPropertyValue('--r')) || 1).toFixed(4));
  }
  els.forEach(function (el) {
    if (el.tagName === 'VIDEO') { el.addEventListener('loadedmetadata', function () { fit(el); }); if (el.readyState > 0) fit(el); }
    else { el.addEventListener('load', function () { fit(el); }); if (el.complete) fit(el); }
  });
  var vids = [].slice.call(document.querySelectorAll('.pj-r video, .hero-n video'));
  if (vids.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else e.target.pause(); }); }, { threshold: .15 });
    vids.forEach(function (v) { io.observe(v); });
  }
})();

/* Contatti su telefono: Progetti / Storie */
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.ctabs button')), rows = [].slice.call(document.querySelectorAll('.rows .crow'));
  tabs.forEach(function (b) { b.addEventListener('click', function () {
    var i = +b.dataset.ct; tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); });
    rows.forEach(function (r, k) { r.classList.toggle('on', k === i); });
  }); });
})();


/* Apertura interattiva della Home: sfondo disegnato in canvas (nitido a qualsiasi risoluzione) + frase che si mette a fuoco */
(function () {
  var hero = document.querySelector('.hero-f'); if (!hero) return;
  var cv = hero.querySelector('.hf-cv'), phs = hero.querySelector('.hf-sh .hf-ph');
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var de = document.documentElement;
  function isLight() { return de.getAttribute('data-theme') !== 'dark'; }
  var LOOKS = {
    '1': { L: [[.5, -.05, .75, .5], [.5, .2, .45, .18]], v: .85 },
    '2': { L: [[-.05, .35, .8, .5], [.2, .55, .4, .12]], v: .8 },
    '3': { L: [[.15, 0, .65, .42], [.95, .95, .7, .34]], v: .8 },
    '4': { L: [[.5, .62, .6, .3], [.5, .3, .5, .1]], v: .95 }
  };
  var look = LOOKS[hero.getAttribute('data-look')] || LOOKS['1'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, lw = 0, lh = 0;
  function rnd() { return Math.random() + Math.random() + Math.random() - 1.5; }
  function paint(w, h) {
    var light = isLight();
    cv.width = w; cv.height = h; var c = cv.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
    var S = Math.max(w, h);
    look.L.forEach(function (l) {
      var g = c.createRadialGradient(l[0] * w, l[1] * h, 0, l[0] * w, l[1] * h, l[2] * S);
      for (var i = 0; i <= 10; i++) { var t = i / 10; g.addColorStop(t, 'rgba(255,255,255,' + (l[3] * .72 * Math.pow(1 - t, 2.4)).toFixed(4) + ')'); }
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    c.globalCompositeOperation = 'multiply';
    var vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .2, w / 2, h / 2, S * .75);
    vg.addColorStop(0, '#fff'); vg.addColorStop(1, 'rgba(255,255,255,' + (1 - Math.min(1, look.v + .1)).toFixed(2) + ')');
    c.fillStyle = vg; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
    var d = c.getImageData(0, 0, w, h), p = d.data, g2 = (window.devicePixelRatio || 1) >= 2 ? 2 : 1;
    var gw = Math.ceil(w / g2), gh = Math.ceil(h / g2), nz = new Float32Array(gw * gh);
    for (var i2 = 0; i2 < nz.length; i2++) nz[i2] = rnd();
    for (var y = 0; y < h; y++) { var row = ((y / g2) | 0) * gw; for (var x = 0; x < w; x++) {
      var k = (y * w + x) * 4, L = p[k] / 255, a = .8 * (5 + 95 * L * (1.15 - L)), v = p[k] + nz[row + ((x / g2) | 0)] * a;
      v = v < 0 ? 0 : v > 255 ? 255 : v; if (light) v = 255 - v;
      p[k] = p[k + 1] = p[k + 2] = v; p[k + 3] = 255; } }
    c.putImageData(d, 0, 0);
  }
  var tx, ty, x, y, r = 0, tr, idle = 2200, last = -1e9, vis = true, raf = 0;
  function build() {
    var b = hero.getBoundingClientRect(); W = b.width; H = b.height; lw = innerWidth; lh = innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(W * 1.1 * dpr), h = Math.round(H * 1.1 * dpr);
    var cap = 3.2e6; if (w * h > cap) { var f = Math.sqrt(cap / (w * h)); w = Math.round(w * f); h = Math.round(h * f); }
    paint(w, h);
    if (tx === undefined) { tx = x = W / 2; ty = y = H / 2; }
    tr = W <= 720 ? Math.min(210, W * .5) : Math.min(170, Math.max(95, Math.min(W, H) * .2));
    idle = W <= 720 ? 1500 : 2200;
  }
  build();
  new MutationObserver(function () { build(); }).observe(de, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', function () { if (innerWidth === lw && Math.abs(innerHeight - lh) < 160) return; build(); });
  function pt(e) { var p = e.touches ? e.touches[0] : e, b = hero.getBoundingClientRect(); tx = p.clientX - b.left; ty = p.clientY - b.top; last = performance.now(); }
  if (fine) hero.addEventListener('mousemove', pt);
  function frame(t) {
    raf = 0; if (!vis) return;
    if (t - last > idle) { var s = t / 1000;
      if (W <= 720) { tx = W / 2 + Math.sin(s * .55) * W * .36; ty = H / 2 + Math.sin(s * .9) * H * .035; }
      else { tx = W / 2 + Math.sin(s * .23) * W * .26; ty = H / 2 + Math.sin(s * .31 + 1) * H * .14; } }
    var k = (performance.now() - last < 250) ? .22 : .07;
    x += (tx - x) * k; y += (ty - y) * k; r += (tr - r) * .12;
    var pr = phs.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    phs.style.setProperty('--x', x + 'px'); phs.style.setProperty('--y', (y - (pr.top - hr.top)) + 'px'); phs.style.setProperty('--r', r + 'px');
    if (!reduce) { var s2 = t / 1000; cv.style.transform = 'translate(' + (Math.sin(s2 * .07) * 1.4) + '%,' + (Math.cos(s2 * .05) * 1.1) + '%) scale(' + (1 + Math.sin(s2 * .04) * .02) + ')'; }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && vis) raf = requestAnimationFrame(frame); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) go(); }).observe(hero);
  go();
})();


/* Home: i progetti si aprono solo cliccando sulle immagini, non sul nero attorno */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.pj');
  if (a && !e.target.closest('.pj-w')) e.preventDefault();
});
