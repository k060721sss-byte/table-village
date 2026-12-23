"""탁자위의 마을 대표이미지 (1500×650). 게임 모형을 그대로 가져와 Blender Cycles 로 찍는다.
  python banner.py <글꼴 폴더> <출력.png> [ko|en] [배율 %] [샘플]
글꼴 폴더: BagelFatOne.ttf (구글 폰트). 좌표는 게임과 같다: x 오른쪽, y 위, z 앞. 블렌더로는 (x, -z, y)"""
import sys, os, math, random
import bpy
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'blender'))
import kit
from models import MODELS
import folk as F
FONT, OUT = sys.argv[1], os.path.abspath(sys.argv[2]); LANG = sys.argv[3] if len(sys.argv) > 3 else 'ko'; PCT = int(sys.argv[4]) if len(sys.argv) > 4 else 50; SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 32
R = random.Random(5); TAU = math.tau
S = bpy.context.scene; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
B = lambda p: Vector((p[0], -p[2], p[1]))
lin = lambda c: tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in kit.rgb(c))


def mat(name, base=None, rough=.6, emit=0, attr=False, bump=0, bscale=1, sss=0, sheen=0, metal=0, vary=0, wood=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; col = None
    if attr: a = N.new('ShaderNodeVertexColor'); a.layer_name = 'c'; col = a.outputs[0]
    else: p.inputs['Base Color'].default_value = (*lin(base), 1)
    if wood:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = wood; w = N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1; w.inputs['Detail'].default_value = 8; w.inputs['Distortion'].default_value = .6
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[v * .52 for v in lin(base)], 1); r.color_ramp.elements[1].color = (*lin(base), 1)
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], w.inputs[0]); L.new(w.outputs[0], r.inputs[0]); col = r.outputs[0]
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .15; L.new(w.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    if vary:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = vary[0]; n.inputs['Detail'].default_value = 5; g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], n.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
        r.color_ramp.elements[0].color = (*lin(vary[1]), 1); r.color_ramp.elements[1].color = (*lin(vary[2]), 1); L.new(n.outputs[0], r.inputs[0]); col = r.outputs[0]
    if col: L.new(col, p.inputs['Base Color'])
    if emit:
        p.inputs['Emission Strength'].default_value = emit
        if col: L.new(col, p.inputs['Emission Color'])
        else: p.inputs['Emission Color'].default_value = (*lin(base), 1)
    if bump: n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], n.inputs[0]); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; L.new(n.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    if sss: p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (4, 1.6, .9); p.inputs['Subsurface Scale'].default_value = 1
    if sheen: p.inputs['Sheen Weight'].default_value = sheen
    return m


M_PLAIN = mat('plain', attr=True, rough=.62); M_GLOW = mat('glow', attr=True, emit=5); M_GOLDV = mat('goldv', attr=True, rough=.3, metal=.85); M_GLOSS = mat('gloss', attr=True, rough=.2)
MATS = [M_PLAIN, M_GLOW, M_GOLDV, M_GLOSS]


def obj(name, V, Fc, mats, smooth=None, idx=None, cols=None, ang=48):
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in V], [], Fc)
    for m in mats: me.materials.append(m)
    if idx: me.polygons.foreach_set('material_index', idx)
    me.polygons.foreach_set('use_smooth', smooth if smooth else [ang > 0] * len(me.polygons))
    if cols:
        a = me.color_attributes.new('c', 'FLOAT_COLOR', 'CORNER'); q = []
        for p, c in zip(me.polygons, cols): q += [*c, 1] * len(p.vertices)
        a.data.foreach_set('color', q)
    if ang: me.set_sharp_from_angle(angle=math.radians(ang))
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o


_mesh = {}
def place(name, x, z, ry=0, k=1.28, y=0, tint=0xffffff, skip=()):
    key = (name, tint, skip)
    if key not in _mesh:
        m = MODELS[name](); V, Fc, sm, ix, col = [], [], [], [], []; t = lin(tint)
        for p in m.parts:
            if p.name in skip: continue
            n = len(V); V += [tuple(v) for v in p.v]
            for f, c, mask, s, ao in p.f:
                c = lin(c); mk = mask & 7; Fc.append([n + i for i in f]); sm.append(s > 0); ix.append(1 if mk in (kit.GLOW, kit.WIN) and mk == kit.GLOW else 2 if mk == kit.METAL else 3 if mk == kit.GLOSS else 0); col.append(tuple(c[i] * t[i] for i in range(3)) if mk == kit.TINT else c)
        o = obj(name, V, Fc, MATS, sm, ix, col); _mesh[key] = o.data
    else: o = bpy.data.objects.new(name, _mesh[key]); S.collection.objects.link(o)
    o.location = B((x, y, z)); o.rotation_euler = (0, 0, ry); o.scale = (k, k, k); return o


# ── 인형: js/folk.js 의 RIG_V 를 그대로 옮겨 자세를 굳힌다 ──
PV = [Vector(p) * 1.35 for p in ((0, 4.6, 0), (0, 9.8, 0), (-2.2, 8.9, 0), (2.2, 8.9, 0), (-1.2, 4.6, 0), (1.2, 4.6, 0), (0, 12.77, 0))]
rX = lambda p, a: Vector((p.x, math.cos(a) * p.y - math.sin(a) * p.z, math.sin(a) * p.y + math.cos(a) * p.z)); rY = lambda p, a: Vector((math.cos(a) * p.x + math.sin(a) * p.z, p.y, math.cos(a) * p.z - math.sin(a) * p.x)); rZ = lambda p, a: Vector((math.cos(a) * p.x - math.sin(a) * p.y, math.sin(a) * p.x + math.cos(a) * p.y, p.z))
FOLK = MODELS['folk']()
KNEEL = dict(arm=(-2.2, .1, -2.2, .1), leg=(1.42, 1.42), waist=1.12, down=4.6, head=(.1, 0), eye=.16); HELD = dict(arm=(2.75, .75, .35, .75), leg=(.75, -.6), waist=0, down=0, head=(-.12, .25), eye=1.35); CHEER = dict(arm=(2.7, .7, 2.7, .7), leg=(.2, -.2), waist=0, down=-2, head=(-.42, 0), eye=1)
STAND = dict(arm=(.05, .12, -.05, .12), leg=(0, 0), waist=0, down=0, head=(-.5, 0), eye=1.1); POINT = dict(arm=(.1, .12, 2.5, .35), leg=(0, 0), waist=-.08, down=0, head=(-.55, 0), eye=1.25)


def man(x, y, z, yaw, k, pose, tunic, skin, hair, show, roll=0):
    a, l, w, d, h, e = (pose[q] for q in ('arm', 'leg', 'waist', 'down', 'head', 'eye')); on = {F.CAP, F.EYES, *show}; tn, sk, hr = lin(tunic), lin(skin), lin(hair); V, Fc, sm, ix, col = [], [], [], [], []
    for p in FOLK.parts:
        for f, c, mask, s, ao in p.f:
            t, mk = mask >> 3, mask & 7
            if t > 5 and t not in on: continue
            n = len(V); Fc.append([n + i for i in range(len(f))]); c = lin(c); g = (1, 1, 1) if mk == 0 else tn if mk == 1 else sk if mk == 2 else tuple(v * 1.45 + .012 for v in hr) if mk == 3 else tuple(b + (q - b) * .16 for b, q in zip((.075, .05, .035), tn)) if mk == 4 else tn; col.append(tuple(c[i] * g[i] for i in range(3))); sm.append(s > 0); ix.append(0)
            for i in f:
                v = p.v[i].copy()
                if t in (4, 5): q = PV[t]; v = rX(v - q, l[t - 4]) + q
                else:
                    if t == 6: v.y = PV[6].y + (v.y - PV[6].y) * e
                    if t in (2, 3, 18, 19): L_ = t == 2; q = PV[2] if L_ else PV[3]; A = (a[0], a[1]) if L_ else (a[2], -a[3]); v = rX(rZ(v - q, -A[1]), A[0]) + q
                    elif t == 1 or 5 < t < 18 or 22 < t < 26 or t == 28: q = PV[1]; v = rX(rY((v - q) * 1.0, h[1]), h[0]) + q
                    v = rX(v - PV[0], w) + PV[0]
                v.y -= d; V.append(tuple(v))
    # 같은 자리 꼭짓점을 합쳐야 매끈해진다
    seen, VV, mp = {}, [], []
    for v in V:
        q = tuple(round(t, 3) for t in v)
        if q not in seen: seen[q] = len(VV); VV.append(v)
        mp.append(seen[q])
    keep = [(i, list(dict.fromkeys(mp[j] for j in f))) for i, f in enumerate(Fc)]; keep = [(i, f) for i, f in keep if len(f) > 2]
    o = obj('man', VV, [f for _, f in keep], MATS, [sm[i] for i, _ in keep], [0] * len(keep), [col[i] for i, _ in keep], 62); o.location = B((x, y, z)); o.scale = (k, k, k); o.rotation_euler = (0, roll, yaw); return o


# ── 책상과 마을 땅 ──
EDGE = 104
def slab(name, x0, x1, y0, y1, z0, z1, m, bev=2):
    V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; o = obj(name, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], [m], ang=30); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; return o
W1 = mat('desk', 0xb06a38, .38, wood=(.012, .22, .22))
for k in range(12): slab('plank', -520, 520, -34 if k == 0 else -12, -4, EDGE - 46 * (k + 1) + .35, EDGE - 46 * k, mat('trim', 0x5e2f1a, .3, wood=(.012, .2, .2)) if k == 0 else W1 if k % 2 else mat(f'desk{k}', (0xa86232, 0xb8733e, 0x9e5a2e)[k % 3], .38, wood=(.013 + k * .001, .2 + k * .01, .21)), 1.4)
def patch(cx, cz, rx, rz, h, n=140, wob=.035):  # 폭신한 땅 한 장
    V, Fc = [], []; rings = [(1.0, -4), (1.012, -1.5), (.99, h - .4), (.97, h), (.6, h + .4), (0, h + .5)]
    for f, y in rings:
        for i in range(n): a = i / n * TAU; q = f * (1 + wob * math.sin(a * 3 + 1) + wob * .6 * math.sin(a * 5 + 2)); c, s_ = math.cos(a), math.sin(a); e = .62; V.append((cx + math.copysign(abs(c) ** e, c) * rx * q, y, cz + math.copysign(abs(s_) ** e, s_) * rz * q))
    for r in range(len(rings) - 1):
        for i in range(n): j = (i + 1) % n; Fc.append((r * n + i, (r + 1) * n + i, (r + 1) * n + j, r * n + j))
    return V, Fc
GR = mat('grass', 0x6ea83a, .9, vary=(.035, 0x4f8f2c, 0x86bb42), bump=.6, bscale=1.2)
V, Fc = patch(20, -20, 205, 108, 0); obj('land', V, Fc, [GR], ang=60)
def inland(x, z, m=.93): return (abs((x - 20) / 205)) ** 3.2 + (abs((z + 20) / 108)) ** 3.2 < m ** 3.2
V, Fc, cols = [], [], []; path = lambda x, z: abs(z - 30 - 9 * math.sin(x * .035)) < 0
for _ in range(90000):  # 잔디
    x, z = R.uniform(-190, 230), R.uniform(-128, 90)
    if not inland(x, z, .985): continue
    a, h, w = R.uniform(0, TAU), R.uniform(1.2, 2.9), R.uniform(.22, .4); n = len(V); dx, dz = math.cos(a) * w, math.sin(a) * w; V += [(x - dx, .2, z - dz), (x + dx, .2, z + dz), (x + R.uniform(-.9, .9), .3 + h, z + R.uniform(-.9, .9))]; Fc.append((n, n + 1, n + 2)); g = R.random(); cols.append(tuple(p + (q - p) * g for p, q in zip(lin(0x4f942a), lin(0xa4d04e))))
obj('blades', V, Fc, [mat('blade', attr=True, rough=.8)], cols=cols, ang=0)

# ── 마을 ──
C = lambda *a, **k: place(*a, **k)
C('castle', 128, -62, k=1.75, ry=-.1); C('house5', 58, -74, ry=.12, k=1.5, tint=0xc4553a); C('house3', 186, -8, ry=-.35, k=1.45, tint=0x4f8a4a); C('windmill', 16, -84, k=1.5, ry=.1); C('house4', 192, 48, ry=-.4, k=1.3, tint=0x5a6478)
C('light', 200, -72, k=1.5)
for x, z, k in ((-172, -40, 2), (-150, -84, 2.3), (-60, -98, 2.4), (-105, -96, 1.9), (215, 20, 1.8), (-20, -100, 2.1), (90, -104, 2.2), (-178, 22, 1.5)): C(('tree1', 'pine', 'tree2')[int(abs(x)) % 3] if 'tree2' in MODELS else 'pine', x, z, ry=x, k=k * .8, tint=(0x7ab648, 0xf0a8c0, 0x5f9a3c)[int(abs(x + z)) % 3])
for _ in range(46):
    x, z = R.uniform(-170, 215), R.uniform(20, 84)
    if inland(x, z, .9): C('flower', x, z, ry=R.uniform(0, 6), k=R.uniform(1.1, 1.8), tint=R.choice((0xffffff, 0xffd34a, 0xff8fb0)))

# ── 절하는 주민들 ──
TU = (0xd8433a, 0x3d7be4, 0x2fa67a, 0xe4a82d, 0x8a55c8, 0xe07a34, 0xf07aa0, 0x35b0c0); SK = (0xffdcb8, 0xf0c090, 0xd89a68, 0xa86a42, 0xffe0c4); HR = (0x2a2024, 0x5a3420, 0x8a5428, 0x3a2a30, 0xc08038)
HX, HZ = 72, 34
crowd = [(38, 62, KNEEL), (62, 74, KNEEL), (92, 72, KNEEL), (116, 58, KNEEL), (20, 40, KNEEL), (132, 34, KNEEL), (34, 18, POINT), (150, 66, KNEEL), (112, 14, STAND)]
for i, (x, z, ps) in enumerate(crowd):
    yaw = math.atan2(HX - x, HZ - z) if ps is KNEEL else (.5 if x < HX else -.6); hs = [F.SMILE] if ps is KNEEL else [F.OH]
    man(x, .4, z, yaw, 1.28, ps, TU[i % 8], SK[i % 5], HR[i * 2 % 5], hs + [[F.LONG], [F.BUN], [F.CURL], [], [F.BEARD]][i % 5])

# ── 영주님 손 ──
def skin_blob(name, chains, balls, m, vox=1.1, it=26):
    import bmesh; bm = bmesh.new()
    def ball(p, r, k=(1, 1, 1), rt=None):
        T = Matrix.Translation(B(p)) @ (rt or Matrix()) @ Matrix.Diagonal((r * k[0], r * k[1], r * k[2], 1)); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=T)
    for ch in chains:
        P = [Vector(c[:3]) for c in ch]; Q = [c[3] for c in ch]
        for i in range(len(P) - 1):
            n = max(2, int((P[i + 1] - P[i]).length / 1.6))
            for t in range(n + 1): u = t / n; ball(P[i].lerp(P[i + 1], u), Q[i] + (Q[i + 1] - Q[i]) * u)
    for b_ in balls: ball(*b_)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = it; s.factor = .5; return o
SKIN = mat('skin', 0xf2b98e, .48, sss=.18, bump=.04, bscale=.5)
P0 = Vector((72, 76, 34))  # 집는 자리
h = lambda x, y, z, r: (P0.x + x, P0.y + y, P0.z + z, r)
hand = skin_blob('hand', [
    [h(56, 42, -8, 10.5), h(27, 45, -2, 9.6), h(7, 27, 2, 8.4), h(1.5, 8, -3, 7.5)],            # 검지
    [h(64, 13, 1, 10.5), h(52, 6.5, 7, 8.8), h(45, 2.5, 9.5, 8.2), h(36, -2, 10.5, 8.8), h(26, -1.3, 8.5, 8.2), h(12, 4.5, 3, 6.8)],  # 엄지: 손 아래 모서리에서 나와 관절에서 꺾인다
    *[[h(60 + 3 * math.sin(t / 8 * math.pi), 41.5 - 26 * t / 8, -8.5 + 5 * t / 8, 10.6), h(74, 41 - 24 * t / 8, -9 + 3.5 * t / 8, 12.4), h(92, 40 - 20 * t / 8, -10 + 1 * t / 8, 13.6), h(118, 42 - 15 * t / 8, -14, 14)] for t in range(9)],  # 손등: 울퉁불퉁하지 않게 한 덩어리로
    [h(58, 40, -22, 10.5), h(33, 40, -21, 9.8), h(21, 21, -19, 8.6), h(29, 8, -16, 7.6)],     # 중지
    [h(63, 35, -36, 10), h(42, 31, -36, 9.2), h(33, 14, -33, 8.2), h(41, 3, -29, 7.4)],       # 약지
    [h(70, 27, -48, 9), h(53, 22, -48, 8), h(46, 9, -44, 7.2), h(53, 0, -40, 6.6)],           # 새끼
    [h(60, 38, -12, 13), h(92, 34, -14, 15), h(130, 44, -16, 16)], [h(66, 30, -34, 13), h(94, 30, -20, 15)], [h(66, 16, -26, 12), h(92, 26, -16, 15)]], [], SKIN)
NAIL = mat('nail', 0xffd9c4, .22)
def nail(p, nrm, along, w, l):
    n = B(nrm).normalized(); u = B(along).normalized(); u = (u - n * u.dot(n)).normalized(); s = u.cross(n); T = Matrix((s, u, n)).transposed().to_4x4()
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=Matrix.Translation(B(P0 + Vector(p))) @ T @ Matrix.Diagonal((w, l, 1.6, 1))); me = bpy.data.meshes.new('nail'); bm.to_mesh(me); bm.free(); me.materials.append(NAIL); me.shade_smooth(); S.collection.objects.link(bpy.data.objects.new('nail', me))
nail((-3.4, 14, 2.4), (-.8, .15, .6), (.25, 1, 0), 4.6, 6.2); nail((18.6, .6, 13.2), (-.3, -.1, .95), (-1, .42, -.35), 4.7, 6.4)
# 소매: 빨간 벨벳, 금띠, 흰 털
def ringed(prof, c0, d, m, n=48, wob=0, ang=60):
    d = Vector(d).normalized(); a = d.cross(Vector((0, 0, 1))).normalized(); b = a.cross(d); V, Fc = [], []; c0 = P0 + Vector(c0)
    for r, t in prof:
        for i in range(n): q = i / n * TAU; rr = r * (1 + wob * math.sin(q * 7 + t * .15) * min(1, abs(t) / 20)); V.append(tuple(c0 + d * t + a * math.cos(q) * rr + b * math.sin(q) * rr))
    for k in range(len(prof) - 1):
        for i in range(n): j = (i + 1) % n; Fc.append((k * n + i, (k + 1) * n + i, (k + 1) * n + j, k * n + j))
    return obj('sleeve', V, Fc, [m], ang=ang)
SD, SC = (1, .3, -.04), (106, 37, -15)
ringed([(15, 4), (29, 6), (31, 12), (33, 60), (36, 130)], SC, SD, mat('velvet', 0xc01f2e, .75, sheen=.8, bump=.05, bscale=.4), wob=.05); GOLD = mat('gold', 0xf2b632, .25, metal=1); ringed([(31, 14), (33.6, 14.6), (34, 17), (34, 20), (33.6, 22.4), (31.5, 23)], SC, SD, GOLD)
import bmesh
fur = bmesh.new(); d_ = Vector(SD).normalized(); a_ = d_.cross(Vector((0, 0, 1))).normalized(); b_ = a_.cross(d_)
spots = bmesh.new()
for i in range(230):
    q = R.uniform(0, TAU); t = R.uniform(-5, 9); rr = 27 + math.sqrt(max(0, 1 - ((t - 2) / 9) ** 2)) * 5; p = P0 + Vector(SC) + d_ * t + (a_ * math.cos(q) + b_ * math.sin(q)) * rr; bmesh.ops.create_icosphere(fur, subdivisions=2, radius=R.uniform(3.6, 5.2), matrix=Matrix.Translation(B(p)))
for i in range(16):
    q = i / 16 * TAU + (i % 2) * .1; t = 0 if i % 2 else 6; p = P0 + Vector(SC) + d_ * t + (a_ * math.cos(q) + b_ * math.sin(q)) * 35.4; bmesh.ops.create_icosphere(spots, subdivisions=2, radius=2.1, matrix=Matrix.Translation(B(p)))
for bm, nm, m in ((fur, 'fur', mat('fur', 0xfbf4e8, .95, bump=.7, bscale=1.4)), (spots, 'spots', mat('spots', 0x2a2226, .9))): me = bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free(); me.materials.append(m); me.shade_smooth(); S.collection.objects.link(bpy.data.objects.new(nm, me))
# 반지
def torus(c, ax, r0, r1, m):
    ax = Vector(ax).normalized(); a = ax.cross(Vector((0, 0, 1))).normalized(); b = a.cross(ax); V, Fc = [], []; n, k = 40, 12; c = P0 + Vector(c)
    for i in range(n):
        q = i / n * TAU; e = a * math.cos(q) + b * math.sin(q)
        for j in range(k): w = j / k * TAU; V.append(tuple(c + e * (r0 + math.cos(w) * r1) + ax * math.sin(w) * r1 * 1.5))
    for i in range(n):
        for j in range(k): Fc.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k))
    return obj('ring', V, Fc, [m], ang=0) and None
torus((40, 43.8, -4.6), (1, -.1, -.2), 9.9, 1.5, GOLD); g = bmesh.new(); bmesh.ops.create_icosphere(g, subdivisions=1, radius=4.6, matrix=Matrix.Translation(B(P0 + Vector((41, 53, 1.5))))); me = bpy.data.meshes.new('gem'); g.to_mesh(me); g.free(); gm = mat('gem', 0x2f7ae0, .05); gm.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .5; me.materials.append(gm); S.collection.objects.link(bpy.data.objects.new('gem', me))
# 집힌 주민
HK = 1.95; man(P0.x - 3, P0.y - 26, P0.z + 12, -.2, HK, HELD, 0x3d7be4, 0xffdcb8, 0x5a3420, [F.OH, F.BLUSH, F.TUFT], roll=.1)

# ── 제목: 책상에 선 나무 글자 ──
FACE = mat('face', 0xfff0cc, .5, bump=.05, bscale=.6, emit=.16); SIDE = mat('side', 0xd9482e, .5)
def text(body, font, size, x, y, z, depth, bev, fm, sm, ry=0, align='CENTER', rz=0, sp=1):
    c = bpy.data.curves.new(body, 'FONT'); c.body = body; c.font = bpy.data.fonts.load(os.path.join(FONT, font)); c.size = size; c.extrude = depth; c.bevel_depth = bev; c.offset = -bev; c.bevel_resolution = 3; c.align_x = align; c.space_character = sp; c.resolution_u = 8
    o = bpy.data.objects.new(body, c); S.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(fm); me.materials.append(sm)
    for p in me.polygons: p.material_index = 0 if p.normal.z > .5 else 1
    o = bpy.data.objects.new(body, me); S.collection.objects.link(o); o.rotation_euler = (math.radians(90), rz, ry); o.location = B((x, y, z)); return o
def row(chars, font, size, x0, x1, y, z, depth, fm=FACE, wob=0):  # 글자를 하나씩 세워 바닥을 맞추고 x0~x1 에 고르게 벌린다
    O = [text(c, font, size, 0, 0, z + (i % 2) * 1.5, depth, size * .02, fm, SIDE, align='LEFT') for i, c in enumerate(chars) if c != ' ']; W = [(min(v.co.x for v in o.data.vertices), max(v.co.x for v in o.data.vertices), min(v.co.y for v in o.data.vertices), max(v.co.y for v in o.data.vertices)) for o in O]
    sp = sum(1 for c in chars if c == ' ') * size * .28; gap = (x1 - x0 - sp - sum(b - a for a, b, *_ in W)) / max(1, len(O) - 1); x = x0; k = 0; top = 0
    for c in chars:
        if c == ' ': x += size * .28; continue
        o, (a, b, lo, hi) = O[k], W[k]; o.location.x = x - a; o.location.z = y - lo; o.rotation_euler[2] = (.05, -.04)[k % 2]; x += b - a + gap; top = max(top, y - lo + hi); k += 1
    return top
if LANG == 'ko':
    t = row('마을', 'BagelFatOne.ttf', 88, -148, -20, 0, 34, 9); row('탁자위의', 'BagelFatOne.ttf', 53, -166, -8, t - 1, 33, 8)
else:
    t = row('Table', 'BagelFatOne.ttf', 66, -158, -16, 0, 34, 8); t = row('on the', 'BagelFatOne.ttf', 36, -140, -34, t - 1, 33, 7); row('A Village', 'BagelFatOne.ttf', 48, -162, -12, t - 1, 32, 7)
man(-4, .4, 66, 1.2, 1.28, KNEEL, 0x8a55c8, 0xffe0c4, 0x8a5428, [F.SMILE, F.LONG])

# ── 방, 빛, 카메라 ──
wall = slab('wall', -1500, 1500, -300, 900, -760, -750, mat('wall', 0x1f5a66, .9)); 
for x, y, r, c, e in ((-330, 175, 26, 0xffb45a, 16), (-250, 60, 15, 0xffd48a, 10), (-150, 210, 18, 0xff8a4a, 9), (40, 200, 22, 0xffcf80, 11), (120, 90, 14, 0xff9a50, 9), (330, 190, 28, 0xffb45a, 13), (-420, 90, 20, 0xff8a4a, 9), (430, 80, 22, 0xffd48a, 9), (-40, 110, 12, 0xffe0a0, 9)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r * .9, matrix=Matrix.Translation(B((x * 1.05, y * .75 - 5, -640)))); me = bpy.data.meshes.new('bokeh'); bm.to_mesh(me); bm.free(); me.shade_smooth(); bm_ = mat('b', c, emit=e * .13); N, L = bm_.node_tree.nodes, bm_.node_tree.links; lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .45; mr.inputs[4].default_value = 1
    L.new(lw.outputs['Facing'], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs[0]); L.new(N['Principled BSDF'].outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0]); me.materials.append(bm_); o = bpy.data.objects.new('bokeh', me); o.visible_shadow = False; S.collection.objects.link(o)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .52, .72, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
def light(p, to, size, e, c):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = B(p); o.rotation_euler = (B(to) - B(p)).to_track_quat('-Z', 'Y').to_euler()
light((-210, 330, 260), (20, 20, 0), 90, 5.2e6, (1, .86, .66)); light((330, 190, -260), (60, 50, 0), 140, 3e6, (1, .62, .36)); light((40, 120, 420), (20, 40, 0), 260, 6e5, (.8, .9, 1))
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; cp, ct = B((22, 128, 560)), B((22, 48, 10)); co.location = cp; co.rotation_euler = (ct - cp).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 47.5; cam.clip_end = 5000; cam.dof.use_dof = True; cam.dof.focus_distance = (cp - B((20, 60, 40))).length; cam.dof.aperture_fstop = .055
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1500, 650, PCT; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .4
if os.environ.get('CROP'): S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = map(float, os.environ['CROP'].split(','))  # 일부만 크게 보기
S.render.filepath = OUT; S.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
