/* ============================================
   GUEDIGITAL — Inisialisasi & Router
   ============================================ */

const ADMIN_FEE = 1000; // hanya untuk tampilan, angka resminya di netlify/lib/shared.mjs

const AppState = {
  products: [],
  product: null,       // produk di halaman detail
  draft: null          // pesanan yang sedang diperiksa di checkout
};

const LOGO = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="52" fill="#3157ff"/><g transform="translate(30 30) scale(.7)">${S.g}</g></svg>`;

const FAQ = [
  ['Apakah harus punya akun untuk membeli?', 'Tidak perlu daftar. Pilih voucher, isi kontak, lalu bayar.'],
  ['Bagaimana melihat pesanan saya lagi?', 'Buka halaman Pesanan. Pesanan dari perangkat ini langsung tampil. Dari perangkat lain, masukkan Order ID dan kontak yang kamu isi saat membeli.'],
  ['Region mana yang harus dipilih?', 'Pilih region yang sama dengan akun kamu. Kode region Amerika Serikat, misalnya, tidak bisa dipakai di akun Indonesia.'],
  ['Ada biaya tambahan?', `Biaya admin ${formatRupiah(ADMIN_FEE)} per transaksi. Totalnya selalu terlihat sebelum kamu membayar.`],
  ['Bagaimana kalau salah memasukkan User ID?', 'Segera hubungi kami lewat WhatsApp dengan menyertakan Order ID. Periksa kembali User ID sebelum membayar, ya.']
];

// Alamat: #home, #katalog, #cara, #voucher/roblox, #checkout, #pesanan/GUE-..., #history, #news, #news/<id>
function route() {
  const [nama, param] = decodeURIComponent(location.hash.slice(1)).split('/');
  const anchor = ['katalog', 'cara'].includes(nama) && nama;
  let page = { voucher: 'detail' }[nama] || nama;
  if (anchor || !document.getElementById('p-' + page)) page = 'home';
  if (page === 'checkout' && !AppState.draft) return location.replace('#katalog');

  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + page));
  document.body.classList.toggle('flow', page === 'detail' || page === 'checkout');
  $$('.tabs a').forEach(a => {
    const aktif = a.getAttribute('href') === '#' + (anchor === 'katalog' ? anchor : page === 'pesanan' ? 'history' : page);
    aktif ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });

  hentikanPantau();
  if (page === 'detail') renderDetail(param);
  if (page === 'checkout') renderCheckout();
  if (page === 'pesanan') bukaPesanan(param);
  if (page === 'history') loadHistory();
  if (page === 'news') bukaNews(param);

  if (anchor) document.getElementById(anchor).scrollIntoView();
  else scrollTo({ top: 0, behavior: 'instant' });
}

document.addEventListener('DOMContentLoaded', () => {
  $('[data-logo]').innerHTML = LOGO;
  $('[data-promo]').innerHTML = art('g', 'wave', '#ff4d6d', ['#ff9f1c', '#ff4d6d', '#7c3cff', '#ffd9a0'], 8);
  $('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></summary><p>${a}</p></details>`).join('');

  initCatalog();
  initDetail();
  initCheckout();
  initHistory();
  addEventListener('hashchange', route);
  addEventListener('scroll', () => $('#nav').classList.toggle('stuck', scrollY > 8), { passive: true });
  route();
  loadProducts();
});
