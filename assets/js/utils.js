/* ============================================
   GUEDIGITAL — Utils / Helper Functions
   ============================================ */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// 19000 -> "Rp19.000"
const formatRupiah = angka => 'Rp' + Number(angka || 0).toLocaleString('id-ID');

// "29 Okt 2025, 20.37"
const formatTanggal = d => new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Nomor HP Indonesia: 08xxx, 628xxx, +628xxx
const validasiHP = hp => /^(\+?62|0)8\d{7,11}$/.test(hp.replace(/[\s\-().]/g, ''));
const validasiEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

let _toastTimer;
function showToast(pesan) {
  const t = $('#toast');
  t.textContent = pesan;
  t.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('on'), 4000);
}

// Tombol dalam keadaan memuat. Return fungsi untuk mengembalikannya
function tombolMemuat(btn, teks) {
  const asli = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spin"></span>${teks}`;
  return () => { btn.disabled = false; btn.innerHTML = asli; };
}

function setStorage(key, value) {
  try { localStorage.setItem('gd_' + key, JSON.stringify(value)); } catch {}
}
function getStorage(key) {
  try { return JSON.parse(localStorage.getItem('gd_' + key)); } catch { return null; }
}

async function salinTeks(teks) {
  try {
    await navigator.clipboard.writeText(teks);
    showToast('Kode tersalin.');
  } catch {
    showToast('Gagal menyalin. Tekan lama kodenya untuk menyalin manual.');
  }
}

// Baris rincian: [[label, nilai], ...]
const barisRincian = r => r.map(([a, b]) => `<div><dt>${escapeHtml(a)}</dt><dd>${escapeHtml(b)}</dd></div>`).join('');

const kotakGagal = (pesan, id) => `<div class="empty"><p>${escapeHtml(pesan)}</p><button class="btn soft" id="${id}" style="margin-top:20px">Coba lagi</button></div>`;

// Panggil Netlify Function. Tanpa data = GET
async function panggilApi(nama, data) {
  let res;
  try {
    res = await fetch('/api/' + nama, data && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  } catch {
    throw new Error('Koneksi terputus. Periksa internet kamu, lalu coba lagi.');
  }
  const hasil = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(hasil.message || 'Layanan sedang bermasalah. Coba lagi sebentar lagi.'), { code: hasil.code });
  return hasil;
}
