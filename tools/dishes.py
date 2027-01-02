"""Turns the menu footage into short clips with the dish's word standing behind the dish.
python tools/dishes.py <folder with the Pexels files> <Funnel Display .ttf> [dish ...] [--check]
Needs opencv, numpy, pillow and ffmpeg. Writes pages/site/dish/. Files and links: docs/CREDITS.md
To change a big word, edit it here and run again; the name in the list lives in pages/site/menu.js."""
import cv2, numpy as np, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W, H, OUT = 1080, 1920, 'pages/site/dish/'
# clip, from, to (s), back: play forwards then backwards. y: middle of the word. dim: how dark the surroundings go.
# cut: outline of what stands in front of the word, as parts of the first frame. key: for hands that move, found by colour instead
D = {
 'latte': dict(clip='38095860', t=(11.9, 15.4), word='LATTE', y=.375, dim=.50, seen=.45, rim=(.402, .455), cut=[
   [(.225,.402),(.72,.402),(.715,.46),(.705,.53),(.70,.60),(.71,.68),(.725,.74),(.72,.80),(.70,.86),(.66,.91),(.62,.94),(.5,.95),(.36,.945),(.29,.92),(.24,.87),(.21,.81),(.20,.74),(.215,.66),(.235,.58),(.237,.50),(.23,.45)],
   [(.13,.155),(.18,.155),(.335,.45),(.285,.45)]]),
 'matcha': dict(clip='32951019', t=(0, 5), word='MATCHA', y=.385, dim=.44, cut=[
   [(.418,.445),(.47,.425),(.53,.418),(.53,.40),(.55,.39),(.60,.395),(.615,.42),(.66,.425),(.715,.44),(.705,.55),(.695,.66),(.69,.725),(.66,.745),(.56,.75),(.45,.742),(.43,.72),(.425,.6)],
   [(.38,.293),(.43,.293),(.47,.44),(.43,.45)]]),
 'tonic': dict(clip='12555598', t=(0, 0), word='TONIC', y=.315, dim=.80, cut=[
   [(.27,.375),(.33,.355),(.40,.345),(.50,.337),(.6,.345),(.66,.355),(.72,.372),(.735,.47),(.745,.6),(.75,.75),(.745,.88),(.74,.94),(.5,.965),(.29,.945),(.275,.87),(.265,.7),(.262,.55),(.268,.44)]]),
 'burger': dict(clip='40801655', t=(0, 2.0), word='BURGER', y=.285, dim=.58, cut=[
   [(.228,.45),(.25,.40),(.30,.355),(.38,.325),(.50,.312),(.63,.325),(.73,.35),(.80,.385),(.855,.425),(.86,.45),(.85,.47),(.84,.495),(.88,.51),(.88,.54),(.86,.575),(.8,.605),(.65,.62),(.45,.612),(.3,.585),(.24,.55),(.225,.515),(.27,.49),(.25,.47)],
   [(.508,.157),(.535,.157),(.535,.325),(.508,.325)]]),
 'flatwhite': dict(clip='40047478', t=(4.7, 9.0), once=True, word='FLAT WHITE', y=.215, dim=.78, key='shirt'),
 'pour': dict(clip='27967694', t=(0, 3.2), word='POUR OVER', y=.205, dim=.85, down=.09, cut=[
   [(.232,.25),(.28,.232),(.5,.235),(.76,.255),(.755,.275),(.75,.31),(.70,.35),(.66,.40),(.60,.46),(.72,.475),(.74,.495),(.74,.51),(.71,.53),(.70,.74),(.84,.75),(.87,.83),(.5,.92),(.1,.80),(.2,.765),(.31,.755),(.2,.7),(.17,.64),(.19,.58),(.25,.535),(.27,.51),(.27,.49),(.40,.46),(.33,.38),(.235,.28)]]),
 'croissant': dict(clip='37567225', t=(0, 3.7), once=True, crop=.09, word='CROISSANT', y=.215, dim=.80, key='cloth'),
 'cheesecake': dict(clip='32517227.jpg', word='CHEESECAKE', y=.275, dim=.46, edge=40, cut=[
   [(.27,.34),(.60,.285),(.66,.285),(.68,.35),(.76,.46),(.90,.6),(.94,.70),(.9,.705),(.6,.62),(.32,.53),(.28,.42)]]),
}
src, font, rest = sys.argv[1], sys.argv[2], sys.argv[3:]; check = '--check' in rest; pick = [a for a in rest if a in D] or list(D)
os.makedirs(OUT, exist_ok=True)

def fit(f, crop=0): # crop: trims the left, where a napkin has a mark on it
    f = f[:, int(f.shape[1] * crop):]; h, w = f.shape[:2]; tw = min(w, int(h * 9 / 16)); th = min(h, int(tw * 16 / 9)); x, y = (w - tw) // 2, 0
    return cv2.resize(f[y:y + th, x:x + tw], (W, H), interpolation=cv2.INTER_AREA)
def frames(d):
    p = os.path.join(src, d['clip'])
    if p.endswith('.jpg'): return [fit(cv2.imread(p))]
    c = cv2.VideoCapture(p + '.mp4'); fps = c.get(cv2.CAP_PROP_FPS); skip = 2 if fps > 45 else 1; a, b = (int(x * fps) for x in d['t']); c.set(cv2.CAP_PROP_POS_FRAMES, a); F = []
    for i in range(b - a + 1):
        ok, f = c.read()
        if not ok: break
        if i % skip == 0: F.append(fit(f, d.get('crop', 0)))
    d['fps'] = fps / skip; return F
def cutout(f, polys):
    s = (W // 2, H // 2); g = np.zeros((s[1], s[0]), np.uint8)
    for p in polys: cv2.fillPoly(g, [np.int32(np.array(p) * s)], 255, cv2.LINE_AA)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)); sure, near = cv2.erode(g, k), cv2.dilate(g, k); m = np.full(g.shape, cv2.GC_BGD, np.uint8); m[near > 0] = cv2.GC_PR_BGD; m[g > 127] = cv2.GC_PR_FGD; m[sure > 0] = cv2.GC_FGD
    cv2.grabCut(cv2.resize(f, s, interpolation=cv2.INTER_AREA), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    o = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8); thin = cv2.subtract(g, cv2.dilate(sure, k)); o = cv2.max(o, thin) # straws and sticks are too thin to find, keep as drawn
    o = cv2.morphologyEx(cv2.morphologyEx(o, cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); return cv2.GaussianBlur(cv2.resize(o, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 2)
def moves(F, m):
    """how the dish drifts from the first frame, smoothed"""
    g0 = cv2.cvtColor(F[0], cv2.COLOR_BGR2GRAY); p = p0 = cv2.goodFeaturesToTrack(g0, 400, .01, 9, mask=cv2.erode(m, np.ones((15, 15)))); live = np.ones(len(p0), bool); M, prev = [np.float32([[1, 0, 0], [0, 1, 0]])], g0
    for f in F[1:]:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); q, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p, None, winSize=(31, 31), maxLevel=4); live &= st[:, 0] == 1; a, _ = cv2.estimateAffinePartial2D(p0[live], q[live], ransacReprojThreshold=3); M.append(a.astype(np.float32)); p, prev = q, g
    return M
def keyed(f, how):
    """hands and jugs in front of plain cloth: whatever is not the cloth"""
    h = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 2), cv2.COLOR_BGR2HSV).astype(float); v, s = h[..., 2], h[..., 1]
    o = (v - 62) / 26 if how == 'cloth' else np.maximum((s - 52) / 22, (74 - v) / 18)
    o = (o.clip(0, 1) * 255).astype(np.uint8); o = cv2.morphologyEx(o, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); return cv2.GaussianBlur(cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8)), (0, 0), 1.5)
def lettering(word, y):
    """the word across the frame, clear of the sides a tall phone cuts off"""
    f = ImageFont.truetype(font, 200); x0, a, x1, b = f.getbbox(word); size = int(200 * W * .90 / (x1 - x0)); f = ImageFont.truetype(font, size); x0, a, x1, b = f.getbbox(word)
    im = Image.new('L', (W, H)); ImageDraw.Draw(im).text(((W - (x1 - x0)) / 2 - x0, y * H - (a + b) / 2), word, fill=255, font=f); return np.array(im)

INK = np.float32([210, 231, 243]) # cream, in BGR
for k in pick:
    d = D[k]; F = frames(d); down = int(d.get('down', 0) * H); word = lettering(d['word'], d['y']); out = []; M = None
    if 'cut' in d: m0 = cutout(F[0], d['cut']); M = moves(F, m0) if len(F) > 1 else [np.float32([[1, 0, 0], [0, 1, 0]])]
    for i, f in enumerate(F):
        f = f.astype(np.float32)
        if M: m = cv2.warpAffine(m0, M[i], (W, H)).astype(np.float32)[..., None] / 255; half = np.float32([[1, 0, 0], [0, 1, 0]]) * .55 + M[i] * .45; w = cv2.warpAffine(word, half, (W, H)) # the word moves less than the dish, so it stands further back
        else: m = keyed(F[i], d['key']).astype(np.float32)[..., None] / 255; w = word
        grey = f @ np.float32([.1, .6, .3]); back = (f * .72 + grey[..., None] * np.float32([.80, .96, 1.10]) * .28) * d['dim']
        near = cv2.resize(cv2.GaussianBlur(cv2.resize(m[..., 0], (270, 480)), (0, 0), d.get('edge', 6)), (W, H))[..., None] if M else 1.; col = back * (1 - near) + f * .97 * near if M else back * (1 - m) + f * (d['dim'] + .12) * m
        hide = m[..., 0].copy()
        if 'rim' in d: a, b = (int((v * M[i][1, 1]) * H + M[i][1, 2]) for v in d['rim']); hide[a:b] *= d['seen'] # clear glass above the coffee
        a = (w / 255. * (1 - hide))[..., None] * .96; col = col * (1 - a) + INK * (.86 + .14 * grey[..., None] / 255) * a
        if down: top = cv2.GaussianBlur(col[:down][::-1], (0, 0), 24); col = np.concatenate([top, col[:H - down]]); band = cv2.GaussianBlur(col[down - 60:down + 60], (0, 0), 20); u = np.hanning(120)[:, None, None]; col[down - 60:down + 60] = col[down - 60:down + 60] * (1 - u) + band * u
        out.append(col.clip(0, 255).astype(np.uint8))
    Image.fromarray(cv2.cvtColor(out[-1 if d.get('once') else 0], cv2.COLOR_BGR2RGB)).save(f'{OUT}{k}.webp', quality=80, method=6)
    if check: cv2.imwrite(f'.shots/dish/o-{k}.png', np.concatenate([cv2.resize(out[j], (360, 640), interpolation=cv2.INTER_AREA) for j in np.linspace(0, len(out) - 1, 4).astype(int)], 1))
    if len(out) > 1 and not check:
        if not d.get('once'): out += out[-2:0:-1]
        for tag, w, q in (('l', 1080, 26), ('s', 720, 27)):
            p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(d['fps']), '-i', '-', '-vf', f'scale={w}:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(q), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', '-map_metadata', '-1', f'{OUT}{k}-{tag}.mp4'], stdin=subprocess.PIPE)
            for o in out: p.stdin.write(o.tobytes())
            p.stdin.close(); assert p.wait() == 0
    print(k, len(out), 'frames', {t: round(os.path.getsize(f'{OUT}{k}-{t}.mp4') / 1e6, 2) for t in 'ls' if os.path.exists(f'{OUT}{k}-{t}.mp4')}, flush=True)
