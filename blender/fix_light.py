"""Repairs black patches in the baked room light. Corners that sit inside a neighbouring piece bake as pure black, day and night,
and that black then spreads across the visible face. Each one takes the light of the nearest good corners facing the same way.
Run once after export.py:  python fix_light.py"""
import json, zlib, numpy as np
from scipy.spatial import cKDTree
D = '../pages/view/3d/'
H = json.load(open(D + 'cafe.json')); raw = bytearray(zlib.decompress(open(D + 'cafe.bin', 'rb').read())); size = len(raw)

def get(dt, ref, k):  # the packing written by export.py: one component after another, each as differences, byte planes split
    o, n = ref; w = np.dtype(dt).itemsize; b = np.frombuffer(raw, 'u1', n * w, o).reshape(w, n).astype('u8')
    d = sum(b[i] << np.uint64(8 * i) for i in range(w)).reshape(k, -1)
    return (np.cumsum(d, 1) & np.uint64((1 << 8 * w) - 1)).astype(f'u{w}').view(dt).T
def put(a, ref):  # bytes only
    o, n = ref; raw[o:o + n] = np.diff(a.T.astype('i4'), axis=1, prepend=0).astype('u1').tobytes()

ms = [m for m in H['meshes'] if m.get('day')]; lo, hi = np.array(H['lo']), np.array(H['hi']); P = []; N = []; Dy = []; Nt = []
for m in ms:
    P.append(lo + get('u2', m['pos'], 4)[:, :3] / 65535 * (hi - lo)); n = get('i1', m['nor'], 4)[:, :3] / 127.; N.append(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6))
    Dy.append(get('u1', m['day'], 4)); Nt.append(get('u1', m['night'], 4))
cut = np.cumsum([len(p) for p in P])[:-1]; P, N, Dy, Nt = map(np.concatenate, (P, N, Dy, Nt)); Dy = Dy.copy(); Nt = Nt.copy()
bad = (Dy[:, :3].max(1) < 40) & (Nt[:, :3].max(1) < 40); good = np.flatnonzero(~bad); print('corners', len(P), 'black', bad.sum())
q = np.flatnonzero(bad); d, near = cKDTree(np.c_[P, N * .45][good]).query(np.c_[P, N * .45][q], 12)  # facing another way counts as further off
w = 1 / (d ** 2 + .004); w /= w.sum(1, keepdims=True)
for A in (Dy, Nt): A[q, :3] = np.clip((A[good[near]][..., :3] * w[..., None]).sum(1) * .92, 0, 255)
for m, a, b in zip(ms, np.split(Dy, cut), np.split(Nt, cut)): put(a, m['day']); put(b, m['night'])
assert len(raw) == size and (get('u1', ms[0]['day'], 4) == np.split(Dy, cut)[0]).all()
open(D + 'cafe.bin', 'wb').write(zlib.compress(bytes(raw), 9)); print('written')
