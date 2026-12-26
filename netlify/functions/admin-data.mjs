/* ============================================
   GUEDIGITAL — Data untuk halaman admin (khusus admin)
   ?apa=katalog                      seluruh katalog, termasuk harga modal
   ?apa=news                         semua artikel, termasuk draf
   ?apa=orders&limit=&sejak=&q=      pesanan terbaru + semua yang perlu diproses.
                                     sejak = pesanan mulai waktu itu ikut dimuat, q = cari Order ID
   ============================================ */

import { bukanAdmin, isAdmin } from '../lib/admin.mjs';
import { baca, bacaOrder, daftarKunci } from '../lib/store.mjs';
import { json } from '../lib/shared.mjs';

const MAKS = 1000;

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'Metode tidak didukung.' });
  if (!(await isAdmin(req))) return bukanAdmin();
  const q = new URL(req.url).searchParams;

  try {
    if (q.get('apa') === 'katalog') return json(200, { ok: true, products: (await baca('katalog'))?.products || [] });

    if (q.get('apa') === 'news') return json(200, { ok: true, items: (await baca('news'))?.items || [] });

    const [semua, proses] = await Promise.all([daftarKunci('order/'), daftarKunci('proses/')]);
    semua.sort().reverse(); // kode diawali waktu, jadi urutan ini = terbaru dulu
    const limit = Math.min(Number(q.get('limit')) || 50, MAKS), sejak = Number(q.get('sejak')) || Infinity, cari = (q.get('q') || '').trim().toUpperCase();
    const pilih = cari ? semua.filter(k => k.includes(cari)).slice(0, limit)
      : [...new Set([...semua.filter((k, i) => i < limit || Number(k.split('-')[1]) >= sejak).slice(0, MAKS), ...proses])];
    const orders = (await bacaOrder(pilih)).map(({ kunci, ...o }) => o).sort((a, b) => b.created_at.localeCompare(a.created_at));
    return json(200, { ok: true, orders, total: semua.length });
  } catch (err) {
    console.error('admin-data error:', err);
    return json(500, { error: 'Data gagal dimuat. Coba lagi.' });
  }
};
