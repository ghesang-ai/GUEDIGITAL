/* GUEDIGITAL — Katalog untuk pembeli. Harga modal dan nama supplier tidak pernah ikut dikirim */

import { baca } from '../lib/store.mjs';
import { json } from '../lib/shared.mjs';

export default async () => {
  try {
    const k = await baca('katalog');
    const products = (k?.products || []).filter(p => p.is_active).map(p => ({
      slug: p.slug, name: p.name, category: p.category, description: p.description, input_type: p.input_type, image_url: p.image_url || null,
      nominals: p.nominals.filter(n => n.is_active).map(n => ({ id: n.id, label: n.label, price: n.price, stock: n.stock, region: n.region, variant_group: n.variant_group }))
    }));
    // Disimpan CDN 1 menit supaya hemat kuota. Total tetap diperiksa ulang saat pesanan dibuat
    return json(200, { products }, products.length ? { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=60' } : {});
  } catch (err) {
    console.error('katalog error:', err);
    return json(500, { message: 'Daftar voucher gagal dimuat. Coba lagi.' });
  }
};
