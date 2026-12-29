// One canvas for the whole site. Pages change underneath it; the camera or the drink carries you between them.
import { WebGLRenderer, NeutralToneMapping, NoToneMapping, WebGLRenderTarget, HalfFloatType, Color, Vector3, MathUtils } from 'three';
import { makeStage, dishes } from './stage.js';
import { makeWorld, V } from './world.js';
import { home, flight, night } from './home.js';
import { isNight } from './times.js';
import * as ui from './ui.js';
const { clamp, lerp, smoothstep: ss } = MathUtils, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, BASE = new URL(root.dataset.base, location.href).href, canvas = $('#gl'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hover = matchMedia('(hover:hover)').matches;
const small = () => innerWidth < 700;

/* where the camera stands on each page: eye, what it looks at, how dark it is */
export const PLACES = {
  inside: { eye: V(6.7, .75, 1.7), aim: V(5.6, 6.2, 1.35) }, coffee: { eye: V(3.6, 5.5, 1.6), aim: V(1.9, 8.2, 1.15) }, garden: { eye: V(9.5, 1.7, 1.65), aim: V(10.7, 6.6, 2.0) },
  nights: { eye: V(4.9, 2.7, 1.4), aim: V(.4, 2.3, 1.35), night: 1 }, book: { eye: V(6.6, 2.6, 1.9), aim: V(4.9, 5.2, .9) }, secret: { eye: V(10.7, 1.35, 1.45), aim: V(11.15, .3, 1.08), night: 1 }, find: { eye: V(7.6, -7.4, 2.3), aim: V(6.4, 2, 1.7) },
};
let R, S, W, page = '', alive = false, lost = 0, dpr = 1, inn = 1, entering = false, hole = 0, light = 0, p = 0, vel = 0, tops = [], dishP, slow = 0, menu3 = null, T0 = performance.now();
const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, look = { yaw: 0, pitch: 0, ty: 0, tp: 0, fov: 0, tf: 0 }, view = { eye: V(6.6, -8.4, 2.5), aim: V(6.4, 2, 1.7), from: null, to: null, t: 1 };
let done = 0, total = 1; const step = () => { done++; load(); };
function load() { const f = Math.min(1, done / total); $('#load b').textContent = Math.round(f * 100); }

/* 3D starts here, and starts again if the phone takes the graphics memory back */
async function boot() {
  R = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.autoClear = false; R.toneMapping = NeutralToneMapping; R.transmissionResolutionScale = .5; dpr = Math.min(devicePixelRatio, small() ? 1.6 : 1.75); alive = true; size();
  total = 20; done = 0; needStage(); await S.ready; const w = needWorld(); await Promise.all([S.food$, w]); await warm(S); step(); await warm(W); step();
}
// every shader is built while the loader still moves: built on first use, they froze a first visit for seven seconds
async function warm(o) {
  const all = [R.compileAsync(o.scene, o.cam)];
  if (!small()) { const t = new WebGLRenderTarget(4, 4, { type: HalfFloatType }), m = R.toneMapping; R.setRenderTarget(t); R.toneMapping = NoToneMapping; all.push(R.compileAsync(o.scene, o.cam)); R.toneMapping = m; R.setRenderTarget(null); t.dispose(); } // laptops also draw into the ice and the floor
  await Promise.all(all);
}
function needStage() {
  if (S) return S; const s = S = { food: {} };
  s.ready = fetch(BASE + '3d/type.json').then(r => r.json()).then(t => { if (S !== s) return; Object.assign(s, makeStage(R, t, { small: small() })); step(); rows(); });
  s.food$ = s.ready.then(() => dishP ||= dishes(BASE + '3d/')).then(D => { if (S !== s) return; for (const n of ['burger', 'croissant', 'cheesecake', 'flatwhite', 'pour']) s.addFood(n, Object.entries(D).filter(([k]) => k.replace(/\d+$/, '') === n)); step(); });
  s.food$.catch(() => {}); return s;
}
function needWorld() { if (W) return W.ready; const w = W = makeWorld(R, BASE + 'room/', { small: small() }); w.size(innerWidth, innerHeight, dpr); w.U.uMix.value = light; return w.ready = w.load(step).then(() => { w.on = true; ui.tables(w.H.tables); }); }
function rows() { if (!S?.layWord) return; const v = S.size(innerWidth, innerHeight); S.layWord(['TALE &', 'TUMBLER'], v.vw * (small() ? .92 : .95), small() ? 2.6 : Math.min(1.25, 1.9 / (innerWidth / innerHeight)), small() ? .14 : .2); }
function size() { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); rows(); W?.size(innerWidth, innerHeight, dpr); measure(); }
function measure() { tops = $$('main > section').map(s => s.offsetTop); }
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); alive = false; lost++; root.classList.add('still'); });
canvas.addEventListener('webglcontextrestored', () => { S = W = menu3 = null; dishP = null; if (lost > 2) return; boot().then(() => { root.classList.remove('still'); enterPage(); }).catch(still); });
function still() { alive = false; root.classList.add('still', 'in'); $('#load').hidden = true; }

/* how far down the page we are, counted in sections */
function where() { const y = scrollY; let i = 0; while (i < tops.length - 1 && tops[i + 1] <= y) i++; const n = tops[i + 1] ?? document.body.scrollHeight; return i + clamp((y - tops[i]) / Math.max(1, n - tops[i]), 0, 1); }

let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const t = calm ? 1.2 : (now - T0) / 1000, k = calm ? 1 : 1 - Math.exp(-dt * 7), w = innerWidth, h = innerHeight;
  if (!document.hidden && dt > .001) { slow = lerp(slow, dt, .04); if (slow > .034 && dpr > .8 && now - T0 > 6000) { dpr = Math.max(.8, dpr * .82); slow = .016; size(); } }
  const p0 = p; p = lerp(p, where(), k); if (Math.abs(p - where()) < 1e-4) p = where(); vel = lerp(vel, clamp((p - p0) / Math.max(dt, .001) * .12, -.5, .5), .12); mouse.x = lerp(mouse.x, mouse.tx, k * .5); mouse.y = lerp(mouse.y, mouse.ty, k * .5);
  if (entering && inn < 1) { inn = calm ? 1 : Math.min(1, inn + dt / 2.6); if (inn >= 1) entering = false; }
  const isHome = page === 'home', onStage = isHome || page === 'menu' || page === 'lost', target = onStage ? 0 : 3.4; let sk = null;
  R.setRenderTarget(null); R.clear();
  if (S?.draw) {
    if (isHome) { sk = home(p, w, h, t, S, inn); hole = Math.max(sk.hole, hole > sk.hole ? hole - dt * 4 : 0); sk.hole = hole; }
    else { hole = calm ? target : clamp(hole + Math.sign(target - hole) * dt * (hole < .8 ? 1.6 : 4), 0, 3.4); if (page === 'menu' && menu3) sk = menu3.pose(t, w, h, dt, p); }
    if (!sk && hole < 3.4) { sk = home(0, w, h, t, S, 1); sk.hole = hole; sk.word = 0; sk.drink = Math.max(0, 1 - hole); }
    if (sk && !root.classList.contains('in')) { const f = Math.min(1, done / total); S.fillNow = lerp(S.fillNow || 0, f, k * .6); Object.assign(sk, { word: 0, beans: 0, straw: 0, slice: 0, solid: 0, fill: S.fillNow * .86, x: 0, y: small() ? .35 : .15, size: small() ? 1.3 : 1.7, turn: t * .7, apart: 0, bgA: DARK[0], bgB: DARK[1], hole: 0 }); }
    else if (sk && inn < 1) { sk.solid = ss(inn, 0, .3); sk.fill = 1; sk.x *= ss(inn, .1, .8); }
  }
  // the room is drawn whenever any of it can be seen
  if (W?.on && hole > .01 && root.classList.contains('in')) {
    if (isHome) { flight(p, W.cam, mouse.x, mouse.y, t); rise(W.cam); view.eye.copy(W.cam.position); W.cam.getWorldDirection(view.aim).multiplyScalar(3).add(view.eye); light = night(p); view.t = 1; } else stand(dt, t);
    W.U.uMix.value = light; W.draw(t);
  }
  if (sk && sk.hole < 3.3) { const z = S.size(w, h), sc = 12.3 / 11; Object.assign(sk, { mx: mouse.x, my: mouse.y, px: hover ? mouse.x * z.vw / 2 : 99, py: mouse.y * z.vh / 2, vel }); R.clearDepth(); S.draw(sk, t); if (page !== 'menu') for (const n in S.food) if (n !== 'burger') S.food[n].visible = false; R.render(S.scene, S.cam); }
  ui.tick(p, page, W?.on && hole > 3 ? W.cam : null);
}
const DARK = [new Color('#17131c'), new Color('#1f1927')], q1 = new Vector3(), q2 = new Vector3();
// on a phone the words sit low, so the middle of the picture moves up to the part you can see
const rise = c => { const w = innerWidth, h = innerHeight; if (small()) c.setViewOffset(w, h, 0, h * (page === 'home' ? .1 : .2), w, h); else c.clearViewOffset(); };
function stand(dt, t) {
  const c = W.cam; if (view.t < 1 && view.to) { view.t = calm ? 1 : Math.min(1, view.t + dt / view.sec); const e = view.t * view.t * (3 - 2 * view.t); view.eye.lerpVectors(view.from.eye, view.to.eye, e); view.eye.y += Math.sin(e * Math.PI) * view.lift; view.aim.lerpVectors(view.from.aim, view.to.aim, e); light = lerp(view.from.light, view.to.light, e); }
  const k = 1 - Math.exp(-dt * 8); look.yaw = lerp(look.yaw, look.ty, k); look.pitch = lerp(look.pitch, look.tp, k); look.fov = lerp(look.fov, look.tf, k);
  c.fov = clamp((small() ? 60 : 40) - look.fov, 16, 80); rise(c); c.position.copy(view.eye); if (!calm) c.position.y += Math.sin(t * .6) * .008; c.lookAt(view.aim); c.rotation.order = 'YXZ'; c.rotation.y += look.yaw - mouse.x * .05; c.rotation.x = clamp(c.rotation.x + look.pitch + mouse.y * .03, -1.4, 1.3); c.rotation.z = 0;
}
export function goTo(eye, aim, sec = 1.8, dark = view.to?.light ?? light) { view.aim = W ? W.cam.getWorldDirection(q1).multiplyScalar(eye.distanceTo(aim)).add(W.cam.position).clone() : view.aim; look.yaw = look.ty = look.pitch = look.tp = look.tf = 0; view.from = { eye: view.eye.clone(), aim: view.aim.clone(), light }; view.to = { eye: eye.clone(), aim: aim.clone(), light: dark }; view.t = 0; view.sec = sec; view.lift = Math.min(.35, view.eye.distanceTo(eye) * .04); }
export const setLight = v => { if (view.to) view.to.light = v; if (view.t >= 1) light = v; };
export const getLight = () => light;

/* going to another page: fetch it, swap the words, let the camera travel */
async function go(url, push = true) {
  const u = new URL(url, location.href); if (u.pathname === new URL(BASE).pathname) { location.href = u; return; } let html; // home is film, not 3D: a page of its own
  root.classList.add('leaving');
  try { const r = await fetch(u); if (!r.ok) throw 0; html = await r.text(); } catch { location.href = u; return; }
  const d = new DOMParser().parseFromString(html, 'text/html'); if (!$('#main', d)) { location.href = u; return; }
  await new Promise(r => setTimeout(r, calm ? 0 : 260)); if (push) history.pushState(null, '', u);
  document.title = d.title; $('#main').replaceWith($('#main', d)); $('#step').replaceWith($('#step', d)); document.body.dataset.page = d.body.dataset.page; scrollTo({ top: 0, behavior: 'instant' }); p = 0; root.classList.remove('leaving'); enterPage(); $('#main').focus({ preventScroll: true });
}
async function enterPage() {
  page = document.body.dataset.page; measure(); ui.enter(page); const pl = PLACES[page];
  if (!alive) return; if (menu3 && page !== 'menu') { menu3.free(); menu3 = null; }
  if (pl) { needWorld(); goTo(pl.eye, pl.aim, 2.4, pl.night ?? (isNight(Date.now()) ? 1 : 0)); }
  if (page === 'menu') { const s = needStage(); await s.food$; const m = await import('./magic.js'); if (page === 'menu' && !menu3) menu3 = m.magic(s, { small, calm, base: BASE }); }
}
addEventListener('popstate', () => go(location.href, false));
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.target || !a.href.startsWith(BASE) || a.hash || !alive) return; e.preventDefault(); ui.shut(); if (a.href !== location.href) go(a.href); });
addEventListener('resize', () => { if (alive) size(); }); new ResizeObserver(measure).observe(document.body);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = 1 - e.clientY / innerHeight * 2; } });
addEventListener('deviceorientation', e => { if (e.gamma == null || hover) return; mouse.tx = clamp(e.gamma / 30, -1, 1); mouse.ty = clamp((45 - e.beta) / 40, -1, 1); });

/* drag to look around the room, pinch or wheel to lean in. The page still scrolls up and down */
const touch = new Map(); let gap = 0;
const free = () => PLACES[page] && hole > 3;
canvas.addEventListener('pointerdown', e => { if (!free()) return; touch.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); });
addEventListener('pointermove', e => { const q = touch.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; if (touch.size === 2) { const [a, b] = touch.values(), g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) look.tf = clamp(look.tf + (g - gap) * .12, -10, 34); gap = g; return; } const s = .0042 * (1 - look.fov / 60); look.ty += dx * s; look.tp = clamp(look.tp + dy * s, -.9, .9); });
const end = e => { const q = touch.get(e.pointerId); touch.delete(e.pointerId); gap = 0; if (q && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 6) ui.ripple(e); }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
canvas.addEventListener('wheel', e => { if (free() && e.ctrlKey) { e.preventDefault(); look.tf = clamp(look.tf - e.deltaY * .08, -10, 34); } }, { passive: false });
addEventListener('keydown', e => { if (!free() || e.target.closest('input,select,button,a,dialog')) return; if (e.key === 'ArrowLeft') look.ty += .25; if (e.key === 'ArrowRight') look.ty -= .25; });

/* begin. Addresses are made whole first, so they still work after the page has changed underneath */
$$('link[href],a[href]').forEach(e => { e.href = e.href; });
ui.start({ go, goTo, setLight, getLight, V, BASE, look, PLACES, stage: () => S, menu: () => menu3 });
page = document.body.dataset.page; measure();
const come = quiet => { inn = 0; entering = true; root.classList.add('in'); try { sessionStorage.seen = 1; } catch {} $('#load').classList.add('off'); setTimeout(() => { $('#load').hidden = true; }, 700); if (!quiet) import('./sound.js').then(m => m.on()); enterPage(); };
let seen = false; try { seen = !!sessionStorage.seen; } catch {}
if (!window.WebGL2RenderingContext) still(); else {
  inn = 0; requestAnimationFrame(frame);
  boot().then(() => { root.classList.add('ready'); if (seen) come(true); else $('#come').focus({ preventScroll: true }); }).catch(e => { console.warn(e); still(); });
  $('#come').onclick = () => come(false); $('#hush').onclick = () => come(true);
}
if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.T = { get S() { return S; }, get W() { return W; }, R: () => R, get p() { return p; }, get inn() { return inn; }, set inn(v) { inn = v; }, view, look, get lost() { return lost; } };
