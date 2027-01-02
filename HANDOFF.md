# Handoff: Tale & Tumbler

A sample website for a **made-up** Bangalore cafe. This file is enough to carry on from a fresh session. Do not start again: everything below already exists.

## Now: real footage instead of drawn drinks (29 December)

The painted drinks looked like a cartoon, so the site is moving to real film and photos. Order: opening, menu, the rest. `main` stays as it is until Junior says yes.

- Done: the opening. `pages/site/film.js` plays 56 real frames as you scroll, with the name behind the glass. Frames come from `python tools/film.py <clip>`. Home no longer loads the 3D library.
- Slow phones, data saver and reduced motion get one still picture. No graphics at all gets a plain photo.
- Done: the menu. One real clip or photo per dish, each screen sliding over the last. `pages/site/board.js` plays them; names, prices and words are in `pages/site/menu.js`. The big word behind each dish is **inside the clip**: to change it, edit `tools/dishes.py` and run it on the Pexels files (links in `docs/CREDITS.md`).
- Three dishes were renamed to match real pictures: espresso tonic (lemon), cheeseburger (one patty), iced pour over. The croissant is now a chocolate croissant.
- Not done: inside, bar, garden, nights, book and find still show the old drawn look. Nine pages become five or six. Video wipes between pages. The 3D room goes on one page, or out.
- Clips, authors and which ones are usable: `docs/CREDITS.md`.

## Start here: branch `modern`, the new site (29 December 2026)

The live link still shows the older site from `main`. The new one is on branch `modern` and replaces it only when Junior says so. `docs/FEATURES.md` is the full list of ideas, with done or not done. Where it differs from the older notes below, it wins.

**How it is built.** One canvas for the whole site. `pages/site/`:
- `main.js`: starts the 3D, moves between pages without a reload, recovers if the phone takes the graphics memory back.
- `stage.js`: the letters, drinks, ice, beans, food. `home.js`: what happens at each point of the scroll.
- `world.js`: the modern cafe. `room/`: its shape and baked light. `ui.js`: order, booking, cursor, rings. `sound.js`: sound made in the browser.
- `menu.js`: **names and prices, change them here.** `tools/pages.mjs`: **the words on every page.** Do not edit the `index.html` files, they are written by it.
- `stills/`: pictures shown when a phone can't run 3D. After changing a scene: `node tools/stills.mjs`.

After any change: `npm run build:site`, `npm test`, `npm run dev`.

**The cafe model** is `blender/modern.py`; light by `bake_rest.sh`, reflections by `surround_modern.py`, dishes by `dishes.py export`. The light took about an hour, so leave the model alone unless the light is redone. Never bake with other 3D sites open: the laptop runs out of memory.

**Making it look real** comes before any new feature. `docs/REALISM.md` has the method, the results and what is left.

**Junior's verdict, 29 December:** the drinks still look like a 2D animation. True: the milk, ice and street are painted by code, on flat colour, with no table or shadow. This is the next thing to fix, before anything else.

**GitHub:** `modern` is pushed. `main` feeds the live link and stays untouched until Junior says so.

**The first room** (`pages/view`) is untouched and linked as "the first room".

## Run it (Windows, Mac or Linux)
Install [Git](https://git-scm.com) and [Node.js 22 or newer](https://nodejs.org), and have Chrome.

```
git clone https://github.com/bipinjr/CafeDemo.git
cd CafeDemo
npm install
npm run dev
```
Open the address it prints. To try a page on a phone, use the same wifi and the computer's IP address with that port.

Only for changing the 3D room or making new pictures: Python 3.11 to 3.13 and `pip install bpy numpy pillow scipy` (bpy is Blender as a Python package; check which Python version it needs). Run the scripts from inside `blender/`. Nobody needs this to work on the website: the pictures and baked light are files in this repository.

## The brief
- Warm and cosy, dynamic but clean and polished, premium, memorable to a human. **Not over-designed, no extras for their own sake.** Restraint wins over variety.
- Sections agreed: opening, menu as a magic book, dishes, table booking, order ahead, day to night room, a secret special page, Instagram, find us, and a search preview.
- Signature moment: a brass tumbler of filter coffee, its froth turns to golden dust, the dust becomes the menu book.
- 10 to 15 short films made in Google Flow will join later (prompts in `pages/ideas`).
- Eleven small touch replies on buttons and links, the same quiet family across the site.
- Speed: lazy pictures, saved menu, instant feedback on Add.
- No blur anywhere, every change smooth.

## Limits
- Nothing of other people's goes on the site: no pictures, wording, code or layouts. References are links to learn from.
- No real person or real cafe is named anywhere on the pages.
- No invented reviews, awards or numbers. Booking and ordering are demos: they send nothing, store nothing, and say so quietly.
- Keep `noindex` on every page. **Do not put the site online** without the repository owner's clear yes.
- Commits carry the owner's name only, with no co-author or tool credit line.
- Installing a skill or package from someone's repository needs the owner's yes first. Ordinary npm packages are fine.

## Read first
1. `docs/STYLE.md`: the house standard. Hold every piece to it. The "Changes agreed" part at the top wins.
2. `docs/SITE-PLAN.md`: twelve rules with numbers and the site screen by screen, about 7.5 phone screens, five motions.
3. `docs/REFERENCES.md`: what the best cafe photos teach, and the five changes our room needs.

## What is here
| Folder | State |
|---|---|
| `pages/site` | **The site.** One page: opening with the coffee film, the menu book, three dishes, the room by day and night, table booking, order ahead, find us. `book.js` is the pour, dust and book, `gl.js` its drawing, `times.js` opening hours and booking times, `main.js` the rest. After a change: `npm run build:site`, `npm test`. |
| `pages/view` | **Finished.** Walk through the 3D cafe, linked from the site as "Walk around inside". Build with `npm run build:view`. |
| `pages/fx2`, `pages/fx` | Lab pages with effects, not part of the site. fx2 loads and scrolls clean at 412, 360 and 1280 wide; its effects were not tried one by one with keyboard or reduced motion. |
| `pages/ideas` | **Finished.** 15 Flow prompts, first ten marked, and 30 Pinterest links. |
| `blender` | Source of the room, tumbler film, dishes. `plates.py` makes the three dish pictures. |
| `tools` | `stills.mjs` takes the site's room and table pictures from the 3D room, `shot.mjs` opens a page for screenshots, `test.mjs` checks hours and booking times. |

## 3D room
`cafe.py` is the layout (13 x 10 m, 11 zones, each with a reason in `pages/view/main.js`), `build.py` the light and materials. The light was baked in the cloud in about 40 minutes, so don't repeat it unless the room changes: the results belong in `pages/view/3d/` (`cafe.bin`, `cafe.json`, `*_day.webp`, `*_night.webp`). If those are missing there, they come in a later commit; the last line of this file says so.

## Decided, and why
- **Look:** red oxide floors of old Bangalore homes, clay plaster, bottle-green tiles, brass. Not cream with a terracotta accent, which is what every generated page looks like.
- **Type:** Young Serif and Figtree.
- **One world:** flat drawn illustrations were dropped for rendered brass, so everything looks photographed in one place.
- **Cut:** percent loader, letters that trade places, hanging lantern menu, endless photo wall, page peel, metre-pull game, drawn coffee story, pills, cards, glow, sticky chip strips. They were extras.

## Where it stands

### Done
- The site in `pages/site`, checked in simulated Chrome at 412x892, 360x640 and 1280x800: no sideways scroll, no console errors. Also checked: keyboard, reduced motion, no WebGL, and the page without JavaScript (menu readable, booking off).
- The paper menu book won over the leather one, which is deleted (it is still in git history).
- New dish pictures on the cafe's own table. The old ones looked computer-made.
- 3D room: black patches in the baked light repaired, lanterns glow amber at night, the slow-phone protection works again (a wrong check kept it off), the chalkboard lists the same dishes and prices as the menu, wording speaks to guests.
- All 11 places looked at by day, plus the picture version for phones without 3D.

### Half done
- Room polish from `docs/REFERENCES.md` (darker shadows, one patch of sun, better floor) needs a new light bake. Left alone on purpose.
- Flow films are not made yet, so nothing on the site waits for them.
- A search preview picture and the final web address are left for the day it goes online.

### Needs the owner
1. **GitHub sign-in**, if the newest commits are not on GitHub: run `git push` once and sign in when the window opens.
2. **This repository is public.** If it should be private, change it in the repository's settings on GitHub.
3. **Try it on a real mid-range Android phone**, above all the coffee turning into the book and the 3D room.
4. A yes before anything goes online.

### Worth knowing
- `blender/fix_light.py` has already run on `pages/view/3d/cafe.bin`. Run it again only after a fresh `cafe.bin` is exported, then `node tools/stills.mjs`.
- The address, hours, dishes and prices are made up. The menu lives in `pages/site/index.html`, the hours in `pages/site/times.js`.
- On page one the coffee pours by itself once a visit. The gold dust also plays once a visit, after that the book opens quickly.
- Ready for Vercel: import the repository and press Deploy, `vercel.json` holds the settings. Only `site` and `view` are published, the lab pages stay out. Not deployed yet, that still needs the owner.
