"""Generate tileable pixel-art texture strips per biome -> public/assets/tex/<biome>.webp
Strip of 7 squares (S px): ground, ground2, path, floor, wall_top, wall_side, water."""
import numpy as np, os, sys
from PIL import Image

S = 128
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'tex')
os.makedirs(OUT, exist_ok=True)
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47)


def hx(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)


def shades(col, n=5, lo=0.62, hi=1.32):
    b = hx(col); return [np.clip(b * f, 0, 255) for f in np.linspace(lo, hi, n)]


def noise(rng, fall=2.2, lowcut=1.0):
    """periodic (tileable) fractal noise in [0,1] via spectral synthesis"""
    f = np.fft.fftfreq(S)[:, None] ** 2 + np.fft.rfftfreq(S)[None, :] ** 2
    f = np.sqrt(f) * S; f[0, 0] = 1
    amp = 1 / (f ** (fall / 2)); amp[f < lowcut] = 0
    spec = amp * (rng.normal(size=f.shape) + 1j * rng.normal(size=f.shape))
    n = np.fft.irfft2(spec, s=(S, S)); n -= n.min(); return n / (n.max() + 1e-9)


def quant(v, pal, dither=1.0):
    """v in [0,1] -> palette index with ordered dithering"""
    k = len(pal); d = np.tile(BAYER, (S // 4, S // 4)) * dither / k
    idx = np.clip(((v + d) * k).astype(int), 0, k - 1)
    return np.stack([np.array(pal)[idx][..., c] for c in range(3)], -1)


def wrapset(img, ys, xs, col):
    img[np.asarray(ys) % S, np.asarray(xs) % S] = col


def blades(img, rng, pal, n=260):
    for _ in range(n):
        x, y = rng.integers(0, S, 2); h = rng.integers(2, 5); c = pal[-1] if rng.random() < 0.5 else pal[-2]
        for k in range(h): wrapset(img, y - k, x + (k == h - 1) * rng.choice([-1, 0, 1]), c)
        wrapset(img, y + 1, x, pal[0])


def pebbles(img, rng, pal, n=70, big=False):
    for _ in range(n):
        x, y = rng.integers(0, S, 2); r = rng.integers(1, 3 if not big else 5)
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r: wrapset(img, y + dy, x + dx, pal[-1] if dy < 0 else pal[-2])
        wrapset(img, y + r + 1, np.arange(x - r, x + r + 1), pal[0])


def flowers(img, rng, cols, n=14):
    for _ in range(n):
        x, y = rng.integers(0, S, 2); c = hx(cols[rng.integers(len(cols))])
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): wrapset(img, y + dy, x + dx, c if (dx or dy) else np.array([255, 240, 150.]))


def stones(img, rng, pal, cell=32, jitter=True, mortar=None, gold=None):
    """flagstones / tiles laid in a tileable grid"""
    n = S // cell; mort = mortar if mortar is not None else pal[0] * 0.7
    for gy in range(n):
        off = (cell // 2) if (gy % 2 and jitter) else 0
        for gx in range(n):
            x0, y0 = gx * cell + off, gy * cell
            base = pal[rng.integers(1, len(pal) - 1)]; tex = noise(rng, 2.6)[:cell, :cell]
            for yy in range(cell):
                for xx in range(cell):
                    e = xx in (0, cell - 1) or yy in (0, cell - 1)
                    c = mort if e else (pal[-1] if (yy == 1 or xx == 1) else pal[1] if (yy == cell - 2 or xx == cell - 2) else base * (0.92 + tex[yy, xx] * 0.16))
                    img[(y0 + yy) % S, (x0 + xx) % S] = c
            if gold is not None: img[(y0) % S, np.arange(x0, x0 + cell) % S] = gold; img[np.arange(y0, y0 + cell) % S, x0 % S] = gold


def cracks(img, rng, col, n=10, glow=None):
    for _ in range(n):
        x, y = rng.integers(0, S, 2).astype(float); a = rng.random() * 6.28
        for _ in range(rng.integers(10, 30)):
            a += rng.normal() * 0.5; x += np.cos(a); y += np.sin(a)
            wrapset(img, int(y), int(x), col)
            if glow is not None: wrapset(img, int(y) + 1, int(x), glow)


def bricks(pal, rng, bw=32, bh=16, mortar=None):
    img = np.zeros((S, S, 3)); mort = mortar if mortar is not None else pal[0] * 0.6
    for gy in range(S // bh):
        off = bw // 2 if gy % 2 else 0
        for gx in range(S // bw):
            base = pal[rng.integers(1, len(pal) - 1)]
            for yy in range(bh):
                for xx in range(bw):
                    x, y = (gx * bw + off + xx) % S, gy * bh + yy
                    e = xx == 0 or yy == 0
                    img[y, x] = mort if e else (pal[-1] if yy == 1 else pal[0] if yy == bh - 1 else base * (0.94 + rng.random() * 0.1))
    return img


def water(col, rng):
    pal = shades(col, 5, 0.7, 1.35); img = quant(noise(rng, 2.8) * 0.7 + 0.1, pal[:4], 1.2)
    for _ in range(40):
        x, y = rng.integers(0, S, 2); L = rng.integers(3, 9)
        wrapset(img, y, np.arange(x, x + L), pal[4]); wrapset(img, y + 1, np.arange(x + 1, x + L - 1), pal[3])
    return img


def grassy(col, rng, fl=None, dry=False):
    pal = shades(col, 5, 0.6, 1.4); img = quant(noise(rng, 2.0) * 0.8 + noise(rng, 3.2) * 0.2, pal[:4], 1.0)
    blades(img, rng, pal, 200 if dry else 320)
    if fl: flowers(img, rng, fl)
    return img


def dirt(col, rng, peb=80, big=False):
    pal = shades(col, 5, 0.65, 1.3); img = quant(noise(rng, 2.4), pal[:4], 1.1); pebbles(img, rng, pal, peb, big); return img


def strip(parts):
    return np.concatenate([np.clip(p, 0, 255) for p in parts], 1).astype(np.uint8)


BIOMES = {
    # name: (g0, g1, path, floor, wall_top, wall_side, water, style)
    'camp': ('#3a4636', '#424f3b', '#6f5c42', '#605f63', '#4b4f5d', '#2d303b', '#2b8fb0', 'grass'),
    'groves': ('#2d4a3b', '#355642', '#77684b', '#58705f', '#3e5a49', '#22362b', '#37b7d6', 'moss'),
    'mining': ('#2b2b31', '#33333b', '#4b4239', '#3c3a3e', '#24242b', '#121216', '#2b6e8b', 'gravel'),
    'chalk': ('#aea998', '#a29d8c', '#857e6e', '#bdb7a6', '#d6d0c0', '#958f80', '#4aa0b0', 'chalk'),
    'steppes': ('#86683a', '#7a5d33', '#5d4a2b', '#7d6a4a', '#6c5230', '#3c2b16', '#3a9db8', 'dry'),
    'trenches': ('#16171f', '#1c1d28', '#262734', '#20212b', '#0c0c12', '#050508', '#2c2654', 'abyss'),
    'precinct': ('#cfcbc1', '#c5c0b4', '#e3dfd4', '#e2ddd0', '#e7e2d4', '#a8925c', '#3fa5c9', 'marble'),
    'peaks': ('#4a5466', '#535f74', '#6a7488', '#5a6274', '#2b3140', '#161a24', '#5ab4d8', 'snow'),
    'caldera': ('#3c2a1c', '#46301f', '#5a3d25', '#3c2a1c', '#4a3322', '#24180e', '#c2410c', 'lava'),
    'tower': ('#e6e1d5', '#dcd6c8', '#f1ede4', '#e9e4d8', '#ece7da', '#b08d45', '#2f9cbf', 'marble'),
    'foundry': ('#3a3430', '#443c36', '#5a4a3a', '#4a423b', '#5b4a38', '#2e241a', '#3ad1ff', 'metal'),
    'spire': ('#1b1830', '#221e3a', '#2c2750', '#24204a', '#2a2450', '#120f24', '#7c3aed', 'crystal'),
    'colosseum': ('#9c845e', '#a88f68', '#b59d76', '#a89070', '#7a6448', '#46382a', '#3a9db8', 'sand'),
}


def make(name, spec, seed):
    g0, g1, pa, fl, wt, ws, wa, st = spec; rng = np.random.default_rng(seed)
    if st in ('grass', 'moss'):
        fcol = ['#f9a8d4', '#fde68a', '#c4b5fd'] if st == 'grass' else ['#5eead4', '#a7f3d0']
        G0, G1 = grassy(g0, rng, fcol), grassy(g1, rng, None)
        if st == 'moss': pebbles(G1, rng, shades('#6b6f63'), 25)
    elif st == 'dry':
        G0, G1 = grassy(g0, rng, None, True), dirt(g1, rng, 40)
    elif st in ('gravel', 'chalk', 'abyss', 'snow', 'lava', 'sand'):
        G0, G1 = dirt(g0, rng, 120 if st == 'gravel' else 50, st == 'gravel'), dirt(g1, rng, 60)
        if st == 'chalk': cracks(G0, rng, hx(g0) * 0.72, 14); cracks(G1, rng, hx(g1) * 0.72, 10)
        if st == 'abyss':
            for img in (G0, G1):
                for _ in range(18): x, y = rng.integers(0, S, 2); wrapset(img, y, x, hx('#7dd3fc') if rng.random() < .5 else hx('#a78bfa'))
        if st == 'snow':
            nz = noise(rng, 2.6); sn = nz > 0.6; G0[sn] = G0[sn] * 0.35 + quant(noise(rng, 3), shades('#c9d4e4', 3, 0.85, 1.02), 1)[sn] * 0.65
            G0[(nz > 0.57) & ~sn] = G0[(nz > 0.57) & ~sn] * 0.8 + 40
        if st == 'lava': cracks(G0, rng, hx('#1a0f08'), 16, hx('#f97316')); cracks(G1, rng, hx('#1a0f08'), 10, hx('#ea580c'))
        if st == 'sand':
            for img in (G0, G1):
                for y in range(0, S, 9): wrapset(img, (y + (np.sin(np.arange(S) / 10) * 3).astype(int)), np.arange(S), hx(g0) * 1.12)
    elif st == 'marble':
        G0 = np.zeros((S, S, 3)); stones(G0, rng, shades(g0, 4, 0.9, 1.1), 32, False, hx('#9a8a6a'), hx('#c9a14a'))
        G1 = np.zeros((S, S, 3)); stones(G1, rng, shades(g1, 4, 0.9, 1.1), 32, False, hx('#9a8a6a'))
    elif st == 'metal':
        G0 = np.zeros((S, S, 3)); stones(G0, rng, shades(g0, 4, 0.85, 1.25), 32, False, hx('#1c1814'))
        for y in range(4, S, 32):
            for x in range(4, S, 32):
                for dx, dy in ((0, 0), (23, 0), (0, 23), (23, 23)): wrapset(G0, y + dy, x + dx, hx('#d6a85a'))
        G1 = dirt(g1, rng, 40)
    elif st == 'crystal':
        G0 = np.zeros((S, S, 3)); stones(G0, rng, shades(g0, 4, 0.8, 1.6), 32, False, hx('#7c3aed') * 0.7)
        G1 = dirt(g1, rng, 30)
        for _ in range(26): x, y = rng.integers(0, S, 2); wrapset(G1, y, x, hx('#c4b5fd'))
    P = dirt(pa, rng, 60) if st not in ('marble',) else (lambda im: (stones(im, rng, shades(pa, 4, 0.92, 1.08), 32, True, hx('#a89a7c')), im)[1])(np.zeros((S, S, 3)))
    F = np.zeros((S, S, 3)); stones(F, rng, shades(fl, 4, 0.82, 1.2), 32, True)
    WT = np.zeros((S, S, 3)); stones(WT, rng, shades(wt, 4, 0.85, 1.2), 32, True)
    WS = bricks(shades(ws, 4, 0.8, 1.45), rng)
    if st in ('moss', 'grass'):
        mm = noise(rng, 2.0) > 0.62; WS[mm] = quant(noise(rng, 3), shades('#3f6b45', 3), 1)[mm]
    WA = water(wa, rng)
    lv = noise(rng, 2.3); LV = quant(lv, [hx('#2a0d05'), hx('#7c2d12'), hx('#ea580c'), hx('#fb923c'), hx('#fde047')], 0.8)
    crust = noise(rng, 2.0) > 0.58; LV[crust] = quant(noise(rng, 3), shades('#2b1a12', 3, 0.7, 1.2), 1)[crust]
    Image.fromarray(strip([G0, G1, P, F, WT, WS, WA, LV])).save(os.path.join(OUT, name + '.webp'), lossless=True)


if __name__ == '__main__':
    only = sys.argv[1:]
    for i, (k, v) in enumerate(BIOMES.items()):
        if not only or k in only: make(k, v, 1000 + i); print(k)
