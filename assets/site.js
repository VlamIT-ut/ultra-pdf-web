/* ===== Sửa thông tin ở đây (Edit your details here) =====
   Để trống "" thì mục đó tự ẩn. Leave "" to hide an item. */
const SITE = {
  version: '0.6.0',
  setupUrl: 'downloads/UltraPDF-Setup-0.6.0.exe',   // sau này có thể đổi sang link GitHub Releases
  setupSize: '13,8 MB',
  setupSha256: '1bc345fed7d1c94f88168b5cba86b5291c859fe861de27ccb41ffde1f0b27942',
  portableUrl: '',          // ví dụ 'downloads/Ultra-PDF.exe' nếu muốn có bản chạy không cần cài
  contacts: {
    email: 'nguyenhuuvanlam17@gmail.com',
    github: '',             // ví dụ 'https://github.com/ten-cua-anh'
    linkedin: '',
    facebook: '',
    zalo: ''                // ví dụ 'https://zalo.me/09xxxxxxxx'
  }
};
/* ======================================================== */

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

  // Download details
  $$('[data-setup]').forEach(a => a.href = SITE.setupUrl);
  $$('[data-size]').forEach(e => e.textContent = SITE.setupSize);
  $$('[data-ver]').forEach(e => e.textContent = SITE.version);
  const sha = $('#sha');
  if (sha) sha.textContent = SITE.setupSha256;
  const port = $('#portable');
  if (port) { if (SITE.portableUrl) port.href = SITE.portableUrl; else port.remove(); }
  const copy = $('#copy-sha');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(SITE.setupSha256); copy.dataset.done = '1'; }
    catch { const r = document.createRange(); r.selectNodeContents(sha); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    copy.querySelector('.vi').textContent = copy.dataset.done ? 'Đã chép' : 'Đã chọn, nhấn Ctrl+C';
    copy.querySelector('.en').textContent = copy.dataset.done ? 'Copied' : 'Selected, press Ctrl+C';
  });

  // Contacts: only the ones filled in are shown
  const c = SITE.contacts, box = $('#contacts');
  const items = [
    ['email', c.email && 'mailto:' + c.email, c.email, 'i-mail'],
    ['github', c.github, 'GitHub', 'i-code'],
    ['linkedin', c.linkedin, 'LinkedIn', 'i-user'],
    ['facebook', c.facebook, 'Facebook', 'i-user'],
    ['zalo', c.zalo, 'Zalo', 'i-chat']
  ].filter(x => x[1]);
  if (box) {
    for (const [k, href, label, icon] of items) {
      const a = document.createElement('a');
      a.href = href; a.rel = 'noopener'; if (k !== 'email') a.target = '_blank';
      a.innerHTML = '<svg class="i"><use href="#' + icon + '"/></svg>';
      a.append(document.createTextNode(label));
      box.append(a);
    }
    if (!items.length) box.remove();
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
