// The menu: one real clip or photo per dish, each screen sliding over the last. The big words are inside the footage (tools/dishes.py).
import * as ui from './ui.js';
const $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, BASE = new URL(root.dataset.base, location.href).href;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hover = matchMedia('(hover:hover)').matches, net = navigator.connection || {}, slow = calm || net.saveData || /2g|3g/.test(net.effectiveType || '');
const L = $$('.dishes>li'), links = $$('.names a'), strip = document.querySelector('.names'), shots = L.map(l => l.querySelector('.shot')), film = L.map(l => l.querySelector('video')), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let now = -1; const m = { x: 0, y: 0, tx: 0, ty: 0 }, tag = innerWidth * Math.min(devicePixelRatio, 2) < 1000 ? 's' : 'l', tall = () => L[0].offsetHeight;
ui.start({ BASE }); ui.enter('menu');

const load = v => { if (v && !v.src) { v.src = `${BASE}dish/${v.dataset.k}-${tag}.mp4`; v.onplaying = () => v.classList.add('on'); } };
function show(i) {
  now = i; links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = links[i]; strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  if (slow) return; load(film[i]); load(film[i + 1]); }
/* what you can see plays, the rest waits. A refused play leaves the photo showing */
let on = '';
function roll(p) {
  const a = Math.floor(p + .1), b = Math.ceil(p - .1), k = document.hidden ? '' : a + ' ' + b; if (k === on) return; on = k;
  film.forEach((v, j) => { if (!v) return; if (k && (j === a || j === b)) { load(v); if (v.ended) v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); });
}
const go = (i, smooth) => scrollTo({ top: i * tall(), behavior: smooth && !calm ? 'smooth' : 'instant' });
links.forEach((a, i) => { a.onclick = e => { e.preventDefault(); history.replaceState(null, '', a.hash); go(i, Math.abs(i - now) < 3); }; });
document.addEventListener('visibilitychange', () => { if (!slow) roll(scrollY / tall()); });
// tabbing into a dish that is still underneath brings it up
L.forEach((l, i) => l.addEventListener('focusin', () => { if (i !== now && l.querySelector(':focus-visible')) go(i); }));
const first = () => { const i = L.findIndex(l => '#' + l.id === location.hash); if (i > 0) go(i); }; first(); addEventListener('load', first, { once: true }); addEventListener('hashchange', first);

addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { m.tx = e.clientX / innerWidth * 2 - 1; m.ty = e.clientY / innerHeight * 2 - 1; } });
addEventListener('deviceorientation', e => { if (e.gamma == null || hover) return; m.tx = clamp(e.gamma / 28, -1, 1); m.ty = clamp((e.beta - 45) / 40, -1, 1); });
(function frame() {
  requestAnimationFrame(frame); const p = scrollY / tall(), i = clamp(Math.round(p), 0, L.length - 1); if (i !== now) show(i); if (!slow) roll(p); ui.tick(0, 'menu', null); if (calm) return;
  m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06;
  for (let j = Math.max(0, Math.floor(p)); j <= Math.min(L.length - 1, Math.ceil(p)); j++) { const d = p - j; shots[j].style.transform = `translate3d(${(-m.x * 10).toFixed(1)}px,${(-m.y * 8 + d * 60).toFixed(1)}px,0) scale(${(1.035 + Math.abs(d) * .07).toFixed(4)})`; L[j].style.setProperty('--under', clamp(d * .8).toFixed(3)); }
})();
