import { q } from '../lib/sanity';

export async function GET() {
  const SITE = (import.meta.env.PUBLIC_SITE_URL || 'https://silviacquistapace.it').replace(/\/$/, '');
  const projects = (await q(`*[_type=="project" && defined(slug.current)]{"slug": slug.current, _updatedAt}`)) || [];
  const fixed = ['/', '/personali', '/commissionati', '/valtellina', '/contatti'];
  const urls = [
    ...fixed.map((p) => ({ loc: SITE + p })),
    ...projects.map((p: any) => ({ loc: `${SITE}/progetti/${p.slug}`, lastmod: (p._updatedAt || '').slice(0, 10) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u: any) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
