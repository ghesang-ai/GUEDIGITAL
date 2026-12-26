/* ============================================
   GUEDIGITAL — Netlify Function: send-notif
   Kirim ulang notifikasi WhatsApp sebuah order (khusus admin)
   ============================================ */

import { bukanAdmin, isAdmin } from '../lib/admin.mjs';
import { baca, KODE_ORDER, kunciOrder } from '../lib/store.mjs';
import { json, kirimWA, parseBody } from '../lib/shared.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' });
  if (!(await isAdmin(req))) return bukanAdmin();

  // Isi pesan selalu dari penyimpanan, tidak bisa ditentukan pengirim request
  const kode = (await parseBody(req))?.orderCode;
  const order = KODE_ORDER.test(kode) ? await baca(kunciOrder(kode)) : null;
  if (!order) return json(404, { error: 'Order tidak ditemukan.' });
  if (order.payment_status !== 'paid') return json(400, { error: 'Order ini belum dibayar.' });

  try {
    return await kirimWA(order) ? json(200, { ok: true }) : json(400, { error: 'Kontak order ini bukan nomor WhatsApp.' });
  } catch (err) {
    console.error('Fonnte error:', err.message);
    return json(502, { error: 'WhatsApp gagal terkirim. Coba lagi.' });
  }
};
