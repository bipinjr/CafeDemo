'use strict';
{
// Every prompt runs in Google's own order: camera, subject, action, setting, light and style, then sound.
// Things to leave out are said as what is there instead ("hands only"), because Veo follows that better than "no ...".
const SAME = 'Keep the room exactly as it is in the start frame:';
const FILM = 'Style: photorealistic, 35mm lens, natural colour, fine film grain, one unbroken shot.';
const HUSH = 'Ambient noise: quiet room tone.';
const DAY = 'Light: low warm morning sun from the left, soft brown shadows falling to the right.';
const NIGHT = 'Light: amber paper lanterns only, deep blue evening outside, dark corners.';
const LOW = 'Light: one low warm light from the left, everything behind in deep shadow.';
const c = (file, name, use, start, end, join, shot, set, light, sound = HUSH) => ({ file, name, use, start, end, join, wide: /wide|window/.test(start), text: [shot, set, `${light} ${FILM}`, sound].join('\n') });
const P = [
 c('01-walk-in-tall.mp4', 'Walking in', 'Opening screen on phones', 'day-tall', '', 'Plays once, then rests on its last frame.',
  'Slow dolly forward at eye level, easing to a stop in the last second. The camera moves towards the long teak table while a little dust drifts through the sunlight. The room is empty and still.',
  `${SAME} red clay floor tiles, pink-clay plaster, dark ceiling beams, white paper lanterns, cane-back chairs, a patterned tile rug and a full wall of books.`, DAY),
 c('02-steam-to-gold.mp4', 'Steam turns to gold', 'The tap on Menu', '', '', 'Ends on gold dust, where clip 3 begins.',
  'Close-up, camera locked. A small brass tumbler of frothy filter coffee stands on a dark teak table. One thin curl of steam rises from it and, halfway up, turns into fine gold dust that drifts out of the top of the frame.',
  'Setting: an old Bangalore cafe. Bare table, dark pink-clay plaster wall behind.', LOW),
 c('03-book-opens.mp4', 'The book opens itself', 'The magic menu book', '', '', 'Ends on blank pages. The real menu text appears there on the site.',
  'High angle looking down at a closed brown leather book on a dark teak table, camera locked. A little gold dust settles on the cover, then the book opens by itself. Its thick cream pages turn slowly and come to rest on a blank double page.',
  'Setting: the same cafe table. The table is bare and both open pages are plain cream paper.', LOW, 'SFX: soft paper turning. Ambient noise: quiet room tone.'),
 c('04-toast-rises.mp4', 'French toast comes alive', 'Dishes coming alive', '', '', 'Plays once when the dish is tapped.',
  'Close-up at table height, slow arc to the right. Dark jaggery syrup pours in one thin thread from above onto a stack of thick golden French toast and runs down its sides.',
  'Setting: a plain cream plate with a strip of banana leaf, on a dark teak table in front of a pink-clay plaster wall.', DAY),
 c('05-metre-coffee.mp4', 'The metre pull', 'Pre-order cup', '', '', 'Loops well if the last pull matches the first.',
  'Medium shot, camera locked, slow motion. Two hands pull filter coffee from a brass tumbler held high into a wide brass bowl held low. The stream is long, smooth and unbroken, and froth builds in the bowl. Framed on hands and forearms only.',
  'Setting: behind a cream terrazzo counter, against a wall of bottle-green fluted tiles.', DAY, 'SFX: coffee pouring. Ambient noise: quiet room tone.'),
 c('06-candle-table.mp4', 'The candle catches', 'Table booking map', '', '', 'Plays once when a table is picked.',
  'Top-down shot, camera locked. The candle in the middle of a small round terrazzo table lights by itself, and its glow spreads until it reaches two empty cane chairs.',
  'Setting: red clay floor tiles around the table. The table holds only the candle.', 'Light: a dark room at night, lit by this one candle flame.'),
 c('07-day-to-night-tall.mp4', 'One day in eight seconds', 'Day to night section', 'day-tall', 'night-tall', 'Scrolling runs it forwards and backwards.',
  'Time-lapse, camera locked. Day passes into evening, from the start frame to the end frame. The patch of sun slides across the floor and fades, then the paper lanterns come on. Only the light changes; every object stays in its place.',
  `${SAME} red clay floor tiles, pink-clay plaster, dark beams, cane chairs and the wall of books.`, 'Light: from low warm morning sun to amber lantern light.'),
 c('08-lanterns-sway.mp4', 'Lanterns breathing', 'Evening background', 'night-tall', 'night-tall', 'Same picture at start and end, so it loops with no jump.',
  'Wide shot, camera locked. A light breeze moves the hanging paper lanterns by a few centimetres, and they settle back exactly where they began. Everything else is still.',
  `${SAME} dark ceiling beams, wall of books, long teak table, cane chairs and patterned tile rug.`, NIGHT),
 c('09-courtyard-breeze.mp4', 'Courtyard breeze', 'Behind the story section', 'courtyard-tall', 'courtyard-tall', 'Same picture at start and end, so it loops.',
  'Low angle, camera locked. A light breeze stirs the leaves of the courtyard tree, their shadows move on the wall, and everything returns exactly to where it began.',
  `${SAME} pink-clay plaster, terracotta lattice wall, round clay planter, green cane chairs and a terrazzo table.`, 'Light: open sky above, bright soft daylight with leaf shadows.', 'Ambient noise: leaves in a light breeze.'),
 c('10-swing-corner.mp4', 'The empty swing', 'Instagram corner', 'swing-tall', 'swing-tall', 'Same picture at start and end, so it loops.',
  'Wide shot, camera locked. The empty rope swing moves forward and back once, very gently, and comes to rest exactly where it started.',
  `${SAME} clay wall with a painted pale moon, large banana leaves, two cushions and a patterned tile floor.`, DAY),
 c('11-walk-in-wide.mp4', 'Walking in, laptop version', 'Opening screen on laptops', 'day-wide', '', 'Plays once, then rests on its last frame.',
  'Slow dolly forward at eye level, easing to a stop in the last second. The camera moves towards the long teak table while a little dust drifts through the sunlight. The room is empty and still.',
  `${SAME} red clay floor tiles, pink-clay plaster arches, dark ceiling beams, white paper lanterns, cane-back chairs, a patterned tile rug and a full wall of books.`, DAY),
 c('12-counter-hands.mp4', 'Behind the counter', 'Pre-order section', 'counter-tall', '', 'Plays once.',
  'Slow dolly forward along the counter. A hand reaches in from behind the counter, sets down one brass tumbler of filter coffee and draws back. Framed on the hand and forearm only.',
  `${SAME} bottle-green fluted tiles, cream terrazzo top, cakes on their stands, green pendant lamps, dark beams and the painted sign.`, DAY, 'SFX: a brass cup set down on stone. Ambient noise: quiet room tone.'),
 c('13-token-drop.mp4', 'The glowing token', 'Adding a dish to the order', '', '', 'Short burst. The site will use the middle three seconds.',
  'Macro shot from just above, camera locked, slow motion. A small plain gold disc drops into a brass tumbler of black coffee and makes one clean ring of ripples. A soft gold light spreads under the surface and fades.',
  'Setting: the tumbler stands on a dark teak table. The coffee fills most of the frame.', LOW),
 c('14-secret-shelf.mp4', 'Behind the bookshelf', 'Secret special page', '', '', 'Plays once when the secret page is found.',
  'Slow dolly forward at eye level. In a full wall of old cloth-bound books, one section of the dark wood shelf swings open like a door. Behind it, a single slice of white milk cake sits on a brass stand in a small plaster alcove.',
  'Setting: the same cafe after hours, with dark ceiling beams and red clay floor tiles. The book spines are plain cloth.', 'Light: a dark room, with one warm light spilling out of the alcove.', 'SFX: a slow wooden creak. Ambient noise: quiet room tone.'),
 c('15-window-rain.mp4', 'Rain on the arched window', 'Closing section', 'window-wide', 'window-wide', 'Same picture at start and end, so it loops.',
  'Wide shot, camera locked. A short, light shower passes outside: raindrops begin to run down the arched windows, then the glass clears again. Everything inside is still.',
  `${SAME} clay plaster, dark window frames, a cushioned bench, small round tables, cane chairs and red clay floor tiles.`, 'Light: the same soft daylight as the start frame.', 'SFX: light rain on glass. Ambient noise: quiet room tone.')
];
const KEY = 'tt-made';
const made = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } })());
const $ = id => document.getElementById(id);
const tally = () => { $('count').textContent = `${P.filter(p => made.has(p.file)).length} of ${P.length} made.`; };
const line = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
P.forEach((p, i) => {
  const e = document.createElement('article'); e.className = 'clip';
  e.innerHTML = `<div><h3>${i + 1}. ${p.name}</h3><p>${p.use}</p><dl>${line('Shape', p.wide ? 'wide 16:9' : 'tall 9:16')}${p.start ? line('Start frame', p.start + '.png') : ''}${p.end ? line('End frame', p.end + '.png') : ''}${line('Save as', p.file)}</dl></div>${p.start ? `<img class="${p.wide ? 'wide' : ''}" src="img/${p.start}.webp" alt="Start frame for ${p.name}" loading="lazy">` : ''}
<details><summary>Read the prompt</summary><p class="txt"></p><p>${p.join}</p></details>
<div class="act"><button type="button" aria-label="Copy prompt ${i + 1}, ${p.name}">Copy prompt</button><label><input type="checkbox"${made.has(p.file) ? ' checked' : ''} aria-label="${p.name} is made">Made</label></div>`;
  const txt = e.querySelector('.txt'), b = e.querySelector('button'); txt.textContent = p.text;
  let t; b.onclick = async () => {
    try { await navigator.clipboard.writeText(p.text); b.textContent = 'Copied'; }
    catch { e.querySelector('details').open = true; getSelection().selectAllChildren(txt); b.textContent = document.execCommand('copy') ? 'Copied' : 'Now copy the selected text'; }
    clearTimeout(t); t = setTimeout(() => { b.textContent = 'Copy prompt'; }, 2500);
  };
  e.querySelector('input').onchange = x => { x.target.checked ? made.add(p.file) : made.delete(p.file); try { localStorage.setItem(KEY, JSON.stringify([...made])); } catch {} tally(); };
  $(i < 10 ? 'first' : 'more').append(e);
});
tally();

// Pinterest pins, each one looked at. The reason says what the picture shows.
const B = [
 ['Opening', [['Beams, arches and a brick floor', '908460556128321686', 'Window light from the left, dark beams, bare tables. The closest match to our room.'], ['Long clay room with a round window', '508977195410442435', 'Clay floor and ceiling frame one bright circle at the far end.'], ['Pink plaster arch over a bench', '567453621817850639', 'One arch, one white bench and an olive branch. Mostly empty wall.'], ['Brick-red screen on a grey wall', '420242209003997526', 'A single block of red with green leaves in front, seen from the street.']]],
 ['Magic menu book', [['Old book with lifting pages', '348254983709078469', 'Cream pages glow against near-black wood, one page half turned.'], ['Blank book on a dark table', '171629435796465619', 'Seen from straight above, with the empty pages as the only bright shape.'], ['Wall of books with one reader', '36943659437215675', 'Brown and brick spines, one green armchair, lots of shadow.'], ['Two floors of shelves', '66146688272006792', 'Books behind small round tables and mixed chairs, in soft daylight.']]],
 ['Dishes coming alive', [['Syrup pouring on French toast', '351069733447465948', 'One thin bright thread of syrup, with plain grey behind.'], ['Toast in custard, hard sun', '333477547420647747', 'Burnt edges and a black shadow make it look real.'], ['Mug in a sunbeam', '94646029658286684', 'Light from behind picks out every curl of steam.'], ['Crumble on a black plate', '29766047521174629', 'Black on black, so only the food has colour.']]],
 ['Counter and pre-order cup', [['Filter coffee, froth above the rim', '513903007488240419', 'Dark brass with a few thin highlights and a proper dome of froth.'], ['Pouring filter coffee', '1132725743794039177', 'Only a hand, a stream and a brass bowl.'], ['Green tile, terrazzo, clay floor', '465559680245053213', 'Our three materials meeting at one clean corner.'], ['Bakery counter with brass lamps', '739786676303955657', 'Wooden slats below, bread at eye level, green ceiling above.']]],
 ['Candle-lit table map', [['Candle on a white round table', '608267493463882540', 'The table is the only thing lit. Two napkins say it is for two.'], ['Candle on a wooden round table', '1028861477396985713', 'A small pool of light with an almost black room around it.'], ['Round table from above', '405605510216274768', 'The right angle for the map: tabletop, cup and one chair.'], ['Line-drawn cafe plan', '351914158407154510', 'Thin lines only, and every table reads at a glance.']]],
 ['Day to night', [['Ribbed lanterns under beams', '329748003989466275', 'Cream lanterns packed close at mixed heights, tables dim below.'], ['Paper globes over a long table', '711287334943156943', 'One big lantern among small ones, over dark wood.'], ['Lit window on a blue street', '140806232596700', 'One orange window, and everything else deep blue.'], ['Tables under string lights', '6122149484649373', 'Seen from above, with the floor left dark.']]],
 ['Secret special page', [['Shelf door standing open', '904308800204544532', 'The door carries the same books as the wall, with warm light behind it.'], ['Shelf door almost closed', '41306521578043383', 'A thin gap is the only clue.'], ['Looking past the bookcase', '403916660323613514', 'Books in front, one lamp glowing in the room behind.']]],
 ['Instagram corner', [['Carved swing on red tiles', '709528116297118571', 'A dark wooden swing, a white wall and hanging plants.'], ['One chair in window light', '38491771811372112', 'A sharp patch of sun and nothing else on the wall.'], ['Corner table, yellow lamp', '555209460337412901', 'Worn plaster with one small bright lamp above the table.']]]
];
$('board').innerHTML = B.map(([t, l]) => `<div><h3>${t}</h3><ul>${l.map(([n, id, d]) => `<li><a target="_blank" rel="noopener" href="https://www.pinterest.com/pin/${id}/">${n}</a><span>${d}</span></li>`).join('')}</ul></div>`).join('');
const S = [
 ['Comfort first, photos second', 'Regulars told The News Minute they return for food, comfort and familiarity. So the room has soft chairs, and only one corner made for photos.', 'https://www.thenewsminute.com/karnataka/bengalurus-cafes-are-beginning-to-look-alike-instagram-may-be-why', 'The News Minute, May 2026'],
 ['Laptops need their own place', 'Owners say one coffee can block a table all day while new guests walk out. Four window stools with plugs keep the tables free.', 'https://www.oneindia.com/bengaluru/rs-150-coffee-full-day-stay-why-bengaluru-cafe-owners-are-worried-about-work-from-cafe-culture-8251333.html', 'Oneindia, November 2026'],
 ['Wi-Fi, charging and less noise', 'That is what people who work from cafes ask for. The laptop bar sits away from the counter and the party corner.', 'https://www.deccanherald.com/india/karnataka/bengaluru/guide-to-finding-the-best-work-cafes-in-bengaluru-4049867', 'Deccan Herald, June 2026'],
 ['Light, trees and open air', 'Greenery, outdoor seats and natural light come up again and again in Time Out’s list of the city’s best cafes. The courtyard gives all three.', 'https://www.timeout.com/bangalore/restaurants/best-cafes', 'Time Out Bengaluru'],
 ['Warm light after six', 'One Koramangala cafe dims its lights after 6 pm because white light can feel like too much. After dark, every lamp here is amber.', 'https://www.thenewsminute.com/karnataka/bengalurus-cafes-are-beginning-to-look-alike-instagram-may-be-why', 'The News Minute, May 2026'],
 ['Room for dogs', 'Pet-friendly spots with outdoor seats get their own lists. The courtyard has a dog bed and a water bowl.', 'https://www.deccanherald.com/lifestyle/bengalurus-top-7-pet-friendly-spots-guaranteed-to-thrill-your-furry-friends-3783073', 'Deccan Herald, November 2025']
];
$('want').innerHTML = S.map(([h, d, u, n]) => `<div><h3>${h}</h3><p>${d}<br><a target="_blank" rel="noopener" href="${u}">${n}</a></p></div>`).join('');
}
