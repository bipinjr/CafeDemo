// Buttons, the order, booking, the cursor, names standing in the room.
import { Vector3 } from 'three';
import { MENU, SECRET, dish } from './menu.js';
import { word, clock, isOpen, isNight, status, times, days, sentence, OPEN } from './times.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], rs = n => '₹' + n, root = document.documentElement;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let beat = -1, X, TABLES = [], spots = [], page = '', seat = null; const v = new Vector3();
const keep = { get: (k, d) => { try { return JSON.parse(localStorage['tt.' + k]) ?? d; } catch { return d; } }, set: (k, x) => { try { localStorage['tt.' + k] = JSON.stringify(x); } catch {} } };

/* the order, kept on this phone only */
let order = keep.get('order', {}); for (const k in order) if (!dish(k) || !(order[k] > 0)) delete order[k];
const sum = () => Object.entries(order).reduce((a, [k, n]) => a + dish(k).p * n, 0), count = () => Object.values(order).reduce((a, n) => a + n, 0);
let shown = 0, roll = 0;
export function put(k, d, from) {
  const n = Math.max(0, (order[k] || 0) + d); if (n) order[k] = n; else delete order[k]; keep.set('order', order); fill();
  if (d > 0) { const s = $('#stamp'); s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); navigator.vibrate?.(12); if (from) fly(from); }
}
function fly(from) { const a = from.getBoundingClientRect(), b = $('#bar').getBoundingClientRect(), o = el('i', 'fly'); document.body.append(o); const x = b.left + 34, y = b.top + 28; o.animate([{ transform: `translate(${a.left + a.width / 2}px,${a.top}px) scale(.5)` }, { transform: `translate(${(a.left + x) / 2}px,${Math.min(a.top, y) - 90}px) scale(1.2)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.6)` }], { duration: 560, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => o.remove(); }
function fill() {
  const n = count(), bar = $('#bar'); bar.hidden = !n; root.classList.toggle('has', n > 0); $('span', bar).textContent = `${n} ${n === 1 ? 'item' : 'items'} in your order`;
  const to = sum(), a = shown, t0 = performance.now(); shown = to; cancelAnimationFrame(roll); const run = t => { const f = Math.min(1, (t - t0) / 380), x = rs(Math.round(a + (to - a) * f * (2 - f))); $('b', bar).textContent = x; $('#sum').textContent = x; if (f < 1) roll = requestAnimationFrame(run); }; run(t0 + (document.hidden ? 999 : 0));
  $('#tray ul').replaceChildren(...Object.keys(order).map(k => { const d = dish(k), li = el('li'), b = (t, l, q) => { const x = el('button', 'key', t); x.type = 'button'; x.setAttribute('aria-label', l); x.dataset.id = k + q; x.onclick = () => { put(k, q); ($(`[data-id="${k + q}"]`) || $('#tray .shut')).focus(); }; return x; }; li.append(el('span', '', d.name), b('−', `Remove one ${d.name}`, -1), el('i', '', order[k]), b('+', `Add another ${d.name}`, 1), el('b', '', rs(d.p * order[k]))); return li; }));
  $('#tray .none').hidden = !!n; $('#place').hidden = !n; $$('[data-count]').forEach(e => { const q = order[e.dataset.count] || 0; e.textContent = q ? `Add another, ${q} in order` : 'Add to order'; });
}
function tray() { $('#tray .ask').hidden = false; $('#tray .thanks').hidden = true; $('#when').replaceChildren(...(isOpen(Date.now()) ? ['In 15 minutes', 'In 30 minutes', 'In an hour'] : [`When we open at ${clock(OPEN * 60)}`]).map(t => new Option(t))); $('#tray').showModal(); }
/* hold the key down to order; keyboard and screen readers just press it */
function hold(b, fn) { let t; const go = () => { b.classList.remove('held'); t = 0; fn(); }; b.addEventListener('pointerdown', () => { b.classList.add('held'); t = setTimeout(go, 800); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { clearTimeout(t); t = 0; b.classList.remove('held'); }); b.addEventListener('click', e => { if (e.detail === 0) fn(); }); }

export function shut() { for (const d of $$('dialog[open]')) d.close(); }
export function start(x) {
  X = x; fill(); $('#bar').onclick = tray; $('#open').onclick = () => $('#nav').showModal();
  hold($('#place'), () => { const w = $('#when').value.toLowerCase(), t = rs(sum()); $('#tray .ask').hidden = true; $('#tray .thanks').hidden = false; const h = $('#tray .thanks h2'); h.textContent = `Ready ${w}. Pay ${t} at the counter.`; h.focus(); order = {}; keep.set('order', order); fill(); });
  for (const d of $$('dialog')) { let out; d.addEventListener('pointerdown', e => { out = e.target === d; }); d.addEventListener('click', e => { if ((out && e.target === d) || e.target.closest('.shut')) d.close(); }); }
  document.addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (a) put(a.dataset.add, 1, a); const n = e.target.closest('[data-note]'); if (n) $('#note').textContent = n.dataset.note; const s = e.target.closest('[data-sound]'); if (s) import('./sound.js').then(m => { const on = m.toggle(); $$('[data-sound]').forEach(b => { b.textContent = on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', on); }); }); });
  if (matchMedia('(hover:hover)').matches) cursor(); else addEventListener('pointerdown', ripple, { passive: true });
}

export function ripple(e) { const r = el('i', 'ripple'); r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.append(r); setTimeout(() => r.remove(), 520); }

/* a drop of coffee that follows the mouse and says what a click will do */
let cx = 0, cy = 0, mx = -99, my = -99, cur;
function cursor() {
  cur = $('#drop'); addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (mx < 0) { cx = e.clientX; cy = e.clientY; } mx = e.clientX; my = e.clientY; root.classList.add('mouse');
    const t = e.target.closest?.('[data-cur]'), b = e.target.closest?.('a,button,select,input,label'); cur.dataset.on = t ? t.dataset.cur : ''; cur.classList.toggle('big', !!t); cur.classList.toggle('over', !!b && !t); });
  document.addEventListener('pointerleave', () => root.classList.remove('mouse'));
}

/* names and rings that stand in the 3D room */
export function tables(t) { TABLES = t; if (page) enter(page); }
const SPOTS = {
  inside: [['Bar', 3, 7.2, 1.55, 'coffee/', 1], ['Garden', 10.6, 6.5, 1.9, 'garden/', 1], ['Record lounge', 1.2, 2.35, 1.5, 'nights/', 1], ['Long table', 5.25, 4.82, 1.2, 'book/', 1], ['A cup nobody ordered', 11.15, .36, 1.12, 'secret/', 0]],
  coffee: [['latte', 1.62, 7.16, 1.14], ['pour', 2.24, 7.16, 1.16], ['matcha', 2.86, 7.16, 1.12], ['tonic', 3.48, 7.16, 1.15], ['croissant', 4.1, 7.16, 1.09], ['cheesecake', 4.72, 7.16, 1.09]],
};
function ring(x, y, z, label, plain) { const b = el('button', 'spot' + (plain ? ' named' : '')); b.type = 'button'; if (plain) b.textContent = label; else b.setAttribute('aria-label', label); b.dataset.at = [x, y, z]; b.pos = X.V(x, y, z); $('#spots').append(b); spots.push(b); return b; }
export function enter(pg) {
  page = pg; seat = null; beat = -1; spots.forEach(b => b.remove()); spots = []; if (!X) return; fill(); $('#note').textContent = ''; $$('#nav a').forEach(a => { a.href === location.href ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); $('#where').textContent = document.body.dataset.name || '';
  if (pg === 'inside') for (const [n, x, y, z, to, plain] of SPOTS.inside) { const b = ring(x, y, z, n, plain); b.onclick = () => X.go(X.BASE + to); }
  if (pg === 'coffee') for (const [k, x, y, z] of SPOTS.coffee) { const d = dish(k), b = ring(x, y, z, `${d.name}, ${rs(d.p)}`); b.onclick = () => { X.goTo(X.V(x + .1, y - .75, z + .22), X.V(x, y, z - .06), 1.2); show(d); }; }
  if (pg === 'book') book(); const sl = $('#light'); if (sl) { const n = pg === 'nights' || isNight(Date.now()); sl.value = n ? 100 : 0; sl.oninput = () => X.setLight(sl.value / 100); }
  const now = $('#now'); if (now) now.textContent = status(Date.now()); const pick = $('#pick'); if (pick && pg === 'coffee') show(dish('latte'), true);
  $$('.beat').forEach(s => s.classList.toggle('on', pg !== 'home'));
}
function show(d) { const p = $('#pick'); if (!p) return; p.replaceChildren(el('h2', '', d.name), el('p', '', d.say)); const b = el('button', 'key', 'Add to order'); b.type = 'button'; b.dataset.add = b.dataset.count = d.k; p.append(el('b', 'cost', rs(d.p)), b); fill(); }

/* booking: tap a table and sit down at it */
const SIT = { t1: [5.6, 3.75, 5.2, 7], w1: [5.35, 2.75, 5.95, -.4], w2: [7.75, 2.75, 7.35, -.4], w3: [8.1, 3.8, 7.9, 0], b1: [11.75, 1.75, 10.9, -.6], l1: [2.9, 2.35, 0, 2.3], g1: [9.6, 3.8, 11, 7], g2: [11.9, 4.1, 10.6, 7.2], g3: [9.5, 8.1, 11.2, 6.2] };
function book() {
  const form = $('#form'); if (!form || !TABLES.length) return; const f = form.elements, done = $('.done', form), options = (s, a, k) => { s.replaceChildren(...a.map(([v, t]) => new Option(t, v))); if (a.some(([v]) => String(v) === k)) s.value = k; };
  options(f.table, TABLES.map(t => [t.id, `${t.name}, seats ${word(t.seats) || t.seats}`]));
  const sit = id => { const t = TABLES.find(q => q.id === id), s = SIT[id], n = t.seats; seat = id; X.goTo(X.V(s[0], s[1], 1.18), X.V(s[2], s[3], id === 'l1' ? 1.3 : .92), 2); options(f.people, Array.from({ length: n }, (_, i) => [i + 1, `${i + 1} ${i ? 'people' : 'person'}`]), f.people.value || '2'); done.textContent = ''; for (const b of spots) b.setAttribute('aria-pressed', b.id === 's-' + id); };
  for (const t of TABLES) { const b = ring(t.p[0], t.p[1], t.p[2] + .35, `${t.name}, seats ${word(t.seats) || t.seats}`); b.id = 's-' + t.id; b.dataset.cur = 'Sit'; b.onclick = () => { f.table.value = t.id; sit(t.id); }; }
  const st = () => { options(f.time, times(+f.day.value, Date.now()).map(m => [m, clock(m)]), f.time.value || '1080'); done.textContent = ''; }, sd = () => { options(f.day, days(Date.now()).map(d => [d.i, d.label]), f.day.value); st(); };
  options(f.people, [[1, '1 person'], [2, '2 people']], '2'); f.table.onchange = () => sit(f.table.value); f.day.onchange = st; f.time.onchange = f.people.onchange = () => { done.textContent = ''; }; $('#stand').onclick = () => { const p = X.PLACES.book; X.goTo(p.eye, p.aim); };
  form.onsubmit = e => { e.preventDefault(); const had = f.time.value + f.day.value; sd(); if (had !== f.time.value + f.day.value) { done.textContent = 'That time has just passed. Please check the new one and book again.'; return; } const d = days(Date.now()).find(q => q.i === +f.day.value); done.textContent = sentence(TABLES.find(t => t.id === f.table.value).name, +f.people.value, d.said, +f.time.value); done.append(el('span', '', 'This is a sample, so nothing was really booked.')); }; sd();
}

/* every frame: which words show, where the rings sit, how the drop stretches */
export function tick(p, pg, cam) {
  if (pg === 'home') { const b = Math.floor(p + .42); if (b !== beat) { beat = b; $$('.beat').forEach((s, i) => s.classList.toggle('on', i === b)); } } else beat = -1;
  const w = innerWidth, h = innerHeight; for (const b of spots) { let on = false; if (cam) { v.copy(b.pos).project(cam); on = v.z < 1 && Math.abs(v.x) < .96 && Math.abs(v.y) < .88; if (on) b.style.transform = `translate(${((v.x + 1) * w / 2).toFixed(1)}px,${((1 - v.y) * h / 2).toFixed(1)}px) translate(-50%,-50%)`; } if (b.hidden === on) b.hidden = !on; }
  if (cur && mx > -99) { const dx = mx - cx, dy = my - cy, s = Math.min(.55, Math.hypot(dx, dy) / 140); cx += dx * .24; cy += dy * .24; cur.style.transform = `translate(${cx}px,${cy}px) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + s},${1 - s * .6})`; }
}
