/* ============================================
   GUEDIGITAL — Pesanan
   ============================================ */

async function loadHistory() {
  const list = $('#h-list');
  list.innerHTML = '<div class="skel line"></div>'.repeat(3);
  try {
    const lokal = pesananLokal().map(({ code, key }) => ({ code, key }));
    const orders = lokal.length ? (await panggilApi('order-status', { orders: lokal })).orders : [];
    list.innerHTML = orders.map(kartuOrder).join('') || '<div class="empty">Belum ada pesanan di perangkat ini.<br><a class="link" href="#katalog">Pilih voucher</a></div>';
  } catch (err) {
    console.error('loadHistory:', err);
    list.innerHTML = kotakGagal('Pesanan gagal dimuat. Periksa koneksi kamu, lalu coba lagi.', 'h-ulang');
    $('#h-ulang').onclick = loadHistory;
  }
}

function kartuOrder(o) {
  const s = STATUS[statusPesanan(o)];
  return `<a class="order" href="#pesanan/${escapeHtml(o.order_code)}">${voucherCard(AppState.products.find(p => p.slug === o.product_slug) || { slug: o.product_slug })}<div><b>${escapeHtml(o.product_name)}</b><small>${escapeHtml(o.nominal_label)}, ${formatTanggal(o.created_at)}</small></div><div class="st">${formatRupiah(o.total)}<i class="${s.warna}">${s.label}</i></div></a>`;
}

// Buka pesanan dari perangkat lain: Order ID + kontak yang diisi saat membeli
async function cekPesanan(e) {
  e.preventDefault();
  const code = $('#ck-id').value.trim().toUpperCase(), contact = $('#ck-k').value.trim(), err = $('#ck-e');
  const tampil = m => { err.textContent = m; err.hidden = !m; };
  if (!code || !contact) return tampil('Isi Order ID dan kontaknya dulu, ya.');
  tampil('');
  const pulih = tombolMemuat($('#ck-ok'), 'Mencari');
  try {
    const { key } = await panggilApi('order-status', { code, contact });
    simpanLokal({ ...pesananLokal().find(o => o.code === code), code, key });
    e.target.reset();
    location.hash = 'pesanan/' + code;
  } catch (e2) {
    tampil(e2.message);
  } finally {
    pulih();
  }
}

function initHistory() {
  $('#ck').onsubmit = cekPesanan;
}
