import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

const client = createClient({ projectId: 'on12iq4z', dataset: 'production', apiVersion: '2024-01-01', useCdn: false });
const builder = createImageUrlBuilder(client);

export const img = (src: any, width = 1200) => (src?.asset ? builder.image({ _type: 'image', asset: src.asset }).width(width).auto('format').url() : '');

/* Se Sanity non risponde o non ci sono ancora contenuti, il sito si costruisce comunque (pagine vuote). */
export async function q(query: string, params: Record<string, unknown> = {}): Promise<any> {
  try { return await client.fetch(query, params); }
  catch (e: any) { console.warn('Sanity non raggiungibile:', e?.message); return null; }
}

/* srcset per le foto: il browser sceglie la larghezza giusta (meno peso su telefono) */
export const imgSet = (src: any, widths: number[] = [480, 800, 1200, 1800]) => (src?.asset ? widths.map((w) => `${img(src, w)} ${w}w`).join(', ') : '');
