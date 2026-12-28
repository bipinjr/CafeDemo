# The plan for the site

Drawn from looking at 19 well-made cafe, restaurant and hotel sites on a phone screen, 28 December 2026.

## 3. Twelve rules for our site

1. **At most 6 things on the first screen**, header included: name, Menu, Book, one line, one button, one picture.
2. **At most 8 phone screens in all** (about 7,000px at 412 x 892), with the book closed. Lula does it in 4.4; Troebel's 20 is the warning.
3. **The name is the biggest thing on the site and is used big once.** Two lines, as wide as the margins allow, about 72 to 80px at 360 wide. No other phone type goes above 32px.
4. **Two families, five phone sizes:** 15, 17, 21, 32 and the name. Laptop headings 56, name up to 160.
5. **20px side margin, all left aligned.** 24px between picture and its text, 48px between dishes, 96px between sections. No other gaps.
6. **70 / 20 / 10.** On each screen about 70% picture or one ground colour, 20% a second, under 10% for the action colour.
7. **Portrait pictures for the phone, made at 4:5 or 9:16.** Never crop the laptop picture. Leave a calm area, at least 30% of the height, where any words sit.
8. **Menu and booking are never more than one tap away.** Two written words in a 56px header that stays put. No menu icon, no bottom bar as well.
9. **Menu rows:** name in 21px serif, price right in 17px tabular figures, one 15px line only if the dish needs it, hairline, 64px or taller. Four categories at most as plain words in one line.
10. **One motion per section, five on the whole site.** Everything else simply is there. Content is visible before any script runs, so nothing can get stuck invisible.
11. **Something real on screen within 1.5 seconds on a mid-range phone.** The still picture and name come first and the pour starts over them. No loading screen, no percentage. Opening pictures under 250KB together, before any film or 3D.
12. **The signature is 2.5 seconds at most, plays once a visit, stops on any touch.** Pressing Menu a second time opens the book in 600ms with no pour and no dust.

## 4. What to change in STYLE.md

1. **Brass cannot be the action colour everywhere.** Measured: brass on plaster is 1.48 to 1, so the button melts into the page; milk text on brass is 1.96, which fails. Write: on plaster the action is red oxide with milk text (6.35). On oxide, green or a picture it is brass with ink text (7.63). Brass is never a text colour on plaster or oxide (3.23).
2. **Give the name its own size.** A 48px ceiling on phones is why the page may look timid beside these sites. Allow 72 to 80px for the name only, and lower ordinary phone headings to 32. That gives more drama with less on the page.
3. **Add limits you can count.** "Quiet" and "nearly empty" cannot be checked. Add rules 1, 2, 6 and 10 above: 6 things, 8 screens, 70/20/10, five motions. Also say that oxide and bottle green never touch (1.33 between them), so plaster or a picture always sits between.
4. **Plan the opening for a slow phone.** The file asks for 60 frames a second but says nothing on what shows first, how long the signature runs or how often it repeats. Add rules 11 and 12. The Vineyard's blank screen is what this prevents.
5. **Say more about the pictures; they decide whether this looks premium.** All the good sites win on one believable picture. Add: every picture has a phone crop with a calm area; each has one sign of use (a pulled-out chair, a spoon, a bitten corner, steam); no black cut-outs. On the current renders: the room is strong, but it is wide and full of detail, and the cakes still look computer-made (perfectly round berries, flat cream, clean edges). Use fewer dishes, closer, on the cafe's own table, or wait for the films. Eight weak dishes cost more than three good ones.

Leave alone: one signature moment, no labels above headings, no pills, plain words, the arch, sentence case. The evidence backs all of these. Several award sites break them and are weaker for it.

## 5. The phone site, screen by screen

Six sections and a footer, about 7.5 screens. The book and the forms open over the page, so they add no length.

**Header, always there (56px).** "Menu" left, "Book a table" right, both as words. The small name appears between them once the big one has scrolled away. Still. Plaster ground after the first screen.

**1. Opening (1 screen).** Portrait picture of the room or the counter with the brass tumbler; "Tale & Tumbler" on two lines; one line on what and where; one button, "See the menu". Five things with the header.
- Moves: the pour, once. Steam or froth only, 2.5 seconds at most, ending on a still tumbler.
- Still: name, words, button, room.

**2. The menu book (opens over the page).** Pressing Menu or the button turns the froth to gold dust and the dust into the book. One page per category: a heading, 5 to 7 rows. "Add" sits on each row, so the book is also where you order. "Plain list" stays visible for anyone who wants no book. Close is a word.
- Moves: dust to book the first time, a page turn after that, following the finger.
- Still: every row, price and button. Rows never arrive one by one.

**3. Three dishes (2 screens).** Heading, then three large pictures, name and price under each, all left aligned. Pressing one opens it in the book at that page. Not a grid, not a slider.
- Moves: nothing on scroll. On press, the picture grows into the book page in 600ms.
- Drop "lifts off the page" as a second effect. The book has already done the magic.

**4. The room, day and night (1 screen).** One full-width portrait picture, two words under it: "Day" and "Night", with the hours for each.
- Moves: the light changes across the picture in 900ms when pressed. It starts on whatever the time in Bangalore is.
- Still: camera, furniture, page colours. Changing the whole site's colours would be a second show for the same idea.

**5. Book a table (1 screen).** The room from above, or a plain plan, with 5 or 6 real tables. Pick a table, then day, time and people, then one button. Confirm in a sentence: "Window table for two, Friday at 6."
- Moves: a lamp comes on over the chosen table, 250ms.
- Still: the plan and form. The form must work without touching the picture. As a sample it says plainly that nothing is really booked.

**6. Order ahead (no section).** It appears only after something is added: a single 56px line at the bottom, "2 items, Rs 260, collect in 15 minutes". Pressing it opens the list and "Pay at the counter".
- Moves: a brass token drops once when the first item is added, 250ms. After that only the number changes.
- This removes a whole section and keeps the promise.

**7. Find us, and Instagram (1.5 screens).** Address, hours, "Open now until 11", Directions and Call as words. Below, one row of three square pictures and the word "Instagram". No feed, no follower count. Bottle green footer with the name small.
- Moves: nothing.

**Motions in all: five.** Pour into book, dish into page, day to night, lamp over the table, the token. The page turn belongs to the first.

**Cut or keep off the front:** story section, reviews, press logos, a newsletter box, events, a moving strip, sound button, loading screen. The secret page can stay as one unmarked extra page at the back of the book: it costs no screen and nobody has to be told.

**If only three things get done:** a true portrait opening picture, a menu readable within a second of pressing Menu, and three dishes that look good enough to eat.
