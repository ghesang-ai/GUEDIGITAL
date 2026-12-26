/* ============================================
   GUEDIGITAL — News: info seputar gadget, ditulis dari halaman admin
   ============================================ */

const tanggalNews = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const fotoNews = a => `<div class="nfoto">${a.image_url ? `<img src="${escapeHtml(a.image_url)}" alt="" loading="lazy">` : art(...ART_DEFAULT)}</div>`;
const kartuNews = a => `<a class="ncard" href="#news/${escapeHtml(a.id)}">${fotoNews(a)}<small>${tanggalNews(a.published_at)}</small><h2>${escapeHtml(a.title)}</h2><p>${escapeHtml(a.summary)}${a.summary.length >= 140 ? '…' : ''}</p></a>`;

let _news = 0; // permintaan terakhir, supaya jawaban yang terlambat tidak menimpa halaman lain

async function bukaNews(id) {
  const ke = ++_news, el = $('#n-body');
  el.className = id ? 'narrow' : 'wrap';
  const judul = '<h1 class="title">News</h1><p class="lead">Info seputar gadget dari GUEDIGITAL.</p>';
  const kembali = '<a class="back" href="#news"><svg class="ico" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>Semua news</a>';
  el.innerHTML = id ? kembali + '<div class="skel"></div>' : `${judul}<div class="ngrid">${'<div class="skel"></div>'.repeat(3)}</div>`;
  try {
    const { items, article: a } = await panggilApi('news' + (id ? '?id=' + encodeURIComponent(id) : ''));
    if (ke !== _news) return;
    el.innerHTML = !id ? judul + (items.length ? `<div class="ngrid">${items.map(kartuNews).join('')}</div>` : '<div class="empty" style="margin-top:32px">Belum ada news. Mampir lagi nanti, ya.</div>')
      : `${kembali}<article class="artikel"><small>${tanggalNews(a.published_at)}</small><h1 class="title">${escapeHtml(a.title)}</h1>${a.image_url ? fotoNews(a) : ''}
        ${a.body.split(/\n\s*\n/).map(p => `<p>${escapeHtml(p.trim())}</p>`).join('')}
        ${a.source ? `<p><a class="link" href="${escapeHtml(a.source)}" target="_blank" rel="noopener nofollow">Baca sumbernya</a></p>` : ''}</article>`;
  } catch (err) {
    if (ke !== _news) return;
    el.innerHTML = (id ? kembali : judul) + kotakGagal(err.message, 'n-ulang');
    $('#n-ulang').onclick = () => { bukaNews(id); };
  }
}
