{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Links to the old one-page site (#download, #features, #faq) go to the new pages.
  const moved = { '#download': 'tai-ve', '#features': 'tinh-nang', '#faq': 'hoi-dap' };
  if (moved[location.hash] && /\/(index\.html)?$/.test(location.pathname)) {
    location.replace(moved[location.hash] + location.search);
  }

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

  // Screenshot banner: slides sideways every few seconds while it is on screen.
  // A copy of the first slide sits at the end so the loop keeps moving forward.
  // Dots and swipes take over from the autoplay. Reduced motion: no autoplay, no sliding.
  const reel = $('.reel'), track = reel && $('.track', reel);
  if (track) {
    const slides = $$('.slide', track), n = slides.length;
    const dots = $$('.dots button');
    const caps = $$('.reel-cap > span');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DUR = 5500;
    const copy = slides[0].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $('img', copy).alt = '';
    track.appendChild(copy);
    let pos = 0, timer = 0, auto = !reduce, inView = false;
    const place = (p, animate) => {
      track.classList.toggle('moving', animate && !reduce);
      track.style.transform = `translateX(${-p * 100}%)`;
      pos = p;
      const k = p % n;
      dots.forEach((d, j) => d.setAttribute('aria-pressed', String(j === k)));
      caps.forEach((c, j) => { c.hidden = j !== k; });
    };
    const settle = () => { if (pos === n) place(0, false); };
    track.addEventListener('transitionend', settle);
    const schedule = () => {
      clearTimeout(timer);
      if (auto && inView) timer = setTimeout(() => go(null), DUR);
    };
    const go = p => {
      settle();
      if (p === null) p = pos + 1; // next
      if (p < 0) { place(n, false); void track.offsetWidth; p = n - 1; }
      place(p, true);
      if (reduce) settle();
      schedule();
    };
    const stop = () => { auto = false; clearTimeout(timer); };
    dots.forEach((d, j) => d.addEventListener('click', () => { stop(); go(j); }));
    let x0 = null;
    reel.addEventListener('pointerdown', e => { x0 = e.clientX; });
    reel.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { stop(); go(pos % n + (dx < 0 ? 1 : -1)); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting === inView) return;
        inView = e.isIntersecting;
        schedule();
      }, { threshold: .4 }).observe(reel);
    }
  }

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
