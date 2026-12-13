/* Testi in italiano e inglese: per cambiare una frase, modifica qui */
var TEXTS = {
  it: {
    contact: "→ Get in touch ←",
    location: "Valtellina, Lombardia\ndisponibile worldwide",
    boxProject: "Raccontami\ndel tuo progetto\u2026",
    boxStory: "Raccontami\nuna storia\u2026",
    aboutLabel: "01 — Chi sono",
    intro: 'Sono una fotografa indipendente con base tra Milano e la Valtellina. Nel mio lavoro convivono due approcci, il <a href="reportage.html">reportage</a> e i progetti <a href="commercial.html">commerciali</a>.',
    dark: "Dark", light: "Light"
  },
  en: {
    contact: "→ Get in touch ←",
    location: "Valtellina, Lombardy\navailable worldwide",
    boxProject: "Tell me\nabout your project\u2026",
    boxStory: "Tell me\na story\u2026",
    aboutLabel: "01 — About",
    intro: 'I\u2019m an independent photographer based between Milan and Valtellina. My work combines two approaches: <a href="reportage.html">reportage</a> and <a href="commercial.html">commercial</a> projects.',
    dark: "Dark", light: "Light"
  }
};

var root = document.documentElement;

function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

function render() {
  var t = TEXTS[root.lang] || TEXTS.it;
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t[el.dataset.i18n]; });
  var intro = document.getElementById('intro'); if (intro) intro.innerHTML = t.intro;
  document.getElementById('themeLabel').textContent = root.dataset.theme === 'dark' ? t.dark : t.light;
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === root.lang));
  });
}

document.querySelectorAll('[data-lang]').forEach(function (b) {
  b.addEventListener('click', function () { root.lang = b.dataset.lang; save('lang', root.lang); render(); });
});
document.getElementById('theme').addEventListener('click', function () {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', root.dataset.theme); render();
});
render();

/* Archivio e gallerie dei progetti: le immagini si ingrandiscono (Esc per chiudere, frecce per scorrere) */
(function () {
  var items = [].slice.call(document.querySelectorAll('.arch, .zoom'));
  if (!items.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Immagine ingrandita');
  box.innerHTML = '<div class="lb-stage"></div><div class="lb-bar">' +
    '<button type="button" data-lb="prev" aria-label="Precedente">\u2190</button>' +
    '<button type="button" data-lb="close" aria-label="Chiudi">\u00d7</button>' +
    '<button type="button" data-lb="next" aria-label="Successiva">\u2192</button></div>';
  document.body.appendChild(box);
  var stage = box.querySelector('.lb-stage'), current = 0, opener = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var img = items[current].querySelector('img'), el;
    stage.innerHTML = '';
    if (img) { el = document.createElement('img'); el.src = img.dataset.full || img.src; el.alt = img.alt || ''; }
    else { el = document.createElement('div'); el.className = 'thumb lb-placeholder'; }
    stage.appendChild(el);
  }
  function open(i) {
    opener = document.activeElement; show(i); box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('[data-lb="close"]').focus();
  }
  function close() {
    box.hidden = true; document.body.style.overflow = '';
    if (opener) opener.focus();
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
