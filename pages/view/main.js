import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Mesh, Vector2, Vector3, TextureLoader, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter, LinearFilter, DoubleSide, FrontSide, AgXToneMapping, SRGBColorSpace, NoColorSpace, AdditiveBlending, Points, SphereGeometry, CylinderGeometry, BackSide, Sphere } from 'three';

const $ = s => document.querySelector(s), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const DEV_ = typeof DEV !== 'undefined' && DEV; // true only for tools/stills.mjs
const cv = $('#gl'), stage = $('#stage'); let renderer = null, H, W = 1, Hh = 1;
try { renderer = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = AgXToneMapping; renderer.outputColorSpace = SRGBColorSpace; } catch { /* the picture page takes over below */ }
let dpr = Math.min(devicePixelRatio || 1, 1.75);
const scene = new Scene(), cam = new PerspectiveCamera(62, 1, .06, 60);

/* ---------- load */
let got = 0; const bar = $('#bar'), TOTAL = 24; const step = () => { got++; bar.style.transform = `scaleX(${got / TOTAL})`; };
const tl = new TextureLoader();
const tex = (n, o = {}) => new Promise((ok, no) => tl.load(`3d/${n}.webp`, t => { t.colorSpace = o.lin ? NoColorSpace : SRGBColorSpace; t.wrapS = t.wrapT = o.clamp ? ClampToEdgeWrapping : RepeatWrapping; t.minFilter = o.nomip ? LinearFilter : LinearMipmapLinearFilter; t.anisotropy = o.lin ? 1 : 4; t.generateMipmaps = !o.nomip; step(); ok(t); }, undefined, no));
async function bin(u) { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = r.body.pipeThrough(new DecompressionStream('deflate')); const a = await new Response(b).arrayBuffer(); step(); return a; }

const U = { uMix: { value: 0 }, uCut: { value: 99 }, uDay: { value: 6 }, uNight: { value: 3 }, uExp: { value: 1 }, envD: { value: null }, envN: { value: null }, uP: { value: new Vector3(0, -9, 0) }, uPI: { value: 0 }, uDim: { value: 0 }, uSel: { value: new Vector3(0, -9, 0) } };
const VS = `
attribute vec2 lm; attribute vec4 tint; attribute vec4 cD; attribute vec4 cN;
varying vec2 vUv; varying vec2 vLm; varying vec3 vT; varying vec3 vN; varying vec3 vW; varying vec3 vD; varying vec3 vE;
void main(){ vUv=uv; vT=tint.rgb*tint.rgb*(tint.rgb*.305306+.6822)+tint.rgb*.012522; vN=normal; vW=position;
#ifdef LM
vLm=lm;
#endif
#ifdef VC
vD=cD.rgb*cD.rgb*cD.rgb; vE=cN.rgb*cN.rgb*cN.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FS = `
precision highp float;
varying vec2 vUv; varying vec2 vLm; varying vec3 vT; varying vec3 vN; varying vec3 vW; varying vec3 vD; varying vec3 vE;
uniform sampler2D map,map2,lD,lN,envD,envN; uniform float uMix,uCut,uDay,uNight,uExp,uRough,uPI,uDim,uSpec,uMetal; uniform vec3 uP,uSel;
vec3 cube(vec3 c){return c*c*c;}
vec3 env(vec3 d,float lod){ vec2 q=vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5); vec3 e=vec3(0.); if(uMix<1.)e+=cube(textureLod(envD,q,lod).rgb)*uDay*(1.-uMix); if(uMix>0.)e+=cube(textureLod(envN,q,lod).rgb)*uNight*uMix; return e; }
void main(){
#ifdef CUT
 if(vW.y>uCut) discard;
#endif
 vec3 a=vT;
#ifdef MAP
 vec4 tx=texture2D(map,vUv);
 #ifdef ALPHA
 if(tx.a<.5) discard;
 #endif
 a*=tx.rgb;
#endif
#ifdef STREET
 vec3 col=mix(tx.rgb*1.5,texture2D(map2,vUv).rgb*.9,uMix);
#elif defined(BULB)
 vec3 col=vT*mix(2.2,9.,uMix);
#else
 vec3 L=vec3(.4);
 #ifdef LM
 L=vec3(0.); if(uMix<1.)L+=cube(texture2D(lD,vLm).rgb)*uDay*(1.-uMix); if(uMix>0.)L+=cube(texture2D(lN,vLm).rgb)*uNight*uMix;
 #endif
 #ifdef VC
 L=mix(vD*uDay,vE*uNight,uMix);
 #endif
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(dot(N,V)<0.)N=-N;
 float ds=distance(vW,uSel); L*=1.-uDim*.42*smoothstep(1.,3.2,ds);
 vec3 pl=uP-vW; float pd=dot(pl,pl); L+=vec3(1.,.55,.2)*uPI*max(dot(N,pl)*inversesqrt(pd),0.)/(pd+.03);
 vec3 col=a*L;
 #ifdef SPEC
 vec3 R=reflect(-V,N); vec3 bmin=vec3(0.,0.,-10.),bmax=vec3(13.,3.8,0.); vec3 t1=(bmax-vW)/R,t2=(bmin-vW)/R; vec3 tm=max(t1,t2); float tt=min(min(tm.x,tm.y),tm.z); vec3 hit=vW+R*max(tt,.05)-vec3(5.6,1.5,-3.7);
 float nv=clamp(dot(N,V),0.,1.); float f=uMetal>.5?.75:(.04+.96*pow(1.-nv,5.)*(1.-uRough*.75)); vec3 e=env(normalize(hit),uRough*8.);
 float occ=clamp(dot(L,vec3(.33))*2.2,.12,1.); col=col*(uMetal>.5?.35:1.)+e*f*occ*(uMetal>.5?a*1.5:vec3(uSpec));
 #endif
 #ifdef LANT
 float nl=abs(dot(N,V)); col=mix(col+vT*.32,vT*mix(vec3(.75,.24,.05),vec3(1.7,.86,.30),nl*nl),uMix); // paper lit from inside: amber, deeper at the edge
 #endif
#endif
 gl_FragColor=vec4(col*uExp,1.);
 #include <tonemapping_fragment>
 gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))),gl_FragColor.rgb,1.12); gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,1.); gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.28);
 #include <colorspace_fragment>
}`;
const SP = { floor: [.4, 1], patt: [.42, 1], gtile: [.2, 1.2], terrazzo: [.24, 1], wood: [.44, .9], wood_dark: [.5, .7], gloss: [.2, 1], brass: [.32, 1, 1] };
const mats = [];
const made = {};
function material(m, g, T) {
  if (made[g + m]) return made[g + m];
  const d = {}, u = { ...U }; const s = SP[m]; if (T[m]) { d.MAP = 1; u.map = { value: T[m] }; }
  if (g === 'A' || g === 'F') { d.LM = 1; u.lD = { value: T[g + 'D'] }; u.lN = { value: T[g + 'N'] }; } if (g === 'V' || g === 'L') d.VC = 1; if (m === 'cane') d.ALPHA = 1; if (m === 'lantern') d.LANT = 1; if (m === 'bulb') d.BULB = 1; if (m === 'street') { d.STREET = 1; u.map2 = { value: T.street2 }; }
  if (s) { d.SPEC = 1; u.uRough = { value: s[0] }; u.uSpec = { value: s[1] }; u.uMetal = { value: s[2] || 0 }; }
  const mk = c => new ShaderMaterial({ defines: c ? { ...d, CUT: 1 } : d, uniforms: u, vertexShader: VS, fragmentShader: FS, side: ['leaf', 'cane', 'fabric'].includes(m) && g === 'V' ? DoubleSide : FrontSide });
  return made[g + m] = [mk(0), mk(1)];
}
const meshes = []; let free, nav;
async function boot() {
  const names = ['floor', 'patt', 'stone', 'plaster', 'clay', 'gtile', 'wood', 'wood_dark', 'fabric', 'cane', 'terrazzo', 'mural', 'sign', 'board'];
  const hd = fetch('3d/cafe.json').then(r => r.json()).then(j => (step(), j)); const bp = bin('3d/cafe.bin');
  const T = {}; await Promise.all([...names.map(async n => T[n] = await tex(n, { clamp: ['mural', 'sign', 'board'].includes(n) })), tex('street_day', { clamp: 1 }).then(t => T.street = t), tex('street_night', { clamp: 1 }).then(t => T.street2 = t), ...['A', 'F'].flatMap(g => [['D', 'day'], ['N', 'night']].map(([k, m]) => tex(`${g}_${m}`, { lin: 1, clamp: 1 }).then(t => T[g + k] = t))), tex('env_day', { lin: 1 }).then(t => U.envD.value = t), tex('env_night', { lin: 1 }).then(t => U.envN.value = t)]);
  H = await hd; const B = await bp; U.uDay.value = H.max.day; U.uNight.value = H.max.night;
  const get = (C, [o, n], k) => { // undo the packing written by export.py
    const w = C.BYTES_PER_ELEMENT, src = new Uint8Array(B, o, n * w), UA = w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array, out = new UA(n), m = n / k; let i = 0;
    for (let c = 0; c < k; c++) { let v = 0; for (let r = 0; r < m; r++, i++) { let d = src[i]; if (w > 1) d |= src[i + n] << 8; if (w > 2) d |= src[i + 2 * n] << 16 | src[i + 3 * n] << 24; v = v + d; out[r * k + c] = v; } }
    return C === UA ? out : new C(out.buffer); };
  const at = (C, r, k, norm) => new BufferAttribute(get(C, r, k), k, norm), sc = new Vector3(...H.hi).sub(new Vector3(...H.lo));
  for (const e of H.meshes) {
    if (e.g === 'G') continue; const g = new BufferGeometry(), q = get(Uint16Array, e.pos, 4), P = new Float32Array(e.n * 3); for (let i = 0; i < e.n; i++) { P[i * 3] = H.lo[0] + q[i * 4] / 65535 * sc.x; P[i * 3 + 1] = H.lo[1] + q[i * 4 + 1] / 65535 * sc.y; P[i * 3 + 2] = H.lo[2] + q[i * 4 + 2] / 65535 * sc.z; }
    g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', at(Int8Array, e.nor, 4, true)); const uq = get(Int16Array, e.uv, 2), uf = new Float32Array(uq.length); for (let i = 0; i < uq.length; i++) uf[i] = uq[i] / 1024; g.setAttribute('uv', new BufferAttribute(uf, 2)); g.setAttribute('tint', at(Uint8Array, e.tint, 4, true));
    if (e.lm) g.setAttribute('lm', at(Uint16Array, e.lm, 2, true)); if (e.day) { g.setAttribute('cD', at(Uint8Array, e.day, 4, true)); g.setAttribute('cN', at(Uint8Array, e.night, 4, true)); }
    g.setIndex(at(e.i32 ? Uint32Array : Uint16Array, e.idx, 1)); const M = material(e.m, e.g, T), m = new Mesh(g, M[0]); m.userData.M = M; m.userData.c = new Vector3(...e.c); g.boundingSphere = new Sphere(m.userData.c, e.r); if (e.g === 'A') m.renderOrder = 2; if (e.m === 'street') m.renderOrder = 3; scene.add(m); meshes.push(m);
  }
  // sky
  const sky = new Mesh(new SphereGeometry(40, 16, 10), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `varying vec3 p;uniform float uMix,uCut;void main(){float h=clamp(normalize(p).y,0.,1.);vec3 d=mix(vec3(.86,.92,.94),vec3(.42,.66,.88),sqrt(h));vec3 n=mix(vec3(.10,.10,.20),vec3(.015,.03,.09),sqrt(h));vec3 c=mix(d,n,uMix);if(uCut<50.)c=mix(vec3(.62,.36,.25),vec3(.055,.045,.05),uMix);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); sky.renderOrder = 4; sky.frustumCulled = false; scene.add(sky);
  // candle flame for the picked table
  const fg = new BufferGeometry(); fg.setAttribute('position', new BufferAttribute(new Float32Array(3), 3));
  flame = new Points(fg, new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: AdditiveBlending, uniforms: { ...U, uH: { value: 600 }, uA: { value: 0 }, uT: { value: 0 } }, vertexShader: 'uniform float uH;uniform vec3 uP;void main(){vec4 v=viewMatrix*vec4(uP,1.);gl_Position=projectionMatrix*v;gl_PointSize=.85*uH/-v.z;}', fragmentShader: 'uniform float uA,uT;void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float h=pow(max(1.-length(p),0.),2.2)*.5;p.x+=sin(uT*9.+p.y*6.)*.012*(p.y+.3);vec2 q=vec2(p.x*9.,(p.y-.03)*4.2);q.x*=1.+max(q.y,0.)*1.1;float f=smoothstep(.75,.2,length(q));gl_FragColor=vec4((vec3(1.,.5,.16)*h+vec3(1.,.8,.45)*f*1.5)*uA,1.);}' })); flame.frustumCulled = false; flame.renderOrder = 7; scene.add(flame);
  votive = new Mesh(new CylinderGeometry(.034, .028, .07, 20).translate(0, .035, 0), new ShaderMaterial({ uniforms: { uA: flame.material.uniforms.uA }, vertexShader: 'varying float h;void main(){h=position.y/.07;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;uniform float uA;void main(){gl_FragColor=vec4(mix(vec3(.30,.10,.03),vec3(1.,.62,.25),h*h)*(.35+.65*uA),1.);\n#include <colorspace_fragment>\n}' })); scene.add(votive);
  nav = H.nav; free = (x, y) => { const i = Math.floor(x * 10), j = Math.floor(y * 10); return i >= 0 && j >= 0 && i < 130 && j < 100 && nav[j * 130 + i] === '1'; };
  // nearest pieces first, so hidden ones cost nothing
  renderer.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.object.userData.k - b.object.userData.k);
  ui(); resize(); place(ZONES[0]); renderer.compile(scene, cam);
  requestAnimationFrame(t => { last = t; frame(t); document.body.classList.add('open'); });
  if (!DEV_) setTimeout(() => { swap(1); renderer.compile(scene, cam); swap(plan ? 1 : 0); }, 1500); // ready the floor plan quietly
}
let flame, votive, plan = false;
const swap = i => { meshes.forEach(m => m.material = m.userData.M[i]); dirty = true; };

/* ---------- places: stand at p (x,y in metres), look at t */
const ZONES = [
  { n: 'Front door', p: [2.9, .95], t: [6.7, 1.15, 6.4], d: 'Guests see the whole room from the first step.' },
  { n: 'Counter', p: [3.35, 2.75], t: [.7, 1.25, 5.7], d: 'Order, pay and collect in one line.' },
  { n: 'Pickup shelf', p: [2.0, 2.65], t: [.1, 1.0, 1.35], d: 'Riders wait by the door, away from tables.' },
  { n: 'Window seats', p: [6.3, 3.1], t: [5.6, .95, .3], d: 'Best daylight, and a view of the street.' },
  { n: 'Laptop bar', p: [8.6, 2.45], t: [9.8, 1.05, .35], d: 'Laptops get their own seats and plugs.' },
  { n: 'Swing corner', p: [10.2, 2.35], t: [12.5, 1.25, 1.35], d: 'The spot guests will photograph.' },
  { n: 'Courtyard', p: [9.75, 4.15], t: [11.9, 1.25, 6.6], d: 'Open sky, a tree, and dogs are welcome.' },
  { n: 'Tables for two', p: [7.35, 2.6], t: [8.6, 1.0, 5.6], d: 'Quiet seats beside the arches.' },
  { n: 'Reading lounge', p: [4.15, 7.0], t: [6.1, 1.15, 9.4], d: 'Soft chairs, so people order a second cup.' },
  { n: 'Family booth', p: [3.45, 6.95], t: [1.2, 1.0, 9.2], d: 'A sofa corner big enough for seven.' },
  { n: 'Party corner', p: [9.65, 8.35], t: [12.0, 1.0, 9.05], d: 'Birthdays for eight, a little out of the way.' }
];
const WHY = { 'Window seat': 'Morning light and the street outside.', 'Laptop seat': 'A stool with its own plug.', 'The long table': 'Share it, or fill it with friends.', 'Table for two': 'Beside the arches, away from the walkway.', 'Reading lounge': 'Soft chairs by the wall of books.', 'Family booth': 'A sofa corner near the counter.', 'Party corner': 'Behind the brick screen, booked as one table.', 'Courtyard table': 'Under the open sky, by the tree.' };
const eye = 1.52, pos = new Vector3(), look = { yaw: 0, pitch: 0 }, tgt = { yaw: 0, pitch: 0 }; let path = null, pathT = 0, pathL = 0, endLook = null, zone = 0;
const dirTo = (x, y, z, px, py) => { const dx = x - px, dz = -(z) + py, dy = y - eye; return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; };
const lookAt = z => dirTo(z.t[0], z.t[1], z.t[2], ...z.p);
const near = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d; };
function place(z) { pos.set(z.p[0], eye, -z.p[1]); Object.assign(look, lookAt(z)); Object.assign(tgt, look); path = null; }
function snap(x, y) { x = clamp(x, .25, 12.75); y = clamp(y, .25, 9.75); if (free(x, y)) return [x, y]; for (let r = 1; r < 25; r++) for (let a = 0; a < 24; a++) { const q = [x + Math.cos(a * .2618) * r * .1, y + Math.sin(a * .2618) * r * .1]; if (free(...q)) return q; } return null; }
function route(a, b) {
  a = snap(...a); b = snap(...b); if (!a || !b) return null; const W = 130, S = Math.floor(a[1] * 10) * W + Math.floor(a[0] * 10), E = Math.floor(b[1] * 10) * W + Math.floor(b[0] * 10), g = new Float32Array(13000).fill(1e9), from = new Int32Array(13000).fill(-1), open = [[0, S]]; g[S] = 0; const ex = E % W, ey = E / W | 0;
  while (open.length) { let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i; const [, c] = open.splice(m, 1)[0]; if (c === E) break; const x = c % W, y = c / W | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy) continue; const n = (y + dy) * W + x + dx; if (nav[n] !== '1' || nav[y * W + x + dx] !== '1' || nav[(y + dy) * W + x] !== '1') continue; const w = g[c] + (dx && dy ? 1.414 : 1); if (w < g[n]) { if (g[n] === 1e9 || true) open.push([w + Math.hypot(x + dx - ex, y + dy - ey), n]); g[n] = w; from[n] = c; } } }
  if (from[E] < 0 && E !== S) return null; let P = [], c = E; while (c >= 0) { P.push([(c % W + .5) / 10, ((c / W | 0) + .5) / 10]); c = from[c]; } P.reverse(); P[0] = [pos.x, -pos.z]; P[P.length - 1] = b;
  const see = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .05); for (let i = 1; i < n; i++) if (!free(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n))) return false; return true; };
  const O = [P[0]]; let i = 0; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !see(P[i], P[j])) j--; O.push(P[j]); i = j; }
  // round the corners
  let R = O; for (let k = 0; k < 3; k++) { const Q = [R[0]]; for (let q = 0; q < R.length - 1; q++) { const [p, n] = [R[q], R[q + 1]]; if (q) Q.push([lerp(p[0], n[0], .25), lerp(p[1], n[1], .25)]); if (q < R.length - 2) Q.push([lerp(p[0], n[0], .75), lerp(p[1], n[1], .75)]); } Q.push(R[R.length - 1]); R = Q; }
  const L = [0]; for (let q = 1; q < R.length; q++) L.push(L[q - 1] + Math.hypot(R[q][0] - R[q - 1][0], R[q][1] - R[q - 1][1])); return { R, L };
}
let dur = 1;
function walk(b, z) { if (RM) { if (z) place(z); else { const s = snap(...b); if (s) pos.set(s[0], eye, -s[1]); } return; } const r = route([pos.x, -pos.z], b); if (!r) return; path = r; pathT = 0; pathL = r.L[r.L.length - 1]; dur = clamp(pathL / 2.6, .7, 4.2); endLook = z ? lookAt(z) : null; }
function goZone(i) { zone = (i + ZONES.length) % ZONES.length; const z = ZONES[zone]; picked = null; if (plan) setPlan(false); walk(z.p, z); panel(); }

/* ---------- floor plan view */
const orb = { d: 15, x: 6.5, y: 5, tx: 6.5, ty: 5, td: 15 }; let home = [6.5, 5, 15];
function fitPlan() { const a = W / Hh, half = Math.tan(20 * Math.PI / 180), d = Math.max(7.2 / (half * a), 6.1 / half) / 1; home = [6.5, 4.85, d]; }
function setPlan(v) {
  plan = v; if (!v) picked = null;
  if (v) { fitPlan(); [orb.tx, orb.ty, orb.td] = home; [orb.x, orb.y, orb.d] = home; swap(1); U.uCut.value = 2.2; } else { swap(0); U.uCut.value = 99; }
  document.body.classList.toggle('isplan', v); panel();
}

/* ---------- picking tables */
let picked = null, held = false, cand = 0;
function pick(t) {
  if (t && t !== picked) { cand = 0; U.uP.value.set(t.p[0], t.p[2] + .085, -t.p[1]); U.uSel.value.set(t.p[0], t.p[2], -t.p[1]); votive.position.set(t.p[0], t.p[2], -t.p[1]); try { navigator.vibrate?.(10); } catch { /* not allowed */ } }
  picked = t; held = false; dirty = true;
  if (plan) { if (t) { orb.tx = lerp(home[0], t.p[0], .7); orb.ty = lerp(home[1], t.p[1] - .4, .7); orb.td = Math.min(orb.td, home[2] * .62); } else [orb.tx, orb.ty, orb.td] = home; }
  panel();
}
const ndc = new Vector3(), rd = new Vector3();
function hitAt(cx, cy) {
  const r = cv.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = -(cy - r.top) / r.height * 2 + 1; rd.set(nx, ny, .5).unproject(cam).sub(cam.position).normalize(); const o = cam.position; let best = null, bd = 1e9;
  for (const t of H.tables) for (const h of [t.p[2], t.p[2] - .25]) {
    const k = (h - o.y) / rd.y; if (k <= 0) continue; const x = o.x + rd.x * k, y = -(o.z + rd.z * k), pad = plan ? .55 : .16, dx = Math.abs(x - t.p[0]), dy = Math.abs(y - t.p[1]);
    const away = t.sx ? Math.max(dx - t.sx / 2, dy - t.sy / 2) : Math.hypot(dx, dy) - (t.r || .3), score = plan ? Math.hypot(dx, dy) : k; if (away < pad && score < bd) { bd = score; best = t; }
  }
  const k = -o.y / rd.y; let fl = null; if (k > 0 && k < 14) fl = [o.x + rd.x * k, -(o.z + rd.z * k)]; return { t: best, fl };
}
/* ---------- touch */
const P = new Map(); let mv = 0, pinch = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) mv = 0; else mv = 99; pinch = 0; document.body.classList.add('used'); });
cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; mv += Math.abs(dx) + Math.abs(dy); if (P.size === 1 && mv > 6) { if (plan) { const k = orb.d * .728 / Hh; orb.tx = clamp(orb.tx - dx * k, 0, 13); orb.ty = clamp(orb.ty + dy * k / .9, 0, 10); } else { const k = .0052; tgt.yaw += dx * k; tgt.pitch = clamp(tgt.pitch + dy * k * .8, -1.05, .95); endLook = null; } } else if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) { if (plan) orb.td = clamp(orb.td * pinch / d, 5, home[2] * 1.1); else { fov = clamp(fov * pinch / d, 34, 74); } } pinch = d; } });
const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size === 0 && mv < 9 && e.type === 'pointerup') { const h = hitAt(e.clientX, e.clientY); if (h.t) pick(picked === h.t ? null : h.t); else if (picked) pick(null); else if (!plan && h.fl) { walk(h.fl); mark(h.fl); } } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (plan) orb.td = clamp(orb.td * Math.exp(e.deltaY * .001), 5, home[2] * 1.1); else fov = clamp(fov * Math.exp(e.deltaY * .0006), 34, 74); }, { passive: false });
const K = {}; addEventListener('keydown', e => { if (!H) return; if (e.key === 'Escape') { if (picked) pick(null); else if (plan) setPlan(false); return; } if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('#tables')) return; document.body.classList.add('used'); K[e.key.toLowerCase()] = 1; if (e.key.startsWith('Arrow')) e.preventDefault(); }); addEventListener('keyup', e => delete K[e.key.toLowerCase()]); addEventListener('blur', () => { for (const k in K) delete K[k]; });
let markT = 0; const ring = $('#ring'), mk = new Vector3(); function mark(f) { mk.set(f[0], .02, -f[1]); markT = 1; }

/* ---------- interface: one panel, three states (a place, the floor plan, a table) */
const back = $('#back'), next = $('#next'), go = $('#go'), title = $('#title'), line = $('#line');
function panel() {
  const set = (b, t) => { b.hidden = !t; if (t) b.textContent = t; };
  if (picked) {
    title.textContent = picked.name; const s = picked.seats === 1 ? 'Seats one.' : `Seats ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][picked.seats]}.`;
    line.textContent = held ? 'This is a demo, so nothing was sent. On the real site this opens WhatsApp to the cafe.' : `${s} ${WHY[picked.name] || ''}`; set(back, plan ? 'Other tables' : 'Close'); set(next, ''); set(go, held ? '' : 'Hold this table');
  } else if (plan) { title.textContent = 'Pick a table'; line.textContent = 'Tap one and its candle lights.'; set(back, 'Walk inside'); set(next, ''); set(go, ''); }
  else { const z = ZONES[zone]; title.textContent = z.n; line.textContent = z.d; set(back, 'Previous'); set(next, 'Next'); set(go, 'Book a table'); }
  document.querySelectorAll('#tables button').forEach(b => b.setAttribute('aria-pressed', !!picked && b.dataset.id === picked.id));
}
let night = false, mixT = 0; function setNight(v, now) { night = v; mixT = v ? 1 : 0; if (now || RM) U.uMix.value = mixT; $('#mode').textContent = v ? 'See it by day' : 'See the evening'; document.body.classList.toggle('night', v); dirty = true; }
function ui() {
  const by = {}; $('#tables').innerHTML = H.tables.map(t => { by[t.name] = (by[t.name] || 0) + 1; const many = H.tables.filter(q => q.name === t.name).length > 1; return `<button type="button" data-id="${t.id}">${t.name}${many ? ' ' + by[t.name] : ''}, seats ${t.seats}</button>`; }).join('');
  $('#tables').onclick = e => { const b = e.target.closest('button'); if (b) { const t = H.tables.find(q => q.id === b.dataset.id); pick(picked === t ? null : t); } };
  back.onclick = () => picked ? pick(null) : plan ? setPlan(false) : goZone(zone - 1);
  next.onclick = () => goZone(zone + 1);
  go.onclick = e => {
    if (picked) { held = true; panel(); back.focus({ preventScroll: true }); return; }
    if (!renderer) { $('#tables button').focus(); $('#tables').scrollIntoView(); return; }
    setPlan(true); if (e.detail === 0) $('#tables button').focus({ preventScroll: true });
  };
  // swipe the panel to step through the places
  let sx = null; const pn = $('#panel'); pn.addEventListener('pointerdown', e => { sx = [e.clientX, e.clientY]; }); pn.addEventListener('pointerup', e => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (!plan && !picked && Math.abs(dx) > 48 && Math.abs(dy) < 40) goZone(zone + (dx < 0 ? 1 : -1)); }); pn.addEventListener('pointercancel', () => { sx = null; });
  const h = new Date().getHours(); setNight(h >= 18 || h < 6, true); $('#mode').onclick = () => setNight(!night); panel();
}

/* ---------- frame */
let last = 0, fov = 0, slow = 0, frames = 0, dirty = true, drew = false;
function resize() { const r = stage.getBoundingClientRect(); W = r.width; Hh = r.height; renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false); cam.aspect = W / Hh; fov = W < Hh ? 70 : 56; cam.updateProjectionMatrix(); flame.material.uniforms.uH.value = Hh * dpr; dirty = true; }
addEventListener('resize', () => { if (!renderer || !H) return; resize(); if (plan) { fitPlan(); if (!picked) [orb.tx, orb.ty, orb.td] = home; } });
const f3 = new Vector3(); let hidden = false; document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!hidden && H && renderer) { last = performance.now(); requestAnimationFrame(frame); } });
function frame(t) {
  if (hidden) return; requestAnimationFrame(frame); const raw = t - last, dt = Math.min(.05, raw / 1000); last = t;
  // only frames that were really drawn tell us how fast the phone is; too slow for a third of a second means fewer pixels
  if (!DEV_ && drew && ++frames > 12 && raw < 1500) { if (raw > 24) slow += raw > 45 ? 3 : 1; else slow = Math.max(0, slow - .5); if (slow > 18 && dpr > .75) { dpr = Math.max(.75, dpr * .82); slow = 0; frames = 0; resize(); } }
  U.uMix.value = Math.abs(mixT - U.uMix.value) < .002 ? mixT : lerp(U.uMix.value, mixT, 1 - Math.exp(-dt * 3.2)); U.uExp.value = lerp(EXP[0], EXP[1], U.uMix.value);
  cand = lerp(cand, picked ? 1 : 0, 1 - Math.exp(-dt * 5)); const fl = RM ? 1 : 1 + Math.sin(t * .011) * .05 + Math.sin(t * .027) * .035; U.uPI.value = cand * .34 * fl; U.uDim.value = lerp(U.uDim.value, picked ? 1 : 0, 1 - Math.exp(-dt * 4)); flame.visible = votive.visible = cand > .01; flame.material.uniforms.uA.value = cand; flame.material.uniforms.uT.value = RM ? 0 : t / 1000;
  if (plan) { const k = RM ? 1 : 1 - Math.exp(-dt * 6); orb.x = lerp(orb.x, orb.tx, k); orb.y = lerp(orb.y, orb.ty, k); orb.d = lerp(orb.d, orb.td, k); const ph = 1.02; cam.position.set(orb.x, Math.sin(ph) * orb.d, -orb.y + Math.cos(ph) * orb.d); cam.up.set(0, 1, 0); cam.lookAt(orb.x, .4, -orb.y); if (cam.fov !== 40) { cam.fov = 40; cam.updateProjectionMatrix(); } }
  else {
    const kx = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0), ky = (K.arrowup || K.w ? 1 : 0) - (K.arrowdown || K.s ? 1 : 0); if (kx) tgt.yaw -= kx * dt * 1.7; if (ky) { path = null; const nx = pos.x - Math.sin(look.yaw) * ky * dt * 2.2, nz = pos.z - Math.cos(look.yaw) * ky * dt * 2.2; if (free(nx, -nz)) { pos.x = nx; pos.z = nz; } else if (free(nx, -pos.z)) pos.x = nx; else if (free(pos.x, -nz)) pos.z = nz; }
    if (path) { pathT = Math.min(1, pathT + dt / dur); const s = ease(pathT) * pathL, { R, L } = path; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = clamp((s - L[i - 1]) / Math.max(1e-4, L[i] - L[i - 1])); pos.x = lerp(R[i - 1][0], R[i][0], u); pos.z = -lerp(R[i - 1][1], R[i][1], u); if (endLook) { const hd = Math.atan2(-(R[i][0] - R[i - 1][0]), R[i][1] - R[i - 1][1]), w = ease(clamp((pathT - .25) / .75)); const a = pathL > 2.2 && pathT < .5 ? near(tgt.yaw, lerp(hd, near(hd, endLook.yaw), w)) : near(tgt.yaw, endLook.yaw); tgt.yaw = lerp(tgt.yaw, a, 1 - Math.exp(-dt * 3.4)); tgt.pitch = lerp(tgt.pitch, endLook.pitch, 1 - Math.exp(-dt * 3)); } if (pathT >= 1) path = null; } else if (endLook) { tgt.yaw = lerp(tgt.yaw, near(tgt.yaw, endLook.yaw), 1 - Math.exp(-dt * 4)); tgt.pitch = lerp(tgt.pitch, endLook.pitch, 1 - Math.exp(-dt * 4)); if (Math.abs(near(tgt.yaw, endLook.yaw) - tgt.yaw) < .002) endLook = null; }
    const k = RM ? 1 : 1 - Math.exp(-dt * 11); look.yaw = lerp(look.yaw, tgt.yaw, k); look.pitch = lerp(look.pitch, tgt.pitch, k); cam.position.copy(pos); f3.set(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch)).add(pos); cam.up.set(0, 1, 0); cam.lookAt(f3); if (Math.abs(cam.fov - fov) > .05) { cam.fov = lerp(cam.fov, fov, .2); cam.updateProjectionMatrix(); }
  }
  if (DEV_ && window.__cafe.cam) window.__cafe.cam(cam);
  markT = Math.max(0, markT - dt * 1.5); if (markT > 0 && !plan) { ndc.copy(mk).project(cam); if (ndc.z < 1) { ring.style.opacity = markT; ring.style.transform = `translate(${(ndc.x * .5 + .5) * innerWidth}px,${(-ndc.y * .5 + .5) * innerHeight}px) scale(${1.5 - markT * .6},${(1.5 - markT * .6) * .42})`; } } else ring.style.opacity = 0;
  // draw only when something changed: a still room costs the battery nothing
  cam.updateMatrixWorld(); const E = cam.matrixWorld.elements, key = [E[0], E[2], E[8], E[9], E[10], E[12], E[13], E[14], cam.fov, U.uMix.value, U.uDim.value].reduce((a, v) => a * 31.7 % 1e6 + v * 1000, 7);
  drew = dirty || Math.abs(key - lastKey) > 1e-4 || (cand > .01 && (!RM || cand < .99));
  if (drew) { for (const m of meshes) m.userData.k = m.userData.c.distanceToSquared(cam.position); renderer.render(scene, cam); lastKey = key; dirty = false; }
}
let lastKey = 0; const EXP = [1.55, 1.7];
async function pictures() { // no 3D on this phone: the same places in pictures, and the same table list
  document.body.classList.add('nogl', 'open'); renderer = null; $('#nogl').hidden = false; document.querySelectorAll('#nogl img').forEach(i => { i.src = i.dataset.src; }); $('#nogl').append($('#tables')); $('#mode').hidden = true;
  try { H = H || await (await fetch('3d/cafe.json')).json(); ui(); back.hidden = next.hidden = true; title.textContent = 'Tale & Tumbler'; line.textContent = 'This phone can’t show the 3D room. Here it is in pictures.'; } catch { $('#panel').hidden = true; }
}
if (DEV_) window.__cafe = { cam: null, tables: () => H.tables, setFov: v => { fov = v; dirty = true; }, goZone, setPlan, pick, setNight, place, ZONES, U, EXP, draw: () => { dirty = true; }, get H() { return H; }, info: () => ({ ...renderer.info.render, programs: renderer.info.programs.length, dpr }) };
if (renderer) boot().catch(e => { console.error(e); pictures(); }); else pictures();
