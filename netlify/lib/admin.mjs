/* ============================================
   GUEDIGITAL — Login admin: satu password (ADMIN_PASSWORD di Netlify)
   Sesi disimpan di cookie HttpOnly yang ditandatangani, jadi tidak bisa dibaca atau dipalsukan dari browser
   ============================================ */

import crypto from 'node:crypto';
import { baca, store, ubah } from './store.mjs';
import { json, sama } from './shared.mjs';

const UMUR = 7 * 24 * 3600;            // sesi 7 hari
const MAKS = 5, KUNCI_MENIT = 15;      // 5 kali salah: tunggu 15 menit

export const passwordSiap = () => (process.env.ADMIN_PASSWORD || '').length >= 12;

// Password ikut jadi bahan tanda tangan: mengganti password otomatis mengakhiri semua sesi lama
async function tandaTangan(sampai) {
  let acak = await baca('rahasia');
  if (!acak) {
    await store().setJSON('rahasia', crypto.randomBytes(32).toString('hex'), { onlyIfNew: true });
    acak = await baca('rahasia');
  }
  return crypto.createHmac('sha256', acak).update(`${sampai}:${process.env.ADMIN_PASSWORD}`).digest('hex');
}

const cookie = (nilai, umur) => ({ 'Set-Cookie': `gd_admin=${nilai}; Path=/; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
export const cookieMasuk = async () => {
  const sampai = Math.floor(Date.now() / 1000) + UMUR;
  return cookie(`${sampai}.${await tandaTangan(sampai)}`, UMUR);
};
export const cookieKeluar = () => cookie('', 0);

export async function isAdmin(req) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)gd_admin=(\d+)\.([0-9a-f]{64})(?:;|$)/);
  if (!m || !passwordSiap() || Number(m[1]) < Date.now() / 1000) return false;
  return sama(m[2], await tandaTangan(m[1]));
}

export const bukanAdmin = () => json(403, { error: 'Khusus admin. Silakan masuk lagi.' });

// Percobaan dihitung SEBELUM password diperiksa, supaya tebakan yang dikirim bersamaan tetap terhitung
export async function periksaPassword(password, ip) {
  const kunci = 'gagal/' + crypto.createHash('sha256').update(String(ip || '')).digest('hex');
  const kini = Date.now();
  const { berubah } = await ubah(kunci, c => {
    if (kini > c.sampai) c = { n: 0, sampai: 0 };
    return c.n >= MAKS ? null : { n: c.n + 1, sampai: kini + KUNCI_MENIT * 60000 };
  }, { n: 0, sampai: 0 });
  if (!berubah) return 'terkunci';
  if (!sama(password, process.env.ADMIN_PASSWORD)) return 'salah';
  await store().delete(kunci);
  return 'benar';
}
