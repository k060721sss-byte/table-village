"""탁자위의 마을 — 모형 목록. 크기는 게임 좌표 그대로 (집 한 채 폭 20 안팎, 앞면은 +z)"""
import math
from kit import *

MODELS = {}
def model(fn): MODELS[fn.__name__] = fn; return fn

STONE, STONE2, WOOD, DARK, PLANK, CREAM, GOLD, RED, THATCH, CLAY = 0xb4ada2, 0x928b80, 0x8a5a32, 0x5e3c22, 0xc49a64, 0xf4e6cc, 0xe8b84a, 0xc4533a, 0xd6b05c, 0xb0764a
GRASS = 0x5a9c46
# 지붕(TINT)은 밝은 회색으로 구워 두고 게임에서 집마다 색을 입힌다
RT = 0xf0f0f0


# ───────── 집 일곱 가지 ─────────
@model
def house0():  # 나뭇잎 움막
    m = Model('house0', 3); a = math.atan2(13.4, 9.6); L = 16.2
    m.prism([(-9, 0), (9, 0), (0, 12.6)], 13.5, 0, 0, -.4, 0x4a3a22, .1)
    for z in (-7.6, 7.6):
        for q in (-1, 1): m.rod((q * 9.9, 0, z), (-q * 2.4, 16.6, z), .52, 0x6b4a2c, 6, .36)
    m.rod((0, 13.4, -9.6), (0, 13.6, 9.8), .5, 0x7a5534, 6); m.torus(.9, .24, 0, 13.4, 7.6, 0xc8a868, 8, 4, rx=math.pi / 2); m.torus(.9, .24, 0, 13.4, -7.6, 0xc8a868, 8, 4, rx=math.pi / 2)
    lc = [0x8a9c44, 0x6d8338, 0x55702e, 0xa3a850, 0x7a9040, 0xb59a48]
    for q in (1, -1):
        m.push(0, 13.6, 0, ry=q * math.pi / 2); m.push(0, 0, 0, rx=a)
        for i in range(6):
            for k in range(6):
                x = -6.8 + k * 2.7 + (i % 2) * 1.3 + m.rnd.uniform(-.4, .4); z = L - i * 2.75 + m.rnd.uniform(-.5, .3); w = m.rnd.uniform(1.5, 2.0); l = m.rnd.uniform(4.2, 5.2); u = .5 + m.rnd.uniform(0, .7); r = m.rnd.uniform(-.22, .22); c = m.jit(m.rnd.choice(lc), .1)
                m.push(x, .1, z, ry=r); m.raw([(0, u, 0), (w, u * .7 - .15, -l * .34), (w * .7, .2, -l * .8), (0, .5, -l), (-w * .7, .2, -l * .8), (-w, u * .7 - .15, -l * .34), (0, u + .28, -l * .4)], [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)], [c, c, c, mixc(c, 0, .12), mixc(c, 0, .12), mixc(c, 0, .12)], PLAIN, 0); m.pop()
        m.pop(); m.pop()
    m.prism([(-4, 0), (4, 0), (0, 7.6)], .5, 0, 0, 6.5, 0x2a2016, .05); m.prism([(-3, 0), (3, 0), (0, 5.8)], .4, 0, .1, 6.72, 0x6a5a44, .05, WIN)
    for q in (-1, 1): m.rod((q * 4.6, 0, 7.2), (0, 9.3, 7.1), .34, 0x7a5534, 5)
    for k in range(7): m.box(1.0, .3, 5.2, -3.3 + k * 1.1, 0, 10.2, 0xc4a862, .06, jit=.12)  # 거적
    for k in range(5): m.rod((8.2 + (k % 3) * .9, .5 + (k // 3) * .8, 5.6), (8.4 + (k % 3) * .9, .5 + (k // 3) * .8, 10), .45, m.jit(0x8a6238, .12), 6)
    m.pot(1.2, -8.2, 0, 9.2, 0x9a5f3c, False); return m


@model
def house1():  # 움집
    m = Model('house1', 5)
    m.lathe([(11.6, 0), (11.4, 3.6)], 16, c=0x8a6a44, jit=.12)
    for k in range(22):
        a = k / 22 * TAU
        if abs(a) > .42 and abs(a - TAU) > .42: m.rod((math.sin(a) * 11.7, 0, math.cos(a) * 11.7), (math.sin(a) * 11.6, 4.2, math.cos(a) * 11.6), .42, m.jit(0x7a5534, .1), 5)
    m.thatch([(14.2, 3.0, 9.8, 8.2), (11.9, 6.9, 7.4, 11.9), (9.2, 10.8, 4.8, 15.6), (6.3, 14.6, .9, 20.4)], 0xd2a85a, n=22, rag=.7, door=.3)
    for r, y in ((10.7, 8.0), (8.1, 11.9), (5.1, 15.9)): m.torus(r, .22, 0, y, 0, 0x8a6636, 18, 4)
    for k in range(5): a = k * TAU / 5; m.rod((math.sin(a) * 1.5, 18, math.cos(a) * 1.5), (-math.sin(a) * 1.9, 24.4, -math.cos(a) * 1.9), .38, 0x7a5534, 5, .26)
    m.torus(.85, .3, 0, 20.7, 0, 0xc8a868, 10, 4)
    for q in (-1, 1): m.box(1.1, 8.6, 1.2, q * 3.7, 0, 12.6, 0x6b4428, .15); m.box(.8, 7.6, 3, q * 3.7, 0, 11, 0x7d5c38, .1)
    m.beam((-4.8, 8.9, 12.7), (4.8, 8.9, 12.7), 1.1, 1.0, 0x6b4428); m.box(6.4, 8.2, .4, 0, 0, 10.9, 0x2a1c12, 0); m.box(5.4, 7.4, .3, 0, 0, 11.3, 0x6a5a44, 0, mask=WIN); m.prism([(-3, 0), (0, 0), (-1.2, 7.6), (-3, 7.6)], .3, 0, .1, 12, 0xb98d4c, .05)
    for q in (-1, 1):
        m.push(0, 12.4, 11.6, ry=q * math.pi / 2); m.push(0, 0, 0, rx=.62)
        for i in range(3): m.box(1.75, .55, 6.4, -1.9 + i * 1.8, -.1, 3.1, 0xd2a85a, .12, jit=.1, bottom=True)
        m.pop(); m.pop()
    m.pot(1.5, 10.2, 0, 11, 0x9a5f3c); m.pot(1.1, 12.6, 0, 9, 0x7a4a34, False); m.stones(6.4, .6, 2.6, z=14.6, size=2)
    return m


def hump(m, w, h, d, y, c, rope=True):
    """둥글고 두툼한 초가지붕. 이엉 결을 따라 색이 달라진다"""
    nx, nz = 22, 10; V, F, C = [], [], []; R = m.rnd
    def P(u, v):  # u 용마루 방향, v 앞뒤 (-1..1)
        k = max(0, 1 - abs(v) ** 2.3) ** .62; e = max(0, 1 - abs(u) ** 4.5) ** .42; return Vector((u * w / 2 * (1 - .05 * k), y + h * k * e, v * d / 2 * (.80 + .20 * e)))
    for i in range(nx + 1):
        for j in range(nz + 1): V.append(P(-1 + 2 * i / nx, math.sin((-1 + 2 * j / nz) * math.pi / 2)))
    for i in range(nx):
        cc = [m.jit(c, .13) for _ in range(4)]
        for j in range(nz): a = i * (nz + 1) + j; F.append((a, a + 1, a + nz + 2, a + nz + 1)); C.append(m.jit(cc[min(j, nz - 1 - j) // 2 % 4], .05))
    m.raw(V, F, C, PLAIN, 62)
    ring = [i * (nz + 1) + nz for i in range(nx + 1)] + [nx * (nz + 1) + j for j in range(nz - 1, -1, -1)] + [i * (nz + 1) for i in range(nx - 1, -1, -1)] + list(range(1, nz)); n = len(ring); W, G, D = [], [], []
    for t in ring: v = V[t]; W += [v, Vector((v.x * .985, y - 1.5 + R.uniform(-.35, .25), v.z * .975)), Vector((v.x * .8, y - .7, v.z * .74))]
    for i in range(n):
        a, b = i * 3, (i + 1) % n * 3; k = m.jit(mixc(c, 0x5a3a18, .3), .16); G += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1)]; D += [k, mixc(k, 0, .4)]
    m.raw(W, G, D, PLAIN, 24)
    if rope:
        for u in (-.72, -.36, 0, .36, .72): m.tube([P(u, -1 + 2 * k / 12) + Vector((0, .16, 0)) for k in range(13)], .17, 0x9a7038, 3, caps=False)
        for v in (-.8, .8): m.tube([P(-.96 + 1.92 * k / 12, v) + Vector((0, .16, 0)) for k in range(13)], .17, 0x9a7038, 3, caps=False)
        for k in range(15): a = P(-.84 + 1.68 * k / 14, 0); m.push(a.x, a.y + .1, 0, rx=.5 if k % 2 else -.5); m.box(1.5, .8, 3.4, 0, -.2, 0, 0xc09a4e, .25, jit=.1); m.pop()
    return P


@model
def house2():  # 초가집
    m = Model('house2', 9); m.stones(24.5, 1.8, 17.5); m.box(20, 9.6, 12.4, 0, 1.6, 0, 0xd0a878, .1, seg=3.3)
    for x in (-10, -3.4, 3.4, 10):
        for z in (6.3, -6.3): m.box(1.2, 9.8, 1.2, x, 1.6, z, 0x6b4428, .16)
    m.beam((-10.4, 10.7, 6.4), (10.4, 10.7, 6.4), 1.1, 1.1, 0x6b4428); m.beam((-10, 6.2, 6.35), (-3.4, 6.2, 6.35), .5, .6, 0x7a5030)
    m.box(12.6, .6, 3.2, 3.6, 2.6, 8.1, 0xa87444, .1); [m.box(.6, 1.6, .6, x, 1.2, 9.3, 0x6b4428, 0) for x in (-2, 3.6, 9.4)]; [m.box(.1, .04, 3, -2.2 + k * 1.6, 3.2, 8.1, 0x7a5030, 0) for k in range(8)]
    for x in (-1.75, 1.75): m.box(3.0, 6.6, .3, x, 3.2, 6.35, 0xf4ead2, 0, mask=WIN); [m.box(.2, 6.6, .25, x + q, 3.2, 6.5, 0x6b4428, 0) for q in (-1.4, -.5, .5, 1.4)]; [m.box(3, .2, .25, x, 3.2 + q, 6.52, 0x6b4428, 0) for q in (.1, 1.6, 3.1, 4.6, 6.2)]
    m.window(3.6, 3, 6.7, 7.2, 6.4, 0x6b4428, sill=False); m.window(3.2, 2.8, 10.1, 7, 0, 0x6b4428, ry=math.pi / 2, sill=False)
    P = hump(m, 31, 9.4, 23, 11.2, THATCH)
    for u, v in ((.5, .42), (.62, .3), (-.42, .5)): p = P(u, v); m.ball(1.35, p.x, p.y + .75, p.z, 0xe9e2b4, 8, 6, GLOSS); m.rod((p.x, p.y + 1.9, p.z), (p.x + .3, p.y + 2.7, p.z), .16, 0x6a7a34, 4)
    m.tube([P(.78, .8), P(.62, .52) + Vector((0, .3, 0)), P(.5, .25) + Vector((0, .3, 0)), P(.3, .4) + Vector((0, .3, 0))], .2, 0x6a8a3a, 4)
    for u, v in ((.68, .62), (.42, .28), (.56, .44)): p = P(u, v); m.ico(1.0, p.x, p.y + .3, p.z, GRASS, 1, .2, k=(1.2, .35, 1))
    m.pot(2, 13.4, 0, 5.4); m.pot(1.5, 14.6, 0, 8.6, 0x7a4636); m.pot(1.2, 12.2, 0, 9.4, 0x5c382c); m.barrel(1.4, 2.6, -11.6, 0, 9); return m


def chimney(m, x, z, y0, y1, w=3, c=0xa89c8c):
    n = int((y1 - y0) / 1.25)
    m.box(w - .3, y1 - y0, w - .3, x, y0, z, mixc(c, 0x3a3028, .35), 0)
    for j in range(n):
        y = y0 + (y1 - y0) * j / n; o = j % 2 * .5
        for f in (0, 1, 3):
            m.push(x, y, z, ry=f * math.pi / 2); k = w / 2
            for a, b in ((-k, -k * .1 + o - .2), (-k * .1 + o - .2, k)): m.brick(b - a - .08, (y1 - y0) / n - .08, .32, (a + b) / 2, .04, k - .15, c)
            m.pop()
    m.box(w + .9, .8, w + .9, x, y1, z, mixc(c, 0x3a3028, .15), .2); m.box(w * .6, .6, w * .6, x, y1 + .5, z, 0x2a221e, 0, mask=NOSNOW)


@model
def house3():  # 굴뚝집
    m = Model('house3', 11); m.stones(21, 2, 16); m.box(19.6, 11, 14.6, 0, 1.6, 0, 0xf0dcb4, .1, seg=3.3); W = 0x7a4e2c
    for x in (-9.8, 9.8):
        for z in (-7.3, 7.3): m.box(1.3, 11, 1.3, x, 1.6, z, W, .16)
    for z in (7.4,): m.beam((-9.8, 12.2, z), (9.8, 12.2, z), .9, 1.2, W); m.beam((-9.6, 2.4, z), (-3.4, 2.4, z), .5, .8, W); m.beam((3.4, 2.4, z), (9.6, 2.4, z), .5, .8, W); [m.box(.9, 10, .6, q * 3.7, 2, z, W, .1) for q in (-1, 1)]
    for x in (9.85, -9.85): m.beam((x, 12.2, -7.2), (x, 12.2, 7.2), .9, 1.2, W); m.beam((x, 2.4, -7.2), (x, 2.4, 7.2), .5, .8, W); [m.beam((x, 2.6, q * 6.8), (x, 11.8, q * 3.2), .5, .8, W) for q in (-1, 1)]
    m.gable_roof(26, 11, 19.4, 12.2, RT, rows=6, cols=9, gab=0xead2a4, wood=W, bargec=W)
    m.beam((0, 12.4, 8.3), (0, 21.4, 8.3), .8, .7, W); [m.beam((q * 7.6, 13, 8.3), (q * 1, 18.2, 8.3), .7, .6, W) for q in (-1, 1)]; m.lathe([(1.7, 0), (1.7, .5), (1.2, .5), (1.2, .25), (0, .25)], 10, 0, 16.4, 8.3, [W, W, W, 0x9cc4d8], rx=math.pi / 2)
    m.door(4.6, 7.4, 0, 1.8, 7.5, 0x9a4a34); m.push(0, 11.2, 7.6, rx=.42); m.box(7.4, .4, 3.6, 0, 0, 1.6, W, .1, bottom=True); m.slope(7.4, 3.5, 2, 4, 0xc8a070, PLAIN); m.pop()
    m.window(3.2, 3.4, -6.6, 7.4, 7.5, W, 0x4f7f8a, 0xe4576a); m.window(3.2, 3.4, 6.6, 7.4, 7.5, W, 0x4f7f8a, 0xf0b040); m.window(3.4, 3.4, 9.95, 7.4, 0, W, 0x4f7f8a, ry=math.pi / 2)
    chimney(m, 6, -3.4, 15, 25.4)
    for k in range(9): y = [0, 0, 0, 0, 1, 1, 1, 2, 2][k]; m.cyl(.62, .62, 4.4, -12.6, .65 + y * 1.1, -4 + (k - [0, 4, 7][y]) * 1.3 + y * .65, m.jit(0x9a6a3a, .12), 7, rz=math.pi / 2, sm=40)
    m.bush(1.9, 8.4, 9.6, 0x5a9444, 0xf4a0b8); m.bush(1.6, -9, 9.8, 0x4f8a3e, 0xfff0c0); m.barrel(1.3, 2.7, 4.4, 0, 10.2); return m


def giwa(m, w, d, h, y, hip=.32, c=RT, lift=2.2, ribs=15, wood=0x8a4a34):
    """팔작 기와지붕: 용마루는 x 방향, 네 귀가 들린 처마"""
    hw, hd = w / 2, d / 2; rx = hw * (1 - hip)  # 용마루 반길이
    prof = lambda v: max(0, 1 - v) ** 1.45  # v 0 용마루 → 1 처마 (오목한 곡선)
    up = lambda x, z: lift * (min(1, abs(x) / hw) ** 4) * (min(1, abs(z) / hd) ** 3)
    def S(x, v, q): z = q * hd * v; return Vector((x, y + h * prof(v) + up(x, z), z))
    n = 6
    lim = lambda v: rx + (hw - rx) * max(0, (v - .45) / .55)
    for q in (1, -1):  # 앞뒤 면
        V, F = [], []
        for i in range(ribs * 1 + 1):
            for j in range(n + 1): v = j / n; u = -1 + 2 * i / ribs; V.append(S(u * lim(v), v, q))
        for i in range(ribs):
            for j in range(n): a = i * (n + 1) + j; f = (a, a + 1, a + n + 2, a + n + 1); F.append(f if q > 0 else f[::-1])
        m.raw(V, F, [m.jit(mixc(c, 0, .22), .06) for _ in F], TINT, 60)
        for i in range(ribs + 1):
            u = -1 + 2 * i / ribs; x = u * hw * .985; v0 = 0 if abs(x) <= rx else .45 + .55 * (abs(x) - rx) / (hw - rx) if hw > rx else 0
            if v0 > .93: continue
            P = [S(x, v0 + (1.02 - v0) * k / 4, q) + Vector((0, .28, 0)) for k in range(5)]; m.tube(P, .52, m.jit(c, .07), 4, TINT, caps=False); e = P[-1]; m.ball(.56, e.x, e.y - .02, e.z, mixc(c, 0xffffff, .3), 6, 4, TINT)
    for q in (1, -1):  # 옆 처마
        V, F = [], []; k2 = 6
        for i in range(k2 + 1):
            for j in range(4):
                v = .45 + .55 * j / 3; z = (-1 + 2 * i / k2) * hd * v; x = q * lim(v); V.append(Vector((x, y + h * prof(v) + up(x, z), z)))
        for i in range(k2):
            for j in range(3): a = i * 4 + j; f = (a, a + 1, a + 5, a + 4); F.append(f[::-1] if q > 0 else f)
        m.raw(V, F, [m.jit(mixc(c, 0, .22), .06) for _ in F], TINT, 60)
        for i in range(1, 8):
            t = -1 + 2 * i / 8; P = []
            for j in range(4): v = max(.45, abs(t) * .98) + (1.02 - max(.45, abs(t) * .98)) * j / 3; z = t * hd; x = q * lim(min(1, v)); P.append(Vector((x + (q * .2 if j == 3 else 0), y + h * prof(min(1, v)) + up(x, z) + .28, z)))
            if abs(t) < .95: m.tube(P, .48, m.jit(c, .07), 4, TINT, caps=False)
        T = [Vector((q * (rx - .2), y + h * prof(v / 10) - .2, z)) for v, z in ((4.5, -hd * .45), (0, 0), (4.5, hd * .45))]; b = [Vector((t.x, t.y, t.z)) for t in T]; m.raw(b, [(0, 2, 1) if q < 0 else (0, 1, 2)], 0xe8dcc0, PLAIN, 0)  # 합각
        for s in (1, -1):
            m.tube([Vector((q * rx, y + h * prof(v) + .55, s * hd * v)) for v in (0, .15, .3, .46)], .62, m.jit(c, .05), 6, TINT); m.tube([S(q * lim(v), v, s) + Vector((0, .6, 0)) for v in (.45, .6, .75, .9, 1.03)], .66, m.jit(c, .05), 6, TINT); e = S(q * hw, 1.03, s); m.ball(.85, e.x, e.y + .7, e.z, mixc(c, 0xffffff, .25), 6, 4, TINT)
    m.box(rx * 2 + .8, 1.5, 1.5, 0, y + h - .3, 0, mixc(c, 0, .1), .3, mask=TINT, seg=4); m.box(rx * 2 + 1.2, .5, 1.9, 0, y + h + 1.1, 0, c, .18, mask=TINT); [m.box(1.1, 2.3, 1.7, q * (rx + .4), y + h - .2, 0, c, .3, mask=TINT) for q in (-1, 1)]
    # 처마 밑: 서까래
    U = []
    for q in (1, -1):
        for i in range(ribs + 1):
            x = (-1 + 2 * i / ribs) * hw * .94; e = S(x, 1, q); q > 0 and m.rod((x * .93, y + .1, q * hd * .62), (x, e.y - .55, q * hd * .97), .34, wood, 4)
    V = [S(-hw + 2 * hw * i / 8, 1, q) - Vector((0, .3, 0)) for q in (1, -1) for i in range(9)] + [Vector(((-hw + 2 * hw * i / 8) * .85, y + .3, 0)) for i in range(9)]
    F = [(i, 18 + i, 19 + i, i + 1) for i in range(8)] + [(9 + i, 10 + i, 19 + i, 18 + i) for i in range(8)]; m.raw(V, F, 0x6a3c28, PLAIN, 60)


@model
def house4():  # 기와집
    m = Model('house4', 13); m.stones(26, 3, 18.4, size=3.2); m.box(20.6, 10.4, 13, 0, 2.8, 0, 0xf6efdc, .1, seg=3.3); W = 0x7d4630
    for x in (-10.4, -3.6, 3.6, 10.4):
        for z in (6.9, -6.9): m.cyl(.8, .85, 10.6, x, 3.3, z, W, 8); m.cyl(1.1, 1.3, .8, x, 2.8, z, STONE, 8)
    for z in (6.9, -6.9): m.beam((-11, 13.4, z), (11, 13.4, z), 1.1, 1.2, W)
    for x in (-10.4, 10.4): m.beam((x, 13.4, -7), (x, 13.4, 7), 1.1, 1.2, W); m.beam((x, 7, -6.6), (x, 7, 6.6), .5, .7, W)
    m.box(22, .6, 3.4, 0, 3.4, 8.1, 0xb07c48, .1); [m.box(.1, .05, 3.2, -10.4 + k * 1.6, 4, 8.1, 0x7a5030, 0) for k in range(14)]
    for x0 in (-7, 0, 7):
        for x in (x0 - 1.5, x0 + 1.5): m.box(2.7, 7.4, .3, x, 4.4, 6.6, 0xf8f0da, 0, mask=WIN); [m.box(.18, 7.4, .22, x + q, 4.4, 6.75, W, 0) for q in (-1.3, -.45, .45, 1.3)]; [m.box(2.8, .18, .22, x, 4.4 + q, 6.77, W, 0) for q in (0, 1.8, 2.5, 4.8, 5.5, 7.2)]
    giwa(m, 31, 23, 7.8, 14.2); m.box(5, 1.4, 2.4, 0, 0, 10.6, STONE, .3); m.box(4, .9, 1.6, 0, 0, 12.2, STONE2, .3)
    m.pot(1.7, 12.8, 0, 11); m.pot(1.3, 15, 0, 9); m.bush(1.8, -12.8, 10.6, 0x4f8a3e, 0xe4577a); m.lantern(-3.6, 9.6, 8.1, .7); m.lantern(3.6, 9.6, 8.1, .7); return m


def storey2(m, manor=False):
    W = 0x5f3d26; pl = 0xf8eed8 if manor else 0xf4e6ca
    m.stones(24, 2.4, 18, size=3); m.box(21, 10.6, 14.4, 0, 2, 0, 0xc0b4a2, .1, seg=3.3)
    for k in range(34):  # 아래층 돌벽의 돌 무늬
        f = m.rnd.choice((0, 0, 1)); a = m.rnd.uniform(-9.6, 9.6) if f == 0 else m.rnd.uniform(-6.4, 6.4); y = 2.4 + m.rnd.randrange(7) * 1.4
        if f == 0 and (abs(a) < 3.9 or abs(abs(a) - 6.6) < 2.9 and 5 < y < 11): continue
        m.push(0 if f == 0 else 10.5, y, 7.2 if f == 0 else 0, ry=f * math.pi / 2); m.brick(m.rnd.uniform(1.4, 2.4), 1.15, .22, a, 0, 0, 0xb8ac9a); m.pop()
    m.box(23.4, 1.3, 16.6, 0, 12.4, 0, W, .2); [m.box(.9, .9, 1.4, -10.6 + k * 3.03, 11.6, 8, W, .12) for k in range(8)]
    m.box(22.4, 9.6, 15.6, 0, 13.6, 0, pl, .1, seg=3.3)
    for x in (-11, -3.6, 3.6, 11): m.box(1.05, 9.8, .7, x, 13.6, 7.8, W, .1)
    for x in (-11.2, 11.2):
        for z in (-7.6, 0, 7.6): m.box(.7, 9.8, 1.05, x, 13.6, z, W, .1)
        for q in (-1, 1): m.beam((x, 14, q * 7), (x, 22.4, q * 1), .5, .8, W)
    for y in (17.2, 23): m.beam((-11.2, y, 7.85), (11.2, y, 7.85), .6 if y < 20 else 1, .8, W); [m.beam((x, y, -7.6), (x, y, 7.6), .6, .8, W) for x in (-11.25, 11.25)]
    for a, b in ((-10.6, -4), (10.6, 4)): m.beam((a, 14, 7.9), (b, 17, 7.9), .5, .7, W)
    m.gable_roof(28, 11.6, 20, 23.2, RT, rows=6, cols=9, gab=pl, wood=W, bargec=0xe8b84a if manor else W, round_=manor)
    m.beam((0, 23.4, 8.7), (0, 32.6, 8.7), .8, .7, W); [m.beam((q * 8, 24, 8.7), (q * 1, 29.6, 8.7), .7, .6, W) for q in (-1, 1)]; m.window(2.6, 2.6, 0, 27, 8.75, W, sill=False)
    chimney(m, 7, -4.4, 27, 38, 3.4, 0xb0705a if manor else 0xa89c8c)
    m.door(4.8, 7.8, 0, 2.2, 7.3, 0x3f6f64 if manor else 0x8a4a30); sh = 0x3f6f8a if manor else 0x5a7a4a
    for x in (-7, 7): m.window(3, 3.6, x, 8, 7.35, W, sh, 0xe4576a)
    m.box(12.6, .6, 3.6, 0, 13.2, 9.8, 0xa87444, .12, bottom=True); [m.beam((q * 5.6, 10.6, 7.6), (q * 5.6, 13.3, 11), .6, .7, W) for q in (-1, 1)]  # 발코니
    for k in range(9): m.box(.35, 2.5, .35, -6 + k * 1.5, 13.8, 11.3, W, .05)
    m.box(12.8, .5, .7, 0, 16.2, 11.3, W, .1); [m.box(.6, .5, 3.4, q * 6.1, 16.2, 9.8, W, .1) for q in (-1, 1)]
    m.window(3.6, 4.4, 0, 18.6, 7.9, W, sill=False); [m.window(2.8, 3.4, x, 19.8, 7.95, W, sh, 0xf0b040) for x in (-7.3, 7.3)]; [m.window(2.8, 3.2, 11.3, 19.2, z, W, ry=math.pi / 2) for z in (-3.8, 3.8)]
    m.lantern(3.9, 8.6, 8.6, .6); return W


@model
def house5():  # 이층집
    m = Model('house5', 17); storey2(m); m.bush(2, -10.4, 10.8, 0x5a9444, 0xf4a0b8); m.bush(1.7, 9.6, 11, 0x4f8a3e, 0xfff0c0); m.barrel(1.5, 3, 5.6, 0, 11.2); return m


@model
def house6():  # 저택
    m = Model('house6', 19); storey2(m, True); X, Z = -13.4, 3.4
    m.lathe([(5.9, 0), (5.6, 2.2), (4.9, 2.4), (4.7, 13), (5.2, 13.4), (5.2, 14.2), (4.7, 14.6), (4.6, 27.4), (5.3, 28.2), (5.3, 28.8)], 14, X, 0, Z, [0xa8a094, 0xa8a094, 0xf4ead4, 0x5f3d26, 0x5f3d26, 0x5f3d26, 0xf8eed8, 0xe8b84a, 0xe8b84a], jit=.03)
    m.cone_roof(6.6, 12.6, 28.6, RT, rows=6, n=14, x=X, z=Z); m.lathe([(.5, 0), (1.05, .9), (.3, 1.9), (.18, 3.4), (0, 3.6)], 8, X, 40.6, Z, GOLD, METAL)
    for y in (8, 20): m.push(X, 0, Z, ry=0); m.window(2.2, 3.8, 0, y, 4.75, 0x5f3d26); m.pop(); m.push(X, 0, Z, ry=-.95); m.window(2.0, 3.4, 0, y, 4.7, 0x5f3d26); m.pop()
    m.beam((0, 35.6, -9.9), (0, 35.6, 9.9), 1.0, .9, GOLD); [m.lathe([(.4, 0), (.9, .8), (.2, 1.8), (0, 2.8)], 7, 0, 35.8, z, GOLD, METAL) for z in (-9.8, 9.8)]
    for q in (-1, 1): m.cyl(.7, .8, 10.8, q * 5.6, 0, 11.4, 0xf8f2e4, 8); m.cyl(1.05, 1.15, .8, q * 5.6, 0, 11.4, STONE, 8); m.cyl(1.1, .8, .8, q * 5.6, 10.6, 11.4, 0xf8f2e4, 8)
    m.beam((-6.6, 11.8, 11.4), (6.6, 11.8, 11.4), 1, 1, 0xf8f2e4)
    for x in (9.4, 12.2): m.lathe([(1.0, 0), (1.3, 1.4), (1.1, 1.5), (0, 1.5)], 8, x, 0, 11, 0xb0603c); m.ico(1.5, x, 2.9, 11, 0x4f8a3e, 1, .08); m.ico(1.0, x, 4.8, 11, 0x5a9a46, 1, .08)
    return m


# ───────── 마을 건물 ─────────
@model
def altar():  # 돌탑
    m = Model('altar', 21)
    for k in range(13): a = k / 13 * TAU; m.ico(2.0, math.sin(a) * 8.6, .7, math.cos(a) * 8.2, m.jit(STONE2, .1), 1, .14, k=(1.1, .75, .9))
    m.cyl(7.6, 8.4, 1.8, 0, 0, 0, 0x8f897c, 14, .3); [m.ico(1.0, m.rnd.uniform(-6, 6), 1.8, m.rnd.uniform(-6, 6), 0x7a9a50, 1, .2, k=(1.3, .3, 1.2)) for _ in range(5)]
    for x, z in ((-3, 8.4), (0, 9.4), (2.9, 8.2)): m.ico(1.3, x, 1.9, z, 0xb05c40, 1, .1, k=(1.4, .85, .9), sm=60)
    m.lathe([(2.6, 0), (3, .5), (2.4, .4), (0, .4)], 10, 0, 1.2, 9, 0xd8c8a8); y = 1.8
    for k in range(9):
        s, h = 6.2 * .86 ** k, 3.6 * .93 ** k
        if k >= 3: m.cut()
        m.ico(1, math.sin(k * 2.3) * .7, y + h * .45, math.cos(k * 1.7) * .5, m.jit(STONE if k % 2 else 0x9c968c, .08), 2, .05, k=(s, h * .62, s * .9), sm=28)
        if k in (1, 3): m.ico(1.2, s * .4, y + h * .95, s * .5, 0x7a9a50, 1, .2, k=(1.3, .3, 1))
        y += h * .92
    m.cut(); return m


@model
def totem():  # 장승
    m = Model('totem', 23)
    def face(x, z, s, hat, body, smile):
        m.push(x, 0, z, k=s); B = 0xa87444
        m.lathe([(3.1, 0), (2.8, 2), (2.6, 9.4), (3.0, 10.4), (2.9, 18.6), (2.4, 19.6)], 10, c=[mixc(B, 0, .15), B, B, body, body], jit=.05)
        m.lathe([(3.0, 19.2), (4.4, 19.5), (3.3, 20.5), (2.9, 23.2), (1.6, 24.4), (0, 24.5)], 10, c=hat, jit=.04) if smile else m.lathe([(2.6, 19.2), (3.8, 19.4), (3.5, 21), (1.2, 22), (1.4, 24), (0, 25)], 10, c=hat, jit=.04)
        for q in (-1, 1): m.ball(1.25, q * 1.35, 16.6, 2.25, 0xfffdf4, 8, 6, GLOSS); m.ball(.55, q * 1.25, 16.5, 3.4, 0x1a1210, 6, 4); m.beam((q * .4, 18.2, 2.9), (q * 2.5, 18.9 if smile else 17.8, 2.2), .5, .6, 0x2a1a10); m.ball(.8, q * 2.95, 15.4, .4, body, 6, 4)
        m.prism([(-.75, 0), (.75, 0), (.35, 2.8), (-.35, 2.8)], 1.6, 0, 13.2, 3.1, 0xc07848, .2)
        m.box(4.2, 1.7, .7, 0, 10.9, 2.65, 0x4a1c14, .2); [m.box(.75, .75, .4, -1.45 + k * .97, 11.65, 3.0, 0xfffaf0, .1) for k in range(4)]; [m.cone(.3, 1.1, q * 1.5, 11.0, 3.0, 0xfffaf0, 5) for q in (-1, 1)]
        for k in range(4): m.box(1.7 if k % 2 else 1.1, .28, .2, 0, 2.6 + k * 1.6, 2.72, 0x2a1a10, 0); 
        m.box(.28, 6, .2, 0, 2.4, 2.7, 0x2a1a10, 0); m.stones(8, 1, 7, size=2.2) if s > .8 else 0; m.pop()
    face(-4.7, 0, 1, 0x3a3a44, 0xc4533a, True); face(4.7, 0, .92, 0x2f5f8a, 0x4f7f9a, False)
    m.tube([(-7.4, 12, 1), (-2, 9.2, 3.2), (2, 9.2, 3.2), (7.4, 11.4, 1)], .3, 0xd8b868, 5); [m.box(.9, 1.7, .1, x, 7.4, 3.3, 0xffffff, 0) for x in (-2, 0, 2)]; m.cut()
    face(-9.6, 3.6, .6, 0x2fa67a, 0xe0a060, True); m.cut(); face(9.6, 3.6, .6, 0xe4b23d, 0x9a6ac0, False); m.cut(); return m


@model
def shrine():  # 영주님 깃발
    m = Model('shrine', 25); m.lathe([(8.8, 0), (8.6, 1.4), (8.2, 1.7), (7, 1.8)], 10, c=STONE2, jit=.08); m.lathe([(6.6, 1.8), (6.4, 3.4), (6, 3.7), (4.4, 3.8)], 10, c=STONE, jit=.08); m.lathe([(4.2, 3.8), (3.8, 5.4), (3.2, 5.8), (1.4, 5.9), (1.2, 7)], 10, c=0xc4bcae, jit=.05)
    m.cyl(.75, 1.05, 45, 0, 5.5, 0, 0x8a5630, 9, seg=6); [m.lathe([(1.35, 0), (1.35, .8)], 9, 0, y, 0, GOLD, METAL) for y in (7, 20, 34.4, 49)]
    m.lathe([(.9, 0), (1.5, .8), (.9, 1.6), (1.9, 3.0), (1.5, 4.4), (.5, 5), (0, 6.6)], 10, 0, 50, 0, GOLD, METAL); m.beam((0, 49.2, 0), (3.6, 49.2, 0), .5, .5, GOLD)
    for k in range(8): a = k / 8 * TAU + .2; m.ball(.45, math.sin(a) * 7.4, 2.1, math.cos(a) * 7.4, (0xe4576a, 0xffd24a, 0xffffff)[k % 3], 5, 4); m.ico(.8, math.sin(a) * 7.6, 1.9, math.cos(a) * 7.6, GRASS, 1, .2, k=(1, .5, 1))
    for q in (-1, 1): m.lantern(q * 5.4, 3.8, 3.6, .7)
    return m


def ring_wall(m, r, h, n=13, c=STONE):
    m.lathe([(r - .2, 0), (r - .2, h)], 14, c=mixc(c, 0x3a3028, .4)); m.lathe([(r - 1.6, h), (r - 1.6, .4)], 14, c=mixc(c, 0x2a2420, .5))
    for j in range(3):
        for k in range(n): a = (k + j % 2 * .5) / n * TAU; m.push(0, j * h / 3, 0, ry=a); m.box(r * TAU / n - .16, h / 3 - .1, 1.8, 0, .03, r - .75, c, .22, jit=.13); m.pop()
    for k in range(n - 2): a = k / (n - 2) * TAU; m.push(0, h - .1, 0, ry=a); m.box(r * TAU / (n - 2) + .2, .9, 2.3, 0, 0, r - .7, mixc(c, 0xffffff, .2), .22, jit=.08); m.pop()
    m.lathe([(r - 1.5, h * .62), (0, h * .62)], 14, c=0x3a86b4, mask=GLOSS)


@model
def well_lo():
    m = Model('well_lo', 27); ring_wall(m, 6.2, 4.6); m.beam((-7.4, 0, -2.4), (-7.4, 11.4, -2.4), 1, 1, WOOD); m.beam((-12, 6.6, -2.4), (1.6, 15.2, -2.4), .75, .75, 0x9a6a3c); m.ico(1.7, -12, 6.2, -2.4, STONE2, 1, .1); m.rod((1, 14.8, -2.4), (1, 8.4, -1.6), .14, 0xd8b878, 4); m.barrel(1.4, 2.4, 1, 6, -1.6); return m


@model
def well():
    m = Model('well', 27); ring_wall(m, 6.2, 5)
    for q in (-1, 1): m.box(1.2, 13.6, 1.3, q * 5.7, 0, 0, WOOD, .18); m.beam((q * 5.7, 8.8, 0), (q * 3.4, 12.6, 0), .6, .7, WOOD)
    m.cyl(.6, .6, 13.4, -6.7, 10.2, 0, DARK, 7, rz=-math.pi / 2); m.lathe([(1.1, -2), (1.1, 2)], 8, 0, 10.2, 0, 0xd8b878, rz=math.pi / 2); m.beam((6.9, 10.2, 0), (6.9, 8, 0), .4, .4, DARK); m.beam((6.9, 8, 0), (8.4, 8, 0), .4, .4, DARK)
    m.rod((.8, 9.6, 1), (.8, 7.6, 1), .16, 0xd8b878, 4); m.barrel(1.3, 2.3, .8, 5.4, 1)
    m.gable_roof(15, 5.6, 10.4, 13, 0xc4533a, PLAIN, rows=3, cols=6, along='z', gab=None, wood=WOOD); m.bush(1.4, -7.4, 4.6, GRASS, 0xffffff); m.bush(1.2, 7, 5.6, GRASS, 0xf4a0b8); m.barrel(1.2, 2.2, 8.8, 0, 2.4); return m


@model
def rack():  # 건조대
    m = Model('rack', 29)
    def row(z, r):
        for x in (-10, 10): [m.rod((x, 0, z + q * 2.9), (x, 12.8, z - q * .5), .48, WOOD, 6, .36) for q in (-1, 1)]; m.torus(.6, .2, x, 11.6, z, 0xd8b868, 7, 4, rx=math.pi / 2)
        m.rod((-11.8, 11.8, z), (11.8, 11.8, z), .4, 0x7a4e2c, 6)
        for k in range(8):
            x = -8.6 + k * 2.45
            if (k + r) % 2 == 0:  # 생선
                c = (0x8fb0c0, 0xc89a78, 0x7a9cb0)[(k // 2 + r) % 3]; m.push(x, 11.5, z, rz=m.rnd.uniform(-.06, .06)); m.rod((0, 0, 0), (0, -1, 0), .1, 0xd8b868, 3); m.lathe([(0, -6.6), (.75, -5.8), (1.05, -4.2), (.8, -2.4), (.25, -1.3), (.25, -1.1)], 7, c=[0xf0e8dc, c, c, c, c], mask=GLOSS, sx=.6, sm=80); m.prism([(0, 0), (1.1, 1.1), (0, .7), (-1.1, 1.1)], .24, 0, -1.6, 0, c, .02, ry=math.pi / 2); m.ball(.17, .5, -5.7, .3, 0x181818, 4, 3); m.pop()
            else:  # 양말
                c = (0xe4573d, 0x3d7be4, 0xf4ead4, 0xe4b23d)[(k // 2 + r) % 4]; m.push(x, 11.2, z, rz=m.rnd.uniform(-.08, .08)); m.box(1.55, 3.9, .7, 0, -4.1, 0, c, .22, bottom=True); m.box(2.7, 1.4, .72, .55, -5.2, 0, c, .3, bottom=True); m.box(1.6, .8, .76, 0, -1.1, 0, 0xffffff, .1); m.box(.4, 1.1, .5, 0, -.3, 0, 0xd8b078, .05); m.pop()
    row(-5, 0); row(0, 1); m.barrel(1.7, 2.6, -13, 0, 3, lid=0x9fb8c4); m.cut(); row(5, 2); m.crate(3, 13, 0, 4, ry=.3, fill=0x9fb8c4); m.cut(); return m


def fence(m, pts, c=0xb88a58, gap=5.2):
    for a, b in zip(pts, pts[1:]):
        L = math.dist(a, b); n = max(1, round(L / gap)); P = [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n + 1)]
        for p in P[:-1]: m.box(1.05, 5.4, 1.05, p[0], 0, p[1], c, .2, ry=m.rnd.uniform(-.1, .1), jit=.08)
        for p, q in zip(P, P[1:]):
            for y in (2, 4.1): m.beam((p[0], y + m.rnd.uniform(-.2, .2), p[1]), (q[0], y + m.rnd.uniform(-.2, .2), q[1]), .4, .75, c, .08, jit=.1)


def hay(m, x, z, y=1.75, ry=0):
    m.push(x, y, z, ry=ry); m.lathe([(0, -1.6), (1.6, -1.6), (1.75, 0), (1.6, 1.6), (0, 1.6)], 11, c=[0xe8cc80, 0xdcb85c, 0xdcb85c, 0xe8cc80], rz=math.pi / 2, jit=.07, sm=40); m.torus(1.77, .13, -.7, 0, 0, 0xa87c3c, 11, 3, rz=math.pi / 2); m.torus(1.77, .13, .7, 0, 0, 0xa87c3c, 11, 3, rz=math.pi / 2); m.pop()


def ranch_yard(m):
    E = [(math.sin(a) * 16.4, math.cos(a) * 12) for a in [.32 + (TAU - .64) * k / 12 for k in range(13)]]; fence(m, E); m.box(1.1, 5.4, 1.1, E[-1][0], 0, E[-1][1], 0xb88a58, .2)
    for q in (-1, 1): m.box(1.3, 8.6, 1.3, q * 5.2, 0, 11.6, WOOD, .2)
    m.beam((-6.4, 8.8, 11.6), (6.4, 8.8, 11.6), 1, 1.1, WOOD); m.box(5.6, 2.2, .5, 0, 5.8, 11.8, PLANK, .12); m.ico(.85, -.4, 7, 12.2, 0xffffff, 1, .1); m.ball(.45, .7, 7.0, 12.4, 0x2a2420, 5, 4)
    hay(m, 8.2, -4); hay(m, 9.8, -.6, ry=.4); hay(m, 9, -2.6, 4.6, .2); m.box(6.4, 1.6, 2.2, 6.4, .6, 5, WOOD, .15); m.box(5.8, .3, 1.6, 6.4, 1.9, 5, 0x5ab0d4, 0, mask=GLOSS)


@model
def ranch_lo():
    m = Model('ranch_lo', 31); ranch_yard(m)
    for x, z, h in ((-10.6, -8, 9), (2.4, -8, 9), (-10.6, .4, 6.4), (2.4, .4, 6.4)): m.rod((x, 0, z), (x, h, z), .62, DARK, 6)
    m.push(-4.1, 9.7, -8.8, rx=.29); m.box(15, .8, 11, 0, -.6, 5.2, 0x8a6636, .1, bottom=True); m.slope(15.4, 11, 4, 9, THATCH, PLAIN, .8, jit=.12, wob=.2); m.pop(); return m


@model
def ranch():
    m = Model('ranch', 31); ranch_yard(m); m.push(-4.6, 0, -4); R0 = 0xb8483a; m.stones(13.4, 1, 9.6, size=2.4); m.box(12.4, 8.4, 8.6, 0, .8, 0, R0, .1, seg=3.2)
    for k in range(9): m.box(.16, 8.2, .2, -5.6 + k * 1.4, .9, 4.35, 0x8a3228, 0)
    for q in (-1, 1): m.box(.8, 8.4, .6, q * 6, .8, 4.3, CREAM, .1); m.box(.6, 8.4, .8, q * 6.2, .8, 4, CREAM, .1)
    m.gable_roof(15.6, 6, 10.8, 9, 0x6a5248, PLAIN, rows=4, cols=6, gab=R0, wood=CREAM); m.box(4.6, 5.8, .4, 0, .9, 4.5, 0x9a3c30, .05); m.beam((-2, 1.2, 4.8), (2, 6.4, 4.8), .5, .4, CREAM); m.beam((2, 1.2, 4.8), (-2, 6.4, 4.8), .5, .4, CREAM); [m.box(.5, 6.2, .5, q * 2.4, .8, 4.7, CREAM, .06) for q in (-1, 1)]; m.box(5.4, .5, .5, 0, 6.8, 4.7, CREAM, .06); m.box(1.9, 1.9, .3, 0, 10.2, 5, 0x3a2820, 0); m.pop(); return m


@model
def granary_lo():
    m = Model('granary_lo', 33)
    for x in (-5, 5):
        for z in (-4, 4): m.rod((x, 0, z), (x, 6.2, z), .9, DARK, 7, .8); m.cyl(1.6, 1.6, .5, x, 4.9, z, STONE, 9)
    m.cyl(8.6, 8.4, 1.1, 0, 5.9, 0, WOOD, 14, .15, bottom=True); m.lathe([(6.5, 7), (6.9, 10), (6.8, 14)], 18, c=0xc4a070, jit=.13)
    for y in (8.4, 10.4, 12.4): m.torus(6.95, .24, 0, y, 0, 0x8a6636, 18, 4)
    m.thatch([(10.8, 12.4, 6.6, 17), (8.4, 15.8, 3.6, 20.6), (5.2, 19.6, .7, 23.6)], THATCH, n=20, rag=.6); m.lathe([(1, 22.8), (.6, 24.6), (0, 25.4)], 7, c=0x9a7038); m.box(3.6, 4.4, .8, 0, 7.2, 6.6, 0x4a3020, .1); m.box(4.6, .6, 1, 0, 11.5, 6.8, DARK, .1)
    for q in (-1.2, 1.2): m.beam((q, 0, 11.4), (q, 7.4, 7.4), .45, .5, PLANK)
    for k in range(5): t = (k + .6) / 5.4; m.beam((-1.4, 7.4 * t, 11.4 - 4 * t), (1.4, 7.4 * t, 11.4 - 4 * t), .35, .35, PLANK)
    m.pot(1.5, 7.4, 0, 6); return m


@model
def granary():
    m = Model('granary', 33)
    for x in (-7.4, 0, 7.4):
        for z in (-5, 5): m.cyl(1, 1.25, 4.6, x, 0, z, DARK, 7); m.cyl(1.7, 1.7, .5, x, 4.4, z, STONE, 9)
    m.box(19, 1.2, 14, 0, 4.9, 0, DARK, .2, bottom=True); m.box(16.6, 10.2, 11.4, 0, 6, 0, 0x9a7448, 0)
    for j in range(7): m.beam((-8.6, 6.7 + j * 1.45, 5.9), (8.6, 6.7 + j * 1.45, 5.9), .5, 1.32, 0xcaa06a, .15, jit=.09); [m.beam((x, 6.7 + j * 1.45, -5.9), (x, 6.7 + j * 1.45, 5.9), .5, 1.32, 0xcaa06a, .15, jit=.09) for x in (-8.5, 8.5)]
    for x in (-8.6, 8.6): m.box(1.2, 10.4, 1.2, x, 6, 5.9, DARK, .15)
    m.gable_roof(23, 9, 17, 15.8, 0xd8ae58, PLAIN, rows=6, cols=9, gab=0xb48a58, th=.7, wood=DARK); m.door(4.8, 6.6, 0, 6, 6.1, 0x8a5a34, step=False); m.lantern(4, 11.4, 6.8, .6)
    for k in range(6): m.box(4.4, .9, 1.5, 0, k * .95, 12.4 - k * 1.05, PLANK, .15, jit=.07)
    for x, z, y in ((-11.6, -3, 0), (-12, .8, 0), (-11.4, 4.4, 0), (-11.8, -1, 2.7)): m.lathe([(1.2, 0), (1.85, .8), (1.7, 2.4), (.6, 3), (.9, 3.6), (0, 3.4)], 8, x, y, z, m.jit(0xdcc490, .06), sm=80)
    m.crate(3.4, 11.2, 0, 4.6, ry=.2, fill=0xd8433a); m.barrel(1.6, 3.2, 11.4, 0, .4); return m


def kilns(m, n):
    m.stones(13 if n < 3 else 24, .7, 15, x=3 if n < 3 else -2, z=-1.4, size=2.6)
    for k in range(n):
        r = 7.8 - k * 1.35; x = 5 - k * 7; m.lathe([(r, 0), (r * 1.02, r * .3), (r * .86, r * .66), (r * .5, r * .95), (0, r * 1.05)], 14, x, .5, -2, CLAY, sm=80, jit=.05)
        for q in range(9): a = q * .7 + k; m.push(x, .5, -2, ry=a); m.push(0, r * .3, r * 1.0, rx=-.35); m.box(r * .34, r * .16, .4, 0, 0, 0, m.jit(0xc48a5c, .1), .1); m.pop(); m.pop()
    m.push(-5 if n < 3 else -11.4, 0, -4); m.lathe([(2.6, 0), (2.2, 8), (1.8, 14), (2.2, 14.3), (2.2, 15), (1.4, 15), (1.4, 13.6), (0, 13.6)], 10, c=[CLAY, CLAY, STONE2, STONE2, STONE2, 0x2a1c18, 0x1a1210], jit=.06); m.pop()
    m.push(5, .5, 5.2); m.box(6.6, 5.6, 2.2, 0, 0, -.2, 0x9a6a48, .3, seg=2); m.lathe([(2, 0), (2, .3)], 10, 0, 2.6, .95, 0x2a1410, rx=math.pi / 2); m.box(3.4, 3.2, .3, 0, .3, .95, 0xff8a34, .1, mask=GLOW); m.ball(1.7, 0, 3.3, .8, 0xff8a34, 8, 5, GLOW, k=(1, 1, .3)); [m.box(1.4, .8, .6, math.cos(a) * 2.5, 3.3 + math.sin(a) * 2.4, 1.0, STONE2, .15, rz=a + math.pi / 2, jit=.1, mid=True) for a in [math.pi * (k + .5) / 6 for k in range(6)]]; [m.rod((q * .8, .5, 1.2), (q * .3, .7, 2.8), .35, 0x6a4428, 5) for q in (-1, 0, 1)]; m.pop()
    cs = [0x8a4a2e, 0xc98a5a, 0x5e8a82, 0xe8dcc0]
    for k in range(6): r = 1 + k % 3 * .25; m.lathe([(r * .6, 0), (r, r * .9), (r * .55, r * 1.8), (r * .75, r * 2.2), (r * .5, r * 2.1), (0, r * 1.8)], 9, -9.4 + k * 2.6, 0, 8 + k % 2 * 1.7, m.jit(cs[k % 4], .06), GLOSS, 80)
    for k in range(7): y = [0, 0, 0, 0, 1, 1, 1][k]; m.rod((12.2, .6 + y, -5 + (k - y * 3.5) * 1.25), (15.4, .6 + y, -5 + (k - y * 3.5) * 1.25), .58, m.jit(0x9a6a3a, .12), 6)
    return m


@model
def kiln_lo(): return kilns(Model('kiln_lo', 35), 2)
@model
def kiln(): return kilns(Model('kiln', 35), 3)


def loaf(m, x, y, z, s=1, ry=0):
    m.push(x, y, z, ry=ry, k=s); m.ball(1.2, 0, .5, 0, 0xd99a4e, 8, 5, k=(1.7, .8, 1)); [m.box(.3, .2, 1.3, q * .8, 1.3 - abs(q) * .12, 0, 0xf6dca4, .05, ry=.4) for q in (-1, 0, 1)]; m.pop()


@model
def bakery_lo():
    m = Model('bakery_lo', 37); m.stones(24, .8, 15, size=3)
    for x in (-10, 10):
        for z, h in ((-7, 15.2), (5.6, 12.2)): m.box(1.2, h, 1.2, x, 0, z, DARK, .16)
    m.push(0, 16, -8.4, rx=.22); m.box(23.4, .7, 16, 0, -.8, 7.6, 0x8a6636, .1, bottom=True); m.slope(24, 16, 5, 12, THATCH, PLAIN, .9, jit=.12, wob=.2); m.pop()
    m.push(-3.6, .8, -2); m.lathe([(7.4, 0), (7.2, 1.6), (6.6, 1.8), (6.5, 4), (5.2, 6.8), (2.6, 8.4), (0, 8.8)], 14, c=[STONE2, STONE2, CLAY, CLAY, CLAY, CLAY], jit=.05, sm=60); m.box(4.6, 4, 1.6, 0, 1.8, 5.7, STONE, .3); m.box(3.2, 2.7, .3, 0, 2, 6.5, 0xff8a34, .05, mask=GLOW); m.lathe([(1.1, 7.8), (1, 12)], 8, 0, 0, -2, STONE2); m.pop()
    m.box(8, 3.4, 5, 6.2, .8, 4, 0xa87444, .2, seg=3); m.box(9, .7, 6, 6.2, 4.2, 4, PLANK, .2); [loaf(m, 3.4 + k * 1.9, 4.9, 3 + k % 2 * 2, .8, .3) for k in range(4)]; m.barrel(1.6, 3.2, 11.8, 0, 8); m.crate(3, -10.6, .8, 6.2, fill=0xe8c890); return m


@model
def bakery():
    m = Model('bakery', 37); W = 0x7a4e2c; m.stones(21, 1.8, 16, size=3); m.box(19, 11.6, 13.6, 0, 1.6, 0, CREAM, .1, seg=3.2)
    for x in (-9.4, 9.4):
        for z in (-6.7, 6.7): m.box(1.3, 11.8, 1.3, x, 1.6, z, W, .16)
        m.beam((x, 12.6, -6.7), (x, 12.6, 6.7), .9, 1.2, W); m.beam((x, 7, -6.7), (x, 7, 6.7), .5, .7, W)
    m.gable_roof(24, 9.4, 18, 13, 0xd8804a, PLAIN, rows=5, cols=9, gab=0xf0d8a8, wood=W, round_=True); chimney(m, 5.8, -3.4, 16, 28, 3.8, 0xb8684a)
    m.push(0, 11.8, 7, rx=.46)  # 줄무늬 차양
    for k in range(8): m.box(2.24, .4, 6, -7.9 + k * 2.26, 0, 3, RED if k % 2 else 0xfff4e0, .08, bottom=True); m.lathe([(1.1, 0), (1.1, .35)], 8, -7.9 + k * 2.26, .2, 6, RED if k % 2 else 0xfff4e0, rx=math.pi / 2)
    m.pop(); m.door(4.4, 7.4, -5.2, 1.7, 7, 0x6a8a5a); m.window(8, 4.6, 3.6, 7.2, 7, W, cross=True); m.box(10, 1, 3.4, 3.6, 3.4, 8.6, PLANK, .15); [m.box(.8, 3, .8, x, .6, 9.8, W, .1) for x in (-.6, 7.8)]; [loaf(m, .2 + k * 2.3, 4.3, 8.6 + (k % 2) * .5, .75, .2 * k) for k in range(4)]
    m.box(1, 6, 1, 0, 17.4, 10, W, .15); loaf(m, 0, 20.2, 10.8, 2.6, 0)
    m.barrel(1.5, 3, 11.6, 0, 6); m.bush(1.6, -10.6, 9.4, GRASS, 0xf4a0b8); return m


@model
def windmill():
    m = Model('windmill', 39); m.lathe([(8.8, 0), (8.6, 1.4), (7.6, 1.6)], 14, c=STONE2, jit=.1)
    m.lathe([(7.4, 1.4), (6.9, 5.4), (6.9, 5.5), (6.4, 10), (5.9, 15), (5.4, 20), (5.0, 25.4)], 12, c=[STONE, STONE, 0xf6ecd8, 0xf6ecd8, 0xf2e6ce, 0xf6ecd8], jit=.035, sm=24); m.lathe([(7.1, 5.2), (7.3, 5.6), (7.1, 6)], 12, c=WOOD); m.lathe([(5.2, 25), (6, 25.4), (6, 26.2), (5, 26.4)], 12, c=WOOD)
    m.cone_roof(6.6, 9.4, 26, 0xc4533a, PLAIN, rows=5, n=14); m.lathe([(.4, 0), (.8, .7), (.2, 1.6), (0, 2.8)], 7, 0, 35, 0, GOLD, METAL)
    m.door(3.8, 6.2, 0, 1.4, 7.0, 0x7a4a28); m.window(2.2, 2.8, 0, 14.6, 6.1, WOOD, box=0xe4576a); m.push(0, 0, 0, ry=1.3); m.window(2, 2.6, 0, 11, 6.4, WOOD); m.window(2, 2.6, 0, 20, 5.5, WOOD); m.pop(); m.cyl(.9, .9, 4, 0, 24, 3.6, DARK, 8, rx=math.pi / 2)
    m.lathe([(1.3, 0), (1.9, .8), (1.7, 2.5), (.6, 3), (.8, 3.6), (0, 3.4)], 8, 7.4, 0, 6.6, 0xe8dcc0, sm=80); m.lathe([(1.2, 0), (1.7, .8), (1.5, 2.3), (.6, 2.8), (.8, 3.3), (0, 3.2)], 8, 9.6, 0, 4.4, 0xdccca8, sm=80); m.bush(1.6, -8, 6.4, GRASS, 0xffe070)
    m.part('spin', (0, 24, 7.4)); m.spin = ('spin',); m.push(0, 24, 7.4); m.lathe([(1.7, -.8), (1.7, .6), (.9, 1.5), (0, 1.7)], 10, c=DARK, rx=math.pi / 2)
    for k in range(4):
        m.push(0, 0, 0, rz=k * math.pi / 2); m.box(.8, 18.4, .6, 0, 0, 0, DARK, .12); m.box(.35, 13.6, .35, 4.6, 4.2, .1, WOOD, 0)
        for j in range(8): m.box(5, .3, .35, 2.4, 4.4 + j * 1.88, .1, WOOD, 0)
        P = []; 
        for j in range(5):
            for i in range(4): P.append((.5 + i * 1.35, 4.5 + j * 3.3, .5 + math.sin(i / 3 * math.pi) * .55))
        F = [(j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4) for j in range(4) for i in range(3)]; m.raw(P + [(p[0], p[1], .3) for p in P], F + [tuple(20 + t for t in f[::-1]) for f in F], [0xfbf4e2 if (n // 3) % 2 else 0xe9705a for n in range(12)] + [0xe8dcc4] * 12, PLAIN, 60); m.pop()
    m.pop(); return m


@model
def market():
    m = Model('market', 41); aw = [0xd8433a, 0x3d7be4, 0xe4a82d, 0x2fa67a]; G = [(0xd8433a, 0x7cbf57), (0xf08a30, 0xf0d040), (0x9a6ac0, 0xe46aa5), (0xd99a4e, 0xf4e0b0)]
    for n, (sx, sz, r) in enumerate(((-9.4, -5.4, .04), (9.4, -5.4, -.05), (-9.4, 7.4, -.05), (9.4, 7.4, .06))):
        m.push(sx, 0, sz, ry=r); m.box(9.6, 3.6, 4.6, 0, 0, .4, 0x9a6a3c, .15); [m.box(1.1, 3.4, .3, -4.2 + k * 1.2, .1, 2.8, PLANK, .08, jit=.1) for k in range(8)]
        for x in (-4.8, 4.8): m.rod((x, 0, -2.6), (x, 11.8, -2.6), .42, DARK, 6); m.rod((x, 0, 3.4), (x, 9.2, 3.4), .38, DARK, 6)
        m.push(0, 12, -3.4, rx=.36)
        for k in range(6): c = aw[n] if k % 2 else 0xfff6e4; m.box(1.94, .35, 8, -4.85 + k * 1.94, 0, 3.9, c, .07, bottom=True); m.lathe([(.96, 0), (.96, .3)], 8, -4.85 + k * 1.94, .15, 7.9, c, rx=math.pi / 2 - .36)
        m.pop()
        for k in range(3):
            x = -3.1 + k * 3.1; m.push(x, 3.6, 1.2, rx=.25); m.box(2.8, .9, 3.2, 0, 0, 0, 0xb88a58, .1); c = G[n][k % 2]
            for q in range(9): m.ball(.52, (q % 3 - 1) * .82, 1.05, (q // 3 - 1) * .9, m.jit(c, .08), 6, 4, GLOSS)
            m.pop()
        m.pop()
    m.crate(3.6, -.6, 0, .4, fill=0xd8433a); m.crate(3, 2.6, 0, 2.4, ry=.4, fill=0xf0b030); m.barrel(1.5, 3.1, -3.2, 0, 3.2, lid=0x7cbf57); m.tube([(-3.8 + 7.6 * t, 12.4 - 6 * t * (1 - t), -8.7) for t in (0, .25, .5, .75, 1)], .12, DARK, 3)
    for k in range(4): t = (k + .5) / 4; m.prism([(-.8, 0), (0, -1.9), (.8, 0)], .14, -3.8 + 7.6 * t, 12.4 - 6 * t * (1 - t), -8.7, aw[k % 4], .02)
    return m


@model
def smithy():
    m = Model('smithy', 43); m.stones(22, 1.8, 16, size=3); m.box(12, 12.4, 12.6, 4.4, 1.6, -.4, STONE2, 0, seg=3)
    for j in range(8):
        for f, L in ((0, 12), (1, 12.6)):
            a = -L / 2 - (j % 2) * 1.2
            while a < L / 2 - .4:
                e = min(L / 2, a + m.rnd.uniform(2.2, 3.4)); q = max(a, -L / 2)
                if e - q > .5 and not (f == 0 and j < 4 and abs((q + e) / 2) < 3.4): m.push(4.4 if f == 0 else 10.4, 1.7 + j * 1.52, 5.9 if f == 0 else -.4, ry=f * math.pi / 2); m.brick(e - q - .12, 1.42, .5, (q + e) / 2, 0, 0, STONE); m.pop()
                a = e
    for z in (-6, 6.4): m.box(1.4, 12.6, 1.4, -9.2, 1.6, z, DARK, .18); m.beam((-9.2, 10.4, z), (-5.6, 14, z), .7, .8, DARK)
    m.beam((-10, 14.4, 6.4), (11, 14.4, 6.4), 1.1, 1.1, DARK); m.push(0, 20.4, 0)
    m.pop(); m.gable_roof(25, 6.6, 18, 14.4, 0x5a5662, PLAIN, rows=4, cols=8, gab=0x8a6a4a, wood=DARK); chimney(m, 6.4, -3.6, 17, 31, 4.6, 0x8f897f); m.box(3, .4, 3, 6.4, 31.6, -3.6, 0xff7a28, 0, mask=GLOW)
    m.box(5.2, 4.8, .5, 4.4, 2, 5.9, 0x2a1810, 0); m.box(4.2, 2.4, .4, 4.4, 2.1, 6.3, 0xff8a34, .1, mask=GLOW); [m.ico(.7, 4.4 + q * .8, 2.6, 6.8, 0xff6a20 if q % 2 else 0x3a2a28, 1, .2, mask=GLOW if q % 2 else PLAIN) for q in range(-2, 3)]; m.box(6.8, 1.3, 1.2, 4.4, 6.9, 6.2, 0x5a4a40, .2)
    m.cyl(1.8, 2.1, 2.8, -4.8, 1.7, 4.4, WOOD, 9, .15); m.push(-4.8, 4.4, 4.4); m.box(2, 1, 1.8, 0, 0, 0, 0x44444e, .15, mask=METAL); m.box(4.4, 1.3, 2.2, 0, .9, 0, 0x50505c, .25, mask=METAL); m.lathe([(.95, 0), (.5, 1.3), (0, 2.2)], 7, 2.1, 1.55, 0, 0x50505c, METAL, rz=-math.pi / 2); m.beam((-.4, 2.8, .6), (2.6, 2.9, 1.6), .35, .35, WOOD); m.box(1.2, 1, 1.9, -.6, 2.3, .5, 0x3a3a42, .12, mask=METAL); m.pop()
    m.barrel(1.6, 3.2, -8, 1.7, 1.4, lid=0x4aa0cc); [m.beam((-6.4 + k * 1.2, 1.7, -5.6), (-6.2 + k * 1.2, 10, -6.4), .4, .4, WOOD) for k in range(3)]; [m.box(1.4, 1.8, .4, -6.2 + k * 1.2, 9.4, -6.2, 0xb8bcc4, .1, mask=METAL) for k in range(3)]; m.torus(1, .3, -9.2, 9, 7.3, 0xb8bcc4, 9, 4, METAL, rx=math.pi / 2, a0=-2.4, a1=2.4); return m


@model
def bell():
    m = Model('bell', 45); m.stones(12.4, 2.6, 12.4, size=3); m.box(8.4, 24.4, 8.4, 0, 2.4, 0, 0xc4baa8, .15, seg=4, top=.9)
    for j in range(16):
        for q in (-1, 1): L = 1.9 if j % 2 else 1.3; k = 4.25 * (1 - .1 * j / 16); m.box(L, 1.35, .5, q * (k - L / 2 + .15), 2.6 + j * 1.5, k + .05, STONE2, .12, jit=.1); m.box(.5, 1.35, L, q * (k + .05), 2.6 + j * 1.5, k - L / 2 + .15, STONE2, .12, jit=.1)
    m.box(9.6, 1, 9.6, 0, 26.4, 0, STONE, .25, bottom=True)
    for x in (-3.6, 3.6):
        for z in (-3.6, 3.6): m.box(1.4, 8, 1.4, x, 27.2, z, WOOD, .18)
    for q in (-1, 1): m.beam((-4, 29.4, q * 3.7), (4, 29.4, q * 3.7), .5, .6, WOOD); m.beam((q * 3.7, 29.4, -4), (q * 3.7, 29.4, 4), .5, .6, WOOD)
    m.box(10, 1, 10, 0, 35, 0, WOOD, .2, bottom=True); m.beam((-4, 34.6, 0), (4, 34.6, 0), .9, .9, DARK)
    for f in range(4):
        m.push(0, 36, 0, ry=f * math.pi / 2)
        for j in range(4): a, b = 6 * (1 - j / 4) + .2, max(0, 6 * (1 - (j + 1.25) / 4)); n = 5 - j; [m.raw([(-a + 2 * a * k / n + .06, j * 2.2, a), (-a + 2 * a * (k + 1) / n - .06, j * 2.2, a), (-b + 2 * b * (k + 1) / n, j * 2.2 + 2.6, b), (-b + 2 * b * k / n, j * 2.2 + 2.6, b), (-a + 2 * a * k / n + .06, j * 2.2 - .45, a - .1), (-a + 2 * a * (k + 1) / n - .06, j * 2.2 - .45, a - .1)], [(0, 1, 2, 3) if b > .01 else (0, 1, 2), (4, 5, 1, 0)], m.jit(RED, .09), PLAIN, 0) for k in range(n)]
        m.pop()
    m.lathe([(.5, 0), (.9, .8), (.2, 1.6), (.15, 3.6), (0, 3.8)], 7, 0, 44.4, 0, GOLD, METAL); m.box(3, .3, .3, 0, 46.6, 0, GOLD, 0, mask=METAL); m.door(3.4, 5.8, 0, 2.6, 4.3, 0x5a3824); m.window(1.8, 3, 0, 16.4, 4.1, STONE2); m.lathe([(2.1, 0), (2.1, .4), (0, .4)], 14, 0, 22.8, 3.9, [DARK, 0xfffaf0], rx=math.pi / 2); m.box(.3, 1.5, .2, 0, 22.8, 4.4, DARK, 0); m.box(1.2, .3, .2, .5, 22.7, 4.4, DARK, 0)
    m.bush(1.4, -5.6, 6.6, GRASS); m.bush(1.3, 5.8, 6.4, GRASS, 0xffffff)
    m.part('bell', (0, 34, 0)); m.spin = ('bell',); m.lathe([(2.9, 28.6), (3.0, 29), (2.2, 30.6), (1.8, 32.4), (1, 33.3), (0, 33.5)], 12, c=GOLD, mask=METAL, sm=70); m.lathe([(2.7, 28.8), (0, 31)], 12, c=0x6a4a18); m.ball(.7, 0, 28.6, 0, 0x5a4a30, 7, 5); m.box(.6, 1, .6, 0, 33.2, 0, DARK, 0); return m


@model
def inn():
    m = Model('inn', 47); W = 0x7d4630; m.stones(28, 2, 20, size=3.2); m.box(22, 9.4, 13.4, 0, 1.8, -1, 0xf4ead6, .1, seg=3.3)
    for x in (-11, -3.7, 3.7, 11): m.cyl(.75, .8, 9.6, x, 1.8, 5.8, W, 8); m.cyl(.7, .75, 9.4, x, 1.8, 8.4, W, 8)
    m.beam((-11.6, 11, 8.4), (11.6, 11, 8.4), 1, 1.1, W); m.box(23.6, .6, 4, 0, 2.6, 7.4, 0xb07c48, .1)
    for x in (-7.4, 7.4): [(m.box(2.6, 6.4, .3, x + q, 3.4, 5.8, 0xf8f0da, 0, mask=WIN), [m.box(.18, 6.4, .2, x + q + t, 3.4, 5.96, W, 0) for t in (-1.2, 0, 1.2)], [m.box(2.7, .18, .2, x + q, 3.4 + t, 5.98, W, 0) for t in (0, 2, 4, 6.2)]) for q in (-1.4, 1.4)]
    m.door(5, 7, 0, 3, 5.8, 0x8a4a34, step=False)
    # 아래 처마: 네 방향으로 흐르는 기와
    for f, (w, dd) in enumerate(((30, 11.4), (22.5, 15), (30, 11.4), (22.5, 15))):
        m.push(0, 14.4, 0 if f % 2 else (-.0), ry=f * math.pi / 2); d0 = dd - 4.6; hw = w / 2; hi = hw - 4.6; V = [(-hw, -2.6, dd), (hw, -2.6, dd), (hi, 0, d0), (-hi, 0, d0), (-hw, -3.1, dd - .1), (hw, -3.1, dd - .1), (hi, -1, d0), (-hi, -1, d0)]; m.shade = .3; m.raw(V, [(0, 1, 2, 3), (4, 5, 1, 0), (7, 6, 5, 4)], [0x465468, 0x3a4454, 0x6a3c28], PLAIN, 0); m.shade = 1; n = round(w / 2)
        for k in range(n + 1): x = -hw + w * k / n; t = max(0, (abs(x) - hi) / 4.6); t < .95 and m.tube([(x, .25 - 2.6 * t, d0 + 4.6 * t), (x, -2.35, dd + .15)], .42, m.jit(0x5a687e, .07), 5)
        m.tube([(hi, .5, d0), (hw + .2, -2.1, dd + .2)], .6, 0x5a687e, 6); m.pop()
    m.box(17, 7.4, 10.8, 0, 13.6, -1, 0xf4ead6, .1, seg=3.3); [m.cyl(.6, .6, 7.6, x, 13.6, 4.5, W, 7) for x in (-8.5, -2.9, 2.9, 8.5)]; [m.window(3.6, 3.4, x, 17.6, 4.5, W, sill=False) for x in (-5.7, 0, 5.7)]; m.beam((-9, 15, 4.9), (9, 15, 4.9), .5, .5, W)
    m.push(0, 0, -1); giwa(m, 25, 18.5, 6.6, 20.8, c=0x5a687e, ribs=12); m.pop()
    s = len(m.cur.f)
    for x in (-9.4, 9.4): m.rod((x, 10.6, 9.2), (x, 9.8, 9.2), .1, DARK, 3); m.lathe([(.8, 0), (1.6, .6), (1.85, 1.3), (1.9, 1.9), (1.85, 2.5), (1.6, 3.2), (.8, 3.8)], 10, x, 6.1, 9.2, [0xb83a20, 0xe05a30, 0xff8a50, 0xff8a50, 0xe05a30, 0xb83a20], GLOW, 80); [m.tube([(x + math.sin(a) * r, 6.1 + h, 9.2 + math.cos(a) * r) for r, h in ((.85, 0), (1.72, .65), (1.97, 1.9), (1.72, 3.15), (.85, 3.8))], .1, 0x7a2418, 3) for a in [k / 7 * TAU for k in range(7)]]; m.rod((x, 5.8, 9.2), (x, 4.2, 9.2), .28, 0xd8433a, 5, .12); m.cyl(.9, .9, .4, x, 5.8, 9.2, DARK, 8); m.cyl(.9, .9, .4, x, 9.7, 9.2, DARK, 8)
    m.box(8.6, .8, 5, 10.6, 2.1, 13.4, PLANK, .15, bottom=True); [m.box(.7, 2.2, .7, 10.6 + a * 3.6, 0, 13.4 + b * 1.8, W, .1) for a in (-1, 1) for b in (-1, 1)]; [m.lathe([(.5, 0), (1, .8), (.85, .7), (0, .6)], 8, x, 2.9, z, c, GLOSS) for x, z, c in ((8.6, 12.6, STONE), (11, 14, 0xe8dcc0), (12.8, 12.8, 0x8a4a2e))]; m.pot(1.8, -13, 0, 10.4); m.pot(1.4, -11, 0, 12.4, 0x7a4636); return m


@model
def school():
    m = Model('school', 49); B = 0x4a6ea8; m.stones(29, 2, 19, size=3.4); m.box(24, 12, 13, 0, 1.8, -1, CREAM, .1, seg=3.3); W = 0x7a5232
    for x in (-11.8, 11.8): m.box(1.4, 12.2, 1.4, x, 1.8, 5.4, W, .16); m.box(1.4, 12.2, 1.4, x, 1.8, -7.3, W, .16)
    m.beam((-12, 13.6, 5.6), (12, 13.6, 5.6), .9, 1.1, W); m.box(24.4, 1.4, 13.4, 0, 1.8, -1, 0xa8785a, .1)
    m.push(0, 0, -1); m.gable_roof(18.6, 9.4, 28, 13.6, B, PLAIN, rows=5, cols=13, along='x', gab=CREAM, wood=W); m.pop()
    m.box(8, 15.4, 5, 0, 1.8, 6, 0xfaf0dc, .12, seg=3); [m.box(1, 15.6, 1, q * 3.9, 1.8, 8.4, W, .12) for q in (-1, 1)]; m.push(0, 0, 6.6); m.gable_roof(10.4, 5.4, 6.4, 16.8, B, PLAIN, rows=3, cols=3, gab=0xfaf0dc, wood=W); m.pop()
    m.lathe([(2.1, 0), (2.1, .5), (1.8, .5), (0, .5)], 16, 0, 14.4, 8.5, [W, W, 0xffffff], rx=math.pi / 2); m.box(.3, 1.4, .2, 0, 14.4, 9.1, DARK, 0); m.box(1, .3, .2, .4, 14.3, 9.1, DARK, 0)
    m.box(4.6, 6, 4.6, 0, 22, 0, 0xfaf0dc, .15); [m.box(.9, 5, .9, a * 2, 24.6, b * 2, W, .1) for a in (-1, 1) for b in (-1, 1)]; m.ball(1.3, 0, 27, 0, GOLD, 8, 6, METAL); m.cone_roof(4.6, 6, 29.6, B, PLAIN, rows=3, n=8); m.lathe([(.3, 0), (.6, .5), (0, 2)], 6, 0, 35.4, 0, GOLD, METAL)
    for x in (-9.2, -6, 6, 9.2): m.window(2.3, 5, x, 8.4, 5.6, W, box=(0xe4576a if x < 0 else 0xf0b040))
    m.door(4.8, 7.2, 0, 2.2, 8.6, 0x8a4a30); m.window(2.6, 5, 12.05, 8.4, -1, W, ry=math.pi / 2)
    m.box(6, 4, .5, 11, 1.6, 10.8, 0x2f5a48, .1, rx=-.15); [m.beam((11 + q * 2.8, 0, 11.6), (11 + q * 2.6, 6.2, 10.4), .4, .4, PLANK) for q in (-1, 1)]; [m.box(L, .25, .1, 10 + k * .4, 4.6 - k * .9, 11.0 - k * -.13, 0xffffff, 0, rx=-.15) for k, L in enumerate((3, 2, 3.4))]; m.bush(1.8, -12, 9, GRASS, 0xffffff); m.box(4.6, .5, 1.6, -7.6, 1.6, 10.6, PLANK, .1); [m.box(.5, 1.7, 1.4, -7.6 + q * 1.8, 0, 10.6, W, .08) for q in (-1, 1)]; return m


@model
def statue():  # 영주님 동상: 커다란 손
    m = Model('statue', 51); m.stones(15, 1.8, 15, size=3.2); m.box(11.6, 1.6, 11.6, 0, 1.8, 0, STONE, .4); m.box(9, 6.2, 9, 0, 3.4, 0, 0xc0b8aa, .3, top=.94, seg=3); m.box(10.4, 1.4, 10.4, 0, 9.4, 0, STONE, .4, bottom=True)
    m.box(5.6, 2.6, .5, 0, 5, 4.4, GOLD, .12, mask=METAL); [m.box(L, .25, .12, 0, 6.6 - k * .7, 4.72, 0x7a5a20, 0) for k, L in enumerate((3.6, 4.2, 2.6))]
    bm = bmesh.new()
    def cap(a, b, r0, r1):
        a, b = Vector(a), Vector(b)
        for k in range(9): t = k / 8; bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r0 + (r1 - r0) * t, matrix=Matrix.Translation(a.lerp(b, t)))
    cap((0, 10, 0), (0, 14.4, 0), 3.1, 2.9)
    for x, h, r in ((-3.3, 25.2, 1.2), (-1.1, 27.4, 1.28), (1.2, 26.8, 1.25), (3.3, 24, 1.1)): cap((x * .85, 15.6, 0), (x, 20.6, .1), 1.85, 1.45); cap((x, 20.6, .1), (x * 1.12, h, .9), r + .12, r * .84)
    cap((-2.8, 14.6, .4), (-5.8, 18.4, 1.2), 1.7, 1.35); cap((-5.8, 18.4, 1.2), (-6.8, 21.4, 1.9), 1.35, 1.1); cap((-2, 17.6, 0), (2.4, 17.6, 0), 2.0, 2.0)
    m.push(0, 0, 0, ry=.4); m.melt(bm, 0xd6cebf, .34, 1500, sm=80); m.lathe([(3.5, 0), (3.8, .6), (3.5, 1.4), (3.3, 1.2)], 14, 0, 11.6, 0, GOLD, METAL); m.pop()
    for a in (-1, 1): m.bush(1.4, a * 7.4, 7.8, GRASS, 0xffd24a)
    return m


@model
def observ():
    m = Model('observ', 53); m.lathe([(13.2, 0), (13, 1.8), (12.2, 2), (11, 2)], 20, c=STONE2, jit=.08); m.lathe([(11.8, 2), (11.4, 6), (11.2, 10), (11, 13.4)], 20, c=CREAM, jit=.02); m.lathe([(11.2, 12.8), (12, 13.2), (12, 14.4), (11.4, 14.8), (9, 14.8)], 20, c=0xd8a860); m.lathe([(11.9, 2), (12, 2.6), (11.7, 3)], 20, c=0xb08a5a)
    for k in range(10): a = k / 10 * TAU + .314; m.push(0, 0, 0, ry=a); m.box(1.2, 11, .8, 0, 2, 11.5, 0xe4d6ba, .18, rx=-.03); m.pop()
    m.push(0, 0, 0); m.door(4.6, 6.8, 0, 2, 11.8, 0x3f5f8a); m.pop()
    for a in (-.62, .62, 1.26, -1.26): m.push(0, 0, 0, ry=a); m.window(2.6, 3.8, 0, 8, 11.45, 0x8a6a4a); m.pop()
    m.part('turn', (0, 15, 0)); m.spin = ('turn',); T = 0x3a9a8a; n = 18; V, F, C = [], [], []; R = 11
    for i in range(7):
        for k in range(n + 1): e = i / 6 * math.pi / 2; a = .2 + (TAU - .4) * k / n; V.append((math.sin(a) * math.cos(e) * R, 14.8 + math.sin(e) * R, math.cos(a) * math.cos(e) * R))
    for i in range(6):
        for k in range(n): q = i * (n + 1) + k; F.append((q, q + 1, q + n + 2, q + n + 1) if i < 5 else (q, q + 1, q + n + 1)); C.append(m.jit(T if k % 3 else mixc(T, 0xffffff, .12), .04))
    m.raw(V, F, C, PLAIN, 60)
    for k in range(0, n + 1, 3): a = .2 + (TAU - .4) * k / n; m.tube([(math.sin(a) * math.cos(e) * (R + .12), 14.8 + math.sin(e) * (R + .12), math.cos(a) * math.cos(e) * (R + .12)) for e in [i / 6 * 1.5 for i in range(7)]], .3, 0x2a7a6c, 4)
    m.lathe([(11.5, 14.6), (11.5, 15.4), (11, 15.6)], 20, c=GOLD, mask=METAL); m.lathe([(math.cos(i / 6 * 1.5) * 10.3, 14.8 + math.sin(i / 6 * 1.5) * 10.3) for i in range(7)], 2, c=0x1c2630, a0=-.3, a1=.3); m.push(0, 21, 4.6, rx=.82); m.lathe([(1.9, 0), (1.9, 8), (2.3, 8.2), (2.3, 9), (2, 9.2), (2, 16), (2.7, 17), (2.7, 19), (2.2, 19), (0, 18.6)], 12, c=[0xb8863a, GOLD, GOLD, GOLD, 0xb8863a, GOLD, GOLD, GOLD, 0x8ac4e8], mask=METAL); m.pop(); m.lathe([(.8, 0), (1.2, .8), (0, 2.2)], 8, 0, 25.6, 0, GOLD, METAL); return m


@model
def fountain():
    m = Model('fountain', 55); W = 0x5ab8e0
    for k in range(16): m.push(0, 0, 0, ry=k / 16 * TAU); m.box(4.6, 3.2, 2, 0, 0, 11, STONE, .3, jit=.07); m.box(4.9, .9, 2.8, 0, 3, 11, 0xc8c0b2, .28, jit=.04); m.pop()
    m.lathe([(13.4, 0), (13.2, .7), (12, .8)], 20, c=STONE2); m.lathe([(10.2, 2.9), (0, 2.9)], 20, c=W, mask=GLOSS); m.lathe([(3.4, 2), (3, 4), (1.8, 5), (1.6, 9), (2.4, 10.4), (5.8, 11.8), (6.2, 13), (5.6, 13.2), (5.2, 12.6)], 14, c=0xc4bcae, jit=.03, sm=60); m.lathe([(5.4, 12.8), (0, 12.8)], 14, c=W, mask=GLOSS); m.lathe([(1.2, 12.6), (.9, 16), (1.4, 16.8), (3, 17.8), (3.2, 18.6), (2.6, 18.4)], 10, c=0xc4bcae, sm=60); m.lathe([(2.8, 18.3), (0, 18.3)], 10, c=W, mask=GLOSS); m.ball(1, 0, 19.4, 0, GOLD, 8, 6, METAL)
    for k in range(8): a = k / 8 * TAU; s, c = math.sin(a), math.cos(a); m.tube([(s * 5.6, 13.2, c * 5.6), (s * 6.9, 12.8, c * 6.9), (s * 7.8, 9, c * 7.8), (s * 8.1, 3, c * 8.1)], .34, 0xcfeefc, 4, GLOSS, r1=.55)
    for k in range(4): a = k / 4 * TAU + .4; m.push(0, 0, 0, ry=a); m.ico(1.5, 0, 4.2, 11.4, 0x4f8a3e, 1, .15, k=(1.2, .6, .8)); [m.ball(.32, q, 5, 11.6, 0xf47a9a, 5, 3) for q in (-1, 0, 1)]; m.pop()
    return m


@model
def ferris():
    m = Model('ferris', 57); m.box(36, 1.2, 18, 0, 0, 0, STONE2, .3); m.box(34, .8, 16.6, 0, 1.2, 0, WOOD, .1); [m.box(2.6, .3, 16.2, -15.3 + k * 2.78, 2, 0, PLANK, .08, jit=.08) for k in range(12)]
    for z in (-6.4, 6.4):
        for q in (-1, 1): m.beam((q * 14, 2, z), (0, 32.6, z * .82), 1.7, 1.5, RED, .25); m.beam((q * 9.6, 12, z * .95), (-q * 0, 12, z * .95), .7, .7, 0xf4e0c0)
        m.beam((-6.4, 19, z * .92), (6.4, 19, z * .92), .8, .9, 0xf4e0c0); m.lathe([(2.6, 0), (2.6, 1.2), (1.6, 1.6), (0, 1.6)], 12, 0, 32, z * .82 + (.2 if z > 0 else -1.8), GOLD, METAL, rx=math.pi / 2)
    fence(m, [(-17, 8), (-4, 8)], 0xf4e0c0, 3.4); fence(m, [(4, 8), (17, 8)], 0xf4e0c0, 3.4); m.box(4.6, 5.4, 4, 13.4, 2.2, 4.4, 0xf4e0c0, .15); m.cone_roof(3.9, 3.6, 7.6, RED, PLAIN, rows=2, n=8, x=13.4, z=4.4); m.box(2.6, 2, .3, 13.4, 4.6, 6.4, 0x5a3a28, 0, mask=WIN); [m.box(5, .6, 1.4, 0, k * .6 + .1, 11.4 - k * 1.1, PLANK, .1) for k in range(3)]
    m.part('wheel', (0, 32, 0)); m.spin = ('wheel', 'cab'); m.push(0, 32, 0); R = 22
    for z in (-3.2, 3.2): m.torus(R, .62, 0, 0, z, 0xfff4e0, 40, 5, rx=math.pi / 2); m.torus(R * .62, .4, 0, 0, z, 0xf0b060, 32, 4, rx=math.pi / 2); [m.beam((0, 0, z), (math.sin(k * math.pi / 8 * 2) * R, math.cos(k * math.pi / 8 * 2) * R, z), .5, .5, 0xfff4e0, 0) for k in range(8)]
    for k in range(8):
        a = k * math.pi / 4; s, c = math.cos(a), math.sin(a); m.rod((s * R, c * R, -3.4), (s * R, c * R, 3.4), .35, DARK, 5); b = a + math.pi / 8
        for z in (-3.2, 3.2): m.ball(.75, math.cos(b) * R, math.sin(b) * R, z * 1.18, (0xffd24a, 0xff7a5a, 0x7ad0ff, 0x9af08a)[k % 4], 6, 4, GLOW); m.ball(.5, math.cos(a) * R * .62, math.sin(a) * R * .62, z * 1.15, 0xffe9a0, 5, 4, GLOW)
    m.lathe([(2.9, -4.6), (2.9, 4.6), (2, 5.2), (0, 5.2)], 14, c=GOLD, mask=METAL, rx=math.pi / 2); m.ball(1.4, 0, 0, 5.2, RED, 8, 5, k=(1, 1, .5)); m.pop()
    m.part('cab', (0, 0, 0)); m.lathe([(2, -6.6), (3, -5.8), (3.2, -3.6)], 10, c=RT, mask=TINT); m.lathe([(3.4, -3.8), (3.4, -3.2), (2.8, -3.2), (2.6, -5.6), (0, -5.6)], 10, c=[0xfff4e0, 0xfff4e0, 0x8a5a3a, 0x8a5a3a]); [m.rod((math.sin(k * math.pi / 2 + .78) * 2.8, -3.4, math.cos(k * math.pi / 2 + .78) * 2.8), (math.sin(k * math.pi / 2 + .78) * 2.6, .4, math.cos(k * math.pi / 2 + .78) * 2.6), .2, 0xfff4e0, 4) for k in range(4)]; m.lathe([(3.9, 0), (3.4, .4), (1.2, 1.8), (0, 2.2)], 10, c=[0xfff4e0, RT, RT], mask=TINT); m.lathe([(3.9, 0), (0, .1)][::-1], 10, c=0xc8b8a0); return m


@model
def balloon():
    m = Model('balloon', 59); m.box(20, 1.4, 20, 0, 0, 0, WOOD, .3); [m.box(2.3, .4, 19.4, -8.6 + k * 2.46, 1.4, 0, PLANK, .1, jit=.08) for k in range(8)]; [m.box(1.2, 4, 1.2, a * 9, 0, b * 9, DARK, .2) for a in (-1, 1) for b in (-1, 1)]; [m.tube([(-9, 3.6, b * 9), (0, 2.4, b * 9), (9, 3.6, b * 9)], .22, 0xd8b868, 4) for b in (-1,)]; [m.tube([(a * 9, 3.6, -9), (a * 9, 2.4, 0), (a * 9, 3.6, 9)], .22, 0xd8b868, 4) for a in (-1, 1)]
    m.crate(3.6, 6.4, 1.8, 5.6, ry=.3, fill=0xe4b23d); [m.lathe([(1, 0), (1.5, .6), (1.3, 1.9), (.4, 2.3), (.6, 2.8), (0, 2.7)], 7, -6.4 + k * 2.6, 1.8, 6.4, 0xd8bc88, sm=80) for k in range(2)]
    m.part('float', (0, 0, 0)); m.spin = ('float',); n = 20; prof = [(3.6, 22.4), (6.4, 26.4), (10.6, 32), (14.6, 38), (16.8, 44), (16.8, 49), (14.6, 54.6), (10.4, 58.8), (5.4, 61.2), (0, 61.9)]; V, F, C = [], [], []
    for i, (r, y) in enumerate(prof):
        for k in range(n): a = k / n * TAU; q = r * (1.0 if k % 2 else .955); V.append((math.sin(a) * q, y, math.cos(a) * q))
    for i in range(len(prof) - 1):
        for k in range(n):
            q, w = i * n + k, i * n + (k + 1) % n; g = (k + 1) // 2 % 5; c = 0xe4573d if (k + 1) // 2 % 2 else 0xfff0d0
            if i == 4: c = 0xf4b840 if (k + 1) // 2 % 2 else 0xe4573d
            F.append((q, w, w + n, q + n) if i < len(prof) - 2 else (q, w, w + n)); C.append(c)
    m.raw(V, F, C, PLAIN, 60); m.lathe([(3.7, 21.8), (3.9, 22.4), (3.6, 22.8)], n, c=0x8a5a32); m.lathe([(3.4, 22.3), (0, 26)], n, c=0x5a2a20); m.lathe([(1.4, 0), (1.8, .6), (0, 1)], 8, 0, 61.6, 0, GOLD, METAL)
    m.box(7, 5.4, 7, 0, 10.8, 0, 0xa87444, .5, top=1.08, seg=2, bottom=True); [m.box(7.5, .36, 7.5, 0, 11.6 + k * 1.2, 0, 0x8a5a32, .1) for k in range(4)]; m.box(8.2, .9, 8.2, 0, 15.8, 0, 0x7a4a28, .3); m.box(6.4, .1, 6.4, 0, 16.7, 0, 0x4a2c18, 0)
    for a in (-1, 1):
        for b in (-1, 1): m.rod((a * 3.4, 16.4, b * 3.4), (a * 2.5, 22.2, b * 2.5), .2, DARK, 4)
        m.lathe([(.9, 0), (1.2, .5), (1, 1.7), (.3, 2)], 7, a * 4.4, 12.6, 1.4, 0xd8bc88, sm=80)
    m.box(1.6, 1.4, 1.6, 0, 18.6, 0, 0x5a5a64, .2, mask=METAL); m.lathe([(.8, 0), (.9, .6), (0, 2.8)], 7, 0, 20, 0, 0xffb040, GLOW); return m


@model
def train():  # 역
    m = Model('train', 61); W = 0x7a4e2c; m.stones(28, 2.6, 14.6, size=3.2); m.box(28.4, .6, 15, 0, 2.5, 0, 0xc8c0b0, .2); m.box(28, .2, 1, 0, 3.1, 6.6, 0xf0d060, 0); m.box(16.6, 9.8, 7.6, 0, 3, -2, 0xe8a884, .1, seg=3.2); m.box(16.9, 1.6, 7.9, 0, 3, -2, 0x9a5a44, .1)
    for x in (-8.3, 8.3): m.box(1.1, 9.8, 1.1, x, 3, 1.8, 0xfff2dc, .15); 
    for x in (-12, -5, 5, 12): m.cyl(.45, .5, 10, x, 3, 5.6, 0x3f6f64, 7); m.cyl(.8, .8, .7, x, 3, 5.6, 0x3f6f64, 7); [m.beam((x + q * .2, 10.2, 5.6), (x + q * 2, 12.6, 5.6), .35, .4, 0x3f6f64) for q in (-1, 1)]
    m.push(0, 0, .6); m.gable_roof(17.4, 6, 28, 12.8, RED, PLAIN, rows=4, cols=13, along='x', gab=0xfff2dc, wood=W); m.pop()
    m.push(0, 0, 6.2); m.box(6.4, 4.4, 2.6, 0, 13.4, -1, 0xfff2dc, .15); m.gable_roof(8.2, 3.6, 5, 17.6, RED, PLAIN, rows=2, cols=2, gab=0xfff2dc, wood=W); m.lathe([(1.9, 0), (1.9, .5), (1.6, .5), (0, .5)], 16, 0, 15.8, .3, [W, W, 0xffffff], rx=math.pi / 2); m.box(.3, 1.3, .2, 0, 15.8, .9, DARK, 0); m.box(1, .3, .2, .4, 15.7, .9, DARK, 0); m.pop()
    m.door(4, 6.4, 0, 3.1, 1.9, 0x3f6f64, step=False); [m.window(3, 3.6, x, 8, 1.85, W, box=0xe4576a) for x in (-5.4, 5.4)]; m.box(5, .5, 1.6, -9.6, 4.4, 3.4, PLANK, .1); m.box(5, 1.8, .4, -9.6, 5.2, 2.6, PLANK, .1); [m.box(.4, 1.4, 1.4, -9.6 + q * 2, 3.1, 3.4, 0x3a3a42, .05) for q in (-1, 1)]; m.box(2.6, 1.8, 1.4, 9.6, 3.1, 3.4, 0x9a5a34, .25); m.box(2, 1.2, 1.3, 9.8, 4.9, 3.4, 0x3f6f8a, .2); m.lantern(-12, 9.4, 6.6, .6); m.lantern(12, 9.4, 6.6, .6); return m


@model
def engine():  # 장난감 기관차 (앞이 +x)
    m = Model('engine', 63, ground=False); R0, K = 0xd0402e, 0x2e2e36
    m.box(18, 1.8, 7, 0, 3, 0, K, .3, bottom=True); m.lathe([(0, 0), (3.5, 0), (3.6, .5), (3.6, 9.6), (3.9, 9.8), (3.9, 10.8), (3.2, 11.2), (0, 11.3)], 14, -2, 8.4, 0, [R0, R0, R0, GOLD, GOLD, K, K], rz=-math.pi / 2); [m.torus(3.7, .22, x, 8.4, 0, GOLD, 14, 4, METAL, rz=math.pi / 2) for x in (.8, 4)]
    m.box(6.6, 8.6, 7.4, -5.4, 4.6, 0, R0, .35, seg=3); m.box(3, 3, 7.7, -5.4, 9, 0, 0x9cc4d8, 0, mask=WIN); m.box(8.4, 1, 9.2, -5.4, 13.2, 0, K, .35, bottom=True); m.box(6.4, .7, 7, -5.4, 14.2, 0, R0, .25); m.lathe([(1.1, 0), (1.2, 3), (1.9, 4), (2, 5), (1.4, 5), (1.2, 3.8), (0, 3.7)], 10, 5.6, 11.4, 0, [K, K, K, K, K, 0x121216]); m.ball(1.4, 1.8, 12, 0, GOLD, 8, 5, METAL)
    m.lathe([(1.3, 0), (1.5, .9), (0, 1)], 9, 9.2, 9.4, 0, [GOLD, 0xffe9a0], GLOW, rz=-math.pi / 2); m.prism([(-3.6, 0), (3.6, 0), (3.6, 3), (-3.6, 3)], .8, 9.6, .8, 0, R0, .2, ry=math.pi / 2); [m.box(1.4, .5, .6, 10.2, 1 + k * .8, q * (3 - k * .8), GOLD, .08) for k in range(3) for q in (-1, 1)]
    for x, r in ((-6, 2.6), (.2, 2), (4.8, 2)):
        for q in (-1, 1): m.push(x, r, q * 3.9, rx=math.pi / 2); m.lathe([(r, -.5), (r, .5), (r * .78, .55), (r * .7, .3), (.6, .3), (.6, .7), (0, .7)], 12, c=[K, K, R0, R0, GOLD, GOLD], sm=30) if q > 0 else m.lathe([(0, -.7), (.6, -.7), (.6, -.3), (r * .7, -.3), (r * .78, -.55), (r, -.5), (r, .5)], 12, c=[GOLD, GOLD, R0, R0, K, K], sm=30); m.pop()
    [m.beam((-6, 2, q * 4.7), (4.8, 1.6, q * 4.7), .5, .5, 0xc8ccd4) for q in (-1, 1)]; return m


@model
def car():  # 화물칸: 상자 색은 TINT
    m = Model('car', 65, ground=False); K = 0x2e2e36; m.box(14.6, 1.4, 6.6, 0, 3, 0, K, .2, bottom=True); m.box(14, 4.8, 7.4, 0, 4.2, 0, RT, .3, seg=3.4, mask=TINT); [m.box(.5, 4.6, .3, -6 + k * 3, 4.3, q * 3.75, 0xb8b8b8, .05, mask=TINT) for k in range(5) for q in (-1, 1)]; m.box(14.6, .7, 8, 0, 8.6, 0, 0xfff4e0, .15); m.box(13, .1, 6.4, 0, 9.3, 0, 0x4a3424, 0)
    for k in range(16): m.lathe([(1.2, 0), (1.3, .2), (1.2, .4), (0, .45)], 8, -5.2 + (k % 6) * 2.05, 9.2 + (k // 6) * .4, (k // 6 - 1) * 1.9 * (1 if k % 2 else .7), GOLD, METAL, rx=m.rnd.uniform(-.3, .3), rz=m.rnd.uniform(-.3, .3))
    for x in (-4.4, 4.4):
        for q in (-1, 1): m.push(x, 2, q * 3.8, rx=math.pi / 2, k=(1, q, 1)); m.lathe([(2, -.5), (2, .5), (1.5, .55), (1.4, .3), (.5, .3), (.5, .7), (0, .7)], 11, c=[K, K, 0xc8ccd4, 0xc8ccd4, GOLD, GOLD], sm=30); m.pop()
    m.box(2, .5, 1, -8, 3.4, 0, K, .1); return m


@model
def light():  # 등대
    m = Model('light', 67); [m.ico(3.4, math.sin(k * .9) * 8.4, 1.2, math.cos(k * .9) * 8.2, m.jit(STONE2, .1), 1, .15, k=(1.1, .8, 1)) for k in range(7)]; m.lathe([(8.4, 0), (8, 4.4), (7.2, 5)], 14, c=STONE, jit=.08); prof = [(6.3, 5)] + [(6.3 - .62 * k, 5 + 7.3 * k) for k in range(1, 6)]
    for k in range(5): r0, r1 = 6.3 - .56 * k, 6.3 - .56 * (k + 1); y = 5 + 7.2 * k; m.lathe([(r0, y), ((r0 + r1) / 2, y + 3.6), (r1, y + 7.2)], 18, c=0xfaf2e2 if k % 2 == 0 else 0xd0402e, jit=.02)
    m.lathe([(3.4, 40.4), (5.6, 41.6), (5.6, 42.4), (3, 42.5)], 16, c=0x3a3a44); [m.rod((math.sin(k / 12 * TAU) * 5.3, 42.4, math.cos(k / 12 * TAU) * 5.3), (math.sin(k / 12 * TAU) * 5.3, 45, math.cos(k / 12 * TAU) * 5.3), .16, 0x3a3a44, 3) for k in range(12)]; m.torus(5.3, .22, 0, 45, 0, 0x3a3a44, 18, 4)
    m.lathe([(2.5, 42.4), (2.6, 48)], 10, c=0xffeaa0, mask=GLOW); [m.rod((math.sin(k / 6 * TAU) * 2.8, 42.4, math.cos(k / 6 * TAU) * 2.8), (math.sin(k / 6 * TAU) * 2.8, 48.2, math.cos(k / 6 * TAU) * 2.8), .22, 0x3a3a44, 4) for k in range(6)]; m.lathe([(2.6, 47.8), (4.4, 48.2), (4.2, 48.8), (2.6, 51), (1, 52.4), (.8, 53), (1.2, 53.8), (0, 55)], 14, c=0xd0402e, sm=40)
    m.door(3.6, 6, 0, 5, 6.2, 0x3f5f8a); [m.box(5, .8, 1.6, 0, 4.2 - k * .85, 7.6 + k * 1.2, STONE, .2) for k in range(5)]; m.window(1.8, 2.6, 0, 22.4, 5.1, 0x6b4428); m.push(0, 0, 0, ry=.9); m.window(1.8, 2.6, 0, 15.4, 5.6, 0x6b4428); m.window(1.8, 2.6, 0, 30, 4.5, 0x6b4428); m.pop(); m.barrel(1.4, 2.8, 8.8, 0, 6.4); m.torus(1.5, .5, -8.4, 2, 7.6, 0xff7a4a, 12, 6, rx=1.1); return m


@model
def band():  # 음악당
    m = Model('band', 69); m.lathe([(15.4, 0), (15.2, 1.6), (14.6, 1.9), (14.2, 4), (13.6, 4.4), (0, 4.4)], 8, c=[STONE2, STONE2, 0xf4e6cc, 0xf4e6cc, 0xc08a54], sm=20, ry=TAU / 16); [m.box(1.9, .25, math.sqrt(max(1, 12.6 ** 2 - (-11 + k * 2.2) ** 2)) * 1.86, -11 + k * 2.2, 4.35, 0, PLANK, .06, jit=.09) for k in range(11)]
    P = [(math.sin((k + .5) / 8 * TAU) * 12.8, math.cos((k + .5) / 8 * TAU) * 12.8) for k in range(8)]
    for k, (x, z) in enumerate(P):
        m.cyl(.65, .7, 14.6, x, 4.4, z, 0xfffaf0, 8); m.cyl(1.1, 1.1, .9, x, 4.4, z, 0xe8d8b8, 8); m.cyl(1.2, .7, .9, x, 18, z, 0xe8d8b8, 8); q = P[(k + 1) % 8]; m.beam((x, 18.9, z), (q[0], 18.9, q[1]), .8, 1, 0xfffaf0); L = [(x + (q[0] - x) * t, z + (q[1] - z) * t) for t in (.18, .34, .5, .66, .82)]; 
        for t, (a, b) in enumerate(L): m.ball(.55, a, 17.4 - (1 - abs(t - 2) / 2) * .8, b, (0xffd24a, 0xff8a6a, 0x9ae0ff)[(t + k) % 3], 5, 4, GLOW)
        if k not in (7,): m.beam((x, 7.6, z), (q[0], 7.6, q[1]), .4, .5, 0xfffaf0); [m.box(.3, 3, .3, a, 4.6, b, 0xfffaf0, 0) for a, b in L]
    m.cone_roof(16.4, 10.6, 19.6, 0x3a9a8a, PLAIN, rows=6, n=20, curve=.2); m.lathe([(1.6, 0), (2, .8), (1, 1.6), (1.7, 3), (.4, 4.2), (0, 6)], 9, 0, 29, 0, GOLD, METAL); [m.box(6, .75, 1.4, 0, k * .9 + .1, 17.8 - k * 1.1, STONE, .15) for k in range(5)]
    m.push(4.4, 4.6, 4, ry=.5); m.lathe([(.5, 0), (.6, 4), (1, 6), (2.6, 7.4), (2.4, 7.2), (.5, 5.6)], 10, 0, 4, 0, GOLD, METAL, rx=1.0, sm=70); m.rod((0, 0, 0), (0, 4.4, 0), .2, DARK, 4); m.pop(); m.push(-4.4, 4.6, 4); m.lathe([(2.6, 0), (2.7, .3), (2.7, 3), (2.6, 3.3), (0, 3.3)], 14, c=[GOLD, RED, GOLD, 0xfff6e4]); m.pop(); m.push(0, 4.6, -1); m.lathe([(3.2, -1.6), (3.3, 0), (3.2, 1.6), (0, 1.6)], 14, 0, 3.4, 0, [RED, RED, 0xfff6e4], rx=math.pi / 2); m.pop(); return m


@model
def rocket():
    m = Model('rocket', 71); m.lathe([(14.6, 0), (14.4, 1.6), (13.6, 2.2), (0, 2.2)], 16, c=[STONE2, STONE2, 0x9a958c], sm=30); [m.push(0, 0, 0, ry=k / 8 * TAU) and (m.box(2.4, .2, 4, 0, 2.2, 11, 0xf0c040 if k % 2 else 0x3a3a42, .05), m.pop()) for k in range(8)]; m.lathe([(5, 2.2), (5, 3.4), (3.8, 3.6), (3.6, 2.4), (0, 2.4)], 12, c=0x4a4a54)
    for x, z in ((-12.4, -5.6), (-8.4, -5.6), (-12.4, -1.8), (-8.4, -1.8)): m.box(.9, 40, .9, x, 2, z, 0xd0402e, .12)
    for j in range(8): y = 4 + j * 4.8; a, b = ((-12.4, -8.4), (-8.4, -12.4))[j % 2]; m.beam((a, y, -1.8), (b, y + 4.4, -1.8), .4, .4, 0xe8a090); m.beam((-8.4, y, -5.6 if j % 2 else -1.8), (-8.4, y + 4.4, -1.8 if j % 2 else -5.6), .4, .4, 0xe8a090); m.box(4.8, .5, 4.6, -10.4, y - .4, -3.7, 0xd0402e, .06)
    for y in (17, 30): m.box(6, .8, 2, -7, y, -2.4, 0xf0c040, .12, bottom=True)
    m.box(1.4, 1.4, 1.4, -10.4, 42, -3.7, 0xff5a3a, .2, mask=GLOW); m.cyl(2.6, 2.6, 6.4, 10.4, 2.2, -4.4, 0xe8ecf0, 10, .3); m.lathe([(2.7, 5), (2.7, 6)], 10, 10.4, 0, -4.4, 0x3d7be4); m.tube([(10.4, 7, -3), (8, 9, -2), (5.4, 7, -.6)], .4, 0x4a4a54, 5)
    m.part('ship', (0, 0, 0)); m.spin = ('ship', 'flame'); m.lathe([(3.4, 3.8), (4.6, 5.4), (4.4, 7), (3.4, 7.4)], 14, c=0x55555f, mask=METAL); m.shade = .3; m.lathe([(4.6, 7.2), (6, 9.6), (6.5, 16), (6.4, 22), (5.9, 28), (4.7, 34)], 18, c=[0xd0402e, 0xfaf4e8, 0xfaf4e8, 0xfaf4e8, 0xfaf4e8], jit=.012, sm=70); m.shade = 1; m.lathe([(6.42, 21.2), (6.5, 21.8), (6.3, 22.6)], 18, c=0xd0402e); m.lathe([(4.8, 33.8), (3.7, 38), (1.9, 42), (.5, 44.4), (0, 46)], 18, c=0xd0402e, sm=70); m.lathe([(4.85, 33.4), (5, 33.9), (4.75, 34.5)], 18, c=GOLD, mask=METAL); m.rod((0, 45, 0), (0, 48.4, 0), .18, GOLD, 4)
    for y, r in ((27, 2.1), (15, 1.4)): R1 = 5.95 if y > 20 else 6.4; m.torus(r, .55, 0, y, R1 - .1, GOLD, 14, 6, METAL, rx=math.pi / 2); m.lathe([(r, 0), (r * .6, .45), (0, .6)], 12, 0, y, R1 - .2, 0x9cd4f0, WIN, 80, rx=math.pi / 2)
    for k in range(3): a = k / 3 * TAU + .5; m.push(0, 0, 0, ry=a); m.prism([(5.4, 5.4), (10.6, 2.2), (11, 8.4), (6, 16.6)], 1.3, 0, 0, 0, 0xd0402e, .3); m.pop()
    m.part('flame', (0, 0, 0)); m.lathe([(0, -14), (2.6, -5), (3.6, 1), (3, 4)], 10, c=[0xff7a28, 0xffa030, 0xffe080], mask=GLOW, sm=80); return m


@model
def stairs():  # 하늘 계단
    m = Model('stairs', 73); m.lathe([(13.6, 0), (13.4, 1), (12.8, 1.3), (12.2, 2), (0, 2)], 18, c=[STONE2, STONE2, STONE, STONE], jit=.05); [m.bush(1.4, math.sin(a) * 12.4, math.cos(a) * 12.4, GRASS, 0xffffff if k % 2 else 0xffd24a) for k, a in enumerate((2.2, 3, 4, 5.2))]
    for k in range(26):
        if k in (17, 20, 23): m.cut()
        a = k * .42; y = 2 + k * 2.5; m.lathe([(3.6 - .035 * k, y - (.1 if k else 0)), (3.55 - .035 * k, y + 2.5)], 12, c=0xf2ead8 if k % 2 else 0xe8dec8); m.push(math.cos(a) * 8, y - .7, math.sin(a) * 8, ry=-a); c = m.jit(0xfaf2e0 if k % 2 else 0xd8d0c0, .03); m.box(10, 1.3, 4.4, 0, 0, 0, c, .25, bottom=True); m.box(1.1, .5, 4.6, 4.6, 1.2, 0, 0xe8b84a, .1); k % 2 == 0 and m.cyl(.28, .32, 3.6, 4.5, 1.3, 0, GOLD, 5, mask=METAL); m.pop()
    m.cut(); m.part('top', (0, 0, 0)); m.shade = .3; m.blob([(-7, 0, 2, 5.4), (0, 1, -2, 7.2), (7, 0, 2, 5.6), (1, -.4, 6.4, 4.6), (-3, 2.6, 0, 5), (4, 2.4, -1, 5), (-11, -1, 1, 3), (11.4, -1, 1, 3)], 0xe4ebf4, .8, 420, top=0xffffff, mask=NOSNOW, sm=70); return m


@model
def mini():  # 작은 탁자: 탁자 위의 탁자 위의 마을
    m = Model('mini', 75, dist=6); T = 0xb07a48; m.box(33, 1.8, 23, 0, 12, 0, T, .5, bottom=True); [m.box(32.6, .1, 4.3, 0, 13.8, -9 + k * 4.5, m.jit(0xc08850, .06), 0) for k in range(5)]
    for x in (-14, 14):
        for z in (-9, 9): m.lathe([(.9, 0), (1.3, 1), (.9, 2.4), (1.3, 6), (1.6, 9.4), (1.2, 10), (1.7, 10.6), (1.7, 12)], 8, x, 0, z, 0x9a6638, sm=60)
    for z in (-9, 9): m.beam((-13, 11, z), (13, 11, z), .8, 1.6, 0x9a6638)
    m.box(27, 1.1, 17.6, 0, 13.9, 0, 0x7a5232, .2); m.box(27.2, .5, 17.8, 0, 14.9, 0, 0x74b452, .15, seg=2); m.lathe([(3.4, 0), (0, .06)], 12, 8, 15.42, -4, 0x4aa8d8, GLOSS, sx=1.2); m.lathe([(3.9, 0), (3.3, .05)], 12, 8, 15.4, -4, 0xe8d49a, sx=1.2)
    m.box(1.4, .06, 15, -1, 15.4, 0, 0xd8b880, 0); m.box(14, .06, 1.2, -5, 15.4, -.8, 0xd8b880, 0)
    for x, z, c, r in ((-8, -3.6, 0xc4533a, 0), (-4, -5.4, 0x4f6fa0, .2), (-6.6, 3.2, 0x5d8a4a, -.1), (2.4, 1.6, 0xa84a5a, .1), (7, 4.4, 0xc4533a, 0), (-10.6, 1.4, 0xd8904a, .3)):
        m.push(x, 15.4, z, ry=r); m.box(2.6, 1.7, 2.2, 0, 0, 0, CREAM, .1); m.prism([(-1.7, 0), (1.7, 0), (0, 1.7)], 2.8, 0, 1.6, 0, c, .12); m.box(.6, 1, .15, 0, 0, 1.12, DARK, 0); m.box(.5, .5, .15, .8, .8, 1.12, 0xffe08a, 0, mask=WIN); m.box(.4, 1, .4, .8, 2.4, -.5, STONE2, 0); m.pop()
    m.push(-1, 15.4, -5.6); m.box(3.6, 2.4, 2.6, 0, 0, 0, STONE, .1); [(m.cyl(.7, .75, 3.4, q * 1.9, 0, .8, STONE, 7), m.cone(1, 1.6, q * 1.9, 3.4, .8, 0x4f6fa0, 7)) for q in (-1, 1)]; m.pop()
    for k in range(18):
        x, z = m.rnd.uniform(-12.4, 12.4), m.rnd.uniform(-7.8, 7.8)
        if abs(x + 1) < 1.6 or (x - 8) ** 2 + (z + 4) ** 2 < 20 or (abs(x) < 11 and abs(z) < 6): continue
        m.cone(.85, 1.5, x, 15.7, z, 0x3a7a46, 6); m.cone(.6, 1.3, x, 16.6, z, 0x4d9455, 6)
    m.lathe([(1.1, 0), (1.35, 2.4), (1.15, 2.4), (1.1, 2)], 12, 14.6, 13.9, -9, 0xf8f4ea, GLOSS); m.lathe([(1.15, 2), (0, 2)], 12, 14.6, 13.9, -9, 0x3a2010); m.torus(.7, .2, 15.9, 15.1, -9, 0xf8f4ea, 9, 4, rx=math.pi / 2); m.rod((-10, 14.1, 10.2), (-3, 14.1, 10.4), .28, 0xf2c230, 6); m.box(2.6, .1, 2.4, -14.6, 13.9, 9, 0xfff07a, 0); return m


@model
def castle():
    m = Model('castle', 77, dist=18); S = 22; C, C2, B = 0xd4cab6, 0xb8ad98, 0x4668a8
    m.box(47, 1, 47, 0, 0, 0, 0x9c927e, .3); m.box(41, .3, 41, 0, 1, 0, 0xc4b48e, 0, seg=8)
    for f in range(4):
        m.push(0, 0, 0, ry=f * math.pi / 2); gap = f == 0
        for a, b in (((-S, -4.6), (4.6, S)) if gap else ((-S, S),)): 
            L = b - a; m.box(L, 9.6, 2.6, (a + b) / 2, .8, S, C, .15, seg=4.4); m.box(L, .7, 3.6, (a + b) / 2, 9.4, S, C2, .15, bottom=True); n = round(L / 3.4)
            for k in range(n): m.box(1.9, 2.1, .9, a + (k + .5) * L / n, 10, S + 1.4, C, .2, jit=.04)
            for k in range(int(L / 2.6)): m.brick(m.rnd.uniform(1.4, 2.4), 1.0, .2, m.rnd.uniform(a + 2, b - 2), 1.6 + m.rnd.randrange(6) * 1.25, S + 1.3, C2, .08)
        m.pop()
    for x in (-S, S):
        for z in (-S, S):
            m.lathe([(5.7, 0), (5.3, 1.8), (4.8, 2), (4.6, 14.6), (5.5, 15.8), (5.5, 18), (4.6, 18), (4.6, 16.6), (0, 16.6)], 14, x, 0, z, [C2, C2, C, C2, C, C, C, C2], jit=.03, sm=30); [m.push(x, 0, z, ry=k / 7 * TAU) and (m.box(1.9, 1.6, .9, 0, 17.8, 5.05, C, .2), m.pop()) for k in range(7)]
            m.cone_roof(5, 9.6, 17.6, B, PLAIN, rows=5, n=12, x=x, z=z); m.lathe([(.3, 0), (.7, .6), (.15, 1.4), (0, 2.8)], 6, x, 26.8, z, GOLD, METAL); m.push(x, 0, z, ry=.5 if x > 0 else -.5); m.window(1.2, 3, 0, 10, 4.7, C2, cross=False, sill=False); m.pop()
    for q in (-1, 1): m.box(4, 14, 5, q * 6, .8, S, C, .25, seg=4); [m.box(1.4, 1.8, 1.2, q * 6 + t, 14.7, S + 1.8, C, .2) for t in (-1.3, 1.3)]; m.lantern(q * 6, 8.2, S + 2.9, .7); m.box(2, 5.6, .15, q * 6, 2, S + 2.6, 0xc4533a, 0)
    m.box(8.4, 4, 3.4, 0, 9.4, S, C, .2, bottom=True); [m.box(1.6, 1.8, .9, t, 13.3, S + 1.2, C, .2) for t in (-2.8, 0, 2.8)]; m.box(7.6, 8.6, .8, 0, .9, S - .6, 0x2a1c14, 0); [m.box(.5, 8.6, .4, -3 + k * 1.5, .9, S + .1, 0x5a4a40, .05) for k in range(5)]; [m.box(7.4, .4, .4, 0, 2.6 + k * 2.4, S + .15, 0x5a4a40, .05) for k in range(3)]; m.box(7.4, .6, 5, 0, .3, S + 4.2, 0x8a5a32, .1); m.box(6, .15, 16, 0, 1.28, 13.4, 0xb8a888, 0)
    # 본채
    m.box(19.4, 1.6, 17.4, 0, 1, -2, C2, .3); m.box(18, 20.6, 16, 0, 2.4, -2, C, .15, seg=4); m.box(18.8, .9, 16.8, 0, 12.6, -2, C2, .2); m.box(19.2, 1, 17.2, 0, 22.4, -2, C2, .25, bottom=True)
    for k in range(40): f = k % 2; m.push(0 if f == 0 else 9, 3 + m.rnd.randrange(14) * 1.35, 6 if f == 0 else -2, ry=f * math.pi / 2); a = m.rnd.uniform(-7.4, 7.4) if f == 0 else m.rnd.uniform(-6.6, 6.6); m.brick(m.rnd.uniform(1.4, 2.4), 1.1, .2, a, 0, 0, C2, .08); m.pop()
    m.push(0, 0, -2); m.gable_roof(21.6, 9, 19.4, 23, B, PLAIN, rows=5, cols=9, gab=C, wood=0x6a4a30, bargec=GOLD); m.pop(); m.lathe([(2.2, 0), (2.2, .5), (1.7, .5), (0, .4)], 14, 0, 27, 7.4, [GOLD, GOLD, 0x9cc4d8], rx=math.pi / 2)
    m.door(5, 8, 0, 2.4, 6.2, 0x7a4a28); [m.window(2.2, 5, x, 8, 6.1, C2, box=None) for x in (-6, 6)]; [m.window(2.2, 4.4, x, 17.6, 6.1, C2) for x in (-5.4, 0, 5.4)]; [m.window(2.2, 4.4, 9.1, 17.6, z, C2, ry=math.pi / 2) for z in (-6, 2)]; [m.box(2.4, 6.6, .2, x, 9.8, 6.35, 0xc4533a, 0) for x in (-3, 3)]; [m.box(1.1, 1.1, .1, x, 13, 6.5, GOLD, .1, rz=.785, mask=METAL) for x in (-3, 3)]
    m.lathe([(4.4, 14), (4.2, 32), (5, 33), (5, 35), (4.2, 35), (4.2, 34)], 14, 6, 0, -7, C, jit=.03, sm=30); m.cone_roof(4.9, 9.6, 34.6, B, PLAIN, rows=5, n=12, x=6, z=-7); m.push(6, 0, -7); m.window(1.4, 3, 0, 28.6, 4.3, C2, cross=False); m.pop(); m.rod((6, 43, -7), (6, 50, -7), .28, DARK, 5)
    [m.bush(2.2, x, z, GRASS, c, y=1) for x, z, c in ((-15, 12, 0xf4a0b8), (15, 12, 0xffffff), (-15, -4, 0xffd24a), (15.6, -3, 0xf4a0b8))]
    for x in (-13, 13): m.lathe([(1.6, 0), (1.8, 1.6), (0, 1.7)], 9, x, 1, 17, 0xb0603c); [m.ico(1.9 - k * .5, x, 3.6 + k * 2, 17, 0x4f8a3e, 1, .08) for k in range(3)]
    m.part('wing', (0, 0, 0)); K = 0xdcd2be
    for x in (-13, 15): m.lathe([(6.6, 0), (6.2, 2), (5.6, 2.4), (5.3, 20), (5.7, 20.6), (5.3, 21.2), (5.1, 36.4), (6.4, 38), (6.4, 40.4), (5.4, 40.4), (5.4, 39), (0, 39)], 16, x, 0, -13, [C2, C2, K, C2, C2, K, C2, K, K, K, C2], jit=.025, sm=30); [m.push(x, 0, -13, ry=k / 8 * TAU) and (m.box(2.1, 1.8, 1, 0, 40.2, 5.9, K, .2), m.pop()) for k in range(8)]; m.cone_roof(5.9, 14, 40, 0xc4533a, PLAIN, rows=7, n=14, x=x, z=-13); m.lathe([(.5, 0), (1.3, 1), (.3, 2.2), (0, 4.4)], 8, x, 53.4, -13, GOLD, METAL); m.push(x, 0, -13); [m.window(1.6, 3.6, 0, y, 5.35, C2) for y in (10, 27, 33.4)]; m.pop()
    m.box(28, 3.6, 4.4, 1, 30.6, -13, K, .2, seg=5, bottom=True); [m.box(1.6, 1.6, .8, -9.4 + k * 3, 34.1, q, K, .18) for k in range(8) for q in (-11.2,)]
    m.part('flag', (6, 48, -7)); V = []; 
    for i in range(5): V += [(6 + i * 1.5, 49.8, -7), (6 + i * 1.5, 46.4, -7)]
    F = [(i * 2 + 1, i * 2 + 3, i * 2 + 2, i * 2) for i in range(4)]; m.raw(V + V, F + [tuple(10 + t for t in f[::-1]) for f in F], [0xd8433a, 0xd8433a, 0xffd24a, 0xd8433a] * 2, CLOTH, 60, ao=0); return m


# ───────── 밭 · 자연 · 소품 ─────────
@model
def field():  # 28×18, 이랑 넷
    m = Model('field', 81); m.box(28.4, .9, 18.4, 0, -.2, 0, 0x7a5434, .3, seg=5)
    for k in range(4):
        z = -6 + k * 4.1; V, F, C = [], [], []; n = 14
        for i in range(n + 1): x = -13.4 + 26.8 * i / n; w = m.rnd.uniform(-.12, .12); V += [(x, .6, z - 1.6 + w), (x, 1.5 + m.rnd.uniform(-.14, .14), z - .5 + w), (x, 1.5 + m.rnd.uniform(-.14, .14), z + .5 + w), (x, .6, z + 1.6 + w)]
        for i in range(n):
            for j in range(3): a = i * 4 + j; F.append((a, a + 1, a + 5, a + 4)); C.append(m.jit((0x8a603c, 0x9a6e46, 0x7c5434)[j], .1))
        m.raw(V, F, C, PLAIN, 60)
    for q in (-1, 1): m.beam((-14.4, .6, q * 9.4), (14.4, .6, q * 9.4), .8, 1.1, 0xa87c4c, .15); m.beam((q * 14.4, .6, -9.4), (q * 14.4, .6, 9.4), .8, 1.1, 0xa87c4c, .15); [m.box(1.1, 2, 1.1, q * 14.4, 0, z, 0x8a6238, .15) for z in (-9.4, 9.4)]
    m.push(11.6, 0, -7.6); m.box(.7, 9.4, .7, 0, 0, 0, 0x7a5230, .1); m.beam((-3.4, 6.6, 0), (3.4, 6.6, 0), .55, .55, 0x7a5230); m.box(3.2, 3.6, 1.8, 0, 4, 0, 0x4f7fa0, .3, top=.85); [m.box(1.6, 1.4, 1.2, q * 2.4, 6, 0, 0x4f7fa0, .2) for q in (-1, 1)]; m.ball(1.25, 0, 8.9, 0, 0xf0d8a0, 8, 6); m.lathe([(2.3, 0), (1.3, .4), (1, 1.8), (0, 2.1)], 9, 0, 9.7, 0, 0xd8a848); [m.ball(.18, q * .45, 9.1, 1.15, 0x2a1a10, 4, 3) for q in (-1, 1)]; [m.box(.9, .3, .6, q * 3.5, 6.4, 0, 0xe8cc70, .05) for q in (-1, 1)]; m.pop(); return m


@model
def crop():  # 이삭 한 포기 (높이 1, 색은 게임에서)
    m = Model('crop', 83, ground=False, ao=.5); m.cull = False
    for k in range(5):
        a = k * 1.257; r = .75 if k else 0; x, z = math.sin(a) * r, math.cos(a) * r; m.raw([(x * .4 - .12, 0, z * .4), (x * .4 + .12, 0, z * .4), (x * 1.1, .76, z * 1.1)], [(0, 1, 2)], 0xc8d8a0, TINT, 0); m.lathe([(.02, .62), (.27, .8), (0, 1.04)], 4, x * 1.15, 0, z * 1.15, RT, TINT, 60)
        m.raw([(x * .4, .1, z * .4), (x * 1.6 + .2, .42, z * 1.6), (x * 1.9 + .15, .3, z * 1.9 + .1)], [(0, 1, 2), (2, 1, 0)], 0xb8d090, TINT, 0)
    return m


def tree(name, seed, balls, d=2):  # d=1: 멀리서 볼 때 쓰는 가벼운 나무
    m = Model(name, seed, dist=7); m.cull = False; B = 0x7a5232
    m.lathe([(2.1, 0), (1.35, 1.4), (1.05, 5), (.9, 12)], 6, c=B, wob=.12, sm=50, jit=.06); [m.rod((0, .5, 0), (math.sin(a) * 2.8, -.1, math.cos(a) * 2.8), .6, B, 3, .2, caps=False) for a in (.5, 2.4, 4.4)]
    m.puffs(balls, 0x868686, 0xffffff, TINT, d=d); return m


TR1, TR2 = [(0, 18.6, -.4, 6), (-4.6, 13.6, 1.6, 4.9), (4.7, 14.2, 1, 4.8), (.4, 12.6, 4.4, 4.5)], [(0, 14.6, -.6, 5.8), (-3.4, 12, 3, 4.2), (4, 12.8, 2.2, 4.2), (.4, 21.4, .2, 4.6)]
for n_, b_, k_ in (('tree1', TR1, 5), ('tree2', TR2, 8)): MODELS[n_] = lambda n=n_, b=b_, k=k_: tree(n, k, b); MODELS[n_ + '_lo'] = lambda n=n_ + '_lo', b=b_, k=k_: tree(n, k, [(*q[:3], q[3] * 1.1) for q in b], 1)
@model
def snag():  # 불에 탄 나무: 줄기와 앙상한 가지
    m = Model('snag', 12, dist=6); m.cull = False; B = 0x3a302c
    m.lathe([(2.1, 0), (1.3, 1.6), (1, 7), (.75, 12.5), (.1, 15.5)], 6, c=B, wob=.16, sm=40, jit=.12)
    for a, y, l in ((.6, 7.5, 5), (2.7, 9.2, 4.6), (4.5, 6.2, 4), (5.6, 11, 3.2)): m.rod((0, y, 0), (math.sin(a) * l, y + l * .75, math.cos(a) * l), .5, B, 4, .12, caps=False)
    return m


@model
def pine():
    m = Model('pine', 91, dist=9); m.cull = False; m.lathe([(1.9, 0), (1.2, 1.4), (1, 6)], 7, c=0x6b4a2e, wob=.1, jit=.06)
    for i, (r, y, h) in enumerate(((8.2, 4.2, 9), (6.6, 9.2, 8), (4.9, 14, 7.2), (3.2, 18.6, 6.4))):
        n = 8 - i; V, F, C = [(0, y + h, 0), (0, y + 1.6, 0)], [], []
        for k in range(n * 2): a = k / (n * 2) * TAU + i * .4; q = r * (m.rnd.uniform(.94, 1.08) if k % 2 == 0 else .74); V.append((math.sin(a) * q, y + (m.rnd.uniform(-.7, .1) if k % 2 == 0 else .9), math.cos(a) * q))
        for k in range(n * 2): a, b = 2 + k, 2 + (k + 1) % (n * 2); F += [(a, b, 0)] + ([(b, a, 1)] if i == 0 else []); c = m.jit(mixc(0x9a9a9a, 0xffffff, i / 3.2), .06); C += [c, mixc(c, 0, .45)][:2 if i == 0 else 1]
        m.raw(V, F, C, TINT, 12)
    return m


@model
def bush():
    m = Model('bush', 93, dist=6); m.cull = False; m.puffs([(-2.5, 2, 0, 3.1), (2.5, 2.4, -.4, 3.2), (.2, 2.6, 1.8, 2.7)], 0x868686, 0xffffff, TINT); return m


@model
def rock1():
    m = Model('rock1', 95, ground=False, dist=2, ao=.6); m.ico(1, 0, .35, 0, 0xb0aaa0, 2, .07, k=(1.05, .75, .85), sm=22, flat=-.35); m.ico(.42, .9, .12, .45, 0xa49e94, 1, .1, k=(1, .7, .9), sm=22, flat=-.12); return m
@model
def rock2():
    m = Model('rock2', 97, ground=False, dist=2, ao=.6); m.ico(.9, -.2, .3, 0, 0xa8a298, 1, .16, k=(1, .85, .8), sm=22, flat=-.3); m.ico(.55, .8, .15, -.1, 0xb6b0a6, 1, .12, k=(1, .8, 1), sm=22, flat=-.15); m.ico(.62, -.22, .8, -.06, 0x7a9c4c, 1, .15, k=(1.15, .4, 1), sm=40); return m
@model
def log():  # 길이 1, 굵기 1 (x 방향)
    m = Model('log', 99, ground=False, dist=2, ao=.4); m.lathe([(0, -.5), (.6, -.5), (.62, -.5), (.95, -.5), (1, -.47), (1, .47), (.95, .5), (.62, .5), (.6, .5), (0, .5)], 9, c=[0xf0d4a8, 0xb88a58, 0xe8c898, 0xc0a080, 0xd8d8d8, 0xc0a080, 0xe8c898, 0xb88a58, 0xf0d4a8], rz=-math.pi / 2, mask=TINT, sm=30); return m


@model
def tuft():  # 풀포기
    m = Model('tuft', 101, ao=.6, dist=3); m.cull = False
    for k in range(6): a = k * 1.05 + m.rnd.uniform(-.3, .3); s, c = math.sin(a), math.cos(a); h = m.rnd.uniform(2, 3.4); r = m.rnd.uniform(.8, 1.7); w = .34; m.raw([(s * .2 - c * w, 0, c * .2 + s * w), (s * .2 + c * w, 0, c * .2 - s * w), (s * r, h, c * r)], [(0, 1, 2), (2, 1, 0)], 0xffffff, TINT, 0)
    # 법선을 위로: 잔디가 땅과 같은 밝기로 보이게
    m.up = True; return m
@model
def flower():
    m = Model('flower', 103, ao=.5, dist=3); m.cull = False
    for x, z, h in ((-.9, .3, 2.2), (.8, -.5, 2.8), (.5, .9, 1.7)):
        m.raw([(x * .6 - .1, 0, z * .6), (x * .6 + .1, 0, z * .6), (x, h, z)], [(0, 1, 2)], 0x5a8a3a, PLAIN, 0)
        for k in range(5): a = (k + .5) * TAU / 5; w = a - .5, a + .5; m.raw([(x, h, z), (x + math.sin(w[0]) * .8, h + .25, z + math.cos(w[0]) * .8), (x + math.sin(w[1]) * .8, h + .25, z + math.cos(w[1]) * .8)], [(0, 1, 2)], RT, TINT, 0)
        m.lathe([(.3, 0), (0, .22)], 5, x, h + .12, z, 0xffd860)
    m.up = True; return m
@model
def reed():  # 부들
    m = Model('reed', 105, ao=.5, dist=3); m.cull = False
    for k in range(7): a = k * .9; s, c = math.sin(a), math.cos(a); h = m.rnd.uniform(5, 8); r = m.rnd.uniform(.6, 2); m.raw([(s * .5 - c * .3, -1, c * .5 + s * .3), (s * .5 + c * .3, -1, c * .5 - s * .3), (s * r, h, c * r)], [(0, 1, 2), (2, 1, 0)], m.jit(0x7aa04a, .1), PLAIN, 0)
    for x, z, h in ((-.6, .4, 7.6), (.8, -.2, 9)): m.rod((x * .5, -1, z * .5), (x, h, z), .1, 0x8aa04a, 3); m.cyl(.36, .36, 1.9, x, h - 1.6, z, 0x7a4a28, 6)
    return m
@model
def lily():
    m = Model('lily', 107, ground=False, ao=.3)
    for x, z, r, a in ((0, 0, 2.3, .4), (3.4, 1.4, 1.7, 2.4), (-2.2, 2.8, 1.4, 4)): m.lathe([(r, 0), (r * .9, .12), (0, .06)], 10, x, .1, z, 0x5a9a4a, a0=a, a1=a + TAU - .7, jit=.05)
    for k in range(6): m.push(0, .2, 0, ry=k * TAU / 6); m.raw([(0, 0, 0), (.42, .5, .7), (0, .8, 1.25), (-.42, .5, .7)], [(0, 1, 2, 3), (3, 2, 1, 0)], 0xffd0e0, PLAIN, 0); m.pop()
    m.ball(.32, 0, .5, 0, 0xffd860, 6, 4); return m
@model
def grave():
    m = Model('grave', 109); m.cull = False; m.lathe([(3.4, 0), (3, .9), (1.6, 1.7), (0, 2)], 10, 0, 0, 2.4, 0x7a9a50, sx=.85, sm=80, jit=.05); m.box(4.6, 5.4, 1.7, 0, 0, -1, 0xa8a298, .3); m.lathe([(2.3, -.85), (2.3, .85), (0, .85)], 12, 0, 5.4, -1, 0xa8a298, rx=math.pi / 2, a0=0, sm=40); m.box(2.4, .4, .2, 0, 4.4, 0, 0x7a746a, 0); m.box(1.8, .4, .2, 0, 3.2, 0, 0x7a746a, 0); m.ball(.4, 1.4, .8, 1, 0xf4a0b8, 5, 4); m.ball(.4, -1.2, .8, 1.4, 0xffffff, 5, 4); return m
@model
def campfire():
    m = Model('campfire', 111); m.cull = False; [m.ico(1.9, math.sin(k / 10 * TAU) * 7, .7, math.cos(k / 10 * TAU) * 7, m.jit(0xa09a90, .12), 1, .13, k=(1.05, .8, .9), sm=22) for k in range(10)]; m.lathe([(6, .3), (3, .7), (0, .6)], 12, c=[0x4a3c34, 0x2c2420])
    for k in range(5): a = k * TAU / 5; m.rod((math.sin(a) * 5, .7, math.cos(a) * 5), (-math.sin(a) * .8, 4.4, -math.cos(a) * .8), .85, m.jit(0x6a4428, .1), 7, .6)
    [m.ico(.8, math.sin(k * 1.9) * 2, .9, math.cos(k * 1.9) * 2, 0xff7a28, 1, .2, mask=GLOW) for k in range(5)]
    for q, z in ((-1, 3), (1, 5)): m.push(q * 17, 0, z, ry=q * .5); m.cyl(1.5, 1.5, 9, 0, 1.4, -4.5, 0x8a6038, 9, .15, rx=math.pi / 2, bottom=True, sm=40); m.lathe([(1.35, 0), (0, .05)], 9, 0, 1.4, 4.5, 0xe0c090, rx=math.pi / 2); m.pop()
    return m
@model
def flame():
    m = Model('flame', 113, ground=False, ao=0); Y, O, R = 0xffe27a, 0xff9a2e, 0xff5a1c
    def tongue(x, z, r, h, lx, lz):  # 아래는 노랗고 끝은 붉은, 휘어진 불꽃 한 갈래
        P = [(.55, 0, 0), (1, .2, 0), (.78, .45, .15), (.42, .72, .5), (0, 1, 1)]; n = 6; V, F, C = [], [], []
        for a, t, b in P: V += [(x + lx * b + math.sin(k / n * TAU) * r * a, t * h, z + lz * b + math.cos(k / n * TAU) * r * a) for k in range(n)]
        for i in range(4):
            for k in range(n): q, w = i * n + k, i * n + (k + 1) % n; F.append((q, w, w + n, q + n) if i < 3 else (q, w, q + n)); C.append((Y, mixc(Y, O, .6), O, R)[i])
        m.raw(V, F, C, GLOW, 80)
    tongue(0, 0, 2.3, 10, .5, -.7)
    for k in range(4): a = k * TAU / 4 + .5; tongue(math.sin(a) * 1.7, math.cos(a) * 1.7, 1.35 + k % 2 * .3, 5.2 + k % 3 * 1.3, math.sin(a + .7) * 1.2, math.cos(a + .7) * 1.2)
    return m


@model
def scaffold():  # 공사장 비계 (반지름 13 기준)
    m = Model('scaffold', 115); r = 13; W = 0xb88a58; m.box(r * 2, .7, r * 1.6, 0, -.1, 0, 0x9a7a56, .2, seg=6)
    P = [(-r, -r * .78), (0, -r * .78), (r, -r * .78), (r, r * .78), (0, r * .78), (-r, r * .78)]
    for x, z in P: m.rod((x, 0, z), (x * .98, 20, z * .98), .48, W, 6, .4)
    for y in (6.4, 13.4):
        for a, b in zip(P, P[1:] + P[:1]): m.rod((a[0] * 1.04, y, a[1] * 1.04), (b[0] * 1.04, y, b[1] * 1.04), .34, 0xa87848, 5)
        for z in (-1, 1): [m.box(r * 2 + 1, .4, 1.1, 0, y + .3, z * (r * .78 + .9 + k * 1.15), PLANK, .06, jit=.09, bottom=True) for k in range(2)]
        for x, z in P: m.torus(.62, .16, x * .99, y, z * .99, 0xe0c890, 7, 3)
    for q in (-1, 1): m.rod((q * r, 1, r * .8), (0, 13, r * .8), .28, 0xa87848, 5)
    for q in (-.9, .9): m.beam((r * .5 + q, 0, r * 1.15), (r * .5 + q, 14.6, r * .92), .35, .35, 0x8a6238)
    for k in range(7): t = (k + .5) / 7; m.beam((r * .5 - 1, 14 * t, r * (1.15 - .23 * t)), (r * .5 + 1, 14 * t, r * (1.15 - .23 * t)), .3, .3, 0x8a6238, 0)
    m.box(3.6, 1.4, 2.4, -r * .5, 7.1, r * .78 + 1.4, 0xb05a40, .15); m.barrel(1.2, 2.2, r * -.55, 0, r * 1.05, lid=0xd8d0c0); return m


@model
def pole():  # 레벨 깃발
    m = Model('pole', 117, ao=.5); m.cull = False; m.lathe([(1, 0), (.8, .8), (.34, .9), (.28, 12)], 5, c=[STONE, STONE, 0x8a5630]); m.ball(.55, 0, 12.4, 0, GOLD, 5, 3, METAL); V = []
    for i in range(5): t = i / 4; V += [(.2 + 5 * t, 11.6 - 1.4 * t, 0), (.2 + 5 * t, 8.6 + 1.4 * t - .001, 0)]
    F = [(i * 2 + 1, i * 2 + 3, i * 2 + 2, i * 2) for i in range(4)]; m.raw(V + V, F + [tuple(10 + t for t in f[::-1]) for f in F], 0xffc83a, CLOTH, 60, ao=0); return m


@model
def cloud():
    m = Model('cloud', 119, ground=False, ao=.55, dist=20); m.blob([(-26, 2, 4, 13), (-12, 8, -4, 18), (9, 7, -2, 17), (26, 0, 4, 13), (0, -1, 11, 15), (-17, -3, 11, 11), (17, -2, 12, 11), (0, 14, -4, 12), (-36, -3, 2, 7), (36, -4, 2, 7)], 0xc8d4e4, 2.2, 700, (3, 9), NOSNOW, 80, 0xffffff); return m


@model
def mug():  # 반지름 22
    m = Model('mug', 121, dist=20); m.cull = False; C = 0xf6f1e6; r = 22; m.lathe([(17, 0), (19, .4), (20.4, 2.4), (21, 8), (21.6, 24), (22, 41), (22, 43), (21.4, 44), (20.6, 43.6), (20.2, 42), (19.8, 36.6)], 36, c=C, mask=GLOSS, sm=80); m.lathe([(19.9, 36.8), (17, 37), (9, 37.05), (0, 37.05)], 36, c=[0x5a3418, 0x44260f, 0x3a1e0c], mask=GLOSS); m.lathe([(21.45, 13), (21.75, 14), (21.85, 20), (21.65, 21)], 36, c=0xd8604a, mask=GLOSS)
    P = [Vector((21 + 13 * math.sin(t), 22 + 13 * math.cos(t) * -1, 0)) for t in [math.pi * k / 14 for k in range(15)]]; m.tube([(20, 9, 0)] + P + [(20, 35, 0)], 2.7, C, 10, GLOSS, 80)
    [m.ball(1 + k % 3 * .4, math.sin(k * 2) * (15 + k % 2 * 3), 37.1, math.cos(k * 2) * 16, 0xc89a6a, 6, 3, GLOSS, k=(1, .3, 1)) for k in range(6)]; m.lathe([(27, 0), (27.6, .8), (27, 1.2), (0, 1.2)], 28, c=[0xb88a58, 0xb88a58, 0xd0a470], sm=40, y=-.0); return m


@model
def pencil():  # 길이 116, 오른쪽이 심
    m = Model('pencil', 123, dist=8); m.cull = False; n = 6; m.push(0, 3.4, 0, rz=-math.pi / 2)
    m.lathe([(0, -8), (3.2, -8), (3.6, -7.2), (3.6, 0)], 12, c=0xf0a0a0, sm=60); m.lathe([(3.75, 0), (3.95, .8), (3.75, 1.6), (3.95, 2.4), (3.75, 3.4), (3.95, 4.2), (3.75, 5)], 12, c=0xd0d4d8, mask=METAL); m.lathe([(3.75, 5), (3.75, 52), (3.75, 100)], n, c=[0xf4c430, 0xf4c430], sm=20, jit=.03, mask=GLOSS)
    V, F, C = [], [], []  # 깎은 자리의 물결
    for k in range(12): a = k / 12 * TAU; r = 3.75 if k % 2 == 0 else 3.3; V.append((math.sin(a) * r, 100 if k % 2 == 0 else 97.4, math.cos(a) * r))
    for k in range(12): a = k / 12 * TAU; V.append((math.sin(a) * 1.05, 111, math.cos(a) * 1.05))
    for k in range(12): F.append((k, (k + 1) % 12, 12 + (k + 1) % 12, 12 + k)); C.append(m.jit(0xecc898, .06))
    m.raw(V, F, C, PLAIN, 40); m.lathe([(1.05, 111), (.2, 115), (0, 115.2)], 8, c=0x34343c); m.pop(); m.box(22, .1, 1.4, 60, 6.6, 0, 0x2f6a4a, 0); return m


@model
def leg():  # 탁자 다리 (높이 300)
    m = Model('leg', 125, ground=False, ao=.3); m.push(k=1 / 3); C = 0x8a5630;  # 게임에서 3배
    m.box(36, 60, 36, 0, -60, 0, C, 2, seg=20, bottom=True); m.lathe([(8, -300), (13, -294), (13, -286), (9, -278), (15, -200), (17, -120), (13, -92), (19, -84), (19, -76), (14, -70), (17, -60)], 16, c=C, sm=60, jit=.02); return m


@model
def paw():  # 고양이 앞발 (앞이 +z). 털색 TINT, 발은 흰빛
    m = Model('paw', 127, ground=False, ao=.7, dist=6); m.push(k=.25); bm = bmesh.new()
    def b(x, y, z, r, k=(1, 1, 1)): bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((r * k[0], r * k[1], r * k[2], 1)))
    b(0, 18, 0, 24, (1.05, .72, 1.12)); [b(x, 13, 21 - abs(x) * .35, 8.6, (1, 1.15, 1.25)) for x in (-16, -5.4, 5.4, 16)]; b(0, 23, -16, 16); m.melt(bm, 0xffffff, 1.9, 1100, (1.2, 7), TINT, 80)
    n = 16; prof = []
    for i in range(13): z = -14 - i * 36; prof.append((19.5 + i * .85 - (2.5 if i == 0 else 0), z))
    V, F, C = [], [], []
    for i, (r, z) in enumerate(prof):
        for k in range(n): a = k / n * TAU; V.append((math.sin(a) * r, 22 + (-z) * .13 + math.cos(a) * r, z))
    for i in range(12):
        for k in range(n): q, w = i * n + k, i * n + (k + 1) % n; F.append((q, w, w + n, q + n)); C.append(m.jit(0xffffff if i % 2 else 0xc8c0b8, .03))
    m.raw(V, F, C, TINT, 80); [m.ball(3.3, x, 4.6, 24 - abs(x) * .3, 0xf4a4a4, 8, 5, k=(1, .8, 1.1)) for x in (-16, -5.4, 5.4, 16)]; m.ball(8, 0, 2.6, 4, 0xf4a4a4, 10, 5, k=(1.2, .4, .9)); [m.tube([(x, 8, 30 - abs(x) * .3), (x, 6.6, 34 - abs(x) * .3), (x, 4, 36 - abs(x) * .3)], .9, 0xfaf4ea, 5, r1=.15) for x in (-16, -5.4, 5.4, 16)]; return m


@model
def cookie():
    m = Model('cookie', 129, ground=False, dist=2, ao=.6); m.ico(1, 0, 0, 0, 0xd49a58, 2, .1, k=(1, .62, .9), sm=30); [m.ico(.24, math.sin(k * 2.2) * .6, .45, math.cos(k * 2.2) * .5, 0x5a3420, 1, .1) for k in range(5)]; return m


# ───────── 잡동사니 24개 (바닥 y=0) ─────────
def relic(fn):
    n = 'r_' + fn.__name__[2:]; k = 200 + len(MODELS)
    def make(): m = Model(n, k, dist=5, ao=.8); m.cull = False; fn(m); return m
    MODELS[n] = make; return fn

@relic
def R_eraser(m): m.box(25, 9, 12, 4.6, 0, 0, 0xfafaf6, 1.4, seg=5); m.box(17, 9.7, 12.7, -4, -.0, 0, 0x2f62b8, .5, seg=5); m.box(17.1, 2, 12.8, -4, 3.8, 0, 0xffffff, 0); m.box(17.1, 1.4, 12.8, -4, 1.8, 0, 0x2a2a34, 0); [m.ico(.7, 19 + k * 1.3, .3, -3 + k * 2.6, 0xe8e8e8, 1, .3, k=(1.6, .5, .7)) for k in range(4)]
@relic
def R_clip(m):
    P = []; W1, H1, W2, H2 = 6.5, 13, 4.4, 10
    P += [(4.4, 1.2, 6)] + [(4.4, 1.2, -9)] + [(math.cos(a) * W2 + 0, 1.2, -9 - math.sin(a) * W2) for a in [math.pi * k / 10 for k in range(1, 11)]] + [(-W2, 1.2, 11)] + [((W1 - W2) / 2 - math.cos(a) * (W1 + W2) / 2, 1.2, 11 + math.sin(a) * (W1 + W2) / 2) for a in [math.pi * k / 10 for k in range(1, 11)]] + [(W1, 1.2, -13)] + [((W1 - 6.6) / 2 + math.cos(a) * 6.55, 1.2, -13 - math.sin(a) * 6.55) for a in [math.pi * k / 10 for k in range(1, 11)]] + [(-6.6, 1.2, 7)]
    m.tube(P, 1.1, 0xa8b6c6, 8, METAL, 80)
@relic
def R_pin(m): m.push(0, 0, 0, rz=.0); m.lathe([(0, 0), (.9, 8.6), (3, 8.8), (7, 9), (7.4, 10), (6.4, 11.4), (4.4, 12.4), (3.8, 16), (4.2, 19), (6.2, 20), (6.9, 21), (6.4, 22), (0, 22.4)], 18, c=[0xd0d4da] + [0xe0392c] * 11, mask=GLOSS, sm=60); m.pop()
@relic
def R_tape(m):
    m.lathe([(7.6, 0), (15.4, 0), (15.6, .4), (15.6, 8.4), (15.4, 8.8), (8.2, 8.8), (7.6, 8.8), (7.6, 0)], 32, c=[0xe8cc88, 0xf0d898, 0xf0d898, 0xf0d898, 0xecd08c, 0xc79a62, 0xb0844e], sm=40); [m.torus(r, .08, 0, 8.84, 0, 0xd8b468, 32, 3) for r in (10, 12, 14)]; V = [(14 + k * 1.6, 1.2 + max(0, 2 - k * .3), z) for k in range(5) for z in (4.4, -4.4)]
    m.box(12, 8.4, .35, 6, .2, 15.4, 0xf4e0a8, .05, ry=.06)
@relic
def R_ruler(m):
    m.shade = .15; m.box(47, 1.6, 11, 0, 0, 0, 0xf2cc80, .3); m.shade = 1; m.box(46.4, .2, 1.2, 0, 1.55, 4.6, 0xd8a850, 0); [m.box(.45, .2, 2 if k % 5 else 4.4, -21.6 + k * 1.5, 1.6, -4.6 + (.5 if k % 5 else 1.7), 0x4a3420, 0) for k in range(30)]; m.lathe([(1.5, 0), (0, .05)], 10, 20.8, 1.62, 1, 0x7a5230)
@relic
def R_sharp(m): m.box(14, 10, 10, 0, 0, 0, 0x3ab090, 1.6, top=.82, topz=.9, seg=4); m.box(10.6, .6, 6.4, 0, 9.8, 0, 0xc8ccd4, .15, mask=METAL, rz=-.05); m.box(9, .3, 1.6, .4, 10.4, -.6, 0xeef2f6, .05, mask=METAL, rz=-.05); m.lathe([(1.1, 0), (1.2, .5), (0, .7)], 8, -1, 10.4, 1, 0x9aa0aa, METAL); m.lathe([(3.2, 0), (3, .3), (0, .1)], 14, 6.6, 5, 0, [0x2a8a70, 0x12201e], rz=-math.pi / 2 + .12); [m.tube([(9 + math.cos(k) * 1, .3 + k * .1, 5 + math.sin(k) * 2), (11 + k, .8, 6), (12, .4 + k * .3, 8 + k)], .5, 0xf0d0a0, 4) for k in range(3)]
@relic
def R_candy(m):
    m.shade = .35; m.ball(7.6, 0, 7, 0, 0xf27aa0, 20, 12, GLOSS); m.shade = 1; [m.tube([(math.sin(t * 1.4 + a) * 7.72 * math.sin(t), 7 + 7.72 * math.cos(t), math.cos(t * 1.4 + a) * 7.72 * math.sin(t)) for t in [math.pi * (.08 + .84 * k / 10) for k in range(11)]], .55, 0xffffff, 4, GLOSS) for a in [k * TAU / 5 for k in range(5)]]
    for q in (-1, 1):
        V, F, C = [], [], []; n = 14
        for k in range(n): a = k / n * TAU; V.append((q * 7.2, 7 + math.cos(a) * 1.3, math.sin(a) * 1.3))
        for k in range(n): a = k / n * TAU; r = 5.6 if k % 2 else 4.4; V.append((q * (14.6 if k % 2 else 13.2), 7 + math.cos(a) * r, math.sin(a) * r))
        for k in range(n): f = (k, (k + 1) % n, n + (k + 1) % n, n + k); F += [f, f[::-1]]; C += [0xf8a0bc if k % 2 else 0xe86a90] * 2
        m.raw(V, F, C, PLAIN, 0)
@relic
def R_almond(m):
    n = 22; V, F, C = [], [], []
    for i in range(13):
        t = i / 12; r = 7.4 * math.sin(math.pi * t ** .82) ** .8; x = -12.4 + 25 * t
        for k in range(n): a = k / n * TAU; q = r * (1 if k % 2 else .93); V.append((x, 4.4 + math.cos(a) * q * .62, math.sin(a) * q))
    for i in range(12):
        for k in range(n): a, b = i * n + k, i * n + (k + 1) % n; F.append((a, b, b + n, a + n)); C.append(m.jit(0xb06c34 if k % 2 else 0x9a5a28, .07))
    m.raw(V, F, C, PLAIN, 40)
@relic
def R_choco(m):
    m.box(25, 3, 19, 0, 0, 0, 0x5a3018, .4, seg=6)
    for x in (-8, 0, 8):
        for z in (-4.6, 4.6):
            if x > 0 and z > 0: m.box(4, 1.6, 7.6, x - 1.6, 2.8, z, 0x6b3a1e, .5, mask=GLOSS, top=.7); continue
            m.box(7.2, 2.8, 8.2, x, 2.8, z, 0x6b3a1e, .5, top=.8, topz=.82, mask=GLOSS); m.box(4, .4, 5, x, 5.5, z, 0x7c4626, .15, mask=GLOSS)
    m.box(10, 3.6, 19.8, -8, -.0, 0, 0xd8dce2, .1, mask=METAL); m.box(9, 3.9, 20, -9.4, 0, 0, 0xc4392f, .1); [m.ico(.8, 13 + k, .4, 6 + k * 1.6, 0x5a3018, 1, .2) for k in range(3)]
@relic
def R_gum(m): m.blob([(0, 2, 0, 6), (4, 1.4, 2, 3.6), (-4, 1.6, -1, 3.6)], 0xf06a9c, .8, 220, (.8, 3), GLOSS, 60, flat=0); m.ball(8.4, 0, 11, 0, 0xffa0c4, 20, 12, GLOSS); m.lathe([(2.6, 2.4), (1.4, 3.6), (2.2, 4.6)], 12, c=0xff8fb8, mask=GLOSS); m.ball(1.8, -3.4, 15.4, 6, 0xffe4ee, 8, 5, GLOSS, k=(1.2, .8, .4))
@relic
def R_macaron(m):
    C = 0xa8dcb0; m.lathe([(7.6, 0), (9, .8), (9.4, 3.4), (9.2, 4.2)], 24, c=C, sm=70); m.lathe([(9.3, 4), (9.9, 4.4), (9.7, 5)], 24, c=mixc(C, 0xffffff, .3), wob=.05); m.lathe([(9, 4.6), (9.7, 5.4), (9.7, 6.6), (9, 7.4)], 24, c=0xffd9a8, sm=80); m.lathe([(9.7, 7), (9.9, 7.6), (9.3, 8)], 24, c=mixc(C, 0xffffff, .3), wob=.05); m.lathe([(9.2, 7.8), (9.4, 8.6), (8.6, 11), (6, 13), (3, 13.8), (0, 14)], 24, c=C, sm=80); [m.ball(.35, math.sin(k * 2.4) * k * .9, 13.6 - k * k * .06, math.cos(k * 2.4) * k * .9, 0xffffff, 5, 3) for k in range(1, 7)]
@relic
def R_chip(m):
    n, r = 28, 5; V, F, C = [(0, 4, 0), (0, 3.6, 0)], [], []; f = lambda x, z: 4 + x * x * 6 - z * z * 3
    for i in range(1, r + 1):
        for k in range(n): a = k / n * TAU; q = i / r; w = 1 + (.04 * math.sin(k * 2.7) if i == r else 0); x, z = math.sin(a) * q * w, math.cos(a) * q * w; y = f(x, z) + math.sin(x * 26) * .28; V += [(x * 13, y, z * 10), (x * 13, y - .4, z * 10)]
    at = lambda i, k, s: 2 + ((i - 1) * n + k % n) * 2 + s
    for k in range(n):
        F += [(0, at(1, k, 0), at(1, k + 1, 0)), (1, at(1, k + 1, 1), at(1, k, 1))]; C += [0xf6d070] * 2
        for i in range(1, r): c = m.jit(mixc(0xf6d070, 0xd8962c, (i / r) ** 3 * .7), .06); F += [(at(i, k, 0), at(i + 1, k, 0), at(i + 1, k + 1, 0), at(i, k + 1, 0)), (at(i, k + 1, 1), at(i + 1, k + 1, 1), at(i + 1, k, 1), at(i, k, 1))]; C += [c, c]
        F.append((at(r, k, 1), at(r, k + 1, 1), at(r, k + 1, 0), at(r, k, 0))); C.append(0xc8842a)
    m.raw(V, F, C, PLAIN, 60)
@relic
def R_button(m): m.lathe([(10.4, 0), (11.6, .8), (11.8, 2.6), (11, 3.6), (9.8, 3.4), (8.8, 2.4), (0, 2.2)], 32, c=0x3d6fb8, mask=GLOSS, sm=60); [m.lathe([(1.5, 2.3), (1.4, 1.9), (0, 1.9)], 10, x, 0.06, z, 0x162440) for x in (-3, 3) for z in (-3, 3)]; [m.torus(1.6, .3, x, 2.3, z, 0x5a8ad0, 10, 4, GLOSS) for x in (-3, 3) for z in (-3, 3)]; m.tube([(-3, 2.4, -3), (0, 3.4, 0), (3, 2.4, 3)], .5, 0xf4ead4, 5); m.tube([(3, 2.4, -3), (0, 3.9, 0), (-3, 2.4, 3)], .5, 0xf4ead4, 5)
@relic
def R_key(m):
    C = 0xd8b04a; [m.torus(4.4, 1.3, -13 + math.cos(a) * 4.6, 2, math.sin(a) * 4.6, C, 16, 7, METAL) for a in (math.pi, 1.05, -1.05)]; m.cyl(1.5, 1.5, 27, -7, 2, 0, C, 10, mask=METAL, rz=-math.pi / 2); [m.lathe([(2.2, 0), (2.4, .5), (2.2, 1)], 10, x, 2, 0, C, METAL, rz=-math.pi / 2) for x in (-6, -4, 17)]; m.box(2.6, 2, 6.4, 17, 1, 4, C, .3, mask=METAL); m.box(2.6, 2, 5, 12, 1, 3.4, C, .3, mask=METAL); m.box(1.4, 2, 2, 14.6, 1, 2.4, C, .3, mask=METAL); m.ball(1.6, 20, 2, 0, C, 9, 6, METAL)
@relic
def R_won(m):
    C = 0xb8c0c8; m.lathe([(11.8, 0), (12.2, .3), (12.2, 2), (11.8, 2.4), (10.8, 2.4), (10.6, 2), (0, 2)], 40, c=[C, C, C, 0xd8dee4, C, 0xccd4da], mask=METAL, sm=40); [m.push(0, 0, 0, ry=k / 40 * TAU) and (m.box(.7, 1.8, .3, 0, .3, 12.15, 0x98a0a8, 0, mask=METAL), m.pop()) for k in range(40)]; m.blob([(0, 2.6, -2.4, 3), (0, 2.4, 2, 4, (1.2, .6, .8)), (0, 2.6, -4, 2.6, (1.6, .4, .5))], 0xd8dee4, .5, 260, mask=METAL, sm=70, flat=2); [m.ball(.4, math.sin(k / 20 * TAU) * 9.4, 2.1, math.cos(k / 20 * TAU) * 9.4, 0xe0e6ea, 5, 3, METAL) for k in range(20)]
@relic
def R_cell(m): m.push(0, 5.5, 0, rz=-math.pi / 2); m.lathe([(0, -10), (4.6, -10), (5.4, -9.4), (5.4, 3), (5.45, 3), (5.45, 9), (4.8, 9.8), (2, 9.9), (1.9, 11.6), (1.6, 12), (0, 12)], 22, c=[0xc8ccd2, 0x2a2a30, 0x2a2a30, 0xe09a34, 0xe09a34, 0xe09a34, 0xc8ccd2, 0xd8dce2, 0xd8dce2, 0xd8dce2], mask=METAL, sm=50); m.pop(); m.box(1.2, 1, 5.4, 6, 10.4, 0, 0xffffff, .05); m.box(2.2, .2, .7, -5, 10.75, 0, 0xffffff, 0)
@relic
def R_tie(m):
    P = [(math.sin(a) * (10 + .5 * math.sin(a * 9)), 2.2 + .4 * math.sin(a * 11), math.cos(a) * (10 + .5 * math.sin(a * 9))) for a in [k / 44 * TAU for k in range(45)]]; m.tube(P, 2, 0x7a48a0, 8, caps=False, sm=80); [m.torus(2.05, .16, *P[k], 0x5a3080, 9, 3, ry=k / 44 * TAU + math.pi / 2, rx=math.pi / 2) for k in range(0, 44, 2)]
    m.push(10.6, 4, 0, ry=.3); m.ball(2.2, 0, 1, 0, 0xffd24a, 10, 7, GLOSS); [m.ball(2.6, math.cos(a) * 3, 1, math.sin(a) * 3, 0xff8ab0, 8, 5, k=(1, .5, 1)) for a in [k * TAU / 5 for k in range(5)]]; m.pop()
@relic
def R_cap(m):
    n = 42; prof = [(11, 0), (10.6, 1.6), (9.8, 3.6), (9, 4.9), (7.6, 5.3)]; V, F = [], []
    for i, (r, y) in enumerate(prof):
        for k in range(n): a = k / n * TAU; q = r * (1 + (.07 if k % 2 else -.02) * max(0, 1 - i / 2.6)); V.append((math.sin(a) * q, y, math.cos(a) * q))
    for i in range(4):
        for k in range(n): a, b = i * n + k, i * n + (k + 1) % n; F.append((a, b, b + n, a + n))
    m.raw(V, F, 0xd03c30, METAL, 60); m.lathe([(7.7, 5.28), (0, 5.4)], 42, c=0xd8463a, mask=METAL); m.lathe([(5.6, 5.36), (5.4, 5.5), (0, 5.55)], 24, c=0xfff4e0); m.box(5, .12, 1.6, 0, 5.52, 0, 0xd03c30, 0); m.box(1.6, .12, 5, 0, 5.53, 0, 0xd03c30, 0)
@relic
def R_brick(m): C = 0xe8b820; m.shade = .45; m.box(26, 9.6, 13, 0, 0, 0, C, .35, seg=5, mask=GLOSS); m.shade = 1; [m.lathe([(2.2, 0), (2.2, 1.7), (2, 2), (0, 2)], 16, -9.6 + x * 6.4, 9.5, z, C, GLOSS, 40) for x in range(4) for z in (-3.2, 3.2)]
@relic
def R_duck(m):
    C = 0xffd030; m.blob([(-1, 6, 0, 8, (1.35, .8, 1.05)), (-9.4, 9, 0, 3.6), (-12, 11.6, 0, 1.8), (6, 11, 0, 4.4), (6.4, 16.6, 0, 6)], C, .6, 900, mask=GLOSS, sm=80, flat=0); m.push(12, 15.6, 0); m.ball(2.6, 0, 0, 0, 0xf08020, 10, 6, GLOSS, k=(1.4, .45, 1.05)); m.ball(2.2, -.4, -1, 0, 0xe07018, 10, 6, GLOSS, k=(1.2, .4, .9)); m.pop()
    for q in (-1, 1): m.ball(1.15, 10.6, 18.6, q * 3.1, 0x1a1a1a, 8, 6, GLOSS); m.ball(.36, 11.5, 19.1, q * 3.3, 0xffffff, 5, 3, GLOW); m.ball(3.6, -2.6, 8, q * 7.4, 0xffc420, 10, 6, GLOSS, k=(1.6, .85, .45), rz=q * 0)
@relic
def R_pawn(m): m.lathe([(8, 0), (8.6, .6), (8.6, 2.2), (7.6, 3.2), (7.8, 4), (6.4, 5.2), (4, 7.4), (3, 11), (2.7, 15), (4.6, 15.8), (5, 16.6), (4.4, 17.4), (2.8, 17.8), (4.4, 19), (5.2, 21.4), (4.6, 24), (2.8, 25.9), (0, 26.6)], 24, c=0x4a3228, mask=GLOSS, sm=50)
@relic
def R_domino(m):
    m.shade = .25; m.box(12, 24, 4.4, 0, 0, 0, 0xfaf6ea, .8, seg=5, mask=GLOSS); m.shade = 1; m.box(12.1, 24.1, 1, 0, 0, -1.8, 0x2a2220, .5); m.box(9.6, .5, .3, 0, 11.8, 2.15, 0x2a2220, 0); m.ball(.7, 0, 12, 2.2, GOLD, 8, 5, METAL, k=(1, 1, .5)); [m.lathe([(1.35, .2), (0, .22)], 12, x, y, 2.06, 0x2a2220, rx=math.pi / 2) for x, y in ((0, 18), (-3, 8.8), (3, 3.6), (-3, 3.6), (3, 8.8))]
@relic
def R_marble(m):
    m.shade = .3; m.ball(9, 0, 9, 0, 0x7ccaee, 24, 16, GLOSS); m.shade = 1
    for q, c in ((0, 0xf07a4a), (2.1, 0xffe07a), (4.2, 0xffffff)): m.tube([(math.sin(t * 1.5 + q) * 8.98 * math.sin(t), 9 + 8.98 * math.cos(t), math.cos(t * 1.5 + q) * 8.98 * math.sin(t)) for t in [math.pi * (.1 + .8 * k / 14) for k in range(15)]], .75, c, 4, GLOSS, 80, r1=.3)
@relic
def R_robot(m):
    C, D = 0x8ab8c4, 0x4a6470; m.box(12, 11, 9, 0, 6, 0, C, .8, seg=4); m.box(9.4, 7.4, 8, 0, 18, 0, C, .8, seg=4); m.cyl(2, 2, 1.4, 0, 16.8, 0, D, 10); m.box(7, 4.6, .4, 0, 10.4, 4.5, 0xe8dcc0, .15); m.lathe([(1.3, 0), (0, .3)], 10, -1.6, 12.6, 4.7, 0xe4573d, GLOW, rx=math.pi / 2); m.box(2.6, .5, .3, 1.6, 12.4, 4.8, D, 0); m.box(5, .5, .3, 0, 11.2, 4.8, D, 0)
    for q in (-1, 1): m.box(3.8, 2.4, 6.4, q * 3.2, 0, .6, D, .5); m.box(2.6, 4.4, 3, q * 3.2, 2.2, 0, 0x6a8490, .3); m.ball(1.8, q * 7, 15, 0, D, 8, 6); m.box(2.2, 6.4, 2.6, q * 7.6, 8, 0, 0x6a8490, .4, rz=q * .08); m.torus(1.5, .6, q * 7.9, 6.6, 0, D, 10, 5, rx=math.pi / 2, a0=.7, a1=5.6); m.lathe([(1.9, 0), (1.9, .5), (1.5, .6), (0, .7)], 12, q * 2.2, 22.2, 3.9, [D, D, 0xffe070], PLAIN, rx=math.pi / 2); m.ball(1.25, q * 2.2, 22.2, 4.4, 0xffe070, 8, 5, GLOW, k=(1, 1, .4)); m.lathe([(1.4, 0), (1, 1), (0, 1.1)], 8, q * 4.6, 21.6, 0, D, rz=-q * math.pi / 2)
    [m.box(.7, 1, .3, -1.8 + k * 1.2, 18.9, 4, D, 0) for k in range(4)]; m.rod((0, 25, 0), (0, 28, 0), .35, D, 5); m.ball(1.3, 0, 28.8, 0, 0xff5a3a, 8, 6, GLOW); m.push(-6.4, 10, -5); m.torus(2, .5, 0, 0, 0, GOLD, 12, 5, METAL, rx=0) ; m.pop()


import folk  # noqa: E402,F401  사람과 동물
