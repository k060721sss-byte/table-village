"""탁자위의 마을 — Blender 모형 도구상자.
좌표는 게임과 같다: x 오른쪽, y 위, z 앞(카메라 쪽). 조각(prim)을 쌓아 Model 을 만들면
finish() 가 부드러운 법선과 구석 그림자(AO)를 계산해 꼭짓점 색에 굽는다. 텍스처가 없어서 가볍다."""
import math, random
import bpy, bmesh  # bpy 를 먼저 불러야 bmesh 가 생긴다
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

TAU = math.tau
# 꼭짓점 표시(mask): 게임 셰이더가 보고 다르게 칠한다
PLAIN, TINT, WIN, GLOW, METAL, GLOSS, CLOTH, NOSNOW = range(8)
_ico = {}
# 카메라는 돌지 않는다. 화면 어디서든 보일 수 있는 방향 + 해가 비추는 방향
SEEN = [Vector((math.sin(a) * math.cos(p), math.sin(p), math.cos(a) * math.cos(p))) for a in (-.75, -.4, 0, .4, .75) for p in (.55, .9, 1.35)] + [Vector((x, 700, 380)).normalized() for x in (-440, -220, 0, 220, 440)]


def rgb(c):
    if isinstance(c, (tuple, list)): return tuple(c)
    return ((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255)


def mixc(a, b, t):
    a, b = rgb(a), rgb(b); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def rot(rx=0, ry=0, rz=0): return Euler((rx, ry, rz), 'XYZ').to_matrix().to_4x4()


class Part:
    def __init__(s, name, pivot=(0, 0, 0)):
        s.name, s.pivot, s.v, s.f, s.cuts = name, Vector(pivot), [], [], []  # f: (꼭짓점들, 색, mask, 부드럽기 각도, ao)


class Model:
    def __init__(s, name, seed=1, ground=True, ao=1.0, dist=13.0):
        s.name, s.parts, s.rnd, s.ground, s.ao, s.dist = name, [Part('main')], random.Random(seed), ground, ao, dist
        s.cur, s.stack = s.parts[0], [Matrix()]; s.tag, s.solid, s.shade = 0, None, 1; s.cull, s.spin = True, ()  # cull: 카메라·해에서 절대 안 보이는 면 빼기, spin: 도는 부분은 제외

    # ── 상태 ──
    def part(s, name, pivot=(0, 0, 0)):
        for p in s.parts:
            if p.name == name: s.cur = p; return s
        s.cur = Part(name, pivot); s.parts.append(s.cur); return s

    def cut(s): s.cur.cuts.append(len(s.cur.f)); return s  # 여기까지만 그리면 낮은 단계 모습

    def push(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1):
        K = k if isinstance(k, (tuple, list)) else (k, k, k)
        s.stack.append(s.stack[-1] @ Matrix.Translation((x, y, z)) @ rot(rx, ry, rz) @ Matrix.Diagonal((*K, 1))); return s

    def pop(s): s.stack.pop(); return s

    def jit(s, c, a=.05):
        c = rgb(c); k = 1 + s.rnd.uniform(-a, a); h = s.rnd.uniform(-a, a) * .35
        return (min(1, max(0, c[0] * k + h)), min(1, max(0, c[1] * k)), min(1, max(0, c[2] * k - h)))

    # ── 넣기 ──
    def raw(s, verts, faces, c, mask=PLAIN, sm=50, M=None, ao=1):
        T = s.stack[-1] @ (M or Matrix()); n = len(s.cur.v); flip = T.to_3x3().determinant() < 0
        s.cur.v += [T @ Vector(v) for v in verts]
        many = isinstance(c, list)
        for i, f in enumerate(faces):
            f = tuple(n + k for k in f)
            s.cur.f.append((f[::-1] if flip else f, rgb(c[i] if many else c), mask + s.tag * 8, sm, ao * s.shade))  # tag: 움직이는 인형의 조각 번호 (folk.py)
        return s

    def bm(s, bm, c, mask=PLAIN, sm=50, M=None, ao=1):
        bm.verts.index_update(); s.raw([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], c, mask, sm, M, ao); bm.free(); return s

    def T(s, x, y, z, rx, ry, rz): return Matrix.Translation((x, y, z)) @ rot(rx, ry, rz)

    # ── 기본 조각 (y 는 바닥) ──
    def box(s, w, h, d, x=0, y=0, z=0, c=0xffffff, b=.22, rx=0, ry=0, rz=0, mask=PLAIN, seg=0, top=1, topz=None, jit=0, bottom=False, sm=50, mid=False):
        """b: 모서리 깎기, seg: 이 길이마다 나눔(넓은 벽의 그늘용), top: 위쪽을 좁히는 비율"""
        if jit: c = s.jit(c, jit)
        topz = top if topz is None else topz
        nx, ny, nz = [max(1, round(q / seg)) if seg else 1 for q in (w, h, d)]
        b = 0 if min(w, h, d) < .8 or sorted((w, h, d))[1] < 1.1 else min(b, w * .3, h * .3, d * .3)  # 잔 조각은 깎지 않는다
        def cs(L, n, b):
            if n == 1 and b <= .02: return [-L / 2, L / 2]
            i = [-L / 2 + b + (L - 2 * b) * k / n for k in range(n + 1)]; return i
        if b <= .02:
            X, Y, Z = cs(w, nx, 0), cs(h, ny, 0), cs(d, nz, 0); hw, hh, hd = w / 2, h / 2, d / 2
            V, F = [], []
            def grid(A, B, fn, inv):
                n0 = len(V)
                for a in A:
                    for q in B: V.append(fn(a, q))
                for i in range(len(A) - 1):
                    for j in range(len(B) - 1):
                        q = (n0 + i * len(B) + j, n0 + (i + 1) * len(B) + j, n0 + (i + 1) * len(B) + j + 1, n0 + i * len(B) + j + 1); F.append(q[::-1] if inv else q)
            grid(X, Y, lambda a, q: (a, q, hd), False); grid(X, Y, lambda a, q: (a, q, -hd), True)
            grid(Z, Y, lambda a, q: (hw, q, a), True); grid(Z, Y, lambda a, q: (-hw, q, a), False)
            grid(X, Z, lambda a, q: (a, hh, q), True)
            if bottom: grid(X, Z, lambda a, q: (a, -hh, q), False)
        else:
            V, F = [], []; X, Y, Z = cs(w, nx, b), cs(h, ny, b), cs(d, nz, b); hw, hh, hd = w / 2, h / 2, d / 2; E = {}
            def grid(tag, A, B, fn, inv):
                n0 = len(V); g = {}
                for i, a in enumerate(A):
                    for j, q in enumerate(B): g[i, j] = len(V); V.append(fn(a, q))
                for i in range(len(A) - 1):
                    for j in range(len(B) - 1):
                        q = (g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]); F.append(q[::-1] if inv else q)
                E[tag] = g
            grid('pz', X, Y, lambda a, q: (a, q, hd), False); grid('nz', X, Y, lambda a, q: (a, q, -hd), True)
            grid('px', Z, Y, lambda a, q: (hw, q, a), True); grid('nx', Z, Y, lambda a, q: (-hw, q, a), False)
            grid('py', X, Z, lambda a, q: (a, hh, q), True)
            if bottom: grid('ny', X, Z, lambda a, q: (a, -hh, q), False)
            LX, LY, LZ = len(X) - 1, len(Y) - 1, len(Z) - 1
            def strip(A, B, inv):
                for k in range(len(A) - 1): q = (A[k], A[k + 1], B[k + 1], B[k]); F.append(q[::-1] if inv else q)
            e = lambda t, i=None, j=None, n=0: [E[t][(i, k) if i is not None else (k, j)] for k in range(n + 1)]
            strip(e('pz', LX, None, LY), e('px', LZ, None, LY), True); strip(e('pz', 0, None, LY), e('nx', LZ, None, LY), False)
            strip(e('nz', LX, None, LY), e('px', 0, None, LY), False); strip(e('nz', 0, None, LY), e('nx', 0, None, LY), True)
            strip(e('pz', None, LY, LX), e('py', None, LZ, LX), False); strip(e('nz', None, LY, LX), e('py', None, 0, LX), True)
            strip(e('px', None, LY, LZ), e('py', LX, None, LZ), True); strip(e('nx', None, LY, LZ), e('py', 0, None, LZ), False)
            for sx, sz, a, q, inv in ((LX, LZ, 'pz', 'px', 0), (0, LZ, 'pz', 'nx', 1), (LX, 0, 'nz', 'px', 1), (0, 0, 'nz', 'nx', 0)):
                t = (E[a][sx, LY], E[q][sz, LY], E['py'][sx, sz]); F.append(t[::-1] if inv else t)
            if bottom:
                strip(e('pz', None, 0, LX), e('ny', None, LZ, LX), True); strip(e('nz', None, 0, LX), e('ny', None, 0, LX), False)
                strip(e('px', None, 0, LZ), e('ny', LX, None, LZ), False); strip(e('nx', None, 0, LZ), e('ny', 0, None, LZ), True)
        if top != 1 or topz != 1:
            V = [(vx * (1 + (top - 1) * (vy / h + .5)), vy, vz * (1 + (topz - 1) * (vy / h + .5))) for vx, vy, vz in V]
        off = 0 if mid else h / 2
        return s.raw(V, F, c, mask, sm, s.T(x, y, z, rx, ry, rz) @ Matrix.Translation((0, off, 0)))

    def lathe(s, prof, n=12, x=0, y=0, z=0, c=0xffffff, mask=PLAIN, sm=50, rx=0, ry=0, rz=0, a0=0, a1=TAU, wob=0, sx=1, sz=1, jit=0):
        """prof: [(반지름, 높이), ...] 아래에서 위로. 색은 [색, ...] 이면 단마다"""
        full = abs(a1 - a0 - TAU) < 1e-6; cols = n if full else n + 1; V, F, C = [], [], []
        many = isinstance(c, list); ids = []
        for r, h in prof:
            if r < 1e-4: ids.append([len(V)] * cols); V.append((0, h, 0)); continue
            row = []
            for k in range(cols):
                a = a0 + (a1 - a0) * k / n; q = r * (1 + (s.rnd.uniform(-wob, wob) if wob else 0)); row.append(len(V)); V.append((math.sin(a) * q * sx, h + (s.rnd.uniform(-wob, wob) * r * .3 if wob else 0), math.cos(a) * q * sz))
            ids.append(row)
        for i in range(len(prof) - 1):
            cc = c[min(i, len(c) - 1)] if many else c
            for k in range(n):
                k2 = (k + 1) % cols; q = []
                for t in (ids[i][k], ids[i][k2], ids[i + 1][k2], ids[i + 1][k]):
                    if t not in q: q.append(t)
                if len(q) > 2: F.append(tuple(q)); C.append(s.jit(cc, jit) if jit else cc)
        return s.raw(V, F, C, mask, sm, s.T(x, y, z, rx, ry, rz))

    def cyl(s, r1, r0, h, x=0, y=0, z=0, c=0xffffff, n=10, b=0, seg=1, mask=PLAIN, sm=50, jit=0, cap=True, bottom=False, **k):
        """r1 위 반지름, r0 아래 반지름"""
        if jit: c = s.jit(c, jit)
        p = [(0, 0)] if bottom else []
        p += [(r0 + (r1 - r0) * i / seg, h * i / seg) for i in range(seg)]
        if b: p += [(r0 + (r1 - r0) * (1 - b / h), h - b), (r1 - b, h)]
        else: p += [(r1, h)]
        if cap: p += [(0, h)]
        return s.lathe(p, n, x, y, z, c, mask, sm, **k)

    def cone(s, r, h, x=0, y=0, z=0, c=0xffffff, n=10, seg=1, mask=PLAIN, sm=50, bottom=False, **k):
        p = ([(0, 0)] if bottom else []) + [(r * (1 - i / seg), h * i / seg) for i in range(seg + 1)]
        return s.lathe(p, n, x, y, z, c, mask, sm, **k)

    def ball(s, r, x=0, y=0, z=0, c=0xffffff, n=10, m=6, mask=PLAIN, k=(1, 1, 1), sm=80, half=False, **kw):
        """y 는 중심"""
        if r < .8 and s.dist > 6: n, m = min(n, 5), min(m, 3)
        a0 = 0 if half else -math.pi / 2; p = [(math.cos(a0 + (math.pi / 2 - a0) * i / m) * r, math.sin(a0 + (math.pi / 2 - a0) * i / m) * r * k[1]) for i in range(m + 1)]
        p = [(0 if q[0] < 1e-3 else q[0], q[1]) for q in p]
        return s.lathe(p, n, x, y, z, c, mask, sm, sx=k[0], sz=k[2], **kw)

    def ico(s, r, x=0, y=0, z=0, c=0xffffff, d=1, wob=.12, k=(1, 1, 1), mask=PLAIN, sm=0, rx=0, ry=0, rz=0, flat=None):
        """울퉁불퉁한 돌·잎 뭉치. flat: 이 높이 아래를 평평하게"""
        d = min(d, 0 if r * max(k) < 1.25 and min(k) * r < .95 and len(s.cur.v) > 60 else d)
        if d not in _ico:
            b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=d, radius=1); b.verts.index_update(); _ico[d] = ([v.co.copy() for v in b.verts], [[v.index for v in f.verts] for f in b.faces]); b.free()
        V, F = _ico[d]; M = rot(rx, ry or s.rnd.uniform(0, 6), rz); P = []
        for v in V:
            q = M @ (v * (1 + s.rnd.uniform(-wob, wob))); q = Vector((q.x * k[0] * r, q.y * k[1] * r, q.z * k[2] * r))
            if flat is not None: q.y = max(q.y, flat)
            P.append((x + q.x, y + q.y, z + q.z))
        return s.raw(P, F, c, mask, sm)

    def puffs(s, balls, lo, hi, mask=PLAIN, wob=.07, sm=30, d=2):
        """잎 뭉치 여러 개: 서로 파묻힌 면은 빼고, 위로 갈수록 밝게"""
        y0, y1 = min(b[1] - b[3] for b in balls), max(b[1] + b[3] for b in balls); b_ = Vector
        if d not in _ico: b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=d, radius=1); b.verts.index_update(); _ico[d] = ([v.co.copy() for v in b.verts], [[v.index for v in f.verts] for f in b.faces]); b.free()
        for i, (x, y, z, r) in enumerate(balls):
            V, F = _ico[d]; M = rot(0, s.rnd.uniform(0, 6), s.rnd.uniform(-.4, .4)); P = [M @ (v * (1 + s.rnd.uniform(-wob, wob))) * r for v in V]; P = [b_((x + q.x, y + q.y * .92, z + q.z)) for q in P]; G, C = [], []
            for f in F:
                q = [P[k] for k in f]
                if any(j != i and all((v - b_(b[:3])).length < b[3] * .93 for v in q) for j, b in enumerate(balls)): continue
                t = (sum(v.y for v in q) / 3 - y0) / (y1 - y0); G.append(f); C.append(s.jit(mixc(lo, hi, max(0, min(1, t))), .045))
            s.raw(P, G, C, mask, sm)
        return s

    def torus(s, R, r, x=0, y=0, z=0, c=0xffffff, n=20, m=6, mask=PLAIN, rx=0, ry=0, rz=0, a0=0, a1=TAU):
        """바닥에 눕힌 고리"""
        full = abs(a1 - a0 - TAU) < 1e-6; cols = n if full else n + 1; V, F = [], []
        for i in range(cols):
            a = a0 + (a1 - a0) * i / n
            for j in range(m): t = TAU * j / m; V.append((math.sin(a) * (R + math.cos(t) * r), math.sin(t) * r, math.cos(a) * (R + math.cos(t) * r)))
        for i in range(n):
            i2 = (i + 1) % cols
            for j in range(m): F.append((i * m + j, i2 * m + j, i2 * m + (j + 1) % m, i * m + (j + 1) % m))
        return s.raw(V, F, c, mask, 80, s.T(x, y, z, rx, ry, rz))

    def tube(s, pts, r, c=0xffffff, n=5, mask=PLAIN, sm=70, caps=True, r1=None):
        """길을 따라가는 관. r1: 끝 굵기"""
        P = [Vector(p) for p in pts]; V, F = [], []; up = Vector((0, 1, 0)); a = None
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = up if abs(d.dot(up)) < .95 else Vector((1, 0, 0))
            t = a - d * a.dot(d) if a else None  # 앞 마디의 방향을 이어받아야 중간에 꼬이지 않는다
            a = t.normalized() if t and t.length > 1e-3 else d.cross(u).normalized(); q = a.cross(d); rr = r if r1 is None else r + (r1 - r) * i / (len(P) - 1)
            for j in range(n): t = TAU * j / n; V.append(p + a * math.cos(t) * rr + q * math.sin(t) * rr)
        for i in range(len(P) - 1):
            for j in range(n): F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
        if caps: F += [tuple(range(n)), tuple(range(len(V) - 1, len(V) - 1 - n, -1))]
        return s.raw(V, F, c, mask, sm)

    def rod(s, a, b, r, c=0xffffff, n=5, r1=None, mask=PLAIN, caps=True): return s.tube([a, b], r, c, n, mask, 70, caps, r1)

    def beam(s, a, b, w, d=None, c=0xffffff, bv=.12, jit=0):
        """두 점을 잇는 각목"""
        a, b = Vector(a), Vector(b); q = b - a; L = q.length; d = d or w
        z = q.normalized(); u = Vector((0, 1, 0)) if abs(z.y) < .95 else Vector((1, 0, 0)); X = u.cross(z).normalized(); Y = z.cross(X)
        M = Matrix((X, Y, z)).transposed().to_4x4(); M.translation = (a + b) / 2
        s.stack.append(s.stack[-1] @ M); s.box(w, d, L, 0, 0, 0, c, bv, jit=jit, bottom=True, mid=True); s.stack.pop(); return s

    def prism(s, poly, d, x=0, y=0, z=0, c=0xffffff, b=.2, mask=PLAIN, rx=0, ry=0, rz=0, sm=50, back=True):
        """(x, y) 다각형(반시계)을 z 방향으로 두께 d 만큼"""
        n = len(poly); V, F = [], []; cx = sum(p[0] for p in poly) / n; cy = sum(p[1] for p in poly) / n
        ins = []
        for i in range(n):
            p, q, r = Vector(poly[i - 1]), Vector(poly[i]), Vector(poly[(i + 1) % n]); e1, e2 = (q - p).normalized(), (r - q).normalized()
            n1, n2 = Vector((-e1.y, e1.x)), Vector((-e2.y, e2.x)); m = (n1 + n2); m = m.normalized() * (b / max(.35, m.normalized().dot(n1))) if m.length > 1e-4 else n1 * b; ins.append(q + m)
        h = d / 2
        for P, zz in ((poly, h - b), (ins, h), (poly, -h + b), (ins, -h)): V += [(p[0], p[1], zz) for p in P]
        F.append(tuple(range(n, 2 * n)))
        for i in range(n):
            j = (i + 1) % n; F += [(i, j, n + j, n + i), (2 * n + i, 2 * n + j, j, i)]
            if back: F.append((3 * n + i, 3 * n + j, 2 * n + j, 2 * n + i))
        if back: F.append(tuple(range(4 * n - 1, 3 * n - 1, -1)))
        return s.raw(V, F, c, mask, sm, s.T(x, y, z, rx, ry, rz))

    # ── 집짓기 조각 ──
    def brick(s, w, h, t, x, y, z, c, jit=.12, ry=0):
        """벽에 붙은 돌: 앞면과 비스듬한 네 옆면만 (z 가 벽면)"""
        b = min(.28, w * .2, h * .25); a, d = w / 2, w / 2 - b; V = [(-a, 0, 0), (a, 0, 0), (a, h, 0), (-a, h, 0), (-d, b, t), (d, b, t), (d, h - b, t), (-d, h - b, t)]
        return s.raw(V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], s.jit(c, jit), PLAIN, 60, s.T(x, y, z, 0, ry, 0))

    def slope(s, w, L, rows, cols, c, mask=TINT, th=.55, jit=.09, over=.28, wob=.06, round_=False):
        """기왓장·너와가 층층이 덮인 지붕면. 지금 좌표계에서 x 폭 w, 처마(z=L)에서 용마루(z=0)로. 위가 +y"""
        R = s.rnd; rl = L / rows; tw = w / cols
        for i in range(rows):
            z1 = L - i * rl + .12; z0 = z1 - rl * (1 + over); off = (i % 2) * .5
            xs = [-w / 2]
            k = 1 - off if off else 1
            while k < cols - .01: xs.append(-w / 2 + k * tw); k += 1
            xs.append(w / 2)
            for a, b in zip(xs, xs[1:]):
                g = min(.12, (b - a) * .06); lift = th * (1 + R.uniform(-.25, .25)); dz = R.uniform(-wob, wob) * rl; cc = s.jit(c, jit); e = z1 + dz
                a, b = a + g, b - g
                if round_ and b - a > .8:
                    m = (b - a) * .28; V = [(a, .05, z0), (b, .05, z0), (b, lift, e - m), (b - m, lift, e), (a + m, lift, e), (a, lift, e - m), (b, lift - th, e - m), (b - m, lift - th, e), (a + m, lift - th, e), (a, lift - th, e - m)]
                    F = [(0, 5, 4, 3, 2, 1), (3, 4, 8, 7), (2, 3, 7, 6), (4, 5, 9, 8)]
                else:
                    V = [(a, .05, z0), (b, .05, z0), (b, lift, e), (a, lift, e), (b, lift - th, e), (a, lift - th, e)]; F = [(0, 3, 2, 1), (3, 5, 4, 2)]
                s.raw(V, F, cc, mask, 0)
        return s

    def gable_roof(s, w, h, d, y, c, mask=TINT, rows=5, cols=8, wood=0x6b4428, along='z', ridge=True, eave=1.0, gab=None, bargec=None, round_=False, th=.55):
        """맞배지붕. w: 처마 사이 폭, d: 용마루 길이. along: 용마루 방향"""
        s.push(0, y, 0, ry=0 if along == 'z' else math.pi / 2); a = math.atan2(h, w / 2); L = math.hypot(h, w / 2)
        if gab is not None: s.prism([(-w / 2 + 1.2, 0), (w / 2 - 1.2, 0), (0, h - .9)], d - 2.6, 0, 0, 0, gab, .1)
        for q in (1, -1):
            s.push(0, h, 0, ry=q * math.pi / 2); s.push(0, 0, 0, rx=a)
            s.box(d - .3, .5, L - .1, 0, -.55, L / 2, wood, 0, bottom=True); s.slope(d, L + eave, rows, cols, c, mask, th, round_=round_); s.pop(); s.pop()
        bc = bargec if bargec is not None else wood
        for z in (d / 2 - .1, -d / 2 + .1):
            for q in (1, -1): s.beam((q * (w / 2 + .5), -.35, z), (0, h - .1, z), .55, 1.15, bc)
        if ridge:
            n = max(3, round(d / 2.6))
            for k in range(n): s.lathe([(1.0, -d / n * .54), (.86, d / n * .5)], 6, 0, h + .12, -d / 2 + d * (k + .5) / n, s.jit(c, .08), mask, 60, rx=math.pi / 2, a0=-math.pi * .5 - .3, a1=math.pi * .5 + .3)
        s.pop(); return s

    def cone_roof(s, r, h, y, c, mask=TINT, rows=5, n=12, x=0, z=0, th=.45, curve=.12):
        """둥근 탑의 고깔 지붕: 층마다 끝이 살짝 들린 너와"""
        for i in range(rows):
            t0, t1 = i / rows, min(1, (i + 1.25) / rows); f = lambda t: r * (1 - t) * (1 - curve * math.sin(t * math.pi)); r0, r1 = f(t0), f(t1) if t1 < 1 else 0
            m = max(6, n - i); V, F, C = [], [], []; o = i % 2 * .5
            for k in range(m):
                a0, a1 = (k + o) / m * TAU, (k + 1 + o) / m * TAU; g = .02; l = th * s.rnd.uniform(.8, 1.2); b = len(V); yo = s.rnd.uniform(-.1, .1); rr = r0 + .25
                V += [(math.sin(a0 + g) * rr, y + h * t0 + l * .4 + yo, math.cos(a0 + g) * rr), (math.sin(a1 - g) * rr, y + h * t0 + l * .4 + yo, math.cos(a1 - g) * rr), (math.sin(a1) * r1, y + h * t1, math.cos(a1) * r1), (math.sin(a0) * r1, y + h * t1, math.cos(a0) * r1),
                      (math.sin(a0 + g) * (rr - .1), y + h * t0 - l * .6 + yo, math.cos(a0 + g) * (rr - .1)), (math.sin(a1 - g) * (rr - .1), y + h * t0 - l * .6 + yo, math.cos(a1 - g) * (rr - .1))]
                F += [(b, b + 1, b + 2, b + 3) if r1 > .01 else (b, b + 1, b + 2), (b + 4, b + 5, b + 1, b)]; cc = s.jit(c, .09); C += [cc, cc]
            s.raw([(p[0] + x, p[1], p[2] + z) for p in V], F, C, mask, 24)
        s.lathe([(r * .98, y - .1), (0, y - .1)], n, x, 0, z, 0x4a3324); return s

    def stones(s, w, h, d, y=0, x=0, z=0, c=0xa8a296, size=2.6, jit=.12, core=None):
        """돌로 쌓은 낮은 기단"""
        s.box(w - .5, h, d - .5, x, y, z, core if core is not None else mixc(c, 0x3a3028, .12), 0, seg=6)
        n = max(1, round(h / (size * .72)))
        for j in range(n):
            hh = h / n
            for (L, sx, sz, r) in ((w, 0, d / 2, 0), (w, 0, -d / 2, 1), (d, w / 2, 0, 2), (d, -w / 2, 0, 3)):
                if r == 1: continue
                a = -L / 2 + (0 if j % 2 else -size * .4)
                while a < L / 2 - .3:
                    l = size * s.rnd.uniform(.75, 1.35); e = min(L / 2, a + l); a2 = max(a, -L / 2)
                    if L / 2 - e < .7: e = L / 2
                    if e - a2 > .3:
                        m = (a2 + e) / 2; o = s.rnd.uniform(.28, .5); l = e - a2 - .1
                        if r < 2: s.brick(l, hh - .08, o, x + m, y + j * hh + .04, z + sz - .25, c, jit)
                        else: s.brick(l, hh - .08, o, x + sx - math.copysign(.25, sx), y + j * hh + .04, z + m, c, jit, math.copysign(math.pi / 2, sx))
                    a = e
        return s

    def window(s, w, h, x, y, z, frame=0x6b4428, sh=None, box=None, cross=True, ry=0, sill=True, glass=0x9cc4d8):
        """창틀·창살·덧창·꽃상자. (x, y, z)는 유리 가운데, ry 로 벽 방향"""
        s.push(x, y, z, ry=ry); t = .5
        s.box(w, h, .2, 0, -h / 2, .02, glass, 0, mask=WIN)
        for q in (-1, 1): s.box(t, h + t, .55, q * w / 2, -h / 2 - t / 2, .1, frame, .08)
        s.box(w + t * 1.8, t, .65, 0, h / 2 - .05, .1, frame, .08)
        if sill: s.box(w + t * 2.2, t, 1.0, 0, -h / 2 - t + .05, .2, frame, .08)
        if cross: s.box(.26, h, .2, 0, -h / 2, .16, frame, 0); s.box(w, .26, .2, 0, -.13, .16, frame, 0)
        if sh is not None:
            for q in (-1, 1):
                sw = w * .5; s.push(q * (w / 2 + .3), 0, .1, ry=q * -.28); s.box(sw, h + .3, .3, q * sw / 2, -h / 2 - .15, .1, sh, .08)
                for e in (-.22, .22): s.box(sw * .84, .24, .16, q * sw / 2, e * h * 1.2, .3, mixc(sh, 0, .25), 0)
                s.pop()
        if box is not None:
            s.box(w + .8, .9, 1.1, 0, -h / 2 - 1.15, .7, 0x8a5a32, .1)
            for k in range(max(3, int(w * 1.1))):
                a = -w / 2 + (k + .5) * w / max(3, int(w * 1.1)); s.ico(.52, a, -h / 2 - .12, .75, 0x5a9c46, 1, .15, k=(1, .8, 1))
                s.ball(.3, a + s.rnd.uniform(-.2, .2), -h / 2 + .32, .95, box if k % 3 else 0xfff0d0, 5, 3)
        s.pop(); return s

    def door(s, w, h, x, y, z, c=0x7a4a28, frame=0x5a3820, ry=0, step=True, arch=False, knob=0xe0b040):
        s.push(x, y, z, ry=ry); n = max(3, round(w / 1.1))
        for k in range(n): s.box(w / n - .08, h, .35, -w / 2 + (k + .5) * w / n, 0, .05, c, .06, jit=.08)
        for q in (-1, 1): s.box(.7, h + .5, .8, q * (w / 2 + .3), 0, .12, frame, .12)
        s.box(w + 2.0, .8, 1.0, 0, h + .1, .15, frame, .14); s.box(w * .9, .35, .16, 0, h * .24, .3, frame, 0); s.box(w * .9, .35, .16, 0, h * .74, .3, frame, 0)
        s.ball(.3, w * .3, h * .5, .42, knob, 5, 4, METAL)
        if step: s.box(w + 1.6, .7, 1.9, 0, -.3 if y > .5 else 0, 1.1, 0xa8a296, .2)
        s.pop(); return s

    def barrel(s, r, h, x, y, z, c=0x9a6838, hoop=0x4a4a52, lid=None):
        s.lathe([(r * .82, 0), (r, h * .5), (r * .82, h), (r * .7, h), (r * .7, h - .25), (0, h - .25)], 9, x, y, z, [s.jit(c, .05), s.jit(c, .05), c, mixc(c, 0, .3), lid if lid is not None else mixc(c, 0, .15)])
        for q in (.24, .76): rr = r * (.82 + .18 * math.sin(q * math.pi)) + .07; s.lathe([(rr, h * q - .22), (rr, h * q + .22)], 9, x, y, z, hoop)
        return s

    def crate(s, a, x, y, z, c=0xc09058, ry=0, fill=None):
        s.push(x, y, z, ry=ry); s.box(a * .92, a * .72, a * .92, 0, 0, 0, mixc(c, 0, .2), 0)
        for q in (-1, 1):
            s.box(.35, a * .8, .35, q * a * .46, 0, a * .46, c, .05); s.box(.35, a * .8, .35, q * a * .46, 0, -a * .46, c, .05)
            for h in (.08, .5): s.box(a, a * .24, .25, 0, a * h, q * a * .47, c, .05, jit=.07); s.box(.25, a * .24, a, q * a * .47, a * h, 0, c, .05, jit=.07)
        if fill is not None:
            for k in range(6): s.ball(a * .19, (k % 3 - 1) * a * .28, a * .76, (k // 3 - .5) * a * .4, s.jit(fill, .08), 6, 4)
        s.pop(); return s

    def pot(s, r, x, y, z, c=0x6b4030, lid=True):  # 장독
        s.lathe([(r * .62, 0), (r, r * .75), (r * .98, r * 1.15), (r * .66, r * 1.7), (r * .74, r * 1.82)], 10, x, y, z, s.jit(c, .06), GLOSS, 80)
        s.lathe([(r * .86, r * 1.8), (r * .8, r * 1.98), (r * .2, r * 2.12), (r * .2, r * 2.3), (0, r * 2.34)], 10, x, y, z, mixc(c, 0, .18), GLOSS, 40) if lid else s.lathe([(r * .7, r * 1.6), (0, r * 1.6)], 10, x, y, z, 0x1c1210); return s

    def lantern(s, x, y, z, r=.8, c=0xffc060):
        s.box(r * 1.5, .3, r * 1.5, x, y - .2, z, 0x3a2c24, .06); s.box(r * 1.1, r * 1.7, r * 1.1, x, y, z, c, .1, mask=GLOW); s.lathe([(r * 1.1, 0), (.15, r * .8), (0, r * .9)], 4, x, y + r * 1.65, z, 0x3a2c24, ry=TAU / 8)
        for a in (-1, 1):
            for b in (-1, 1): s.box(.18, r * 1.7, .18, x + a * r * .6, y, z + b * r * .6, 0x3a2c24, 0)
        return s

    def bush(s, r, x, z, c=0x4f8f3e, fl=None, y=0):
        for k in range(3): a = k * 2.2 + x; s.ico(r * s.rnd.uniform(.6, .8), x + math.cos(a) * r * .5, y + r * .5, z + math.sin(a) * r * .4, s.jit(c, .1), 1, .14, k=(1, .85, 1))
        if fl is not None:
            for k in range(5): a = k * 1.3; s.ball(r * .16, x + math.cos(a) * r * .8, y + r * (.7 + .3 * (k % 2)), z + math.sin(a) * r * .7 + r * .2, fl, 5, 3)
        return s

    def thatch(s, rows, c, mask=PLAIN, n=26, rag=.5, x=0, z=0, sx=1, sz=1, jit=.13, dark=.62, door=0):
        """이엉: rows = [(아래 반지름, 아래 높이, 위 반지름, 위 높이), ...] 아래 줄부터. 끝이 들쭉날쭉하고 결마다 색이 다르다"""
        for row, (r0, y0, r1, y1) in enumerate(rows):  # door: 맨 아래 줄에서 앞쪽 이 각도만큼 비운다
            V, F, C = [], [], []
            for k in range(n):
                a0, a1 = k / n * TAU, (k + 1) / n * TAU; q = s.rnd.uniform(-rag, rag); w = s.rnd.uniform(-.12, .12); dy = (y1 - y0) or 1; ln = math.hypot(r0 - r1, dy); ux, uy = (r0 - r1) / ln, -dy / ln
                ra, ya = r0 + ux * q + w, y0 + uy * q; b = len(V); P = lambda a, r, y: (math.sin(a) * r * sx, y, math.cos(a) * r * sz)
                V += [P(a0, ra, ya), P(a1, ra, ya), P(a1, r1, y1), P(a0, r1, y1), P(a1, ra - .75, ya - .35), P(a0, ra - .75, ya - .35)]; cc = s.jit(c, jit)
                if row == 0 and abs(math.remainder((a0 + a1) / 2, TAU)) < door: continue
                F += [(b, b + 1, b + 2, b + 3) if r1 > .05 else (b, b + 1, b + 2), (b + 5, b + 4, b + 1, b)]; C += [cc, mixc(cc, 0x3a2410, 1 - dark)]
            s.raw([(p[0] + x, p[1], p[2] + z) for p in V], F, C, mask, 16)
        return s

    def blob(s, balls, c, voxel=.6, tris=300, noise=0, mask=PLAIN, sm=60, top=None, flat=None, y0=None, y1=None):
        """공 여러 개를 하나로 녹여 붙인 덩어리 (Blender Remesh + Decimate). top: 위쪽 색"""
        bm = bmesh.new()
        for x, y, z, r, *k in balls:
            k = k[0] if k else (1, 1, 1); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((r * k[0], r * k[1], r * k[2], 1)))
        return s.melt(bm, c, voxel, tris, noise, mask, sm, top, flat, y0, y1)

    def melt(s, bm, c, voxel=.6, tris=300, noise=0, mask=PLAIN, sm=60, top=None, flat=None, y0=None, y1=None):
        me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(ob)
        m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
        sm_ = ob.modifiers.new('s', 'SMOOTH'); sm_.iterations = 3; sm_.factor = .5
        if noise: tx = bpy.data.textures.new('n', 'CLOUDS'); tx.noise_scale = noise[1]; d = ob.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = noise[0]; d.mid_level = .5
        def ev(): dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); return e.to_mesh(), e
        q, e = ev(); q.calc_loop_triangles(); n = len(q.loop_triangles); e.to_mesh_clear(); k = ob.modifiers.new('k', 'DECIMATE'); k.ratio = min(1, tris / n)
        q, e = ev(); V = [v.co.copy() for v in q.vertices]; F = [tuple(p.vertices) for p in q.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        if flat is not None:
            for v in V: v.y = max(v.y, flat)
        lo = min(v.y for v in V) if y0 is None else y0; hi = max(v.y for v in V) if y1 is None else y1; C = []
        for f in F:
            t = (sum(V[i].y for i in f) / len(f) - lo) / (hi - lo); C.append(s.jit(mixc(c, top, max(0, min(1, t))) if top is not None else c, .035))
        return s.raw(V, F, C, mask, sm)

    # ── 마무리 ──
    def finish(s, rays=40):
        """법선 · AO · 꼭짓점 합치기 → 부분마다 {pos, nor, col, idx, cuts}"""
        AV, AF = [], []
        for p in s.parts:
            n = len(AV); AV += p.v; AF += [tuple(n + i for i in f[0]) for f in p.f if s.solid is None or f[2] >> 3 in s.solid]  # solid: 그늘을 만드는 조각
        tree = BVHTree.FromPolygons(AV, AF); rnd = random.Random(7); dirs = []
        for k in range(rays):  # 코사인 분포 반구
            u = (k + .5) / rays; a = k * 2.399963; r = math.sqrt(u); dirs.append((math.cos(a) * r, math.sin(a) * r, math.sqrt(1 - u)))
        out = []; memo = {}
        def ao(p, n):
            key = (round(p.x, 2), round(p.y, 2), round(p.z, 2), round(n.x, 1), round(n.y, 1), round(n.z, 1)); q = memo.get(key)
            if q is not None: return q
            t = Vector((0, 0, 1)) if abs(n.z) < .9 else Vector((1, 0, 0)); X = n.cross(t).normalized(); Y = n.cross(X); o = p + n * .06; occ = 0
            for a, b, c in dirs:
                d = X * a + Y * b + n * c; hit = tree.ray_cast(o, d, s.dist)[3]; D = hit if hit is not None else 1e9
                if s.ground and d.y < -.01: D = min(D, max(0, o.y) / -d.y)
                if D < s.dist: occ += (1 - D / s.dist) ** 1.3
            memo[key] = occ / rays; return occ / rays
        for p in s.parts:
            fn, ar, ce = [], [], []
            for f, *_ in p.f:
                n = Vector(); q = [p.v[i] for i in f]
                for i in range(len(q)): a, b = q[i], q[(i + 1) % len(q)]; n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
                l = n.length; ar.append(l / 2); fn.append(n / l if l > 1e-9 else Vector((0, 1, 0))); ce.append(sum(q, Vector()) / len(q))
            by = {}
            for i, (f, *_) in enumerate(p.f):
                for v in f: by.setdefault(v, []).append(i)
            cull = s.ground and s.cull; pos, nor, col, idx, m, cuts, key = [], [], [], [], [], [], {}
            for i, (f, c, mask, sm, k) in enumerate(p.f):
                if i in p.cuts: cuts.append(len(idx))
                if ar[i] < 1e-5 or (cull and p.name not in s.spin and all(fn[i].dot(d) < .02 for d in SEEN)): continue
                lim = math.cos(math.radians(sm)); ids = []
                for v in f:
                    n = Vector()
                    if sm:
                        for j in by[v]:
                            if fn[i].dot(fn[j]) >= lim: n += fn[j] * ar[j] ** (1.6 if sm <= 50 else 1)
                    n = n.normalized() if n.length > 1e-6 else fn[i]
                    if getattr(s, "up", 0): n = Vector((n.x * .25, 1, n.z * .25)).normalized()
                    w = p.v[v]; soft = n.dot(fn[i]) < .9995; q = w + n * .1 if soft else w.lerp(ce[i], .12); g = 1 if mask in (GLOW,) else 1 - min(1, ao(q, n if soft else fn[i]) * 1.25 * s.ao * k)
                    g = .30 + .70 * g; tint = (g ** .92, g, g ** .96)  # 그늘은 살짝 따뜻하게
                    cc = tuple(max(0, min(255, round(255 * c[t] * tint[t]))) for t in range(3)); loc = w - p.pivot
                    P = tuple(round(t * 256) for t in loc); N = tuple(max(-127, min(127, round(t * 127))) for t in n); kk = (P, tuple(t // 6 for t in N), tuple(t // 3 for t in cc), mask)
                    if kk not in key: key[kk] = len(pos); pos.append(P); nor.append(N); col.append((*cc, mask))
                    ids.append(key[kk])
                for t in range(1, len(ids) - 1):
                    if len({ids[0], ids[t], ids[t + 1]}) == 3: idx += [ids[0], ids[t], ids[t + 1]]
            if len(p.cuts) and p.cuts[-1] == len(p.f): cuts.append(len(idx))
            out.append(dict(name=p.name, pivot=[round(t, 3) for t in p.pivot], pos=pos, nor=nor, col=col, idx=idx, cuts=cuts))
        return s.name, out
