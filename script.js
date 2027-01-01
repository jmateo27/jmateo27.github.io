{
  const root = document.documentElement, $ = (id) => document.getElementById(id);

  // Light and dark
  const btn = $('themeBtn'), mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches;
  const paint = () => {
    root.classList.toggle('is-dark', isDark());
    btn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
  };
  paint();
  mq.addEventListener('change', paint);
  btn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    paint();
  });

  const copy = $('copyMail');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('justin27mateo@gmail.com'); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Could not copy'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 2500);
    });
  }
  $('yr').textContent = Math.max(2027, new Date().getFullYear());
}
