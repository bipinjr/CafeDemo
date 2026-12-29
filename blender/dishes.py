"""The eight dishes on the menu, one kit for two uses.
python dishes.py export              -> ../pages/site/3d/dishes.bin/json  (they rise out of the menu book)
python dishes.py <name|all> [spp]    -> out/dish-<name>.png               (the ray-traced pictures)
Units are metres, each dish stands on z=0 at the origin."""
import sys, os
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
import modern as M_
from modern import *
from prim import B
import colorsys
WHAT = sys.argv[1]; SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 220
def fresh(): B.clear()
KIT = {}
fresh(); SHOW.clear(); hero(0, 0, 0)
S_ = .62; names = ['latte', 'pour', 'matcha', 'tonic', 'croissant', 'cheesecake']
for (g_, m), b in B.items():
    V = np.concatenate(b['v']); 
    for f, t, s, uv in zip(b['f'], b['t'], b['s'], b['uv']):
        i = int(round(V[f[0]][0] / S_)); d = KIT.setdefault(names[i], {}).setdefault((g_, m), dict(v=[], f=[], t=[], s=[], map={}))
        q = []
        for k in f:
            if k not in d['map']: d['map'][k] = len(d['v']); d['v'].append(V[k] - np.array([i * S_, 0, 0]))
            q.append(d['map'][k])
        d['f'].append(q); d['t'].append(t); d['s'].append(s)
def take(name):
    for (g_, m), b in B.items():
        d = KIT.setdefault(name, {}).setdefault((g_, m), dict(v=[], f=[], t=[], s=[]))
        d['v'] = list(np.concatenate(b['v'])); d['f'] = [list(f) for f in b['f']]; d['t'] = list(b['t']); d['s'] = list(b['s'])
    fresh()
fresh()
# flat white: a wide cup, with a rosetta poured in the foam
I = T(0, 0, 0)
lathe('V', 'gloss', [(.035, 0), (.055, .003), (.078, .014), (.084, .02), (.082, .023), (.05, .012), (0, .010)], 64, hexc('f7a3c0'), I, cap=False)
lathe('V', 'gloss', [(.024, .012), (.034, .018), (.047, .040), (.0525, .068), (.0515, .0705), (.049, .068), (.043, .040), (.03, .022), (0, .02)], 64, hexc('f7a3c0'), I, cap=False)
tube('V', 'gloss', [(.048, 0, .060), (.066, 0, .062), (.074, 0, .052), (.070, 0, .038), (.046, 0, .034)], .0052, 10, hexc('f7a3c0'), I)
n, k = 180, 60; V = [(0, 0, .062)] + [(.0482 * r / k * math.cos(2 * pi * j / n), .0482 * r / k * math.sin(2 * pi * j / n), .062 + .0016 * (r / k) ** 8) for r in range(1, k + 1) for j in range(n)]
def art(x, y):  # leaves of milk either side of a stem
    x, y = x / .046, y / .046; r = math.hypot(x, y)
    if r > .95: return 0
    w = .62 * max(0, 1 - ((y - .05) / .80) ** 2) ** .6; inside = abs(x) < w; stem = abs(x) < .035 and -.85 < y < .8
    v = math.sin((y * 1.0 - abs(x) * .85) * 23); return 1 if stem else (min(1, max(0, .5 + v * 3)) if inside else 0)
F = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [(1 + (r - 1) * n + j, 1 + r * n + j, 1 + r * n + (j + 1) % n, 1 + (r - 1) * n + (j + 1) % n) for r in range(1, k) for j in range(n)]
emit('V', 'gloss', V, F, W3, I, smooth=True); C = []
for f in F: c = np.mean([V[i] for i in f], 0); a = art(c[0], c[1]); e = min(1, math.hypot(c[0], c[1]) / .0482); C.append(mixc(mixc(hexc('b06c33'), hexc('7a3f17'), e ** 5), hexc('fbf0dc'), a))
tints('V', 'gloss', C); take('flatwhite')
# smash burger
def lump(z, r, h, col, seed, amp=.10, frill=0, n=96, mat='gloss', top=1.0, cols=None):
    P = [(0, 0), (.5, 0), (.86, .02), (.97, .16), (1, .42), (.985, .70), (.93, .9), (.80, 1), (.45, 1.0 * top), (0, 1.0 * top)]; V = []; F = []; C = []
    for a_, b_ in P:
        for j in range(n): q = 2 * pi * j / n; w = 1 + amp * noise.noise((math.cos(q) * 2 + seed, math.sin(q) * 2, b_)) + .3 * amp * noise.noise((math.cos(q) * 9 + seed, math.sin(q) * 9, b_ * 3)); zz = z + h * b_ + (frill * math.sin(q * 9 + seed) * a_ ** 4 + frill * .6 * math.sin(q * 17 + 2 * seed) * a_ ** 6); V.append((r * a_ * w * math.cos(q), r * a_ * w * math.sin(q), zz))
    for i in range(len(P) - 1):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); C.append(mixc(col, cols or col, .5 + .5 * noise.noise((i * 1.3 + seed, math.cos(2 * pi * j / n) * 7, math.sin(2 * pi * j / n) * 7))))
    emit('V', mat, V, F, W3, I, smooth=True); tints('V', mat, C)
lathe('V', 'gloss', [(.06, 0), (.095, .004), (.122, .014), (.121, .018), (.09, .010), (0, .008)], 72, INK, I, cap=False)
take('burger0')
lump(.010, .056, .020, hexc('c98338'), 1, .03, cols=hexc('b56d28')); lump(.027, .058, .004, hexc('f0d8a4'), 1, .03); take('burger1')
lump(.029, .068, .004, hexc('5f9a35'), 3, .16, .0045, cols=hexc('8fc152')); take('burger2'); lump(.034, .055, .006, hexc('c8321f'), 5, .02, cols=hexc('dd5a3a'))
take('burger3')
def cheese(z, a):  # melting over the edge
    N_ = 26; V = []
    for i in range(N_):
        for j in range(N_): x = (i / (N_ - 1) - .5) * .118; y = (j / (N_ - 1) - .5) * .118; r = math.hypot(x, y); d = max(0, r - .056); V.append((x * (1 - d * 3.2), y * (1 - d * 3.2), z - d * 1.05 + .0012))
    emit('V', 'gloss', V, [(i * N_ + j, i * N_ + N_ + j, i * N_ + N_ + j + 1, i * N_ + j + 1) for i in range(N_ - 1) for j in range(N_ - 1)], hexc('f4a01c'), T(0, 0, 0, a), smooth=True)
for q, z in enumerate((.041, .055)):
    lump(z, .064, .011, hexc('3a1a0d'), z * 100, .16, .0012, cols=hexc('6b3518')); take(f'burger{4 + 2 * q}'); cheese(z + .0115, (.3, 1.0)[q]); take(f'burger{5 + 2 * q}')
for i in range(7): a = i * .9; lathe('V', 'gloss', [(.0135, .0), (.0155, .002), (.0135, .004), (.0115, .002), (.0135, .0)], 20, hexc('b0588f') if i % 2 else hexc('d9a3c6'), T(.034 * math.cos(a), .034 * math.sin(a), .069, rx=.12, ry=.1), cap=False)
take('burger8')
n, k = 110, 22; V = []; F = []; C = []
for i in range(k):
    t = i / (k - 1); r = .0605 * (1 if t < .001 else math.cos(max(0, (t - .16)) / .84 * pi / 2) ** .52) if t < .999 else 0; r = max(r, 0); zz = .072 + .046 * math.sin(t * pi / 2) ** .9
    for j in range(n): q = 2 * pi * j / n; w = 1 + .018 * noise.noise((math.cos(q) * 2, math.sin(q) * 2, t * 2)); V.append((r * w * math.cos(q), r * w * math.sin(q), zz))
for i in range(k - 1):
    for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); t = i / k; C.append(mixc(hexc('dca25a'), mixc(hexc('b5651f'), hexc('8f4510'), .5 + .5 * noise.noise((math.cos(2 * pi * j / n) * 3, math.sin(2 * pi * j / n) * 3, t * 3))), min(1, t * 3.4)))
emit('V', 'gloss', V, F, W3, I, smooth=True); tints('V', 'gloss', C); lump(.0695, .0585, .003, hexc('f0d8a4'), 4, .02)
for i in range(120):
    t = R(.42, .97); q = R(0, 6.28); r = .0605 * math.cos((t - .16) / .84 * pi / 2) ** .52; zz = .072 + .046 * math.sin(t * pi / 2) ** .9
    lathe('V', 'gloss', [(0, -.0016), (.0010, -.0006), (.0009, .0007), (0, .0019)], 7, hexc('f4e3bd'), T(r * math.cos(q), r * math.sin(q), zz + .0006, R(0, 6), rx=pi / 2 - .5, ry=R(-.5, .5)), cap=False)
take('burger9')
ORDER = ['latte', 'flatwhite', 'pour', 'matcha', 'tonic', 'croissant', 'cheesecake', 'burger']
PARTS = {n: [k for k in KIT if k.rstrip('0123456789') == n] for n in ORDER}
if WHAT == 'export':
    import json, zlib
    os.makedirs('../pages/site/3d', exist_ok=True); bufs = []; off = 0; head = []
    srgb = lambda x: np.where(x < .0031308, x * 12.92, 1.055 * np.clip(x, 0, 1) ** (1 / 2.4) - .055)
    def push(a):
        global off
        w = a.dtype.itemsize; u = a.astype('u%d' % w) if a.dtype.kind == 'u' else a.view('u%d' % w); q = u.copy(); q[1:] = u[1:] - u[:-1]; d = np.ascontiguousarray(q.T).reshape(-1).view('u1').reshape(-1, w).T.tobytes(); bufs.append(d + b'\0' * (-len(d) % 4)); o = off; off += len(bufs[-1]); return [o, int(a.size)]
    from mathutils.bvhtree import BVHTree
    up = [Vector((math.cos(i * 2.4) * math.sqrt(1 - ((i + .5) / 26) ** 2), math.sin(i * 2.4) * math.sqrt(1 - ((i + .5) / 26) ** 2), (i + .5) / 26)) for i in range(26)]
    def shade(tree, P, N_):  # how open to the sky each point is, so touching parts look like they touch
        o = np.ones(len(P)); seen = {}
        for i, (p, n) in enumerate(zip(np.round(P, 5), np.round(N_, 2))):
            k = (*p, *n)
            if k not in seen: q = Vector(n).normalized().to_track_quat('Z', 'Y'); b = Vector(p) + Vector(n) * .0006; seen[k] = 1 - sum(1 for d in up if tree.ray_cast(b, q @ d, .06)[0]) / 26
            o[i] = seen[k]
        return o
    for name in [p for n in ORDER for p in PARTS[n]]:
        whole = name.rstrip('0123456789'); TV = []; TF = []
        for p in PARTS[whole]:
            for (g_, m), d in KIT[p].items():
                if m != 'glass': o_ = len(TV); TV += [Vector(v) for v in d['v']]; TF += [tuple(i + o_ for i in f) for f in d['f']]
        tree = BVHTree.FromPolygons(TV, TF)
        for (g_, m), d in KIT[name].items():
            V = np.array(d['v'], 'f8'); Nn = np.zeros_like(V); tri = []; tn = []; tc = []; sm = []
            for f, t, s in zip(d['f'], d['t'], d['s']):
                for i in range(1, len(f) - 1): tri.append((f[0], f[i], f[i + 1])); tc.append(t); sm.append(s)
            tri = np.array(tri); fn = np.cross(V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]]); ok = np.linalg.norm(fn, axis=1) > 1e-13; tri, fn, tc, sm = tri[ok], fn[ok], np.array(tc)[ok], np.array(sm)[ok]
            _, wel = np.unique(np.round(V * 2e5).astype('i8'), axis=0, return_inverse=True); wel = wel.ravel(); acc = np.zeros((wel.max() + 1, 3)); cc = np.zeros((wel.max() + 1, 3)); cn = np.zeros(wel.max() + 1); u = fn / np.linalg.norm(fn, axis=1)[:, None]
            for k_ in range(3): np.add.at(acc, wel[tri[:, k_]], fn)
            P = V[tri].reshape(-1, 3); N0 = acc[wel[tri]].reshape(-1, 3); N0 /= np.linalg.norm(N0, axis=1)[:, None] + 1e-12; fl = np.repeat(u, 3, 0); hard = ((N0 * fl).sum(1) < .55) | ~np.repeat(sm, 3); N0[hard] = fl[hard]
            # colour blended across neighbouring faces, so no stripes
            for k_ in range(3): np.add.at(cc, wel[tri[:, k_]], tc); np.add.at(cn, wel[tri[:, k_]], 1)
            Cc = (cc / np.maximum(cn, 1)[:, None])[wel[tri]].reshape(-1, 3) if name != 'pour' else np.repeat(tc, 3, 0)
            far = np.abs(Cc - np.repeat(tc, 3, 0)).sum(1) > .5; Cc[far] = np.repeat(tc, 3, 0)[far]
            ao = shade(tree, P, N0) if m != 'glass' else np.ones(len(P)); A = np.concatenate([np.round((P + .15) / .4 * 65535), np.round(N0 * 127), np.round(srgb(Cc) * 255), np.round(ao * 255)[:, None]], 1).astype('i4'); U, inv = np.unique(A, axis=0, return_inverse=True); idx = inv.ravel(); _, fi = np.unique(idx, return_index=True); od = idx[np.sort(fi)]; re = np.empty(len(U), 'u4'); re[od] = np.arange(len(U)); U = U[od]; idx = re[idx]; z = np.zeros(len(U), 'i4')
            head.append(dict(d=name, m=m, n=len(U), pos=push(np.c_[U[:, :3], z].astype('u2')), nor=push(np.c_[U[:, 3:6], z].astype('i1')), col=push(U[:, 6:10].astype('u1')), idx=push(idx.astype('u2')[:, None])))
            assert len(U) < 65536
    raw = zlib.compress(b''.join(bufs), 9); open('../pages/site/3d/dishes.bin', 'wb').write(raw); json.dump(dict(lo=-.15, size=.4, parts=head), open('../pages/site/3d/dishes.json', 'w'), separators=(',', ':')); print('dishes KB', len(raw) >> 10, 'points', sum(h['n'] for h in head)); sys.exit()

# ---------- ray-traced pictures
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; p_ = bpy.context.preferences.addons['cycles'].preferences; p_.compute_device_type = 'OPTIX'; p_.get_devices()
for d in p_.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 20; sc.cycles.transparent_max_bounces = 20; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .84, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
def mat(name, rough=.4, metal=0, sss=0, trans=0, tint=True, col=None, bump=0, scale=120, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (1, .5, .25); p.inputs['Subsurface Scale'].default_value = .006; p.inputs['Transmission Weight'].default_value = trans; p.inputs['IOR'].default_value = 1.45; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .08
    if col: p.inputs['Base Color'].default_value = (*col, 1)
    else: a = N.new('ShaderNodeVertexColor'); a.layer_name = 'tint'; L.new(a.outputs[0], p.inputs['Base Color'])
    if bump: n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], n.inputs['Vector']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .002; L.new(n.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return m
BAKED = dict(croissant=(.38, .5, 140, .25), burger=(.42, .45, 170, .15), cheesecake=(.5, .35, 260, 0))
def build(name):
    for p in PARTS[name]: piece(p, name)
def piece(part, name):
    for (g_, m), d in KIT[part].items():
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in d['v']], [], [tuple(f) for f in d['f']]); me.polygons.foreach_set('use_smooth', d['s']); ca = me.color_attributes.new('tint', 'FLOAT_COLOR', 'CORNER')
        acc = np.zeros((len(d['v']), 4))  # soft gradients in the drinks
        for f, t in zip(d['f'], d['t']):
            for i in f: acc[i] += (*t, 1)
        ca.data.foreach_set('color', np.array([(*(acc[i][:3] / acc[i][3] if np.abs(acc[i][:3] / acc[i][3] - np.array(t)).sum() < .5 else t), 1) for f, t in zip(d['f'], d['t']) for i in f], 'f').ravel()); me.validate(); me.update()
        o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
        if m == 'glass':
            mm = bpy.data.materials.new('glass'); mm.use_nodes = True; N = mm.node_tree.nodes; L = mm.node_tree.links; fr = N.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5; tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.95, .97, .97, 1); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .01; mi = N.new('ShaderNodeMixShader'); L.new(fr.outputs[0], mi.inputs[0]); L.new(tr.outputs[0], mi.inputs[1]); L.new(gl.outputs[0], mi.inputs[2]); L.new(mi.outputs[0], N['Material Output'].inputs[0])
        elif m == 'steel': mm = mat('steel', .22, 1)
        elif name in BAKED and m == 'gloss': r_, b_, s_, c_ = BAKED[name]; mm = mat('baked', r_, 0, .12, 0, bump=b_, scale=s_, coat=c_)
        elif name in ('latte', 'matcha', 'tonic', 'pour') and m == 'gloss': mm = mat('liquid', .12, 0, .25 if name != 'pour' else .05)
        else: mm = mat(m, .16 if m == 'gloss' else .55, 0, .1, bump=0 if m == 'gloss' else .25, scale=300)
        me.materials.append(mm)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.7, keep_sharp_edges=True); o.select_set(False)
def area(loc, at, e, size, col): d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.shape = 'DISK'; d.size = size; d.color = col; o = bpy.data.objects.new('a', d); o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y'); sc.collection.objects.link(o)
LOOK = dict(latte=('ff5c98', .085, 12), flatwhite=('dfe3e6', .04, 34), pour=('1b1c20', .10, 10), matcha=('9fc06a', .075, 13), tonic=('f2b632', .095, 11), croissant=('ff5c98', .035, 27), cheesecake=('dfe3e6', .04, 24), burger=('f2b632', .06, 13))
def sweep(col):  # one continuous coloured backdrop
    V = []; F = []; pr = [(-.8, 0), (.35, 0)] + [(.35 + .25 * math.sin(a), .25 - .25 * math.cos(a)) for a in np.linspace(.1, pi / 2, 12)] + [(.6, 1.4)]
    for y, z in pr: V += [(-1.4, y, z), (1.4, y, z)]
    me = bpy.data.meshes.new('s'); me.from_pydata(V, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pr) - 1)]); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(mat('sweep', .55, col=col, bump=.04, scale=900)); sc.collection.objects.link(bpy.data.objects.new('s', me))
for name in (ORDER if WHAT == 'all' else [WHAT]):
    for o in list(sc.objects): bpy.data.objects.remove(o)
    bg_, h, el = LOOK[name]; build(name); sweep(hexc(bg_))
    area((-.55, .05, .62), (0, 0, h), 7.5, .16, (1, .93, .84)); area((.6, -.35, .35), (0, 0, h), 1.6, .5, (.86, .92, 1)); area((.25, .42, .5), (0, 0, h), 3.0, .12, (1, .95, .9))
    if name in ('latte', 'matcha', 'tonic'):  # beads of cold water on the glass
        r0, r1, H_ = dict(latte=(.031, .042, .15), matcha=(.034, .042, .13), tonic=(.028, .033, .17))[name]; me = None; bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); base = bpy.context.object; me = base.data; [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(mat('drop', 0, 0, 0, 1, col=(1, 1, 1))); bpy.data.objects.remove(base)
        for i in range(420): t = R(.03, .86); a = R(0, 6.28); r = r0 + .002 + (r1 - r0) * t + .0016; s = .0003 + .0011 * R(0, 1) ** 3; o = bpy.data.objects.new('d', me); o.location = (r * math.cos(a), r * math.sin(a), t * H_); o.scale = (s, s, s * 1.15); sc.collection.objects.link(o)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; e_ = math.radians(el); D_ = .95; tall = h > .07; cam.location = (.0, -D_ * math.cos(e_), h + D_ * math.sin(e_)); cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = (Vector((0, 0, h)) - cam.location).to_track_quat('-Z', 'Y'); cam.data.lens = 105 if name in ('pour', 'tonic', 'latte') else 120 if name != 'matcha' else 118; cam.data.clip_start = .01
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = D_ - .035; cam.data.dof.aperture_fstop = 5.6
    sc.render.resolution_x, sc.render.resolution_y = 960, 1200; sc.render.filepath = os.path.abspath(f'out/dish-{name}.png'); bpy.ops.render.render(write_still=True); print('ok', name, flush=True)
