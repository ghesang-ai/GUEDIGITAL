/* GUEDIGITAL — Artikel News untuk pembaca. Tanpa ?id = daftar, dengan ?id = satu artikel lengkap. Draf tidak ikut */

import { baca } from '../lib/store.mjs';
import { json } from '../lib/shared.mjs';

const CDN = { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=60' };

export default async (req) => {
  try {
    const terbit = ((await baca('news'))?.items || []).filter(a => a.is_published).sort((a, b) => b.published_at.localeCompare(a.published_at));
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return json(200, { items: terbit.map(({ id, title, body, image_url, published_at }) => ({ id, title, image_url, published_at, summary: body.replace(/\s+/g, ' ').slice(0, 140) })) }, CDN);
    const a = terbit.find(x => x.id === id);
    if (!a) return json(404, { message: 'Artikel ini tidak ditemukan.' });
    return json(200, { article: { id: a.id, title: a.title, body: a.body, source: a.source, image_url: a.image_url, published_at: a.published_at } }, CDN);
  } catch (err) {
    console.error('news error:', err);
    return json(500, { message: 'News gagal dimuat. Coba lagi.' });
  }
};
