"""The three dish pictures, on the cafe's own table with one window on the left.
python plates.py coffee|toast|custard [samples] [scale]   ->  out/plate-<name>.png"""
import sys
WHAT, SPP, SC = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 160, float(sys.argv[3]) if len(sys.argv) > 3 else 1
sys.argv = ['brew.py', 'none', 'none']
from brew import *  # brass, foam, lathe, light and camera come from the tumbler film
from mathutils import noise, geometry
g = np.random.default_rng(8)
try:  # the graphics card, when there is one
    P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'OPTIX'; P.get_devices()
    for d in P.devices: d.use = d.type == 'OPTIX'
    sc.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
bg.inputs[1].default_value = .32
light((-4.2, 1.5, 3.3), (0, 0, .3), 560, (1, .88, .72), .9, 1.5)     # the window
light((3.6, -2.5, 2.4), (0, 0, .3), 26, (1, .80, .62), 3)            # the clay wall answering back
sc.render.film_transparent = False; sc.render.image_settings.color_mode = 'RGB'; sc.view_settings.exposure = .4; sc.cycles.max_bounces = 10

def table():
    m = mat('table', (1, 1, 1), .42); N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.17, .17, 1); mp.inputs['Location'].default_value = (.32, .4, 0)
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath('tex/wood_dark.png')); L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); L.new(t.outputs[0], p.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .012; L.new(t.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return obj('table', [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)], m, False)
glaze = mat('glaze', hx('e6dcc8'), .22, 0, .12, 3, hx('ddd0b8'), 0, .01)
def plate(R=1.4):
    o = curve([(0, .035), (.55 * R, .035), (.62 * R, .05), (.80 * R, .09), (.97 * R, .165), (R, .18), (1.004 * R, .195), (.985 * R, .20), (.80 * R, .125), (.66 * R, .085), (.58 * R, .07), (0, .068)], 10); lathe('plate', o, glaze, 192)
def place(o, x=0, y=0, z=0, rz=0, rx=0, ry=0, s=1): o.location = (x, y, z); o.rotation_euler = (rx, ry, rz); o.scale = (s, s, s); return o
def copy(me, *a, **k): o = bpy.data.objects.new('c', me); sc.collection.objects.link(o); return place(o, *a, **k)
def join(name, parts, m):
    V = []; F = []
    for v, f in parts: n = len(V); V += v; F += [tuple(i + n for i in q) for q in f]
    return obj(name, V, F, m)
def ball(c, r, n=18, k=12, sq=1):
    V = [(c[0] + r * math.sin(pi * i / k) * math.cos(2 * pi * j / n), c[1] + r * math.sin(pi * i / k) * math.sin(2 * pi * j / n), c[2] + sq * r * math.cos(pi * i / k)) for i in range(k + 1) for j in range(n)]
    return V, [(i * n + j, i * n + n + j, i * n + n + (j + 1) % n, i * n + (j + 1) % n) for i in range(k) for j in range(n)]
def bake_look(m, dark, spots=6):  # browned where the pan touched: big soft patches plus fine freckles
    N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']; src = p.inputs['Base Color'].links[0].from_socket; tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = spots; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .46; r.color_ramp.elements[1].position = .66; L.new(n.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(r.outputs[0], mx.inputs[0]); L.new(src, mx.inputs[6]); mx.inputs[7].default_value = (*dark, 1); L.new(mx.outputs[2], p.inputs['Base Color'])

if WHAT == 'coffee':
    table(); t = tumbler(); t.location.z = .055; davara(); surface(1.38, foam, 1)
    # a little that ran over into the saucer, and two beans on the table
    V = [(.70 * math.cos(a), .70 * math.sin(a), .10) for a in np.linspace(0, 2 * pi, 96, endpoint=False)]; obj('spill', V, [tuple(range(96))], mat('spill', hx('6b3a1c'), .06), False)
    b = beanmesh(); copy(b, .34, -1.22, .035, .5); copy(b, .60, -1.10, .035, 2.1, rx=pi)
    look(.42, .78, 6.0, .60); cam.data.lens = 72

if WHAT == 'toast':
    table(); plate(1.45)
    # the leaf, folded along its rib, with side veins pressed in
    leafm = mat('banana', hx('2c6a2e'), .34, 0, .5, 9, hx('5d9440'), .1, .02, (1, 9, 1)); n, k = 70, 15; V = []
    for i in range(n):
        t = i / (n - 1); w = .50 * math.sin(pi * (t * .93 + .035)) ** .6
        for j in range(k): s = j / (k - 1) * 2 - 1; V.append((-1.55 + 3.1 * t, s * w, .105 + .055 * abs(s) + .16 * (2 * abs(t - .5)) ** 5 + .007 * math.sin(t * 95 + abs(s) * 5) + .02 * noise.noise((t * 5, s, 0))))
    place(obj('leaf', V, [(i * k + j, i * k + k + j, i * k + k + j + 1, i * k + j + 1) for i in range(n - 1) for j in range(k - 1)], leafm), rz=.42)
    face = mat('face', hx('d9963f'), .5, 0, .55, 34, hx('e9b765'), .12, .02); bake_look(face, hx('7a3c12'), 3.2)
    side = mat('side', hx('eec98a'), .7, 0, .9, 42, hx('f7e0ae'), .3, .03); crust = mat('crust', hx('8a4a17'), .55, 0, .5, 30, hx('b26a26'), .05, .02)
    def slice_(seed, tilt=0):  # a thick slice cut corner to corner: crust on two edges, open crumb on the long cut
        q = [(-.72, -.36), (.72, -.36), (0, .62)]; pts = []
        for i in range(3):  # rounded triangle
            a, b, c = Vector(q[i - 1]), Vector(q[i]), Vector(q[(i + 1) % 3]); r = .13; u, v = b + (a - b).normalized() * r, b + (c - b).normalized() * r
            for t in map(float, np.linspace(0, 1, 9)): pts.append((1 - t) ** 2 * u + 2 * t * (1 - t) * b + t * t * v)
        ring = [];
        for i in range(len(pts)):
            a, b = pts[i], pts[(i + 1) % len(pts)]; m_ = max(1, int((b - a).length / .035)); ring += [a.lerp(b, t / m_) for t in range(m_)]
        prof = [(1 - .10 * (1 - math.sin(a)) if 0 else 1, z) for a, z in ((0, 0),)]; h = .25; lay = [(.90, 0), (.965, .012), (.995, .045), (1.0, .10), (.985, .5 * h), (1.0, h - .08), (.995, h - .035), (.965, h - .008), (.90, h)]
        fills = [.75, .55, .35, .15, 0]; V = []; F = []; mi = []; M = len(ring)
        rows = [(s, 0) for s in fills[::-1]] + lay + [(s, h) for s in fills]
        for s, z in rows:
            for p in ring:
                x, y = p.x * s, p.y * s; e = noise.noise((x * 3 + seed, y * 3, z * 4)); f_ = noise.noise((x * 13 + seed, y * 13, z * 13)); w = .022 * e + .009 * f_; top = z > h * .5
                V.append((x * (1 + w * 1.2), y * (1 + w * 1.2), z + (.03 * e + .010 * f_ + (.018 * (1 - s) if top else 0)) * (1 if top else .3)))
        for i in range(len(rows) - 1):
            for j in range(M):
                F.append((i * M + j, i * M + (j + 1) % M, i * M + M + (j + 1) % M, i * M + M + j)); mid = 5 + 1 < i < 5 + 6; cut = ring[j].y < -.33 and ring[(j + 1) % M].y < -.33; mi.append((1 if cut else 2) if mid else 0)
        o = obj('toast', V, F, face); [o.data.materials.append(m) for m in (side, crust)]; o.data.polygons.foreach_set('material_index', mi); return o
    place(slice_(1), -.30, .12, .17, .30, rx=.02); place(slice_(5), .34, .02, .20, 2.75, ry=-.05); place(slice_(9), -.02, .02, .435, .05, rx=.10, ry=.06); place(slice_(14), .10, -.02, .67, 1.15, rx=-.12, ry=-.08)
    syr = mat('syrup', hx('6e2a08'), .04); p = syr.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value = .55; p.inputs['IOR'].default_value = 1.45
    D = bpy.context.evaluated_depsgraph_get(); D.update()
    def drop(x, y):  # height of whatever lies under this point
        hit, loc, *_ = sc.ray_cast(D, (x, y, 3), (0, 0, -1)); return loc.z if hit else 0
    def ooze(P, r):  # a thread of syrup laid over what is already on the plate
        Q = [];
        for a, b in zip(P, P[1:]):
            for t in np.linspace(0, 1, 26, endpoint=False): Q.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        parts = [ball((x, y, drop(x, y) + r * .12), r * (1 + .35 * noise.noise((x * 6, y * 6, 1))), 14, 10, .5) for x, y in Q]
        o = join('syrup', parts, syr); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .011; m.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 6
    ooze([(-.05, .12), (.14, .10), (.22, -.04), (.05, -.10), (-.06, .02), (.12, .02)], .10); ooze([(.05, -.08), (-.02, -.26), (-.05, -.40)], .055); ooze([(.2, 0), (.36, -.08), (.44, -.14)], .05); ooze([(-.05, .05), (-.30, .0), (-.46, -.08)], .045)
    # raspberries, bead by bead, and blueberries with their little crown
    rasp = mat('rasp', hx('8f0f22'), .28, 0, .1, 20, hx('b81f36'), .35); parts = []
    for i in range(9):
        th = .16 + 1.75 * i / 8; m_ = max(1, int(round(2 * pi * math.sin(th) * .115 / .043)))
        for j in range(m_): a = 2 * pi * (j + (i % 2) * .5) / m_; parts.append(ball((.108 * math.sin(th) * math.cos(a), .108 * math.sin(th) * math.sin(a), .125 * math.cos(th) + .06), .0265 * float(g.uniform(.92, 1.1)), 12, 8))
    rb = join('rasp', parts, rasp); rm = rb.data; sc.collection.objects.unlink(rb)
    blue = mat('blue', hx('1b2148'), .5, 0, .2, 16, hx('4a5a86'), .05); V = []; F = []; n = 32
    P_ = [(.0, .058), (.022, .056), (.030, .066), (.036, .070), (.041, .066), (.044, .072)] + [(.088 * math.sin(t), .080 * math.cos(t)) for t in np.linspace(.56, pi, 18)]
    bl = lathe('blue', P_, blue, 40); 
    for v in bl.data.vertices:
        if v.co.z > .060 and math.hypot(v.co.x, v.co.y) < .05: v.co.z += .012 * math.cos(5 * math.atan2(v.co.y, v.co.x))
    bm_ = bl.data; sc.collection.objects.unlink(bl); D.update()
    cream = mat('cream', hx('f7ecd6'), .5, 0, .12, 14, None, .6, .02); V = []; F = []; n, k = 96, 60  # one spoon of cream, pulled to a point
    for i in range(k):
        t = i / (k - 1); r = .27 * (1 - t) ** .55 * (1 + .10 * math.sin(t * 15)) * (min(1, t * 14) ** .4 if t < .07 else 1); zz = .25 * t ** .9
        for j in range(n): a = 2 * pi * j / n + t * 2.6; w = 1 + .07 * math.cos(3 * a) + .05 * noise.noise((math.cos(a) * 2, math.sin(a) * 2, t * 4)); V.append((r * w * math.cos(a) + .05 * t * t, r * w * math.sin(a), zz))
    F = [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(k - 1) for j in range(n)]; x, y = .10, .05; place(obj('cream', V, F, cream), x, y, drop(x, y) - .02, .6, rx=.05)
    for x, y, rz, tl in ((-.22, -.10, 0, .5), (.30, -.20, 1, -.5), (.40, .12, 2, .9), (.86, -.62, 3, 1.35), (-.75, -.55, 4, 1.2), (.62, -.86, .4, -1.4)): copy(rm, x, y, drop(x, y) + (.05 if abs(tl) < 1 else .085), rz, rx=tl, s=1.12)
    D.update()
    for x, y, rz, tl in ((.10, -.28, 0, .7), (-.18, .16, 1, .4), (.98, -.34, 2, .9), (-.56, -.74, 3, .5), (.42, -.98, 1, .3), (.36, -.03, 4, -.4)): copy(bm_, x, y, drop(x, y) + .072, rz, rx=tl)
    look(-.32, .66, 6.2, .34, .02); cam.data.lens = 66

if WHAT == 'custard':
    table(); plate(1.25)
    cus = mat('cus', hx('d9a566'), .28, 0, .06, 26, hx('e0b074'), .75, .006); top = mat('caramel', hx('4a1905'), .06, 0, .05, 6, hx('6b2807'), .1, .01)
    z0 = .07; P = curve([(0, z0), (.62, z0), (.665, z0 + .02), (.655, z0 + .12), (.60, z0 + .36), (.565, z0 + .50), (.53, z0 + .545), (.46, z0 + .56), (0, z0 + .553)], 14); c = lathe('custard', P, cus, 192)
    for v in c.data.vertices:
        a = math.atan2(v.co.y, v.co.x); s = 1 + .010 * noise.noise((math.cos(a) * 2, math.sin(a) * 2, v.co.z * 3)); v.co.x *= s; v.co.y *= s
    # caramel lies on top, runs down in a few places, and pools round the foot
    def rim(a): return .5 + .5 * math.sin(3 * a + 1.1) * math.sin(5 * a + .4) + .25 * noise.noise((math.cos(a) * 3, math.sin(a) * 3, 2))
    n = 256; V = []; rows = 44; H = z0 + .556
    for i in range(rows):
        t = i / (rows - 1)
        for j in range(n):
            a = 2 * pi * j / n; run = .05 + .46 * max(0, rim(a) - .55) ** 1.3 * 1.6; s = t * (.50 + run)
            if s < .47: r, z = s, H + .012 - .004 * (s / .47)
            else: d = s - .47; e = min(1, d / .07); r = .47 + .075 * math.sin(e * pi / 2) + max(0, d - .07) * .19; z = H + .008 - .05 * (1 - math.cos(e * pi / 2)) - max(0, d - .07) * .97
            th = .012 * (1 - t ** 14); V.append(((r + th * (s > .47)) * math.cos(a), (r + th * (s > .47)) * math.sin(a), z))
    obj('run', V, [(i * n + j, i * n + n + j, i * n + n + (j + 1) % n, i * n + (j + 1) % n) for i in range(rows - 1) for j in range(n)], top)
    V = [(0, 0, z0 + .012)]; k = 22
    for i in range(1, k + 1):
        t = i / k
        for j in range(n): a = 2 * pi * j / n; R_ = .74 + .07 * math.sin(2 * a + 2.4) + .05 * noise.noise((math.cos(a) * 1.7, math.sin(a) * 1.7, 5)); V.append((R_ * t * math.cos(a), R_ * t * math.sin(a), z0 + .014 - .016 * t ** 10))
    obj('pool', V, [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [(1 + (i - 1) * n + j, 1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i - 1) * n + (j + 1) % n) for i in range(1, k) for j in range(n)], top)
    b = beanmesh(); copy(b, .06, -.02, H + .045, .6); copy(b, -.10, .07, H + .045, 2.2, rx=pi); copy(b, 1.55, -.95, .035, 1.1)
    look(.30, .52, 5.9, .30); cam.data.lens = 66
go(os.path.abspath(f'out/plate-{WHAT}.png'), (int(1080 * SC), int(1200 * SC)), SPP)
