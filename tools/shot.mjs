// phone and laptop screenshots. run from the repository root. uses installed Chrome, or set CHROME to a browser path
import {chromium} from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
export async function open(dir,{w=412,h=892,mobile=true,rm=false,dpr=1,before}={}){
 const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.bin':'application/octet-stream','.ttf':'font/ttf'};
 const s=http.createServer((q,r)=>{const p=path.join(dir,decodeURI(q.url.split('?')[0])==='/'?'index.html':decodeURI(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(d)})}).listen(0);
 const url='http://127.0.0.1:'+s.address().port+'/';
 const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:dpr,reducedMotion:rm?'reduce':'no-preference'}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 const css=`@font-face{font-family:"Young Serif";src:url(data:font/ttf;base64,${fs.readFileSync('blender/fonts/ys.ttf','base64')})}@font-face{font-family:Figtree;font-weight:400 700;src:url(data:font/ttf;base64,${fs.readFileSync('blender/fonts/fig.ttf','base64')})}`;
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.request().url().includes('css2')?r.fulfill({contentType:'text/css',body:css}):r.abort());
 if(before)await before(p); await p.goto(url); return {b,p,errs,close:async()=>{await b.close();s.close()}};
}
