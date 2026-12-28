'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, WIDE = matchMedia('(min-aspect-ratio:1/1)');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
const IN = 'cubic-bezier(.22,1,.36,1)', ACROSS = 'cubic-bezier(.65,0,.35,1)';

/* Frames run only while the element is on screen, and stop as soon as fn returns false (nothing left to move). wake() starts it again. */
function loop(el, fn) {
  let seen = false, id = 0, last = 0;
  const step = t => { const dt = Math.min(.034, (t - last) / 1000); last = t; id = 0; if (fn(dt, t / 1000) !== false && seen) id = requestAnimationFrame(step); };
  const wake = () => { if (seen && !id) { last = performance.now(); id = requestAnimationFrame(step); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else { cancelAnimationFrame(id); id = 0; } }).observe(el);
  return wake;
}
/* same feel at 60, 90 and 120 Hz */
const near = (from, to, rate, dt) => RM || Math.abs(to - from) < .0004 ? to : lerp(from, to, 1 - Math.exp(-rate * dt));

/* 1. Walk in through the arch: the wall opens over the name, the name itself never fades */
{
  const run = $('.run'), pin = $('.pin'), im = $('img', pin), sign = $('.sign'); let c = -1;
  const wake = loop(run, dt => {
    const r = run.getBoundingClientRect(), want = RM ? 0 : clamp(-r.top / Math.max(1, r.height - innerHeight) / .82); c = c < 0 ? want : near(c, want, 14, dt);
    const w = pin.clientWidth, h = pin.clientHeight, e = soft(c), half = Math.min(w * .31, h * .24), side = lerp(w / 2 - half, 0, e), top = lerp(h * .34, 0, e), k = w / 2 - side, rad = k * (1 - span(c, .55, 1));
    im.style.clipPath = `inset(${top}px ${side}px 0 ${side}px round ${rad}px ${rad}px 0 0)`; im.style.transform = `scale(${lerp(1.14, 1, e)})`;
    sign.style.transform = `translateY(${Math.min(0, top - h * .34)}px)`; return c !== want;
  });
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
}

/* 2. Day to evening: daylight leaves the far wall first, the arches last. Then the lanterns catch one by one. */
{
  const room = $('.room'), pools = $('.pools'), [far, dusk] = $$('.dusk', room), night = $('.night', room), cord = $('.cord i'), b = $('.cord button'); let v = 0, c = 0, L = [], held = null, moved = 0, ready = false;
  const pos = (at, size) => { const d = Math.abs(100 - size) < .5 ? .5 : 100 - size; return (at - size / 2) / d * 100; };
  const build = () => {
    const k = WIDE.matches ? 'wide' : 'tall', a = k === 'wide' ? 16 / 9 : 9 / 16; room.style.setProperty('--dusk', `url(img/${k}-dusk.webp)`); room.style.setProperty('--night', `url(img/${k}-night.webp)`);
    L = LAMPS[k].slice().sort((p, q) => p[0] - q[0]);
    pools.innerHTML = L.map(([x, y, r]) => { const w = clamp(r * 11, k === 'wide' ? 20 : 60, k === 'wide' ? 36 : 116), h = w * a * 1.25; return `<div style="left:${x - w / 2}%;top:${y - h / 2}%;width:${w}%;height:${h}%;background-size:${1e4 / w}% ${1e4 / h}%;background-position:${pos(x, w)}% ${pos(y, h)}%"></div>`; }).join('');
    L = $$('div', pools);
  };
  /* the evening pictures load when the room comes near, not with the page */
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ready = true; build(); wake(); } }, { rootMargin: '600px' }).observe(room);
  WIDE.addEventListener('change', () => { if (ready) { build(); c = -1; wake(); } });
  const travel = () => room.clientHeight * .34;
  const wake = loop(room, dt => {
    c = c < 0 ? v : near(c, v, held ? 26 : 5, dt); const y = `translateY(${(c * travel()).toFixed(1)}px)`; cord.style.transform = b.style.transform = y;
    far.style.opacity = soft(span(c, .02, .30)); dusk.style.opacity = soft(span(c, .16, .46));
    const n = L.length, w = .40 / n; L.forEach((e, i) => e.style.opacity = soft(span(c, .44 + i * w, .44 + i * w + .10)));
    night.style.opacity = soft(span(c, .82, 1)); return c !== v || !!held;
  });
  const set = x => { v = clamp(x); const p = Math.round(v * 100); b.setAttribute('aria-valuenow', p); b.setAttribute('aria-valuetext', p < 20 ? 'Day' : p < 45 ? 'Dusk' : p < 90 ? 'Lanterns coming on' : 'Night'); wake(); };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held = { y: e.clientY, v }; moved = 0; };
  b.onpointermove = e => { if (!held) return; const d = e.clientY - held.y; moved = Math.max(moved, Math.abs(d)); set(held.v + d / travel()); };
  b.onpointerup = b.onpointercancel = e => { if (!held) return; held = null; if (e.type === 'pointerup' && moved < 6) set(v > .5 ? 0 : 1); };
  b.onkeydown = e => { const k = { ArrowDown: .1, ArrowRight: .1, ArrowUp: -.1, ArrowLeft: -.1, PageDown: .3, PageUp: -.3, Home: -1, End: 1 }[e.key]; if (k) { e.preventDefault(); set(v + k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(v > .5 ? 0 : 1); } };
}

/* 3. Dishes: native swipe, the plate leans with finger speed and settles level */
{
  const D = [['Banana leaf French toast', 240], ['Tumbler filter coffee', 70], ['Coconut tres leches', 220], ['Berry coffee cake', 260]];
  const box = $('.plates'), nm = $('.name>div'), [dish, price] = $$('p', nm), [pv, nx] = $$('.step button'); let i = -1, at = 0, lean = 0, tm = 0, grab = null;
  box.innerHTML = D.map((d, n) => `<div><img src="img/dish-${n + 1}.webp" alt="${d[0]}" loading="lazy" draggable="false" width="640" height="640"></div>`).join(''); const P = $$('img', box);
  const label = n => { if (n === i) return; const first = i < 0; i = n; pv.disabled = n === 0; nx.disabled = n === D.length - 1; pv.style.opacity = n ? 1 : .45; nx.style.opacity = n < D.length - 1 ? 1 : .45; const put = () => { [dish.textContent] = D[n]; price.textContent = '₹' + D[n][1]; nm.classList.remove('off'); }; if (first) return put(); nm.classList.add('off'); clearTimeout(tm); tm = setTimeout(put, 120); };
  const wake = loop(box, dt => {
    const w = box.clientWidth, x = box.scrollLeft, sp = (x - at) / Math.max(dt, .008) / w; at = x; const want = clamp(sp * 2.6, -7, 7); lean = near(lean, want, 9, dt); label(clamp(Math.round(x / w), 0, D.length - 1));
    P.forEach((p, n) => { const d = clamp(n - x / w, -1, 1); p.style.transform = RM ? '' : `rotate(${(-lean).toFixed(2)}deg) scale(${(1 - Math.abs(d) * .12).toFixed(3)})`; });
    return Math.abs(lean) > .01 || Math.abs(sp) > .001;
  });
  box.addEventListener('scroll', wake, { passive: true }); label(0);
  const go = n => box.scrollTo({ left: clamp(n, 0, D.length - 1) * box.clientWidth, behavior: RM ? 'auto' : 'smooth' }); pv.onclick = () => go(i - 1); nx.onclick = () => go(i + 1);
  box.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(i + k); } };
  box.onpointerdown = e => { if (e.pointerType !== 'mouse') return; grab = { x: e.clientX, s: box.scrollLeft, i }; box.setPointerCapture(e.pointerId); box.classList.add('drag'); };
  box.onpointermove = e => { if (grab) box.scrollLeft = grab.s - (e.clientX - grab.x); };
  box.onpointerup = box.onpointercancel = e => { if (!grab) return; const d = grab.x - e.clientX, n = grab.i; grab = null; go(Math.abs(d) > 60 ? n + Math.sign(d) : n); setTimeout(() => box.classList.remove('drag'), 450); };
  addEventListener('resize', () => { box.scrollLeft = i * box.clientWidth; });
}

/* 4. Candle: hold and the wick takes, let go early and it dies */
{
  const st = $('.table'), lit = $('.lit'), cv = $('canvas', st), g = cv.getContext('2d'), b = $('.wax'), said = $('.said'), [big] = $$('p', said), fl = new Image(); let p = 0, on = false, done = false, a = 0, room = 0, out = 0; fl.src = 'img/flame.webp';
  /* from make_img.py: where the wick is, and how many % of the picture width one unit of the scene takes */
  const spot = () => WIDE.matches ? { y: 31.34, u: 15.04 } : { y: 29.76, u: 36.68 };
  const size = () => { const s = spot(), W = $('.frame', st).clientWidth, u = W * s.u / 100, d = Math.min(devicePixelRatio || 1, 2), w = u * .5, h = u * .66; st.style.setProperty('--u', s.u); cv.width = w * d; cv.height = h * d; cv.style.cssText = `width:${w}px;height:${h}px;left:calc(50% - ${w / 2}px);top:calc(${s.y}% - ${h - u * .07}px)`; };
  new ResizeObserver(() => { size(); wake(); }).observe(st);
  const say = t => { said.classList.add('off'); setTimeout(() => { big.textContent = t; said.classList.remove('off'); }, 200); };
  const wake = loop(st, (dt, t) => {
    if (on && !done) { p = clamp(p + dt / .95); if (p >= 1) { done = true; on = false; try { navigator.vibrate?.(18); } catch {} say('Table 2 is yours'); b.setAttribute('aria-label', 'Table 2 is booked. Press to blow the candle out.'); } } else if (!done) p = clamp(p - dt / .45);
    /* small, unsteady while it takes; tall and calm once it has */
    const want = done ? 1 : p > .12 ? .16 + p * .34 : 0; a = near(a, want, done ? 7 : 16, dt);
    const n = Math.sin(t * 2.1) * .5 + Math.sin(t * 5.3 + 1) * .3 + Math.sin(t * 11.7) * .2, shake = RM ? 0 : n * (done ? .035 : .16); room = near(room, done ? 1 : a * .45, 6, dt); lit.style.opacity = clamp(room * (1 + (RM ? 0 : n * .025)) - .02 * room);
    const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    if (a > .02 && fl.complete && fl.naturalWidth) { const h = H * .84 * a * (1 + shake), w = W * .5 * Math.pow(a, .6), N = 48; for (let i = 0; i < N; i++) { const f = 1 - i / N, sway = RM ? 0 : (Math.sin(t * 3.1 - f * 2.6) * .05 + Math.sin(t * 7.9 - f * 5) * .022) * f * f * W; g.drawImage(fl, 0, fl.height * i / N, fl.width, fl.height / N, W / 2 - w / 2 + sway, H - h + h * i / N, w, h / N + .6); } }
    return !(a < .003 && room < .003 && !on && !done) && !(RM && done && a === 1 && room === 1);
  });
  const down = () => { if (done) { done = false; p = 0; say('Hold to book table 2'); b.setAttribute('aria-label', 'Hold to book table 2, Friday, 7 pm, for two'); } else on = true; wake(); }, up = () => { on = false; };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); down(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = up; b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } }; b.onkeyup = up;
  /* a screen reader's double tap sends a click with no pointer: take it as the hold */
  b.onclick = e => { if (e.detail === 0 && e.pointerType === '') { if (done) down(); else { on = true; wake(); setTimeout(up, 1200); } } };
}

/* 5. A name becomes the title of its page while its picture opens through the arch */
{
  const st = $('.site'), B = $$('#rooms li button'), view = $('.view'), im = $('img', view), cap = $('.cap'), say = $('p', cap), back = $('button', cap); let cur = null, A = [], open = false;
  const T = RM ? 200 : 750;
  const small = () => { const w = im.clientWidth, h = im.clientHeight, k = Math.min(w * .17, 90); return `inset(${h}px ${w / 2 - k}px 0px ${w / 2 - k}px round ${k}px ${k}px 0px 0px)`; }, mid = () => { const w = im.clientWidth, h = im.clientHeight, k = w * .36; return `inset(${h * .14}px ${w / 2 - k}px 0px ${w / 2 - k}px round ${k}px ${k}px 0px 0px)`; }, full = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); B.forEach(b => { new Image().src = `img/${b.dataset.img}.webp`; }); } }, { rootMargin: '400px' }).observe(st);
  const show = async b => {
    if (open) return; open = true; cur = b; im.src = `img/${b.dataset.img}.webp`; im.alt = b.textContent; say.textContent = b.dataset.say; view.hidden = false; view.inert = false; im.style.opacity = 0; try { await im.decode(); } catch {} im.style.opacity = '';
    const up = B[0].getBoundingClientRect().top - b.getBoundingClientRect().top; B.forEach(x => x.tabIndex = -1); const o = (d, e, w = 0) => ({ duration: d, delay: RM ? 0 : w, easing: e, fill: 'both' });
    A = [...B.filter(x => x !== b).map(x => x.animate({ opacity: [1, 0] }, o(200, 'linear'))), b.animate({ transform: ['none', `translateY(${up}px)`] }, o(RM ? 1 : 600, ACROSS, 80)), im.animate(RM ? { opacity: [0, 1] } : [{ clipPath: small(), easing: 'linear' }, { clipPath: mid(), offset: .55, easing: 'linear' }, { clipPath: full }], o(T + 100, RM ? 'linear' : ACROSS, 120)), im.animate({ transform: RM ? ['none', 'none'] : ['scale(1.12)', 'none'] }, o(T + 100, ACROSS, 120)), cap.animate({ opacity: [0, 1] }, o(250, 'linear', 620))];
    B.forEach(x => x.style.pointerEvents = 'none'); back.focus({ preventScroll: true });
  };
  const hide = () => { if (!open) return; view.inert = true; A.forEach(a => { a.updatePlaybackRate(-1.35); a.play(); }); Promise.all(A.map(a => a.finished)).then(() => { A.forEach(a => a.cancel()); view.hidden = true; open = false; B.forEach(x => { x.tabIndex = 0; x.style.pointerEvents = ''; }); cur.focus({ preventScroll: true }); }).catch(() => {}); };
  B.forEach(b => b.onclick = () => show(b)); back.onclick = hide; st.onkeydown = e => { if (e.key === 'Escape') hide(); };
}

/* 6. Small touches */
{
  const roll = (el, n) => { const s = String(n); el.setAttribute('aria-label', s); while (el.children.length < s.length) { const c = document.createElement('s'); c.setAttribute('aria-hidden', 'true'); c.innerHTML = [...'0123456789'].map(d => `<u>${d}</u>`).join(''); el.prepend(c); } while (el.children.length > s.length) el.firstChild.remove(); [...el.children].forEach((c, i) => c.style.transform = `translateY(${-s[i] * 10}%)`); };
  $$('.roll').forEach(r => { const n = r.textContent; r.textContent = ''; r.setAttribute('role', 'img'); roll(r, n); });
  const nav = $('.demo nav'), bar = $('i', nav), links = $$('a', nav), put = () => { const a = $('[aria-current]', nav); bar.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`; };
  links.forEach(a => a.onclick = e => { e.preventDefault(); links.forEach(x => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); put(); const t = $(a.hash), r = t.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }); }); document.fonts.ready.then(put); addEventListener('resize', put);
  let n = 1, bag = 0; const [less, more] = $$('.qty button'), q = $('.qty .roll'), add = $('.add'), sum = $('.roll', add), cnt = $('.bag .roll'), upd = d => { n = clamp(n + d, 1, 9); roll(q, n); roll(sum, n * 70); less.disabled = n < 2; more.disabled = n > 8; }; less.onclick = () => upd(-1); more.onclick = () => upd(1); upd(0);
  add.onclick = () => { if (add.classList.contains('done')) return; bag += n; roll(cnt, bag); add.classList.add('done'); setTimeout(() => add.classList.remove('done'), 1400); };
  const mark = $('.pick i'); $$('.pick input').forEach((r, i) => r.onchange = () => mark.style.transform = `translateX(${i * 100}%)`);
  const f = $('#book'), fld = $('.field'), inp = $('#fn'), miss = $('#fe'), send = $('.send'), after = $('.after'), good = () => inp.value.trim().length > 1;
  inp.oninput = () => { fld.classList.toggle('ok', good()); if (good()) { fld.classList.remove('bad'); inp.removeAttribute('aria-invalid'); } };
  f.onsubmit = e => { e.preventDefault(); if (send.classList.contains('busy') || send.classList.contains('done')) return; if (!good()) { miss.textContent = 'Tell us the name for the table.'; fld.classList.add('bad'); inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; } send.classList.add('busy'); setTimeout(() => { send.classList.remove('busy'); send.classList.add('done'); after.textContent = `A table for ${$('.pick :checked').value}. This is a sample, nothing was sent.`; setTimeout(() => { send.classList.remove('done'); after.textContent = ''; }, 3200); }, 750); };
}

/* Keep list. Any checkbox with data-keep joins in, so the signature section only needs to add one. */
{
  const box = () => $$('input[data-keep]'), out = $('#picked'), btn = $('#copy'); let had = []; try { had = JSON.parse(localStorage.getItem('tt-keep-2') || '[]'); } catch {}
  const text = () => box().filter(b => b.checked).map(b => b.dataset.keep), sum = () => { const t = text(); out.textContent = t.length ? 'Keep: ' + t.join(', ') + '.' : 'Nothing ticked yet.'; btn.disabled = !t.length; try { localStorage.setItem('tt-keep-2', JSON.stringify(t)); } catch {} };
  box().forEach(b => b.checked = had.includes(b.dataset.keep)); addEventListener('change', e => { if (e.target.matches?.('[data-keep]')) sum(); }); sum();
  btn.onclick = async () => { try { await navigator.clipboard.writeText(out.textContent); btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1600); } catch { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } };
}
