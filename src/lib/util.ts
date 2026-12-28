export const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function linkify(s = '', vtOnly = false) {
  let h = esc(s);
  // [testo](indirizzo): link scritto a mano. Se comincia con http si apre in una nuova scheda; se comincia con / resta sul sito.
  h = h.replace(/\[([^\]]+)\]\s?\(((?:https?:\/\/|mailto:|\/)[^\s)]+)\)/g, (_m, t, u) =>
    /^https?:/.test(u) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`);
  const manual = h.indexOf('<a ') > -1;
  // La parola "Valtellina" (la prima volta, fuori dai link scritti a mano) porta alla pagina Valtellina.
  let done = /<a [^>]*href="\/valtellina"/.test(h);
  h = h.split(/(<a .*?<\/a>)/).map((seg) => (seg.startsWith('<a ') || done ? seg : seg.replace(/\bValtellina\b/, () => { done = true; return '<a href="/valtellina">Valtellina</a>'; }))).join('');
  if (manual || vtOnly) return h;
  h = h.replace(/\b(personali|personal|reportage)\b/i, '<a href="/personali">$1</a>');
  h = h.replace(/\b(commissionati|commissioned|commerciali|commercial)\b/i, '<a href="/commissionati">$1</a>');
  return h;
}

export function embedUrl(u = '') {
  const y = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (y) return `https://www.youtube.com/embed/${y[1]}?loop=1&playlist=${y[1]}&autoplay=1&mute=1&playsinline=1`;
  const v = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (v) return `https://player.vimeo.com/video/${v[1]}?loop=1&autoplay=1&muted=1&autopause=0` + (v[2] ? `&h=${v[2]}` : '');
  return '';
}

export function fileUrl(f: any) {
  const m = f?.asset?._ref?.match(/^file-(.+)-(\w+)$/);
  return m ? `https://cdn.sanity.io/files/on12iq4z/production/${m[1]}.${m[2]}` : '';
}

export function ratio(src: any) {
  const m = src?.asset?._ref?.match(/-(\d+)x(\d+)-/);
  return m ? Number((Number(m[1]) / Number(m[2])).toFixed(4)) : 1;
}

/* Categorie dei progetti: se manca l'inglese scritto a mano, traduce i termini più comuni */
const CAT: Record<string, string> = {
  'fotografia': 'photography', 'curatela': 'curation', 'post-produzione': 'post-production', 'post produzione': 'post-production',
  'direzione artistica': 'art direction', 'regia': 'direction', 'montaggio': 'editing', 'ritratti': 'portraits', 'ritratto': 'portrait',
  'eventi': 'events', 'evento': 'event', 'moda': 'fashion', 'campagna': 'campaign', 'campagne': 'campaigns', 'editoriale': 'editorial',
  'editoriali': 'editorials', 'grafica': 'graphic design', 'sito web': 'website', 'identità visiva': 'visual identity',
  'produzione': 'production', 'musica': 'music', 'concerti': 'concerts', 'video musicale': 'music video', 'video musicali': 'music videos',
  'ricerca visiva': 'visual research', 'ricerca': 'research', 'editoria': 'publishing', 'libro': 'book', 'libri': 'books', 'mostra': 'exhibition',
  'mostre': 'exhibitions', 'scrittura': 'writing', 'strategia': 'strategy', 'strategia social': 'social strategy', 'gestione social': 'social media management',
  'fotografia di scena': 'set photography', 'fotografia di moda': 'fashion photography', 'fotografia di evento': 'event photography', 'natura morta': 'still life',
  'architettura': 'architecture', 'cinema': 'film', 'video': 'video', 'sociale': 'social', 'progetto personale': 'personal project', 'ricerca personale': 'personal research',
  'progettazione': 'design', 'allestimento': 'set design', 'social media': 'social media', 'contenuti': 'content', 'documentario': 'documentary',
};
export function catEn(it = '', en = '') {
  if (en) return en;
  return it.split('/').map((x) => { const k = x.trim().toLowerCase(); return CAT[k] ? CAT[k].toUpperCase() : x.trim(); }).join(' / ');
}

/* Foto di un progetto per la Home nuova: quelle scelte a mano, oppure una combinazione di copertina + galleria
   la cui somma dei rapporti si avvicina allo schermo (così, affiancate, coprono la larghezza senza tagli). */
export function homePick(p: any, target = 1.8) {
  const hand = (p.homeImages || []).filter((x: any) => x?.asset).slice(0, 4);  // foto, video o GIF scelti a mano
  if (hand.length) return hand;
  const c = [p.cover, ...(p.gal || [])].filter((x: any) => x?.asset).slice(0, 6);
  if (!c.length) return [];
  const rs = c.map(ratio); let best = [0], bs = 1e9;
  for (let m = 1; m < 1 << c.length; m++) {
    if (!(m & 1)) continue;                       // la copertina c'è sempre
    const ix = c.map((_: any, i: number) => i).filter((i: number) => m & (1 << i));
    if (ix.length > 4) continue;
    const sc = Math.abs(ix.reduce((a: number, i: number) => a + rs[i], 0) - target) + (ix.length - 1) * 0.06;
    if (sc < bs) { bs = sc; best = ix; }
  }
  return best.map((i) => c[i]);
}

/* Un elemento della Home: foto, GIF o video. */
export function homeKind(m: any): 'img' | 'gif' | 'video' {
  if (m?._type !== 'image' && m?.asset?._ref?.startsWith('file-')) return /-gif$/.test(m.asset._ref) ? 'gif' : 'video';
  return 'img';
}
