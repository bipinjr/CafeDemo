"""Turns the opening clip into steady scroll frames plus one cut-out of the glass.
python tools/film.py clip.mp4   (needs opencv, numpy, pillow; writes pages/site/film/)
Clip: pexels.com/video/28178530, see docs/CREDITS.md"""
import cv2, numpy as np, os, sys, glob
from PIL import Image
OUT, N = 'pages/site/film/', 56
cap = cv2.VideoCapture(sys.argv[1]); F = []
while True:
    ok, f = cap.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]; k = W / 720
# the glass drifts in the shot: follow marks on it and hold it where the first frame has it
g0 = cv2.cvtColor(F[0], cv2.COLOR_BGR2GRAY); area = np.zeros_like(g0); area[int(440 * k):int(980 * k), int(128 * k):int(604 * k)] = 255
p0 = cv2.goodFeaturesToTrack(g0, 500, .01, 8, mask=area); p, prev, M, err = p0.copy(), g0, [np.float32([[1, 0, 0], [0, 1, 0]])], []
live = np.ones(len(p0), bool)
for f in F[1:]:
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); q, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p, None, winSize=(31, 31), maxLevel=4); live &= st[:, 0] == 1
    m, inl = cv2.estimateAffinePartial2D(q[live], p0[live], ransacReprojThreshold=3); M.append(m.astype(np.float32)); err.append(inl.mean()); p, prev = q, g
A = np.array(M); ker = np.hanning(11); ker /= ker.sum(); A = np.stack([np.convolve(np.pad(A[:, i, j], 5, 'edge'), ker, 'valid') for i in range(2) for j in range(3)], 1).reshape(-1, 2, 3)
print('frames', len(F), 'marks that agree', round(min(err), 2), 'drift px', np.abs(A[:, :, 2]).max().round(1))
os.makedirs(OUT, exist_ok=True)
for old in glob.glob(OUT + '[ls][0-9]*.webp'): os.remove(old)
S = [cv2.warpAffine(F[int(round(i))], A[int(round(i))], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for i in np.linspace(0, len(F) - 1, N)]
# red: the whole glass. green: what you can't see through, ice and coffee. blue: how near it is, soft
def shape(pts): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * k * 16)], 255, cv2.LINE_AA, 4); return m
rim = [(366 + 230 * np.cos(a), 464 + 20 * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 40)]
glass = shape(rim + [(596, 520), (594, 640), (589, 780), (580, 880), (566, 960), (545, 1010), (510, 1046), (460, 1068), (400, 1078), (340, 1077), (280, 1068), (225, 1046), (182, 1008), (158, 950), (146, 880), (138, 780), (135, 640), (136, 520)])
solid = shape([(136, 700), (150, 680), (205, 655), (208, 632), (290, 622), (335, 622), (372, 606), (404, 622), (440, 640), (462, 665), (480, 690), (520, 712), (594, 716), (592, 1090), (130, 1090)])
near = cv2.GaussianBlur(cv2.dilate(glass, np.ones((25, 25))), (0, 0), 34 * k)
mask = cv2.merge([near, cv2.GaussianBlur(cv2.min(solid, glass), (0, 0), 4 * k), cv2.GaussianBlur(glass, (0, 0), 1.0 * k)])
total = {}
for tag, w, q in (('l', 1080, 58), ('s', 720, 52)):
    size = (w, w * H // W)
    for i, f in enumerate(S): Image.fromarray(cv2.cvtColor(cv2.resize(f, size, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).save(f'{OUT}{tag}{i:02d}.webp', quality=q, method=6)
    total[tag] = sum(os.path.getsize(x) for x in glob.glob(f'{OUT}{tag}[0-9]*.webp'))
print({t: f'{b / 1e6:.2f} MB' for t, b in total.items()})
Image.fromarray(cv2.cvtColor(cv2.resize(mask, (540, 960), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).save(OUT + 'mask.webp', lossless=True)
# what fills the sides on a wide screen: the same shot mirrored outward, far out of focus
b = np.concatenate([S[0][:, ::-1], S[0], S[0][:, ::-1]], 1); b = cv2.GaussianBlur(cv2.resize(b, (324, 192), interpolation=cv2.INTER_AREA), (0, 0), 11)
Image.fromarray(cv2.cvtColor(b, cv2.COLOR_BGR2RGB)).save(OUT + 'far.webp', quality=80)
if '--check' in sys.argv:
    row = []
    for i in (0, 18, 37, 55):
        f = S[i].astype(float); m = glass[..., None] / 255; s = solid[..., None] / 255; f = f * (1 - .5 * (1 - m)); f[..., 2:] += 60 * s * m; row.append(cv2.resize(f.clip(0, 255).astype(np.uint8), (450, 800))[230:700])
    cv2.imwrite('.shots/lab/film.png', np.concatenate(row, 1))
