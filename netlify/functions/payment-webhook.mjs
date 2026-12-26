/* ============================================
   GUEDIGITAL — Netlify Function: payment-webhook
   Terima & verifikasi notifikasi pembayaran Midtrans
   ============================================ */

import midtransClient from 'midtrans-client';
import { KODE_ORDER, kunciOrder, store, ubah, baca } from '../lib/store.mjs';
import { kirimWA, parseBody } from '../lib/shared.mjs';

const balas = (status, teks) => new Response(teks, { status });

export default async (req) => {
  if (req.method !== 'POST') return balas(405, 'Method Not Allowed');
  const notif = await parseBody(req);
  if (!notif) return balas(400, 'Invalid JSON');

  // 1. Tanyakan status aslinya ke Midtrans, isi notifikasi tidak dipercaya begitu saja
  const core = new midtransClient.CoreApi({
    isProduction: process.env.MIDTRANS_ENV === 'production',
    serverKey: process.env.MIDTRANS_SERVER_KEY
  });
  let st;
  try {
    st = await core.transaction.notification(notif);
  } catch (err) {
    console.error('Invalid Midtrans notification:', err.message);
    return balas(400, 'Invalid notification');
  }

  // Kalau penyimpanan gagal, balas 500 supaya Midtrans mengirim ulang
  try {
    return await proses(st);
  } catch (err) {
    console.error('payment-webhook error:', err);
    return balas(500, 'Storage error');
  }
};

async function proses(st) {
  const kode = st.order_id;
  const order = KODE_ORDER.test(kode) ? await baca(kunciOrder(kode)) : null;
  if (!order) return balas(404, 'Order not found');

  const lunas = st.transaction_status === 'settlement' || (st.transaction_status === 'capture' && st.fraud_status === 'accept');
  const batal = { cancel: 'failed', deny: 'failed', expire: 'expired' }[st.transaction_status];

  if (!lunas) {
    // Notifikasi yang datang terlambat tidak boleh membatalkan order yang sudah lunas
    if (batal) await ubah(kunciOrder(kode), o => o.payment_status === 'paid' ? null : { ...o, payment_status: batal, midtrans_transaction_id: st.transaction_id });
    return balas(200, 'ok');
  }

  // 2. Jumlah yang dibayar harus sama persis dengan total order
  if (Number(st.gross_amount) !== order.total) {
    console.error(`Jumlah tidak cocok untuk ${kode}: dibayar ${st.gross_amount}, seharusnya ${order.total}`);
    return balas(400, 'Amount mismatch');
  }

  // 3. Midtrans bisa mengirim notifikasi yang sama berkali-kali: hanya yang pertama mengubah order.
  //    Penanda ditulis lebih dulu supaya order lunas tidak pernah luput dari daftar admin
  if (order.fulfillment_status === 'pending') await store().set('proses/' + kode, '1');
  const { berubah: pertama, data: o } = await ubah(kunciOrder(kode), x => x.fulfillment_status !== 'pending' ? null
    : { ...x, payment_status: 'paid', fulfillment_status: 'processing', midtrans_transaction_id: st.transaction_id, paid_at: new Date().toISOString() });
  if (o.fulfillment_status !== 'processing') {
    await store().delete('proses/' + kode);
    return balas(200, 'ok');
  }

  // 4. Ada stok kode: langsung serahkan. Kalau tidak, order menunggu diproses admin
  const voucher = await ambilVoucher(o, pertama);
  let akhir = o, serah = false;
  if (voucher) {
    const r = await ubah(kunciOrder(kode), x => x.fulfillment_status === 'processing' ? { ...x, fulfillment_status: 'success', voucher_code: voucher } : null);
    akhir = r.data;
    serah = r.berubah;
    await store().delete('proses/' + kode);
  }
  if (pertama || serah) await kirimWA(akhir).catch(err => console.error('WA notif error:', err.message));
  return balas(200, 'ok');
}

// Satu kode hanya untuk satu order. Kalau proses sempat terputus lalu diulang, order mendapat kode yang sama
async function ambilVoucher(order, pertama) {
  let kode = null;
  await ubah('kode/' + order.nominal_id, stok => {
    kode = stok.terpakai.find(t => t.order === order.order_code)?.code || null;
    if (kode || !pertama || !stok.sisa.length) return null;
    kode = stok.sisa.shift();
    stok.terpakai.push({ code: kode, order: order.order_code, at: new Date().toISOString() });
    return stok;
  });
  return kode;
}
