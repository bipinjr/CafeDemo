(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const img = src => { const i = new Image(); i.decoding = 'async'; i.src = src; i.ok = i.decode().then(() => i.ready = true, () => {}); return i; };
const pad = n => String(n).padStart(2, '0');

/* ---------- the pour: a film scrubbed by the scroll ---------- */
const N = 48, FW = 540, FH = 720;            // film frames
const TOP = { w: 733, h: 763, x: 0, y: -4, r: 218 };   // the fine last picture: its field in film pixels, froth centre and radius
const film = $('#film'), fx = film.getContext('2d'), pour = $('#pour'), see = $('.see'), top_ = $('.top');
const frames = Array(N); let froth, vw, vh, dpr, cur = -1, want = 0, raf = 0, plan;

function size() {
  vw = document.documentElement.clientWidth; vh = $('.stage').clientHeight; dpr = Math.min(devicePixelRatio || 1, 2.5);
  film.width = vw * dpr; film.height = vh * dpr;
  const wide = vw >= 900, a = wide ? vh / FH * 1.02 : Math.min(vw * 1.16 / FW, vh * .74 / FH);
  plan = {
    a, ax: wide ? vw * .70 : vw * .5, ay: wide ? vh * .52 : vh - a * FH * .5 + a * 20,
    b: Math.max(vw / FW, vh / FH) * 1.04,                       // the frame covers the screen
    c: Math.hypot(vw, vh) / 2 / TOP.r * 1.03                    // the froth covers the screen
  };
  cur = -1; ask();
}
function draw(p) {
  const f = clamp(p / .86) * (N - 1); let k = Math.round(f);
  let m = frames[k]; for (let d = 1; !(m && m.ready) && d < N; d++) { m = frames[k - d]; if (!(m && m.ready)) m = frames[k + d]; }
  if (!m || !m.ready) return;
  const up = ease((f - 24) / 16), dive = ease((p - .78) / .2), mid = ease((f - 12) / 24);
  let s = plan.a * Math.pow(plan.b / plan.a, up); s *= Math.pow(plan.c / plan.b, dive);
  const x = plan.ax + (vw / 2 - plan.ax) * mid - TOP.x * s * dive, y = plan.ay + (vh / 2 - plan.ay) * mid - TOP.y * s * dive;
  fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, vw, vh); fx.imageSmoothingQuality = 'high';
  const X = x - FW / 2 * s, Y = y - FH / 2 * s;
  const fine = froth && froth.ready && f >= N - 1.5;
  if (fine) fx.drawImage(froth, x - TOP.w / 2 * s, y - TOP.h / 2 * s, TOP.w * s, TOP.h * s);
  else {
    fx.drawImage(m, X, Y, FW * s, FH * s);
    if (Y > 0 && k > 10 && k < 34) fx.drawImage(m, 200, 0, 140, 2, X + 200 * s, -2, 140 * s, Y + 2.5);  // carry the stream up to the top of the screen
  }
}
const goal = () => { const r = pour.getBoundingClientRect(); return clamp(-r.top / (r.height - vh)); };
function tick() {
  raf = 0; const g = goal(); want = cur < 0 ? g : cur + (g - cur) * .22; if (Math.abs(g - want) < .0008) want = g;
  if (want !== cur) { cur = want; draw(cur); }
  see.classList.toggle('on', cur > .95 || still.matches); see.tabIndex = 0;
  top_.classList.toggle('dark', cur > .8 && !still.matches);
  if (cur !== g) ask();
}
function ask() { raf ||= requestAnimationFrame(tick); }

function calm() {                               // reduced motion: one still picture and the button
  const m = frames[34]; if (!m?.ready) return;
  const s = plan.a; fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, vw, vh);
  fx.drawImage(m, plan.ax - FW / 2 * s, plan.ay - FH / 2 * s - (vw < 900 ? 40 : 0), FW * s, FH * s); see.classList.add('on');
}
function load() {
  const get = i => (frames[i] ||= img(`film/${pad(i)}.webp`)).ok;
  if (still.matches) { get(34).then(calm); return; }
  get(0).then(() => { cur = -1; ask(); });
  const order = []; for (const st of [8, 4, 2, 1]) for (let i = 0; i < N; i += st) if (!order.includes(i)) order.push(i);
  let at = 0; const next = () => { if (at < order.length) get(order[at++]).then(() => { if (frames[Math.round(clamp(goal() / .86) * (N - 1))]?.ready) { cur = cur < 0 ? cur : cur - 1e-6; ask(); } next(); }); else froth ||= img('img/froth.webp'); };
  const go = () => { for (let i = 0; i < 5; i++) next(); };
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}

/* ---------- the book ---------- */
const menu = $('#menu'), book = $('.book'), leather = $('.leather'), lx = leather.getContext('2d'), dust = $('.dust'), dx = dust.getContext('2d');
const L = $('.page.left'), R = $('.page.right'), sheets = Object.fromEntries($$('.sheet').map(s => [s.dataset.k, s]));
const RECT = /*RECT*/{}/**/, MARK = /*MARK*/[]/**/;
const OPEN = 20, turnImgs = []; let blind, gilt, spread, wide, S = {}, at = 0, busy = null, run = 0;
const pages = () => wide ? [['photo', 'coffee'], ['plates', 'sweet'], ['order', null]] : [[null, 'coffee'], [null, 'plates'], [null, 'sweet'], [null, 'order']];

let asked; function loadBook() {
  if (asked) return asked; gilt = img('img/gilt.webp'); blind = img('img/blind.webp'); spread = img('img/open.webp');
  const p = $('.photo img'); p.src = p.dataset.src; new Image().src = 'img/paper-r.webp'; new Image().src = 'img/paper-l.webp';
  for (let i = 1; i < OPEN; i++) turnImgs[i] = img(`book/${pad(i)}.webp`);
  return asked = Promise.all([gilt.ok, blind.ok, spread.ok]);
}
function layout() {
  const W = menu.clientWidth || innerWidth, H = menu.clientHeight || innerHeight; wide = W >= 900;
  const coverW = RECT.cover[2] - .5, coverH = (RECT.cover[3] - RECT.cover[1]) * .8;
  const B = Math.min(wide ? (W - 64) / (2 * coverW) : (W - 10) / coverW, (H - (wide ? 144 : 136)) / coverH, wide ? 1150 : 1080), BH = B * .8;
  const x = wide ? W / 2 : W / 2 - B * coverW / 2 + 1, y = 64 + (H - 136) / 2 - BH / 2;           // x: where the spine sits when open
  S = { W, H, B, BH, x, y, closed: wide ? -B * coverW / 2 : 0 };
  Object.assign(book.style, { width: B + 'px', height: BH + 'px', left: x - B / 2 + 'px', top: y + 'px' });
  const q = Math.min(devicePixelRatio || 1, 1400 / B, 2.5); leather.width = B * q; leather.height = BH * q;
  for (const [el, r] of [[L, RECT.left], [R, RECT.right]]) Object.assign(el.style, { left: r[0] * B + 'px', top: r[1] * BH + 'px', width: (r[2] - r[0]) * B + 'px', height: (r[3] - r[1]) * BH + 'px' });
  S.pw = (RECT.right[2] - .5) * B; S.ph = (RECT.right[3] - RECT.right[1]) * BH; S.pt = RECT.right[1] * BH; book.style.setProperty('--pw', S.pw + 'px');
  const e = $$('.edge'); for (const b of e) Object.assign(b.style, { top: S.pt + 'px', height: S.ph + 'px' });
  e[0].style.left = (wide ? .5 * B - S.pw : .5 * B) + 'px'; e[1].style.left = .5 * B + S.pw - 28 + 'px';
}
const paint = (...is) => { lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, leather.width, leather.height); lx.imageSmoothingQuality = 'high'; for (const [i, a] of is) if (i?.ready) { lx.globalAlpha = a; lx.drawImage(i, 0, 0, leather.width, leather.height); } lx.globalAlpha = 1; };

function put(el, k) { const s = k && sheets[k]; if (s && s.parentNode !== el) el.append(s); if (s) s.classList.add('on'); }
function show(i, focus) {
  at = i; const [l, r] = pages()[i]; for (const s of Object.values(sheets)) s.classList.remove('on'); put(L, l); put(R, r); 
  for (const b of $$('.tabs button')) (b.dataset.go === l || b.dataset.go === r) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  if (focus) sheets[focus]?.focus({ preventScroll: true });
}
const where = k => pages().findIndex(p => p.includes(k));

/* a page turning: one sheet cut into narrow strips that bend one after another */
const CUTS = 12;
function face(k, side, i, s) {
  const f = document.createElement('div'); f.className = 'f' + (side === 'l' ? ' bk back' : ''); const n = document.createElement('div'); n.className = 'in';
  n.style.backgroundImage = `url(img/paper-${side}.webp)`; n.style.left = (side === 'r' ? -i * s : -(S.pw - (i + 1) * s)) + 'px';
  if (k) { const c = sheets[k].cloneNode(true); c.classList.add('on'); c.removeAttribute('tabindex'); $$('[id]', c).forEach(e => e.removeAttribute('id')); n.append(c); }
  const d = document.createElement('i'); f.append(n, d); return [f, d];
}
function lift(to) {
  const from = at, fwd = to > from, P = pages(), [fl, fr] = P[from], [tl, tr] = P[to], s = S.pw / CUTS;
  const leaf = document.createElement('div'); leaf.className = 'leaf'; leaf.setAttribute('aria-hidden', 'true'); leaf.inert = true; leaf.style.cssText = `--s:${s}px;top:${S.pt}px;height:${S.ph}px;width:${S.pw}px`;
  const strips = []; let host = leaf;
  for (let i = 0; i < CUTS; i++) {
    const d = document.createElement('div'); d.className = 's'; const a = face(fwd ? fr : tr, 'r', i, s), b = face(wide ? (fwd ? tl : fl) : null, 'l', i, s);
    d.append(a[0], b[0]); host.append(d); host = d; strips.push([d, a[1], b[1]]);
  }
  const casts = [0, 1].map(i => { const c = document.createElement('div'); c.className = 'cast'; Object.assign(c.style, { left: S.B / 2 - (i ? 0 : S.pw) + 'px', top: S.pt + 'px', width: S.pw + 'px', height: S.ph + 'px' }); return c; });
  for (const s of Object.values(sheets)) s.classList.remove('on');
  if (fwd) { put(L, fl); put(R, tr); } else { put(L, tl); put(R, fr); }           // what lies under the moving page
  book.append(...casts, leaf);
  let p = 0;
  const set = v => {
    p = v; const q = fwd ? v : 1 - v, base = -180 * q, bend = -86 * Math.sin(2 * Math.PI * q) * (fwd ? 1 : -1) - 26 * Math.sin(Math.PI * q) * 0; let a = base - bend * .5;
    strips.forEach(([d, x, y], i) => {
      const step = i ? bend / (CUTS - 1) : clamp(base - bend * .5, -180, 0); if (!i) a = step; else a += step;
      d.style.transform = `rotateY(${step}deg)`; const t = Math.sin(clamp(-a, 0, 180) * Math.PI / 180);
      x.style.opacity = t * .34; y.style.opacity = t * .12;
    });
    casts[1].style.opacity = q < .5 ? .30 * Math.sin(Math.PI * q) : .30 * Math.pow(1 - q, 1) * 2 * .8; casts[0].style.opacity = q > .5 ? .16 * Math.sin(Math.PI * q) : 0;
    if (!wide) casts[0].style.opacity = 0;
  };
  const end = (ok, k) => { cancelAnimationFrame(run); leaf.remove(); casts.forEach(c => c.remove()); busy = null; show(ok ? to : from, k); };
  const play = (ok, k) => {
    const a = p, b = ok ? 1 : 0, T = 200 + 520 * Math.abs(b - a), t0 = performance.now();
    const step = t => { const u = clamp((t - t0) / T); set(a + (b - a) * (a > .02 ? 1 - Math.pow(1 - u, 3) : u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))); u < 1 ? run = requestAnimationFrame(step) : end(ok, k); };
    run = requestAnimationFrame(step);
  };
  set(0); return busy = { set, play, end, get p() { return p; }, to };
}
function turn(to, k) {
  if (busy) { busy.end(true); }
  if (to < 0 || to >= pages().length) return; if (to === at) { if (k) sheets[k].focus({ preventScroll: true }); return; }
  if (still.matches) { show(to, k); for (const e of [L, R]) e.animate([{ opacity: 0 }, { opacity: 1 }], 250); return; }
  lift(to).play(true, k);
}

/* ---------- froth to gold dust to book ---------- */
const GOLD = ['#FFE7AE', '#F2C56B', '#E0A548', '#C98A32'];
let live = false, blot;
function makeBlot() {
  blot = document.createElement('canvas'); blot.width = blot.height = 64; const c = blot.getContext('2d');
  for (let i = 0; i < 300; i++) { const a = Math.random() * 7, r = Math.pow(Math.random(), .75) * 30; c.beginPath(); c.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, .6 + 3.4 * Math.random() * (1 - r / 34), 0, 7); c.fill(); }
}
function reveal() {                                       // under 1.8 s from the tap to a page you can read
  const D = Math.min(devicePixelRatio || 1, 2); dust.width = S.W * D; dust.height = S.H * D; blot || makeBlot();
  dx.setTransform(1, 0, 0, 1, 0, 0); dx.drawImage(film, 0, 0, dust.width, dust.height); dx.setTransform(D, 0, 0, D, 0, 0);
  const g = S.W < 900 ? 17 : 24, cells = [], grains = [], X = S.W / 2, Yc = S.y + S.BH * .47, far = Math.hypot(X, S.H * .55);
  for (let y = 0; y < S.H + g; y += g) for (let x = 0; x < S.W + g; x += g) { const d = Math.hypot(x - X, y - Yc) / far; cells.push({ x: x + (Math.random() - .5) * g, y: y + (Math.random() - .5) * g, t: 20 + 430 * clamp(1 - d) + Math.random() * 150, n: 0 }); }
  const spots = MARK.map(([a, b]) => [S.x + S.closed + a * S.B, S.y + b * S.BH]), many = S.W < 900 ? 620 : 900;
  for (let i = 0; i < many; i++) { const c = cells[Math.random() * cells.length | 0], home = i < many * .62, m = spots[Math.random() * spots.length | 0];
    grains.push({ x: c.x, y: c.y, s: c.t + 10, e: home ? 760 + Math.random() * 280 : c.t + 260 + Math.random() * 380, tx: home ? m[0] : c.x + (X - c.x) * .3 + 30, ty: home ? m[1] : c.y + 40 + Math.random() * 60, home, r: .7 + Math.random() * Math.random() * 1.5, c: GOLD[Math.random() * 4 | 0], w: Math.random() * 6.3, k: 8 + Math.random() * 26 }); }
  paint([blind, 1]); book.style.transform = `translateX(${S.closed}px)`; menu.classList.add('clear'); live = true;
  const t0 = performance.now(); let shown = 0, moved = false, lastK = -1;
  const step = now => {
    const t = now - t0;
    if (t < 1100) {
      // the froth stays on this canvas; it is eaten away a little each frame, and grains are redrawn from a clean copy
      hold.erase(t, cells, g); dx.clearRect(0, 0, S.W, S.H); if (t < 700) dx.drawImage(hold.c, 0, 0, S.W, S.H);
      for (const q of grains) { if (t < q.s || t > q.e) continue; const u = (t - q.s) / (q.e - q.s), v = q.home ? u * u * (3 - 2 * u) : u; const sway = Math.sin(u * 5 + q.w) * q.k * (1 - v);
        dx.globalAlpha = Math.min(1, u * 8) * (q.home ? 1 : 1 - u) * (.65 + .35 * Math.sin(q.w + t * .02)); dx.fillStyle = q.c; const x = q.x + (q.tx - q.x) * v + sway, y = q.y + (q.ty - q.y) * v + sway * .5; dx.fillRect(x, y, q.r, q.r); }
      dx.globalAlpha = 1; const a = ease((t - 720) / 300); if (a !== shown) { shown = a; paint([blind, 1], [gilt, a]); }
    } else if (!moved) { moved = true; dx.clearRect(0, 0, S.W, S.H); book.classList.add('glide'); book.style.transform = ''; }
    if (t >= 1080) { const k = clamp(Math.round((t - 1080) / 640 * OPEN), 0, OPEN); if (k !== lastK) { lastK = k; const m = k === OPEN ? spread : k ? turnImgs[k] : gilt; if (m?.ready) paint([m, 1]); } }
    if (t >= 1560) menu.classList.add('ready');
    if (t < 1860) run = requestAnimationFrame(step); else settle();
  };
  hold.start(); run = requestAnimationFrame(step);
}
const hold = {                                            // a copy of the froth that crumbles
  c: document.createElement('canvas'), start() { this.c.width = dust.width; this.c.height = dust.height; this.x = this.c.getContext('2d'); this.x.drawImage(dust, 0, 0); this.x.globalCompositeOperation = 'destination-out'; this.k = dust.width / S.W; },
  erase(t, cells, g) { for (const c of cells) while (c.n < 4 && t > c.t + c.n * 45) { const z = g * (1.1 + c.n * .5) * this.k, x = c.x * this.k, y = c.y * this.k; this.x.save(); this.x.translate(x, y); this.x.rotate(c.t + c.n); this.x.drawImage(blot, -z, -z, 2 * z, 2 * z); this.x.restore(); c.n++; } }
};
function settle() { cancelAnimationFrame(run); live = false; dx.setTransform(1, 0, 0, 1, 0, 0); dx.clearRect(0, 0, dust.width, dust.height); book.classList.remove('glide'); book.style.transform = ''; paint([spread, 1]); menu.classList.add('ready'); menu.classList.remove('clear'); }

let back;
async function open(show_, from) {
  if (menu.open) return; back = from; await loadBook();
  menu.classList.remove('ready', 'clear', 'fade'); menu.showModal(); document.documentElement.style.overflow = 'hidden'; layout(); show(0);
  try { history.pushState({ menu: 1 }, '', '#menu'); } catch {}
  if (show_ && !still.matches) reveal(); else { menu.classList.add('fade'); settle(); }
  sheets.coffee.focus({ preventScroll: true });
}
function shut(pop) { if (!menu.open) return; if (busy) busy.end(false); cancelAnimationFrame(run); live = false; menu.close(); document.documentElement.style.overflow = ''; back?.focus({ preventScroll: true }); if (!pop) try { if (history.state?.menu) history.back(); } catch {} }

$('.open').addEventListener('click', e => { e.preventDefault(); open(false, e.currentTarget); });
see.addEventListener('click', e => { if (!still.matches && goal() < .95) { scrollTo(0, pour.offsetHeight - vh); cur = 1; draw(1); } open(true, see); });
see.addEventListener('focus', () => { if (!still.matches && see.matches(':focus-visible') && goal() < .97) scrollTo(0, pour.offsetHeight - vh); });
$('.close').addEventListener('click', () => shut());
menu.addEventListener('cancel', e => { e.preventDefault(); shut(); });
addEventListener('popstate', () => shut(true));
menu.addEventListener('pointerdown', e => { if (live && !e.target.closest('.close')) { settle(); e.preventDefault(); } }, true);
menu.addEventListener('keydown', e => {
  if (live && e.key !== 'Escape' && e.key !== 'Tab') { settle(); if (e.key !== 'ArrowRight') return; }
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { turn(at + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { turn(at - 1); e.preventDefault(); }
});
$$('.tabs button').forEach(b => b.addEventListener('click', () => turn(where(b.dataset.go), b.dataset.go)));
$('.edge.next').addEventListener('click', () => turn(at + 1)); $('.edge.back').addEventListener('click', () => turn(at - 1));

/* swipe: the page follows the finger */
let g0 = null;
book.addEventListener('pointerdown', e => { if (!live && !busy && e.isPrimary && e.button === 0 && menu.classList.contains('ready')) g0 = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp }; });
book.addEventListener('pointermove', e => {
  if (!g0 || e.pointerId !== g0.id || still.matches) return; const d = e.clientX - g0.x;
  if (!g0.leaf) { if (Math.abs(d) < 10 || Math.abs(e.clientY - g0.y) > Math.abs(d)) return; if (e.pointerType === 'mouse' && !e.target.closest('.edge')) { g0 = null; return; } const to = at + (d < 0 ? 1 : -1); if (to < 0 || to >= pages().length) { g0 = null; return; } g0.dir = d < 0 ? -1 : 1; g0.leaf = lift(to); book.setPointerCapture(e.pointerId); }
  g0.leaf.set(clamp((d * g0.dir - 10) / (S.pw * (wide ? 1.9 : 1.05)))); g0.last = d;
});
const drop = e => { if (!g0) return; const g = g0; g0 = null; if (!g.leaf) { if (still.matches && e.type === 'pointerup') { const d = e.clientX - g.x; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - g.y)) turn(at + (d < 0 ? 1 : -1)); } return; } const v = g.last * g.dir / Math.max(1, e.timeStamp - g.t); g.leaf.play(e.type === 'pointerup' && (g.leaf.p > .35 || v > .35)); g.ate = true; swallow = performance.now(); };
let swallow = 0; book.addEventListener('pointerup', drop); book.addEventListener('pointercancel', drop);
book.addEventListener('click', e => { if (performance.now() - swallow < 60) { e.stopPropagation(); e.preventDefault(); } }, true);

/* ---------- the order, kept on this page only ---------- */
const order = new Map(), rs = n => '₹' + n;
for (const li of $$('.sheet li[data-p]')) {
  const name = $('h3', li).textContent, p = +li.dataset.p, pr = document.createElement('span'), b = document.createElement('button');
  pr.className = 'price'; pr.textContent = rs(p); b.className = 'add'; b.type = 'button'; b.textContent = 'Add'; b.setAttribute('aria-label', 'Add ' + name); $('h3', li).after(pr); li.append(b);
  b.addEventListener('click', () => { const o = order.get(name) || { n: 0, p }; o.n++; order.set(name, o); bill(); }); li.sync = () => { const n = order.get(name)?.n; b.textContent = n ? n + ' added' : 'Add'; b.setAttribute('aria-label', n ? `${name}, ${n} added, add one more` : 'Add ' + name); };
}
function bill() {
  let n = 0, t = 0; const ul = $('.lines'); ul.textContent = '';
  for (const [name, o] of order) { n += o.n; t += o.n * o.p; const li = document.createElement('li'); li.innerHTML = '<h3></h3><span class="price"></span><p></p><button class="add" type="button">Take off</button>'; $('h3', li).textContent = name; $('.price', li).textContent = rs(o.n * o.p); $('p', li).textContent = o.n === 1 ? 'One' : o.n + ' of these'; $('button', li).setAttribute('aria-label', 'Take off one ' + name); $('button', li).addEventListener('click', () => { --o.n || order.delete(name); bill(); sheets.order.focus({ preventScroll: true }); }); ul.append(li); }
  $('.none').hidden = n > 0; $('.sum').textContent = n ? 'Total ' + rs(t) : ''; $('.count').textContent = n || ''; $$('.sheet li[data-p]').forEach(l => l.sync());
}

const relay = () => { size(); if (still.matches) calm(); if (menu.open) { if (busy) busy.end(true); const k = pages()[at][1] || 'order'; layout(); show(Math.max(0, where(k))); settle(); } };
let lastW = 0; addEventListener('resize', () => { if (!menu.open && innerWidth === lastW && matchMedia('(pointer:coarse)').matches) return; lastW = innerWidth; relay(); }); lastW = innerWidth;
addEventListener('scroll', () => { ask(); if (goal() > .25) loadBook(); }, { passive: true });
$('.open').addEventListener('pointerenter', loadBook, { once: true }); still.addEventListener('change', () => location.reload());
size(); load(); if (still.matches) loadBook();
if (location.hash === '#menu') { try { history.replaceState(null, '', location.pathname); } catch {} open(false, $('.open')); }
})();
