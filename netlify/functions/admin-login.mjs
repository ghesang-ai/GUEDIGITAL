/* GUEDIGITAL — Login admin. GET: cek sesi, POST { password }: masuk, DELETE: keluar */

import { cookieKeluar, cookieMasuk, isAdmin, passwordSiap, periksaPassword } from '../lib/admin.mjs';
import { json, parseBody } from '../lib/shared.mjs';

export default async (req, context) => {
  if (req.method === 'GET') return json(200, { ok: await isAdmin(req) });
  if (req.method === 'DELETE') return json(200, { ok: true }, cookieKeluar());
  if (req.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' });

  if (!passwordSiap()) return json(503, { error: 'Password admin belum dipasang. Isi ADMIN_PASSWORD (minimal 12 karakter) di pengaturan Netlify.' });
  const password = (await parseBody(req))?.password;
  if (typeof password !== 'string' || !password) return json(400, { error: 'Isi password dulu, ya.' });

  const hasil = await periksaPassword(password, context.ip);
  if (hasil === 'terkunci') return json(429, { error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
  if (hasil === 'salah') return json(401, { error: 'Password salah.' });
  return json(200, { ok: true }, await cookieMasuk());
};
