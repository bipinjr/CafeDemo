// The cafe itself. Its light was worked out in Blender and stored, so a phone only has to look it up.
import { Scene, Group, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Mesh, Points, Vector2, Vector3, Color, TextureLoader, ImageBitmapLoader, Texture, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter, LinearFilter, DoubleSide, FrontSide, SRGBColorSpace, NoColorSpace, AdditiveBlending, SphereGeometry, PlaneGeometry, CylinderGeometry, BackSide, Sphere, WebGLRenderTarget, HalfFloatType, MathUtils } from 'three';
const { clamp, lerp } = MathUtils;
export const V = (x, y, z) => new Vector3(x, z, -y); // the model is written in floor plan metres: x, y, height
const VS = `
attribute vec2 lm;attribute vec4 tint;attribute vec4 cD;attribute vec4 cN;uniform vec4 uAcc;
varying vec2 vUv;varying vec2 vLm;varying vec3 vT;varying vec3 vN;varying vec3 vW;varying vec3 vD;varying vec3 vE;
void main(){vUv=uv;vec3 t=tint.rgb;
#ifdef PAINT
float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b));float s=(mx-mn)/max(mx,.01);if(t.r>=mx-.001&&t.b>t.g+.02)t=mix(t,mx*mix(vec3(1.),uAcc.rgb,min(1.,s/.62)),uAcc.a);
#endif
t=mix(vec3(dot(t,vec3(.3,.59,.11))),t,.86)*mix(1.,.90,step(.45,t.r-t.g));vT=t*t*(t*.305306+.6822)+t*.012522;vN=normal;vW=position;
#ifdef LM
vLm=lm;
#endif
#ifdef VC
vD=cD.rgb*cD.rgb*cD.rgb;vE=cN.rgb*cN.rgb*cN.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
const FS = `
precision highp float;
varying vec2 vUv;varying vec2 vLm;varying vec3 vT;varying vec3 vN;varying vec3 vW;varying vec3 vD;varying vec3 vE;
uniform sampler2D map,lD,lN,envD,envN,uRefl;uniform float uMix,uDay,uNight,uExp,uRough,uSpec,uMetal,uFlip,uMir;uniform vec2 uRes;uniform vec3 uCam;
vec3 cube(vec3 c){return c*c*c;}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
uniform float uT;
vec3 env(vec3 d,float lod){vec2 q=vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);vec3 e=vec3(0.);if(uMix<1.)e+=cube(textureLod(envD,q,lod).rgb)*uDay*(1.-uMix);if(uMix>0.)e+=cube(textureLod(envN,q,lod).rgb)*uNight*uMix;return e;}
void main(){
 vec3 a=vT;
#ifdef MAP
 a*=texture2D(map,vUv).rgb;
#endif
#ifdef GLOW
 vec3 col=vT*mix(DAYK,NIGHTK,uMix);
#else
 vec3 L=vec3(.4);
 #ifdef LM
 L=vec3(0.);if(uMix<1.)L+=cube(texture2D(lD,vLm).rgb)*uDay*(1.-uMix);if(uMix>0.)L+=cube(texture2D(lN,vLm).rgb)*uNight*uMix;
 #endif
 #ifdef VC
 L=mix(vD*uDay,vE*uNight,uMix);
 #endif
 {float l=dot(L,vec3(.2126,.7152,.0722));L=mix(vec3(l),L,mix(.8,.72,uMix));L*=mix(l/(l+.42)*1.36,l/(l+.10)*1.12,uMix);} // one strong light: corners are allowed to go dark, bounced colour is calmed
 vec3 N=normalize(vN),Vv=normalize(uCam-vW);if(dot(N,Vv)<0.)N=-N;
 #ifdef MAP
 {float g=dot(texture2D(map,vUv).rgb,vec3(.33));vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);N=normalize(abs(det)*N-sign(det)*(dFdx(g)*r1+dFdy(g)*r2)*BUMP);}
 #endif
 vec3 col=(a+.012)*(L+.018);
 #ifdef LEAF
 col*=1.+.25*pow(1.-abs(dot(N,Vv)),2.);
 #endif
 #ifdef SPEC
 vec3 R=reflect(-Vv,N);vec3 bmin=vec3(-1.,0.,-10.),bmax=vec3(13.,6.,3.);vec3 t1=(bmax-vW)/R,t2=(bmin-vW)/R;vec3 tm=max(t1,t2);float tt=min(min(tm.x,tm.y),tm.z);vec3 hit=vW+R*max(tt,.05)-vec3(5.2,1.6,-4.4);
 float nv=clamp(dot(N,Vv),0.,1.);float sm=.55+.75*vn(vW.xz*1.7+vW.y*2.3)*(.7+.6*vn(vW.xz*7.+vW.y*9.));float f=uMetal>.5?.8:(.04+.96*pow(1.-nv,5.)*(1.-uRough*.7));vec3 e=env(normalize(hit),uRough*8.);
 #ifdef MIRROR
 if(uMir>0.&&uFlip>0.){vec2 s=gl_FragCoord.xy/uRes+(N.xz)*.02;float rl=1.5+uRough*4.;e=mix(e,textureLod(uRefl,s,rl).rgb,uMir);f=.06+.75*pow(1.-nv,4.);}
 #endif
 float occ=clamp(dot(L,vec3(.33))*2.2,.15,1.);
 #ifdef MIRROR
 occ=mix(occ,1.,uMir);
 #endif
 col=col*(uMetal>.5?.32:1.)+e*f*occ*sm*(uMetal>.5?a*1.5:vec3(uSpec));
 #endif
#endif
 if(uFlip<0.){gl_FragColor=vec4(min(col,vec3(8.)),1.);return;}
 gl_FragColor=vec4(col*uExp,1.);
 #include <tonemapping_fragment>
 float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=clamp(mix(vec3(l),gl_FragColor.rgb,.98),0.,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.42);
 vec2 vg=gl_FragCoord.xy/uRes-.5;gl_FragColor.rgb*=1.-.42*dot(vg,vg);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(hh(floor(gl_FragCoord.xy)+fract(uT*7.)*91.)-.5)*.028;
}`;
const SP = { cement: [.18, 1], tile: [.14, 1.1], terrazzo: [.24, 1], ash: [.44, .8], gloss: [.14, 1.1], steel: [.24, 1, 1], mboard: [.4, .8], plain: [.6, .5] };
const BUMP = { cement: '.0', conc: '.012', paver: '.02', tile: '.004', ash: '.004', terrazzo: '.0', fabric: '.012', mboard: '.0' };

export function makeWorld(renderer, base, { small }) {
  const scene = new Scene(), root = new Group(), cam = new PerspectiveCamera(45, 1, .05, 90); scene.add(root);
  const U = { uMix: { value: 0 }, uDay: { value: 6 }, uNight: { value: 3 }, uExp: { value: 1 }, envD: { value: null }, envN: { value: null }, uAcc: { value: new Vector2() }, uRefl: { value: null }, uRes: { value: new Vector2(1, 1) }, uFlip: { value: 1 }, uMir: { value: small ? 0 : 1 }, uCam: { value: new Vector3() }, uT: { value: 0 }, uAcc4: null };
  U.uAcc = { value: { x: 1, y: 1, z: 1, w: 0, isVector4: true } }; delete U.uAcc4;
  const textures = [], meshes = [], floors = []; let H = null, dead = false, refl = null;
  // pictures are made smaller on the way in on phones: this is what used to run them out of memory
  const tex = async (n, o = {}) => { const r = await fetch(`${base}${n}.webp`); if (!r.ok) throw Error(n); const b = await r.blob(), max = small ? (o.lin ? 1024 : 512) : 2048; let im = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (im.width > max) { const s = await createImageBitmap(im, { resizeWidth: max, resizeHeight: Math.round(im.height * max / im.width), resizeQuality: 'high' }); im.close(); im = s; }
    const t = new Texture(im); t.flipY = false; t.colorSpace = o.lin ? NoColorSpace : SRGBColorSpace; t.wrapS = t.wrapT = o.clamp ? ClampToEdgeWrapping : RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = o.lin ? 1 : small ? 2 : 8; t.needsUpdate = true; t.onUpdate = () => { im.close(); t.onUpdate = null; }; textures.push(t); return t; };
  const made = {};
  function material(m, g, T) {
    if (made[g + m]) return made[g + m]; const d = {}, u = { ...U }, s = SP[m]; if (T[m]) { d.MAP = 1; d.BUMP = BUMP[m] || '.0'; u.map = { value: T[m] }; }
    if (g === 'A' || g === 'F') { d.LM = 1; u.lD = { value: T[g + 'D'] }; u.lN = { value: T[g + 'N'] }; } if (g === 'V') d.VC = 1; if (m === 'leaf') d.LEAF = 1; else d.PAINT = 1; if (m === 'neon' || m === 'bulb') { d.GLOW = 1; d.DAYK = m === 'neon' ? '1.05' : '1.6'; d.NIGHTK = m === 'neon' ? '4.6' : '9.'; }
    if (s) { d.SPEC = 1; u.uRough = { value: s[0] }; u.uSpec = { value: s[1] }; u.uMetal = { value: s[2] || 0 }; } if (m === 'cement') d.MIRROR = 1;
    return made[g + m] = new ShaderMaterial({ defines: d, uniforms: u, vertexShader: VS, fragmentShader: FS, side: g === 'V' || g === 'B' ? DoubleSide : FrontSide });
  }
  const sheen = new ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertexShader: 'varying vec3 n,w;void main(){n=normal;w=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec3 n,w;uniform vec3 uCam;uniform sampler2D envD,envN;uniform float uMix,uDay,uNight,uExp;vec3 cube(vec3 c){return c*c*c;}
void main(){vec3 N=normalize(n),v=normalize(uCam-w);if(dot(N,v)<0.)N=-N;vec3 d=reflect(-v,N);vec2 q=vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);vec3 e=mix(cube(textureLod(envD,q,1.).rgb)*uDay,cube(textureLod(envN,q,1.).rgb)*uNight,uMix);float f=.04+.8*pow(1.-max(dot(N,v),0.),4.);gl_FragColor=vec4(e*f*uExp*.8,1.);gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.33)))*.35,gl_FragColor.rgb,uMix);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  async function load(step = () => {}) {
    const names = ['cement', 'conc', 'paver', 'tile', 'ash', 'terrazzo', 'fabric', 'mboard'], T = {}, tick = p => p.then(v => (step(), v));
    const [hd, B] = await Promise.all([tick(fetch(base + 'cafe.json').then(r => r.json())), tick(fetch(base + 'cafe.bin').then(r => { if (!r.ok) throw Error('cafe'); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }))]);
    for (const n of names) T[n] = await tick(tex(n, { clamp: n === 'mboard' })); // one at a time keeps the peak low
    for (const [k, m] of [['D', 'day'], ['N', 'night']]) { for (const g of 'AF') T[g + k] = await tick(tex(`${g}_${m}`, { lin: 1, clamp: 1 })); U['env' + k].value = await tick(tex('env_' + m, { lin: 1 })); }
    if (dead) return free(); H = hd; U.uDay.value = H.max.day; U.uNight.value = H.max.night;
    const get = (A, [o, n], k) => { const w = A.BYTES_PER_ELEMENT, src = new Uint8Array(B, o, n * w), UA = w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array, out = new UA(n), m = n / k; let i = 0; for (let c = 0; c < k; c++) { let v = 0; for (let r = 0; r < m; r++, i++) { let d = src[i]; if (w > 1) d |= src[i + n] << 8; if (w > 2) d |= src[i + 2 * n] << 16 | src[i + 3 * n] << 24; v += d; out[r * k + c] = v; } } return A === UA ? out : new A(out.buffer); };
    const at = (A, r, k, norm) => new BufferAttribute(get(A, r, k), k, norm), sc = [0, 1, 2].map(i => H.hi[i] - H.lo[i]);
    for (const e of H.meshes) {
      if (e.g === 'S' || e.g === 'X') continue; const g = new BufferGeometry(), q = get(Uint16Array, e.pos, 4), P = new Float32Array(e.n * 3); for (let i = 0; i < e.n; i++) for (let c = 0; c < 3; c++) P[i * 3 + c] = H.lo[c] + q[i * 4 + c] / 65535 * sc[c];
      g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', at(Int8Array, e.nor, 4, true)); const uq = get(Int16Array, e.uv, 2), uf = new Float32Array(uq.length); for (let i = 0; i < uq.length; i++) uf[i] = uq[i] / 1024; g.setAttribute('uv', new BufferAttribute(uf, 2)); g.setAttribute('tint', at(Uint8Array, e.tint, 4, true));
      if (e.lm) g.setAttribute('lm', at(Uint16Array, e.lm, 2, true)); if (e.day) { g.setAttribute('cD', at(Uint8Array, e.day, 4, true)); g.setAttribute('cN', at(Uint8Array, e.night, 4, true)); }
      g.setIndex(at(e.i32 ? Uint32Array : Uint16Array, e.idx, 1)); g.boundingSphere = new Sphere(new Vector3(...e.c), e.r);
      const m = new Mesh(g, e.g === 'G' ? sheen : material(e.m, e.g, T)); if (e.g === 'G') m.renderOrder = 6; m.matrixAutoUpdate = false; m.userData.c = g.boundingSphere.center; if (e.m === 'cement' || e.m === 'paver') { floors.push(m); m.renderOrder = 2; } root.add(m); meshes.push(m);
    }
    // window glass
    const pane = (w, h, x, y, z, ry) => { const g = new PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); const m = new Mesh(g, sheen); m.renderOrder = 7; root.add(m); };
    pane(4.33, 3.36, 2.17, 1.7, 0); pane(6.5, 3.36, 9.75, 1.7, 0); pane(10, 3.36, 13, 1.7, -5, Math.PI / 2); pane(3.8, 3.36, 11.1, 1.7, -10);
    extras();
  }
  let petals, halo;
  function extras() {
    const sky = new Mesh(new SphereGeometry(70, 24, 16), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `varying vec3 p;uniform float uMix,uT;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
float nz(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(p);float y=n.y;vec3 d=mix(vec3(.93,.93,.91),vec3(.58,.74,.90),smoothstep(.02,.8,y));
float a=atan(n.x,-n.z);
// the street outside: hazy flats, a row of rain trees with their trunks, a compound wall and the road. All drawn here, nothing real.
for(int k=0;k<3;k++){float f=float(k),w=5.+f*3.;float x=a*w+f*3.7,c0=floor(x),fx=fract(x);float ht=.10+.26*h(vec2(c0,f*7.+1.))*(1.-f*.26);float inX=step(.05,fx)*step(fx,.95);vec3 b=mix(vec3(.80,.78,.74),vec3(.70,.60,.52),step(.6,h(vec2(c0,f+20.))))*(.82+.25*h(vec2(c0,f)));vec2 wv=vec2(fx*(5.+floor(h(vec2(c0,f+3.))*4.)),y*(58.-f*8.));vec2 wf=fract(wv);float win=smoothstep(.10,.38,wf.x)*smoothstep(.90,.62,wf.x)*smoothstep(.14,.44,wf.y)*smoothstep(.94,.66,wf.y);b=mix(b,mix(vec3(.24,.27,.30),vec3(.75,.80,.85),step(.82,h(floor(wv)+c0))),win*.5);b*=1.-.22*step(.72,fx);b=mix(vec3(.88,.90,.91),b,.42+.22*f);d=mix(d,b,smoothstep(.007,-.007,y-ht)*inX);}
for(int k=0;k<2;k++){float f=float(k),sc=1.+f*.75;vec2 q=vec2(a*3.4*sc+f*5.3,y*3.4*sc);float hump=.085+.075*nz(vec2(a*3.1*sc,f*9.))+.035*nz(vec2(a*9.*sc,f*3.+2.));float lf=nz(q*7.)*.62+nz(q*15.)*.38;float cr=y-hump-(lf-.5)*.075;float low=.012+.03*nz(vec2(a*8.*sc,f*5.+4.));float can=smoothstep(.020,-.018,cr)*smoothstep(low-.016,low+.018,y+(lf-.5)*.05);float gap=smoothstep(.62,.86,nz(q*11.+3.)*.7+nz(q*19.)*.3);can*=1.-gap*.85;float lit=smoothstep(.36,.66,lf)*smoothstep(-.11,.0,cr);vec3 leaf=mix(vec3(.115,.15,.085),vec3(.46,.52,.24),lit);leaf=mix(leaf,vec3(.78,.82,.80),.30-.24*f);float tx=fract(a*2.6*sc+f*.4)-.5+.05*sin(y*40.);float tk=smoothstep(.034,.012,abs(tx))*step(y,.09)*step(-.045,y);d=mix(d,vec3(.20,.17,.14)*(1.+.6*(1.-f)),tk);d=mix(d,leaf,can);}
{float wl=smoothstep(.006,-.006,y-(-.012));vec3 wall=vec3(.66,.63,.57)*(.80+.28*nz(vec2(a*22.,y*60.)))*(1.-.35*step(.96,fract(a*7.)));d=mix(d,wall,wl);float rd=smoothstep(.006,-.006,y+.062);vec3 road=vec3(.37,.36,.355)*(.82+.3*nz(vec2(a*30.,y*140.)));road=mix(road,vec3(.60),smoothstep(.007,.002,abs(y+.071)));d=mix(d,road,rd);}
vec3 g=mix(vec3(.115,.09,.19),vec3(.012,.016,.05),smoothstep(-.10,.55,y));g+=vec3(.20,.05,.14)*exp(-abs(y+.02)*9.);vec2 c=vec2(atan(n.x,n.z)*46.,y*90.);vec2 i=floor(c);float s=h(i);vec2 f=fract(c)-.5;g+=step(.985,s)*smoothstep(.12,.0,length(f))*smoothstep(.05,.3,y)*(.55+.45*sin(uT*1.4+s*400.));float wn=h(floor(vec2(a*70.,y*110.)));vec2 wf=fract(vec2(a*70.,y*110.))-.5;g+=step(.80,wn)*step(y,.06+.13*h(vec2(floor(a*9.),3.)))*smoothstep(.5,.1,length(wf))*mix(vec3(1.,.72,.40),vec3(.75,.85,1.),step(.95,wn))*.5;gl_FragColor=vec4(mix(d*d*1.35,g,uMix),1.);
#include <colorspace_fragment>
}` })); sky.renderOrder = -5; sky.frustumCulled = false; root.userData.sky = sky; scene.add(sky);
    // light spilling round the neon and the globes after dark
    const P = [], K = [], Z = [], add = (x, y, z, c, s) => { P.push(x, z, -y); K.push(...new Color(c).toArray()); Z.push(s); };
    for (const [x, y, z, r, t] of H.lamps) if (t === 'globe') add(x, y, z, '#ffb36a', r * 11); for (let i = 0; i < 7; i++) add(6.4 + i, -.14, H.sign || 3.9, '#ff2f7c', 2.6); for (let i = 0; i < 4; i++) add(.2, 1.7 + i * .5, 2.3, '#ff2f7c', 1.9);
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(K), 3)); g.setAttribute('sz', new BufferAttribute(new Float32Array(Z), 1));
    halo = new Points(g, new ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: 'attribute vec3 color;attribute float sz;varying vec3 c;uniform float uPx;void main(){c=color;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(sz*uPx/-v.z,900.);}', fragmentShader: 'varying vec3 c;uniform float uMix;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*pow(max(0.,1.-r),2.6)*.34*uMix,1.);}' })); halo.frustumCulled = false; halo.renderOrder = 8; scene.add(halo);
    const n = small ? 70 : 160, q = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { q.set([9.5 + Math.random() * 3.2, Math.random() * 4, -(3.5 + Math.random() * 6)], i * 3); s[i] = Math.random(); }
    const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(q, 3)); pg.setAttribute('sd', new BufferAttribute(s, 1));
    petals = new Points(pg, new ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: 'attribute float sd;varying float a,k;uniform float uT,uPx;void main(){vec3 p=position;float t=fract(p.y/4.-uT*(.03+.03*sd));p.y=t*4.;p.x+=sin(uT*.8+sd*40.)*.22;p.z+=cos(uT*.6+sd*70.)*.22;a=uT*(1.+sd)+sd*30.;k=smoothstep(0.,.05,t)*smoothstep(1.,.9,t);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=.055*uPx/-v.z;}', fragmentShader: 'varying float a,k;uniform float uMix;void main(){vec2 q=gl_PointCoord-.5;float c=cos(a),s=sin(a);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);q.y*=1.6+1.2*sin(a*1.3);if(length(q)>.42)discard;gl_FragColor=vec4(mix(vec3(1.,.50,.69),vec3(.62,.16,.34),uMix),k);}' })); petals.frustumCulled = false; petals.renderOrder = 9; scene.add(petals);
  }
  let W = 1, Hh = 1;
  function size(w, h, dpr) { W = w; Hh = h; cam.aspect = w / h; cam.updateProjectionMatrix(); U.uRes.value.set(w * dpr, h * dpr); if (!small) { refl?.dispose(); refl = new WebGLRenderTarget(Math.max(2, w * dpr >> 1), Math.max(2, h * dpr >> 1), { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, samples: 0 }); U.uRefl.value = refl.texture; } }
  function draw(t) {
    if (!H) return; U.uT.value = t; const k = Hh * renderer.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)); for (const p of [halo, petals]) p.material.uniforms.uPx.value = k; U.uCam.value.copy(cam.position); cam.updateMatrixWorld();
    U.uExp.value = lerp(1.0, 1.9, U.uMix.value);
    const inside = cam.position.y < 9;
    if (refl && U.uMir.value > 0 && inside) { const m0 = U.uMir.value; U.uMir.value = 0; U.uFlip.value = -1; root.scale.y = -1; root.updateMatrixWorld(true); for (const f of floors) f.visible = false; halo.visible = petals.visible = false; root.userData.sky.visible = false; renderer.setRenderTarget(refl); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); root.scale.y = 1; root.updateMatrixWorld(true); for (const f of floors) f.visible = true; halo.visible = petals.visible = root.userData.sky.visible = true; U.uFlip.value = 1; U.uMir.value = m0; }
    renderer.render(scene, cam);
  }
  function free() { dead = true; scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); textures.forEach(t => t.dispose()); refl?.dispose(); meshes.length = 0; }
  return { scene, cam, U, load, size, draw, free, get H() { return H; }, setMirror(v) { U.uMir.value = v; }, paint(c) { const a = U.uAcc.value; if (!c) { a.w = 0; return; } const q = new Color(c).getRGB({}, SRGBColorSpace), m = Math.max(q.r, q.g, q.b); Object.assign(a, { x: q.r / m, y: q.g / m, z: q.b / m, w: 1 }); } };
}
