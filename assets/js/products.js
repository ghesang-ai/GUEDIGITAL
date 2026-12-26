/* ============================================
   GUEDIGITAL — Katalog & Halaman Produk
   ============================================ */

const FIRST = 12; // jumlah produk sebelum tombol "Lihat semua"
let _cat = 'all', _semua = false, _status = 'memuat'; // memuat | siap | gagal

// Harga modal tidak pernah dikirim ke sini. `baru` melewati salinan CDN supaya harga pasti yang terakhir
async function loadProducts(baru) {
  _status = 'memuat';
  renderCatalog();
  try {
    const { products } = await panggilApi('katalog' + (baru === true ? '?t=' + Date.now() : ''));
    AppState.products = products.filter(p => p.nominals.length).map(siapkanProduk);
    _status = 'siap';
    const contoh = AppState.products.find(p => p.slug === 'mobile-legends')?.nominals.find(n => n.label === '512 Diamond');
    if (contoh) { $('#ph-t').textContent = formatRupiah(contoh.price + ADMIN_FEE); $('#ph-row').hidden = false; }
  } catch (err) {
    console.error('loadProducts:', err);
    _status = 'gagal';
  }
  renderCatalog();
  if ($('#p-detail').classList.contains('on')) route();
}

function siapkanProduk(p) {
  const nominals = p.nominals.map(n => {
    const region = n.region || '', group = n.variant_group || '';
    return { ...n, region, group, ready: n.stock > 0 && n.price > 0,
      find: `${p.name} ${group} ${n.label} ${n.label.replace(/\./g, '')} ${region}`.toLowerCase() };
  });
  const harga = nominals.filter(n => n.ready).map(n => n.price);
  return { ...p, key: p.slug, needs_user_id: /^uid/.test(p.input_type), needs_server: p.input_type === 'uid_server', nominals, min: harga.length ? Math.min(...harga) : 0 };
}

const tile = p => `<a class="tile" href="#voucher/${escapeHtml(p.key)}">${voucherCard(p)}<h3>${escapeHtml(p.name)}</h3><small>${escapeHtml(p.description)}</small><span>${p.min ? 'Mulai ' + formatRupiah(p.min) : 'Stok kosong'}</span></a>`;

const hit = ({ p, n }) => `<a class="hit" href="#voucher/${escapeHtml(p.key)}/${n.id}"><span><b>${escapeHtml(p.name)} ${escapeHtml(n.label)}</b><small>${escapeHtml([n.group, n.region].filter(Boolean).join(', '))}</small></span><strong>${n.ready ? formatRupiah(n.price) : 'Stok kosong'}</strong></a>`;

function renderCatalog() {
  const grid = $('#grid'), hits = $('#hits'), more = $('#more');
  more.hidden = true;
  hits.innerHTML = '';
  grid.setAttribute('aria-busy', _status === 'memuat');
  if (_status === 'memuat') return void (grid.innerHTML = '<div class="skel"></div>'.repeat(8));
  if (_status === 'gagal') return void (grid.innerHTML = kotakGagal('Daftar voucher gagal dimuat. Periksa koneksi kamu, lalu coba lagi.', 'muat-ulang'));

  const pool = AppState.products.filter(p => _cat === 'all' || p.category === _cat);
  const kata = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!kata.length) {
    const potong = _cat === 'all' && !_semua && pool.length > FIRST;
    grid.innerHTML = (potong ? pool.slice(0, FIRST) : pool).map(tile).join('') || '<div class="empty">Belum ada voucher di kategori ini.</div>';
    more.hidden = !potong;
    more.textContent = `Lihat semua ${pool.length} voucher`;
    return;
  }

  // Kata pencarian bisa menyebut nominal, misalnya "roblox 800" atau "steam indonesia"
  const merek = pool.filter(p => kata.every(k => p.name.toLowerCase().includes(k)));
  const cocok = pool.flatMap(p => p.nominals.filter(n => kata.every(k => n.find.includes(k))).map(n => ({ p, n }))).sort((a, b) => b.n.ready - a.n.ready);
  grid.innerHTML = merek.map(tile).join('') || (cocok.length ? '' : '<div class="empty">Voucher itu belum ada. Coba kata lain atau pilih kategori Semua.</div>');
  if (cocok.length && !(merek.length && kata.length === 1)) {
    hits.innerHTML = `<h3>${cocok.length} pilihan cocok</h3>` + cocok.slice(0, 20).map(hit).join('') +
      (cocok.length > 20 ? '<p class="hint">Menampilkan 20 teratas. Tambahkan nominal atau region supaya lebih tepat.</p>' : '');
  }
}

function setCat(c) {
  _cat = c;
  _semua = false;
  $$('#seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === c));
  renderCatalog();
}

function initCatalog() {
  $('#seg').onclick = e => { if (e.target.dataset.cat) setCat(e.target.dataset.cat); };
  $('#q').oninput = renderCatalog;
  // Harus pakai { }: penangan yang mengembalikan false membatalkan klik ke halaman produk
  $('#grid').onclick = e => { if (e.target.id === 'muat-ulang') loadProducts(); };
  $('#more').onclick = () => { _semua = true; renderCatalog(); $$('.tile')[FIRST]?.focus({ preventScroll: true }); };
  $$('.nav-links [data-cat]').forEach(a => a.addEventListener('click', () => { $('#q').value = ''; setCat(a.dataset.cat); }));
}

/* ---------- Halaman produk ---------- */
let _region = '', _pilih = null;

const kolomAkun = p => [
  ...(p.needs_user_id ? [['uid', p.input_type === 'uid' ? 'ID akun' : 'User ID']] : []),
  ...(p.needs_server ? [['srv', 'Server']] : [])
];
const berupaGame = p => ['nintendo-games', 'oculus'].includes(p.slug); // pilihannya judul game, bukan nominal

function renderDetail(key) {
  const nominalId = Number(location.hash.split('/')[2]);
  const form = $('#d-form');
  if (_status !== 'siap') {
    $('#d-art').innerHTML = '';
    form.innerHTML = _status === 'memuat' ? '<div class="skel"></div>' : kotakGagal('Voucher gagal dimuat. Periksa koneksi kamu, lalu coba lagi.', 'muat-ulang');
    return;
  }
  const p = AppState.products.find(x => x.key === key);
  if (!p) {
    $('#d-art').innerHTML = '';
    form.innerHTML = '<div class="empty">Voucher ini sudah tidak tersedia. <a class="link" href="#katalog">Lihat voucher lain</a></div>';
    return;
  }

  // Kembali dari checkout: isian dan pilihan sebelumnya dipertahankan
  const lama = AppState.draft?.key === p.key && !nominalId ? AppState.draft : null;
  AppState.product = p;
  const regions = [...new Set(p.nominals.map(n => n.region))], kolom = kolomAkun(p);
  const tuju = p.nominals.find(n => n.id === (nominalId || lama?.nominalId));
  _pilih = tuju?.ready ? tuju : null;
  _region = tuju ? tuju.region : regions.find(r => p.nominals.some(n => n.region === r && n.ready)) ?? regions[0];

  $('#d-art').innerHTML = voucherCard(p);
  form.innerHTML = `<h1 class="title">${escapeHtml(p.name)}</h1><p class="lead">${escapeHtml(p.description)}${regions.length === 1 && regions[0] ? `. Region ${escapeHtml(regions[0])}` : ''}</p>
  ${kolom.length ? `<div class="group"><h2>Akun tujuan</h2><div class="${kolom.length > 1 ? 'two' : ''}">${kolom.map(([id, l]) => `<div class="field"><label for="${id}">${l}</label><input id="${id}" inputmode="numeric" autocomplete="off" maxlength="${id === 'uid' ? 40 : 20}" data-need="${l}" aria-describedby="uid-e"></div>`).join('')}</div><p class="err" id="uid-e" role="alert" hidden></p></div>` : ''}
  ${regions.length > 1 ? `<div class="group"><h2>Region akun</h2><div class="pills" id="regs" role="group" aria-label="Region akun">${regions.map(r => `<button type="button" data-r="${escapeHtml(r)}" aria-pressed="false">${escapeHtml(r) || 'Lainnya'}</button>`).join('')}</div>${p.slug === 'roblox' ? '' : '<p class="hint">Kode hanya bisa dipakai di akun dengan region yang sama.</p>'}</div>` : ''}
  <div id="noms"></div>
  <div class="group"><h2>Kontak kamu</h2><div class="field"><label for="wa">WhatsApp atau email${kolom.length ? ' (opsional)' : ''}</label><input id="wa" autocomplete="off" maxlength="120" placeholder="08xxxxxxxxxx" ${kolom.length ? '' : 'data-need="WhatsApp atau email"'} aria-describedby="wa-e wa-h"></div><p class="hint" id="wa-h">${kolom.length ? 'Kabar pesanan dikirim ke WhatsApp.' : 'Kode dikirim ke WhatsApp. Kalau kamu isi email, kodenya bisa dilihat di halaman Pesanan.'}</p><p class="err" id="wa-e" role="alert" hidden></p></div>
  <div class="paybar"><div><small id="d-fee"></small><strong id="d-total"></strong></div><button class="btn" id="next">Lanjut</button></div>`;
  if (lama) {
    if ($('#uid')) $('#uid').value = lama.targetId;
    if ($('#srv')) $('#srv').value = lama.targetServer;
    $('#wa').value = lama.contact;
  }
  renderNominal();
}

function renderNominal() {
  const p = AppState.product, list = p.nominals.filter(n => n.region === _region), game = berupaGame(p);
  if (!list.includes(_pilih)) _pilih = list.find(n => n.ready) || null;
  $$('#regs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === _region));
  $('#noms').innerHTML = (list.some(n => n.ready) ? '' : `<p class="note">Semua pilihan ${escapeHtml(p.name)} ${escapeHtml(_region)} sedang kosong. Pilih region lain, atau <a class="link" href="https://wa.me/6281382097446" target="_blank" rel="noopener">tanya stok via WhatsApp</a>.</p>`) +
    [...new Set(list.map(n => n.group))].map(g => `<fieldset class="group"><legend>${escapeHtml(g) || (game ? 'Pilih game' : 'Pilih nominal')}</legend><div class="opts ${game ? 'one' : ''}">${list.filter(n => n.group === g).map(n => `<label class="opt ${n.ready ? '' : 'off'} ${game ? 'row' : ''}"><input type="radio" name="nom" value="${n.id}" ${n === _pilih ? 'checked' : ''} ${n.ready ? '' : 'disabled'}><b>${escapeHtml(n.label)}</b><span>${n.ready ? formatRupiah(n.price) : 'Stok kosong'}</span></label>`).join('')}</div></fieldset>`).join('');
  renderTotal();
}

function renderTotal() {
  if (!$('#d-total')) return;
  $('#d-fee').textContent = `Total, termasuk admin ${formatRupiah(ADMIN_FEE)}`;
  $('#d-total').textContent = _pilih ? formatRupiah(_pilih.price + ADMIN_FEE) : '–';
  $('#next').disabled = !_pilih;
}

function initDetail() {
  const form = $('#d-form');
  form.onclick = e => {
    if (e.target.id === 'muat-ulang') { e.preventDefault(); loadProducts(); }
    const b = e.target.closest('#regs button');
    if (b) { _region = b.dataset.r; renderNominal(); }
  };
  form.onchange = e => {
    if (e.target.name === 'nom') { _pilih = AppState.product.nominals.find(n => n.id === Number(e.target.value)); renderTotal(); }
  };
  form.onsubmit = e => { e.preventDefault(); lanjutCheckout(); };
}
