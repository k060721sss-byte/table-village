"""탁자위의 마을 — 36단계부터 나오는 모형 (assets/models2.bin). 영주님 물건은 1cm = 5 로, 진짜 크기 그대로.
활주로·다리는 1/2, 의자는 1/3 로 구워 게임에서 키운다 (숫자 형식이 한 번에 128 넘게 못 건너뛴다)"""
import math
from kit import *
from models import STONE, STONE2, WOOD, DARK, PLANK, CREAM, GOLD, RED, RT, GRASS, fence

MODELS = {}
def model(fn): MODELS[fn.__name__] = fn; return fn

GLASS, WHITE, INK, TIN = 0x9cc4d8, 0xfbf8f0, 0x2a2a34, 0xc8ced6
FONT = {
    'U': ('.###.', '#...#', '#...#', '.###.', '.....', '#####', '..#..'), 'YU': ('.###.', '#...#', '#...#', '.###.', '.....', '#####', '.#.#.'),
    'M': ('#...#', '##.##', '#.#.#', '#...#', '#...#'), 'I': ('###', '.#.', '.#.', '.#.', '###'), 'L': ('#..', '#..', '#..', '#..', '###'), 'K': ('#..#', '#.#.', '##..', '#.#.', '#..#'),
    'H': ('#..#', '#..#', '####', '#..#', '#..#'), 'O': ('.##.', '#..#', '#..#', '#..#', '.##.'), 'T': ('###', '.#.', '.#.', '.#.', '.#.'), 'E': ('###', '#..', '##.', '#..', '###'),
    'W': ('.#####.', '#..#..#', '#..#..#', '#######', '..#.#..', '..#.#..'), '+': ('...', '.#.', '###', '.#.', '...'), '-': ('...', '...', '###', '...', '...'),
    '5': ('###', '#..', '##.', '..#', '##.'), '0': ('###', '#.#', '#.#', '#.#', '###'), '1': ('.#.', '##.', '.#.', '.#.', '###'), '2': ('##.', '..#', '.#.', '#..', '###'), '3': ('##.', '..#', '.#.', '..#', '##.'),
}
def word(m, s, x, y, z, px, c, mask=PLAIN, ry=0):
    """점 글자. (x, y)는 왼쪽 아래, 앞면 z"""
    m.push(x, y, z, ry=ry); at = 0
    for ch in s:
        g = FONT[ch]; h = len(g)
        for r, row in enumerate(g):
            k = 0
            while k < len(row):
                if row[k] != '#': k += 1; continue
                e = k
                while e < len(row) and row[e] == '#': e += 1
                a, b, y0, y1 = (at + k) * px, (at + e) * px, (h - 1 - r) * px, (h - r) * px; m.raw([(a, y0, 0), (b, y0, 0), (b, y1, 0), (a, y1, 0)], [(0, 1, 2, 3)], c, mask, 0, ao=0); k = e
        at += len(g[0]) + 1
    m.pop()
def pane(m, w, h, x, y, z, ry=0, fr=WHITE, sill=True):
    """아파트 창: 틀 하나, 유리 하나"""
    m.push(x, y, z, ry=ry); m.box(w + .7, h + .7, .3, 0, -h / 2 - .35, 0, fr, 0); m.box(w, h, .2, 0, -h / 2, .12, GLASS, 0, mask=WIN)
    if sill: m.box(w + 1.1, .4, .8, 0, -h / 2 - .6, .3, fr, 0)
    m.pop()
def glassdoor(m, w, h, x, y, z, c, ry=0):
    m.push(x, y, z, ry=ry); m.box(w + 1.2, h + .8, .5, 0, 0, 0, c, .1); [m.box(w / 2 - .3, h - .3, .3, q * w / 4, .2, .25, 0xbfe0ea, 0, mask=WIN) for q in (-1, 1)]; [m.box(.2, 1.8, .3, q * .35, h * .4, .6, GOLD, 0, mask=METAL) for q in (-1, 1)]
    m.box(w + 3, .5, 2.6, 0, h + .6, 1.4, c, .12, bottom=True); m.box(w + 2.4, .5, 2.4, 0, 0, 1.4, STONE, .12); m.pop()
def awning(m, w, x, y, z, d=2.6, c1=RT, c2=WHITE, n=6, ry=0, mask=TINT):
    m.push(x, y, z, ry=ry)
    for k in range(n):
        a = -w / 2 + k * w / n; b = a + w / n; cc, mk = (c1, mask) if k % 2 == 0 else (c2, PLAIN)
        m.raw([(a, 0, 0), (b, 0, 0), (b, -1.2, d), (a, -1.2, d), (a, -1.9, d), (b, -1.9, d)], [(3, 2, 1, 0), (4, 5, 2, 3), (0, 1, 2, 3)], cc, mk, 30)
    m.pop()
def lamp(m, x, z, y=0, h=7): m.rod((x, y, z), (x, y + h, z), .22, INK, 5); m.ball(.75, x, y + h + .4, z, 0xffe9a0, 6, 4, GLOW)
def tree(m, x, z, y=0, r=2.2, c=0x4f8a3e): m.rod((x, y, z), (x, y + r * 1.2, z), r * .2, WOOD, 5); m.ico(r, x, y + r * 1.9, z, c, 1, .1); m.ico(r * .7, x + r * .3, y + r * 2.7, z, mixc(c, 0xffffff, .1), 1, .1)


# ───────── 높아지는 집 ─────────
def flats(m, W, D, n, fh, wall, base, cols, trim, balc=True, y0=5.4):
    """아파트 몸통: 1층 현관 + n 층"""
    H = y0 + n * fh; m.box(W + 3, .8, D + 3, 0, 0, 0, STONE, .2); m.box(W + .6, y0, D + .6, 0, .6, 0, base, .2, seg=5); m.box(W, H - y0 + .2, D, 0, y0 + .4, 0, wall, .2, seg=6)
    for k in range(n + 1): m.box(W + .7, .5, D + .7, 0, y0 + .2 + k * fh, 0, trim, .08)
    for f in range(n):
        y = y0 + f * fh + fh * .56
        for k in range(cols):
            x = -W / 2 + (k + .5) * W / cols; pane(m, W / cols * .52, fh * .5, x, y, D / 2 + .05)
            if balc and k % 2 == 0: m.box(W / cols * .84, fh * .3, 1.7, x, y - fh * .5, D / 2 + .9, RT, .1, mask=TINT); m.box(W / cols * .9, .3, 1.9, x, y - fh * .2, D / 2 + .9, trim, 0)
        for q in (-1, 1):
            for z in (-D * .24, D * .24): pane(m, D * .2, fh * .46, q * (W / 2 + .05), y, z, q * math.pi / 2)
    glassdoor(m, 4.4, 3.9, 0, .7, D / 2 + .4, trim); [pane(m, 3, 2.4, q * W * .33, 3.4, D / 2 + .4) for q in (-1, 1)]
    return H + .6

@model
def house7():  # 연립 주택
    m = Model('house7', 401); H = flats(m, 23, 14, 3, 6.6, 0xf2dcc0, 0xb0644c, 4, WHITE)
    m.gable_roof(26, 7, 18, H - .2, RT, rows=4, cols=9, gab=0xf2dcc0, wood=0x7a5a48)
    for x in (-7, 0, 7): m.push(x, H + 2.4, 5.6); m.box(3.4, 3, 3.4, 0, 0, 0, 0xf2dcc0, .1); m.prism([(-2.3, 0), (2.3, 0), (0, 2)], 4, 0, 3, 0, RT, .1, TINT); pane(m, 1.7, 1.7, 0, 1.6, 1.75, sill=False); m.pop()
    m.box(2.4, 5, 2.4, 8, H + 4, -4, 0xb0644c, .15); m.box(3, .7, 3, 8, H + 9, -4, STONE, .1)
    m.bush(1.7, -10, 9.4, 0x5a9444, 0xf4a0b8); m.bush(1.7, 10, 9.4, 0x4f8a3e, 0xffffff); lamp(m, -5, 10); return m

@model
def house8():  # 아파트
    m = Model('house8', 403); W, D = 22, 14; H = flats(m, W, D, 7, 6.2, 0xeef0ea, 0x8a8f98, 4, 0xd8dcd8)
    for q in (-1, 1): m.box(1.6, H - 6, .8, q * (W / 2 - .4), 5.6, D / 2 + .3, RT, .1, mask=TINT)
    m.box(W + 1.6, 1.4, D + 1.6, 0, H - .4, 0, 0xd8dcd8, .15); m.box(W - 1, .2, D - 1, 0, H + .85, 0, 0x8a9a8a, 0); m.box(7, 4.4, 6, 3, H + 1, -1, 0xeef0ea, .15); m.box(7.8, .7, 6.8, 3, H + 5.2, -1, RT, .1, mask=TINT); pane(m, 3.4, 2, 3, H + 3.2, 2.1, sill=False)
    m.cyl(2, 2, 3.4, -6, H + 2, -2, 0xf4c84a, 10); m.cone(2.2, 1.2, -6, H + 5.4, -2, 0xf4c84a, 10); [m.box(.4, 1.4, .4, -6 + a, H + .9, -2 + b, INK, 0) for a in (-1.3, 1.3) for b in (-1.3, 1.3)]
    [m.rod((x, H + 1, 5), (x, H + 3.6, 5), .15, INK, 4) for x in (-9, -2)]; m.rod((-9, H + 3.4, 5), (-2, H + 3.4, 5), .1, WHITE, 4); [m.box(1.3, 1.6, .1, -7.8 + k * 1.8, H + 1.7, 5, c, 0) for k, c in enumerate((0xe4573d, 0xffffff, 0x3d7be4))]
    tree(m, -10.6, 9.4, r=1.7); tree(m, 10.6, 9.4, r=1.7); lamp(m, 5, 9.6); return m

@model
def house9():  # 구름 아파트
    m = Model('house9', 405); W, D = 18, 15; m.box(25, 7.4, 19, 0, .6, 0, 0x5d6a78, .3, seg=5); m.box(26.4, .8, 20.4, 0, 0, 0, STONE, .2); m.box(25.8, .7, 19.8, 0, 7.8, 0, WHITE, .1)
    glassdoor(m, 5, 5, 0, .7, 9.6, GOLD); [m.box(5, 4.4, .3, q * 7.4, 2, 9.6, 0xbfe0ea, 0, mask=WIN) for q in (-1, 1)]; [awning(m, 6, q * 7.4, 7.6, 9.6, 2) for q in (-1, 1)]
    for sx, w, d, y0, n in ((0, W, D, 8.2, 8), (0, W - 4, D - 3, 60, 3)):
        H = n * 6.4; m.box(w, H, d, 0, y0, 0, 0xdfe8ee, .25, seg=7); m.shade = .25
        for f in range(n):
            y = y0 + f * 6.4 + 3.4; m.box(w * .82, 3.6, .3, 0, y - 1.8, d / 2 + .02, GLASS, 0, mask=WIN); [m.box(.5, 3.8, .3, -w * .27 + k * w * .27, y - 1.9, d / 2 + .16, WHITE, 0) for k in range(3)]; m.box(w + .8, .6, d + .8, 0, y + 2.4, 0, RT if f % 3 == 2 else WHITE, .08, mask=TINT if f % 3 == 2 else PLAIN)
            for q in (-1, 1): m.box(.3, 3.6, d * .7, q * (w / 2 + .02), y - 1.8, 0, GLASS, 0, mask=WIN)
    m.shade = 1; m.box(W + 1, .4, D + 1, 0, 59.6, 0, 0x8ab070, 0); tree(m, -7.6, 6.4, 60, 1.2); tree(m, 7.6, 6.4, 60, 1.2)
    m.box(9, 2, 8, 0, 79.4, 0, WHITE, .15); m.box(9.6, .5, 8.6, 0, 81.4, 0, 0xffe08a, 0, mask=GLOW); m.lathe([(2, 0), (1.2, 2), (.35, 3), (.2, 13), (0, 13.2)], 8, 0, 81.8, 0, TIN, METAL); m.ball(.9, 0, 95.4, 0, 0xff5a4a, 7, 5, GLOW); m.bush(1.6, -12, 11, 0x5a9444); m.bush(1.6, 12, 11, 0x5a9444); return m


# ───────── 살림꾼 왕국 (36~40) ─────────
@model
def hotel():  # 우유갑 호텔
    m = Model('hotel', 411, dist=16); W = 27; B = 0x3a78c8; H = 42; m.box(33, .9, 33, 0, 0, 0, STONE, .25); m.box(W, H, W, 0, .8, 0, WHITE, .5, seg=7)
    for f in range(4): m.push(0, 0, 0, ry=f * math.pi / 2); m.box(W - .6, 9, .3, 0, .9, W / 2 + .02, B, 0); m.prism([(-W / 2 + .3, 0), (W / 2 - .3, 0), (W / 2 - .3, 4), (W * .2, 7.4), (0, 4.4), (-W * .22, 7), (-W / 2 + .3, 4.6)], .3, 0, 9.8, W / 2 + .02, B, 0, back=False); m.pop()
    y = H + .8; Q = W / 2 - .2  # 접은 지붕
    m.raw([(-Q, y, Q), (Q, y, Q), (Q, y, -Q), (-Q, y, -Q), (-Q, y + 11, 0), (Q, y + 11, 0), (-Q + 5, y + 5, 0), (Q - 5, y + 5, 0)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 7, 5), (2, 5, 7), (1, 2, 7), (0, 4, 6), (3, 6, 4), (0, 6, 3)], [B, B, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE], PLAIN, 20, ao=0)
    m.box(W - .4, 4.6, 1.2, 0, y + 10.6, 0, WHITE, .2); m.box(W - .4, 1, 1.4, 0, y + 12, 0, B, 0)
    word(m, ['U', 'YU'], -9.4, 28.6, W / 2 + .2, 1.7, B); word(m, 'MILK', -W / 2 - .1, 31, -7, 1.0, B, ry=-math.pi / 2); word(m, 'MILK', W / 2 + .1, 31, 7, 1.0, B, ry=math.pi / 2)
    for f in range(3):
        m.push(0, 0, 0, ry=(f - 1) * math.pi / 2)
        for r in range(2 if f == 1 else 4):
            for k in range(4):
                if f != 1 and r == 2 and k in (1, 2): continue
                pane(m, 3, 3.6, -9.6 + k * 6.4, 16.4 + r * 6 if f == 1 else 13 + r * 6.4, W / 2 + .1, fr=0xf4d070); 
        m.pop()
    m.box(12, 8, 5, 0, .9, W / 2 + 2, 0xc4533a, .25); m.box(13.4, .8, 6.6, 0, 8.8, W / 2 + 2, GOLD, .15); glassdoor(m, 6, 6, 0, .9, W / 2 + 4.6, GOLD); m.box(4, .25, 8, 0, .9, W / 2 + 7, 0xc4333a, 0); [lamp(m, q * 7.6, W / 2 + 5.4, .8, 6) for q in (-1, 1)]
    m.push(0, 9.6, W / 2 + 4.6); m.box(13, 3.6, .5, 0, 0, 0, INK, .1); word(m, 'HOTEL', -5.6, .5, .32, .56, 0xffe08a, GLOW); m.pop()
    m.push(4, y + 5.4, 7.6, rx=.93); m.cyl(3.4, 3.4, 1.4, 0, 0, 0, 0xe4573d, 14, .2); m.pop(); [m.bush(1.8, x, 15.4, 0x5a9444, c) for x, c in ((-13, 0xf4a0b8), (13, 0xffd24a))]; return m

@model
def cannery():  # 통조림 공장
    m = Model('cannery', 413, dist=16); R, H = 17.6, 24; m.box(41, .8, 38, 0, 0, 0, STONE2, .25)
    m.lathe([(R + .7, 0), (R + .7, 1.2), (R, 1.8), (R, 4), (R + .06, 4), (R + .06, H - 4), (R, H - 4), (R, H - 1.6), (R + .7, H - 1), (R + .7, H), (R - .4, H), (R - .4, H - 2.4), (0, H - 2.4)], 28, 0, .8, 0, [TIN, TIN, TIN, TIN, 0xe8b23a, TIN, TIN, TIN, TIN, TIN, 0x9aa2ac, 0x8a5a3a], sm=40)
    m.lathe([(R + .14, 9), (R + .14, 16.6)], 28, 0, .8, 0, 0xc4392c); m.push(0, 0, 0); m.torus(R - 1, .3, 0, H + .3, 0, TIN, 28, 4, METAL)
    m.push(0, .8 + H - .4, -R + .6, rx=-1.12); m.lathe([(R - .6, 0), (R - .4, .5), (R - 1, .8), (R - 3, .5), (0, .5)], 26, 0, 0, R - .6, TIN, METAL); m.torus(2.6, .5, 0, 1.1, R * 1.4, TIN, 12, 5, METAL); m.pop(); m.pop()  # 따다 만 뚜껑
    m.push(0, 11.2, R + 1.02); m.ball(4.6, -1, 2.2, -.4, 0x5a9ad8, 12, 6, k=(1.25, .62, .16)); m.prism([(0, 0), (3.6, 2.6), (3.6, -2.6)], .7, 4.2, 2.2, 0, 0x5a9ad8, .1); m.ball(.6, -4, 3, .5, WHITE, 6, 4); m.ball(.3, -4.1, 3, 1, INK, 5, 3); m.pop()
    for a in (-1.25, -.75, .75, 1.25): m.push(0, 0, 0, ry=a); pane(m, 3.6, 2.4, 0, 21.4, R + .1, fr=0x5a626c, sill=False); pane(m, 3.6, 2.4, 0, 7, R + .1, fr=0x5a626c); m.pop()
    m.box(9, 7.2, 3, 0, .8, R + .4, 0x5a626c, .2); m.box(7, 5.8, .3, 0, .9, R + 2, 0x3a4048, 0); [m.box(7, .3, .3, 0, 1.6 + k * 1.1, R + 2.1, 0x8a929c, 0) for k in range(5)]
    for x, h, c in ((-8.4, 40, 0xb0644c), (-2.6, 46, 0xb0644c)): m.lathe([(2.6, 0), (2, h - 22), (2.5, h - 21.6), (2.5, h - 20), (1.7, h - 20), (1.7, h - 21)], 12, x, 22, -4, [c, c, WHITE, WHITE, INK]); m.lathe([(2.42, h * .24), (2.3, h * .32)], 12, x, 22, -4, WHITE)
    m.box(8, 5, 6, 6.6, 22, -2, 0x8a929c, .2); m.box(8.8, .7, 6.8, 6.6, 27, -2, 0x5a626c, .1); pane(m, 5, 2.4, 6.6, 25, 1.1, sill=False)
    [m.lathe([(2.1, 0), (2.1, .3), (1.9, .4), (1.9, 3), (2.1, 3.1), (2.1, 3.4), (0, 3.4)], 12, x, y, z, [TIN, TIN, c, TIN, TIN, TIN]) for x, y, z, c in ((12.4, .8, 15, 0xc4392c), (16.6, .8, 12.6, 0x3d7be4), (14.4, 4.2, 13.8, 0x2fa67a), (17.2, .8, 8, 0xe8b23a))]
    m.crate(3.6, -14.4, .8, 14.6, fill=0x6aa0c8); m.crate(3.2, -17.4, .8, 10.8, ry=.3); return m

@model
def shop0():  # 성냥갑 잡화점
    m = Model('shop0', 415); W, D, H = 18, 12, 12; m.box(W + 2, .6, D + 3, 0, 0, .6, STONE, .15); m.box(W, H, D, 0, .5, -.6, 0xf4e2b8, .3, seg=5); m.box(W + .3, H - 1, D - 2, 0, 1, -.6, 0xd8b070, .1)
    [m.box(.3, H - 2.4, D - 3.4, q * (W / 2 + .2), 1.7, -.6, 0x6a3a2a, 0) for q in (-1, 1)]; m.box(6.4, 5.6, .4, -4.4, 1.4, D / 2 - .5, 0xbfe0ea, 0, mask=WIN); m.box(7.2, .7, 1.4, -4.4, .8, D / 2 - .2, WOOD, .1); m.door(3.8, 6.6, 4.8, .6, D / 2 - .7, 0x8a4a30, WOOD); awning(m, W + .6, 0, 9.4, D / 2 - .4, 3)
    m.box(12, 3, .7, 0, 9.9, D / 2 - .2, WHITE, .12); [m.ball(.7, -4 + k * 2.7, 11.4, D / 2 + .3, c, 8, 5) for k, c in enumerate((0xe4573d, 0xf0b040, 0x5a9a46, 0x3d7be4))]
    for k in range(5): x = -7 + k * 3.4; m.rod((x - 1.6, H + .9 + (k % 2) * .7, -4 + k * .6), (x + 3.6, H + 1.1 + (k % 2) * .7, 1 - k * .5), .42, 0xe8cc98, 5); m.ball(.85, x + 3.8, H + 1.2 + (k % 2) * .7, 1 - k * .5, 0xc4392c, 7, 5)
    m.crate(2.6, -7.6, .6, 7.8, fill=0xe4573d); m.crate(2.6, -4.6, .6, 8, 0xb88a58, .1, 0xf0b040); m.barrel(1.2, 2.6, 8.4, .6, 7.4, lid=0x5a9a46); return m

@model
def shop1():  # 찻잔 찻집
    m = Model('shop1', 417); C = 0xfaf4ea; m.lathe([(8, 0), (12.8, 1.6), (12.4, 1.9), (7, .9), (0, .9)], 24, 0, 0, 0, C, GLOSS)
    m.lathe([(12.45, 1.92), (11.2, 1.66)], 24, 0, 0, 0, RT, TINT); m.lathe([(5, .8), (5.4, 1.6), (8.2, 5), (9.4, 10), (9.7, 13.6), (9.2, 13.6), (8.9, 11.8), (0, 11.8)], 24, 0, 0, 0, [C, C, C, C, C, C, 0xb87a48], GLOSS); m.lathe([(9.55, 10.4), (9.75, 12.6)], 24, 0, 0, 0, RT, TINT); m.torus(3.3, .85, -10.6, 8, 0, C, 14, 6, GLOSS, rx=math.pi / 2)
    m.push(0, 0, 0); m.door(3.4, 6, 0, 1.7, 7.4, 0x8a4a30, WOOD); [(m.push(0, 0, 0, ry=a), pane(m, 2.6, 2.8, 0, 7.4, 8.8, fr=WOOD), m.pop()) for a in (-.75, .75, 1.4)]; m.pop(); awning(m, 7.4, 0, 10.2, 8.8, 3, n=5)
    m.box(4.2, 1.2, 4.2, 2.8, 11.6, -1.4, 0xffffff, .3, rx=.2, rz=.3); m.box(3.4, 3.4, 3.4, -2.6, 10.6, 1.4, 0xffffff, .3, rz=-.4); m.rod((5, 10, -3), (10.6, 21, -6), .4, TIN, 6, mask=METAL)
    for q in (-1, 1): m.cyl(1.5, 1.5, .3, q * 7.8, 3, 7.6, WHITE, 10); m.rod((q * 7.8, 1.2, 7.6), (q * 7.8, 3, 7.6), .2, INK, 5); m.rod((q * 7.8, 3, 7.6), (q * 7.8, 7, 7.6), .14, WOOD, 4); m.cone(2.5, 1.4, q * 7.8, 6.6, 7.6, RT, 8, mask=TINT)
    return m

@model
def shop2():  # 실패 옷가게
    m = Model('shop2', 419); m.cyl(9.8, 9.8, 1.6, 0, 0, 0, 0xc89a62, 20, .3); m.cyl(9.8, 9.8, 1.6, 0, 14, 0, 0xc89a62, 20, .3, bottom=True); m.lathe([(7.2, 1.4), (7.9, 2.6), (8.1, 8), (7.9, 13), (7.2, 14.2)], 20, 0, 0, 0, RT, TINT)
    for k in range(10): m.torus(8.05 - abs(k - 4.5) * .05, .24, 0, 2.6 + k * 1.1, 0, 0xd8d8d8, 20, 3, TINT, rx=.02 * (-1) ** k)
    m.cyl(3, 3, .5, 0, 15.4, 0, 0x8a6238, 12); m.rod((2, 15, 0), (4.2, 25, -1.4), .36, TIN, 5, .2, METAL); m.tube([(4, 23.6, -1.3), (7, 21, 1), (9, 16, 3), (9.6, 9, 4.6)], .2, RED, 4); m.push(0, 0, 0); m.door(3.4, 6.2, 0, 1.5, 7.9, 0x5a3a5a, WOOD); m.pop()
    for a in (-.85, .85): m.push(0, 0, 0, ry=a); m.box(4.4, 5, .5, 0, 3.6, 7.8, WOOD, .1); m.box(3.8, 4.4, .3, 0, 3.9, 8.1, 0xbfe0ea, 0, mask=WIN); m.pop()
    awning(m, 6.4, 0, 9.9, 8.2, 2.8, 0xffffff, 0x5a3a5a, 5, mask=PLAIN)
    for x, c in ((-6.6, 0xe46aa5), (6.8, 0x3d7be4)): m.rod((x, 0, 9.4), (x, 5.4, 9.4), .2, WOOD, 4); m.prism([(-1.9, 0), (1.9, 0), (1, 3), (1.7, 3.6), (1.2, 4.4), (-1.2, 4.4), (-1.7, 3.6), (-1, 3)], .8, x, 1.4, 9.5, c, .15); m.ball(.7, x, 6.2, 9.4, 0xe8c8a0, 6, 4)
    return m

@model
def library():  # 책탑 도서관
    m = Model('library', 421, dist=16); y = .7; m.box(42, .8, 34, 0, 0, 0, STONE, .25)
    for i, (w, d, h, c, r, x) in enumerate(((37, 27, 8.4, 0x8a3a34, .04, 0), (34, 26, 7.4, 0x2f5f8a, -.07, .6), (35, 24, 9.2, 0x3f7a4a, .06, -.8), (30, 23, 6.8, 0xd0983a, -.12, 1), (28, 20, 7.6, 0x6a4a8a, .1, 0))):
        m.push(x, y, 0, ry=r); m.box(w, .9, d, 0, 0, 0, c, .2); m.box(w, .9, d, 0, h - .9, 0, c, .2, bottom=True); m.box(1.1, h, d, -w / 2 + .4, 0, 0, c, .3); m.box(w - 1.8, h - 1.4, d - 1.8, .1, .7, 0, 0xf4ecd4, .1)
        [m.box(w - 1.9, .12, .1, .1, 1.5 + k * (h - 2.4) / 4, d / 2 - .86, 0xd0c4a4, 0) for k in range(4)]; [m.box(.1, .12, d - 2, w / 2 - .72, 1.5 + k * (h - 2.4) / 4, 0, 0xd0c4a4, 0) for k in range(4)]
        n = 4 if i < 3 else 3
        if i: [pane(m, 2.8, h * .42, -w * .32 + k * w * .64 / (n - 1), h * .5, d / 2 - .8, fr=WOOD) for k in range(n)]; [pane(m, 2.8, h * .42, w / 2 - .7, h * .5, q * d * .22, math.pi / 2, WOOD) for q in (-1, 1)]
        else: [m.cyl(.9, 1, h - 1.6, q, .9, d / 2 + .2, WHITE, 9) for q in (-10, -4.6, 4.6, 10)]; [pane(m, 3, 3.6, q, 4.4, d / 2 - .8, fr=WOOD) for q in (-13.4, -7.3, 7.3, 13.4)]; glassdoor(m, 5, 5.2, 0, .8, d / 2 - .4, WOOD)
        m.pop(); y += h
    m.push(1, y, 0, ry=.3); [m.push(0, 1.6, 0, rz=q * .22) and (m.box(13, .7, 17, q * 6.4, 0, 0, 0xc4533a, .15), m.box(12.2, 1.1, 16, q * 6.1, .6, 0, WHITE, .3), [m.box(9, .1, .5, q * 6.2, 1.72, -5.6 + k * 1.9, 0x9a948a, 0) for k in range(7)], m.pop()) for q in (-1, 1)]; m.box(1.6, .1, 9, .8, 2.6, 6.4, RED, 0, rx=.12); m.pop()
    m.push(-9, y, 5); m.torus(1.9, .3, -2, 1.9, 0, INK, 12, 4, rx=math.pi / 2); m.torus(1.9, .3, 2.4, 1.9, 0, INK, 12, 4, rx=math.pi / 2); m.pop()
    [m.box(9, .5, 2, 0, .8 - k * .4 + .1, 15.2 + k * 1.4, STONE2, .1) for k in range(2)]; lamp(m, -9, 16.4); lamp(m, 9, 16.4); m.bush(1.8, -18, 14.6, 0x5a9444, 0xffffff); m.bush(1.8, 18, 14.6, 0x5a9444, 0xf4a0b8); return m

@model
def cityhall():  # 알람시계 시청
    m = Model('cityhall', 423, dist=16); C = 0xd8433a; R = 17; Y = 25; m.box(40, .9, 26, 0, 0, 0, STONE, .25); m.box(32, 5.4, 17, 0, .8, 0, CREAM, .3, seg=5); m.box(33.4, .9, 18.4, 0, 6, 0, GOLD, .15)
    glassdoor(m, 6, 4.4, 0, .8, 8.8, GOLD); [m.cyl(.7, .8, 5, x, .9, 9.2, WHITE, 8) for x in (-13, -9, 9, 13)]; [pane(m, 3, 2.8, x, 3.6, 8.6, fr=WOOD) for x in (-11, -6.4, 6.4, 11)]; [m.box(12 - k * .6, .4, 1.4, 0, .9 - k * .3, 11.2 + k * 1.2, STONE2, .1) for k in range(2)]
    for q in (-1, 1): m.rod((q * 9.4, 5.6, 0), (q * 7, 14, 0), 1.3, GOLD, 8, 1.6, METAL)
    m.lathe([(R - 1.6, -6.4), (R, -5), (R + .3, 0), (R, 5), (R - .8, 6.2), (R - 1.8, 6.2), (R - 1.8, 5.2), (0, 5.2)], 32, 0, Y, 0, [C, C, C, C, GOLD, GOLD, 0xfffaf0], GLOSS, rx=math.pi / 2, sm=60); m.lathe([(R - 1.6, 0), (0, .01)], 28, 0, Y, -6.4, C, rx=-math.pi / 2)
    for k in range(12): a = k * TAU / 12; L = 2.6 if k % 3 == 0 else 1.4; m.push(0, Y, 5.35, rz=-a); m.box(.9 if k % 3 == 0 else .5, L, .16, 0, 13.6 - L, 0, INK, 0); m.pop()
    m.ball(.9, 0, Y, 6.4, INK, 8, 5)
    for q in (-1, 1): m.push(q * 9.6, Y + 15.4, 0, rz=q * -.55); m.rod((0, -1.6, 0), (0, 2, 0), .7, GOLD, 6, mask=METAL); m.lathe([(6.4, 0), (6.2, 1.6), (4.8, 4), (2, 5.4), (0, 5.7)], 18, 0, 1.4, 0, GOLD, METAL); m.ball(.9, 0, 7.6, 0, C, 7, 5); m.pop()
    m.rod((0, Y + 16.6, 0), (0, Y + 22, 0), .5, TIN, 6, mask=METAL); m.box(3, 1.8, 1.8, 0, Y + 21.4, 0, TIN, .3, mask=METAL); m.torus(4.6, .55, 0, Y + 23.4, 0, GOLD, 16, 6, METAL, rx=math.pi / 2, a0=-math.pi / 2, a1=math.pi / 2)
    [m.box(1.6, 6, .2, x, 7, 8.7, 0x3d7be4, 0) for x in (-14.4, 14.4)]; m.bush(1.8, -16.6, 11, 0x5a9444, 0xffd24a); m.bush(1.8, 16.6, 11, 0x5a9444, 0xffd24a)
    m.part('hourH', (0, Y, 5.8)); m.box(1.5, 8.4, .3, 0, Y - 1, 5.8, INK, .1); m.part('minH', (0, Y, 6.2)); m.box(1, 12.6, .3, 0, Y - 1.4, 6.2, INK, .1); return m


# ───────── 불 켜진 왕국 (41~45) ─────────
def cell(m, x, y, z, R, H, c1, c2, rx=0, rz=0):
    m.push(x, y, z, rx=rx, rz=rz); m.lathe([(R - .6, 0), (R, .5), (R, H * .62), (R + .04, H * .62), (R + .04, H - 1), (R - .5, H - .3), (R - 1.4, H), (0, H)], 20, 0, 0, 0, [TIN, c1, c1, c2, c2, TIN, TIN], GLOSS); m.lathe([(R * .32, H), (R * .32, H + 1.7), (R * .26, H + 2), (0, H + 2)], 12, 0, 0, 0, TIN, METAL); m.pop()
@model
def power():  # 건전지 발전소
    m = Model('power', 431, dist=16); K, O = 0x2c2c34, 0xe08a3a; m.box(42, .9, 32, 0, 0, 0, STONE2, .25)
    cell(m, -10.6, .8, -4, 8.6, 35, K, O); cell(m, 7, .8, -4, 8.6, 35, K, O)
    for x in (-10.6, 7): word(m, '+', x - 2.1, 25.6, 4.75, 1.4, WHITE); word(m, '-', x - 2.1, 5, 4.75, 1.4, WHITE); [(m.push(x, 0, -4, ry=a), pane(m, 2.6, 2.2, 0, y, 8.7, fr=GOLD, sill=False), m.pop()) for a in (-.7, 0, .7) for y in (12.4, 17.4)]
    m.tube([(-10.6, 38, -4), (-10.6, 43, -4), (-6, 45, -4), (2, 45, -4), (7, 43, -4), (7, 38, -4)], .7, 0xc4392c, 6); m.push(-1.8, 45, -4)
    m.lathe([(2, 0), (2.2, 1), (1.8, 2), (2.2, 3), (1.8, 4)], 10, 0, 0, 0, TIN, METAL); m.lathe([(1.8, 4), (3.6, 7), (4.6, 10), (4, 13), (2, 14.8), (0, 15.2)], 14, 0, 0, 0, 0xffeeb0, GLOW); m.pop()  # 전구
    m.box(17, 7, 10, -2, .8, 9.4, 0x8a929c, .25, seg=5); m.box(18, .8, 11, -2, 7.6, 9.4, 0x5a626c, .15); glassdoor(m, 4, 4.6, -2, .8, 14.5, 0x5a626c); [m.box(3.4, 2.6, .3, x, 3, 14.5, 0xffe08a, 0, mask=WIN) for x in (-7.6, 3.6)]; m.push(-2, 8.4, 13); m.prism([(-.6, 0), (2.2, 3.6), (.6, 3.6), (1.8, 7), (-2, 2.8), (-.2, 2.8)], .8, 0, 0, 0, 0xffd24a, .1, GLOW); m.pop()
    for x, z in ((14.4, 8), (17.4, 13)): m.cyl(.7, .8, 6, x, .8, z, 0x5a626c, 7); [m.cyl(1.4, 1.4, .5, x, 3 + k * 1.2, z, 0xb06a4a, 9) for k in range(3)]; m.ball(.8, x, 7.4, z, TIN, 7, 4, METAL)
    m.tube([(14.4, 7.6, 8), (16, 6.6, 10.4), (17.4, 7.6, 13)], .2, INK, 4); fence(m, [(-20, 15), (-12, 15)], 0xd8b23a, 3); fence(m, [(8, 15), (13, 15)], 0xd8b23a, 3); return m

@model
def sunlamp():  # 스탠드 해
    m = Model('sunlamp', 433, dist=20); C = 0x2fa08a; m.lathe([(15.6, 0), (16, 1), (15.4, 2.8), (6, 4), (0, 4)], 28, 0, 0, 0, C, GLOSS); m.cyl(3, 3.4, 3, 0, 4, 0, TIN, 14, mask=METAL); m.ball(1.4, 9, 3.4, 8, 0xe4573d, 10, 5, GLOSS, k=(1, .6, 1))
    a, b, c = (0, 6, 0), (-16, 56, -3), (14, 98, 2); [m.beam((p[0], p[1], p[2] + q), (r[0], r[1], r[2] + q), 1.1, 1.1, TIN) for p, r in ((a, b), (b, c)) for q in (-1.5, 1.5)]
    for p, r in ((a, 2.6), (b, 3.2), (c, 2.8)): m.lathe([(r, -2.4), (r, 2.4), (0, 2.4)], 12, *p, C, GLOSS, rx=math.pi / 2); m.lathe([(r * .4, 2.4), (r * .4, 3.2), (0, 3.2)], 8, *p, GOLD, METAL, rx=math.pi / 2)
    [m.lathe([(.7, 0), (.7, 20)], 6, x, y, z, TIN, METAL, rz=r) for x, y, z, r in ((-3, 15, 0, .31),)]; m.torus(.9, .22, -5, 21, 0, TIN, 8, 4)
    m.push(14, 98, 2, rx=.5, rz=.5); m.lathe([(0, 3), (3.2, 2.6), (4.4, 0), (5, -3), (9, -8), (15.4, -17), (14.8, -17), (8.4, -8.4), (0, -8.4)], 26, 0, 0, 0, [C, C, C, C, C, C, 0xfff2c8, 0xfff2c8], GLOSS); m.ball(5.2, 0, -12, 0, 0xfff0b0, 14, 8, GLOW); m.torus(15.2, .4, 0, -17, 0, GOLD, 26, 4, METAL); m.pop()
    m.tube([(-13, 2, -6), (-24, .7, -12), (-34, .7, -10), (-46, .7, -14)], .7, INK, 5); [m.box(2.4, .5, 1.4, 0, .4 + k, 16 - k * 1.4 + .6, WOOD, .1) for k in range(3)]
    m.box(5, 5, 4.4, -9, 3.2, 8, CREAM, .15); m.prism([(-3.2, 0), (3.2, 0), (0, 2.8)], 5.4, -9, 8.2, 8, RED, .12); m.box(1.6, 3, .2, -9, 3.3, 10.25, DARK, 0); m.box(1.2, 1.2, .2, -7.4, 6, 10.25, GLASS, 0, mask=WIN); return m

@model
def park():  # 화분 공원
    m = Model('park', 435); C = 0xc4704a; m.lathe([(13.4, 0), (15.2, 5.4), (16.2, 5.6), (16.2, 8), (14.6, 8), (14.4, 7), (0, 7)], 24, 0, 0, 0, [C, mixc(C, 0, .08), C, C, C, 0x6a9a48], jit=.02); m.lathe([(14.35, 7.02), (13, 7.3), (0, 7.5)], 20, 0, 0, 0, 0x74ac50, wob=.02)
    m.box(3, .1, 14, 0, 7.45, 7, 0xe0c890, 0); m.lathe([(3.4, 0), (0, .02)], 14, 0, 7.55, 0, 0xe0c890)
    # 큰 꽃 한 송이가 나무 노릇을 한다
    m.tube([(0, 7, -5), (.8, 16, -5.4), (-.4, 25, -5), (0, 31, -4)], .9, 0x4f8a3e, 7, r1=.6); [m.push(0, y, -5, ry=a) and (m.raw([(0, 0, 0), (2.6, 1.4, 4), (0, 2, 9.6), (-2.6, 1.4, 4), (0, .6, 4.4)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (4, 1, 0), (4, 2, 1), (4, 3, 2), (4, 0, 3)], 0x5a9a46, PLAIN, 0, ao=0), m.pop()) for y, a in ((12, .9), (15, -1.1), (19, 2.6), (22, .2))]
    m.push(0, 32, -3.4, rx=.75)
    for k in range(9): m.push(0, 0, 0, ry=k * TAU / 9); m.ball(3.2, 0, .3, 6.2, RT, 8, 4, TINT, k=(.82, .24, 1.5)); m.pop()
    m.ball(3.6, 0, .6, 0, 0xf4c030, 12, 6, k=(1, .5, 1)); m.pop()
    for x, z, r, c in ((-8.6, -6, 2.2, 0x4f8a3e), (9, -5, 2.4, 0x5a9444), (-10.4, 3, 1.7, 0x5f9f48), (10.4, 4, 1.6, 0x4f8a3e)): tree(m, x, z, 7.4, r, c)
    for q in (-1, 1): m.box(4.4, .4, 1.4, q * 6.2, 8.6, 5.4, WOOD, .08); m.box(4.4, 1.4, .3, q * 6.2, 9.2, 4.7, WOOD, .06); [m.box(.3, 1.4, 1, q * 6.2 + t, 7.3, 5.4, INK, 0) for t in (-1.7, 1.7)]; lamp(m, q * 3, 9, 7.4, 5); m.bush(1.1, q * 9, 9, 0x5a9444, 0xf4a0b8 if q > 0 else 0xffffff, y=7.3)
    [m.box(4.6, .5, 1.6, 0, .1 + k * 1.24, 21.4 - k * 1.05, 0xd8b880, .1) for k in range(6)]; return m

@model
def disco():  # 레코드 놀이공원
    m = Model('disco', 437, dist=16); m.box(48, 7, 42, 0, 1.4, 0, 0xa8683a, .5, seg=6); m.box(46.6, .4, 40.6, 0, 8.2, 0, 0xc4884a, .1, seg=6); [m.cyl(2, 1.6, 1.6, x, 0, z, INK, 8) for x in (-20, 20) for z in (-17, 17)]; m.box(48.3, 1, 42.3, 0, 2.6, 0, GOLD, .1)
    [m.box(3, 2.8, .3, -18 + k * 6, 4, 21.05, GLASS, 0, mask=WIN) for k in range(7) if k != 3]; glassdoor(m, 4.6, 4.4, 0, 1.5, 21, GOLD); [m.box(5, .5, 1.6, 0, .1 + k * .5, 24 - k * 1, STONE, .1) for k in range(3)]
    m.lathe([(18, 8.4), (18, 9), (17.2, 9.2), (0, 9.2)], 30, -3.6, 0, 0, TIN, METAL)
    m.cyl(3, 3.2, 3.4, 18.4, 8.4, -14, TIN, 14, mask=METAL); m.tube([(18.4, 12.4, -14), (19, 12.8, 0), (16.6, 12.6, 9), (9.4, 11.6, 11.6)], .7, TIN, 7, METAL); m.box(3, 1.4, 4.4, 8.4, 10.6, 12, INK, .2, ry=-1.0); m.ball(2, 18.6, 12.4, -18.4, INK, 9, 6)
    m.cyl(1.7, 1.9, 1.2, 19.6, 8.5, 13.6, INK, 12); m.cyl(1.3, 1.3, .8, 19.6, 8.5, 18, 0xe4573d, 10)
    for x, z in ((-23, 20), (-23, -20), (23, -20)): m.rod((x, 1.4, z), (x, 24, z), .4, WHITE, 6); m.ball(1, x, 24.6, z, 0xffd24a, 7, 5, GLOW); m.prism([(0, 0), (6, 1.6), (0, 3.2)], .2, x, 20, z, RED, 0)
    for k in range(9): t = (k + .5) / 9; m.ball(.7, -23 + 46 * t, 23.6 - math.sin(t * math.pi) * 5, -20, (0xffd24a, 0xff7a5a, 0x7ad0ff)[k % 3], 6, 4, GLOW); m.ball(.7, -23, 23.6 - math.sin(t * math.pi) * 5, -20 + 40 * t, (0x9af08a, 0xffd24a, 0xff7a5a)[k % 3], 6, 4, GLOW)
    m.part('disc', (-3.6, 9.2, 0)); m.push(-3.6, 9.2, 0); m.lathe([(17, 0), (17, .7), (16.6, .8), (6.4, .8), (6.4, .86), (0, .9)], 34, 0, 0, 0, [0x18181e, 0x18181e, 0x1e1e26, 0xe4573d, 0xe4573d], GLOSS); [m.torus(r, .06, 0, .84, 0, 0x3a3a46, 34, 3) for r in (8.4, 10.4, 12.4, 14.4)]; m.box(4, .06, 1.2, -2.6, .9, 1, WHITE, 0); m.cyl(.5, .5, 2.4, 0, .8, 0, TIN, 8, mask=METAL)
    for k in range(6):  # 찻잔 놀이기구
        a = k * TAU / 6; c = (0xe4573d, 0x3d7be4, 0xf0b040, 0x2fa67a, 0xe46aa5, 0x7a4fc9)[k]; m.push(math.sin(a) * 11.4, .8, math.cos(a) * 11.4, ry=a + .6); m.lathe([(1.3, 0), (2.4, 1), (2.9, 3), (2.6, 3), (2.2, 1.2), (0, 1.2)], 12, 0, 0, 0, [c, c, WHITE, WHITE, WHITE], GLOSS); m.torus(.9, .28, 0, 1.8, 3.2, c, 8, 4, rx=0, ry=0, rz=math.pi / 2); m.ball(.62, .5, 2.9, 0, 0xf0c8a0, 6, 4); m.ball(.72, .5, 2.2, 0, WHITE, 6, 4); m.pop()
    m.pop(); return m

@model
def phone():  # 전화기 전광판
    m = Model('phone', 439, dist=16); m.box(38, .9, 20, 0, 0, 0, STONE, .25); m.box(26, 5.4, 11, 0, .8, 1, 0x5d6a78, .25, seg=5); m.box(27, .7, 12, 0, 6, 1, WHITE, .1); glassdoor(m, 5, 4, 0, .8, 6.6, GOLD); [m.box(4.6, 3, .3, x, 2, 6.6, GLASS, 0, mask=WIN) for x in (-8.6, 8.6)]
    m.push(0, 6.6, -2, rx=-.12); m.box(58, 29, 3.2, 0, 0, 0, 0x22242c, 1.2, seg=10); m.box(55.6, 26.4, .2, 0, 1.3, 1.62, 0x101418, 0); m.ball(.5, -25.8, 14.5, 1.8, 0x3a5a7a, 6, 4, GLOSS); [m.box(4, .5, 1.2, x, 28.8, 0, TIN, 0) for x in (10, 16)]; m.pop()
    for x in (-19, 19): m.beam((x, .8, -9), (x, 20, -4.6), 1.6, 1.6, 0x5a626c); m.beam((x, .8, 2), (x, 8, -2), 1.4, 1.4, 0x5a626c); m.box(3.4, 1, 14, x, .8, -3, 0x5a626c, .15)
    [lamp(m, x, 8.6, .8, 5) for x in (-15, 15)]; m.tube([(29, 20, -4), (33, 16, -5), (34, 4, -6), (30, 1.2, -8), (22, 1.2, -9)], .6, WHITE, 6); return m


# ───────── 소문난 왕국 (46~50) ─────────
def ruler(m, L, W, c=0xf2cc80, th=1.8):
    m.box(L, th, W, 0, 0, 0, c, .25, seg=14); m.box(L - .6, .06, 1, 0, th, W / 2 - .7, 0xd8a850, 0)
    n = int(L / 1.6)
    for k in range(n): h = 4.4 if k % 10 == 0 else 3 if k % 5 == 0 else 1.8; x = -L / 2 + 1 + k * 1.6; m.raw([(x - .16, th + .04, -W / 2 + .4), (x - .16, th + .04, -W / 2 + .4 + h), (x + .16, th + .04, -W / 2 + .4 + h), (x + .16, th + .04, -W / 2 + .4)], [(0, 1, 2, 3)], 0x4a3420, PLAIN, 0, ao=0)
@model
def runway():  # 자 활주로 (가장자리를 따라 눕는다: 길이 방향 z)
    m = Model('runway', 441, dist=8); m.push(k=.5); m.push(0, 0, 0, ry=math.pi / 2); ruler(m, 168, 21); [m.box(7, .06, 1.2, -66 + k * 14, 1.82, 0, WHITE, 0) for k in range(10)]
    for q in (-1, 1): [m.box(9, .06, 1, q * 76, 1.82, -5 + k * 2.6, WHITE, 0) for k in range(5)]
    for k in range(12): [m.ball(.62, -80 + k * 14.5, 2.4, q * 9.4, (0x7ad0ff if k % 11 else 0xff7a5a), 6, 4, GLOW) for q in (-1, 1)]
    m.pop()
    m.push(-19 + 2, 0, 62); m.box(15, 1, 20, 0, 0, 0, STONE, .2); m.cyl(4.4, 5, 22, 0, .8, -3, 0xe04a5a, 14, .3, seg=2, mask=GLOSS); m.cyl(5, 4.6, 1.4, 0, 22.8, -3, GOLD, 14, mask=METAL); m.lathe([(5, 0), (6.2, 5.4), (6.4, 5.6), (6.4, 6.4), (0, 7.6)], 12, 0, 24.2, -3, [0xbfe0ea, WHITE, WHITE, WHITE], WIN); m.rod((0, 31, -3), (0, 38, -3), .25, TIN, 5); m.ball(.8, 0, 38, -3, 0xff5a4a, 6, 4, GLOW)  # 관제탑은 립스틱 뚜껑
    m.box(13, 6, 8, 0, .8, 7, CREAM, .2, seg=4); m.box(14, .7, 9, 0, 6.8, 7, 0x3d7be4, .12); glassdoor(m, 4, 4, 0, .8, 11.2, 0x3d7be4); [pane(m, 2, 2.2, x, 4.2, 11.1) for x in (-4.6, 4.6)]; [pane(m, 2.4, 2.2, 6.6, 4.2, z, math.pi / 2) for z in (5, 9)]; m.pop()
    m.push(13.4, 0, -60); m.rod((0, 0, 0), (0, 11, 0), .3, WHITE, 5); m.lathe([(1.6, 0), (.9, 7), (0, 7)], 8, 0, 10.4, 0, [0xe4573d], rz=-1.3); m.pop(); return m

@model
def plane():  # 종이비행기 (앞이 +z)
    m = Model('plane', 443, dist=6, ground=False); W = 0xfdfcf6; V = [(0, .6, 15), (-11, 3.2, -11), (-1.1, 2.2, -11), (0, -3.4, -9), (1.1, 2.2, -11), (11, 3.2, -11)]
    F = [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 5, 4)]; m.raw(V + V, F + [tuple(6 + i for i in f[::-1]) for f in F], [W, 0xe4e6ea, 0xe4e6ea, W, W, 0xe4e6ea, 0xe4e6ea, W], PLAIN, 0, ao=0)
    for q in (-1, 1): m.raw([(q * 9.6, 3.12, -10.8), (q * 6.6, 2.94, -10.8), (q * 3.6, 2.2, -1)], [(0, 1, 2) if q < 0 else (2, 1, 0)], 0xe4573d, PLAIN, 0, ao=0)
    for k in range(2): m.ball(1, 0, 3.4, 1.6 - k * 3.4, 0xf0c8a0, 7, 5); m.lathe([(1.12, 0), (1.1, .5), (0, 1.2)], 7, 0, 3.6, 1.6 - k * 3.4, 0x8a5a32); m.ball(1.1, 0, 2.2, 1.6 - k * 3.4, (0x3d7be4, 0xe4573d)[k], 7, 4)
    m.rod((0, 2.6, -8), (0, 8, -9), .18, INK, 4); m.prism([(0, 0), (-4.4, 1.4), (0, 2.8)], .15, 0, 5, -9, 0xffd24a, 0, ry=math.pi / 2); return m

@model
def spa():  # 찻주전자 온천
    m = Model('spa', 445, dist=16); C, G = 0x7ab0a4, 0xf4e8cc; m.box(46, .8, 34, 0, 0, 0, 0x9a9484, .3); X, R = -9, 14.6
    m.lathe([(8, 0), (9, 1), (R - 1, 6), (R, 12), (R - 1.4, 18), (9.6, 22.4), (7, 23.4)], 26, X, .8, -3, [C, C, C, C, G, C], GLOSS, 80); m.lathe([(8.2, 0), (7.6, 1.6), (3, 3.4), (1, 3.8), (1.4, 5.2), (2.2, 6.6), (1.2, 7.8), (0, 8)], 20, X, 24, -3, C, GLOSS, 80)
    m.tube([(X + 12, 9, -2), (X + 18, 12, -1), (X + 21, 18, 0), (X + 24.6, 21.6, .8)], 3.2, C, 10, GLOSS, r1=1.7); m.tube([(X - 11.6, 19, -3), (X - 19, 21, -3), (X - 21, 14, -3), (X - 17, 8, -3), (X - 12.6, 7, -3)], 1.4, C, 8, GLOSS)
    m.tube([(X + 24.8, 21.4, .8), (X + 26.4, 19, 1), (X + 27, 12, 1.2), (X + 27, 3, 1.2)], 1.1, 0xa8e0f0, 7, GLOSS, r1=1.5)
    m.lathe([(9, 0), (11.6, 1), (12.4, 4), (11.6, 4), (11, 3.2), (0, 3.2)], 26, 14, .8, 3, [G, C, G, G, 0x6ac4dc], GLOSS); m.torus(4, .12, 14 + 4, 4.1, 2, WHITE, 14, 3); m.torus(6, .1, 14 + 4, 4.08, 2, WHITE, 14, 3, a0=2, a1=5.4)
    for x, z, c in ((9, 6, 0xffffff), (13.6, 9.6, 0xe46aa5), (17, 7.4, 0xffd24a)): m.ball(1.1, x, 4.8, z, 0xf0c8a0, 8, 5); m.box(1.7, .5, 1.5, x, 5.7, z, c, .1); m.ball(1.2, x, 3.6, z, 0xf0c8a0, 7, 4)
    [(m.push(X, 0, -3, ry=a), pane(m, 3, 3, 0, 12.6, R + .05, fr=G), m.pop()) for a in (-.95, -.4, .95)]; m.push(X, 0, -3, ry=.28); m.box(9, 8.4, 4, 0, .8, R - .6, 0x8a5a32, .2); m.box(10.6, .8, 6, 0, 9, R - .2, 0x3a4a5a, .15); m.box(4.6, 6, .3, 0, 1, R + 1.5, 0x2a1c14, 0); [m.box(1.4, 3.4, .1, -1.5 + k * 1.5, 4.4, R + 1.8, (0xc4392c, 0xd84a3a, 0xc4392c)[k], 0) for k in range(3)]; m.pop()
    [m.stones(4, 1.6, 3, x=x, z=z, size=2.4) for x, z in ((4, 14), (23, 13), (24, -8))]; m.bush(1.8, -20, 13, 0x4f8a3e); m.lantern(3.4, 1.4, 10, .9); m.lantern(-17, 1.4, 14, .9); return m

@model
def globe():  # 스노볼 식물원 (유리는 게임에서 씌운다)
    m = Model('globe', 447, dist=16); m.lathe([(18.4, 0), (18, 2), (15.4, 7), (15.8, 8.4), (13, 8.4), (0, 8.4)], 30, 0, 0, 0, [0x8a4a30, 0x8a4a30, GOLD, GOLD, 0x6a9a48], jit=.01); m.torus(16.9, .4, 0, 4.4, 0, GOLD, 30, 5, METAL)
    glassdoor(m, 4.4, 4.8, 0, .4, 17.6, GOLD); [(m.push(0, 0, 0, ry=a), pane(m, 2.6, 2.4, 0, 4, 17.4, fr=GOLD, sill=False), m.pop()) for a in (-1, -.55, .55, 1)]
    m.lathe([(12.6, 8.4), (8, 9.6), (0, 10.2)], 20, 0, 0, 0, 0x5f9f48, wob=.03)
    def palm(x, z, h, t): P = [(x, 8.6, z), (x + t * .4, 8.6 + h * .5, z), (x + t, 8.6 + h, z)]; m.tube(P, .7, 0x9a7444, 6, r1=.45); [m.push(x + t, 8.6 + h, z, ry=k * TAU / 7) and (m.raw([(0, 0, 0), (.9, .8, 3), (0, -1.6, 6.8), (-.9, .8, 3)], [(0, 1, 2, 3), (3, 2, 1, 0)], 0x3f9a4a, PLAIN, 0, ao=0), m.pop()) for k in range(7)]; m.ball(.6, x + t + .6, 8.2 + h, z + .4, 0xe08a3a, 6, 4)
    palm(-4, -2, 15, -2); palm(5, -4, 18, 2); palm(1, 2.6, 11, -1)
    for k in range(9): a = k * 2.4; r = 4 + k * .8; m.rod((math.sin(a) * r, 9, math.cos(a) * r), (math.sin(a) * r, 12, math.cos(a) * r), .22, 0x4f8a3e, 4); m.ball(1.1, math.sin(a) * r, 12.4, math.cos(a) * r, (0xe4573d, 0xf4a0b8, 0xffd24a, 0xffffff, 0x9a6ac0)[k % 5], 8, 5, k=(1, .6, 1))
    [m.bush(1.7, x, z, 0x4f8a3e, y=8.8) for x, z in ((-9, 3), (9, 2), (0, -9), (-7, -7))]; m.lathe([(2.6, 0), (0, .03)], 12, 6, 9.6, 6, 0x6ac4dc, GLOSS); return m

@model
def blocks():  # 나무 블록 탑
    m = Model('blocks', 449, dist=16); m.box(30, .9, 30, 0, 0, 0, STONE, .25); L, w, h = 21, 6.8, 4.5; y = .8
    for r in range(15):
        for k in range(3):
            if (r, k) in ((3, 0), (5, 2), (8, 1), (9, 0), (11, 2), (12, 1)): continue
            o = {(2, 2): 7, (6, 0): 8, (10, 1): 6.4, (13, 0): 5}.get((r, k), m.rnd.uniform(-.7, .7)); c = m.jit((0xe0b070, 0xd8a460, 0xe8bc80)[(r + k) % 3], .06); q = (k - 1) * (w + .2)
            m.push(m.rnd.uniform(-.2, .2), y, 0, ry=(r % 2) * math.pi / 2 + m.rnd.uniform(-.025, .025)); m.box(w, h - .1, L, q, 0, o, c, .3)
            if r and o < 2 and k != 1 or r and o < 2 and r % 3 == 0: m.box(2.6, 2.3, .2, q, 1.1, L / 2 + o + .02, GLASS, 0, mask=WIN); m.box(3.2, .3, .5, q, .7, L / 2 + o + .1, WOOD, 0)
            if o > 4: [m.box(.25, 1.7, .25, q + t * 2.9, h - .1, L / 2 + s, WOOD, 0) for t in (-1, 1) for s in (1, o - .4)]; m.box(w - .8, .25, .25, q, h + 1.5, L / 2 + o - .4, WOOD, 0); m.bush(.9, q, L / 2 + o - 2.4, 0x5a9a46, 0xf4a0b8, y=h - .2)
            m.pop()
        y += h
    m.box(8, 5, 8, 0, y, 0, CREAM, .2); m.push(0, 0, 0); m.gable_roof(10.4, 4.4, 10, y + 5, RED, PLAIN, rows=3, cols=5, gab=CREAM); m.pop(); pane(m, 2.4, 2.6, 0, y + 2.8, 4.1); m.rod((0, y + 9, 0), (0, y + 15, 0), .25, INK, 5); m.prism([(0, 0), (4.6, 1.3), (0, 2.6)], .2, 0, y + 12, 0, 0xffd24a, 0)
    glassdoor(m, 5, 5.4, 0, .8, 10.9, WOOD); m.tube([(12.4, 0, 9), (12.4, y - 9, 9)], .28, INK, 4); m.box(4, 4.6, 4, 12.8, 24, 9, 0xd8433a, .2); m.box(3, 2.4, .2, 12.8, 25.4, 11.1, GLASS, 0, mask=WIN); return m

@model
def calc():  # 계산기 은행
    m = Model('calc', 451, dist=16); m.box(42, .9, 28, 0, 0, 0, STONE, .25); m.push(0, 8, -4, rx=-.16); m.box(33, 47, 6, 0, 0, 0, 0x3a4048, 1.1, seg=9); m.box(31, 45, .4, 0, 1, 3, 0x4a525c, .1)
    m.box(27, 9, .6, 0, 35, 3.1, 0x22262c, .1); m.box(25.4, 7.4, .3, 0, 35.8, 3.4, 0xb8d890, 0, mask=GLOW); word(m, '5000000', -11.8, 37.2, 3.62, .84, 0x2a3a20)
    ks = [0xe0e4e8] * 16; ks[0] = 0xe4573d; [ks.__setitem__(i, 0xf0a03a) for i in (3, 7, 11, 15)]
    for i in range(16): m.box(5.2, 5, 1.6, -10.2 + i % 4 * 6.8, 27 - i // 4 * 7.6, 3.6, ks[i], .35)
    m.pop()
    m.box(26, 7, 12, 0, .8, 5, WHITE, .2, seg=5); [m.cyl(.95, 1.1, 7, x, 1, 12.4, WHITE, 10) for x in (-11, -6.6, 6.6, 11)]; m.box(27.4, 1.4, 14.4, 0, 7.8, 6, WHITE, .2); m.prism([(-13.7, 0), (13.7, 0), (0, 5)], 13, 0, 9.2, 6.2, 0xe8e2d4, .2); m.lathe([(2.2, 0), (2.2, .5), (0, .6)], 16, 0, 11.4, 12.7, GOLD, METAL, rx=math.pi / 2); word(m, 'W', -1.4, 10.3, 13.4, .4, 0x8a5a1a)
    glassdoor(m, 5, 5.4, 0, .9, 11.1, GOLD); [m.box(29 - k, .4, 1.6, 0, .9 - k * .28, 14.4 + k * 1.2, STONE, .08) for k in range(2)]
    for x, n in ((17, 6), (-17.4, 4), (18.4, 3)): [m.cyl(2.7, 2.7, .7, x + m.rnd.uniform(-.2, .2), .9 + k * .75, 9 if x < 18 else 3, GOLD if k % 3 else 0xd89a3a, 16, .1, mask=METAL) for k in range(n)]
    return m


# ───────── 탁자 제국 (51~55) ─────────
@model
def lookout():  # 연필 망루
    m = Model('lookout', 453, dist=16); C = 0xf2c230; m.cyl(11, 12.4, 3, 0, 0, 0, STONE, 14, .3); m.cyl(7.4, 8.4, 5, 0, 3, 0, 0x8a5a32, 12, .3)
    m.lathe([(4.6, 4), (4.6, 78)], 6, 0, 0, 0, [C], sm=10); m.lathe([(4.75, 9), (4.75, 13)], 6, 0, 0, 0, 0x2a6a4a, sm=10); m.lathe([(4.6, 78), (1.5, 90), (.9, 92.4), (0, 96)], 12, 0, 0, 0, [0xecc890, 0x3a3a40, 0x3a3a40], sm=40)
    m.lathe([(5, 60), (11, 63), (11.6, 63.2), (11.6, 64.2), (0, 64.2)], 14, 0, 0, 0, [WOOD, PLANK, PLANK, PLANK]); [m.rod((math.sin(a) * 11, 64, math.cos(a) * 11), (math.sin(a) * 11, 72.6, math.cos(a) * 11), .36, WOOD, 5) for a in [k * TAU / 7 for k in range(7)]]; m.torus(11, .3, 0, 67, 0, WOOD, 21, 4)
    m.lathe([(12.8, 72.4), (12.4, 73.2), (4.4, 78)], 14, 0, 0, 0, [0xc4533a, 0xc4533a], jit=.05); m.push(0, 64.4, 0, ry=2.7); m.rod((4, 3, 0), (4, 0, 0), .5, INK, 5); m.push(4, 3.6, 8, rx=.12); m.lathe([(1.1, -3), (1.3, 3), (1.6, 3), (1.6, 5), (0, 5)], 9, 0, 0, 0, GOLD, METAL, rx=math.pi / 2); m.pop(); m.pop(); m.lantern(-7, 65, 6, 1)
    n = 40; [m.push(0, 8 + k * 1.34, 0, ry=k * .52) and (m.box(2.2, .4, 4.2, 0, 0, 6.2, PLANK, 0), m.pop()) for k in range(n)]; m.tube([(math.sin(k * .52) * 8.2, 11 + k * 1.34, math.cos(k * .52) * 8.2) for k in range(0, n)], .22, WOOD, 4)
    m.door(3.4, 5.4, 0, 3, 8, 0x8a4a30, DARK); [m.box(5, .5, 1.6, 0, .2 + k * .95, 13.4 - k * 1.1, STONE2, .1) for k in range(3)]; return m

@model
def lift():  # 실패 승강기 (탁자 가장자리. 줄과 바구니는 게임에서)
    m = Model('lift', 455, dist=16); m.box(30, 1, 26, -4, 0, 0, PLANK, .2, seg=5); 
    for z in (-10, 10): m.beam((-14, 1, z), (-2, 22, z), 2, 1.8, WOOD); m.beam((8, 1, z), (-2, 22, z), 2, 1.8, WOOD); m.beam((-9, 9.6, z), (4, 9.6, z), 1.2, 1.2, WOOD); m.lathe([(1.8, 0), (1.8, 1.4), (0, 1.4)], 10, -2, 22, z + (1 if z > 0 else -2.4), GOLD, METAL, rx=math.pi / 2)
    m.beam((-2, 22, 0), (24, 30, 0), 2, 2.2, WOOD); m.beam((-2, 22, 0), (-13, 14, 0), 1.6, 1.6, WOOD); m.box(6, 4, 6, -13, 10, 0, STONE2, .3); m.lathe([(2.6, -1), (2, 0), (2.6, 1)], 14, 24, 30, 0, TIN, METAL, rx=math.pi / 2); m.box(7, 7, 7, 4, 1, 7, CREAM, .2); m.box(8, .8, 8, 4, 8, 7, RED, .1); pane(m, 3, 3, 4, 5, 10.6)
    m.crate(4, -13, 1, 9, fill=0xf0b040); m.barrel(1.7, 3.6, -13, 1, -9)
    m.part('drum', (-2, 22, 0)); m.push(-2, 22, 0, rx=math.pi / 2); m.cyl(8.4, 8.4, 1.6, 0, -8.6, 0, 0xc89a62, 20, .2, bottom=True); m.cyl(8.4, 8.4, 1.6, 0, 7, 0, 0xc89a62, 20, .2, bottom=True); m.lathe([(6.6, -7), (6.9, 0), (6.6, 7)], 20, 0, 0, 0, 0xd8433a); [m.torus(6.9, .24, 0, -6 + k * 1.34, 0, 0xb8332c, 20, 3) for k in range(10)]; [m.box(1.2, .3, 13, 0, y, 0, 0x9a6a3a, 0) for y in (8.6,)]; m.pop(); return m

@model
def basket():
    m = Model('basket', 457, dist=5); m.lathe([(4.4, 0), (5.6, 5), (5.2, 5), (4.2, .6), (0, .6)], 14, 0, 0, 0, [0xb8864a, 0xb8864a, 0x8a6030, 0x8a6030], jit=.08); [m.torus(4.5 + k * .28, .26, 0, .6 + k * 1.1, 0, 0xd0a060, 14, 4) for k in range(5)]
    [m.rod((math.sin(a) * 5.4, 4.8, math.cos(a) * 5.4), (0, 14, 0), .16, 0xe8dcc0, 4) for a in (.5, 2.6, 4.7)]
    for x, z, c in ((-1.8, .6, 0x3d7be4), (1.8, -.6, 0xe4b23d)): m.ball(1.2, x, 3.6, z, c, 8, 5); m.ball(1.05, x, 5.6, z, 0xf0c8a0, 8, 5)
    return m

@model
def span():  # 자 다리 한 토막 (길이 150, 앞뒤가 z)
    m = Model('span', 459, dist=7, ground=False); L = 150; m.push(k=.5); m.push(0, 0, 0, ry=math.pi / 2); ruler(m, L, 21, th=2.2); m.raw([(-L / 2, 0, -10.5), (L / 2, 0, -10.5), (L / 2, 0, 10.5), (-L / 2, 0, 10.5)], [(0, 1, 2, 3)], 0xc49a50, PLAIN, 0)
    for q in (-1, 1):
        for k in range(16): x = -L / 2 + 2.5 + k * 9.66; m.rod((x, 2, q * 9.7), (x, 8, q * 9.7), .3, 0xd0d4da, 5, mask=METAL); m.ball(.95, x, 8.5, q * 9.7, (0xe4573d, 0x3d7be4, 0xf0b040, 0x2fa67a)[k % 4], 7, 5, GLOSS); 
        for h in (5, 7.4): m.beam((-L / 2, h, q * 9.7), (L / 2, h, q * 9.7), .3, .3, 0xf4ecd8)
        for k in range(8): m.ball(.8, -L / 2 + 7 + k * 19.4, 10.2, q * 9.7, 0xffe9a0, 6, 4, GLOW); m.rod((-L / 2 + 7 + k * 19.4, 2, q * 9.7), (-L / 2 + 7 + k * 19.4, 9.8, q * 9.7), .2, INK, 4)
    m.pop(); return m

@model
def gate():  # 다리 앞 클립 문
    m = Model('gate', 461, dist=10)
    for q in (-1, 1): m.box(5, 2, 6, q * 13, 0, 0, STONE, .2); m.rod((q * 13, 1, 0), (q * 13, 26, 0), 1.1, 0xe0b040, 8, mask=METAL); m.box(3, 9, .2, q * 13, 12, 1.4, 0xc4333a, 0); m.ball(1.4, q * 13, 34, 0, 0xffe9a0, 8, 5, GLOW)
    m.tube([(-13, 25, 0)] + [(-math.cos(a) * 13, 26 + math.sin(a) * 9, 0) for a in [k * math.pi / 12 for k in range(1, 12)]] + [(13, 25, 0)], 1.1, 0xe0b040, 8, METAL); m.box(19, 5.6, 1.4, 0, 21, 0, 0x8a5a32, .25); [m.ball(.8, -7 + k * 3.5, 23.8, .9, (0xe4573d, 0xffd24a, 0x5a9a46, 0x3d7be4, 0xe46aa5)[k], 7, 4) for k in range(5)]; return m

@model
def chair():  # 의자. 앉는 자리 윗면이 y=0, 등받이는 -z
    m = Model('chair', 463, ground=False, dist=13); m.push(k=1 / 3); C, S = 0xa0683a, 105; m.box(S * 2, 9, S * 2, 0, -9, 0, C, 3, seg=26, bottom=True); m.box(S * 2 - 22, 9, S * 2 - 26, 0, -1.6, 6, 0xc4574a, 4, seg=22)
    for x in (-S + 10, S - 10):
        m.box(14, 262, 14, x, -270, S - 10, C, 2, seg=40, top=1.0); m.box(14, 262, 14, x, -270, -S + 9, C, 2, seg=40); m.push(x, -4, -S + 9, rx=-.1); m.box(14, 214, 13, 0, 0, 0, C, 3, seg=30); m.pop(); m.box(8, 12, S * 2 - 30, x, -120, 0, C, 2)
    m.push(0, -4, -S + 9, rx=-.1); m.box(S * 2 - 24, 44, 9, 0, 164, 0, mixc(C, 0xffffff, .08), 3, seg=22); m.box(S * 2 - 24, 16, 8, 0, 52, 0, C, 2.4, seg=22); [m.box(13, 100, 6, -62 + k * 31, 66, 0, C, 2, seg=26) for k in range(5)]; m.pop()
    [m.box(S * 2 - 30, 12, 8, 0, -150, z, C, 2) for z in (-S + 9,)]; [m.ball(5, x, 7.2, z + 6, 0xa84438, 10, 5, k=(1, .35, 1)) for x in (-40, 40) for z in (-40, 40)]; return m


# ───────── 길 위 ─────────
@model
def auto():  # 바퀴는 단추 (앞이 +z)
    m = Model('auto', 465, dist=5); m.box(4.6, 2, 8.4, 0, 1, 0, RT, .5, mask=TINT); m.box(4, 1.9, 4.6, 0, 2.9, -.4, RT, .5, mask=TINT, top=.84); m.box(3.7, 1.3, 4.75, 0, 3.1, -.4, 0x9cc4d8, .1, mask=WIN); m.box(4.2, 1.2, 3.4, 0, 3.15, -.4, 0x9cc4d8, .1, mask=WIN)
    [m.lathe([(1.15, -.35), (1.15, .35), (.7, .4), (0, .3)], 10, x, 1.15, z, [0x2a2a30, 0x2a2a30, 0xe8dcc0], rz=-q * math.pi / 2) for x, q in ((-2.2, -1), (2.2, 1)) for z in (-2.6, 2.6)]; [m.ball(.5, x, 2, 4.2, 0xfff0b0, 6, 4, GLOW) for x in (-1.5, 1.5)]; [m.box(.8, .5, .2, x, 2, -4.2, 0xff5040, 0, mask=GLOW) for x in (-1.5, 1.5)]; return m

@model
def street():  # 가로등 (성냥개비)
    m = Model('street', 467, dist=5); m.box(.9, 11, .9, 0, 0, 0, 0xe8cc98, 0); m.box(1.8, .8, 1.8, 0, 0, 0, STONE2, 0); m.beam((0, 10.4, 0), (3, 11.6, 0), .6, .6, 0xe8cc98); m.ball(1.1, 3.2, 10.8, 0, 0xffe9a0, 7, 5, GLOW); m.lathe([(1.7, 11.2), (0, 12.6)], 7, 3.2, 0, 0, 0xc4392c); return m


# ───────── 길가에 저절로 들어서는 동네 (많이 놓으므로 아주 가볍게) ─────────
def lodge(m, W, D, H, wall, x=0, z=0, rh=6, floors=1, over=1.6, cols=2):
    m.box(W + 1.6, .6, D + 1.6, x, 0, z, STONE, 0); m.box(W, H, D, x, .5, z, wall, 0); m.prism([(-W / 2 - over, 0), (W / 2 + over, 0), (0, rh)], D + over * 2, x, H + .3, z, RT, 0, TINT)
    for f in range(floors):
        y = .5 + H * (f + .56) / floors
        for k in range(cols):
            if f == 0 and k == 0: m.box(2.6, 4.2, .3, x - W * .22, .6, z + D / 2 + .1, WOOD, 0); m.box(3.6, .5, 1.6, x - W * .22, .3, z + D / 2 + 1, STONE, 0); continue
            pane(m, 2.6, 2.6, x + (k - (cols - 1) / 2) * W * .44 if cols > 1 else x, y, z + D / 2 + .05, sill=False)
        for q in (-1, 1): pane(m, 2.4, 2.4, x + q * (W / 2 + .05), y, z, q * math.pi / 2, sill=False)

@model
def nook0():  # 박공집과 울타리
    m = Model('nook0', 471, dist=8); lodge(m, 13, 11, 7, 0xf4e6cc, rh=6.4); m.box(1.8, 6, 1.8, 3.6, 8, -2, 0xa86048, 0)
    for x in (-8, -4.6, 4.6, 8): m.box(.6, 2.4, .5, x, 0, 9.6, WHITE, 0)
    for q in (-1, 1): m.box(4.6, .5, .3, q * 6.3, 1.4, 9.6, WHITE, 0)
    tree(m, 9, 3, r=2); return m
@model
def nook1():  # 이층집
    m = Model('nook1', 473, dist=8); lodge(m, 11, 11, 13, 0xe8d0b4, rh=5.6, floors=2); m.box(9, .5, 2.4, 0, 7.4, 6.4, RT, 0, mask=TINT); [m.box(.4, 6.8, .4, q * 4, .6, 7.2, WHITE, 0) for q in (-1, 1)]; m.box(1.6, 5, 1.6, -3, 14, -2.4, 0x8a8f98, 0); tree(m, -8.6, -2, r=2.2, c=0x5a9444); return m
@model
def nook2():  # 옥상 있는 집
    m = Model('nook2', 475, dist=8); m.box(15.6, .6, 13.6, 0, 0, 0, STONE, 0); m.box(14, 16, 12, 0, .5, 0, 0xf6f0e4, 0); m.box(15, .9, 13, 0, 16.4, 0, RT, 0, mask=TINT); m.box(14.8, .6, 12.8, 0, 5.8, 0, RT, 0, mask=TINT)
    [pane(m, 3, 2.7, x, y, 6.05, sill=False) for x in (-4.4, 0, 4.4) for y in (9.4, 13.8)]; glassdoor(m, 3.6, 3.8, 0, .6, 6.2, 0x7a5a48); [pane(m, 2.6, 2.6, q * 7.05, y, 0, q * math.pi / 2, sill=False) for q in (-1, 1) for y in (3.6, 9.4, 13.8)]
    m.cyl(2, 2, 3, 3.6, 17.2, -2.6, 0x3d7be4, 8); m.box(5, .8, 3, -3.4, 17.2, 2.4, 0x9a6a44, 0); m.bush(1.3, -3.4, 2.4, 0x5a9444, 0xffd24a, y=17.9); return m
@model
def nook3():  # 쌈지 공원
    m = Model('nook3', 477, dist=8); m.box(20, .5, 15, 0, 0, 0, 0x74a850, .2); m.box(3, .1, 15, 0, .5, 0, 0xe0c890, 0); tree(m, -6, -3, .4, 2.8); tree(m, 6.4, -3.6, .4, 2.4, 0x6aa446); tree(m, 6.8, 4, .4, 1.9)
    m.box(5, .5, 1.6, -5.4, 1.8, 4, WOOD, 0); m.box(5, 1.8, .4, -5.4, 2.2, 3.2, WOOD, 0); [m.box(.5, 1.6, 1.4, -5.4 + q * 2, .4, 4, INK, 0) for q in (-1, 1)]; lamp(m, 2.6, 5.4, .4, 6); m.bush(1.2, -8.4, -6, 0x4f8a3e, 0xe46aa5, y=.4); return m
@model
def nook4():  # 줄무늬 차양 가게
    m = Model('nook4', 479, dist=8); m.box(17.6, .6, 12.6, 0, 0, 0, STONE, 0); m.box(16, 8.4, 11, 0, .5, 0, 0xf0d8b8, 0); m.box(16.8, 3.2, .8, 0, 8.4, 5.4, RT, 0, mask=TINT); m.box(16.6, .7, 11.6, 0, 8.7, 0, 0xd8c8b0, 0); awning(m, 16, 0, 7.6, 5.6, 3.4, n=6)
    m.box(5, 4, .3, -4.4, 1.6, 5.6, 0xffe0a0, 0, mask=WIN); m.box(5, 4, .3, 4.8, 1.6, 5.6, 0xffe0a0, 0, mask=WIN); m.box(2.8, 5, .3, .2, .6, 5.6, WOOD, 0); m.crate(1.8, -5.6, .6, 8, fill=0xe4573d); m.crate(1.8, -2.6, .6, 8.4, fill=0xf0b040); m.box(3, 2, 3, 4, 9.2, -2, TIN, 0); return m


# ───────── 기념품 (이웃 마을에서 온 것) ─────────
def relic(fn):
    n = 'r_' + fn.__name__[2:]; k = 500 + len(MODELS)
    def make(): m = Model(n, k, dist=5, ao=.8); m.cull = False; fn(m); return m
    MODELS[n] = make; return fn
@relic
def R_stamp2(m): m.box(22, 1, 27, 0, 0, 0, WHITE, .1, rx=.0); m.box(18, .2, 23, 0, 1, 0, 0x8ac4e0, 0); m.box(18, .25, 9, 0, 1, 7, 0x5a9a46, 0); m.ball(3, 4, 1.2, -5, 0xffd24a, 10, 4, k=(1, .15, 1)); [m.box(5, .4, 4 + k * 2, -5 + k * 5, 1.1, 1, (0xe4573d, 0xf4ecd4, 0x7a4fc9)[k], 0) for k in range(3)]
@relic
def R_succu(m): m.lathe([(6, 0), (8, 8), (9, 8.4), (9, 10.6), (7.6, 10.6), (0, 10)], 18, 0, 0, 0, [0xf4ecd8, 0xf4ecd8, 0xf4ecd8, 0xf4ecd8, 0x6a4a34]); [m.push(0, 10, 0, ry=k * 2.4) and (m.ball(3.4 - k * .18, 0, .6 + k * .5, 6 - k * .42, mixc(0x6aa878, 0xe8a0a8, k * .03), 8, 4, k=(.62, .42, 1.1), rx=-k * .07), m.pop()) for k in range(13)]
@relic
def R_marker(m): m.push(0, 3.4, 0, rz=math.pi / 2); m.lathe([(3.4, -20), (3.4, 10), (2.6, 11), (2.6, 13), (3.5, 13.2), (3.5, 25), (2.8, 26), (0, 26)], 14, 0, 0, 0, [0xf4e44a, 0xf4e44a, 0x3a3a40, 0x3a3a40, 0xe8d42a, 0xe8d42a], GLOSS); m.lathe([(0, -20), (3.4, -20)], 14, 0, 0, 0, 0x3a3a40); m.pop()
@relic
def R_shell(m):
    for k in range(9): a = (k - 4) * .24; m.push(0, 1, 8, ry=a); m.ball(2.9, 0, 1, -11, 0xf4c8b8 if k % 2 else 0xfae4d4, 8, 5, k=(.72, .6, 3.6)); m.pop()
    m.ball(3.4, 0, 1.6, 8, 0xf4d4c4, 10, 5, k=(1.4, .6, .8))
@relic
def R_dice2(m):
    m.push(-6, 0, 0, ry=.4); m.box(12, 12, 12, 0, 0, 0, 0xc4283a, 1.6, seg=4, mask=GLOSS); [m.ball(1.2, x, 6 + y, 6, WHITE, 8, 4, k=(1, 1, .25)) for x in (-3, 3) for y in (-3, 0, 3)]; [m.ball(1.2, x, 12, z, WHITE, 8, 4, k=(1, .25, 1)) for x, z in ((-3, -3), (3, 3), (0, 0))]; [m.ball(1.2, 6, 6 + y, z, WHITE, 8, 4, k=(.25, 1, 1)) for y, z in ((-3, 3), (3, -3))]; m.pop()
@relic
def R_whistle(m): m.lathe([(0, -5), (6.4, -5), (6.8, -4), (6.8, 4), (6.4, 5), (0, 5)], 20, 0, 6.8, 0, 0x3d7be4, GLOSS, rx=math.pi / 2); m.box(15, 5, 8, 9, 7.6, 0, 0x3d7be4, .8, mask=GLOSS); m.box(3, 1, 5, 4.6, 12.4, 0, INK, 0); m.torus(2.4, .5, -8.4, 9, 0, TIN, 12, 5, METAL, rx=math.pi / 2)
@relic
def R_bulb(m): m.push(0, 6.6, 0, rz=1.45); m.lathe([(0, -9), (1.6, -8.6), (3.4, -7), (3, -5.6), (3.4, -4.4), (3, -3.2), (3.4, -2), (3.2, -1)], 14, 0, 0, 0, TIN, METAL); m.lathe([(3.2, -1), (4, 3), (6.6, 8), (6.8, 12), (5, 16), (0, 18)], 16, 0, 0, 0, 0xfff4d0, GLOSS); m.pop()
@relic
def R_glove(m): m.box(16, 5, 17, 0, 0, 5, 0xe05a6a, 2, seg=4); [m.box(4.4, 4.6, 12, -6 + k * 4, 0, -8 + abs(k - 1.6) * 1.4, 0xe05a6a, 1.6) for k in range(4)]; m.push(9, 0, 4, ry=-.7); m.box(4.6, 4.4, 11, 0, 0, -3, 0xe05a6a, 1.6); m.pop(); m.box(17, 5.6, 5, 0, 0, 15, WHITE, 1.4, seg=3)
@relic
def R_origami(m):
    W = 0xf4a0b8; V = [(0, 12, 0), (-12, 20, 2), (12, 20, 2), (0, 3, 6), (0, 3, -6), (0, 19, 14), (0, 17, 18), (0, 18, -15), (-2.6, 8, 0), (2.6, 8, 0)]; F = [(0, 1, 8), (0, 2, 9), (8, 3, 0), (9, 3, 0), (8, 4, 0), (9, 4, 0), (3, 5, 0), (5, 6, 3), (4, 7, 0), (8, 3, 4), (9, 3, 4)]; m.raw(V + V, F + [tuple(10 + i for i in f[::-1]) for f in F], [W, W, WHITE, WHITE, W, W, WHITE, W, WHITE, W, W] * 2, PLAIN, 0, ao=0)
@relic
def R_magnet(m): m.push(0, 2.6, 0); [m.box(5, 5, 10, q * 7, -2.6, 9, 0xe0392c, .3) for q in (-1, 1)]; [m.box(5.1, 5.1, 5, q * 7, -2.6, 15, TIN, .3, mask=METAL) for q in (-1, 1)]; m.torus(7, 2.5, 0, 0, 4, 0xe0392c, 16, 8, a0=math.pi / 2, a1=math.pi * 1.5); m.pop()
@relic
def R_teabag(m): m.box(15, 2.6, 18, 0, 0, 0, 0xe8d8b4, 1.2, seg=4); m.box(13, 2.4, 11, 0, .4, 3, 0x8a5a30, 1); m.tube([(0, 1.6, -8), (4, .5, -14), (12, .4, -13), (15, .4, -5)], .25, WHITE, 4); m.box(7, .5, 7, 16, 0, -1, 0x5a9a46, 0, ry=.4)
@relic
def R_chairleg(m): m.lathe([(8, 0), (9, 1.6), (9, 6), (7, 6), (6.6, 2.4), (0, 2.4)], 20, 0, 0, 0, [0xc4574a, 0xc4574a, 0xe8b0a0, 0xa84438, 0xa84438]); [m.torus(9, .4, 0, 1.6 + k * 1.4, 0, 0xe8b0a0, 20, 4) for k in range(4)]; m.ball(2, 0, 3.4, 0, WHITE, 8, 5)

# ───────── 멀리서 보는 사람 (folk.py)
from folk import person_far
MODELS['folk_far'] = person_far
