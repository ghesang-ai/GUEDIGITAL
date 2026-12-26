/* ============================================
   GUEDIGITAL — Perubahan dari halaman admin (khusus admin)
   ============================================ */

import crypto from 'node:crypto';
import { bukanAdmin, isAdmin } from '../lib/admin.mjs';
import { KODE_ORDER, kunciOrder, store, ubah } from '../lib/store.mjs';
import { json, kirimWA, parseBody } from '../lib/shared.mjs';

const salah = (pesan = 'Data tidak valid.') => json(400, { error: pesan });
const hasilUbah = r => r?.berubah ? json(200, { ok: true }) : json(404, { error: 'Data tidak ditemukan.' });

const ubahProduk = (slug, isi) => ubah('katalog', k => {
  const p = k.products.find(x => x.slug === slug);
  return p ? (Object.assign(p, isi), k) : null;
});
const ubahNominal = (id, isi) => ubah('katalog', k => {
  const n = k.products.flatMap(p => p.nominals).find(x => x.id === id);
  return n ? (Object.assign(n, isi), k) : null;
});

const AKSI = {
  toggle_product: async (slug, v) => typeof v === 'boolean' ? hasilUbah(await ubahProduk(slug, { is_active: v })) : salah(),
  toggle_nominal: async (id, v) => typeof v === 'boolean' ? hasilUbah(await ubahNominal(id, { is_active: v })) : salah(),
  update_price: async (id, v) => Number.isInteger(v) && v > 0 && v <= 1e9 ? hasilUbah(await ubahNominal(id, { price: v })) : salah(),
  update_stock: async (id, v) => Number.isInteger(v) && v >= 0 && v <= 99999 ? hasilUbah(await ubahNominal(id, { stock: v })) : salah(),
  upload_image: unggahGambar,
  add_codes: tambahKode,
  save_news: simpanNews,
  delete_news: hapusNews,
  import_catalog: pasangKatalog,
  complete_order: selesaikanOrder
};

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' });
  if (!(await isAdmin(req))) return bukanAdmin();
  const { action, id, value } = await parseBody(req) || {};
  if (!Object.hasOwn(AKSI, action)) return salah();
  try {
    return await AKSI[action](id, value);
  } catch (err) {
    console.error('admin-update error:', action, err);
    return json(500, { error: 'Gagal menyimpan perubahan. Coba lagi.' });
  }
};

// Tandai order selesai, simpan kode voucher (kalau ada), lalu kabari pembeli
async function selesaikanOrder(id, value) {
  if (!KODE_ORDER.test(id)) return salah();
  const kode = String(value ?? '').trim().slice(0, 500);
  let tanpaKode = false;
  const r = await ubah(kunciOrder(id), o => {
    if (o.payment_status !== 'paid' || o.fulfillment_status !== 'processing') return null;
    tanpaKode = !kode && !o.target_id;
    return tanpaKode ? null : { ...o, fulfillment_status: 'success', voucher_code: kode || null };
  });
  if (tanpaKode) return salah('Tempel kode voucher untuk pembeli dulu, ya.');
  if (!r?.berubah) return json(409, { error: 'Order belum dibayar atau sudah selesai.' });

  await store().delete('proses/' + id).catch(() => {});
  const wa = await kirimWA(r.data).catch(err => { console.error('Fonnte error:', err.message); return false; });
  return json(200, { ok: true, wa });
}

// Tambah stok kode. Kode yang sudah pernah dimasukkan untuk nominal ini dilewati
async function tambahKode(id, value) {
  if (!Number.isInteger(id) || !Array.isArray(value) || !value.length || value.length > 2000) return salah();
  const baru = [...new Set(value.map(v => String(v).trim()).filter(v => v && v.length <= 500))];
  let ditambah = 0;
  const r = await ubah('kode/' + id, stok => {
    const ada = new Set([...stok.sisa, ...stok.terpakai.map(t => t.code)]);
    const tambah = baru.filter(k => !ada.has(k));
    ditambah = tambah.length;
    return ditambah ? { ...stok, sisa: [...stok.sisa, ...tambah] } : null;
  }, { sisa: [], terpakai: [] });
  return json(200, { ok: true, ditambah, sisa: r.data.sisa.length });
}

// Simpan gambar dari browser. Return alamatnya, atau null kalau bukan gambar yang diterima
async function simpanGambar(value) {
  const jenis = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }[value?.type];
  const isi = Buffer.from(String(value?.data || ''), 'base64');
  if (!jenis || !isi.length || isi.length > 3e6) return null;
  const nama = `${crypto.randomUUID()}.${jenis}`;
  await store().set('gambar/' + nama, new Blob([isi]));
  return '/gambar/' + nama;
}
const buangGambar = async url => { if (url?.startsWith('/gambar/')) await store().delete(url.slice(1)).catch(() => {}); };
const GAMBAR_SALAH = 'Gambar harus JPG, PNG, atau WebP, dan tidak terlalu besar.';

async function unggahGambar(slug, value) {
  const url = await simpanGambar(value);
  if (!url) return salah(GAMBAR_SALAH);
  let lama;
  const r = await ubah('katalog', k => {
    const p = k.products.find(x => x.slug === slug);
    if (!p) return null;
    lama = p.image_url;
    p.image_url = url;
    return k;
  });
  await buangGambar(r?.berubah ? lama : url);
  return r?.berubah ? json(200, { ok: true, url }) : json(404, { error: 'Data tidak ditemukan.' });
}

// Buat (id kosong) atau ubah artikel News
async function simpanNews(id, value) {
  const teks = (v, max) => typeof v === 'string' && v.trim().length <= max ? v.trim() : null;
  const title = teks(value?.title, 150), body = teks(value?.body, 20000), source = teks(value?.source ?? '', 500);
  if (!title) return salah('Isi judul artikel, maksimal 150 huruf.');
  if (!body) return salah('Isi artikelnya, maksimal 20.000 huruf.');
  if (source === null || (source && !/^https?:\/\/[^\s"'<>]+$/.test(source))) return salah('Alamat sumber harus diawali https://');
  if (typeof value.is_published !== 'boolean') return salah();
  const gambar = value.image ? await simpanGambar(value.image) : undefined;
  if (gambar === null) return salah(GAMBAR_SALAH);

  const kini = new Date().toISOString();
  let lama;
  const r = await ubah('news', n => {
    let a = n.items.find(x => x.id === id);
    if (!a) {
      if (id) return null;
      a = { id: crypto.randomBytes(5).toString('hex'), image_url: null, published_at: null, created_at: kini };
      n.items.unshift(a);
    }
    lama = a.image_url;
    Object.assign(a, { title, body, source, is_published: value.is_published, updated_at: kini });
    if (gambar) a.image_url = gambar;
    if (a.is_published) a.published_at ??= kini;
    return n;
  }, { items: [] });
  if (gambar) await buangGambar(r.berubah ? lama : gambar);
  return hasilUbah(r);
}

async function hapusNews(id) {
  let buang;
  const r = await ubah('news', n => {
    const a = n.items.find(x => x.id === id);
    if (!a) return null;
    buang = a.image_url;
    return { items: n.items.filter(x => x !== a) };
  });
  if (r?.berubah) await buangGambar(buang);
  return hasilUbah(r);
}

// Pasang atau perbarui katalog dari private/katalog.json (buatan scripts/build-catalog.mjs).
// Harga dan stok mengikuti file. Gambar, status tampil, dan stok kode yang sudah diatur admin dipertahankan
async function pasangKatalog(_id, value) {
  const teks = v => typeof v === 'string' && v.length <= 300, uang = v => Number.isInteger(v) && v >= 0 && v <= 1e9;
  const sah = Array.isArray(value?.products) && value.products.length && value.products.every(p =>
    /^[a-z0-9-]{1,60}$/.test(p?.slug) && teks(p.name) && ['game', 'gift_card', 'console'].includes(p.category) && teks(p.description) && ['', 'uid', 'uid_server'].includes(p.input_type)
    && Array.isArray(p.nominals) && p.nominals.every(n => teks(n?.source_name) && teks(n.label) && teks(n.region) && teks(n.variant_group) && uang(n.price) && uang(n.stock) && (n.cost === null || uang(n.cost))));
  if (!sah) return salah('File ini bukan katalog GUEDIGITAL. Pilih katalog.json dari folder private.');

  const r = await ubah('katalog', k => {
    const products = value.products.map(p => {
      const lama = k.products.find(x => x.slug === p.slug);
      const nominals = p.nominals.map(n => {
        const l = lama?.nominals.find(x => x.source_name === n.source_name);
        return { id: l?.id ?? k.nextId++, source_name: n.source_name, region: n.region, variant_group: n.variant_group, label: n.label, price: n.price, cost: n.cost, stock: n.stock, is_active: l?.is_active ?? true };
      });
      return { slug: p.slug, name: p.name, category: p.category, description: p.description, input_type: p.input_type, image_url: lama?.image_url || null, is_active: lama?.is_active ?? true, nominals };
    });
    return { nextId: k.nextId, products };
  }, { nextId: 1, products: [] });
  return json(200, { ok: true, produk: r.data.products.length, pilihan: r.data.products.reduce((s, p) => s + p.nominals.length, 0) });
}
