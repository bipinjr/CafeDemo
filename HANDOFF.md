# Handoff: Tale & Tumbler

A sample website for a **made-up** Bangalore cafe. This file is enough to carry on from a fresh session. Do not start again: everything below already exists.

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
| `pages/ideas` | **Finished.** 15 Flow prompts to copy, first ten marked, and 30 Pinterest links in 8 sections, each one looked at. |
| `pages/sig-b` | **Nearly finished, the front runner.** Scroll pours the coffee, "See the menu" turns froth to gold dust, a bottle-green book opens, pages bend under the finger, Add counts an order. Source `main.js` + `gl.js`, build with `npm run build:book`. |
| `pages/sig-a` | **Half done.** The rival version with a brown leather book rendered in Blender (`blender/book/frames`). Page not joined to its frames yet. |
| `pages/fx2` | **Half done.** The small page of kept effects: arch opening, day to evening, dishes, candle, room to page, small touches. Written, last checks not done. |
| `pages/fx` | Old page with 14 effects. Kept only to borrow from. |
| `pages/view` | **Half done.** Walk through the 3D cafe, day and night, tap a table in the plan. Code written and calmer panel started. See "3D room" below. |
| `blender` | Source of the room, tumbler film, dishes, book. `seq/` is the tumbler film, `out/` the pictures (`st-` final, `lo-` small drafts). |

## 3D room
`cafe.py` is the layout (13 x 10 m, 11 zones, each with a reason in `pages/view/main.js`), `build.py` the light and materials. The light was baked in the cloud in about 40 minutes, so don't repeat it unless the room changes: the results belong in `pages/view/3d/` (`cafe.bin`, `cafe.json`, `*_day.webp`, `*_night.webp`). If those are missing there, they come in a later commit; the last line of this file says so.

## Decided, and why
- **Look:** red oxide floors of old Bangalore homes, clay plaster, bottle-green tiles, brass. Not cream with a terracotta accent, which is what every generated page looks like.
- **Type:** Young Serif and Figtree.
- **One world:** flat drawn illustrations were dropped for rendered brass, so everything looks photographed in one place.
- **Cut:** percent loader, letters that trade places, hanging lantern menu, endless photo wall, page peel, metre-pull game, drawn coffee story, pills, cards, glow, sticky chip strips. They were extras.

## Next, in order
1. Open `pages/sig-b` on a real phone. Fix: after the book closes nothing should sit behind it; check the dust frame, the cover should appear without covering half a word of the heading; price and row lines during a page turn. Compare with sig-a's leather book and keep one. Delete the other.
2. Finish `fx2`: look at each effect at 412x892, then 360 and 1280 wide, keyboard and reduced motion.
3. Finish `view`: check all 11 places against the pictures in `blender/out`, the table plan, the fallback without 3D.
4. Room polish from `docs/REFERENCES.md` (darker shadows, one clear patch of sun, better floor). This needs a new bake, so do all five at once or leave it.
5. Have fresh eyes judge phone screenshots: first what can go, then what can be better. Fix before showing.
6. Build the site itself from `docs/SITE-PLAN.md` as one static page, using sig-b for the menu and the view's plan for booking.
7. Add the Flow films when they arrive, with the matching still as the first frame.
8. Going online waits for the owner's yes.

## Honest weak spots
- Dishes look a little computer-made, the cakes most. Show three at most, or wait for the films.
- Nothing has run on a real mid-range Android yet, only a simulated phone on a computer.
- The Flow prompts have not been run in Flow.
- The 17 motion sites behind the effects were read about; 19 cafe and hotel sites were seen as still pictures, none watched moving.

**State of the renders in this commit:** tumbler film 32 of 48 frames, night light and final room pictures still rendering. They follow in later commits.
