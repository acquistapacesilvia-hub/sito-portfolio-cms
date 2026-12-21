/* Intro: il nome si scrive in basso, sale nell'header e resta; il testo della home si illumina parola per parola */
(function () {
  var root = document.documentElement, bg = document.getElementById('splash'), nm = document.getElementById('splash-name');
  if (!bg || !nm || !root.classList.contains('splash-on')) return;
  var out = nm.querySelector('.splash-t'), NAME = 'Silvia Acquistapace', i = 0, done = false, timer, started = false;
  try { sessionStorage.setItem('intro', '1'); } catch (e) {}
  var intro = document.querySelector('.intro'), words = [];
  if (intro) {
    (function wrap(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          if (!n.nodeValue.trim()) return;
          var f = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
            var sp = document.createElement('span'); sp.className = 'sw'; sp.textContent = t; f.appendChild(sp);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(intro);
    intro.classList.add('lit-pre');
    words = [].slice.call(intro.querySelectorAll('.sw')).filter(function (w) { return w.offsetParent !== null; });
  }
  function finish() {
    root.classList.remove('splash-on');
    bg.style.display = 'none'; nm.style.display = 'none';
    window.dispatchEvent(new Event('splashdone'));
  }
  function light() {
    var step = Math.min(45, 1600 / Math.max(1, words.length));
    words.forEach(function (w, k) { setTimeout(function () { w.classList.add('lit'); }, 200 + k * step); });
    [].forEach.call(document.querySelectorAll('.intro .sw'), function (w) { if (words.indexOf(w) < 0) w.classList.add('lit'); });
  }
  function reveal(skip) {
    if (done) return; done = true; clearTimeout(timer);
    bg.classList.add('out');
    light();
    var brand = document.querySelector('.bar:not(.foot) .brand .tw-full');
    if (skip || !brand || !nm.animate) { setTimeout(finish, skip ? 300 : 900); return; }
    var a = nm.getBoundingClientRect(), t = brand.getBoundingClientRect();
    var s = parseFloat(getComputedStyle(brand).fontSize) / parseFloat(getComputedStyle(nm).fontSize);
    var anim = nm.animate([{ transform: 'none' }, { transform: 'translate(' + (t.left - a.left) + 'px,' + (t.bottom - a.bottom) + 'px) scale(' + s + ')' }],
      { duration: 1100, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    anim.onfinish = function () {
      root.classList.remove('splash-on');
      nm.classList.add('gone'); nm.style.transition = 'opacity .3s ease'; nm.style.opacity = 0;
      window.dispatchEvent(new Event('splashdone'));
      setTimeout(function () { bg.style.display = 'none'; nm.style.display = 'none'; }, 400);
    };
  }
  bg.addEventListener('click', function () { reveal(true); });
  function type() {
    if (done) return;
    out.textContent = NAME.slice(0, i);
    if (i < NAME.length) { var d = NAME.charAt(i) === ' ' ? 150 : 55 + Math.random() * 60; i++; timer = setTimeout(type, d); }
    else timer = setTimeout(function () { reveal(false); }, 700);
  }
  function go() { if (started) return; started = true; type(); }
  try { document.fonts.load('600 20px "Geist Mono"').then(go, go); } catch (e) { go(); }
  setTimeout(go, 1500);
})();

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

/* Showreel: pulsante audio */
(function () {
  var btn = document.querySelector('.sound'), vid = document.querySelector('.showreel video');
  if (!btn || !vid) return;
  function label() { btn.textContent = vid.muted ? 'Sound off' : 'Sound on'; }
  btn.addEventListener('click', function () { vid.muted = !vid.muted; label(); });
  label();
})();

/* Torna in alto */
(function () {
  var b = document.querySelector('.to-top'); if (!b) return;
  function check() { b.classList.toggle('show', window.scrollY > Math.max(30, Math.min(window.innerHeight * 0.6, 400, (document.documentElement.scrollHeight - window.innerHeight) * 0.5))); }
  window.addEventListener('scroll', check, { passive: true }); check();
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();


/* Nome nell'header: si scrive come a computer, resta un momento, si cancella e riparte, in loop. Se si preferisce meno movimento resta fermo. */
(function () {
  var b = document.querySelector('.bar .brand'); if (!b) return;
  var full = b.querySelector('.tw-full'), live = b.querySelector('.tw-live'); if (!full || !live) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var text = full.textContent, i = 0, dir = 1;
  b.classList.add('typing');
  function tick() {
    live.textContent = text.slice(0, i);
    if (dir === 1) {
      if (i < text.length) { var ch = text.charAt(i); i++; setTimeout(tick, ch === ' ' ? 170 : 70 + Math.random() * 80); }
      else { dir = -1; setTimeout(tick, 2600); }
    } else {
      if (i > 0) { i--; setTimeout(tick, 38); }
      else { dir = 1; setTimeout(tick, 700); }
    }
  }
  if (document.documentElement.classList.contains('splash-on')) {
    window.addEventListener('splashdone', function () { i = text.length; dir = -1; live.textContent = text; setTimeout(tick, 2600); });
  } else setTimeout(tick, 500);
})();
