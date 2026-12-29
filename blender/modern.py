"""The modern cafe, as one open cutaway you can walk around: roastery bar, long table, glasshouse with a tabebuia in bloom, record lounge.
Metres. x runs west to east 0..13, y from the street 0 to the back wall 10. Groups: A walls and floors, F big furniture (both baked to pictures), V small things (baked per point), B lamps, G glass."""
from prim import *
import json, os, sys, bpy
from mathutils import noise
pi = math.pi; H = 3.4
MATS.update({'cement': ('cement', (3, 3), .32, 0), 'conc': ('conc', (2.4, 2.4), .8, 0), 'paver': ('paver', (1.6, 1.6), .75, 0), 'tile': ('tile', (.6, .6), .12, 0), 'ash': ('ash', (1.5, .75), .45, 0), 'mboard': ('mboard', (1, 1), .5, 0), 'steel': (None, (1, 1), .3, 1), 'neon': (None, (1, 1), .5, 0), 'glass': (None, (1, 1), .05, 0)})
PINK = hexc('ff5c98'); ROSE = hexc('f7a3c0'); INK = hexc('1b1c20'); WHT = hexc('f1efe8'); STL = hexc('c9ccd0'); GRY = hexc('8d8f92'); OLV = hexc('5b6b3a'); COF = hexc('2b130a'); MILK = hexc('f3e3cd'); LEAF = [hexc(h) for h in ('2f6a3d', '4a8a48', '1f4f34', '6f9f4c')]; CLAY = hexc('c9643f'); SKY = hexc('5a7fd6')
TABLES = []; LAMPS = []
def table(id, name, seats, x, y, z): TABLES.append(dict(id=id, name=name, seats=seats, p=[x, y, z]))
def soft(grp, mat, sx, sy, sz, r, tint, M, n=3): V, F = rbox(sx, sy, sz, r, n); emit(grp, mat, V, F, tint, M, smooth=True)
def tints(grp, mat, L): B[(grp, mat)]['t'][-len(L):] = L
def flat(grp, mat, x0, x1, y0, y1, z=0, tint=W3): s = MATS[mat][1]; quad(grp, mat, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], uv=[(x / s[0], y / s[1]) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], tint=tint)

# ---------- the ground it stands on
flat('A', 'paver', -1, 14, -3.4, -.15, -.02); flat('A', 'paver', -1, 0, -.15, 11, -.02); flat('A', 'paver', 0, 13, 10.15, 11, -.02); flat('A', 'paver', 13.1, 14, -.15, 11, -.02)
box('A', 'conc', -1, 14, -3.4, 11, -.4, -.021, skip='+z -z')
flat('A', 'cement', 0, 9.2, 0, 10); flat('A', 'cement', 9.2, 13, 0, 3.2); flat('A', 'paver', 9.2, 13, 3.2, 10)
# ---------- walls: back and west are concrete, street and east are glass
wall('A', 'conc', 'y', 10, .15, 0, 9.2, H, [], inner=-1); wall('A', 'conc', 'x', 0, .15, 0, 10, H, [], inner=1)
box('A', 'plain', -.15, 9.2, 10, 10.15, H, H + .001, tint=INK, skip='-z -x +x -y +y'); box('A', 'plain', -.15, 0, 0, 10, H, H + .001, tint=INK, skip='-z -x +x -y +y')
flat('A', 'tile', 0, 0, 0, 0) if 0 else quad('A', 'tile', [(9.0, 9.985, .0), (.9, 9.985, .0), (.9, 9.985, 2.05), (9.0, 9.985, 2.05)], uv=[(0, 0), (13.5, 0), (13.5, 3.42), (0, 3.42)], tint=hexc('ffc4d8'))
def frame(ax, pos, a0, a1, z1, step, door=None, t=.02):  # black steel window frames
    n = max(1, round((a1 - a0) / step)); P = lambda a, b, z0, z1_: box('V', 'plain', *((pos - t, pos + t, a, b) if ax == 'x' else (a, b, pos - t, pos + t)), z0, z1_, tint=INK)
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; P(a - t, a + t, 0, z1)
    for z in (.03, z1 - .03):
        for i in range(n):
            a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            if door and z < .1 and abs((a + b) / 2 - door) < step * .6: continue
            P(a, b, z - t, z + t)
frame('y', 0, 0, 13, H, 2.17, 5.4); frame('x', 13, 0, 10, H, 2.5); frame('y', 10, 9.2, 13, H, 1.9); frame('x', 9.2, 3.2, 10, H, 2.27, 4.4); frame('y', 3.2, 9.2, 13, H, 1.9, 10.1)
# glasshouse roof, a pitched steel skeleton
for y in np.linspace(3.2, 10, 6): tube('V', 'plain', [(9.2, y, H), (11.1, y, H + 1.15), (13, y, H)], .026, 4, INK)
for x, z in ((9.2, H), (10.15, H + .575), (11.1, H + 1.15), (12.05, H + .575), (13, H)): tube('V', 'plain', [(x, 3.2, z), (x, 10, z)], .022, 4, INK)
for y in (2.2, 5.1, 7.4): box('F', 'plain', 0, 9.2, y - .05, y + .05, H - .16, H, tint=INK)
# name over the street, as standing letters
def letters(text, size, depth, M, grp, mat, tint, line=0):
    c = bpy.data.curves.new('t', 'FONT'); c.body = text; c.font = bpy.data.fonts.load(os.path.abspath('fonts/disp.ttf'), check_existing=True); c.size = size; c.resolution_u = 5; c.align_x = 'CENTER'; c.extrude = depth
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); V = [tuple(v.co) for v in me.vertices]
    if line:  # neon: a glass tube along each outline
        key = lambda i: tuple(round(q, 4) for q in V[i]); cnt = {}; adj = {}; seen = set()
        for p in me.polygons:
            for e in p.edge_keys: k = tuple(sorted((key(e[0]), key(e[1])))); cnt[k] = cnt.get(k, 0) + 1
        for (a, b), q in cnt.items():
            if q == 1 and a != b: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
        for s in adj:
            if s in seen: continue
            L = [s]; seen.add(s)
            while (nx := [q for q in adj[L[-1]] if q not in seen]): L.append(nx[0]); seen.add(nx[0])
            if len(L) > 3: tube(grp, mat, L, line, 6, tint, M, closed=True)
    else: emit(grp, mat, V, [tuple(p.vertices) for p in me.polygons], tint, M)
    bpy.data.objects.remove(o)
box('F', 'plain', 5.9, 12.9, -.12, -.02, H + .02, H + .12, tint=INK)
letters('Tale & Tumbler', .98, .05, T(9.4, -.07, H + .14, rx=pi / 2), 'B', 'neon', PINK)

# ---------- furniture kit
def chair(x, y, rz, col=INK, leg=INK):  # faces +y
    M = T(x, y, 0, rz); soft('V', 'plain', .43, .42, .035, .016, col, M @ T(0, 0, .455), 4); soft('V', 'plain', .41, .03, .25, .013, col, M @ T(0, -.215, .70, rx=.17), 4)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): tube('V', 'plain', [(a * .16, b * .15, .45), (a * .2, b * .2, 0)], .012, 6, leg, M)
    for a in (-1, 1): tube('V', 'plain', [(a * .14, -.17, .45), (a * .14, -.235, .75)], .011, 6, leg, M)
def stool(x, y, h=.68, col=PINK):
    M = T(x, y, 0); lathe('V', 'plain', [(0, h - .04), (.16, h - .04), (.175, h - .025), (.175, h - .008), (.16, h), (0, h)], 24, col, M, cap=False)
    for a in range(4): a = a * pi / 2 + .78; tube('V', 'steel', [(.1 * math.cos(a), .1 * math.sin(a), h - .04), (.2 * math.cos(a), .2 * math.sin(a), 0)], .011, 6, STL, M)
    tube('V', 'steel', [(.163 * math.cos(t), .163 * math.sin(t), .24) for t in np.linspace(0, 2 * pi, 21)[:-1]], .008, 5, STL, M, closed=True)
def rtable(x, y, r=.36, h=.74, top='terrazzo', tint=W3):
    M = T(x, y, 0); lathe('F', top, [(0, h - .03), (r - .01, h - .03), (r, h - .02), (r, h - .008), (r - .008, h), (0, h)], 40, tint, M, cap=False); lathe('V', 'plain', [(.22, 0), (.22, .012), (.03, .02), (.026, h - .04), (.12, h - .032)], 20, INK, M)
def pot(x, y, r, h, col, z=0): lathe('V', 'plain', [(r * .8, 0), (r, h * .06), (r, h), (r * .9, h), (r * .88, h * .88), (0, h * .88)], 28, col, T(x, y, z), cap=False); return z + h * .88
def big(x, y, r=.24, h=.42, n=10, L=1.1, col=WHT, z=0, base=True):  # broad leaves
    b = pot(x, y, r, h, col, z) if base else z
    for i in range(n):
        a = i * 2.4 + R(-.2, .2); e = R(1.0, 1.45); s = L * R(.35, .8); p = (x + .04 * math.cos(a) + s * math.cos(e) * math.cos(a) * .6, y + .04 * math.sin(a) + s * math.cos(e) * math.sin(a) * .6, b + s * math.sin(e))
        tube('V', 'plain', [(x + .03 * math.cos(a), y + .03 * math.sin(a), b - .02), p], .011, 5, LEAF[1]); leafblade('V', p, a, e - .1, L * R(.55, .85), L * R(.13, .2), LEAF[i % 4], R(1.2, 2.1), 8)
def tuft(x, y, z, n=26, L=.6, w=.02, cols=LEAF):
    for i in range(n): a = R(0, 6.28); q = R(0, .16); leafblade('V', (x + q * math.cos(a), y + q * math.sin(a), z), a, R(.7, 1.45), L * R(.6, 1.1), w * R(.7, 1.3), cols[i % len(cols)], R(.7, 1.7), 5)
def trail(x, y, z, n=8, L=.9, side=None):
    for i in range(n):
        a = R(0, 6.28) if side is None else side + R(-.9, .9); l = L * R(.4, 1); q = np.array([x, y, z], float); d = np.array([math.cos(a) * .09, math.sin(a) * .09, .02])
        for j in range(int(l / .06)): q = q + d * (1 if j < 2 else .05) + np.array([R(-.008, .008), R(-.008, .008), -.06 if j >= 2 else -.01]); leafblade('V', q, R(0, 6.28), R(-.6, .3), R(.05, .09), R(.02, .032), LEAF[(i + j) % 4], .8, 2, .15)
def cup(x, y, z, col=WHT, s=1, drink=None):
    M = T(x, y, z, R(0, 6.28), s); lathe('V', 'gloss', [(.02, 0), (.05, .004), (.074, .015), (.075, .018), (.045, .009), (0, .008)], 28, col, M, cap=False)
    lathe('V', 'gloss', [(.022, .01), (.036, .026), (.042, .062), (.039, .062), (.034, .03), (0, .03)], 28, col, M, cap=False); disc('V', 'plain', .0385, .056, 2, 20, drink or hexc('b98253'), M)
    tube('V', 'gloss', [(.04, 0, .052), (.063, 0, .048), (.061, 0, .028), (.036, 0, .022)], .0045, 6, col, M)
def laptop(x, y, z, rz):
    M = T(x, y, z, rz); soft('V', 'plain', .31, .215, .014, .005, GRY, M @ T(0, 0, .008), 2); box('V', 'plain', -.135, .135, -.03, .09, .0151, .0156, tint=INK, M=M); soft('V', 'plain', .31, .008, .205, .003, GRY, M @ T(0, -.14, .11, rx=.28), 2)
def bowl(x, y, z, r, h, col, M=None): lathe('V', 'gloss', [(r * .45, 0), (r * .6, h * .1), (r, h), (r * .95, h), (r * .55, h * .2), (0, h * .16)], 28, col, M or T(x, y, z), cap=False)

# ---------- things worth a close look, set out along the bar
def rings(prof, cols, M, mat='gloss', n=40):
    L = [];
    lathe('V', mat, prof, n, W3, M, cap=False)
    for c in cols: L += [c] * n
    tints('V', mat, L)
mixc = lambda a, b, t: tuple(np.array(a) * (1 - t) + np.array(b) * t)
def glassware(M, r0, r1, h): lathe('G', 'glass', [(0, .001), (r0, .001), (r0 + .002, .006), (r1, h)], 48, W3, M, cap=False)
def drink(M, r0, r1, h, stops, m=54):  # liquid with a soft gradient, stops are (height 0..1, colour)
    f = lambda t: next((mixc(a[1], b[1], (t - a[0]) / max(1e-6, b[0] - a[0])) for a, b in zip(stops, stops[1:]) if t <= b[0]), stops[-1][1])
    P = [(0, .003)] + [((r0 + (r1 - r0) * t * .84) * .95, .003 + h * .84 * t) for t in np.linspace(0, 1, m)] + [(0, .003 + h * .84)]; rings(P, [f(0)] + [f((i + .5) / (m - 1)) for i in range(m - 1)] + [f(1)], M)
def ice(M, r, z, n=5, tint=hexc('dfe9ea')):
    for i in range(n): a = i * 2.4; soft('V', 'gloss', .026, .026, .026, .005, tint, M @ T(r * .5 * math.cos(a) * (i > 0), r * .5 * math.sin(a) * (i > 0), z + R(-.004, .007), R(0, 3), rx=R(-.7, .7), ry=R(-.7, .7)), 2)
SHOW = []
def show(id, x, y, z, look): SHOW.append(dict(id=id, p=[x, y, z], h=look))
CLOSE = os.path.basename(sys.argv[0]) == 'dishes.py'  # finer croissant for close-ups; the room keeps the one its light was baked on
def hero(x0, y, z):
    s = .62; x = x0; M = T(x, y, z)
    glassware(M, .031, .042, .15); drink(M, .031, .042, .15, [(0, MILK), (.34, MILK), (.62, hexc('b07a4c')), (1, hexc('4a2411'))]); ice(M, .036, .137); tube('V', 'steel', [(.006, .0, .02), (.03, .008, .2)], .0032, 8, STL, M); show('latte', x, y, z, .09)
    x = x0 + s; M = T(x, y, z)  # pour over
    P = [(.0, .004), (.052, .004), (.06, .02), (.052, .06), (.03, .1), (.028, .108), (.036, .122)]; lathe('G', 'glass', P, 48, W3, M, cap=False); rings([(0, .008), (.049, .008), (.056, .021), (.05, .054), (0, .054)], [hexc('5a2410'), hexc('5a2410'), hexc('6e2f14'), hexc('7b3a1a')], M)
    lathe('V', 'gloss', [(.026, .118), (.05, .12), (.05, .124), (.022, .128), (.026, .14), (.058, .198), (.055, .198), (.02, .14)], 48, WHT, M, cap=False); lathe('V', 'plain', [(.014, .142), (.056, .206), (.054, .206), (.012, .146)], 40, hexc('efe2c8'), M, cap=False); disc('V', 'plain', .045, .186, 3, 32, hexc('3a1d0f'), M); show('pour', x, y, z, .11)
    x = x0 + 2 * s; M = T(x, y, z)  # strawberry matcha
    glassware(M, .034, .042, .13); drink(M, .034, .042, .13, [(0, hexc('d8334f')), (.16, hexc('e0526a')), (.3, hexc('f6d9d3')), (.55, hexc('f3ecd6')), (.72, hexc('9dbb58')), (1, hexc('5f8a2f'))]); ice(M, .036, .117, 4, hexc('d5e3c0')); show('matcha', x, y, z, .075)
    x = x0 + 3 * s; M = T(x, y, z)  # cold brew tonic with orange
    glassware(M, .028, .033, .17); drink(M, .028, .033, .17, [(0, hexc('d99a3a')), (.35, hexc('c97a26')), (.6, hexc('6a2d10')), (1, hexc('2a1009'))]); ice(M, .028, .156, 4, hexc('d8c7ae'))
    O = M @ T(.03, .004, .168, ry=.35, rx=pi / 2); lathe('V', 'plain', [(0, -.003), (.029, -.003), (.0325, -.002), (.0325, .002), (.029, .003), (0, .003)], 40, hexc('f08a1e'), O, cap=False)
    for k in range(8):
        a = k * pi / 4
        for zz in (-.0034, .0034): V = [(.004 * math.cos(a + .39), .004 * math.sin(a + .39), zz), (.026 * math.cos(a + .06), .026 * math.sin(a + .06), zz), (.027 * math.cos(a + .39), .027 * math.sin(a + .39), zz), (.026 * math.cos(a + .72), .026 * math.sin(a + .72), zz)]; emit('V', 'fabric', V, [(0, 1, 2, 3)], hexc('ffb24a'), O)
    show('tonic', x, y, z, .1)
    x = x0 + 4 * s; M = T(x, y, z); lathe('V', 'gloss', [(.06, 0), (.085, .005), (.108, .016), (.106, .019), (.08, .01), (0, .008)], 48, WHT, M, cap=False)  # croissant
    n, k = 84, 22; V = []; F = []; C = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1; a = t * 1.25; seg = (abs(t) * 4.2 + .15) % 1; r = .040 * (1 - abs(t) ** 2.3) ** .62 * (1.02 + (.11 if CLOSE else .17) * (1 - seg) - .06) + .004; c = np.array([.074 * math.sin(a), .058 * math.cos(a) - .044, .010]); d = np.array([math.sin(a), math.cos(a), 0])
        for j in range(k): q = 2 * pi * j / k; w = 1 + .035 * noise.noise((t * 9, math.cos(q) * 2, math.sin(q) * 2)); V.append(tuple(c + d * r * w * math.cos(q) + np.array([0, 0, r * .92 * (1 + w * math.sin(q))])))
    if CLOSE: F += [tuple(range(k)), tuple((n - 1) * k + j for j in range(k))[::-1]]; C += [hexc('8a4312')] * 2
    for i in range(n - 1):
        seg = (abs((i + .5) / (n - 1) * 2 - 1) * 4.2 + .15) % 1; col = mixc(hexc('8a4312'), hexc('dd9a45'), min(1, seg * 1.5) * .85 + .1)
        for j in range(k): F.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j)); C.append(mixc(col, hexc('5e2a0c'), .3 * max(0, math.sin(2 * pi * j / k))))
    emit('V', 'gloss', V, [f[::-1] for f in F], W3, M @ T(0, 0, 0, .5), smooth=True); tints('V', 'gloss', C); show('croissant', x, y, z, .045)
    x = x0 + 5 * s; M = T(x, y, z); lathe('V', 'gloss', [(.06, 0), (.085, .005), (.108, .016), (.106, .019), (.08, .01), (0, .008)], 48, INK, M, cap=False)  # burnt cheesecake slice
    n = 16; A = np.linspace(-.36, .36, n); L_ = .15; h = .064; m = 12; M2 = M @ T(-.07, 0, .011, .25)
    top = [(L_ * t * math.cos(a), L_ * t * math.sin(a), h - .010 * (1 - t) + .005 * t ** 6) for t in np.linspace(0, 1, m) for a in A]; Ft = [(i * n + j, i * n + n + j, i * n + n + j + 1, i * n + j + 1) for i in range(m - 1) for j in range(n - 1)]
    emit('V', 'gloss', top, Ft, W3, M2, smooth=True); tints('V', 'gloss', [mixc(hexc('4a1c08'), hexc('a55a20'), .5 + .5 * noise.noise((i * .5, j * .4, 0))) for i in range(m - 1) for j in range(n - 1)])
    V = [(L_ * math.cos(a), L_ * math.sin(a), h * z_ + (.005 if z_ == 1 else 0)) for z_ in np.linspace(0, 1, 6) for a in A]; emit('V', 'plain', V, [(i * n + j, i * n + j + 1, i * n + n + j + 1, i * n + n + j) for i in range(5) for j in range(n - 1)], hexc('8a4a1c'), M2, smooth=True)
    for s_, a in ((1, A[0]), (-1, A[-1])):
        V = [(L_ * t * math.cos(a), L_ * t * math.sin(a), (h - .010 * (1 - t) + .005 * t ** 6) * z_) for z_ in np.linspace(0, 1, 9) for t in np.linspace(0, 1, m)]; F = [(i * m + j, i * m + j + 1, i * m + m + j + 1, i * m + m + j)[::s_] for i in range(8) for j in range(m - 1)]
        emit('V', 'plain', V, F, W3, M2); tints('V', 'plain', [mixc(hexc('f6dfa6'), hexc('c98a3c'), max(0, (i - 5.5) / 2.5) ** 1.5 * .8 + (.3 if j == m - 2 else 0)) for i in range(8) for j in range(m - 1)])
    show('cheesecake', x, y, z, .045)

# ---------- the bar: a long steel island with a fluted pink front
bx0, bx1, by0, by1 = 1.3, 6.9, 7.0, 7.8
box('F', 'plain', bx0 + .05, bx1 - .05, by0 + .08, by1 - .05, 0, .96, tint=PINK, skip='-z'); k = int((bx1 - bx0 - .1) / .1)
for i in range(k):
    x = bx0 + .1 + i * .1; V = [(x + .05 * math.cos(a), by0 + .08 - .045 * math.sin(a), z) for z in (.08, .96) for a in np.linspace(pi, 0, 7)]; emit('F', 'gloss', V, [(j, j + 1, 7 + j + 1, 7 + j) for j in range(6)], hexc('ff6ca2'), smooth=True)
box('F', 'steel', bx0, bx1, by0 - .06, by1, .96, 1.0, tint=STL, r=.008); box('F', 'plain', bx0 + .08, bx1 - .08, by0 + .075, by0 + .1, 0, .08, tint=INK)
Z = 1.0; hero(1.62, 7.16, Z)
M = T(5.55, 7.45, Z, pi)  # espresso machine, white and chrome
soft('V', 'gloss', .92, .5, .3, .05, WHT, M @ T(0, 0, .29), 4); box('V', 'plain', -.42, .42, -.2, .22, 0, .14, tint=INK, M=M); soft('V', 'steel', .86, .46, .02, .008, STL, M @ T(0, 0, .45), 2)
for q in (-.26, .26): lathe('V', 'steel', [(.035, 0), (.035, .07), (0, .07)], 20, STL, M @ T(q, -.2, .13), cap=False); tube('V', 'plain', [(q, -.2, .125), (q, -.36, .12)], .013, 8, INK, M); lathe('V', 'steel', [(.036, 0), (.036, .025), (0, .025)], 20, STL, M @ T(q, -.2, .105), cap=False)
for i in range(8): lathe('V', 'gloss', [(.024, 0), (.038, .05), (.035, .05), (.02, .006)], 18, [WHT, ROSE][i % 2], M @ T(-.32 + .09 * i, .05, .46), cap=False)
for x in (6.35, 6.6): M = T(x, 7.5, Z); soft('V', 'plain', .17, .2, .3, .02, INK, M @ T(0, 0, .16), 2); lathe('V', 'gloss', [(.045, .31), (.085, .46), (.085, .475), (0, .48)], 24, hexc('5a2f18'), M, cap=False)
for i in range(4): cup(1.75 + i * .12, 7.62, Z, [WHT, ROSE][i % 2])
soft('V', 'plain', .02, .16, .22, .006, INK, T(4.85, 7.55, Z + .13, rz=.2, ry=.3), 2)
for x in (2.2, 2.9, 3.6, 4.3): stool(x, 6.62, .68, INK)
# back counter, shelves, menu board
box('F', 'steel', .95, 6.4, 9.42, 9.98, .88, .92, tint=STL, r=.006); box('F', 'ash', .95, 6.4, 9.46, 9.98, .08, .88, skip='-z +z')
for x in np.linspace(.95, 6.4, 7): box('F', 'plain', x - .006, x + .006, 9.45, 9.462, .08, .88, tint=INK)
for i in range(7): x = 1.3 + i * .22; lathe('V', 'gloss', [(.045, 0), (.05, .01), (.05, .13), (.03, .16), (.03, .175), (0, .175)], 18, [WHT, ROSE, INK][i % 3], T(x, 9.7, .92), cap=False)
soft('V', 'steel', .5, .42, .42, .03, STL, T(3.4, 9.68, 1.13), 3); bowl(4.3, 9.65, .92, .16, .1, WHT); bowl(4.7, 9.7, .92, .13, .09, ROSE)
for i in range(6): lathe('V', 'plain', [(0, -.036), (.026, -.026), (.037, 0), (.026, .026), (0, .034)], 12, hexc('f08a1e'), T(4.3 + .07 * math.cos(i), 9.65 + .07 * math.sin(i), 1.01 + .02 * (i % 2)), cap=False)
box('F', 'ash', .95, 6.4, 9.72, 9.98, 1.62, 1.655, r=.004)
for i in range(16): x = 1.15 + i * .33; k = i % 4; (lathe('V', 'gloss', [(.026, 0), (.045, .075), (.042, .075), (.022, .006)], 18, [WHT, ROSE, INK, hexc('9fb38a')][i % 4], T(x, 9.84, 1.655), cap=False) if k < 2 else box('V', 'plain', x - .05, x + .05, 9.8, 9.88, 1.655, 1.655 + .19, tint=[PINK, WHT, OLV, SKY][(i // 2) % 4]) if k == 2 else trail(x, 9.86, 1.70, 5, .45, -pi / 2))
quad('A', 'mboard', [(6.05, 9.965, 2.2), (3.35, 9.965, 2.2), (3.35, 9.965, 3.316), (6.05, 9.965, 3.316)][::1], uv=((1, 0), (0, 0), (0, 1), (1, 1))); box('F', 'plain', 3.33, 6.07, 9.967, 10, 2.18, 3.336, tint=INK)

# ---------- the roaster: drum, hopper, cooling tray, duct
M = T(7.75, 8.75, 0)
box('V', 'plain', -.42, .42, -.3, .3, .06, .55, tint=INK, M=M); lathe('V', 'gloss', [(0, -.42), (.30, -.42), (.36, -.38), (.36, .34), (.31, .38), (0, .38)], 48, PINK, M @ T(0, 0, .95, ry=0, rx=pi / 2), cap=False)
lathe('V', 'steel', [(0, 0), (.24, 0), (.26, .02), (.26, .035), (.22, .045), (0, .045)], 40, STL, M @ T(0, -.38, .95, rx=pi / 2), cap=False); lathe('V', 'plain', [(0, .0), (.075, .0), (.075, .012), (0, .012)], 28, hexc('ff9a4a'), M @ T(0, -.426, 1.0, rx=pi / 2), cap=False)
lathe('V', 'steel', [(.05, 1.28), (.05, 1.4), (.2, 1.68), (.2, 1.74), (.19, 1.74), (.04, 1.42)], 36, STL, M @ T(0, -.12, 0), cap=False); tube('V', 'steel', [(.0, .2, 1.28), (.0, .2, 2.1), (0, .45, 2.45), (0, 1.0, 2.7), (0, 1.24, 2.7)], .075, 18, STL, M)
lathe('F', 'steel', [(0, .44), (.36, .44), (.38, .46), (.38, .56), (.365, .56), (.365, .49), (0, .49)], 48, STL, M @ T(-.02, -.86, 0), cap=False); lathe('V', 'plain', [(.04, 0), (.04, .44)], 16, INK, M @ T(-.02, -.86, 0)); lathe('V', 'plain', [(.25, 0), (.25, .015), (0, .02)], 28, INK, M @ T(-.02, -.86, 0), cap=False)
for i in range(420): a = R(0, 6.28); q = .345 * math.sqrt(R(0, 1)); lathe('V', 'gloss', [(0, -.010), (.0085, -.004), (.0085, .004), (0, .010)], 6, [hexc('3b1a0c'), hexc('4e2512'), hexc('2c1309')][i % 3], M @ T(-.02 + q * math.cos(a), -.86 + q * math.sin(a), .496 + R(0, .012), R(0, 3), rx=pi / 2), cap=False)
for i, (x, y) in enumerate(((6.95, 9.45), (7.0, 8.85), (8.62, 9.4))): M_ = T(x, y, 0, R(-.3, .3)); lathe('V', 'fabric', [(0, 0), (.2, .0), (.245, .08), (.25, .3), (.22, .46), (.2, .5), (.23, .52), (.21, .47), (0, .44)], 24, hexc('c8ab80'), M_, cap=False); disc('V', 'plain', .2, .455, 2, 20, hexc('8d9a62') if i else hexc('4e2512'), M_)
box('F', 'ash', 7.3, 9.05, 9.74, 9.98, 1.25, 1.28); box('F', 'ash', 7.3, 9.05, 9.74, 9.98, 1.75, 1.78)
for j in range(2):
    for i in range(9): soft('V', 'plain', .13, .075, .22, .012, [PINK, WHT, INK, hexc('9fb38a')][(i + j * 2) % 4], T(7.42 + i * .185, 9.86, [1.28, 1.78][j] + .112, R(-.06, .06)), 2); box('V', 'plain', 7.42 + i * .185 - .035, 7.42 + i * .185 + .035, 9.8205, 9.8215, [1.28, 1.78][j] + .06, [1.28, 1.78][j] + .12, tint=[WHT, PINK, WHT, INK][(i + j * 2) % 4])

# ---------- the long table
box('F', 'ash', 3.3, 7.2, 4.35, 5.3, .71, .75, r=.012)
for x in (3.7, 6.8):
    for y in (4.5, 5.15): box('F', 'steel', x - .025, x + .025, y - .025, y + .025, 0, .71, tint=STL, skip='-z +z')
    box('F', 'steel', x - .025, x + .025, 4.5, 5.15, .66, .71, tint=STL)
for i in range(5): x = 3.75 + i * .75; chair(x, 4.05, R(-.12, .12), [INK, PINK, INK, INK, PINK][i]); chair(x, 5.6, pi + R(-.12, .12), [PINK, INK, INK, PINK, INK][i])
table('t1', 'The long table', 10, 5.25, 4.82, .75); laptop(4.5, 4.62, .75, .1); laptop(6.05, 5.08, .75, pi - .1); cup(4.9, 4.65, .75); cup(5.7, 5.1, .75, ROSE); cup(3.7, 5.0, .75, INK)
lathe('V', 'gloss', [(.05, 0), (.075, .05), (.07, .16), (.035, .22), (.04, .25), (.033, .25), (.028, .2)], 28, WHT, T(5.2, 4.8, .75), cap=False)
for i in range(9): a = i * 2.4; e = R(1.0, 1.4); p = (5.2 + .4 * math.cos(e) * math.cos(a), 4.8 + .4 * math.cos(e) * math.sin(a), .98 + .4 * math.sin(e)); tube('V', 'plain', [(5.2, 4.8, .95), p], .004, 4, hexc('6a5a48')); [leafblade('V', np.array(p) + np.array([R(-.04, .04), R(-.04, .04), R(-.05, .04)]), R(0, 6.28), R(-.2, 1), .05, .018, [PINK, ROSE, hexc('ff86b2')][q % 3], .6, 2) for q in range(9)]
for k in range(3): box('V', 'plain', -.1, .1, -.13, .13, k * .012, k * .012 + .011, tint=[PINK, WHT, SKY][k], M=T(6.7, 4.7, .75, k * .2))
# ---------- tables by the street window
for i, (x, y) in enumerate(((5.75, 1.35), (7.45, 1.35), (8.1, 3.1))):
    rtable(x, y); chair(x - .62, y, -pi / 2 + R(-.15, .15), [INK, PINK, INK][i]); chair(x + .62, y, pi / 2 + R(-.15, .15), [PINK, INK, PINK][i]); table(f'w{i + 1}', 'Window table' if i < 2 else 'Table for two', 2, x, y, .74); cup(x - .12, y + .08, .74, [WHT, ROSE, INK][i]); cup(x + .13, y - .07, .74, [ROSE, WHT, WHT][i])
# ---------- window bar
box('F', 'steel', 9.5, 12.8, .14, .56, 1.0, 1.035, tint=STL, r=.006)
for x in (9.7, 12.6): box('F', 'steel', x - .02, x + .02, .3, .34, 0, 1.0, tint=STL)
for i in range(5): x = 9.85 + i * .65; stool(x, .98, .7, [PINK, INK][i % 2])
laptop(10.5, .36, 1.035, pi + .1); cup(10.85, .38, 1.035); cup(12.1, .36, 1.035, ROSE); big(12.55, 2.6, .24, .5, 11, 1.2, PINK)
table('b1', 'Window bar', 1, 11.15, .36, 1.035)
# ---------- record lounge
soft('F', 'ash', .5, 2.5, .62, .02, W3, T(.3, 2.5, .31), 1)
for y in (1.9, 2.55):
    soft('V', 'plain', .4, .46, .07, .02, INK, T(.31, y, .66), 2); lathe('V', 'steel', [(0, .0), (.155, .0), (.16, .012), (0, .013)], 48, STL, T(.31, y - .02, .695), cap=False); tube('V', 'steel', [(.44, y + .17, .73), (.36, y + .15, .735), (.33, y + .07, .72)], .006, 6, STL)
soft('V', 'plain', .36, .34, .1, .015, INK, T(.31, 3.15, .68), 2)
for i in range(6): lathe('V', 'steel', [(.014, 0), (.014, .02), (0, .02)], 12, PINK if i == 2 else STL, T(.22 + .09 * (i % 3), 3.06 + .16 * (i // 3), .73), cap=False)
def speaker(x, y, h=1.35, w=.56, d=.42):
    M = T(x, y, 0, -pi / 2); soft('V', 'plain', w, d, h, .02, INK, M @ T(0, 0, h / 2), 3)
    for z, r in ((h * .27, .2), (h * .66, .13), (h * .87, .055)): lathe('V', 'plain', [(r * 1.12, 0), (r * 1.12, .012), (r, .014), (r * .92, .002), (r * .4, -.05), (r * .3, -.045), (0, -.03)], 36, hexc('3a3b40'), M @ T(0, d / 2 + .001, z, rx=-pi / 2), cap=False); lathe('V', 'gloss', [(r * .34, -.044), (r * .2, -.022), (0, -.016)], 24, PINK, M @ T(0, d / 2 + .003, z, rx=-pi / 2), cap=False)
speaker(.36, .75); speaker(.36, 4.25)
PAL = [hexc(h) for h in ('ff5c98', 'f1efe8', '5a7fd6', '1b1c20', 'f2b632', '9fb38a', 'c9643f', 'f7a3c0')]
for i in range(66): y = 1.32 + i * .036; box('V', 'plain', .12, .5, y, y + .03, .1, .1 + .3, tint=PAL[int(R(0, 8))]) if i % 17 else None
box('F', 'plain', .551, .553, 1.28, 3.72, .08, .42, tint=INK, skip='-x -y +y -z +z') if 0 else None
lathe('A', 'fabric', [(1.55, 0), (1.55, .014), (0, .0145)], 64, hexc('e8b5c6'), T(1.9, 2.5, 0), cap=False)
SOF = hexc('3f5a43')
for i in range(3): soft('F', 'fabric', .86, .84, .3, .07, SOF, T(2.95, 1.62 + i * .87, .23), 4); soft('F', 'fabric', .2, .84, .44, .08, SOF, T(3.33, 1.62 + i * .87, .52), 4)
soft('F', 'fabric', .84, .86, .3, .07, SOF, T(2.08, .72, .23), 4); soft('F', 'fabric', .84, .2, .44, .08, SOF, T(2.08, .36, .52), 4); soft('F', 'fabric', .86, .86, .3, .07, SOF, T(2.95, .75, .23), 4); soft('F', 'fabric', .2, .86, .44, .08, SOF, T(3.33, .75, .52), 4); soft('F', 'fabric', .86, .2, .44, .08, SOF, T(2.95, .36, .52), 4)
for x, y, c, a in ((3.14, 1.2, PINK, .2), (3.14, 3.2, ROSE, -.1), (1.95, .52, WHT, 1.5)): soft('V', 'fabric', .14, .42, .4, .06, c, T(x, y, .56, a, ry=.25), 5)
lathe('F', 'steel', [(0, .30), (.42, .30), (.44, .31), (.44, .33), (.42, .34), (0, .34)], 48, STL, T(1.85, 2.35, 0), cap=False); lathe('V', 'steel', [(.2, 0), (.2, .3)], 32, STL, T(1.85, 2.35, 0)); cup(1.75, 2.2, .34, INK); bowl(2.0, 2.45, .34, .1, .06, ROSE)
soft('V', 'fabric', .55, .55, .36, .13, PINK, T(1.35, 3.6, .19, .4), 6); table('l1', 'Record lounge', 6, 1.85, 2.35, .34)
letters('still up?', .72, 0, T(.05, 2.5, 2.05) @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))), 'B', 'neon', PINK, line=.0125)
# ---------- glasshouse: planting beds, the tabebuia, tables under it
for a in ((12.25, 12.95, 3.4, 9.95), (9.4, 12.25, 9.3, 9.95)): box('F', 'conc', *a, 0, .42, skip='-z +z'); box('F', 'plain', a[0] + .06, a[1] - .06, a[2] + .06, a[3] - .06, .3, .37, tint=hexc('3a2a20'), skip='-z')
for i in range(12): y = 3.75 + i * .52; (big(12.6, y, n=8, L=R(.8, 1.25), z=.36, base=False) if i % 3 == 0 else tuft(12.6 + R(-.12, .12), y, .36, 24, R(.5, .85), .022))
for i in range(6): x = 9.75 + i * .47; (big(x, 9.62, n=9, L=R(.9, 1.4), z=.36, base=False) if i % 2 == 0 else tuft(x, 9.6, .36, 26, R(.6, .9), .02))
tx, ty = 11.0, 6.9
lathe('F', 'conc', [(.85, 0), (.85, .4), (.72, .4), (.72, .3), (0, .3)], 56, W3, T(tx, ty, 0), cap=False)
TIP = []
def branch(p, d, L, r, dep):
    p = np.array(p, float); d = np.array(d, float); d /= np.linalg.norm(d); P = [p]
    for i in range(5): d = d + np.array([R(-.17, .17), R(-.17, .17), R(-.03, .10)]); d /= np.linalg.norm(d); P.append(P[-1] + d * L / 5)
    tube('V', 'plain', P, r, 10 if dep < 2 else 5, hexc('7b6a5b'), r2=r * .62)
    if dep >= 2: TIP.append(P[-1]); TIP.append(P[3])
    if dep >= 4: return
    n = 3; o = R(0, 6.28)
    for k in range(n): a = o + k * 2 * pi / n; s = R(.6, .95); branch(P[-1], d * .8 + np.array([math.cos(a) * s, math.sin(a) * s, .22]), L * R(.62, .76), r * .6, dep + 1)
branch((tx, ty, .28), (.05, .03, 1), 1.45, .085, 0)
BLO = [hexc('ff6aa0'), hexc('ff8fb8'), hexc('f9b3cc'), hexc('ff4f8f')]
for i, p in enumerate(TIP):
    for q in range(11 if i % 2 else 7): v = np.array([R(-1, 1), R(-1, 1), R(-.7, .9)]); v *= .14 / max(.3, np.linalg.norm(v)); leafblade('V', p + v, R(0, 6.28), R(-.5, 1.2), R(.09, .14), R(.036, .055), BLO[(i + q) % 4], R(.6, 1.6), 2, .35)
for i in range(190): a = R(0, 6.28); q = abs(float(rng.normal(0, 1.2))) + .1; x, y = tx + q * math.cos(a), ty + q * math.sin(a); (leafblade('V', (x, y, .012 if q > .86 else .31), R(0, 6.28), .12, R(.04, .06), .017, BLO[i % 4], .3, 1, .1) if 9.35 < x < 12.2 and 3.3 < y < 9.2 else None)
for i in range(16): a = R(0, 6.28); q = R(.3, .6); tuft(tx + q * math.cos(a), ty + q * math.sin(a), .3, 7, .3, .014)
for i, (x, y) in enumerate(((10.15, 4.45), (11.65, 4.75), (10.1, 8.6))):
    rtable(x, y, .4, top='steel', tint=STL); table(f'g{i + 1}', 'Under the tree', 3, x, y, .74); cup(x - .13, y, .74, [WHT, INK, ROSE][i]); cup(x + .1, y + .13, .74, WHT)
    for k in range(3): a = k * 2.094 + i; chair(x + .66 * math.cos(a), y + .66 * math.sin(a), a + pi / 2, [WHT, PINK, WHT][k], WHT)
# ---------- plants inside
big(.45, 5.4, .26, .5, 12, 1.35, WHT); big(8.75, .5, .22, .45, 10, 1.1, WHT); big(3.6, .5, .2, .4, 8, .9, PINK); big(.42, 9.3, .22, .42, 9, 1.1, INK)
for x in (1.4, 3.2, 5.0, 7.0, 8.6): soft('F', 'plain', .5, .2, .14, .02, INK, T(x, 5.1, H + .06), 1); trail(x, 5.1, H + .1, 14, 1.0); tuft(x, 5.1, H + .08, 12, .3, .014)
# ---------- lights: glass globes over the bar and table, tubes on the beams
def globe(x, y, z, r): lathe('B', 'bulb', [(r * math.sin(t), -r * math.cos(t)) for t in np.linspace(0, pi, 15)], 24, hexc('ffe9cf'), T(x, y, z), cap=False); tube('V', 'plain', [(x, y, z + r), (x, y, H - .1)], .004, 4, INK); LAMPS.append((x, y, z, r, 'globe'))
for i in range(5): globe(1.9 + i * 1.12, 7.4, 2.2, .11)
for i in range(4): globe(3.9 + i * .95, 5.1 - .27, 2.0 + .28 * (i % 2), .15)
for x, y in ((5.75, 1.35), (7.45, 1.35)): globe(x, 2.2, 2.45, .1) if 0 else None
def tubelight(p, q): tube('B', 'bulb', [p, q], .014, 8, hexc('ffe9cf')); LAMPS.append((*[(a + b) / 2 for a, b in zip(p, q)], .02, 'tube'))
tubelight((3.4, 2.2, H - .19), (8.8, 2.2, H - .19)); tubelight((1.0, 7.4, H - .19), (8.8, 7.4, H - .19))
def fairy(p, q, sag, n):
    p, q = np.array(p, float), np.array(q, float); L = [p + (q - p) * t - np.array([0, 0, sag * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n + 1)]; tube('V', 'plain', L, .004, 3, INK)
    for a in L[1:-1]: lathe('B', 'bulb', [(0, -.03), (.02, -.012), (.013, .012), (0, .02)], 8, hexc('ffcf8a'), T(*(a - np.array([0, 0, .02]))), cap=False)
for y in (4.56, 5.92, 7.28, 8.64): fairy((9.25, y, H - .05), (12.95, y, H - .05), .3, 14)
# ---------- street: a parked scooter, a bench, a board, a street tree
M = T(3.1, -1.75, -.02, .32)
def scooter(M, c):
    for x in (-.62, .62): lathe('V', 'plain', [(.13, -.05), (.2, -.055), (.225, -.03), (.225, .03), (.2, .055), (.13, .05)], 36, INK, M @ T(x, 0, .225, rx=pi / 2), cap=False); lathe('V', 'steel', [(0, -.052), (.13, -.05), (.13, .05), (0, .052)], 28, STL, M @ T(x, 0, .225, rx=pi / 2), cap=False)
    soft('V', 'gloss', .74, .34, .36, .15, c, M @ T(-.5, 0, .5), 7); soft('V', 'gloss', .56, .3, .06, .025, c, M @ T(.1, 0, .26), 3); soft('V', 'gloss', .07, .38, .56, .03, c, M @ T(.46, 0, .56, ry=-.22), 5); soft('V', 'gloss', .34, .15, .1, .045, c, M @ T(.62, 0, .45), 4)
    soft('V', 'plain', .7, .27, .1, .045, INK, M @ T(-.42, 0, .73), 5); tube('V', 'steel', [(.60, 0, .3), (.42, 0, .98)], .022, 10, STL, M); soft('V', 'gloss', .16, .22, .17, .06, c, M @ T(.42, 0, .97), 5); tube('V', 'plain', [(.36, -.33, 1.02), (.40, 0, 1.0), (.36, .33, 1.02)], .016, 8, INK, M)
    lathe('V', 'gloss', [(.0, .03), (.05, .022), (.062, 0)], 24, WHT, M @ T(.49, 0, .97, ry=pi / 2), cap=False)
    for s in (-1, 1): tube('V', 'steel', [(.37, s * .26, 1.02), (.36, s * .34, 1.17)], .005, 6, STL, M); lathe('V', 'steel', [(0, 0), (.045, 0), (.045, .012), (0, .014)], 20, STL, M @ T(.355, s * .35, 1.2, ry=-pi / 2), cap=False)
scooter(M, ROSE); scooter(T(4.35, -1.7, -.02, .27), hexc('9fb38a'))
box('F', 'ash', 7.0, 8.9, -.95, -.5, .40, .45, r=.01); [box('F', 'conc', x - .12, x + .12, -.92, -.53, -.02, .4, skip='-z') for x in (7.3, 8.6)]
for s in (-1, 1): box('V', 'plain', -.28, .28, -.01, .01, 0, .85, tint=INK, M=T(5.55, -.85 + s * .13, -.02, rx=s * .15))
letters('open', .2, .004, T(5.55, -.985 - .0, .5, rx=pi / 2 - .15), 'V', 'plain', PINK)
pot(12.2, -1.0, .32, .6, WHT); big(12.2, -1.0, n=12, L=1.3, z=.5, base=False); pot(.2, -.9, .28, .5, PINK); tuft(.2, -.9, .42, 40, .8, .02)
json.dump(dict(tables=TABLES, show=SHOW, lamps=LAMPS), open('scene_modern.json', 'w'))
