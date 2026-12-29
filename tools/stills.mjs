// Photographs the site's own 3D for phones that can't run it -> pages/site/stills. After changing a scene: node tools/stills.mjs
import { chromium } from 'playwright-core'; import { spawn } from 'child_process'; import fs from 'fs';
const O = 'pages/site/stills/'; fs.mkdirSync(O, { recursive: true });
const sv = spawn('node', ['tools/serve.mjs'], { env: { ...process.env, PORT: 5198 } }); await new Promise(r => setTimeout(r, 700));
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2400,0'] }), p = await (await b.newContext({ viewport: { width: 800, height: 1000 } })).newPage();
const save = async n => {
  await p.addStyleTag({ content: 'header,main,#step,#spots,#drop{opacity:0!important;transition:none!important}' }); await p.waitForTimeout(200); const png = (await p.screenshot()).toString('base64');
  const w = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .78).split(',')[1]; }, png);
  fs.writeFileSync(O + n + '.webp', Buffer.from(w, 'base64'));
};
const open = async u => { await p.goto('http://localhost:5198/site/' + u); await p.waitForSelector('html.ready', { timeout: 60000 }); if (await p.isVisible('#hush')) await p.click('#hush', { timeout: 2000 }).catch(() => {}); await p.waitForTimeout(6000); };
await open('');
for (const [i, q] of [0, 1, 2, 3.3, 4.2, 5.35, 6.4, 7.2, 8.2, 9.2, 10].entries()) { await p.evaluate(q => { const s = [...document.querySelectorAll('main>section')], i = Math.floor(q); scrollTo(0, s[i].offsetTop + (q - i) * s[i].offsetHeight); }, q); await p.waitForTimeout(1800); await save('home' + i); }
for (const k of ['menu', 'inside', 'coffee', 'garden', 'nights', 'book', 'find', 'secret']) { await open(k + '/'); await save(k); }
await b.close(); sv.kill(); console.log(fs.readdirSync(O).length, 'stills');
