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

  // Filter demo: a made-up sensor reading through soil layers, plus 60 Hz hum and random noise
  const N = 1000, RATE = 1000;
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = [[0, 70], [170, 175], [330, 110], [470, 215], [640, 140], [820, 190]];
  const truth = Array.from({ length: N }, (_, i) => layers.reduce((y, [at, v], k) => k ? y + (v - layers[k - 1][1]) / (1 + Math.exp(-(i - at) / 4)) : v, 0));
  const raw = truth.map((y, i) => y + 22 * Math.sin(2 * Math.PI * 60 * i / RATE) + 34 * (rand() + rand() - 1));

  const lowpass = (x, hz) => {
    const k = Math.tan(Math.PI * hz / RATE), n = 1 / (1 + Math.SQRT2 * k + k * k);
    const b = k * k * n, a1 = 2 * (k * k - 1) * n, a2 = (1 - Math.SQRT2 * k + k * k) * n;
    let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0];
    return x.map((v) => { const y = b * (v + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; });
  };
  const error = (y) => Math.sqrt(y.reduce((s, v, i) => s + (i < 60 ? 0 : (v - truth[i]) ** 2), 0) / (N - 60));
  const toHz = (v) => 2 * 100 ** (v / 100);
  const line = (y) => 'M' + y.map((v, i) => (i * 1000 / (N - 1)).toFixed(1) + ' ' + (300 - v).toFixed(1)).join('L');

  const cut = $('cut');
  const errs = Array.from({ length: 101 }, (_, v) => error(lowpass(raw, toHz(v))));
  const best = errs.indexOf(Math.min(...errs));
  const draw = () => {
    const v = +cut.value, hz = toHz(v), e = errs[v] / errs[best];
    $('out').setAttribute('d', line(lowpass(raw, hz)));
    $('cutV').textContent = hz < 10 ? hz.toFixed(1) + ' Hz' : Math.round(hz) + ' Hz';
    const say = e < 1.06 ? 'That is about as good as this filter gets.' : v > best ? (hz > 60 ? 'The 60 Hz hum is still getting through.' : 'Closer. There is still some noise.') : e < 1.5 ? 'Clean, but the edges are starting to lag.' : 'Too far. The edges are smeared.';
    if ($('verdict').textContent !== say) $('verdict').textContent = say;
    cut.setAttribute('aria-valuetext', $('cutV').textContent);
  };
  $('raw').setAttribute('d', line(raw));
  cut.addEventListener('input', draw);
  draw();
  $('filter').hidden = false;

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
