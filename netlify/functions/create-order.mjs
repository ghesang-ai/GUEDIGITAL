/* ============================================
   GUEDIGITAL — Netlify Function: create-order
   Simpan pesanan + buat token pembayaran Midtrans

   Browser hanya mengirim PILIHAN pembeli. Harga, biaya admin, total, dan nama produk
   semuanya ditentukan di sini dari katalog.
   ============================================ */

import crypto from 'node:crypto';
import midtransClient from 'midtrans-client';
import { baca, kunciOrder, store } from '../lib/store.mjs';
import { ADMIN_FEE, isEmail, json, parseBody, phone } from '../lib/shared.mjs';

const gagal = (kode, message, code) => json(kode, { success: false, message, code });
const teks = (v, max) => String(v ?? '').trim().slice(0, max);
const METODE = ['qris', 'bank_transfer', 'ewallet'];

export default async (req) => {
  if (req.method !== 'POST') return gagal(405, 'Metode tidak didukung.');

  const body = await parseBody(req);
  if (!body || !Number.isInteger(body.nominalId)) return gagal(400, 'Permintaan tidak valid. Muat ulang halaman, ya.');

  // 1. Produk, nominal, dan harga dari katalog
  let katalog;
  try {
    katalog = await baca('katalog');
  } catch (err) {
    console.error('Baca katalog gagal:', err);
    return gagal(500, 'Gagal memeriksa pesanan. Coba lagi sebentar lagi.');
  }
  const p = katalog?.products.find(x => x.is_active && x.nominals.some(n => n.id === body.nominalId));
  const n = p?.nominals.find(x => x.id === body.nominalId && x.is_active);
  if (!n) return gagal(400, 'Voucher ini sudah tidak tersedia. Pilih yang lain, ya.');
  if (!(n.stock > 0) || !(n.price > 0)) return gagal(400, 'Stok voucher ini sedang habis. Pilih nominal lain, ya.');

  // 2. Data tujuan sesuai jenis produk
  const perluId = /^uid/.test(p.input_type), perluServer = p.input_type === 'uid_server';
  const targetId = perluId ? teks(body.targetId, 40) : '';
  const targetServer = perluServer ? teks(body.targetServer, 20) : '';
  const contact = teks(body.contact, 120);
  if (perluId && !targetId) return gagal(400, 'Isi User ID kamu dulu, ya.');
  if (perluServer && !targetServer) return gagal(400, 'Isi Server kamu dulu, ya.');
  if (contact && !phone(contact) && !isEmail(contact)) return gagal(400, 'Format nomor WhatsApp atau email belum benar.');
  if (!perluId && !contact) return gagal(400, 'Isi nomor WhatsApp atau email kamu dulu, ya.');

  // 3. Angka dari browser hanya dipakai untuk memastikan pembeli melihat total yang benar
  const total = n.price + ADMIN_FEE;
  if (body.expectedTotal !== total) return gagal(409, 'Harga baru saja berubah. Periksa total terbaru, lalu coba lagi.', 'PRICE_CHANGED');

  // 4. Simpan pesanan. `kunci` hanya diberikan ke pembuatnya, untuk membuka pesanan ini lagi
  const orderCode = `GUE-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const nominalLabel = [n.variant_group, n.label, n.region].filter(Boolean).join(' · ');
  const kunci = crypto.randomBytes(24).toString('hex');
  try {
    await store().setJSON(kunciOrder(orderCode), {
      order_code: orderCode, kunci,
      product_slug: p.slug, nominal_id: n.id, product_name: p.name, nominal_label: nominalLabel, source_name: n.source_name || null,
      target_id: targetId || null, target_server: targetServer || null, contact: contact || null,
      price: n.price, admin_fee: ADMIN_FEE, total,
      payment_method: METODE.includes(body.paymentMethod) ? body.paymentMethod : 'qris',
      payment_status: 'pending', fulfillment_status: 'pending', voucher_code: null,
      created_at: new Date().toISOString()
    }, { onlyIfNew: true });
  } catch (err) {
    console.error('Simpan order gagal:', err);
    return gagal(500, 'Gagal menyimpan pesanan. Coba lagi.');
  }

  // 5. Buat token Midtrans Snap
  const snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_ENV === 'production',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
  });
  try {
    const snapToken = await snap.createTransactionToken({
      transaction_details: { order_id: orderCode, gross_amount: total },
      customer_details: {
        first_name: 'Pelanggan',
        last_name: 'GUEDIGITAL',
        ...(phone(contact) ? { phone: phone(contact) } : {}),
        ...(isEmail(contact) ? { email: contact } : {})
      },
      item_details: [
        { id: String(n.id), name: `${p.name} - ${nominalLabel}`.substring(0, 50), price: n.price, quantity: 1 },
        { id: 'admin_fee', name: 'Biaya Admin', price: ADMIN_FEE, quantity: 1 }
      ],
      enabled_payments: ['qris', 'gopay', 'shopeepay', 'ovo', 'dana', 'bca_va', 'bni_va', 'bri_va', 'mandiri_va']
    });
    return json(200, { success: true, orderCode, orderKey: kunci, snapToken, total, adminFee: ADMIN_FEE });
  } catch (err) {
    console.error('Midtrans error:', err.message);
    await store().delete(kunciOrder(orderCode)).catch(() => {});
    return gagal(502, 'Gagal membuat sesi pembayaran. Coba lagi.');
  }
};
