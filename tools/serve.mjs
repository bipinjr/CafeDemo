// small local server: npm run dev, then open the address it prints
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'pages'), port = +process.env.PORT || 5173;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.mp4': 'video/mp4', '.png': 'image/png', '.bin': 'application/octet-stream' };
const pages = () => fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'index.html')));
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.writeHead(200, { 'content-type': T['.html'] }); return r.end('<!doctype html><meta name=viewport content="width=device-width"><title>Pages</title><body style="font:20px/2 system-ui;padding:24px">' + pages().map(p => `<a href="/${p}/">${p}</a><br>`).join('')); }
  let f = path.join(root, u); if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!u.endsWith('/')) { r.writeHead(302, { location: u + '/' }); return r.end(); } f = path.join(f, 'index.html'); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('not found'); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
}).listen(port, () => console.log(`http://localhost:${port}/   (phone on the same wifi: use this computer's IP address and port ${port})`));
