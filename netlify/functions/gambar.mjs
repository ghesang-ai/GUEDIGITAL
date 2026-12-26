/* GUEDIGITAL — Gambar produk yang diunggah admin: /gambar/<nama> */

import { store } from '../lib/store.mjs';

const JENIS = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };

export default async (req) => {
  const m = new URL(req.url).pathname.match(/^\/gambar\/([0-9a-f-]{36}\.(webp|jpg|png))$/);
  const isi = m && await store().get('gambar/' + m[1], { type: 'arrayBuffer' });
  if (!isi) return new Response('Tidak ditemukan', { status: 404 });
  // Nama file selalu baru setiap unggahan, jadi aman disimpan lama
  return new Response(isi, { headers: { 'Content-Type': JENIS[m[2]], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable', 'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable' } });
};

export const config = { path: '/gambar/*' };
