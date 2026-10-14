"""Pixel-art prop sprites -> public/assets/prop/<name>_<v>.webp (drawn at 2x in game, bottom-centre anchored)."""
import numpy as np, os, math
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'prop')
os.makedirs(OUT, exist_ok=True)
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47


def hx(c): c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)


def ramp(c, n=5, lo=0.45, hi=1.45):
    b = hx(c); out = []
    for f in np.linspace(lo, hi, n):  # hue-shift: shadows cooler, highlights warmer
        col = b * f + (np.array([-10, -4, 14]) if f < 1 else np.array([16, 10, -8])) * abs(f - 1)
        out.append(np.clip(col, 0, 255))
    return out


class Spr:
    def __init__(s, w, h): s.w, s.h = w, h; s.c = np.zeros((h, w, 3)); s.a = np.zeros((h, w), bool)

    def shade(s, mask, pal, light=(-0.6, -0.8), cx=None, cy=None, rnd=None, amb=0.0, flat=False):
        ys, xs = np.nonzero(mask)
        if not len(xs): return
        cx = xs.mean() if cx is None else cx; cy = ys.mean() if cy is None else cy
        r = max(1, max(xs.max() - xs.min(), ys.max() - ys.min()) / 2)
        L = np.array(light) / np.hypot(*light)
        v = 0.55 - ((xs - cx) * L[0] + (ys - cy) * L[1]) / r * 0.55 if not flat else np.full(len(xs), 0.55)
        if rnd is not None: v = v + rnd.normal(0, 0.06, len(xs))
        v = v + amb + B4[ys % 4, xs % 4] / len(pal)
        idx = np.clip((v * len(pal)).astype(int), 0, len(pal) - 1)
        s.c[ys, xs] = np.array(pal)[idx]; s.a[ys, xs] = True

    def px(s, x, y, col):
        if 0 <= x < s.w and 0 <= y < s.h: s.c[y, x] = col; s.a[y, x] = True

    def outline(s, col='#120c10'):
        a = s.a; o = np.zeros_like(a)
        o[1:] |= a[:-1]; o[:-1] |= a[1:]; o[:, 1:] |= a[:, :-1]; o[:, :-1] |= a[:, 1:]
        o &= ~a; s.c[o] = hx(col); s.a |= o

    def save(s, name):
        im = np.dstack([np.clip(s.c, 0, 255), s.a * 255]).astype(np.uint8)
        ys, xs = np.nonzero(s.a); x0, x1 = xs.min(), xs.max()
        half = max(s.w // 2 - x0, x1 - s.w // 2) + 1  # keep bottom-centre anchor
        im = im[ys.min():s.h, max(0, s.w // 2 - half):min(s.w, s.w // 2 + half)]
        Image.fromarray(im, 'RGBA').save(os.path.join(OUT, name + '.webp'), lossless=True)


def circle(w, h, cx, cy, rx, ry=None, rnd=None, jag=0.0):
    ry = rx if ry is None else ry; Y, X = np.mgrid[0:h, 0:w]
    d = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2
    if rnd is not None and jag: d = d + rnd.normal(0, jag, d.shape)
    return d <= 1


def poly(w, h, pts):
    from PIL import ImageDraw
    im = Image.new('L', (w, h)); ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=1); return np.array(im).astype(bool)


def line(s, x0, y0, x1, y1, col, wdt=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / max(1, n); x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for k in range(wdt): s.px(int(round(x)) + k, int(round(y)), col)


# ------------------------------------------------------------------ props
def tree(v, leaf='#3b6e45', bark='#5a3d27', w=48, h=64, autumn=False):
    rnd = np.random.default_rng(10 + v); s = Spr(w, h); cx = w // 2
    trunk = poly(w, h, [(cx - 3, h - 1), (cx + 3, h - 1), (cx + 2, h - 26), (cx - 2, h - 26)])
    trunk |= poly(w, h, [(cx - 5, h - 1), (cx - 3, h - 4), (cx - 2, h - 1)]) | poly(w, h, [(cx + 5, h - 1), (cx + 3, h - 4), (cx + 2, h - 1)])
    s.shade(trunk, ramp(bark, 4), light=(-1, 0), rnd=rnd)
    for k in range(rnd.integers(3, 6)):  # bark grooves
        y = rnd.integers(h - 24, h - 2); s.px(cx + rnd.integers(-1, 2), y, ramp(bark)[0])
    pal = ramp(leaf, 5)
    blobs = [(cx, h - 40, 14, 12)] + [(cx + rnd.integers(-11, 12), h - 34 - rnd.integers(0, 16), rnd.integers(7, 11), rnd.integers(6, 9)) for _ in range(6)]
    blobs.sort(key=lambda b: -b[1])  # back (higher) first so front clusters overlap
    for bx, by, rx, ry in sorted(blobs, key=lambda b: b[1]):
        m = circle(w, h, bx, by, rx, ry, rnd, 0.09)
        s.shade(m, pal, cx=bx, cy=by, rnd=rnd)
        s.c[m & (np.roll(m, -1, 0) == 0)] = pal[0] * 0.8  # dark underside rim of each cluster
    for _ in range(26):  # leaf sparkle highlights
        y, x = rnd.integers(h - 56, h - 26), rnd.integers(cx - 16, cx + 16)
        if s.a[y, x] and y < h - 34: s.px(x, y, pal[-1])
    s.outline(); return s


def bush(v, leaf='#2f5a38'):
    rnd = np.random.default_rng(20 + v); w, h = 32, 22; s = Spr(w, h); pal = ramp(leaf)
    for bx, by, r in [(10, 13, 8), (22, 13, 8), (16, 9, 8)]:
        m = circle(w, h, bx + rnd.integers(-1, 2), by, r, r - 1, rnd, 0.08); s.shade(m, pal, cx=bx, cy=by, rnd=rnd)
    for _ in range(5): y, x = rnd.integers(4, 12), rnd.integers(6, 26); s.a[y, x] and s.px(x, y, hx('#f9a8d4') if v % 2 else pal[-1])
    s.outline(); return s


def rock(v, col='#6b6e78', w=34, h=24, moss=None):
    rnd = np.random.default_rng(30 + v); s = Spr(w, h)
    pts = []
    for i in range(9):
        a = math.pi + i / 8 * math.pi; r = rnd.uniform(0.75, 1.0)
        pts.append((w / 2 + math.cos(a) * (w / 2 - 2) * r, h - 2 + math.sin(a) * (h - 4) * r))
    m = poly(w, h, pts + [(w - 2, h - 1), (1, h - 1)]); pal = ramp(col)
    s.shade(m, pal, cx=w / 2 - 3, cy=h - 6, rnd=rnd)
    # facet edge + cracks
    line(s, w * 0.35, h * 0.35, w * 0.55, h - 3, pal[1]); line(s, w * 0.55, h * 0.45, w * 0.8, h * 0.6, pal[1])
    if moss:
        top = m & (np.cumsum(m, 0) <= 3); s.shade(top, ramp(moss, 4), rnd=rnd, flat=True)
    s.outline(); return s


def bamboo(v):
    rnd = np.random.default_rng(40 + v); w, h = 30, 90; s = Spr(w, h); pal = ramp('#e3dcc0', 4, 0.6, 1.2); lp = ramp('#4d8a5a', 4)
    for k, x in enumerate([9, 15, 21]):
        top = rnd.integers(8, 30); m = np.zeros((h, w), bool); m[top:h, x - 1:x + 2] = True
        s.shade(m, pal, light=(-1, 0), cx=x, rnd=None)
        for j in range(h - 10, top, -11): s.c[j, x - 1:x + 2] = pal[0]; s.a[j, x - 2] and None
        for j in range(top + 2, h - 20, 13):  # leaves
            d = 1 if (j // 13 + k) % 2 else -1
            for t in range(6): s.px(x + d * (2 + t), j + t // 2, lp[1 + (t < 3)])
    s.outline('#2a2418'); return s


def crystal(v, col='#7dd3fc'):
    rnd = np.random.default_rng(50 + v); w, h = 30, 40; s = Spr(w, h); pal = ramp(col, 5, 0.5, 1.6)
    for x, hh, lean in sorted([(15, 34, 0), (9, 22, -3), (21, 26, 3), (13, 14, -1)][: 3 + v % 2], key=lambda q: q[1]):
        m = poly(w, h, [(x - 3, h - 1), (x + 3, h - 1), (x + 3 + lean, h - hh + 5), (x + lean, h - hh), (x - 3 + lean, h - hh + 5)])
        left = m & (np.arange(w)[None, :] < x + lean * 0.5)
        s.shade(m & ~left, pal[:3], flat=True); s.shade(left, pal[2:], flat=True)
        line(s, x + lean, h - hh + 1, x + lean * 0.3, h - 3, pal[-1])
    s.outline('#0b1730'); return s


def pillar(v):
    w, h = 26, 72; s = Spr(w, h); m = np.zeros((h, w), bool); m[8:h - 5, 7:19] = True
    s.shade(m, ramp('#e7e2d4', 4, 0.7, 1.12), light=(-1, 0), cx=11)
    for x in (9, 12, 15): s.c[9:h - 6, x] = hx('#c9c2b0')
    cap = np.zeros((h, w), bool); cap[2:9, 3:23] = True; base = np.zeros((h, w), bool); base[h - 6:h, 4:22] = True
    gold = ramp('#c9a14a', 4); s.shade(cap, gold, light=(-1, -1)); s.shade(base, gold, light=(-1, -1))
    s.outline('#3a2e1a'); return s


def statue(v):
    rnd = np.random.default_rng(60 + v); w, h = 28, 64; s = Spr(w, h); st = ramp('#ddd8cc', 4, 0.6, 1.15)
    ped = np.zeros((h, w), bool); ped[h - 10:h, 4:24] = True; s.shade(ped, ramp('#9a948a', 4), light=(-1, -1))
    robe = poly(w, h, [(8, h - 10), (20, h - 10), (17, h - 40), (11, h - 40)]); s.shade(robe, st, light=(-1, -0.3), rnd=rnd)
    head = circle(w, h, 14, h - 45, 5); s.shade(head, st); hood = circle(w, h, 14, h - 46, 6, 6) & ~circle(w, h, 15, h - 44, 4)
    s.shade(hood, st[:2])
    bell = poly(w, h, [(17, h - 34), (24, h - 30), (23, h - 24), (17, h - 26)]); s.shade(bell, ramp('#c9a14a'))
    s.outline('#2a2622'); return s


def spire_rock(v):
    rnd = np.random.default_rng(70 + v); w, h = 24, 70 - v * 12; s = Spr(w, h)
    m = poly(w, h, [(3, h - 1), (21, h - 1), (14, 6), (11, 0), (9, 8)]); s.shade(m, ramp('#cfc8b6', 4, 0.6, 1.15), rnd=rnd, light=(-1, -0.2))
    for y in range(12, h - 4, 9): line(s, 8, y, 16, y + 2, hx('#a49d8c'))
    s.outline('#3b362c'); return s


def lamp(v):
    w, h = 16, 46; s = Spr(w, h); post = np.zeros((h, w), bool); post[10:h, 7:9] = True; s.shade(post, ramp('#3f3f46', 3), light=(-1, 0))
    foot = np.zeros((h, w), bool); foot[h - 3:h, 5:11] = True; s.shade(foot, ramp('#3f3f46', 3))
    cage = np.zeros((h, w), bool); cage[1:11, 4:12] = True; s.shade(cage, ramp('#c9a14a', 3), flat=True)
    glass = np.zeros((h, w), bool); glass[3:9, 5:11] = True; s.shade(glass, ramp('#fde68a', 3, 0.9, 1.3), flat=True)
    s.outline('#1c1917'); return s


def gear(v):
    w = h = 30; s = Spr(w, h); Y, X = np.mgrid[0:h, 0:w]; a = np.arctan2(Y - 15, X - 15); r = np.hypot(X - 15, Y - 15)
    m = (r < 10) | ((r < 13.5) & (np.cos(a * 8) > 0.3)); m &= r > 3.5
    s.shade(m, ramp('#b7791f', 5)); s.c[(r > 6) & (r < 7) & m] = hx('#7c4a10'); s.outline('#2a1606'); return s


def pipe(v):
    w, h = 22, 50; s = Spr(w, h); br = ramp('#b7791f', 5)
    m = np.zeros((h, w), bool); m[6:h, 7:15] = True; s.shade(m, br, light=(-1, 0), cx=10)
    for y in (4, 20, h - 5): r = np.zeros((h, w), bool); r[y:y + 4, 5:17] = True; s.shade(r, ramp('#8a5a12', 4), light=(-1, -1))
    vm = circle(w, h, 11, 30, 4); s.shade(vm, ramp('#b91c1c', 4)); s.px(11, 30, hx('#fca5a5'))
    for y in (12, 13): s.px(14, y, hx('#4fd1a5'))
    s.outline('#2a1606'); return s


def thorn(v):
    rnd = np.random.default_rng(80 + v); w, h = 34, 30; s = Spr(w, h); col = ramp('#6b7280', 4)
    for k in range(9):
        a = -math.pi / 2 + (k - 4) * 0.28 + rnd.normal(0, 0.05); L = rnd.integers(14, 27)
        x1, y1 = 17 + math.cos(a) * L, h - 1 + math.sin(a) * L; line(s, 17, h - 1, x1, y1, col[1 + k % 2])
        for t in range(4, L, 5): xx, yy = 17 + math.cos(a) * t, h - 1 + math.sin(a) * t; s.px(int(xx) + (1 if k % 2 else -1), int(yy), col[3])
    s.outline('#16181d'); return s


def stalag(v):
    w, h = 18, 52 - v * 10; s = Spr(w, h); m = poly(w, h, [(1, h - 1), (17, h - 1), (10, 0), (8, 0)])
    s.shade(m, ramp('#3a3a4a', 4, 0.6, 1.4), light=(-1, -0.2)); s.outline('#0d0d14'); return s


def sponge(v):
    rnd = np.random.default_rng(90 + v); w, h = 30, 24; s = Spr(w, h); m = circle(w, h, 15, 13, 13, 10, rnd, 0.05)
    s.shade(m, ramp('#2a2a35', 4, 0.5, 1.5), rnd=rnd)
    for _ in range(14): y, x = rnd.integers(5, 20), rnd.integers(5, 25); s.a[y, x] and s.px(x, y, hx('#08080c'))
    for _ in range(4): y, x = rnd.integers(5, 20), rnd.integers(5, 25); s.a[y, x] and s.px(x, y, hx('#7dd3fc'))
    s.outline('#000000'); return s


def reed(v):
    rnd = np.random.default_rng(95 + v); w, h = 22, 30; s = Spr(w, h); col = ramp('#8fbf8a', 4)
    for k in range(6):
        x = 4 + k * 3; L = rnd.integers(14, 28); line(s, x, h - 1, x + rnd.integers(-2, 3), h - L, col[1 + k % 3])
        if k % 2: m = np.zeros((h, w), bool); m[h - L - 3:h - L + 2, x:x + 2] = True; s.shade(m, ramp('#7c4a1e', 3))
    s.outline('#1a2a18'); return s


def hedge(v):
    rnd = np.random.default_rng(100 + v); w, h = 34, 22; s = Spr(w, h)
    m = poly(w, h, [(1, 12), (17, 4), (33, 12), (33, 18), (17, 21), (1, 18)]); s.shade(m, ramp('#365e3c'), rnd=rnd, light=(-0.4, -1))
    s.outline('#122016'); return s


def fern(v):
    w, h = 30, 26; s = Spr(w, h); col = ramp('#b45309', 4)
    for k in range(5):
        a = -math.pi / 2 + (k - 2) * 0.42
        for t in range(0, 22):
            x = 15 + math.cos(a) * t + math.sin(t / 5) * (k - 2); y = h - 1 + math.sin(a) * t * 0.95
            s.px(int(x), int(y), col[2]);
            if t % 3 == 0 and t > 3: s.px(int(x) - 1, int(y) - 1, col[3]); s.px(int(x) + 1, int(y) - 1, col[1])
    s.outline('#2a1404'); return s


def cart(v):
    w, h = 32, 22; s = Spr(w, h); body = poly(w, h, [(3, 4), (29, 4), (26, 15), (6, 15)]); s.shade(body, ramp('#5b4636'), light=(-1, -0.5))
    rim = np.zeros((h, w), bool); rim[3:5, 2:30] = True; s.shade(rim, ramp('#9ca3af', 3), flat=True)
    ore = circle(w, h, 16, 4, 10, 3); s.shade(ore & ~body, ramp('#4b5563', 3))
    for wx in (9, 23): s.shade(circle(w, h, wx, 17, 3.5), ramp('#78716c', 3))
    s.outline('#140e0a'); return s


def bone(v):
    w, h = 34, 22; s = Spr(w, h); col = ramp('#e7e5e4', 4, 0.6, 1.1)
    for k in range(4):
        cx = 8 + k * 6
        for t in np.linspace(0, math.pi, 18): s.px(int(cx + math.cos(t) * 5), int(h - 2 - math.sin(t) * (12 - k)), col[2 + (t < 1.2)])
    line(s, 2, h - 2, 32, h - 4, col[1], 2); s.outline('#2b2622'); return s


def banner(v):
    w, h = 22, 52; s = Spr(w, h); pole = np.zeros((h, w), bool); pole[0:h, 2:4] = True; s.shade(pole, ramp('#3f3f46', 3), flat=True)
    cloth = poly(w, h, [(4, 3), (20, 5), (18, 30), (11, 26), (4, 30)]); s.shade(cloth, ramp('#7c2d12'), light=(-1, -0.3))
    em = circle(w, h, 11, 15, 3); s.shade(em, ramp('#facc15', 3), flat=True); s.outline('#1c0c06'); return s


PROPS = {
    'tree': [lambda v: tree(v), lambda v: tree(v, '#4a7a3a'), lambda v: tree(v, '#2f5d3a')],
    'bush': [bush, bush], 'rock': [lambda v: rock(v), lambda v: rock(v, '#62656e', 28, 20), lambda v: rock(v, '#6e6a66', 38, 26, '#4a6b3a')],
    'bamboo': [bamboo, bamboo], 'crystal': [crystal, crystal], 'pillar': [pillar], 'statue': [statue], 'spire_rock': [spire_rock, spire_rock],
    'lamp': [lamp], 'gear': [gear], 'pipe': [pipe], 'thorn': [thorn, thorn], 'stalag': [stalag, stalag], 'sponge': [sponge, sponge], 'reed': [reed, reed],
    'hedge': [hedge], 'fern': [fern], 'cart': [cart], 'bone': [bone], 'banner': [banner],
}

if __name__ == '__main__':
    n = 0
    for name, fs in PROPS.items():
        for v, f in enumerate(fs): f(v).save(f'{name}_{v}'); n += 1
    print(n, 'sprites')
