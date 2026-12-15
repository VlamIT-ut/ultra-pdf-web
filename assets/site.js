{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Language: ?lang=vi or ?lang=en, else the visitor's saved choice, else English
  const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q || store.get('ultrapdf.site.lang') || 'en';
  const setLang = l => {
    lang = l === 'vi' ? 'vi' : 'en';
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

  // Demo player: tabs, auto-advance on the progress bar, play only when visible
  const demo = $('.demo');
  if (demo) {
    const tabs = $$('.dtabs button', demo), scenes = $$('.scene', demo), pb = $('.dplay', demo);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let idx = 0, userPaused = false, visible = false;
    const show = i => {
      idx = (i + tabs.length) % tabs.length;
      const key = tabs[idx].dataset.s;
      tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === idx)));
      scenes.forEach(s => s.classList.remove('on', 'play'));
      const sc = scenes.find(s => s.dataset.s === key);
      demo.classList.remove('run'); void demo.offsetWidth;
      const win = demo.querySelector('.win'); if (win && sc.dataset.tab) win.dataset.tab = sc.dataset.tab;
      sc.classList.add('on'); void sc.offsetWidth; sc.classList.add('play');
      $$('.dcaps p', demo).forEach(p => p.classList.toggle('on', p.dataset.s === key));
      const st = tabs[idx].parentElement;
      if (st && st.scrollWidth > st.clientWidth) {
        const x = tabs[idx].offsetLeft - st.offsetLeft - (st.clientWidth - tabs[idx].offsetWidth) / 2;
        if (st.scrollTo) st.scrollTo({ left: Math.max(0, x), behavior: reduce ? 'auto' : 'smooth' }); else st.scrollLeft = x;
      }
      if (!reduce) demo.classList.add('run');
    };
    const sync = () => {
      const p = userPaused || !visible;
      demo.classList.toggle('paused', p);
      if (pb) $('use', pb).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    tabs.forEach(t => $('i', t).addEventListener('animationend', () => show(idx + 1)));
    if (pb) pb.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => {
        const was = visible; visible = e.isIntersecting;
        if (visible && !was && !demo.dataset.seen) { demo.dataset.seen = '1'; show(0); }
        sync();
      }), { threshold: .35 }).observe(demo);
    } else { visible = true; }
    show(0); sync();
  }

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
