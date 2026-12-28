"""Builds fx2/img/*.webp and fx2/lamps.js from ~/w/out. Re-run it any time a new render lands:  python3 make_img.py
Best file wins: out/st-* (final), then out/lo-* (small), then the first room renders. Prints what each picture came from."""
import os, sys, json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
W = '../../blender/'; O = W + 'out/'; D = os.path.dirname(os.path.abspath(__file__)) + '/'; I = D + 'img/'
os.makedirs(I, exist_ok=True)
Z = Image.Resampling.LANCZOS
def pick(*n):
    for f in n:
        if os.path.exists(O + f): return f
def save(im, n, q=78): im.save(I + n + '.webp', quality=q, method=6); print(f'{n:12} {im.size} {os.path.getsize(I + n + ".webp") // 1024} KB')
def cover(im, w, h, cx=.5):
    s = max(w / im.width, h / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Z); x = min(max(0, int(im.width * cx - w / 2)), im.width - w); y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))
lin = lambda a: (np.asarray(a, 'f') / 255) ** 2.2
img = lambda a: Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype('uint8'))

# ---- the room by day, by dusk (sun gone, lanterns not lit yet) and by night
def lamps(night):
    a = np.asarray(night.convert('RGB'), 'f') / 255; h, w = a.shape[:2]; L = a.min(2); m = (L > .60) & (a.max(2) > .85); m[int(h * .5):] = 0
    d = nd.gaussian_filter(nd.distance_transform_edt(nd.binary_closing(m, iterations=2)), 1.2); r0 = w * .012
    pk = (d == nd.maximum_filter(d, size=int(w * .055) | 1)) & (d > r0); P = [(x, y, d[y, x]) for y, x in zip(*np.nonzero(pk))]; P.sort(key=lambda p: -p[2]); out = []
    for x, y, r in P:
        if all(np.hypot(x - q[0], y - q[1]) > 1.3 * max(r, q[2]) for q in out): out.append((x, y, r))
    lab, _ = nd.label(m); keep = {lab[int(y), int(x)] for x, y, r in out if r > w * .02}; out = [o for o in out if o[2] > w * (.02 if h > w else .012)]; m = np.isin(lab, [k for k in keep if k]) if h > w else np.isin(lab, [lab[int(y), int(x)] for x, y, r in out])
    return m, [[round(float(x) / w * 100, 1), round(float(y) / h * 100, 1), round(float(r) / w * 100, 1)] for x, y, r in out]
LP = {}
def room(n, size, old):
    pair = [pick(f'st-{n}-{m}.png') for m in ('day', 'night')]
    if all(pair): d, k = [cover(Image.open(O + f).convert('RGB'), *size) for f in pair]; src = pair
    else: d, k = [cover(Image.open(O + f).convert('RGB'), *size, old) for f in ('hero_day.png', 'hero_night.png')]; src = 'STAND-IN hero pair'
    m, LP[n] = lamps(k); a, b = lin(d), lin(k); q = np.sqrt(np.minimum(a, .55) * b); g = q @ np.array([.3, .6, .1], 'f'); q = q * .64 + g[..., None] * .36 * np.array([.97, .99, 1.04], 'f')
    glow = nd.gaussian_filter(nd.binary_dilation(m, iterations=2).astype('f'), 2)[..., None]; q = q * .42 * (1 - glow) + (a @ np.array([.3, .6, .1], 'f'))[..., None] * np.array([1.02, 1, .96], 'f') * .17 * glow
    save(d, n + '-day'); save(img(q), n + '-dusk', 72); save(k, n + '-night'); print('   from', src, 'lanterns', len(LP[n]))
room('tall', (720, 1280), .46); room('wide', (1440, 810), .5)
open(D + 'lamps.js', 'w').write('/* made by make_img.py: lantern centres and radii, in % of the picture */\nwindow.LAMPS=' + json.dumps(LP, separators=(',', ':')) + ';\n')

for n in ('court', 'counter', 'swing'):
    f = pick(f'st-{n}-day.png', f'lo-{n}-day.png'); save(cover(Image.open(O + f).convert('RGB'), 720, 1280), n); print('   from', f)

# ---- dishes, with one soft brown shadow falling right
for i in range(1, 5):
    a = Image.open(O + f'dish-{i}.png').convert('RGBA'); s = Image.new('RGBA', a.size, (42, 12, 6, 0)); al = Image.new('L', a.size); al.paste(a.getchannel('A'), (12, 22)); s.putalpha(al.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * .5))); s.alpha_composite(a)
    save(s, f'dish-{i}', 82)

# ---- the candle on its table, unlit and lit, worked out with the same camera as out/sp-candle.png
F = 88 / 36 * 760; el = .2; C = np.array([0, -7.2 * np.cos(el), .72 + 7.2 * np.sin(el)]); fw = np.array([0, np.cos(el), -np.sin(el)]); up = np.array([0, np.sin(el), np.cos(el)])
tex = lambda n: lin(Image.open(W + f'tex/{n}.png').convert('RGB'))
def samp(t, u, v): h, w = t.shape[:2]; return np.stack([nd.map_coordinates(t[..., c], [v * h % (h - 1), u * w % (w - 1)], order=1) for c in range(3)], -1)
wood, wall = tex('wood_dark'), tex('clay')
def table(name, w, h, cx, cy, s):
    f = F * s; x, y = np.meshgrid((np.arange(w) - cx) / f, (cy - np.arange(h)) / f); d = fw + x[..., None] * [1, 0, 0] + y[..., None] * up
    t = -C[2] / np.minimum(d[..., 2], -1e-4); p = C + d * t[..., None]; back = 2.1; on = (d[..., 2] < 0) & (p[..., 1] < back)
    tw = (back + 1.3 - C[1]) / d[..., 1]; pw = C + d * tw[..., None]; P = np.where(on[..., None], p, pw)
    base = np.where(on[..., None], samp(wood, P[..., 0] * .21 + .4, P[..., 1] * .21 + .3), samp(wall, P[..., 0] * .13 + .5, P[..., 2] * .13 + .1) * .8)
    fl = np.array([0, 0, 1.95]); v = fl - P; r2 = (v ** 2).sum(-1); nrm = np.where(on, v[..., 2], v[..., 1] * -1) / np.sqrt(r2); L = np.clip(nrm, 0, 1) / r2
    rr = np.hypot(P[..., 0], P[..., 1]); foot = np.where(on, 1 - .82 * (1 - np.clip((rr - .92) / .42, 0, 1) ** 1.3), 1)
    lit = base * (L * foot)[..., None] * np.array([6.6, 3.5, 1.45]) + base * .012; dark = base * np.array([.05, .05, .062]) * np.where(on, .75 + .25 * foot, 1)[..., None] * (1.1 - .35 * np.clip(x / .3, -1, 1))[..., None]
    sp = O + 'sp-candle.png'
    if os.path.exists(sp):
        c = Image.open(sp).convert('RGBA'); c = c.resize((round(700 * s), round(760 * s)), Z); a = np.asarray(c, 'f') / 255; al = a[..., 3:]; col = a[..., :3] ** 2.2; ox, oy = round(cx - 350 * s), round(cy - 380 * s)
        yy = np.arange(c.height)[:, None] / s; wick = 380 - F * ((np.array([0, 0, 1.44]) - C) @ up) / ((np.array([0, 0, 1.44]) - C) @ fw); g = np.exp(-np.clip(yy - wick, 0, None) / 105); wax = np.clip((a[..., 2:3] - .45) * 4, 0, 1)
        cl = col * np.array([1.05, .78, .48]) * .34 + wax * g[..., None] * np.array([1.0, .46, .13]) * .95 * (.35 + .65 * col); cd = col * np.array([.085, .083, .10])
        x0, y0, x1, y1 = max(ox, 0), max(oy, 0), min(ox + c.width, w), min(oy + c.height, h); S = np.s_[y0:y1, x0:x1]; T = np.s_[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
        lit[S] = lit[S] * (1 - al[T]) + cl[T] * al[T]; dark[S] = dark[S] * (1 - al[T]) + cd[T] * al[T]
    else: print('   sp-candle.png not there yet: table only')
    lit = lit / (1 + lit * .35); q = np.array([0, 0, 1.55]) - C; k = q @ fw
    save(img(dark), name + '-dark', 76); save(img(lit), name + '-lit', 80); print('   wick at %', round(cx / w * 100, 2), round((cy - f * (q @ up) / k) / h * 100, 2), 'one unit = % of width', round(f / k / w * 100, 2))
table('candle', 720, 1160, 360, 560, 1.0); table('candle-wide', 1440, 810, 720, 430, .82)

# ---- a real flame shape: blue foot, dark throat, bright body, thin orange edge
h, w = 300, 120; y, x = np.mgrid[0:h, 0:w]; v = (h - 14 - y) / (h - 30.); u = (x - w / 2 + .5) / (w / 2)
half = np.where(v > 0, np.clip(v, 0, 1) ** .42 * np.clip(1 - v, 0, 1) ** .9 * 1.12, 0) + 1e-6; q = np.abs(u) / half; body = np.clip((1.02 - q) * 3.2, 0, 1) * (v > 0) * (v < 1)
core = np.clip(1 - q ** 2, 0, 1) * np.clip((v - .14) / .2, 0, 1) * np.clip((.98 - v) / .35, 0, 1); al = body * np.clip(.12 + 1.2 * np.clip((v - .10) / .2, 0, 1), 0, 1) * np.clip((1 - v) / .22, 0, 1)
col = np.array([1, .50, .12]) * (1 - core[..., None]) + np.array([1, .93, .70]) * core[..., None]; b = np.clip(1 - v / .16, 0, 1)[..., None]; col = col * (1 - b) + np.array([.55, .45, .75]) * b
f = np.dstack([col, nd.gaussian_filter(al, 1.5)]); save(Image.fromarray((np.clip(f, 0, 1) * 255).astype('uint8')), 'flame', 90)

# ---- the brass pull at the end of the cord, turned on a lathe and lit from the left
s = 4; h, w = 88 * s, 44 * s; y, x = np.mgrid[0:h, 0:w]; yy = (y + .5) / s; xx = (x + .5) / s - 22
prof = np.interp(np.arange(0, 88, .25), [0, 1, 6, 9, 10, 13, 14, 16, 24, 38, 52, 62, 68, 70, 72, 75, 78, 81, 83.5, 85, 88], [0, 3.4, 4, 4, 7.4, 7.6, 5, 5.2, 6.6, 9.4, 12.6, 14.6, 15.2, 13, 13, 16, 16.4, 14, 9, 0, 0]); prof = nd.gaussian_filter1d(prof, 2.2)
R = np.interp(yy, np.arange(0, 88, .25), prof); dR = np.interp(yy, np.arange(0, 88, .25), np.gradient(prof, .25)); al = np.clip((R - np.abs(xx)) * s * .6 + .5, 0, 1); nx = np.clip(xx / np.maximum(R, .01), -1, 1); nz = np.sqrt(1 - nx ** 2); n = np.stack([nx, dR, nz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
r = 2 * n[..., 2:] * n - np.array([0, 0, 1]); G = lambda a, c, k: np.exp(-((a - c) / k) ** 2); E_ = .10 + .95 * G(r[..., 0], -.72, .13) + .28 * G(r[..., 0], .62, .16) + .22 * np.clip(-r[..., 1], 0, 1) + .12 * G(r[..., 0], -.2, .35)
col = E_[..., None] * np.array([1.0, .50, .155]) + (np.clip(E_ - .75, 0, 1)[..., None]) * np.array([.3, .4, .45]); a = np.dstack([np.clip(col, 0, 1) ** (1 / 2.2), al]); save(Image.fromarray((a * 255).astype('uint8')).resize((132, 264), Z), 'pull', 88)
