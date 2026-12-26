/* ============================================
   GUEDIGITAL — Admin: login, navigasi, dan bagian bersama
   Helper $, formatRupiah, escapeHtml, showToast, dll dari /assets/js/utils.js
   ============================================ */

const LOGO = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="52" fill="#3157ff"/><g transform="translate(30 30) scale(.7)">${S.g}</g></svg>`;

const MENU = [
  ['index', 'Dashboard', '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'],
  ['orders', 'Order', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'],
  ['products', 'Produk', '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>'],
  ['news', 'News', '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12.5h6M7.5 16h3.5"/>']
];

// Navigasi atas dan bawah, sama untuk semua halaman admin
function pasangNavigasi() {
  const kini = document.body.dataset.page, aktif = id => id === kini ? 'aria-current="page"' : '';
  document.body.insertAdjacentHTML('afterbegin', `<header class="nav" id="nav"><div class="wrap">
    <a class="brand" href="/admin/index.html">${LOGO}<span>GUEDIGITAL <em>Admin</em></span></a>
    <nav class="nav-links" aria-label="Utama">${MENU.map(([id, n]) => `<a href="/admin/${id}.html" ${aktif(id)}>${n}</a>`).join('')}<a href="/">Lihat toko</a></nav>
    <button class="btn sm soft" id="keluar">Keluar</button></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<nav class="tabs" aria-label="Menu bawah">${MENU.map(([id, n, d]) => `<a href="/admin/${id}.html" ${aktif(id)}><svg class="ico" viewBox="0 0 24 24">${d}</svg>${n}</a>`).join('')}<a href="/"><svg class="ico" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>Toko</a></nav><div class="toast" id="toast" role="status"></div>`);
  $('#keluar').onclick = async () => { await fetch('/.netlify/functions/admin-login', { method: 'DELETE' }).catch(() => {}); location.href = '/admin/login.html'; };
  addEventListener('scroll', () => $('#nav').classList.toggle('stuck', scrollY > 8), { passive: true });
}

// Panggil Netlify Function khusus admin. Cookie sesi ikut terkirim otomatis.
// Penjaga sebenarnya ada di server: tanpa sesi yang sah, semua data ditolak
async function adminApi(nama, data, method = 'POST') {
  const res = await fetch('/.netlify/functions/' + nama, method === 'POST'
    ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { method })
    .catch(() => { throw new Error('Koneksi terputus. Periksa internet kamu, lalu coba lagi.'); });
  const hasil = await res.json().catch(() => ({}));
  if (res.status === 403) location.replace('/admin/login.html');
  if (!res.ok || !hasil.ok) throw new Error(hasil.error || 'Layanan sedang bermasalah. Coba lagi sebentar lagi.');
  return hasil;
}
const adminUpdate = (action, id, value) => adminApi('admin-update', { action, id, value });
const adminData = params => adminApi('admin-data?' + new URLSearchParams(params), null, 'GET');

// Gambar dikecilkan di browser dulu supaya unggahan ringan dan toko tetap cepat
async function kecilkan(file, maks) {
  const img = await createImageBitmap(file).catch(() => { throw new Error('File ini tidak bisa dibaca sebagai gambar.'); });
  const skala = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * skala);
  c.height = Math.round(img.height * skala);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; // latar untuk gambar transparan yang disimpan sebagai JPG
  let url = (g.drawImage(img, 0, 0, c.width, c.height), c.toDataURL('image/webp', .85));
  if (!url.startsWith('data:image/webp')) { // Safari tidak bisa membuat WebP dan memberi PNG yang besar
    g.globalCompositeOperation = 'destination-over';
    g.fillRect(0, 0, c.width, c.height);
    url = c.toDataURL('image/jpeg', .85);
  }
  const [, type, data] = url.match(/^data:(.*?);base64,(.*)$/);
  return { type, data };
}

/* ---------- Order ---------- */
const memuatBaris = n => '<div class="skel line"></div>'.repeat(n);
const perluProses = o => o.payment_status === 'paid' && o.fulfillment_status === 'processing';

function statusOrder(o) {
  if (perluProses(o)) return ['Perlu diproses', 'wait'];
  if (o.payment_status === 'paid') return o.fulfillment_status === 'failed' ? ['Gagal', 'bad'] : ['Selesai', 'ok'];
  return { failed: ['Gagal', 'bad'], expired: ['Kedaluwarsa', 'bad'] }[o.payment_status] || ['Belum dibayar', 'wait'];
}

function barisOrder(o, aksi) {
  const [label, warna] = statusOrder(o), e = escapeHtml;
  return `<div class="orow ${aksi ? '' : 'ringkas'}">${voucherCard({ slug: o.product_slug })}
    <div><b>${e(o.product_name)}</b><small>${e(o.nominal_label)}</small>${aksi && o.source_name ? `<small>Supplier: ${e(o.source_name)}</small>` : ''}${o.voucher_code && aksi ? `<small class="kode">Kode: ${e(o.voucher_code)}</small>` : ''}</div>
    <div class="beli">${o.target_id ? `<small>ID ${e(o.target_id)}${o.target_server ? ` (${e(o.target_server)})` : ''}</small>` : ''}${o.contact ? `<small>${e(o.contact)}</small>` : ''}<button class="salin" data-salin="${e(o.order_code)}" title="Salin Order ID">${e(o.order_code)}</button><small>${formatTanggal(o.created_at)}</small></div>
    <div class="st">${formatRupiah(o.total)}<i class="${warna}">${label}</i></div>
    ${aksi ? `<div class="aksi">${perluProses(o) ? `<button class="btn sm" data-selesai="${e(o.order_code)}">Selesaikan</button>` : ''}${o.contact && o.payment_status === 'paid' && validasiHP(o.contact) ? `<button class="btn sm soft" data-wa="${e(o.order_code)}">Kirim ulang WA</button>` : ''}</div>` : ''}</div>`;
}

document.addEventListener('click', e => {
  const kode = e.target.closest('[data-salin]')?.dataset.salin;
  if (kode) navigator.clipboard.writeText(kode).then(() => showToast('Order ID tersalin.'), () => showToast('Gagal menyalin.'));
});
