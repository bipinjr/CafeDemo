// The dish stage: big 3D lettering, and one drink that turns, comes apart and becomes the next thing on the menu.
import { Scene, PerspectiveCamera, Mesh, LineSegments, LineBasicMaterial, Group, InstancedMesh, BufferGeometry, BufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial, MeshBasicMaterial, Color, Vector2, Vector3, Matrix4, Quaternion, Euler, Object3D, PlaneGeometry, SphereGeometry, BoxGeometry, CylinderGeometry, LatheGeometry, TorusGeometry, ExtrudeGeometry, AdditiveBlending, CustomBlending, DoubleSide, BackSide, PMREMGenerator, VSMShadowMap, DirectionalLight, MathUtils } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
const { lerp, clamp, smoothstep } = MathUtils, C = h => new Color(h);
export const S = 10; // dishes are modelled in metres, the stage works in tens of centimetres

/* one entry per drink: glass radii and height, then the liquid from the bottom up */
export const DRINKS = {
  latte: { r0: .31, r1: .42, h: 1.5, c: ['#f6e8d2', '#efd9ba', '#a8713f', '#3a1a0b'], s: [.30, .52, .80], a: '#f4e6d0', b: '#3b1b0c', ice: '#ffffff' },
  matcha: { r0: .34, r1: .42, h: 1.3, c: ['#d3243f', '#f3c3bf', '#f4efdc', '#7ea13a'], s: [.20, .34, .70], a: '#dd3b53', b: '#86a942', ice: '#f3f8e6' },
  tonic: { r0: .28, r1: .33, h: 1.7, c: ['#e8a83c', '#d98a2c', '#7a3510', '#1f0c06'], s: [.28, .50, .78], a: '#eaa73a', b: '#27100a', ice: '#fff6e4' }
};
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+3.)*.28+vn(p*4.3+7.)*.17;}`;

/* a photographer's studio, built from soft boxes, for everything shiny to reflect */
export function studio(renderer) {
  const s = new Scene(), box = (x, y, z, w, h, d, c, k) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new Mesh(new SphereGeometry(20, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(.42,.40,.40),vec3(.95,.97,1.),smoothstep(-.6,.8,p.y))*.75,1.);}' })));
  box(-7, 3.5, 4, 4, 8, .1, '#fff6ea', 7); box(7.5, 2, 3, 1.1, 8, .1, '#eef5ff', 9); box(0, 9, 0, 7, 4, .1, '#ffffff', 7); box(3, 1, -8, 6, 6, .1, '#ffffff', 3); box(-6, -1, -6, 2, 6, .1, '#fff0e0', 6); box(0, -8, 1, 8, 8, .1, '#6a6460', .6);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, .012).texture; g.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}

/* files written by blender/dishes.py: undo the packing, one group per dish */
export async function dishes(base) {
  const [H, B] = await Promise.all([fetch(base + 'dishes.json').then(r => r.json()), fetch(base + 'dishes.bin').then(r => { if (!r.ok) throw Error('dishes'); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); })]);
  const get = (A, [o, n], k) => { const w = A.BYTES_PER_ELEMENT, src = new Uint8Array(B, o, n * w), U = w === 1 ? Uint8Array : Uint16Array, out = new U(n), m = n / k; let i = 0; for (let c = 0; c < k; c++) { let v = 0; for (let r = 0; r < m; r++, i++) { let d = src[i]; if (w > 1) d |= src[i + n] << 8; v += d; out[r * k + c] = v; } } return A === U ? out : new A(out.buffer); };
  const out = {};
  for (const e of H.parts) {
    const q = get(Uint16Array, e.pos, 4), P = new Float32Array(e.n * 3), nq = get(Int8Array, e.nor, 4), N = new Float32Array(e.n * 3), c = get(Uint8Array, e.col, 4), K = new Float32Array(e.n * 3), O = new Float32Array(e.n), t = new Color();
    for (let i = 0; i < e.n; i++) { const p = [0, 1, 2].map(a => (H.lo + q[i * 4 + a] / 65535 * H.size) * S); P.set([p[0], p[2], -p[1]], i * 3); N.set([nq[i * 4] / 127, nq[i * 4 + 2] / 127, -nq[i * 4 + 1] / 127], i * 3); t.setRGB(c[i * 4] / 255, c[i * 4 + 1] / 255, c[i * 4 + 2] / 255, 'srgb'); K.set([t.r, t.g, t.b], i * 3); O[i] = c[i * 4 + 3] / 255; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('color', new BufferAttribute(K, 3)); g.setAttribute('ao', new BufferAttribute(O, 1)); g.setIndex(new BufferAttribute(get(Uint16Array, e.idx, 1), 1));
    (out[e.d] ||= []).push({ g, m: e.m });
  }
  return out;
}
// how each dish answers to light: [roughness, clear coat, bump, bump size]
const LOOK = { croissant: [.42, .35, .010, 26], burger: [.46, .30, .012, 30], cheesecake: [.55, .1, .008, 40], flatwhite: [.22, .6, 0, 1], pour: [.2, .4, 0, 1] };
export const uAO = { value: 1 };
export function dishMat(name, m, env) {
  if (m === 'glass') return glassMat(env);
  const [r, cc, b, f] = LOOK[name.replace(/\d+$/, '')] || [.3, .3, 0, 1], x = new MeshPhysicalMaterial({ vertexColors: true, envMap: env, envMapIntensity: .95, roughness: m === 'steel' ? .2 : m === 'gloss' ? r : .6, metalness: m === 'steel' ? 1 : 0, clearcoat: m === 'gloss' ? cc : 0, clearcoatRoughness: .25, side: DoubleSide });
  x.onBeforeCompile = s => { s.uniforms.uAO = uAO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vAo;varying vec3 vO;uniform float uAO;${NOISE}`)
      .replace('#include <normal_fragment_maps>', b ? `#include <normal_fragment_maps>\n{vec3 q=vO*${f.toFixed(1)};float n0=fb(q)*${(b * 1).toFixed(4)};vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 gr=sign(det)*(dFdx(n0)*r1+dFdy(n0)*r2);normal=normalize(abs(det)*normal-gr*2.2);}` : '#include <normal_fragment_maps>')
      .replace('#include <opaque_fragment>', 'float aoK=mix(1.,.18+.82*vAo*vAo,uAO);outgoingLight*=mix(vec3(aoK),vec3(1.),vec3(.18,.06,.02)*(1.-aoK));\n#include <opaque_fragment>'); };
  x.customProgramCacheKey = () => 'd' + b + f; return x;
}
// clear glass is only its reflections, added over whatever is behind
export const glassMat = env => new MeshPhysicalMaterial({ color: 0, envMap: env, envMapIntensity: .85, roughness: .015, ior: 1.5, specularIntensity: .24, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });

export function makeStage(renderer, type, { small }) {
  const env = studio(renderer), scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60); cam.position.z = 11; scene.environment = env; scene.environmentIntensity = .9;
  const sun = new DirectionalLight('#fff1df', 1.5); sun.position.set(-3, 5, 7); scene.add(sun);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = VSMShadowMap; sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 512 : 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.radius = small ? 4 : 7; sun.shadow.bias = -.0006;

  /* colour behind everything: milk moving through it, and a hole that can open onto the cafe */
  const back = { uA: { value: C('#ff5c98') }, uB: { value: C('#ff86b3') }, uT: { value: 0 }, uS: { value: 0 }, uAs: { value: 1 }, uHole: { value: 0 }, uC: { value: new Vector2() }, uK: { value: 1 } };
  const backdrop = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: back, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 u;uniform vec3 uA,uB;uniform float uT,uS,uAs,uHole,uK;uniform vec2 uC;${NOISE}
void main(){vec2 p=u*vec2(uAs,1.);vec2 d=p-uC;float a=atan(d.y,d.x),r=length(d);float edge=uHole*(1.+.10*sin(a*3.+uT*.7)+.05*sin(a*7.-uT*1.1));float o=smoothstep(edge-.004,edge+.004,r);if(uHole>.001&&o<=0.)discard;
float w1=sin(p.x*1.25+uT*.16+uS*3.)*.24+sin(p.x*2.7-uT*.11)*.07;float y=p.y-p.x*.32+w1;float band=smoothstep(-.52,-.512,y)-smoothstep(.30+.12*sin(p.x*1.7+uT*.13),.308+.12*sin(p.x*1.7+uT*.13),y);float thin=smoothstep(.62,.628,y+.05*sin(p.x*3.+uS*4.))-smoothstep(.72,.728,y);
vec3 c=mix(uA,uB,clamp(band+thin,0.,1.)*uK);c*=1.+.05*(1.-smoothstep(0.,1.6,length(p-vec2(-.4,.35))))-.10*smoothstep(.9,2.4,length(p));gl_FragColor=vec4(c,o);
#include <colorspace_fragment>
}` })); backdrop.frustumCulled = false; backdrop.renderOrder = -10; scene.add(backdrop);

  /* the name */
  const font = new Font(type), word = new Group(); scene.add(word);
  const inkMat = new MeshPhysicalMaterial({ color: '#ffffff', envMap: env, envMapIntensity: .9, roughness: .34, clearcoat: .8, clearcoatRoughness: .12 });
  const glyph = {}, GEO = ch => glyph[ch] ||= (() => { const sh = font.generateShapes(ch, 1), g = new ExtrudeGeometry(sh, { depth: .10, bevelEnabled: true, bevelThickness: .035, bevelSize: .016, bevelSegments: small ? 4 : 7, curveSegments: small ? 8 : 14 }); g.translate(0, 0, -.05); g.computeBoundingBox(); return g; })();
  let letters = [], rowsNow = '';
  function layWord(rows, W, stretch, gap) {
    const key = rows.join('|'); if (key !== rowsNow) { rowsNow = key; word.clear(); letters = []; rows.forEach((t, row) => { let x = 0; const L = []; for (const ch of t) { if (ch === ' ') { x += .24; continue; } const m = new Mesh(GEO(ch), inkMat); m.receiveShadow = m.castShadow = true; const b = GEO(ch).boundingBox; m.userData = { x: x - b.min.x, row, w: b.max.x - b.min.x, ph: letters.length * 1.7 }; x += b.max.x - b.min.x + .035; L.push(m); letters.push(m); word.add(m); } L.forEach(m => m.userData.full = x - .035); }); }
    let y = 0; const hs = rows.map((_, r) => { const m = letters.find(l => l.userData.row === r), k = W / m.userData.full; return [k, .7 * k * stretch]; }), tot = hs.reduce((a, h) => a + h[1], 0) + gap * (rows.length - 1); y = tot / 2;
    const base = hs.map(([, h]) => { y -= h; const b = y; y -= gap; return b; });
    for (const m of letters) { const u = m.userData, k = hs[u.row][0]; u.p = [u.x * k - W / 2, base[u.row]]; u.k = k; m.scale.set(k, k * stretch, k); }
    return tot;
  }

  /* the glass: rebuilt from three numbers, so one drink can pour into the shape of the next */
  const rig = new Group(), spin = new Group(); rig.add(spin); scene.add(rig);
  const NA = small ? 48 : 72, prof = 22, gp = new Float32Array((NA + 1) * prof * 3), gn = new Float32Array(gp.length), gi = [];
  for (let i = 0; i < prof - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; gi.push(a, b, a + 1, a + 1, b, b + 1); }
  const gg = new BufferGeometry(); gg.setAttribute('position', new BufferAttribute(gp, 3)); gg.setAttribute('normal', new BufferAttribute(gn, 3)); gg.setIndex(gi);
  const glass = new Mesh(gg, glassMat(env)); glass.renderOrder = 5; glass.frustumCulled = false;
  const rimMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, uniforms: { uO: { value: 1 }, uB: { value: C('#fff') }, uB0: { value: 0 } }, vertexShader: 'varying vec3 n,v;varying float y;void main(){y=position.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying float y;uniform float uO,uB0;uniform vec3 uB;void main(){float d=abs(dot(normalize(n),normalize(v)));float f=pow(1.-d,2.4);float base=smoothstep(.17,.02,y-uB0)*(.25+.35*sin(d*9.+y*40.)*.5+.2);float ring=pow(max(0.,sin(d*14.+y*55.)),6.)*smoothstep(.17,.02,y-uB0);gl_FragColor=vec4(mix(uB*.14,uB*1.5+.25,ring*.8),min(.85,f*.74+base*.62+ring*.25)*uO);\n#include <colorspace_fragment>\n}' });
  const rim = new Mesh(gg, rimMat); rim.renderOrder = 4; rim.frustumCulled = false; spin.add(rim, glass);
  const shade = new Mesh(gg, new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); shade.castShadow = true; shade.frustumCulled = false; spin.add(shade); // only there to throw the drink's shadow on the letters
  const G = { r0: 0, r1: 0, h: 0 };
  function blow(r0, r1, h) {
    if (Math.abs(G.r0 - r0) + Math.abs(G.r1 - r1) + Math.abs(G.h - h) < 1e-5) return; Object.assign(G, { r0, r1, h }); const t = .022, P = [[0, 0], [r0 * .55, 0], [r0 - .03, .004], [r0 - .008, .018], [r0, .05]]; for (const k of [.25, .5, .75, .97]) P.push([lerp(r0, r1, k), h * k]); P.push([r1, h - .012], [r1 - t * .35, h], [r1 - t * .75, h - .002], [r1 - t, h - .014]); for (const k of [.8, .55, .3, .12]) P.push([lerp(r0, r1, k) - t, h * k]); P.push([r0 - t - .03, .135], [r0 * .6, .118], [r0 * .3, .115], [0, .115]); while (P.length < prof) P.push([0, .115]);
    for (let i = 0; i < prof; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(prof - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let j = 0; j <= NA; j++) { const q = j / NA * 6.2831853, k = (i * (NA + 1) + j) * 3; gp[k] = P[i][0] * Math.cos(q); gp[k + 1] = P[i][1] - h / 2; gp[k + 2] = P[i][0] * Math.sin(q); gn[k] = dy / l * Math.cos(q); gn[k + 1] = -dx / l; gn[k + 2] = dy / l * Math.sin(q); } }
    gg.attributes.position.needsUpdate = gg.attributes.normal.needsUpdate = true; wet();
  }

  /* the liquid: two bodies that fill the glass together, or float free as two drops */
  const LU = { uR0: { value: .3 }, uR1: { value: .4 }, uH: { value: 1.5 }, uApart: { value: 0 }, uT: { value: 0 }, c0: { value: C('#fff') }, c1: { value: C('#fff') }, c2: { value: C('#fff') }, c3: { value: C('#fff') }, uSt: { value: new Vector3(.3, .5, .8) }, uSw: { value: 0 }, uFill: { value: 1 } };
  const seg = small ? 56 : 88, lg = new PlaneGeometry(1, 1, seg, seg); { const x = lg.index.array; for (let i = 0; i < x.length; i += 3) { const q = x[i]; x[i] = x[i + 1]; x[i + 1] = q; } } // faces outwards once rolled into a drop
  const drop = (a, b, own, off, size) => {
    const u = { ...LU, uAB: { value: new Vector2(a, b) }, uOwn: own, uOff: { value: off }, uSize: size };
    const m = new MeshPhysicalMaterial({ envMap: env, envMapIntensity: .8, roughness: .3, specularIntensity: .25, clearcoat: .35, clearcoatRoughness: .06 });
    m.onBeforeCompile = s => { { const { o, ...v } = u; Object.assign(s.uniforms, v); }
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform float uR0,uR1,uH,uApart,uT,uSize,uFill;uniform vec2 uAB;uniform vec3 uOff;varying float vH;varying vec3 vO;${NOISE}
vec3 body(vec2 q){float a=q.x*6.2831853,t=q.y;
 float k=smoothstep(.0,.16,t)*smoothstep(0.,.16,1.-t);float y=mix(uAB.x,uAB.y,smoothstep(.10,.90,t));float r=(mix(uR0,uR1,y)-.026)*sin(min(1.,min(t,1.-t)/.14)*1.5707963);
 y=min(y,uFill);r=min(r,mix(uR0,uR1,y)-.026);vec3 A=vec3(r*cos(a),y*uH-uH*.5+.13*(1.-y),r*sin(a));
 float f=t*3.1415927;vec3 n=vec3(sin(f)*cos(a),-cos(f),sin(f)*sin(a));float w=vn(n*1.7+vec3(0.,uT*.55,uSize*9.))*.5+vn(n*3.2+uT*.4)*.18;
 vec3 B=uOff+n*uSize*(.78+w*.62);
 float e=clamp(uApart*1.25-.25*t,0.,1.);e=e*e*(3.-2.*e);vec3 p=mix(A,B,e);float tw=sin(e*3.1415927)*1.6*(t-.5);return vec3(p.x*cos(tw)-p.z*sin(tw),p.y,p.x*sin(tw)+p.z*cos(tw));}`)
        .replace('#include <beginnormal_vertex>', `vec2 qq=vec2(uv.x,clamp(uv.y,.002,.998));vec3 p0=body(qq);vec3 pu=body(qq+vec2(.004,0.))-p0,pv=body(qq+vec2(0.,uv.y>.99?-.004:.004))-p0;vec3 objectNormal=normalize(cross(pv,pu))*(uv.y>.99?-1.:1.);if(uv.y<.012)objectNormal=vec3(0.,-1.,0.);if(uv.y>.988)objectNormal=vec3(0.,1.,0.);`)
        .replace('#include <begin_vertex>', 'vec3 transformed=p0;vH=mix(uAB.x,uAB.y,smoothstep(.10,.90,uv.y));vO=vec3(cos(uv.x*6.2831853),vH*3.,sin(uv.x*6.2831853));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 c0,c1,c2,c3,uSt,uOwn;uniform float uApart,uSw,uT;varying float vH;varying vec3 vO;${NOISE}`)
        .replace('#include <color_fragment>', `vec3 q=vO*vec3(1.5,.55,1.5)+vec3(0.,uSw,0.);vec3 q1=q+1.9*vec3(fb(q*1.2+uSw*.3),fb(q*1.2+4.7)*.6,fb(q*1.2+9.1))-.95;float w=fb(q1*1.5)-.5;float w2=fb(q1*vec3(3.4,1.6,3.4)+5.)-.5;float mid=smoothstep(.05,.30,vH)*smoothstep(1.02,.72,vH);float y=vH+(w*.95+w2*.42)*mid+w*.12;
vec3 cc=mix(c0,c1,smoothstep(uSt.x-.07,uSt.x+.05,y));cc=mix(cc,c2,smoothstep(uSt.y-.06,uSt.y+.07,y));cc=mix(cc,c3,smoothstep(uSt.z-.13,uSt.z+.10,y));
// ice pressed against the inside of the glass: tilted blocks, pale in the middle, dark at the edge
float gA=atan(vO.z,vO.x),wh=1.-smoothstep(.05,.5,uApart);vec2 g=vec2(gA*1.115,vH*3.9);g.x+=floor(g.y)*.43;vec2 id=floor(g),gf=fract(g)-.5;id.x=mod(id.x,7.);float rn=h3(vec3(id,3.)),an=(rn-.5)*1.5;gf=mat2(cos(an),-sin(an),sin(an),cos(an))*(gf+vec2(rn-.5,h3(vec3(id,8.))-.5)*.22);vec2 bx=abs(gf)-(.20+.09*h3(vec3(id,5.)));float dI=length(max(bx,0.))+min(max(bx.x,bx.y),0.)-.07+.03*w2;
float on=step(.30,rn)*smoothstep(.36,.52,vH)*wh;float inI=smoothstep(.02,-.05,dI)*on,edI=smoothstep(.05,.0,abs(dI+.01))*on;cc=mix(cc,cc*.62+c1*.30,inI*(.55+.5*w));cc=mix(cc,cc*.52,edI*.55);
// thin crema and bubbles where the drink meets the air
float top=smoothstep(.835,.858,vH)*wh;float bub=smoothstep(.62,.80,vn(vO*vec3(26.,9.,26.)));cc=mix(cc,mix(c2,c1,.45+.4*bub),top*.75);
diffuseColor.rgb=mix(cc,uOwn,smoothstep(.15,.9,uApart));`).replace('#include <emissivemap_fragment>','float fr=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*(.40-.34*fr);diffuseColor.rgb*=1.-.55*pow(fr,1.6)*(1.-smoothstep(.1,.6,uApart));'); };
    m.customProgramCacheKey = () => 'liquid'; const o = new Mesh(lg, m); o.frustumCulled = false; spin.add(o); u.o = o; return u;
  };
  const milk = { value: C('#fff') }, brew = { value: C('#000') }, sz1 = { value: .46 }, sz2 = { value: .5 };
  const D1 = drop(0, .50, milk, new Vector3(-.62, -.52, .1), sz1), D2 = drop(.49, .86, brew, new Vector3(.55, .42, .15), sz2);

  /* ice */
  const iceMat = new MeshPhysicalMaterial({ envMap: env, envMapIntensity: 1.2, roughness: .10, ...(small ? { transparent: true, opacity: .62 } : { transmission: .82, thickness: .30 }), ior: 1.31, color: '#eef3f4', attenuationDistance: 1.2, attenuationColor: '#e9f4f6', clearcoat: 1, clearcoatRoughness: .05 });
  const ig = new RoundedBoxGeometry(.27, .27, .27, small ? 3 : 5, .05); { const p = ig.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .05 * Math.sin(v.x * 19 + v.y * 7) + .05 * Math.sin(v.y * 17 + v.z * 13); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } ig.computeVertexNormals(); }
  const ice = Array.from({ length: 7 }, (_, i) => { const m = new Mesh(ig, iceMat), a = i * 2.4; m.userData = { a, in: [i ? .205 * Math.cos(a) : 0, (i * .37 % 1) * .13 - .05, i ? .205 * Math.sin(a) : 0], out: [1.05 * Math.cos(a + .5) + .05, .95 * Math.sin(a * 1.7 + 1.1), .55 * Math.sin(a) + .25], e: new Euler(i * 1.3, i * 2.1, i * .7) }; spin.add(m); return m; });

  /* cold water on the outside of the glass */
  const N = small ? 150 : 340, dew = new InstancedMesh(new SphereGeometry(1, 10, 6), new MeshPhysicalMaterial({ color: '#ffffff', envMap: env, envMapIntensity: 1.6, roughness: 0, metalness: 0, transparent: true, opacity: .42, depthWrite: false }), N), seeds = Array.from({ length: N }, () => [Math.random() * 6.283, .04 + Math.random() * .84, .003 + .012 * Math.random() ** 4]); dew.renderOrder = 6; dew.frustumCulled = false; spin.add(dew);
  const M4 = new Matrix4(), QQ = new Quaternion(), V1 = new Vector3(), V2 = new Vector3(), UP = new Vector3(0, 0, 1);
  function wet() { seeds.forEach(([a, t, s], i) => { const r = lerp(G.r0, G.r1, t) + s * .15; V1.set(Math.cos(a) * r, t * G.h - G.h / 2, Math.sin(a) * r); QQ.setFromUnitVectors(UP, V2.set(Math.cos(a), 0, Math.sin(a))); dew.setMatrixAt(i, M4.compose(V1, QQ, V2.set(s, s * 1.25, s * .6))); }); dew.instanceMatrix.needsUpdate = true; }

  /* the same glass drawn as lines, for loading */
  const wp = []; { const R = t => lerp(DRINKS.latte.r0, DRINKS.latte.r1, t), H = DRINKS.latte.h, pt = (a, t) => [Math.cos(a) * R(t), t * H - H / 2, Math.sin(a) * R(t)], n = 28; for (let i = 0; i <= 14; i++) for (let j = 0; j < n; j++) { const a = j / n * 6.28319, b = (j + 1) / n * 6.28319; wp.push(...pt(a, i / 14), ...pt(b, i / 14)); if (i < 14) wp.push(...pt(a, i / 14), ...pt(a, (i + 1) / 14)); } }
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(new Float32Array(wp), 3)); const wire = new LineSegments(wg, new LineBasicMaterial({ color: '#ff86b3', transparent: true, depthWrite: false })); wire.renderOrder = 7; spin.add(wire);

  /* what sits in the glass: a straw, or a slice of orange */
  const straw = new Mesh(new CylinderGeometry(.034, .034, 2.05, 24, 1, true), new MeshPhysicalMaterial({ color: '#1b1c20', envMap: env, roughness: .25, clearcoat: 1, side: DoubleSide })); spin.add(straw);
  const orange = new Group(); { const peel = new Mesh(new CylinderGeometry(.33, .33, .06, 64), new MeshPhysicalMaterial({ color: '#f07a12', envMap: env, roughness: .42, clearcoat: .4 })), pith = new Mesh(new CylinderGeometry(.302, .302, .064, 64), new MeshStandardMaterial({ color: '#ffe9bd', envMap: env, roughness: .6 })); orange.add(peel, pith); const fm = new MeshPhysicalMaterial({ color: '#ff9a1f', envMap: env, roughness: .12, clearcoat: 1, clearcoatRoughness: .1 }); for (let k = 0; k < 9; k++) { const w = new Mesh(new CylinderGeometry(.262, .262, .072, 8, 1, false, .05, .698 - .10), fm); w.rotation.y = k * .698; w.position.set(Math.sin(k * .698 + .35) * .022, 0, Math.cos(k * .698 + .35) * .022); orange.add(w); } orange.rotation.x = Math.PI / 2; } const slice = new Group(); slice.add(orange); spin.add(slice);

  /* coffee beans */
  const bg = new SphereGeometry(1, small ? 18 : 28, small ? 14 : 22); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = z > 0 ? z * .62 : z * .95, cr = z > 0 ? .30 * Math.exp(-(((x - .10 * Math.sin(y * 2.6)) / .10) ** 2)) * (1 - y * y) : 0; p.setXYZ(i, x * .70, y, f * .62 - cr); } bg.computeVertexNormals(); }
  const NB = small ? 16 : 30, beanMat = new MeshPhysicalMaterial({ color: '#4a2412', envMap: env, envMapIntensity: .8, roughness: .38, clearcoat: .5, clearcoatRoughness: .3 }), beans = new InstancedMesh(bg, beanMat, NB), bs = Array.from({ length: NB }, (_, i) => { const a = i * 2.399, r = 1.0 + (i % 5) * .30; return { a, r, y: -1.7 + 3.4 * ((i * .618) % 1), z: -.9 + 2.6 * ((i * .381) % 1), s: .075 + .05 * ((i * .73) % 1), w: .3 + ((i * .47) % 1) }; }); beans.frustumCulled = false; beans.castShadow = true; scene.add(beans);

  /* solid food, added when its file arrives */
  const food = {}; function addFood(name, parts) { const g = new Group(); g.visible = false; for (const [n, L] of parts) { const q = new Group(); for (const e of L) { const m = new Mesh(e.g, dishMat(name, e.m, env)); if (e.m === 'glass') m.renderOrder = 5; q.add(m); } q.name = n; g.add(q); } food[name] = g; scene.add(g); }

  const col = new Color(), E1 = new Euler();
  /* k: everything the page wants to see this frame */
  function draw(k, t) {
    const a = DRINKS[k.from], b = DRINKS[k.to], m = k.mix; blow(lerp(a.r0, b.r0, m), lerp(a.r1, b.r1, m), lerp(a.h, b.h, m));
    LU.uR0.value = G.r0; LU.uR1.value = G.r1; LU.uH.value = G.h; LU.uApart.value = k.apart; LU.uT.value = t; LU.uSw.value = k.turn * .15 + t * .02;
    for (let i = 0; i < 4; i++) LU['c' + i].value.set(a.c[i]).lerp(col.set(b.c[i]), m); LU.uSt.value.set(...a.s.map((s, i) => lerp(s, b.s[i], m))); milk.value.set(a.a).lerp(col.set(b.a), m); brew.value.set(a.b).lerp(col.set(b.b), m); iceMat.attenuationColor.set(a.ice).lerp(col.set(b.ice), m);
    rig.visible = k.drink > .002; rig.position.set(k.x, k.y + Math.sin(t * .8) * .03, k.z); rig.scale.setScalar(k.size * k.drink); rig.rotation.set(k.tiltX + .20 * (1 - k.apart), 0, k.tiltZ); spin.rotation.y = k.turn;
    const ap = k.apart, sm = smoothstep(ap, 0, 1); glass.position.y = rim.position.y = dew.position.y = 0; const g0 = (1 - smoothstep(ap, 0, .45)) * k.solid; LU.uFill.value = k.fill; D1.o.visible = k.fill > .01; D2.o.visible = k.fill > .5; wire.visible = k.solid < .99; wire.material.opacity = (1 - k.solid) * .75; for (const q of ice) q.visible = k.solid > .02; glass.scale.setScalar(1 + ap * .35); rim.scale.copy(glass.scale); shade.visible = g0 > .5 && k.word > .001; renderer.shadowMap.autoUpdate = k.word > .001; dew.scale.copy(glass.scale); glass.material.envMapIntensity = .85 * g0; glass.visible = rim.visible = dew.visible = g0 > .01; rimMat.uniforms.uO.value = g0; rimMat.uniforms.uB.value.copy(k.bgA); rimMat.uniforms.uB0.value = -G.h / 2; dew.material.opacity = .42 * g0;
    for (const q of ice) { const u = q.userData, top = G.h * .5 - .18; q.position.set(lerp(u.in[0], u.out[0], sm), lerp(top + u.in[1], u.out[1], sm) + Math.sin(t * .9 + u.a) * .05 * sm, lerp(u.in[2], u.out[2], sm)); q.rotation.set(u.e.x + sm * (1.2 + t * .18), u.e.y + sm * (.8 + t * .22), u.e.z); q.scale.setScalar(lerp(G.r1 / .42 * .98, 1.12, sm) * k.solid); }
    const st = k.straw, so = k.slice; straw.visible = st > .01; straw.position.set(.10 + ap * .25, G.h * -.5 + 1.10 + ap * 1.3 + (1 - st) * 2.4, .02); straw.rotation.set(.05, 0, -.13); slice.visible = so > .01; slice.position.set(G.r1 * .92, G.h * .5 + .10 + ap * .7 + (1 - so) * 1.8, .02); slice.rotation.set(0, .35 + (1 - so) * 3, -.25); slice.scale.setScalar(Math.max(.001, so));
    beans.visible = k.beans > .005; beanMat.color.set(k.bean || '#4a2412'); bs.forEach((q, i) => { const o = q.a + t * .05 * q.w + k.turn * .10, r = q.r * lerp(.2, 1, k.beans) * k.spread; V1.set(Math.cos(o) * r + k.x * .6, q.y * lerp(.4, 1, k.beans) + Math.sin(t * .6 + q.a) * .06 + k.rise * q.w, q.z * lerp(.3, 1, k.beans)); QQ.setFromEuler(E1.set(q.a + t * .25 * q.w, q.a * 2 + t * .2, q.a * 3 + k.turn * .4)); beans.setMatrixAt(i, M4.compose(V1, QQ, V2.setScalar(q.s * k.beans * (1 + Math.max(0, q.z) * .35)))); }); beans.instanceMatrix.needsUpdate = true;
    word.visible = k.word > .001; for (const l of letters) { const u = l.userData, w = 1 - k.word, d = Math.sin(t * .7 + u.ph) * .012, cx = u.p[0] + u.w * u.k / 2, near = Math.exp(-((cx - k.px) ** 2 + (u.p[1] + k.wordY + .4 - k.py) ** 2) * .9), out = u.row % 2 ? -1 : 1, late = clamp(w * 1.6 - (u.x * u.k / 12), 0, 1), v = k.vel * (.5 + .5 * Math.sin(u.ph));
      l.position.set(u.p[0], u.p[1] + k.wordY + d * u.k + out * late * late * 6 + v * .5, -1.3 + near * .55 - late * 1.5); l.rotation.set(late * out * -1.3 + (k.py - u.p[1] - k.wordY) * near * -.25 + k.my * .05 + v * .5, Math.sin(t * .5 + u.ph) * .03 + k.mx * .08 + (k.px - cx) * near * .3, v * .12); }
    inkMat.color.set(k.ink); back.uT.value = t; back.uS.value = k.flow; back.uHole.value = k.hole; back.uA.value.copy(k.bgA); back.uB.value.copy(k.bgB); backdrop.visible = k.hole < 3.2;
    cam.position.set(k.mx * .22, k.my * .16, 11); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  }
  const size = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); back.uAs.value = w / h; const vh = 2 * 12.3 * Math.tan(13 * Math.PI / 180); return { vh, vw: vh * w / h, near: 2 * 11 * Math.tan(13 * Math.PI / 180) }; };
  function free() { const seen = new Set(); scene.traverse(o => { for (const q of [o.geometry, o.material]) if (q && !seen.has(q)) { seen.add(q); q.dispose(); } o.isInstancedMesh && o.dispose(); }); env.dispose(); }
  return { scene, cam, env, draw, size, layWord, addFood, food, free, back, rig };
}
