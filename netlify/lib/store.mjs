/* ============================================
   GUEDIGITAL — Penyimpanan (Netlify Blobs, hanya bisa diakses server)

   katalog            semua produk, termasuk harga modal
   order/<kode>       satu pesanan
   proses/<kode>      penanda pesanan lunas yang menunggu admin
   kode/<nominalId>   stok kode voucher: { sisa: [], terpakai: [] }
   news               semua artikel News: { items: [] }, terbaru di depan
   gambar/<nama>      gambar produk dan artikel
   rahasia            kunci acak untuk sesi admin
   gagal/<ip>         hitungan salah password
   ============================================ */

import { getStore } from '@netlify/blobs';

// "strong": pembacaan selalu versi terbaru, perlu untuk order dan stok kode
export const store = () => getStore({ name: 'guedigital', consistency: 'strong' });

export const baca = key => store().get(key, { type: 'json' });

// Ubah satu data dengan aman walau ada permintaan lain bersamaan: hanya tersimpan kalau datanya
// belum berubah sejak dibaca, kalau tidak diulang dari versi terbaru. fn return null = batal.
// Return null kalau datanya tidak ada (dan `awal` tidak diisi)
export async function ubah(key, fn, awal) {
  const s = store();
  for (let coba = 0; coba < 12; coba++) {
    const lama = await s.getWithMetadata(key, { type: 'json' });
    if (!lama && awal === undefined) return null;
    const data = fn(structuredClone(lama ? lama.data : awal));
    if (!data) return { berubah: false, data: lama?.data ?? awal };
    const { modified } = await s.setJSON(key, data, lama ? { onlyIfMatch: lama.etag } : { onlyIfNew: true });
    if (modified) return { berubah: true, data };
    await new Promise(r => setTimeout(r, 20 + Math.random() * 60 * (coba + 1)));
  }
  throw new Error('Data terlalu sibuk: ' + key);
}

export const kunciOrder = kode => 'order/' + kode;
export const KODE_ORDER = /^GUE-\d{13}-[0-9A-F]{8}$/;

export async function daftarKunci(prefix) {
  const { blobs } = await store().list({ prefix });
  return blobs.map(b => b.key.slice(prefix.length));
}

// Baca banyak pesanan sekaligus, 40 per gelombang
export async function bacaOrder(kode) {
  const hasil = [];
  for (let i = 0; i < kode.length; i += 40) hasil.push(...await Promise.all(kode.slice(i, i + 40).map(k => baca(kunciOrder(k)))));
  return hasil.filter(Boolean);
}
