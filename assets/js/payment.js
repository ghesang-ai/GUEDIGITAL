/* ============================================
   GUEDIGITAL — Pembayaran Midtrans & Status Pesanan
   ============================================ */

let _snap;
function muatSnap() {
  return _snap ??= new Promise((ok, gagal) => {
    const c = window.__CONFIG__ || {}, s = document.createElement('script');
    s.src = `https://app.${c.MIDTRANS_ENV === 'production' ? '' : 'sandbox.'}midtrans.com/snap/snap.js`;
    s.dataset.clientKey = c.MIDTRANS_CLIENT_KEY || '';
    s.onload = ok;
    s.onerror = () => { _snap = null; s.remove(); gagal(new Error('Modul pembayaran gagal dimuat. Periksa koneksi kamu, lalu coba lagi.')); };
    document.head.append(s);
  });
}

// Status yang ditampilkan selalu dari server, bukan dari callback di browser
async function bayar(token) {
  try {
    await muatSnap();
    window.snap.pay(token, {
      onSuccess: segarkanPesanan,
      onPending: segarkanPesanan,
      onError: () => { showToast('Pembayaran belum berhasil. Silakan coba lagi.'); segarkanPesanan(); },
      onClose: segarkanPesanan
    });
  } catch (err) {
    showToast(err.message || 'Pembayaran belum bisa dibuka. Coba lagi.');
  }
}

/* ---------- Halaman status ---------- */
let _pantau, _kode = '', _cek = 0;

function hentikanPantau() { clearTimeout(_pantau); _kode = ''; }

async function ambilPesanan(kode) {
  const lokal = pesananLokal().find(o => o.code === kode);
  return lokal ? (await panggilApi('order-status', { orders: [{ code: lokal.code, key: lokal.key }] })).orders[0] : null;
}

function bukaPesanan(kode) {
  _kode = kode || '';
  _cek = 0;
  $('#o-body').innerHTML = '<div style="padding-top:64px"><div class="skel"></div></div>';
  segarkanPesanan();
}

async function segarkanPesanan() {
  const kode = _kode;
  if (!kode) return;
  clearTimeout(_pantau);
  try {
    const o = await ambilPesanan(kode);
    if (kode !== _kode) return; // sudah pindah halaman
    renderPesanan(o);
    // Cek otomatis tiap 5 detik selama sekitar 5 menit
    if (o && ['menunggu', 'proses'].includes(statusPesanan(o)) && _cek++ < 60) _pantau = setTimeout(segarkanPesanan, 5000);
  } catch (err) {
    if (kode !== _kode) return;
    $('#o-body').innerHTML = `<div style="padding-top:64px">${kotakGagal(err.message, 'o-ulang')}</div>`;
    $('#o-ulang').onclick = () => bukaPesanan(kode);
  }
}

function statusPesanan(o) {
  if (o.payment_status === 'paid') return { success: 'selesai', failed: 'gagal' }[o.fulfillment_status] || 'proses';
  return { failed: 'gagal', expired: 'kedaluwarsa' }[o.payment_status] || 'menunggu';
}

const _ikon = { cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', jam: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', silang: '<path d="M7 7l10 10M17 7 7 17"/>' };
const STATUS = {
  menunggu:    { ikon: 'jam', kelas: 'pend', judul: 'Menunggu pembayaran.', teks: 'Sudah membayar? Status di halaman ini berubah otomatis begitu pembayaran terverifikasi.', label: 'Belum dibayar', warna: 'wait' },
  proses:      { ikon: 'cek', kelas: '', judul: 'Pembayaran berhasil.', teks: 'Pesanan kamu sedang diproses.', label: 'Diproses', warna: 'wait' },
  selesai:     { ikon: 'cek', kelas: '', judul: 'Pesanan selesai.', teks: 'Terima kasih sudah belanja di GUEDIGITAL.', label: 'Berhasil', warna: 'ok' },
  kedaluwarsa: { ikon: 'silang', kelas: 'fail', judul: 'Waktu pembayaran habis.', teks: 'Pesanan ini sudah tidak berlaku. Silakan buat pesanan baru.', label: 'Kedaluwarsa', warna: 'bad' },
  gagal:       { ikon: 'silang', kelas: 'fail', judul: 'Pesanan tidak berhasil.', teks: 'Kalau saldo kamu sudah terpotong, hubungi kami lewat WhatsApp dengan menyertakan Order ID.', label: 'Gagal', warna: 'bad' }
};

function renderPesanan(o) {
  const el = $('#o-body');
  if (!o) {
    el.innerHTML = '<div style="padding-top:64px"><div class="empty">Pesanan ini belum tersimpan di perangkat ini. Buka dengan Order ID dan kontak kamu.<br><a class="link" href="#history">Cek pesanan</a></div></div>';
    return;
  }
  const kunci = statusPesanan(o), s = STATUS[kunci], token = kunci === 'menunggu' && pesananLokal().find(x => x.code === o.order_code)?.token;
  el.innerHTML = `<div class="center"><div class="done ${s.kelas}"><svg class="ico" viewBox="0 0 24 24">${_ikon[s.ikon]}</svg></div><h1 class="title">${s.judul}</h1><p class="lead" style="margin-inline:auto">${s.teks}</p></div>
  ${o.voucher_code ? `<div class="code"><div><small>Kode voucher</small><b>${escapeHtml(o.voucher_code)}</b></div><button class="btn sm" id="o-salin">Salin</button></div>` : ''}
  <dl class="rows" style="margin-top:32px">${barisRincian([['Order ID', o.order_code], ['Produk', o.product_name], ['Pilihan', o.nominal_label], ...(o.target_id ? [['ID tujuan', o.target_id]] : []), ['Waktu', formatTanggal(o.created_at)]])}<div class="tot"><dt>Total</dt><dd>${formatRupiah(o.total)}</dd></div></dl>
  <div class="stack">${token ? '<button class="btn" id="o-bayar">Lanjutkan pembayaran</button>' : '<a class="btn" href="#katalog">Beli voucher lain</a>'}<a class="btn soft" href="#history">Lihat semua pesanan</a></div>`;
  if (token) $('#o-bayar').onclick = () => bayar(token);
  if (o.voucher_code) $('#o-salin').onclick = () => salinTeks(o.voucher_code);
}
