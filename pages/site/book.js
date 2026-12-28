// The pour, the gold dust and the menu book.
import {makeGL} from './gl.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const root=document.documentElement,menu=$('#menu'),book=$('.book'),pages=$$('.page'),film=$('#film'),fx=film.getContext('2d'),glc=$('#gl'),under=$('#page');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=cl(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-cl(t),4),io=t=>(t=cl(t))<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2;
const now=()=>performance.now();

/* ---- the pour ---- */
const N=48,fr=Array(N).fill(null);let cur=-1,want=0,running=0;
const load=i=>fr[i]?Promise.resolve():new Promise(r=>{const m=new Image;m.onload=()=>{(m.decode?m.decode():Promise.resolve()).catch(()=>{}).then(()=>{fr[i]=m;if(Math.abs(i-want)<4)kick();r()})};m.onerror=r;m.src=`frames/${String(i).padStart(2,'0')}.webp`});
let box={x:0,y:0,s:1,w:0,h:0};
function sizeFilm(){const r=Math.min(devicePixelRatio||1,2.5),w=film.clientWidth,h=film.clientHeight;film.width=Math.round(w*r);film.height=Math.round(h*r);
  const s=Math.max(w/540,h/720);box={s,w,h,x:(w-540*s)/2,y:(h-720*s)*.42,r};cur=-1}
function draw(f){let i=Math.round(f),k=-1;for(let d=0;d<N;d++){if(fr[i-d]){k=i-d;break}if(fr[i+d]){k=i+d;break}}if(k<0||k===cur)return;cur=k;
  const{r,x,y,s}=box;fx.setTransform(r,0,0,r,0,0);fx.clearRect(0,0,box.w,box.h);fx.imageSmoothingQuality='high';fx.drawImage(fr[k],x,y,540*s,720*s)}
let pos=0,t0p=0,poured=false,rush=1;
// It pours by itself once a visit, 2.4 seconds. Any touch, key or scroll finishes it at once.
const LEN=2400;let seenIt=false;try{seenIt=!!sessionStorage.getItem('poured')}catch(e){}
function start(){if(poured||t0p)return;t0p=now();kick()}
function finish(){if(poured)return;if(!fr[N-1]){skip=1;return}if(!t0p)t0p=now();rush=9;kick()}
let skip=0,lastT=0;
function kick(){if(!running){running=1;lastT=now();requestAnimationFrame(step)}}
function step(){running=0;if(state!=='shut')return;const t=now();if(t0p&&!poured){pos=Math.min(N-1,pos+Math.min(50,t-lastT)*rush*(N-1)/LEN);if(pos>=N-1){poured=true;try{sessionStorage.setItem('poured',1)}catch(e){}}}
  want=pos;draw(pos);if(t0p&&!poured){lastT=t;running=1;requestAnimationFrame(step)}}
// where the froth is on screen for a given frame (same camera as the film)
function mouth(f){const t=f/(N-1),up=sm((t-.7)/.3),el=(24+14*sm((t-.12)/.25)+50*up)*Math.PI/180,d=6.6-3.55*up,tz=.74+.62*up,F=70/36*720,z=1.36-tz,q=d-z*Math.sin(el),b=film.getBoundingClientRect();
  return{x:b.left+box.x+270*box.s,y:b.top+box.y+(360-z*Math.cos(el)/q*F)*box.s,r:.5/q*F*box.s,k:Math.sin(el)}}

/* ---- the book ---- */
let G=null,glTried=0,state='shut',at=0,two=false,geo={},tex=[],cover={},dirty=pages.map(()=>1),raf=0,job=null;
const last=()=>two?1:3;
function measure(){const W=menu.clientWidth||innerWidth,H=menu.clientHeight||innerHeight;two=W>=900;let w,h,x,y;
  if(two){h=Math.min(H-136,720);w=Math.min(Math.round(h*.8),Math.floor((W-160)/2));x=Math.round(W/2-w);y=Math.round((H-h)/2-4)}
  else{w=Math.min(W,560);h=H;x=Math.round((W-w)/2);y=0}
  geo={W,H,w,h,x,y,spine:two?x+w:x};const s=menu.style;s.setProperty('--px',x+'px');s.setProperty('--py',y+'px');s.setProperty('--pw',w+'px');s.setProperty('--ph',h+'px');s.setProperty('--bw',(two?2*w:w)+'px');
  menu.classList.toggle('one',!two);pages.forEach((p,i)=>p.classList.toggle('right',two&&i%2===1));dirty.fill(1);cover.ok=0;at=Math.min(at,last())}
const seen=()=>two?[at*2,at*2+1]:[at];
function show(list){pages.forEach((p,i)=>{const on=list.includes(i);p.classList.toggle('show',on);p.inert=!on||state!=='open'})}

const DPR=()=>Math.min(devicePixelRatio||1,2.6);
function box2d(w,h){const c=document.createElement('canvas'),r=DPR();c.width=Math.round(w*r);c.height=Math.round(h*r);const x=c.getContext('2d');x.scale(c.width/w,c.height/h);return x}
const css=(n)=>getComputedStyle(root).getPropertyValue(n).trim();
// Paint a DOM page into a canvas by asking the browser where it put every word.
function paint(i){const p=pages[i],{w,h}=geo,x=box2d(w,h),o=p.getBoundingClientRect();x.fillStyle=css('--paper');x.fillRect(0,0,w,h);
  if(p.classList.contains('plate')){const m=$('img',p);if(m.naturalWidth){const s=Math.max(w/m.naturalWidth,h/m.naturalHeight);x.imageSmoothingQuality='high';x.drawImage(m,(w-m.naturalWidth*s)/2,(h-m.naturalHeight*s)/2,m.naturalWidth*s,m.naturalHeight*s)}return x.canvas}
  for(const l of $$('li',p)){const b=l.getBoundingClientRect();x.fillStyle=getComputedStyle(l).borderTopColor;x.fillRect(b.left-o.left,b.top-o.top,b.width,1)}
  const tw=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),R=document.createRange();x.textBaseline='alphabetic';
  for(let n;n=tw.nextNode();){const t=n.data;if(!t.trim())continue;const cs=getComputedStyle(n.parentElement);x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.fillStyle=cs.color;const m=x.measureText('x'),A=m.fontBoundingBoxAscent,B=m.fontBoundingBoxDescent;
    for(const k of t.matchAll(/\S+/g)){R.setStart(n,k.index);R.setEnd(n,k.index+k[0].length);const b=R.getBoundingClientRect();if(b.bottom<o.top||b.top>o.bottom)continue;x.fillText(k[0],b.left-o.left,b.top-o.top+(b.height-(A+B))/2+A)}}
  if(two){const l=i%2===0,q=x.createLinearGradient(l?w:0,0,l?w-40:40,0);q.addColorStop(0,'#24150f26');q.addColorStop(1,'#24150f00');x.fillStyle=q;x.fillRect(l?w-40:0,0,40,h)}
  return x.canvas}
function pageTex(i){if(i<0||i>=pages.length)return blank();if(dirty[i]){tex[i]=G.tex(paint(i),tex[i]);dirty[i]=0}return tex[i]}
let _b;function blank(){if(!_b){const x=box2d(4,4);x.fillStyle=css('--paper');x.fillRect(0,0,4,4);_b=G.tex(x.canvas)}return _b}

const O=10; // cover overhang
function buildCover(){if(cover.ok)return;const{w,h}=geo,W=w+O,H=h+2*O,big=Math.round(w*.185);
  const m=box2d(W,H);m.fillStyle='#000';m.font=`400 ${big}px "Young Serif",serif`;m.textBaseline='alphabetic';const X=w*.13,Y=h*(two?.74:.80);
  ['Tale &','Tumbler'].forEach((t,i)=>m.fillText(t,X,O+Y+i*big*1.04));
  cover.foil=G.tex(m.canvas,cover.foil);
  const c=m.canvas,k=c.width/W,d=m.getImageData(0,0,c.width,c.height).data,pt=[];const st=Math.max(2,Math.round(k*1.6));for(let y=0;y<c.height;y+=st)for(let x=0;x<c.width;x+=st)if(d[(y*c.width+x)*4+3]>140)pt.push([x/k,y/k-O]);cover.pt=pt;
  const b=box2d(W,H);b.fillStyle=css('--green');b.fillRect(0,0,W,H);b.fillStyle=css('--paper');if(two)b.drawImage(paint(0),O,O,w,h);else b.fillRect(O,O,w,h);
  cover.in=G.tex(b.canvas,cover.in);cover.ok=1}
let grain;
function ensureGL(){if(glTried)return G;glTried=1;try{G=makeGL(glc)}catch(e){G=null}
  if(G){glc.addEventListener('webglcontextlost',e=>{e.preventDefault();G=null;if(job){const j=job;job=null;cancelAnimationFrame(raf);j.finish()}});const m=new Image;m.onload=()=>{if(G)grain=G.tex(m,null,true)};m.src='grain.webp'}return G}
const fit=()=>G.size(geo.W,geo.H,DPR());

/* open: froth, dust, foil, cover, page */
const SLOW={dust:820,hold:900,swing:760};
function begin(k=0){state='opening';menu.classList.add('on');root.classList.add('lock');document.body.classList.add('opening');under.inert=true;measure();at=two?k>>1:k;show(seen());try{if(history.state!=='menu')history.pushState('menu','')}catch(e){}}
function settle(){job=null;state='open';menu.classList.remove('bg');menu.classList.add('flat','ready');glc.classList.remove('on');show(seen());film.style.visibility=first.style.visibility='';document.body.classList.remove('opening');menu.focus({preventScroll:true});sizeFilm();draw(pos);idle()}
function plain(k=0){if(state!=='shut')return;begin(k);settle();menu.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'})}
// a dish picture opens out into the page it belongs to
export function grow(img,li,btn){if(state!=='shut')return;from=btn;const k=pages.indexOf(li.closest('.page'));if(calm.matches)return plain(k);
  const b=img.getBoundingClientRect(),c=img.cloneNode();c.className='grow';c.alt='';c.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
  begin(k);settle();const{W,H}=geo,q=Math.max(W/b.width,H/b.height),o={duration:600,easing:'cubic-bezier(.65,0,.35,1)'};document.body.append(c);
  menu.animate([{clipPath:`inset(${Math.max(0,b.top)}px ${Math.max(0,W-b.right)}px ${Math.max(0,H-b.bottom)}px ${Math.max(0,b.left)}px)`},{clipPath:'inset(0px 0px 0px 0px)'}],o);
  c.animate([{transform:'none',opacity:1},{opacity:0,offset:.7},{transform:`translate(${(W-b.width*q)/2-b.left}px,${(H-b.height*q)/2-b.top}px) scale(${q})`,opacity:0}],o).finished.finally(()=>c.remove());
  li.scrollIntoView({block:'nearest',behavior:'instant'})}
let magic=true; // the gold dust plays once a visit, after that the cover simply opens
function pour(quick){if(state!=='shut')return;if(calm.matches||!ensureGL())return plain();quick=quick||!magic||scrollY>innerHeight*.35;if(!quick)magic=false;const T=quick?{dust:1,hold:140,swing:480}:SLOW;
  const f0=pos,lead=quick?0:Math.min(440,(N-1-f0)*16);if(!quick&&!fr[N-1])return plain();
  begin();if(quick)menu.classList.add('bg');fit();buildCover();const right=pageTex(two?1:0);
  const s0=two?.8:.76,cx=geo.W/2,cw=geo.w+O,shutX=cx-(cw/2)*s0,shutY=(geo.H-geo.h*s0)/2;
  const t0=now();let ft=null,made=0,M;
  const frame=()=>{raf=0;const t=now()-t0-lead;
    if(t<0){pos=mix(f0,N-1,sm(1+t/lead));draw(pos);return next()}
    if(!made&&quick){made=1;glc.classList.add('on')}
    if(!made){made=1;pos=N-1;draw(pos);M=mouth(N-1);ft=G.tex(film);const b=film.getBoundingClientRect();M.b=b;scatter(M,shutX,shutY,s0);glc.classList.add('on');film.style.visibility='hidden';first.style.visibility='hidden'}
    const u=io((t-T.hold)/T.swing),s=mix(s0,1,u),bx=mix(shutX,geo.spine,u),by=mix(shutY,geo.y,u),B=[bx,by,s],flat=[geo.w*9,1,0,1],r=[0,0,geo.w,geo.h];
    G.clear();const b=quick?0:M.b,ap=quick?sm(t/140):sm((t-230)/330);
    if(ap>0){
      if(ap>=1&&u>0){G.sheet({rect:[-O*0,-O,geo.w+O,geo.h+2*O],book:B,curl:flat,mat:0,front:cover.edge||(cover.edge=solid('--green'))});G.sheet({rect:r,book:B,curl:flat,front:right,lift:.5})}
      G.sheet({rect:[0,-O,geo.w+O,geo.h+2*O],book:B,curl:[u*Math.PI,1,0,-1],mat:1,back:cover.in,grain,foilTex:cover.foil,foil:quick?1:cl((t-520)/330),alpha:ap,lift:1.2,d:[geo.w+O,O,geo.h+2*O,1],shadow:u>0?.034:0});
    }
    if(!quick&&t<620)G.sheet({rect:[0,0,b.width,b.height],book:[b.left,b.top,1],curl:[1e5,1,0,1],mat:2,front:ft,t:cl(t/560),d:[M.x-b.left,M.y-b.top,Math.max(b.width,b.height)*.62,2.6],px:[b.width,b.height],lift:-20});
    if(!quick&&t<T.hold+120)G.dust(cl(t/T.dust),cl((t-T.dust+60)/160));
    if(t>=T.hold+T.swing){job.finish();return}
    next()};
  const next=()=>{raf=requestAnimationFrame(frame)};
  job={finish(){cancelAnimationFrame(raf);if(!quick){pos=N-1;poured=true}settle()}};next()}
function solid(v){const x=box2d(4,4);x.fillStyle=css(v);x.fillRect(0,0,4,4);return G.tex(x.canvas)}
function scatter(M,x,y,s){const n=1500,f=new Float32Array(n*8),R=Math.random,pt=cover.pt;for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*M.r,p=pt[(i*7919)%pt.length];
  f.set([M.x+Math.cos(a)*q,M.y+Math.sin(a)*q*M.k,x+p[0]*s,y+p[1]*s,R(),cl(q/M.r*.6+R()*.4),1.1+R()*R()*2.4,R()],i*8)}G.setDust(f)}
function shut(back){if(state==='shut')return;if(job){cancelAnimationFrame(raf);job=null}state='shut';glc.classList.remove('on');film.style.visibility=first.style.visibility='';document.body.classList.remove('opening');
  menu.classList.remove('ready','bg');root.classList.remove('lock');under.inert=false;pages.forEach(p=>p.inert=true);
  const end=()=>{if(state==='shut')menu.classList.remove('on','flat')};menu.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'}).finished.then(end,end);
  if(!back)try{if(history.state==='menu')history.back()}catch(e){}
  (from||$('#open')).focus({preventScroll:true});cur=-1;kick()}
let from;

/* turn: the paper rolls over a cylinder that follows the finger */
let turn=null; // {k: leaf index, xf: free edge in page px from the spine, v, tilt, to}
function leaf(k){return two?{front:k*2+1,back:k*2+2,under:[k*2,k*2+3]}:{front:k,back:-1,under:[k+1]}}
function solve(xf,R0,w){let r=R0*sm(cl((xf+w)/(w*.7))*.92+.08);if(xf<=-w+.5)r=.5;let a=-r*4,b=w;for(let i=0;i<24;i++){const c=(a+b)/2,t=w-c,e=t<=0?w:t<Math.PI*r?c+r*Math.sin(t/r):c-(t-Math.PI*r);if(e>xf)b=c;else a=c}return[Math.max(0,(a+b)/2),r]}
function lift(k,xf){if(turn)return turn.k===k;if(k<0||k>=last())return false;if(calm.matches||!ensureGL())return false;fit();const l=leaf(k);
  turn={k,xf,v:0,tilt:.16,L:l,f:pageTex(l.front),b:pageTex(l.back)};glc.classList.add('on');roll();show(l.under);return true}
function roll(){const{w,h}=geo,q=turn;let[c,r]=solve(q.xf,Math.min(w*.17,84),w);const lim=Math.min(Math.abs(q.tilt),2*c/h*.8),a=Math.atan(lim)*Math.sign(q.tilt);
  G.clear();G.sheet({rect:[0,0,w,h],book:[geo.spine,geo.y,1],curl:[c+(Math.abs(Math.tan(a))*h*.5)*sm((q.xf-w*.7)/(w*.3)),Math.cos(a),Math.sin(a),r],front:q.f,back:q.b,shadow:.034})}
function land(to,v=0){const q=turn,w=geo.w;q.to=to;q.vel=v;q.t=now();const go=()=>{if(turn!==q||q.to==null)return;const n=now(),dt=Math.min(34,n-q.t)/1000;q.t=n;const X=q.to*w,k=q.slow?70:130,d=2*Math.sqrt(k);
    for(let i=0;i<4;i++){const h=dt/4;q.vel+=(-(q.xf-X)*k-q.vel*d)*h;q.xf+=q.vel*h}q.xf=cl(q.xf,-w,w);
    if(Math.abs(q.xf-X)<1.2){at=q.to<0?q.k+1:q.k;turn=null;show(seen());requestAnimationFrame(()=>{if(!turn)glc.classList.remove('on')});tidy();idle();return}
    roll();requestAnimationFrame(go)};requestAnimationFrame(go)}
function tidy(){if(refocus){refocus=0;const p=pages[seen()[0]];const h=$('h2',p);if(h){h.tabIndex=-1;h.style.outline='0';h.focus({preventScroll:true})}}}
let refocus=0;
function page(dir){if(state!=='open'||turn)return;const k=dir>0?at:at-1;if(k<0||k>=last())return;
  if(lift(k,dir>0?geo.w:-geo.w)){turn.slow=1;turn.tilt=.16;land(dir>0?-1:1);return}
  at+=dir;show(seen());book.animate([{opacity:0},{opacity:1}],{duration:200});tidy()}
let g0=null;
book.addEventListener('pointerdown',e=>{if(state!=='open'||e.button||g0)return;g0={id:e.pointerId,x:e.clientX,y:e.clientY,live:0,px:e.clientX,pt:now(),v:0}});
addEventListener('pointermove',e=>{const q=g0;if(!q||e.pointerId!==q.id)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(!q.live){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2)return;
    if(turn){q.base=turn.xf;turn.to=null}else{const k=dx<0?at:at-1;if(!lift(k,dx<0?geo.w:-geo.w)){if((calm.matches||!G)&&Math.abs(dx)>50){page(dx<0?1:-1);g0=null}return}q.base=turn.xf}
    q.live=1;q.sx=e.clientX}
  const n=now(),d=n-q.pt;if(d>0){q.v=mix(q.v,(e.clientX-q.px)/d,.5);q.px=e.clientX;q.pt=n}
  const f=e.clientX-geo.spine,m=e.clientX-q.sx;q.want=mix(q.base+m,f,sm(Math.abs(m)/110));turn.xf=cl(q.want,-geo.w,geo.w);
  turn.tilt=cl((e.clientY-geo.y)/geo.h-.42,-.4,.55)*.55;
  if(!q.raf)q.raf=requestAnimationFrame(()=>{q.raf=0;if(turn&&turn.to==null)roll()})},{passive:true});
function drop(e){const q=g0;if(!q||e.pointerId!==q.id)return;g0=null;if(!q.live||!turn)return;eat=now();const v=q.v,w=geo.w,go=v<-.35?-1:v>.35?1:turn.xf<w*.35?-1:1;land(go,v*1000)}
let eat=-1e3;addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
book.addEventListener('click',e=>{if(turn||now()-eat<80){e.stopPropagation();e.preventDefault()}},true);
function idle(){(window.requestIdleCallback||(f=>setTimeout(f,120)))(()=>{if(state!=='open'||turn||calm.matches||!ensureGL())return;fit();for(const k of[at,at-1])if(k>=0&&k<last()){const l=leaf(k);pageTex(l.front);pageTex(l.back)}})}

// something on the pages changed (a count, or room for the order line): photograph them again before the next turn
export function changed(){dirty.fill(1);idle()}

/* wiring */
const first=$('.first');
$('#open').onclick=e=>{from=e.currentTarget;pour()};
$$('[data-menu]').forEach(a=>a.onclick=e=>{e.preventDefault();from=a;pour(true)});
$('#close').onclick=()=>shut();
menu.addEventListener('pointerdown',()=>{if(job)job.finish()});
$$('.next').forEach(b=>b.onclick=()=>{refocus=1;page(1)});$$('.prev').forEach(b=>b.onclick=()=>{refocus=1;page(-1)});
addEventListener('keydown',e=>{if(state==='shut'){finish();return}if($('dialog[open]'))return;if(e.key==='Escape')shut();else if(job)job.finish();else if(e.key==='ArrowRight')page(1);else if(e.key==='ArrowLeft')page(-1)});
addEventListener('popstate',()=>shut(true));
for(const t of['pointerdown','wheel','scroll'])addEventListener(t,()=>{if(state==='shut')finish()},{passive:true});
let rw=0;addEventListener('resize',()=>{if(film.clientWidth!==box.w||film.clientHeight!==box.h){sizeFilm();draw(pos)}
  if(state!=='shut'){if(job)job.finish();if(turn){turn=null;glc.classList.remove('on')}measure();show(seen());idle()}});
pages.forEach(p=>{p.inert=true;p.addEventListener('scroll',()=>dirty[pages.indexOf(p)]=1,{passive:true})});
sizeFilm();measure();
(async()=>{await load(0);draw(0);
  if(calm.matches||seenIt){await load(N-1);pos=N-1;poured=true;cur=-1;draw(pos)}
  else{await load(N-1);for(const q0 of[4,2]){const q=[];for(let i=0;i<N;i+=q0)if(!fr[i])q.push(i);while(q.length)await Promise.all(q.splice(0,6).map(load))}
    if(skip){rush=9}start();for(let i=1;i<N;i+=2)if(!fr[i])load(i)}
  await document.fonts.ready;if(!calm.matches)(window.requestIdleCallback||setTimeout)(()=>ensureGL())})();
