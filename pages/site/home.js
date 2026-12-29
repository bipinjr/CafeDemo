// The home page: what the drink, the letters, the food and the camera do at each point of the scroll.
import { Color, CatmullRomCurve3, Vector3, MathUtils } from 'three';
import { V } from './world.js';
import { dish } from './menu.js';
const { clamp, lerp, smoothstep: ss } = MathUtils, ease = x => x * x * (3 - 2 * x);
/* where each part begins, counted in sections of the page: see tools/pages.mjs */
export const AT = { open: 0, latte: 1, apart: 2, matcha: 3, tonic: 4, burger: 5, door: 6, bar: 7, garden: 8, night: 9, last: 10 };
const C = {}; for (const k of ['latte', 'matcha', 'tonic', 'burger']) C[k] = [new Color(dish(k).a), new Color(dish(k).b)];
const INK = [new Color('#17131c'), new Color('#1f1927')];
// one flight, no cuts: over the street, through the glass, past the bar, round the tree, into the neon
const EYE = new CatmullRomCurve3([V(6.6, -8.4, 2.5), V(6.4, -3.6, 1.75), V(6.2, 1.2, 1.6), V(5.2, 4.3, 1.62), V(5.6, 5.4, 1.55), V(8.2, 4.2, 1.75), V(8.4, 3.2, 1.9), V(6.6, 3.6, 1.7), V(4.9, 3.0, 1.45), V(4.7, 2.4, 1.4), V(5.9, 1.3, 1.6), V(6.4, -2.6, 1.8), V(6.7, -7.6, 2.5)], false, 'centripetal');
const AIM = new CatmullRomCurve3([V(6.4, 2, 1.7), V(6.2, 3, 1.6), V(4.6, 7, 1.35), V(2.9, 7.4, 1.25), V(4.6, 7.6, 1.2), V(11, 6.4, 1.9), V(11, 6.6, 2.1), V(4, 5, 1.6), V(.6, 2.2, 1.35), V(.4, 2.3, 1.4), V(4.6, 5, 1.5), V(5.8, 5, 1.7), V(6.4, 2, 2.0)], false, 'centripetal');
const e3 = new Vector3(), a3 = new Vector3();
export function home(p, w, h, t, S, inn) {
  const small = w < 700, side = small ? 0 : 1, seg = (a, b) => ss(p, a, b), z = S.size(w, h);
  const wide = Math.min(z.near * w / h / 2, 5.6), sx = side * wide * .46, up = small ? .75 : 0;
  // which drink, and how far apart it is. It comes apart to change into the next
  const m1 = seg(2.75, 3.0), m2 = seg(3.72, 3.95), from = p < 3.35 ? 'latte' : 'matcha', to = p < 3.35 ? 'matcha' : 'tonic', mix = p < 3.35 ? m1 : m2;
  const apart = Math.max(ss(p, 1.55, 2.1) * (1 - ss(p, 2.75, 3.1)), ss(p, 3.5, 3.76) * (1 - ss(p, 3.8, 4.1))), gone = seg(4.55, 4.95);
  // it walks from side to side so the words always have room
  const x = lerp(lerp(lerp(small ? 0 : wide * .43, sx, seg(.35, 1)), 0, seg(1.5, 2)), 0, 0), x2 = lerp(x, -sx, seg(2.8, 3.2)), x3 = lerp(x2, sx, seg(3.65, 4.05));
  const word = 1 - seg(.12, .85), spinIn = (1 - inn) * -5;
  const cs = [[0, C.latte], [2.7, C.latte], [3.0, C.matcha], [3.7, C.matcha], [3.98, C.tonic], [4.6, C.tonic], [4.95, C.burger], [9, C.burger]]; let i = 0; while (i < cs.length - 2 && p > cs[i + 1][0]) i++; const f = clamp((p - cs[i][0]) / (cs[i + 1][0] - cs[i][0]), 0, 1), bgA = cs[i][1][0].clone().lerp(cs[i + 1][1][0], f), bgB = cs[i][1][1].clone().lerp(cs[i + 1][1][1], f);
  if (inn < 1) { const q = ss(inn, .0, .45); bgA.lerpColors(INK[0], C.latte[0], q); bgB.lerpColors(INK[1], C.latte[1], q); }
  const y0 = small ? -.78 : .16, y = lerp(lerp(y0, up, seg(.35, 1)), small ? .55 : 0, seg(1.5, 2)), burger = seg(4.7, 5.05), away = seg(5.62, 6);
  const k = { from, to, mix, apart, turn: .5 + p * 2.3 + spinIn + t * .10, drink: 1, x: x3, y: y + gone * 5.5, z: 0, size: lerp(small ? 1.12 : 1.68, small ? 1.2 : 2.0, seg(.35, 1)) * lerp(1, small ? .72 : .92, apart), tiltX: .13, tiltZ: -.12 + Math.sin(p * 2.2) * .10, straw: from === 'matcha' ? 1 - m2 : 1, slice: from === 'matcha' ? m2 : 0,
    beans: inn * lerp(1, .55, seg(.3, 1)) * lerp(1, 1.5, apart) * (1 - seg(2.9, 3.2)) + seg(3.8, 4.1) * .7 * (1 - gone), spread: small ? .62 : 1.15, rise: p * .8, word: word * ss(inn, .25, 1), wordY: small ? 1.15 : .32, ink: '#ffffff', flow: p * .35, hole: ease(seg(5.7, 6.35)) * 3.4, bgA, bgB, fill: 1, solid: 1 };
  if (k.drink && gone >= 1) k.drink = 0;
  const g = S.food.burger; if (g) { g.visible = burger > .01 && away < 1; const fan = ss(p, 5.05, 5.4) * (1 - ss(p, 5.5, 5.75)), sc = small ? 1.18 : 1.75; g.scale.setScalar(sc); g.position.set(-sx * .9, (small ? .1 : -.75) + (1 - burger) * -6 - away * 7, .2); g.rotation.set(.22, p * 2.6 + t * .08, 0);
    g.children.forEach((c, j) => { const o = j - 4.5; c.position.set(Math.sin(j * 2.3) * .10 * fan, o * (small ? .15 : .125) * fan + (small ? .15 : .35) * fan, Math.cos(j * 1.9) * .10 * fan); c.rotation.set(Math.sin(j * 3.1) * .14 * fan, j * .35 * fan, Math.cos(j * 2.7) * .14 * fan); }); }
  return k;
}
export const night = p => ss(p, 8.35, 8.85);
export function flight(p, cam, mx, my, t) {
  const q = (p < 9.3 ? clamp((p - 5.7) / 3.6, 0, 1) * 9 : 9 + ease(clamp((p - 9.3) / .74, 0, 1)) * 3) / 12, small = cam.aspect < .8; EYE.getPoint(q, e3); AIM.getPoint(q, a3); cam.fov = small ? 60 : 40; cam.updateProjectionMatrix();
  cam.position.copy(e3); cam.position.y += Math.sin(t * .5) * .012 + my * .05; cam.lookAt(a3); cam.rotateY(-mx * .06); 
}
