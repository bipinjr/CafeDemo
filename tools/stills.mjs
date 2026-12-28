// Takes the site's pictures from the 3D room: node tools/stills.mjs [name ...]
// Needs ffmpeg for the webp files. Writes pages/site/img and prints where each table sits on the plan.
import { open } from './shot.mjs'; import { buildSync } from 'esbuild'; import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const OUT = 'pages/site/img/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-')), only = process.argv.slice(2);
const dev = buildSync({ entryPoints: ['pages/view/main.js'], bundle: true, format: 'esm', define: { DEV: 'true' }, write: false }).outputFiles[0].text;
// name: [width, height, stand at x,y,height, look at x,y,height, lens angle, night?]
const S = {
  'room-tall-day': [1080, 1620, [2.9, .95, 1.52], [6.4, 6.4, 1.25], 66, 0], 'room-tall-night': [1080, 1620, [2.9, .95, 1.52], [6.4, 6.4, 1.25], 66, 1],
  'room-wide-day': [1920, 1080, [2.5, .8, 1.52], [6.5, 6.0, 1.2], 52, 0], 'room-wide-night': [1920, 1080, [2.5, .8, 1.52], [6.5, 6.0, 1.2], 52, 1],
  'court': [720, 720, [9.75, 4.15, 1.52], [11.7, 6.6, 1.25], 58, 0], 'swing': [720, 720, [10.1, 2.4, 1.5], [12.6, 1.3, 1.25], 56, 0], 'counter': [720, 720, [3.6, 2.6, 1.5], [.7, 5.4, 1.3], 58, 1],
  'plan': [1080, 1404, null, null, 30, 1],
};
const PICK = ['W2', 'T1', 'D2', 'R1', 'G1', 'C1'];
fs.mkdirSync(OUT, { recursive: true });
const webp = (png, name, q = 80) => { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-quality', q, '-compression_level', '6', OUT + name + '.webp'], { shell: process.platform === 'win32' }); console.log(name, Math.round(fs.statSync(OUT + name + '.webp').size / 1024) + ' KB'); };
for (const [name, [w, h, p0, t0, fov, night]] of Object.entries(S)) {
  if (only.length && !only.includes(name)) continue;
  const { p, close } = await open('pages/view', { w: w / 2, h: h / 2, mobile: false, dpr: 2, before: pg => pg.route('**/app.js', r => r.fulfill({ contentType: 'text/javascript', body: dev })) });
  await p.addStyleTag({ content: '#stage{inset:0!important}#stage>:not(canvas),#panel,#tables{display:none!important}' });
  await p.waitForSelector('body.open', { timeout: 120000 });
  await p.evaluate(([p0, t0, fov, night]) => {
    const c = window.__cafe; c.setNight(!!night, true); dispatchEvent(new Event('resize')); if (!p0) { c.setPlan(true); c.EXP[1] = 3.1; }
    c.cam = cam => { cam.fov = fov; if (p0) { cam.up.set(0, 1, 0); cam.position.set(p0[0], p0[2], -p0[1]); cam.lookAt(t0[0], t0[2], -t0[1]); } else { cam.up.set(-1, 0, 0); cam.position.set(7.6, 25.5, -5); cam.lookAt(6.45, 0, -5); } cam.updateProjectionMatrix(); }; c.draw();
  }, [p0, t0, fov, night]);
  await p.waitForTimeout(2500); const f = path.join(tmp, name + '.png'); await p.screenshot({ path: f }); webp(f, name, name === 'plan' ? 76 : 80);
  if (!p0) {
    const at = await p.evaluate(ids => { let C; const c = window.__cafe, old = c.cam; c.cam = k => { old(k); k.updateMatrixWorld(); C = k; }; c.draw(); return new Promise(ok => setTimeout(() => ok(ids.map(id => { const t = c.tables().find(q => q.id === id), v = C.position.clone().set(t.p[0], t.p[2], -t.p[1]).project(C); return [id, t.name, t.seats, +(v.x * 50 + 50).toFixed(1), +(50 - v.y * 50).toFixed(1)]; })), 900)); }, PICK);
    console.log(JSON.stringify(at));
    for (const [id, , , x, y] of at) { // the same plan with one candle lit, cut to a square round that table
      await p.evaluate(id => { const c = window.__cafe; c.pick(c.tables().find(q => q.id === id)); c.U.uDim.value = 0; const o = c.cam; if (!c.w) { c.w = 1; c.cam = k => { o(k); c.U.uDim.value = 0; c.U.uPI.value *= 1.5; }; } }, id);
      await p.waitForTimeout(3500); const s = 176, cx = Math.max(0, Math.min(w / 2 - s, w / 200 * x - s / 2)), cy = Math.max(0, Math.min(h / 2 - s, h / 200 * y - s / 2)), r = path.join(tmp, id + '.png'); await p.screenshot({ path: r, clip: { x: cx, y: cy, width: s, height: s } }); webp(r, 'lit-' + id.toLowerCase()); console.log('   left', (cx / w * 200).toFixed(1), 'top', (cy / h * 200).toFixed(1), 'centre', ((w / 200 * x - cx) / s * 100).toFixed(0), ((h / 200 * y - cy) / s * 100).toFixed(0));
    }
  }
  await close();
}
