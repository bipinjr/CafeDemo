// The opening: real footage, drawn frame by frame as you scroll. The name stands behind the glass and bends through it.
// Frames, cut-out and far background are made by tools/film.py.
import * as ui from './ui.js';
const $ = s => document.querySelector(s), root = document.documentElement, BASE = new URL(root.dataset.base, location.href).href, canvas = $('#gl'), DIR = BASE + 'film/', N = 56;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hover = matchMedia('(hover:hover)').matches, net = navigator.connection || {};
const small = () => innerWidth / innerHeight < .85, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const slow = calm || net.saveData || /2g|3g/.test(net.effectiveType || '') || navigator.deviceMemory < 2; // these get one still, not 56 frames
const tag = innerWidth < 700 ? 's' : 'l', pic = i => `${DIR}${tag}${String(i).padStart(2, '0')}.webp`;

/* where the glass stands: scroll, frame height in screen heights, glass across and down the screen, point of the picture held there */
const SHOT = () => small()
  ? [[0, 1.08, .5, .60, .508, .594], [.22, 1.2, .5, .56, .508, .56], [.46, 1.6, .5, .36, .50, .47], [.70, 2.0, .5, .38, .52, .66], [.88, .98, .5, .40, .508, .594], [1, 1.03, .5, .40, .508, .594]]
  : [[0, 1.26, .5, .60, .508, .594], [.22, 1.4, .5, .56, .508, .56], [.46, 2.3, .70, .50, .50, .48], [.70, 2.5, .31, .50, .52, .68], [.88, 1.22, .70, .54, .508, .594], [1, 1.28, .70, .54, .508, .594]];
const FS = `precision highp float;varying vec2 v;uniform vec2 res,org,siz,tilt;uniform vec4 name;uniform float mixf,show,t,foot,open;uniform sampler2D a,b,mask,far,type;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 px=vec2(v.x,1.-v.y)*res,uv=(px-org)/siz;
 float near=texture2D(mask,clamp(uv,0.,1.)).r;vec2 q=uv-tilt*(near-.35);           // near things move more than far ones
 vec2 c=clamp(q,.002,.998);vec3 m=texture2D(mask,c).rgb;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)m=vec3(0.);
 vec3 f=mix(texture2D(a,c).rgb,texture2D(b,c).rgb,mixf),w=texture2D(far,clamp(vec2((q.x+1.)/3.,q.y),.002,.998)).rgb;
 float in_=smoothstep(0.,.17,q.x)*(1.-smoothstep(.84,1.,q.x))*(1.-smoothstep(.93,1.,q.y))*smoothstep(-.0,.05,q.y);f=mix(w*.8,f,max(in_,m.b));
 float l=dot(f,vec3(.3,.6,.1));vec3 back=mix(f,l*vec3(1.08,.98,.88),.55)*mix(.62,.9,1.-show*.9);back+=vec3(.012,.008,.005);
 float n=clamp((q.x-.508)/.319,-1.,1.),bend=m.b*sign(n)*pow(abs(n),5.)*.05;          // straight in the middle, squeezed at the walls
 vec2 s=(px-name.xy)/name.zw-vec2(bend*siz.x/name.z,0.)-tilt*.12*siz/name.zw;float ty=(s.x<0.||s.x>1.||s.y<0.||s.y>1.)?0.:texture2D(type,s).a;ty*=show;
 float crema=smoothstep(.10,.24,f.r-f.b)*m.b,shine=smoothstep(.55,.9,l)*m.b,hide=max(max(m.g,crema),shine*.55);
 vec3 col=mix(back,f*1.04,m.b);vec3 ink=vec3(.955,.905,.82)*mix(1.,.80+.25*l,m.b);col=mix(col,ink,ty*(1.-hide));
 col*=1.-.55*smoothstep(.35,1.05,length((v-.5)*vec2(1.05,1.)));col*=1.-foot*smoothstep(.98-foot*.44,.98-foot*.1,px.y/res.y);
 col+=(h(px+fract(t)*91.)-.5)*.028;gl_FragColor=vec4(col*open,1.);}`;

let have = 0, gl, U, name, W, H, dpr, p = 0, inn = 0, coming = false, last = 0; const m = { x: 0, y: 0, tx: 0, ty: 0 }, blobs = [], ready = new Map(), up = {};
const tex = (unit, src) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); if (src) fill(unit, src); return t; };
const fill = (unit, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.blob(); };

function setup(mask, far) {
  gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no graphics');
  const P = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(P, o); }
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P) || 'shader'); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const k of ['res', 'org', 'siz', 'tilt', 'name', 'mixf', 'show', 't', 'foot', 'open', 'a', 'b', 'mask', 'far', 'type']) U[k] = gl.getUniformLocation(P, k);
  ['a', 'b', 'mask', 'far', 'type'].forEach((k, i) => gl.uniform1i(U[k], i)); tex(0); tex(1); tex(2, mask); tex(3, far); tex(4); up.a = up.b = -1; size();
}
/* the name is drawn once per screen size, then handed to the graphics chip */
function size() {
  dpr = Math.min(devicePixelRatio, small() ? 2 : 1.75); W = innerWidth; H = canvas.clientHeight || innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
  const c = document.createElement('canvas'), x = c.getContext('2d'), rows = small() ? ['TALE &', 'TUMBLER'] : ['TALE & TUMBLER'], font = s => `800 ${s}px "Funnel Display","Arial Black",sans-serif`;
  x.font = font(100); if ('letterSpacing' in x) x.letterSpacing = '-3px'; const s = 100 * W * (small() ? .87 : .93) / x.measureText(rows.at(-1)).width, cap = s * .7, lead = s * .86; c.width = W * dpr; c.height = (cap + lead * (rows.length - 1) + s * .2) * dpr; x.scale(dpr, dpr); x.font = font(s); if ('letterSpacing' in x) x.letterSpacing = `${-s * .03}px`; x.textAlign = 'center'; x.fillStyle = '#fff'; rows.forEach((r, i) => x.fillText(r, W / 2 - s * .015, cap + s * .06 + lead * i)); fill(4, c);
  const k = SHOT()[0], fh = k[1] * H, mid = k[3] * H + (.428 - k[5]) * fh; name = { w: W, h: c.height / dpr, x: 0, y: mid - cap / 2 - s * .06 - lead * (rows.length - 1), k0: k };
}
/* only the pictures near where you are stay unpacked, so a phone never holds all of them */
function want(i) {
  for (const [k, b] of ready) if (Math.abs(k - i) > 7) { b.close?.(); ready.delete(k); }
  for (const j of [i, i + 1, i - 1, i + 2, i + 3, i - 2, i + 4]) if (blobs[j] && !ready.has(j)) { ready.set(j, {}); createImageBitmap(blobs[j]).then(b => ready.has(j) ? ready.set(j, b) : b.close()).catch(() => ready.delete(j)); }
}
const put = (unit, k, i) => { const b = ready.get(i); if (up[k] === i) return true; if (!b?.width) return false; fill(unit, b); up[k] = i; return true; };

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; const max = $('.film').offsetHeight - innerHeight, to = clamp(scrollY / max); p = calm ? to : lerp(p, to, 1 - Math.exp(-dt * 8)); if (Math.abs(p - to) < 1e-4) p = to;
  if (coming) inn = calm ? 1 : Math.min(1, inn + dt / 1.7); for (const e of ['x', 'y']) m[e] = lerp(m[e], m['t' + e], 1 - Math.exp(-dt * 4));
  root.classList.toggle('past', p > .16); for (const e of document.querySelectorAll('.film .line')) { const on = coming && p >= +e.dataset.a && p <= +e.dataset.b; if (on !== e.classList.contains('on')) e.classList.toggle('on', on); } ui.tick(0, 'home', null);
  if (!gl || gl.isContextLost()) return;
  if (!slow) { while (blobs[have]) have++; const f = clamp(inn * 9 + p * (N - 10), 0, have - 1), i = Math.min(have - 2, Math.floor(f)); want(i); if (put(0, 'a', i) && put(1, 'b', i + 1)) gl.uniform1f(U.mixf, f - i); }
  const K = SHOT(); let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const e = ss(p, K[i][0], K[i + 1][0]), k = K[i].map((x, j) => lerp(x, K[i + 1][j], e)), t = calm ? 0 : now / 1000;
  const breath = 1 + (calm ? 0 : Math.sin(t * .35) * .008) + (1 - ss(inn, 0, 1)) * .10, fh = k[1] * H * breath, fw = fh * .5625, ox = k[2] * W - k[4] * fw, oy = k[3] * H - k[5] * fh;
  const z = fh / (name.k0[1] * H), g = 1 + (z - 1) * .8, cx = W / 2, cy = name.y + name.h / 2, dy = (k[3] * H + (.428 - k[5]) * fh) - (name.k0[3] * H + (.428 - name.k0[5]) * name.k0[1] * H);
  gl.uniform2f(U.res, W, H); gl.uniform2f(U.org, ox, oy); gl.uniform2f(U.siz, fw, fh); gl.uniform2f(U.tilt, m.x * .030, m.y * -.018); gl.uniform4f(U.name, cx - name.w * g / 2, cy - name.h * g / 2 + dy, name.w * g, name.h * g);
  gl.uniform1f(U.show, (1 - ss(p, .10, .22)) * ss(inn, .25, .9)); gl.uniform1f(U.t, t % 10); gl.uniform1f(U.foot, small() ? .9 : .35); gl.uniform1f(U.open, .25 + .75 * ss(inn, 0, .8)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* load, count, open the door */
// the door opens after the first frames; the rest arrive in order while you look
let done = 0; const FIRST = 14, some = slow ? [N - 1] : Array.from({ length: FIRST }, (_, i) => i), total = some.length + 3, step = () => { $('#load b').textContent = Math.round(++done / total * 100); };
const come = quiet => { coming = true; root.classList.add('in'); try { sessionStorage.seen = 1; } catch {} $('#load').classList.add('off'); setTimeout(() => { $('#load').hidden = true; }, 700); if (!quiet) import('./sound.js').then(s => s.on()); };
const still = () => { gl = null; root.classList.add('still'); come(true); };
document.querySelectorAll('link[href],a[href]').forEach(e => { e.href = e.href; }); ui.start({ BASE }); ui.enter('home');
$('#come').onclick = () => come(false); $('#hush').onclick = () => come(true);
async function later() { for (let i = FIRST; i < N; i += 6) await Promise.all(Array.from({ length: Math.min(6, N - i) }, async (_, j) => { blobs[i + j] ||= await get(pic(i + j)).catch(() => get(pic(i + j))); })); }
if (slow) root.classList.add('slow');
async function boot() {
  const big = async n => createImageBitmap(await get(DIR + n + '.webp')).finally(step), font = document.fonts.load('800 80px "Funnel Display"').catch(() => {}).finally(step);
  const [mask, far] = await Promise.all([big('mask'), big('far'), Promise.race([font, new Promise(r => setTimeout(r, 2500))]), ...some.map(async i => { blobs[i] ||= await get(pic(i)); step(); })]);
  setup(mask, far); if (slow) { const b = await createImageBitmap(blobs[N - 1]); fill(0, b); fill(1, b); gl.uniform1f(U.mixf, 0); } else { want(0); while (!(ready.get(0)?.width && ready.get(1)?.width)) await new Promise(r => setTimeout(r, 16)); }
}
// phones take the graphics memory away in the background: build it again when it comes back
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); canvas.addEventListener('webglcontextrestored', () => boot().catch(still)); addEventListener('resize', () => { if (gl) size(); });
boot().then(() => { root.classList.add('ready'); requestAnimationFrame(frame); if (!slow) later().catch(e => console.warn(e)); let seen = false; try { seen = !!sessionStorage.seen; } catch {} if (seen) come(true); else $('#come').focus({ preventScroll: true }); }).catch(e => { console.warn(e); still(); requestAnimationFrame(frame); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { m.tx = e.clientX / innerWidth * 2 - 1; m.ty = 1 - e.clientY / innerHeight * 2; } });
addEventListener('deviceorientation', e => { if (e.gamma == null || hover || calm) return; m.tx = clamp(e.gamma / 28, -1, 1); m.ty = clamp((45 - e.beta) / 40, -1, 1); });
