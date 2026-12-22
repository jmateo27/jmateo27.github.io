{
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const btn = $('themeBtn');
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches;
  const paint = () => {
    const dark = isDark();
    root.classList.toggle('is-dark', dark);
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeColor) themeColor.content = dark ? '#0b0f0d' : '#fbfbf9';
  };
  paint();
  mq.addEventListener('change', paint);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Phone menu: opens under the bar, closes on a choice, Escape or a tap outside
  const nav = document.querySelector('.nav');
  const menu = $('menuBtn');
  const list = $('navLinks');
  const setMenu = (open) => {
    list.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => setMenu(!list.classList.contains('open')));
  list.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && list.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the section being read
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObs.observe(s));
  }

  // Copy email, for visitors without a mail app
  const copy = $('copyMail');
  if (navigator.clipboard && copy) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const mail = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7);
      try { await navigator.clipboard.writeText(mail); copy.textContent = 'Copied'; }
      catch (e) { copy.textContent = mail; }
      setTimeout(() => { copy.textContent = 'Copy my email'; }, 2500);
    });
  }

  $('yr').textContent = Math.max(2026, new Date().getFullYear());
}
