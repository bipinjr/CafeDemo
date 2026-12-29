// The menu: a dark box, light leaking from it. It opens, gold dust climbs out and gathers into the dish. Turn it with a finger.
import { Group, Mesh, Points, BoxGeometry, CylinderGeometry, PlaneGeometry, BufferGeometry, BufferAttribute, MeshPhysicalMaterial, ShaderMaterial, MeshBasicMaterial, AdditiveBlending, DoubleSide, Box3, Color, Vector3, MathUtils } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { DRINKS } from './stage.js';
import { MENU, dish } from './menu.js';
const { clamp, lerp, smoothstep: ss } = MathUtils, $ = s => document.querySelector(s), INK = new Color('#120f16');
export function magic(S, { small, calm }) {
  const g = new Group(); S.scene.add(g); const N = small() ? 5000 : 11000, own = [];
  const coal = new MeshPhysicalMaterial({ color: '#131116', envMap: S.env, envMapIntensity: .5, roughness: .32, clearcoat: 1, clearcoatRoughness: .12 }), gold = new MeshBasicMaterial({ color: new Color('#ffc45e').multiplyScalar(1.35) });
  const box = new Group(); g.add(box); const add = (geo, m, x, y, z, to = box) => { const o = new Mesh(geo, m); o.position.set(x, y, z); to.add(o); own.push(geo); return o; };
  add(new RoundedBoxGeometry(2.7, .34, 1.9, 4, .05), coal, 0, -.2, 0); add(new BoxGeometry(2.5, .02, 1.7), gold, 0, -.022, 0);
  const lids = [-1, 1].map(s => { const h = new Group(); h.position.set(s * 1.35, .02, 0); box.add(h); add(new RoundedBoxGeometry(1.34, .07, 1.9, 4, .03), coal, -s * .67, .035, 0, h); return h; });
  const beam = new Mesh(new CylinderGeometry(1.75, 1.05, 3.4, 48, 1, true), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { c: { value: new Color() }, o: { value: 0 } }, vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u;varying vec3 n,v;uniform vec3 c;uniform float o;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(c*pow(1.-u.y,1.7)*f*o,1.);}' })); beam.position.y = 1.7; beam.renderOrder = -1; box.add(beam);

  /* the dust: every grain knows the last dish, the next one, and a wild path between */
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3), sd = new Float32Array(N); for (let i = 0; i < N; i++) sd[i] = Math.random();
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(A, 3)); geo.setAttribute('b', new BufferAttribute(B, 3)); geo.setAttribute('sd', new BufferAttribute(sd, 1));
  const dust = new Points(geo, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { m: { value: 0 }, t: { value: 0 }, px: { value: 1 }, o: { value: 1 }, y0: { value: 0 }, c: { value: new Color('#ffc45e') } }, vertexShader: `attribute vec3 b;attribute float sd;uniform float m,t,px,y0;varying float k;
void main(){float d=clamp(m*1.7-sd*.7,0.,1.);float e=d*d*(3.-2.*d);vec3 p=mix(position,b,e);float w=sin(e*3.14159);float a=sd*40.+t*(.6+sd)+e*7.;float r=w*(.5+1.3*fract(sd*17.));p.x=p.x*(1.-w*.6)+cos(a)*r;p.z=p.z*(1.-w*.6)+sin(a)*r;p.y+=w*(sin(sd*90.+t)*.5+.35);p+=vec3(sin(t*2.+sd*50.),cos(t*1.7+sd*80.),sin(t*1.3+sd*30.))*.008;
k=.35+.65*fract(sd*7.3+t*.5*sd);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=(.018+.03*fract(sd*31.)*fract(sd*13.))*px/-v.z;}`, fragmentShader: 'varying float k;uniform vec3 c;uniform float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*pow(max(0.,1.-r),1.6)*k*o*1.6,1.);}' })); dust.frustumCulled = false; dust.renderOrder = 9; g.add(dust);
  const fit = {}, bb = new Box3(), q = new Vector3(), H = 1.95;
  const cloud = d => { const out = new Float32Array(N * 3); if (DRINKS[d.m]) { const D = DRINKS[d.m], s = H / D.h; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, cap = Math.random() < .12, t = cap ? (Math.random() < .5 ? .03 : .86) : Math.random(), r = lerp(D.r0, D.r1, t) * (cap ? Math.sqrt(Math.random()) : 1); out.set([Math.cos(a) * r * s, t * H + .12, Math.sin(a) * r * s], i * 3); } fit[d.m] = { s }; return out; }
    const f = S.food[d.m]; f.scale.setScalar(1); f.position.set(0, 0, 0); f.rotation.set(0, 0, 0); f.children.forEach(c => { c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); }); f.updateMatrixWorld(true); bb.setFromObject(f); bb.getSize(q); const s = Math.min(H / q.y, 2.5 / Math.max(q.x, q.z)), y = -bb.min.y; fit[d.m] = { s, y }; const parts = []; let tot = 0; f.traverse(o => { if (o.isMesh) { parts.push(o.geometry.attributes.position); tot += o.geometry.attributes.position.count; } }); for (let i = 0; i < N; i++) { let j = Math.floor(Math.random() * tot), k = 0; while (j >= parts[k].count) j -= parts[k++].count; out.set([parts[k].getX(j) * s, (parts[k].getY(j) + y) * s + .12, parts[k].getZ(j) * s], i * 3); } return out; };
  let now = null, m = 1, open = 0, spin = 0, vs = 0, drag = null; const col = new Color('#ffc45e'), want = new Color();
  for (let i = 0; i < N; i++) A.set([(Math.random() - .5) * 2.4, -.02, (Math.random() - .5) * 1.6], i * 3);
  function pick(d) { if (now === d) return; if (now) A.set(B); B.set(cloud(d)); geo.attributes.position.needsUpdate = geo.attributes.b.needsUpdate = true; now = d; m = calm ? 1 : 0; vs = 2.4; say(d); }
  function say(d) { const p = $('#pick'); if (!p) return; const h = document.createElement('h2'), t = document.createElement('p'), c = document.createElement('b'), b = document.createElement('button'); h.textContent = d.name; t.textContent = d.say; c.className = 'cost'; c.textContent = '₹' + d.p; b.className = 'key'; b.type = 'button'; b.dataset.add = b.dataset.count = d.k; b.textContent = 'Add to order'; p.replaceChildren(h, t, c, b); document.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === d.k)); }
  const turn = n => pick(MENU[(MENU.indexOf(now) + n + MENU.length) % MENU.length]);
  const onKey = e => { if (e.target.closest('input,select,dialog')) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
  const onClick = e => { const b = e.target.closest('[data-k]'), t = e.target.closest('[data-turn]'); if (b) pick(dish(b.dataset.k)); if (t) turn(+t.dataset.turn); };
  const pad = $('#pad'), down = e => { drag = e.clientX; }, move = e => { if (drag == null) return; vs = (e.clientX - drag) * .35; spin += (e.clientX - drag) * .011; drag = e.clientX; }, up = () => { drag = null; };
  addEventListener('keydown', onKey); document.addEventListener('click', onClick); pad?.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  pick(MENU[0]);
  return {
    pose(t, w, h, dt) {
      open = Math.min(1, open + dt / 1.3); if (open > .55) m = Math.min(1, m + dt / 1.9); if (drag == null) vs *= Math.exp(-dt * 1.6); spin += (drag == null ? (vs + .25) * dt : 0);
      const z = S.size(w, h), wide = z.near * w / h / 2, sm = w < 700, x = sm ? 0 : wide * .36, y = sm ? .05 : -1.05, k = sm ? .74 : 1, o = calm ? 1 : ss(open, .15, 1), solid = ss(m, .78, 1), d = now.m, liq = DRINKS[d];
      g.position.set(x, y, 0); g.scale.setScalar(k); g.rotation.set(.24, sm ? 0 : -.28, 0); lids[0].rotation.z = o * 2.5; lids[1].rotation.z = -o * 2.5; want.set(now.a); beam.material.uniforms.c.value.lerpColors(col, want, .35); beam.material.uniforms.o.value = o * .5 * (.9 + .1 * Math.sin(t * 2.3));
      const u = dust.material.uniforms; u.m.value = m; u.t.value = t; u.px.value = h * Math.min(2, devicePixelRatio) / (2 * Math.tan(.227)); u.o.value = o * lerp(1, .10, solid); dust.rotation.y = 0;
      for (const n in S.food) { const f = S.food[n]; f.visible = n === d && solid > .01; if (f.visible) { const q = fit[d]; f.scale.setScalar(q.s * k * lerp(.9, 1, solid)); f.position.set(x, y + (.12 + q.y * q.s) * k, 0); f.rotation.set(.24, spin, 0); f.children.forEach(c => { c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); }); } }
      const s = liq ? fit[d].s * k : 1; return { from: liq ? d : 'latte', to: liq ? d : 'latte', mix: 0, apart: 0, turn: spin, drink: liq ? solid : 0, x, y: y + (H / 2 + .12) * k, z: .22 * k, size: s, tiltX: .2, tiltZ: 0, straw: liq && d !== 'tonic' ? 1 : 0, slice: d === 'tonic' ? 1 : 0, beans: 0, spread: 1, rise: 0, word: 0, wordY: 0, ink: '#fff', flow: t * .01, hole: 0, fill: 1, solid: 1, bgA: INK, bgB: INK.clone().lerp(want, .07) };
    },
    free() { removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); S.scene.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); for (const n in S.food) S.food[n].visible = false; },
  };
}
