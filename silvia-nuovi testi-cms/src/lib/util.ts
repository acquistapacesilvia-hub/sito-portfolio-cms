export const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function linkify(s = '') {
  let h = esc(s);
  // [testo](indirizzo): link scritto a mano. Se comincia con http si apre in una nuova scheda; se comincia con / resta sul sito.
  h = h.replace(/\[([^\]]+)\]\s?\(((?:https?:\/\/|mailto:|\/)[^\s)]+)\)/g, (_m, t, u) =>
    /^https?:/.test(u) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`);
  if (h.indexOf('<a ') > -1) return h;
  h = h.replace(/\b(personali|personal|reportage)\b/i, '<a href="/personali">$1</a>');
  h = h.replace(/\b(commissionati|commissioned|commerciali|commercial)\b/i, '<a href="/commissionati">$1</a>');
  return h;
}

export function embedUrl(u = '') {
  const y = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (y) return `https://www.youtube.com/embed/${y[1]}`;
  const v = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (v) return `https://player.vimeo.com/video/${v[1]}` + (v[2] ? `?h=${v[2]}` : '');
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
