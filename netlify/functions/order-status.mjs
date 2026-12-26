/* ============================================
   GUEDIGITAL — Netlify Function: order-status
   Status pesanan (termasuk kode voucher). Dua cara membukanya:
   { orders: [{ code, key }] }   perangkat yang membuat pesanan
   { code, contact }             Order ID + kontak (atau User ID kalau kontaknya kosong)
   ============================================ */

import { baca, bacaOrder, KODE_ORDER, kunciOrder } from '../lib/store.mjs';
import { json, parseBody, phone, sama } from '../lib/shared.mjs';

const KOLOM = ['order_code', 'product_slug', 'product_name', 'nominal_label', 'target_id', 'total', 'payment_status', 'fulfillment_status', 'voucher_code', 'created_at'];
const publik = o => Object.fromEntries(KOLOM.map(k => [k, o[k]]));
const rapi = s => phone(s) || String(s ?? '').trim().toLowerCase();

export default async (req) => {
  if (req.method !== 'POST') return json(405, { message: 'Metode tidak didukung.' });
  const body = await parseBody(req);

  try {
    if (typeof body?.code === 'string') {
      const code = body.code.trim().toUpperCase(), isian = rapi(body.contact);
      const o = KODE_ORDER.test(code) && isian ? await baca(kunciOrder(code)) : null;
      if (!o || !sama(isian, rapi(o.contact || o.target_id))) return json(404, { message: 'Pesanan tidak ditemukan. Periksa lagi Order ID dan kontaknya, ya.' });
      return json(200, { orders: [publik(o)], key: o.kunci });
    }

    const minta = body?.orders;
    if (!Array.isArray(minta) || !minta.length || minta.length > 20) return json(400, { message: 'Permintaan tidak valid.' });
    // Pesanan tanpa kunci yang cocok diabaikan begitu saja
    const kunci = new Map(minta.filter(o => KODE_ORDER.test(o?.code) && typeof o.key === 'string').map(o => [o.code, o.key]));
    const orders = (await bacaOrder([...kunci.keys()])).filter(o => sama(o.kunci, kunci.get(o.order_code)));
    return json(200, { orders: orders.sort((a, b) => b.created_at.localeCompare(a.created_at)).map(publik) });
  } catch (err) {
    console.error('order-status error:', err);
    return json(500, { message: 'Gagal memuat status pesanan. Coba lagi.' });
  }
};
