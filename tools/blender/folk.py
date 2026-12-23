"""사람·동물 인형. 조각마다 번호(tag)가 붙고, 팔다리·표정·모자는 js/folk.js 가 GPU에서 움직이고 감춘다.
앞은 +z. 색 자리(mask): 0 그대로 1 옷 2 살 3 머리칼 4 바지 5 모자 7 눈빛(늑대)"""
import math
from kit import *
from models import MODELS

SELF, TUNIC, SKIN, HAIR, PANTS, HAT, _, EYE = range(8)
(TORSO, HEAD, ARML, ARMR, LEGL, LEGR, EYES, SMILE, OH, BLUSH, CAP, LONG, BUN, CURL, BEARD, STRAW, PARTY, TOPHAT, AXE, HAMMER,
 LOGS, STONE, BASKET, MASK, CHAR, STARS, SKIRT, SACK, TUFT, SCARF) = range(30)
EXTRA = {CURL, STRAW, PARTY, TOPHAT, AXE, HAMMER, LOGS, STONE, BASKET, MASK, CHAR, STARS, SACK}
HY = 12.7  # 머리 가운데 높이


def shell(m, r, keep, c=0xffffff, mask=HAIR, n=12, rows=8, k=(1, 1, 1), drop=1.0, tuck=.95, y=HY, sm=60, bump=0):
    """머리를 감싸는 껍질 (머리칼·수염). keep(옆각, 위각) 인 면만 남기고 가장자리는 머리 속으로 말아 넣는다"""
    P = lambda i, j: (j / n * TAU, -math.pi / 2 + math.pi * i / rows)
    kept = {(i, j) for i in range(rows) for j in range(n) if keep(abs(math.remainder((j + .5) / n * TAU, TAU)), -math.pi / 2 + math.pi * (i + .5) / rows)}
    V, F, C, ids = [], [], [], {}
    def vid(i, j):
        j %= n; key = (i, 0 if i in (0, rows) else j)
        if key not in ids:
            a, b = P(i, j); near = [(q, w % n) for q in (i - 1, i) for w in (j - 1, j) if 0 <= q < rows]; edge = any(q not in kept for q in near) and i not in (0, rows)
            q = r * (tuck if edge else 1 + (bump if (i + j) % 2 else 0)); sy = math.sin(b) * (drop if b < 0 else 1); ids[key] = len(V); V.append((math.sin(a) * math.cos(b) * q * k[0], y + sy * q * k[1], math.cos(a) * math.cos(b) * q * k[2]))
        return ids[key]
    for i, j in sorted(kept):
        f = []
        for t in (vid(i, j), vid(i, j + 1), vid(i + 1, j + 1), vid(i + 1, j)):
            if t not in f: f.append(t)
        F.append(tuple(f)); C.append(c if mask != HAIR else 0xececec if i == rows - 3 else 0xd2d2d2 if i >= rows - 2 else 0xc6c6c6)  # 머리에 도는 윤기 띠
    m.raw(V, F, C, mask, sm)


def person(lo):
    m = Model('folk_lo' if lo else 'folk', 21, dist=5, ao=.85); m.cull = False; m.solid = {TORSO, HEAD, ARML, ARMR, LEGL, LEGR, CAP}; m.push(k=1.35)
    n, q = (6, 4) if lo else (9, 5); BELT, BOOT, GOLDEN = 0x5a3a22, 0x4a3222, 0xf0c050
    def T(t): m.tag = t; m.part('x' if t in EXTRA else 'main')  # x: 가끔만 보이는 것들. 가진 사람만 따로 그린다
    # 다리와 신발
    for t, s in ((LEGL, -1), (LEGR, 1)):
        T(t); m.lathe([(.95, .9), (1.02, 2.4), (1.1, 4.8)], q, s * 1.22, 0, 0, 0xffffff, PANTS, 80)
        if lo: m.box(1.9, 1.5, 2.8, s * 1.26, 0, .35, BOOT, 0)
        else: m.ball(1.3, s * 1.26, .75, .45, BOOT, 6, 3, k=(.85, .8, 1.3)); m.lathe([(1.2, 1.1), (1.22, 2.1), (.9, 2.15)], q, s * 1.22, 0, 0, 0x5e4230, SELF, 60)
    # 몸통: 아래로 퍼지는 저고리
    T(TORSO); m.lathe([(2.2, 3.6), (2.95, 3.5), (2.62, 5.4)] + ([] if lo else [(2.45, 6.4)]) + [(2.3, 7.6), (1.95, 9.1), (.9, 9.9)], n, c=0xffffff, mask=TUNIC, sm=70, sz=.8)
    m.lathe([(2.72, 5.2), (2.78, 5.35), (2.7, 6.1), (2.4, 6.2)], n, c=BELT, sm=40, sz=.82)
    if not lo:
        m.lathe([(3.02, 3.48), (2.98, 4.0)], n, c=0xd0c8bc, mask=TUNIC, sm=60, sz=.8); m.box(1.15, 1, .4, 0, 5.2, 2.12, GOLDEN, 0); m.box(.5, 2.7, .3, 0, 6.3, 1.82, 0xe8e0d4, 0, rx=-.11, mask=TUNIC)
        m.lathe([(1.5, 9.2), (1.72, 9.5), (1.3, 10)], n, c=0xf4ece0, sm=60, sz=.9)
    # 팔
    for t, s in ((ARML, -1), (ARMR, 1)):
        T(t); a, e, h = (s * 2.2, 8.9, 0), (s * 3.05, 6.5, .1), (s * 3.35, 5.1, .25)
        m.tube([a, e], .92, 0xffffff, q, TUNIC, 80, True, r1=.98); m.tube([e, h], .6, 0xffffff, 5 if lo else 6, SKIN, 80, False, r1=.55); m.ball(.85, h[0], h[1] - .35, h[2], 0xffffff, 5 if lo else 6, 3 if lo else 4, SKIN)
        if not lo: m.ball(.98, *a, 0xffffff, 6, 3, TUNIC)
    # 머리: 얼굴은 하늘을 살짝 본다
    T(HEAD); m.ball(3.3, 0, HY, 0, 0xffffff, 8 if lo else 11, 5 if lo else 7, SKIN, k=(1, .97, .96))
    if not lo:
        for s in (-1, 1): m.ball(.72, s * 3.2, HY - .25, -.1, 0xfff0ea, 5, 3, SKIN, k=(.6, 1, .85))
        m.ball(.42, 0, HY - .55, 3.2, 0xfff0e6, 5, 3, SKIN)
    def on(az, la, r=3.3): return math.sin(az) * math.cos(la) * r, HY + math.sin(la) * r * .97, math.cos(az) * math.cos(la) * r * .96
    def spot(az, la, w, h, c, r=3.36, k=8, mask=SELF, tilt=0):  # 얼굴에 붙은 얇은 점
        V = [on(az, la, r + .07)]; V += [on(az + math.sin(i / k * TAU) * w, la + math.cos(i / k * TAU) * h + math.sin(i / k * TAU) * tilt, r) for i in range(k)]
        m.raw(V, [(0, (i + 1) % k + 1, i + 1) for i in range(k)], c, mask, 0, ao=0)
    k = 5 if lo else 9
    T(EYES)
    for s in (-1, 1):
        spot(s * .40, .02, .135, .20, 0x241a18, 3.38, k)
        if not lo: spot(s * .40 + .045, .10, .045, .06, 0xffffff, 3.47, 5)
    if not lo:
        T(HEAD); [spot(s * .43, .37, .14, .032, 0xffffff, 3.4, 6, HAIR, tilt=-s * .03) for s in (-1, 1)]
    T(SMILE); V = []; N = 3 if lo else 5
    for i in range(N + 1): u = -1 + 2 * i / N; az = u * .19; la = -.40 + u * u * .085; w = .034 * (1 - u * u * .7); V += [on(az, la - w, 3.42), on(az, la + w, 3.42)]
    m.raw(V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(N)], 0x7a3a30, SELF, 0, ao=0)
    T(BLUSH); [spot(s * .66, -.22, .13, .085, 0xf08a86, 3.37, 7) for s in (-1, 1)]
    T(OH); spot(0, -.40, .10, .14, 0x5a2420, 3.42, 5 if lo else 8)
    # 머리칼 모양들
    hn, hr = (8, 6) if lo else (12, 9)
    T(CAP); shell(m, 3.62, lambda a, b: b > (.66 if a < .8 else .1 if a < 1.35 else -.35), n=hn, rows=hr, bump=0 if lo else .012)
    T(LONG); shell(m, 3.72, lambda a, b: -1.0 < b < .35 and a > 1.45, n=hn, rows=hr, drop=1.35, tuck=.93)
    T(BUN); m.ball(1.35, 0, HY + 3.9, -.9, 0xffffff, q + 1, 3 if lo else 4, HAIR, k=(1, .95, 1)); m.lathe([(1.05, 0), (.95, .5)], q, 0, HY + 2.95, -.75, 0xd8433a, SELF, 50, rx=-.2)
    T(CURL); [m.ball(1.3 if i else 1.5, math.sin(a) * w, HY + h, math.cos(a) * w - .4, 0xffffff, 5 if lo else 7, 3 if lo else 4, HAIR, sm=60) for i, (a, w, h) in enumerate(((0, 0, 3.3), (.9, 2.5, 2.1), (-.9, 2.5, 2.1), (2.1, 2.6, 1.7), (-2.1, 2.6, 1.7), (3.14, 2.4, 2.3)))]
    T(TUFT); [m.cone(.6, 2, x, HY + 3.0, -.2, 0xffffff, 4 if lo else 5, mask=HAIR, rz=z, rx=-.1, sm=60) for x, z in ((-.55, .45), (.1, -.05), (.7, -.5))]
    T(BEARD); shell(m, 3.62, lambda a, b: a < 1.25 and (-1.1 < b < -.62 or (a > .62 and -.7 < b < -.12)), n=hn, rows=hr, drop=1.12, tuck=.94)
    # 모자
    T(STRAW); m.lathe([(5.3, 1.35), (5.2, 1.6), (3.3, 2.3), (3.1, 3.9), (2.2, 4.7), (0, 4.9)], 8 if lo else 14, 0, HY - .2, -.2, 0xe2b95c, SELF, 45, rx=-.1, jit=0 if lo else .06); m.lathe([(3.42, 2.3), (3.32, 3.1)], 8 if lo else 14, 0, HY - .2, -.2, 0xffffff, HAT, 60, rx=-.1)
    T(PARTY); m.lathe([(2.7, 0), (1.35, 3.3), (0, 6.4)], 7 if lo else 12, 0, HY + 1.9, 0, 0xffffff, HAT, 80); m.ball(.85, 0, HY + 8.3, 0, 0xffffff, 6, 4, SELF); m.lathe([(2.72, 0), (3.1, .3), (2.6, .8)], 7 if lo else 12, 0, HY + 1.7, 0, 0xffffff, SELF, 60)
    T(TOPHAT); m.lathe([(4.1, 0), (4.1, .35), (2.6, .5), (2.45, 4.4), (2.7, 4.9), (0, 5)], 8 if lo else 14, 0, HY + 2, 0, 0x33333c, SELF, 40); m.lathe([(2.68, .5), (2.62, 1.4)], 8 if lo else 14, 0, HY + 2, 0, 0xffffff, HAT, 60)
    # 손에 든 것 (오른손)
    hx, hy, hz = 3.35, 4.75, .25
    T(AXE); m.rod((hx, hy - .2, hz - 1.6), (hx, hy + .1, hz + 5), .3, 0x8a5e38, 4); m.box(.5, 2.4, 1.6, hx, hy - 2, hz + 4.3, 0xb8bcc6, 0, topz=.7)
    T(HAMMER); m.rod((hx, hy - .2, hz - 1.4), (hx, hy + .1, hz + 4), .3, 0x8a5e38, 4); m.box(1.3, 2.8, 1.3, hx, hy - 1.4, hz + 3.6, 0x8a8e98, 0 if lo else .15)
    # 머리에 인 짐
    T(LOGS); [m.rod((-4.4 + a, HY + 4.4 + b, c_), (4.4 + a, HY + 4.4 + b, c_), 1.05, col, 5 if lo else 7) for a, b, c_, col in ((.3, 0, -.9, 0x8a5c34), (-.4, 0, 1.1, 0x9a6a3e), (0, 1.75, .1, 0x7e5230))]
    T(STONE); m.ico(3.1, 0, HY + 5.3, 0, 0xa8a49a, 1, .1, (1.15, .72, .95), sm=0)
    T(BASKET); m.lathe([(2.2, 0), (3.2, 2.1), (3.4, 2.2), (3, 2.3), (2.6, 1.6), (0, 1.6)], 7 if lo else 12, 0, HY + 3.2, 0, 0xb8864a, SELF, 45); [m.ball(1.15, x, HY + 5.4, z, c, 5 if lo else 7, 3 if lo else 4) for x, z, c in ((-1.2, .4, 0xe04a3a), (1.1, .7, 0xf0b030), (.1, -1.1, 0x7ab648))]
    # 도둑·그을음·별·치마·보따리·목도리
    T(MASK); shell(m, 3.46, lambda a, b: -.12 < b < .32, 0x26222a, SELF, n=hn, rows=hr * 2, tuck=1.0)
    T(CHAR); [m.cone(.42, 2.6, math.sin(a) * w, HY + 2.8 - w * .3, math.cos(a) * w, 0x1c1a1a, 4, rx=math.cos(a) * w * .3, rz=-math.sin(a) * w * .3) for a, w in ((0, 0), (.6, 1.7), (1.9, 1.7), (3.1, 1.7), (4.4, 1.7), (5.5, 1.7))]
    T(STARS)
    for i in range(3):
        a = i * TAU / 3; x, z = math.sin(a) * 4.6, math.cos(a) * 4.6; V = [(x, HY + 4.2, z + .35), (x, HY + 4.2, z - .35)] + [(x + math.sin(t * TAU / 10) * (1.25 if t % 2 == 0 else .55), HY + 4.2 + math.cos(t * TAU / 10) * (1.25 if t % 2 == 0 else .55), z) for t in range(10)]
        m.raw(V, [(0, 2 + (t + 1) % 10, 2 + t) for t in range(10)] + [(1, 2 + t, 2 + (t + 1) % 10) for t in range(10)], 0xffd34a, SELF, 0)
    T(SKIRT); m.lathe([(2, 1.6), (3.25, 1.5), (3.1, 2.6), (2.66, 5.3)], n, c=[0xb8b0a8, 0xd8d0c8, 0xffffff], mask=TUNIC, sm=70, sz=.88)
    T(SACK); m.ball(2.3, .3, 7.2, -3, 0xb89468, 6 if lo else 9, 4 if lo else 6, k=(1, 1.1, .85)); m.cone(.8, 1.4, .3, 9.3, -2.7, 0xa07e54, 5)
    T(SCARF); m.lathe([(1.9, 9.1), (2.35, 9.5), (2.3, 10.2), (1.7, 10.5)], n, c=0xffffff, mask=HAT, sm=70, sz=.95); m.box(1.1, 3, .5, 1.1, 6.6, 1.95, 0xffffff, 0 if lo else .15, rx=-.12, rz=.12, mask=HAT)
    return m


def person_far():  # 전체 보기에서만 쓰는 아주 가벼운 사람. 폰에서 열 몇 픽셀이라 실루엣과 색만 남긴다
    m = Model('folk_far', 21, dist=5, ao=.85); m.cull = False; m.solid = {TORSO, HEAD, ARML, ARMR, LEGL, LEGR, CAP}; m.push(k=1.35)
    def T(t): m.tag = t; m.part('main')
    for t, s in ((LEGL, -1), (LEGR, 1)): T(t); m.lathe([(1.25, .1), (1.1, 4.8)], 3, s * 1.24, 0, .1, 0xffffff, PANTS, 80)
    T(TORSO); m.lathe([(2.95, 3.5), (2.5, 6.4), (1.0, 9.9)], 6, c=0xffffff, mask=TUNIC, sm=70, sz=.8)
    for t, s in ((ARML, -1), (ARMR, 1)): T(t); m.tube([(s * 2.2, 8.9, 0), (s * 3.05, 6.4, .1)], .95, 0xffffff, 3, TUNIC, 80, False, r1=1.0); m.tube([(s * 3.05, 6.4, .1), (s * 3.38, 4.4, .25)], .78, 0xffffff, 3, SKIN, 80, False, r1=.7)
    T(HEAD); m.ball(3.3, 0, HY, 0, 0xffffff, 7, 4, SKIN, k=(1, .97, .96))
    T(CAP); shell(m, 3.66, lambda a, b: b > (.5 if a < .8 else .1 if a < 1.35 else -.4), n=7, rows=5)
    T(BUN); m.ball(1.35, 0, HY + 3.9, -.9, 0xffffff, 4, 3, HAIR)
    T(SKIRT); m.lathe([(3.25, 1.5), (2.7, 5.3)], 6, c=0xffffff, mask=TUNIC, sm=70, sz=.88)
    return m


for w_ in (0, 1): MODELS['folk_lo' if w_ else 'folk'] = lambda w=w_: person(w)


def legs(m, xs, zs, r, h, c, foot, q=5, up=1.15):
    for t, x, z in ((ARML, -xs, zs), (ARMR, xs, zs), (LEGL, -xs, -zs), (LEGR, xs, -zs)):
        m.tag = t; m.lathe([(r * .8, 0), (r * .78, h * .5), (r * 1.15, h * up)], q, x, 0, z, c, SELF, 80); m.box(r * 2.1, r * 1.3, r * 2.4, x, 0, z + r * .3, foot, 0 if r < .7 else .15)


def sheep():
    m = Model('sheep', 33, dist=5, ao=.9); m.cull = False; m.solid = {0, 1, 2, 3, 4, 5}; m.push(k=1.35)
    legs(m, 1.6, 2.1, .68, 3, 0x5a4e4a, 0x2e2624, up=1.75); m.tag = TORSO
    m.puffs([(0, 5.4, -.2, 3.1), (0, 5.8, 2.1, 2.6), (0, 5.5, -2.7, 2.7), (-1.5, 6.6, .5, 2.2), (1.5, 6.6, -.7, 2.2), (0, 7.3, .3, 2.1)], 0xcfc6ba, 0xfffdf6, SELF, .05, 40); m.ball(1, 0, 6, -5.2, 0xf6f0e6, 6, 4)
    m.tag = HEAD; m.ball(1.75, 0, 7.5, 5.3, 0x4a403e, 9, 7, k=(.92, .95, 1.25)); m.ball(1.55, 0, 9, 4.3, 0xfaf6ee, 7, 5, sm=40)
    for s in (-1, 1): m.ball(1, s * 2.1, 7.9, 4.7, 0x5a4c48, 6, 4, k=(1.2, .45, .7), rz=-s * .3)
    m.tag = EYES
    for s in (-1, 1): m.ball(.5, s * 1.1, 8.2, 6.6, 0xffffff, 6, 4); m.ball(.27, s * 1.18, 8.25, 7.02, 0x1a1414, 5, 3)
    m.tag = STARS; [m.ico(.8, math.sin(a) * 3.4, 12, 5 + math.cos(a) * 3.4, 0xffd34a, 0, 0) for a in (0, 2.1, 4.2)]
    return m


def wolf():
    m = Model('wolf', 34, dist=5, ao=.9); m.cull = False; m.solid = {0, 1, 2, 3, 4, 5}; m.push(k=1.35); C, D, L = 0x7e838f, 0x5a5e6a, 0xc8cad0
    legs(m, 1.45, 3.1, .78, 4.2, C, D); m.tag = TORSO
    m.lathe([(0, -5.2), (1.5, -4.9), (2.2, -3.4), (1.95, -.8), (2.3, 1.4), (2.7, 3.2), (2.2, 4.8), (1.2, 5.6)], 10, 0, 6, 0, [C, C, C, C, C, C, L], SELF, 80, rx=math.pi / 2, sx=.95, sz=1.05)
    m.lathe([(1.9, 0), (3.15, .5), (2.9, 1.5), (2.2, 2.6)], 10, 0, 7, 2.6, [0x9a9ea8, C, C], SELF, 0, rx=math.pi / 2 - .35, wob=.1)  # 목털
    m.lathe([(1.15, -5), (1.25, -2.6), (1.2, .2), (.9, 2.2)], 7, 0, 7.15, 0, D, SELF, 80, rx=math.pi / 2, sz=1.05)  # 등줄기
    m.lathe([(.5, 0), (1.25, 1.6), (1.5, 3), (1.05, 4.6), (0, 6.2)], 8, 0, 6.8, -4.2, [C, C, D, L], SELF, 60, rx=-math.pi / 2 - .35)
    m.tag = HEAD; m.ball(2.45, 0, 9, 5.9, C, 10, 7, k=(1.05, .94, .95)); m.lathe([(1.5, 0), (1.2, 1.3), (.85, 2.3), (0, 2.6)], 8, 0, 8.4, 7.4, L, SELF, 80, rx=math.pi / 2 + .1, sz=.82); m.ball(.55, 0, 8.75, 9.95, 0x1e1a1e, 6, 4)
    for s in (-1, 1): m.lathe([(1.1, 0), (0, 2.7)], 4, s * 1.45, 10.5, 5.5, D, SELF, 0, rz=-s * .18, sz=.6); m.lathe([(.62, 0), (0, 1.7)], 3, s * 1.42, 10.7, 6.0, 0xd8a0a0, SELF, 0, rz=-s * .18, sz=.4); m.ball(1.15, s * 1.75, 8.2, 6.5, L, 6, 4, k=(.7, .8, .9))
    m.tag = EYES
    for s in (-1, 1): m.ball(.5, s * 1.05, 9.6, 7.85, 0xffffff, 6, 4, EYE)
    m.tag = OH; m.box(1.3, .3, 1.8, 0, 7.1, 8, 0x8a2a2a, 0, rx=.3); [m.cone(.22, .7, s * .5, 7.4, 9.1, 0xffffff, 4) for s in (-1, 1)]
    m.tag = STARS; [m.ico(.8, math.sin(a) * 3.4, 13, 5 + math.cos(a) * 3.4, 0xffd34a, 0, 0) for a in (0, 2.1, 4.2)]
    return m


MODELS['sheep'] = sheep; MODELS['wolf'] = wolf
