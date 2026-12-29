// Writes every page of the site from one shell. Change words here, then: npm run build:site
import fs from 'fs'; import { MENU, SECRET } from '../pages/site/menu.js';
const O = 'pages/site/', d = Object.fromEntries([...MENU, SECRET].map(x => [x.k, x])), rs = n => '₹' + n;
const add = k => `<button type="button" class="key" data-add="${k}" data-count="${k}">Add to order</button>`;
const item = (k, cls = '') => `<div class="say ${cls}"><h2>${d[k].name}</h2><p>${d[k].say}</p><b class="cost">${rs(d[k].p)}</b>${add(k)}</div>`;
const P = [
  { id: 'home', name: 'Tale & Tumbler', dir: '', title: 'Tale & Tumbler, a cafe in Bangalore', desc: 'Our own roastery, a glasshouse with a tree in it, and records until late. A cafe in Bangalore, in 3D.', next: ['menu/', 'Open the menu'], prev: ['find/', 'Find us'], html: `
<section class="beat on" style="--h:170"><div class="say low"><h1 class="hide">Tale &amp; Tumbler</h1><p class="lead">A Bangalore cafe with its own roastery, a tree, and records until late.</p></div></section>
<section class="beat" style="--h:150" data-cur="Sip">${item('latte', 'left')}</section>
<section class="beat" style="--h:190"><ul class="parts">${d.latte.in.map(x => `<li>${x}</li>`).join('')}</ul></section>
<section class="beat" style="--h:170" data-cur="Sip">${item('matcha', 'right')}</section>
<section class="beat" style="--h:170" data-cur="Sip">${item('tonic', 'left')}</section>
<section class="beat" style="--h:230">${item('burger', 'right')}</section>
<section class="beat" style="--h:170"><div class="say card"><h2>Come through the glass</h2><p>The whole front is a window. The door is always the open bit.</p></div></section>
<section class="beat" style="--h:170"><div class="say card right"><h2>We roast on Tuesdays</h2><p>The pink drum at the back. Get here by ten and the street smells of it.</p><a class="key" href="coffee/">See the bar</a></div></section>
<section class="beat" style="--h:170"><div class="say card left"><h2>A tree grows inside</h2><p>A pink tabebuia under glass, with three tables around it.</p><a class="key" href="garden/">Sit in the garden</a></div></section>
<section class="beat" style="--h:190"><div class="say card right"><h2>After six, records</h2><p>Lamps down, neon on. Pick something from the shelf.</p><a class="key" href="nights/">Stay for the night</a></div></section>
<section class="beat" style="--h:110"><div class="say card"><h2>Save me a seat</h2><p>Tap a table in the room, sit down and see the view from it.</p><a class="key" href="book/">Pick a table</a></div></section>` },
  { id: 'menu', name: 'Menu', dir: 'menu', title: 'Menu, Tale & Tumbler', desc: 'Eight things, each one in 3D. Turn them with a finger and add to your order.', prev: ['', 'Home'], next: ['inside/', 'Look inside'], html: `
<section class="one menu"><h1 class="hide">Menu</h1><div id="pad" data-cur="Turn"></div><div class="say left" id="pick" aria-live="polite"><h2>${d.latte.name}</h2><p>${d.latte.say}</p><b class="cost">${rs(d.latte.p)}</b>${add('latte')}</div>
<ul class="names">${MENU.map(x => `<li><button type="button" data-k="${x.k}"><span>${x.name}</span><b>${rs(x.p)}</b></button></li>`).join('')}</ul></section>` },
  { id: 'inside', name: 'Inside', dir: 'inside', title: 'Look inside, Tale & Tumbler', desc: 'Walk through the cafe in 3D. Drag to look around, tap a name to go there.', prev: ['menu/', 'Menu'], next: ['coffee/', 'The bar'], html: `
<section class="one room"><div class="say card low"><h1>Look around</h1><p>Drag to turn, pinch to lean in, tap a name to go there. One cup is out of place.</p><label class="slide">Day<input type="range" id="light" min="0" max="100" aria-label="Time of day, from day to night">Night</label><a class="plain" href="../view/" target="_self" data-out>Visit our first room, the reading room</a></div></section>` },
  { id: 'coffee', name: 'The bar', dir: 'coffee', title: 'The bar and roastery, Tale & Tumbler', desc: 'Coffee roasted behind the bar on Tuesdays. Tap anything on the counter to order it.', prev: ['inside/', 'Look inside'], next: ['garden/', 'The garden'], html: `
<section class="one room"><h1 class="hide">The bar</h1><div class="say card low" id="pick" aria-live="polite"><h2>${d.latte.name}</h2><p>${d.latte.say}</p></div></section>` },
  { id: 'garden', name: 'The garden', dir: 'garden', title: 'The glasshouse, Tale & Tumbler', desc: 'A pink tabebuia tree under glass and three tables around it.', prev: ['coffee/', 'The bar'], next: ['nights/', 'Nights'], html: `
<section class="one room"><div class="say card low"><h1>The glasshouse</h1><p>The tabebuia drops flowers in your coffee. We think it does it on purpose.</p><label class="slide">Day<input type="range" id="light" min="0" max="100" aria-label="Time of day, from day to night">Night</label></div></section>` },
  { id: 'nights', name: 'Nights', dir: 'nights', title: 'Nights, Tale & Tumbler', desc: 'After six the lamps go down and the records come out.', prev: ['garden/', 'The garden'], next: ['book/', 'Book a table'], html: `
<section class="one room"><div class="say card low"><h1>After six, records</h1><p>Sit on the low sofas, pick a side, order the tonic. Until eleven, every night.</p><button type="button" class="key" data-sound aria-pressed="false">Sound off</button></div></section>` },
  { id: 'book', name: 'Book a table', dir: 'book', title: 'Book a table, Tale & Tumbler', desc: 'Tap a table in the room, sit down and see the view from that chair.', prev: ['nights/', 'Nights'], next: ['find/', 'Find us'], html: `
<section class="one room"><div class="say card low"><h1>Tap a ring to sit there</h1><form id="form"><label class="wide">Table<select name="table"></select></label><label class="third">Day<select name="day"></select></label><label class="third">Time<select name="time"></select></label><label class="third">People<select name="people"></select></label><button class="key" type="submit">Book it</button><button class="plain" type="button" id="stand">Stand up</button><p class="done" role="status"></p></form></div></section>` },
  { id: 'find', name: 'Find us', dir: 'find', title: 'Find us, Tale & Tumbler', desc: 'Open 8 am to 11 pm, every day, in Bangalore.', prev: ['book/', 'Book a table'], next: ['', 'Back to the start'], html: `
<section class="one room"><div class="say card low"><h1>12 Lantern Lane, Bangalore</h1><p id="now">Open 8 am to 11 pm, every day</p><div class="row"><button type="button" class="key" data-note="Tale &amp; Tumbler is made up, so there is nowhere to drive to. On a real site this opens the map.">Directions</button><button type="button" class="key" data-note="Tale &amp; Tumbler is made up, so there is no number. On a real site this starts a call.">Call</button></div></div></section>` },
  { id: 'secret', name: 'You found it', dir: 'secret', title: 'You found it, Tale & Tumbler', desc: 'Not on the board.', prev: ['inside/', 'Look inside'], next: ['menu/', 'Menu'], html: `
<section class="one room"><div class="say card low"><h1>${d.two.name}</h1><p>${d.two.say} It isn’t on the board, so don’t tell everyone.</p><b class="cost">${rs(d.two.p)}</b>${add('two')}</div></section>` },
];
const esc = s => s.replace(/&(?!amp;)/g, '&amp;');
for (const p of P) {
  const b = p.dir ? '../' : './', at = u => u ? b + u : b;
  const html = `<!doctype html>
<html lang="en-IN" data-base="${b}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#17131c">
<link rel="icon" href="${b}img/icon.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;700;800&family=Funnel+Sans:wght@400;600&display=swap">
<link rel="stylesheet" href="${b}app.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body data-page="${p.id}" data-name="${esc(p.name)}">
<canvas id="gl" data-cur="${['home', 'menu'].includes(p.id) ? '' : 'Look'}" aria-hidden="true"></canvas>
<header>
<a class="logo" href="${b}">Tale &amp; Tumbler</a><span id="where" aria-hidden="true"></span>
<button type="button" class="key small" id="open">Menu and pages</button>
</header>
<main id="main" tabindex="-1">${p.html}
</main>
<div id="spots"></div>
<nav id="step" aria-label="Previous and next page"><a class="key small" href="${at(p.prev[0])}">Previous<span>${p.prev[1]}</span></a><a class="key small" href="${at(p.next[0])}">Next<span>${p.next[1]}</span></a></nav>
<p id="note" role="status"></p>
<button type="button" class="key" id="bar" hidden><i id="stamp" aria-hidden="true">T&amp;T</i><span></span><b></b></button>
<dialog id="nav" aria-label="Pages"><ul>${P.filter(q => q.id !== 'secret').map(q => `<li><a href="${at(q.dir ? q.dir + '/' : '')}">${q.id === 'home' ? 'Home' : esc(q.name)}</a></li>`).join('')}<li><a href="${b}../view/" data-out>The first room</a></li></ul><div class="row"><button type="button" class="key" data-sound aria-pressed="false">Sound off</button><button type="button" class="key shut">Close</button></div><p>A sample site for a cafe that doesn’t exist. Orders and bookings go nowhere, and your order is kept only on this phone.</p></dialog>
<dialog id="tray" aria-labelledby="trayh"><div class="ask"><h2 id="trayh">Your order</h2><p class="none">Nothing here yet. Add something from the menu.</p><ul></ul><p class="total"><span>Total</span><b id="sum"></b></p><label>Collect<select id="when"></select></label><button type="button" class="key hold" id="place">Hold to order, pay at the counter</button><button type="button" class="plain shut">Close</button></div><div class="thanks" hidden><h2 tabindex="-1"></h2><p>This is a sample site, so nothing was sent and nothing is being made.</p><button type="button" class="key shut">Close</button></div></dialog>
<div id="load"><p><b>0</b></p><div class="row"><button type="button" class="key" id="come">Come in, sound on</button><button type="button" class="key quiet" id="hush">Come in quietly</button></div></div>
<i id="drop" aria-hidden="true"></i>
<noscript><style>#load{display:none}</style></noscript>
<script type="module" src="${b}js/main.js"></script>
</body>
</html>
`;
  fs.mkdirSync(O + p.dir, { recursive: true }); fs.writeFileSync(O + (p.dir ? p.dir + '/' : '') + 'index.html', html);
}
console.log(P.length, 'pages');
