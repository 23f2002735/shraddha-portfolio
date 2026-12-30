{
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- content ---------- */
const skills = [
  ['Languages', ['Python', 'Java', 'C', 'SQL']],
  ['Machine learning', ['Supervised learning', 'Unsupervised learning', 'Feature engineering', 'Cross-validation', 'Hyperparameter tuning', 'Imbalanced datasets']],
  ['Models', ['XGBoost', 'LightGBM', 'Random Forest', 'Logistic Regression']],
  ['Deep learning and generative AI', ['Neural networks', 'HuggingFace Transformers', '*TensorFlow', '*PyTorch']],
  ['Backend and tools', ['Flask', 'REST APIs', 'Docker', 'Git']],
  ['Data tools and foundations', ['NumPy', 'Pandas', 'Scikit-learn', 'Matplotlib', 'Seaborn', 'Data structures and algorithms']]
]; // a leading * marks something still being learned
$('skillset').innerHTML = skills.map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(s =>
  s[0] === '*' ? `<li class="new">${s.slice(1)}, learning now</li>` : `<li>${s}</li>`).join('')}</ul></div>`).join('');
$('folds').innerHTML = Array.from({ length: 25 }, (_, i) => {
  const r = Math.floor(i / 5), c = i % 5;
  return `<i style="--n:${((c - r + 5) % 5) - 5}"></i>`;
}).join('');

/* ---------- light and dark ---------- */
const sys = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sys.matches;
const paint = () => { const d = isDark(); root.classList.toggle('dark', d); $('theme').setAttribute('aria-label', `Switch to ${d ? 'light' : 'dark'} mode`); };
paint(); sys.addEventListener('change', paint);
const themeWatch = new MutationObserver(paint); themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
const star = (g, x, y, r) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .2 : r; g.lineTo(x + q * Math.sin(a), y - q * Math.cos(a)); } g.closePath(); g.fill(); };
const SWEEP = 1100, TAIL = 700;
// The new theme opens inside a wavy ring that grows from the button, throwing off stars at its edge.
$('theme').addEventListener('click', () => {
  const flip = () => { const t = isDark() ? 'light' : 'dark'; root.dataset.theme = t; paint(); try { localStorage.setItem('sa-theme', t); } catch (e) {} };
  document.querySelectorAll('.stars').forEach(e => e.remove());
  if (calm) return flip();
  const b = $('theme').getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 30;
  const grow = t => far * (1 - (1 - t) ** 2), edge = (t, a) => Math.max(0, grow(t) + Math.min(14, grow(t) * .1) * Math.sin(a * 14 + t * 16));
  const at = (t, a) => [x + edge(t, a) * Math.cos(a), y + edge(t, a) * Math.sin(a)];
  const ring = t => Array.from({ length: 180 }, (_, i) => at(t, i * Math.PI / 90));
  const layer = document.createElement('canvas'), g = layer.getContext('2d'), d = Math.min(2, devicePixelRatio || 1);
  layer.className = 'stars'; layer.setAttribute('aria-hidden', 'true'); layer.width = innerWidth * d; layer.height = innerHeight * d; g.scale(d, d);
  const stars = [];
  for (let n = 0; n < 1400 && stars.length < 170; n++) {
    const t = Math.random() ** 1.3, a = Math.random() * 6.283, [px, py] = at(t, a);
    if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) continue;
    stars.push({ px, py, a, t0: t * SWEEP, life: 450 + Math.random() * 500, r: Math.random() < .15 ? 15 + Math.random() * 9 : 4 + Math.random() * 7, c: ['#ffffff', '#ff4f86', '#ffd03a', '#5b8cff'][n % 4], go: 15 + Math.random() * 45 });
  }
  let t0 = 0, sweep = null;
  const frame = now => {
    t0 = t0 || now; const ms = now - t0, t = Math.min(1, ms / SWEEP); if (sweep) { if (t < 1) sweep.currentTime = ms; else { sweep.finish(); sweep = null; } } g.clearRect(0, 0, innerWidth, innerHeight);
    if (t < 1) [[34, .45, '#2b3bff'], [16, .8, '#ff3d78'], [4, 1, '#ffffff']].forEach(([w, o, c]) => { g.globalAlpha = o * Math.min(1, (1 - t) * 4); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); ring(t).forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); });
    for (const s of stars) { const k = (ms - s.t0) / s.life; if (k <= 0 || k >= 1) continue; g.globalAlpha = Math.sin(Math.PI * k); g.fillStyle = s.c; star(g, s.px + Math.cos(s.a) * s.go * k, s.py + Math.sin(s.a) * s.go * k, s.r * (.6 + .4 * Math.abs(Math.sin(k * 9)))); }
    if (ms < SWEEP + TAIL && layer.isConnected) requestAnimationFrame(frame); else layer.remove();
  };
  const begin = () => { flip(); document.body.append(layer); };
  if (!document.startViewTransition) { begin(); requestAnimationFrame(frame); return; }
  document.startViewTransition(begin).ready.then(() => {
    sweep = root.animate({ clipPath: Array.from({ length: 67 }, (_, i) => `polygon(${ring(i / 66).map(p => p.map(v => v.toFixed(1) + 'px').join(' ')).join(',')})`) }, { duration: SWEEP, pseudoElement: '::view-transition-new(root)', fill: 'both' });
    sweep.pause(); // frame() moves the reveal and the ring together
    requestAnimationFrame(frame);
  }).catch(() => layer.remove());
});

/* ---------- scroll motion: content is visible without it ---------- */
const links = [...document.querySelectorAll('nav a')], secs = links.map(a => document.querySelector(a.getAttribute('href')));
const onScroll = () => {
  const h = root.scrollHeight - innerHeight; $('progress').style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === k));
  if (!calm) { const p = $('path').getBoundingClientRect(); $('path').style.setProperty('--f', Math.min(1, Math.max(0, (innerHeight * .92 - p.top) / (innerHeight * .5)))); }
};
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
if (!calm) {
  const enter = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    enter.unobserve(e.target);
    if (e.boundingClientRect.top < innerHeight * .5) return;
    e.target.animate([{ opacity: 0, transform: 'translateY(56px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }));
  document.querySelectorAll('h2,article,.certs button,.skills>div,.path li,.acts span,.cols p,.mail').forEach(e => enter.observe(e));
  $('certs').querySelectorAll('button').forEach(b => {
    const p = b.querySelector('.paper');
    b.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = p.getBoundingClientRect(); p.style.setProperty('--ry', ((e.clientX - r.x) / r.width - .5) * 16 + 'deg'); p.style.setProperty('--rx', (.5 - (e.clientY - r.y) / r.height) * 12 + 'deg'); });
    b.addEventListener('pointerleave', () => { p.style.setProperty('--ry', '0deg'); p.style.setProperty('--rx', '0deg'); });
  });
  let bx = 62, tx = 62, seen = false, mouse = 0;
  const st = $('stage');
  st.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 100; mouse = performance.now(); });
  const beam = t => { if (!seen) return; if (t - mouse > 2500) tx = 50 + 32 * Math.sin(t / 2200); bx += (tx - bx) * .06; st.style.setProperty('--y', bx.toFixed(2) + '%'); requestAnimationFrame(beam); };
  const stageWatch = new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(beam); }); stageWatch.observe(st);
}

/* ---------- certificates ---------- */
const cards = [...$('certs').querySelectorAll('button')]; let cur = 0;
const show = i => { cur = (i + cards.length) % cards.length; const im = cards[cur].querySelector('img'); $('vi').src = im.src; $('vi').alt = im.alt; $('vt').textContent = cards[cur].querySelector('b').textContent; };
cards.forEach((c, i) => c.addEventListener('click', () => { show(i); $('viewer').showModal(); }));
$('prev').addEventListener('click', () => show(cur - 1)); $('next').addEventListener('click', () => show(cur + 1)); $('close').addEventListener('click', () => $('viewer').close());
$('viewer').addEventListener('click', e => { if (e.target === $('viewer')) $('viewer').close(); });
$('viewer').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

$('copy').addEventListener('click', async () => {
  let ok = true; try { await navigator.clipboard.writeText('agnihotrishraddha718@gmail.com'); } catch (e) { ok = false; }
  $('copy').textContent = ok ? 'Copied' : 'Select the address above'; setTimeout(() => $('copy').textContent = 'Copy email', 2000);
});

/* ---------- hero mosaic: each tile is [label on the back, background, drawing] ---------- */
const [K, W, P, B, Y, T, L, U] = ['#14122b', '#ffffff', '#e3205a', '#2b3bff', '#ffd03a', '#ff7433', '#cdb9ff', '#58b6ff'];
const line = (d, col, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const letter = (t, col) => `<text x="50" y="86" text-anchor="middle" style="font-size:102px;font-weight:800;fill:${col}">${t}</text>`;
const tiles = [
  ['Shraddha', P, letter('S', W)],
  ['Code', K, line('M34 30L14 50L34 70M66 30L86 50L66 70', Y) + line('M56 24L44 76', W, 'class="sway"')],
  ['Security', Y, line('M32 48V34a18 18 0 0 1 36 0V48', K, 'class="shackle"') + `<rect x="22" y="46" width="56" height="40" rx="8" fill="${K}"/><circle cx="50" cy="62" r="6" fill="${Y}"/><path d="M50 62V75" stroke="${Y}" stroke-width="6" stroke-linecap="round"/>`],
  ['Data', L, [[16, 40, B], [36, 58, P], [56, 34, T], [76, 70, K]].map(([x, t, col], i) => `<rect class="grow" style="animation-delay:${-i * .7}s" x="${x - 4}" y="${86 - t}" width="15" height="${t}" rx="3" fill="${col}"/>`).join('')],
  ['Web apps', U, `<rect x="10" y="18" width="80" height="64" rx="8" fill="${W}"/><path d="M10 34V26a8 8 0 0 1 8-8H82a8 8 0 0 1 8 8v8z" fill="${K}"/><circle cx="20" cy="26" r="3" fill="${P}"/><circle cx="30" cy="26" r="3" fill="${Y}"/><rect x="19" y="43" width="26" height="30" rx="3" fill="${B}"/><rect class="type" x="52" y="45" width="29" height="7" rx="3" fill="${T}"/><rect x="52" y="58" width="20" height="7" rx="3" fill="${L}"/>`],
  ['Agnihotri', B, letter('A', Y)],
  ['On stage', T, `<g class="sway"><rect x="36" y="12" width="28" height="44" rx="14" fill="${W}"/><path d="M36 28H64M36 40H64" stroke="${T}" stroke-width="4"/>${line('M24 42a26 26 0 0 0 52 0M50 69V86M34 87H66', K)}</g>`],
  ['Defence', P, `<path d="M50 10L84 22V48C84 70 68 84 50 91C32 84 16 70 16 48V22Z" fill="${W}"/><path d="M50 10V91C32 84 16 70 16 48V22Z" fill="${L}"/>` + line('M34 50l12 12 22-25', K, 'pathLength="1" class="check"')],
  ['Terminal', K, line('M18 30L40 50L18 70', U) + `<rect class="blink" x="50" y="64" width="32" height="9" rx="3" fill="${W}"/>`],
  ['Databases', T, `<path d="M20 26V74c0 8 13 14 30 14s30-6 30-14V26z" fill="${K}"/><ellipse cx="50" cy="26" rx="30" ry="13" fill="${Y}"/>` + '<path d="M20 44c0 8 13 14 30 14s30-6 30-14M20 60c0 8 13 14 30 14s30-6 30-14" fill="none" stroke="#fff" stroke-width="4"/>'],
  ['Trekking', L, `<circle class="bob" cx="72" cy="28" r="12" fill="${Y}"/><path d="M4 86L42 24L80 86Z" fill="${B}"/><path d="M42 24L54 44L46 41L41 48L36 41L30 44Z" fill="${W}"/><path d="M48 86L72 50L96 86Z" fill="${K}"/>`],
  ['Encryption', B, `<g class="sway"><circle cx="30" cy="50" r="17" fill="none" stroke="${Y}" stroke-width="10"/>${line('M48 50H88M74 50V66M86 50V62', Y)}</g>`],
  ['AI', Y, `<path class="twinkle" d="M42 10Q46 46 82 50Q46 54 42 90Q38 54 2 50Q38 46 42 10Z" fill="${P}"/><path class="twinkle late" d="M80 8Q82 22 96 24Q82 26 80 40Q78 26 64 24Q78 22 80 8Z" fill="${B}"/>`],
  ['Identity', K, [7, 16, 25, 34].map((r, i) => `<path d="M${50 - r} ${[84, 78, 86, 72][i]}V46a${r} ${r * 1.1} 0 0 1 ${2 * r} 0V${[70, 88, 78, 64][i]}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`).join('') + `<path class="scan" d="M6 50H94" stroke="${U}" stroke-width="4"/>`],
  ['Music', U, `<g class="bob"><path d="M36 74V24L78 14V64" fill="none" stroke="${K}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="27" cy="75" rx="13" ry="10" fill="${P}"/><ellipse cx="69" cy="65" rx="13" ry="10" fill="${P}"/></g>`],
  ['Teamwork', P, `<rect x="8" y="16" width="56" height="38" rx="10" fill="${W}"/><path d="M20 50V68L36 52z" fill="${W}"/><rect class="bob" x="38" y="46" width="54" height="34" rx="10" fill="${Y}"/><path d="M20 29H52M20 40H42" stroke="${B}" stroke-width="5" stroke-linecap="round"/>`]
];
$('tiles').innerHTML = tiles.map(([name, bg, art]) => `<div class="tile"><div class="face" style="background:${bg}"><svg viewBox="0 0 100 100">${art}</svg></div><div class="face back" style="background:${bg === K ? W : K};color:${bg === K ? K : W}">${name}</div></div>`).join('');
const all = [...$('tiles').children];
const flip = (t, ms = 1900) => { if (t.classList.contains('over')) return; t.classList.add('over'); setTimeout(() => t.classList.remove('over'), ms); };
$('tiles').addEventListener('pointerover', e => { const t = e.target.closest('.tile'); if (t && e.pointerType !== 'touch') flip(t); });
$('tiles').addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) flip(t); });
let playing = !calm, seenTiles = true, last = -1;
if (calm) $('pause').hidden = true;
const tilesSeen = new IntersectionObserver(([e]) => { seenTiles = e.isIntersecting; }); tilesSeen.observe($('tiles'));
setInterval(() => { if (!playing || !seenTiles || document.hidden) return; let n; do n = Math.floor(Math.random() * all.length); while (n === last); last = n; flip(all[n]); }, 1300);
$('pause').addEventListener('click', () => { playing = !playing; $('pause').setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation'); $('pause').classList.toggle('play', !playing); $('tiles').classList.toggle('still', !playing); });
}
