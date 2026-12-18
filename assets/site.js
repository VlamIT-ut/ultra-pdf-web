{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Language: ?lang=vi or ?lang=en, else the visitor's saved choice, else the browser's language
  const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };
  const q = new URLSearchParams(location.search).get('lang');
  const browser = /^vi\b/i.test(navigator.language || '') ? 'vi' : 'en';
  const setLang = (l, save) => {
    const lang = l === 'vi' ? 'vi' : 'en';
    root.dataset.lang = lang;
    root.lang = lang;
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
    const t = $('meta[name="t-' + lang + '"]');
    if (t) document.title = t.content;
    if (save) store.set('ultrapdf.site.lang', lang);
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l, true)));
  setLang(q || store.get('ultrapdf.site.lang') || browser, !!q);

  // Copy buttons (SHA-256)
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(btn.dataset.copy); }
    catch { ok = false; const t = btn.previousElementSibling, r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    btn.querySelector('.vi').textContent = ok ? 'Đã chép' : 'Đã chọn, nhấn Ctrl+C';
    btn.querySelector('.en').textContent = ok ? 'Copied' : 'Selected, press Ctrl+C';
  }));

  // Download: show the support QR first, then "Continue download".
  // If the QR image is missing or the browser has no <dialog>, links download as usual.
  const dlg = $('#donate'), qrImg = dlg && $('img', dlg), go = $('#dl-go');
  let qrOk = false;
  const qrReady = () => {
    qrOk = qrImg.naturalWidth > 0;
    const r = qrImg.naturalWidth / qrImg.naturalHeight;
    if (r > .45 && r < .55) qrImg.parentElement.classList.add('crop'); // phone screenshot: show only the QR card
  };
  if (qrImg) {
    if (qrImg.complete) qrReady(); else qrImg.addEventListener('load', qrReady);
    qrImg.addEventListener('error', () => { qrOk = false; });
    $$('a[href^="downloads/"]').forEach(a => { if (a !== go) a.addEventListener('click', e => {
      if (!qrOk || !dlg.showModal) return;
      e.preventDefault();
      go.href = a.getAttribute('href');
      dlg.showModal();
    }); });
    go.addEventListener('click', () => setTimeout(() => dlg.close(), 100));
    dlg.addEventListener('click', e => { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
  }
}
