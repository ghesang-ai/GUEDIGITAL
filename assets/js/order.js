/* ============================================
   GUEDIGITAL — Checkout
   ============================================ */

// Periksa isian halaman produk, lalu lanjut ke checkout
function lanjutCheckout() {
  const p = AppState.product, n = _pilih;
  if (!n || !$('#next')) return;

  const kontak = $('#wa').value.trim();
  const salah = $$('#d-form [data-need]').filter(x => !x.value.trim());
  if (kontak && !validasiHP(kontak) && !validasiEmail(kontak)) salah.push($('#wa'));
  $$('#d-form .field input').forEach(x => x.setAttribute('aria-invalid', salah.includes(x)));

  const akun = salah.filter(x => x.id !== 'wa'), e1 = $('#uid-e'), e2 = $('#wa-e');
  if (e1) { e1.hidden = !akun.length; e1.textContent = `Isi ${akun.map(x => x.dataset.need).join(' dan ')} kamu dulu, ya.`; }
  e2.hidden = !salah.includes($('#wa'));
  e2.textContent = kontak ? 'Format nomor WhatsApp atau email belum benar.' : 'Isi nomor WhatsApp atau email kamu dulu, ya.';
  if (salah.length) return salah[0].focus();

  AppState.draft = {
    key: p.key, nominalId: n.id, price: n.price,
    targetId: $('#uid')?.value.trim() || '', targetServer: $('#srv')?.value.trim() || '', contact: kontak,
    rows: [
      ['Produk', p.name],
      ...(n.group ? [['Jenis', n.group]] : []),
      ...(n.region ? [['Region', n.region]] : []),
      [berupaGame(p) ? 'Game' : 'Nominal', n.label],
      ...kolomAkun(p).map(([id, l]) => [l, $('#' + id).value.trim()]),
      ...(kontak ? [['Kontak', kontak]] : [])
    ]
  };
  location.hash = 'checkout';
}

function renderCheckout() {
  const d = AppState.draft;
  $('#c-back').href = '#voucher/' + d.key;
  $('#c-rows').innerHTML = barisRincian([...d.rows, ['Harga', formatRupiah(d.price)], ['Biaya admin', formatRupiah(ADMIN_FEE)]]);
  $('#c-total').textContent = formatRupiah(d.price + ADMIN_FEE);
  muatSnap().catch(() => {}); // dicoba lagi saat tombol bayar ditekan
}

// Pesanan yang dibuat di perangkat ini, lengkap dengan kunci untuk membukanya lagi
const pesananLokal = () => (getStorage('orders') || []).filter(o => o?.code && o?.key);

const simpanLokal = o => setStorage('orders', [o, ...pesananLokal().filter(x => x.code !== o.code)].slice(0, 20));

async function prosesCheckout() {
  const d = AppState.draft, pulih = tombolMemuat($('#paybtn'), 'Memproses');
  try {
    await muatSnap(); // pastikan pembayaran siap sebelum pesanan dibuat
    const r = await panggilApi('create-order', {
      nominalId: d.nominalId, targetId: d.targetId, targetServer: d.targetServer, contact: d.contact,
      paymentMethod: $('[name=pay]:checked').value,
      expectedTotal: d.price + ADMIN_FEE
    });
    simpanLokal({ code: r.orderCode, key: r.orderKey, token: r.snapToken });
    AppState.draft = null;
    location.replace('#pesanan/' + r.orderCode);
    bayar(r.snapToken);
  } catch (err) {
    showToast(err.message);
    if (err.code === 'PRICE_CHANGED') await segarkanHarga(d);
  } finally {
    pulih();
  }
}

// Harga di server berbeda dari yang dilihat pembeli: tampilkan angka terbaru dulu
async function segarkanHarga(d) {
  await loadProducts(true);
  const n = AppState.products.find(p => p.key === d.key)?.nominals.find(x => x.id === d.nominalId);
  if (!n?.ready) { AppState.draft = null; location.hash = 'voucher/' + d.key; return; }
  d.price = n.price;
  renderCheckout();
}

function initCheckout() {
  $('#paybtn').onclick = prosesCheckout;
}
