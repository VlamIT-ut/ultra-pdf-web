{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Language: ?lang=en, else the visitor's saved choice, else Vietnamese
  const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q || store.get('ultrapdf.site.lang') || 'vi';
  const setLang = l => {
    lang = l === 'en' ? 'en' : 'vi';
    root.dataset.lang = lang;
    root.lang = lang;
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
    const t = $('meta[name="t-' + lang + '"]');
    if (t) document.title = t.content;
    store.set('ultrapdf.site.lang', lang);
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  setLang(lang);

  // Copy buttons (SHA-256)
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(btn.dataset.copy); }
    catch { ok = false; const t = btn.previousElementSibling, r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    btn.querySelector('.vi').textContent = ok ? 'Đã chép' : 'Đã chọn, nhấn Ctrl+C';
    btn.querySelector('.en').textContent = ok ? 'Copied' : 'Selected, press Ctrl+C';
  }));

  // Header shadow, mobile menu, reveal
  const top = $('header.top'), menu = $('#menu'), btn = $('.menu-btn');
  addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 8), { passive: true });
  btn.addEventListener('click', () => { const o = menu.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }));
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(el => io.observe(el));
  } else $$('.rv').forEach(el => el.classList.add('in'));
}
