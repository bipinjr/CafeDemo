// Everything on the page except the book: the order, the room by day and night, booking a table.
import { changed, grow } from './book.js';
import { word, clock, isOpen, isNight, status, times, days, sentence, OPEN } from './times.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, rs = n => '₹' + n;

/* the line at the top turns solid, with the small name in it, once the big name has gone by */
new IntersectionObserver(([e]) => document.body.classList.toggle('past', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe($('h1'));

/* order ahead */
const order = new Map(), bar = $('#bar'), tray = $('#tray'), list = $('ul', tray);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function stepper(li, box, name) {
  const q = order.get(li) || 0, b = (t, label, d) => { const x = el('button', '', t); x.type = 'button'; x.setAttribute('aria-label', label); x.onclick = () => put(li, (order.get(li) || 0) + d, box, d); return x; };
  box.replaceChildren(...q ? [b('−', `Remove one ${name}`, -1), el('i', '', q), b('+', `Add another ${name}`, 1)] : [b('Add', `Add ${name}`, 1)]);
}
const rows = $$('#menu li').map(li => {
  const name = $('h3', li).textContent, box = el('span', 'add'); $('h3', li).after(el('span', 'price', rs(li.dataset.p))); li.append(box); stepper(li, box, name); return { li, name, box };
});
function put(li, q, box, d) {
  const was = order.size, here = document.activeElement?.closest('.add') === box; q ? order.set(li, q) : order.delete(li);
  for (const r of rows) if (r.li === li) stepper(li, r.box, r.name);
  fill();
  const spot = tray.open ? $$('.add', list).find(b => b.dataset.n === li.dataset.n) || $('#shut') : box; if (here || tray.open) ($$('button', spot).at(d < 0 ? 0 : -1) || spot).focus({ preventScroll: true });
  if (!was && order.size) { bar.classList.add('drop'); setTimeout(() => bar.classList.remove('drop'), 300); }
  changed();
}
rows.forEach((r, i) => r.li.dataset.n = i);
const ready = () => isOpen(Date.now()) ? 'collect in 15 minutes' : `collect from ${clock(OPEN * 60)}`;
function fill() {
  let n = 0, sum = 0; for (const [li, q] of order) { n += q; sum += q * li.dataset.p; }
  bar.hidden = !n; root.classList.toggle('has', n > 0); $('span', bar).textContent = `${n} ${n === 1 ? 'item' : 'items'}, ${ready()}`; $('b', bar).textContent = rs(sum); $('.sum b').textContent = rs(sum);
  list.replaceChildren(...rows.filter(r => order.has(r.li)).map(r => { const x = el('li'), box = el('span', 'add'); box.dataset.n = r.li.dataset.n; stepper(r.li, box, r.name); x.append(el('span', '', r.name), box, el('span', 'price', rs(order.get(r.li) * r.li.dataset.p))); return x; }));
  if (!n && tray.open && !$('form', tray).hidden) tray.close();
}
bar.onclick = () => {
  $('form', tray).hidden = false; $('.thanks').hidden = true;
  $('#when').replaceChildren(...(isOpen(Date.now()) ? ['In 15 minutes', 'In 30 minutes', 'In an hour'] : [`When we open at ${clock(OPEN * 60)}`]).map(t => new Option(t)));
  tray.showModal();
};
$('#place').onclick = () => {
  const when = $('#when').value; $('form', tray).hidden = true; $('.thanks').hidden = false; $('.thanks h2').textContent = `Ready ${when.toLowerCase()}. Pay ${$('.sum b').textContent} at the counter.`; $('.thanks h2').focus();
  order.clear(); rows.forEach(r => stepper(r.li, r.box, r.name)); fill(); changed();
};
tray.addEventListener('click', e => { if (e.target === tray) tray.close(); });

/* a dish opens into its page */
$$('[data-dish]').forEach(b => b.onclick = () => grow($('img', b), $(`#menu [data-k="${b.dataset.dish}"]`), b));

/* the room starts with the light Bangalore has right now */
const room = $('#room'); const light = night => { room.classList.toggle('isnight', night); $$('[data-light]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.light === 'night') === night)); };
$$('[data-light]').forEach(b => b.onclick = () => light(b.dataset.light === 'night')); light(isNight(Date.now()));

/* booking. x, y: the table on the plan; the rest places its lit picture. All in %, printed by tools/stills.mjs */
const TABLES = [
  { id: 'w2', name: 'Window seat', seats: 2, x: 10.7, y: 44, l: 0, t: 31.5, c: 33 },
  { id: 'd2', name: 'Table by the arches', seats: 2, x: 54.4, y: 63.3, l: 38.1, t: 50.8, c: 50 },
  { id: 'r1', name: 'Reading lounge', seats: 4, x: 82.3, y: 42.4, l: 66, t: 29.9, c: 50 },
  { id: 'c1', name: 'Courtyard table', seats: 4, x: 67.2, y: 77.8, l: 50.9, t: 65.3, c: 50 },
  { id: 'g1', name: 'Family booth', seats: 7, x: 87.1, y: 15.1, l: 67.4, t: 2.6, c: 60 },
  { id: 't1', name: 'The long table', seats: 8, x: 52, y: 42.6, l: 35.7, t: 30.1, c: 50 },
];
const form = $('#form'), plan = $('#plan'), done = $('.done'), f = form.elements, options = (s, a, keep) => { s.replaceChildren(...a.map(([v, t]) => new Option(t, v))); if (a.some(([v]) => String(v) === keep)) s.value = keep; };
for (const t of TABLES) {
  const i = el('img', 'lit'); i.alt = ''; i.loading = 'lazy'; i.src = `img/lit-${t.id}.webp`; i.style.cssText = `left:${t.l}%;top:${t.t}%;--c:${t.c}%`; t.img = i;
  const b = el('button'); b.type = 'button'; b.style.cssText = `left:${t.x}%;top:${t.y}%`; b.setAttribute('aria-label', `${t.name}, seats ${word(t.seats)}`); b.onclick = () => { f.table.value = t.id; choose(); }; t.btn = b; plan.append(i, b);
}
options(f.table, TABLES.map(t => [t.id, `${t.name}, seats ${word(t.seats)}`]));
const table = () => TABLES.find(t => t.id === f.table.value);
function choose() {
  const t = table(); for (const q of TABLES) { q.img.classList.toggle('on', q === t); q.btn.setAttribute('aria-pressed', q === t); }
  options(f.people, Array.from({ length: t.seats }, (_, i) => [i + 1, `${i + 1} ${i ? 'people' : 'person'}`]), f.people.value || '2'); done.textContent = '';
}
function setDays() { options(f.day, days(Date.now()).map(d => [d.i, d.label]), f.day.value); setTimes(); }
function setTimes() { options(f.time, times(+f.day.value, Date.now()).map(m => [m, clock(m)]), f.time.value || '1080'); done.textContent = ''; }
f.table.onchange = choose; f.day.onchange = setTimes; f.time.onchange = f.people.onchange = () => { done.textContent = ''; };
form.onsubmit = e => {
  e.preventDefault(); const had = f.time.value + f.day.value; setDays(); // the page may have been open for hours
  if (had !== f.time.value + f.day.value) { done.textContent = 'That time has just passed. Please check the new one and book again.'; return; }
  const d = days(Date.now()).find(q => q.i === +f.day.value); done.textContent = sentence(table().name, +f.people.value, d.said, +f.time.value); done.append(el('span', '', 'This is a sample, so nothing was really booked.')); done.scrollIntoView({ block: 'nearest' });
};
setDays(); choose();

/* find us */
$('#now').textContent = status(Date.now());
$$('[data-note]').forEach(b => b.onclick = () => { $('.note', b.closest('div')).textContent = b.dataset.note; });
