/* ============================================
   GUEDIGITAL — Helper bersama untuk Netlify Functions (server-side)
   ============================================ */

import crypto from 'node:crypto';

export const ADMIN_FEE = 1000;

export const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

// Isi request jadi objek; null kalau bukan JSON objek
export async function parseBody(req) {
  const b = await req.json().catch(() => null);
  return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
}

// Bandingkan dua teks tanpa membocorkan isinya lewat lama waktu proses
const sha = s => crypto.createHash('sha256').update(String(s ?? '')).digest();
export const sama = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

export const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

// "0812-3456-7890" / "+62812..." -> "62812..."; null kalau bukan nomor HP Indonesia
export function phone(contact) {
  const n = String(contact || '').replace(/[\s\-+().]/g, '').replace(/^0/, '62');
  return /^628\d{7,11}$/.test(n) ? n : null;
}

// Kirim WhatsApp via Fonnte. Return false kalau kontaknya bukan nomor HP
export async function kirimWA(order) {
  const target = phone(order.contact);
  if (!target) return false;

  const detail = `Produk: ${order.product_name}\nPilihan: ${order.nominal_label}`;
  const tujuan = order.target_id ? `\nID tujuan: ${order.target_id}` : '';
  const akhir = `Order ID: ${order.order_code}\nTotal: Rp${Number(order.total).toLocaleString('id-ID')}\n\nTerima kasih sudah belanja di GUEDIGITAL.`;
  const message = order.voucher_code
    ? `*GUEDIGITAL: pesanan selesai*\n\n${detail}\n\n*Kode voucher kamu:*\n${order.voucher_code}\n\nJangan bagikan kode ini ke siapa pun.\n\n${akhir}`
    : order.fulfillment_status === 'success'
      ? `*GUEDIGITAL: pesanan selesai*\n\n${detail}${tujuan}\n\n${akhir}`
      : `*GUEDIGITAL: pembayaran diterima*\n\n${detail}${tujuan}\n\nPesanan kamu sedang diproses. Kami kabari lagi setelah selesai.\n\n${akhir}`;

  const res = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: { Authorization: process.env.FONNTE_TOKEN },
    body: new URLSearchParams({ target, message, countryCode: '62' })
  });
  const hasil = await res.json().catch(() => ({}));
  if (!res.ok || hasil.status === false) throw new Error('Fonnte menolak pesan: ' + (hasil.reason || res.status));
  return true;
}
