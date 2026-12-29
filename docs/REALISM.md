# Making it look like a photo

This comes before any round three feature.

**Measure:** `node tools/stills.mjs`, then `python tools/realism.py pages/site/stills/*.webp`. Eleven real cafe photos gave: dark (under 15 % brightness) 25 to 49 %, colour strength 0.05 to 0.20. The old room gave 3 to 5 % and 0.27.

**Fix in this order**
1. Light: one strong source, hard-edged patches of sun, corners allowed to go dark. Warm lamps only at night.
2. Colour: neutral greys, wood, concrete, black metal, one accent per view, no orange wash.
3. Glass and drinks: thick base, bright rim, dark edges, bent view through liquid, uneven milk, irregular ice, drops, a coloured patch of light on the table. Contact shadow under everything.
4. Surfaces: true size, roughness that varies, 1 to 3 mm rounded edges, soft floor reflections.
5. Food: uneven browning, crumbs, wet and dry spots, no two slices alike.
6. Life: chairs turned 3 to 15 degrees, cables, a half-drunk glass, crumpled tissue, no exact repeats.
7. Camera: 1.15 m seated, 1.6 m standing, 35 to 50 mm lens, straight verticals, faint grain, slight blur up close.
8. Outside the window: brighter than inside, slightly blown out.

**Test:** our picture beside three real photos of the same thing, same size, both numbers. Hero drink first, then the window seat, then the room. If a dish can't pass, use a free Unsplash or Pexels photo and log link and licence here.

## Log

**29 December 2026**

- Hero drink: checked beside three real iced lattes. Now has folded milk, ice against the glass, a froth line, dark edges, a thick base and a slightly raised camera. Close, but still a render: the flat colour behind it gives it away, and the drink floats on purpose during the scroll.
- Window seat: was the worst view. Now has a street with trees, flats, a wall and a road, slightly out of focus, the window frame, and two part-drunk cups.
- Room: calmer colour, darker corners, uneven shine, grain, a longer lens.
- First visit: shaders are built during the loader. The name used to take about 11 seconds to appear on a first visit, now about 3 (measured on a laptop at phone size, not on a real phone).

**What still gives the room away, worst first**
1. Too dark in one place, too even in others: the bar wall is nearly black, while the window bar has only 4 % dark.
2. Clean flat colour on the pink bar front and chairs: no wear, no stitching, no scuffs.
3. Plants are a few big smooth leaves. The burger, croissant and cheesecake have not been compared with photos yet.
4. Nothing lived-in: no cables, bags or crumpled tissue. Needs the Blender model changed and the light baked again, about an hour.

Comparison photos are kept off the repository. None of them is used on the site.
