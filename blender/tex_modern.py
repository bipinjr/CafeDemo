"""Surfaces of the modern cafe: microcement, board-marked concrete, pavers, glazed tile, pale ash, the menu board, posters."""
import numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw, ImageFont
g = np.random.default_rng(3)
def n(s, sig, oct=3):
    o = np.zeros((s, s))
    for k in range(oct): a = nd.gaussian_filter(g.normal(size=(s, s)), sig / 2 ** k, mode='wrap'); o += a / a.std() / 1.7 ** k
    return o / o.std()
def save(name, a): Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f'tex/{name}.png')
S = 1024
v = 196 + 5 * n(S, 90) + 2.6 * n(S, 14) + 1.4 * g.normal(size=(S, S)); save('cement', v[..., None] * [1, .985, .955])
v = 188 + 6 * n(S, 70) + 3 * n(S, 9) + 1.6 * g.normal(size=(S, S))
for x in (0, 512): v[:, x:x + 3] -= 34
for y in (0,): v[y:y + 3] -= 34
Y, X = np.mgrid[0:S, 0:S]
for cx in (110, 402, 622, 914):
    for cy in (180, 844): d = np.hypot(X - cx, Y - cy); v -= 46 * np.exp(-(d / 9) ** 4)
save('conc', v[..., None] * [1, .99, .965])
v = 170 + 7 * n(S, 40) + 4 * n(S, 4) + 3 * g.normal(size=(S, S)); a = v[..., None] * [1, .985, .95]
for i in range(4):
    for j in range(2): a[j * 512:(j + 1) * 512, i * 256:(i + 1) * 256] *= g.uniform(.92, 1.06)
for x in range(0, S, 256): a[:, x:x + 7] *= .62
for y in range(0, S, 512): a[y:y + 7] *= .62
save('paver', a)
s = 512; a = np.full((s, s, 3), 240.); c = s // 4
for i in range(4):
    for j in range(4): a[j * c:(j + 1) * c, i * c:(i + 1) * c] *= g.uniform(.86, 1.02)
a *= (1 + .02 * n(s, 20))[..., None]
for k in range(0, s, c): a[:, k:k + 5] = 205; a[k:k + 5] = 205
save('tile', a)
w = np.asarray(Image.open('tex/wood.png').convert('RGB')).astype(float); l = w.mean(2, keepdims=True); l = (l - l.mean()) * .55; save('ash', np.array([214, 184, 146]) + l * [1, .95, .85])
F = lambda z, f='disp': ImageFont.truetype(f'fonts/{f}.ttf', z)
im = Image.new('RGB', (1500, 620), (22, 23, 26)); d = ImageDraw.Draw(im)
cols = [[('Espresso', '140'), ('Flat white', '190'), ('Iced latte', '220'), ('Pour over', '260'), ('Cold brew tonic', '260')], [('Strawberry matcha', '290'), ('Butter croissant', '180'), ('Burnt cheesecake', '290'), ('Chilli egg bun', '280'), ('Smash burger', '360')]]
for c_, L in enumerate(cols):
    for i, (t, p) in enumerate(L): x = 50 + c_ * 690; y = 90 + i * 110; d.text((x, y), t, font=F(56), fill=(240, 238, 230), anchor='lm'); d.text((x + 560 + c_ * 150, y), p, font=F(56), fill=(255, 104, 160), anchor='rm')
im.save('tex/mboard.png')
