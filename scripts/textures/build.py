"""Paints the campus surface textures from noise and brush strokes, so there are no photos to license.

    python3 scripts/textures/build.py      (needs numpy and Pillow; writes public/textures/*.webp)

All of them tile. Colours are kept close to a mid tone because the scene multiplies them by its own tint.
"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "textures")
rng = np.random.default_rng(20261231)


def noise(n, cells, seed_rng=rng, cy=None):
    """Smooth value noise that wraps round, 0..1."""
    cy = cy or cells
    g = seed_rng.random((cy, cells))
    ys = np.arange(n) / n * cy
    xs = np.arange(n) / n * cells
    yi, xi = ys.astype(int), xs.astype(int)
    fy, fx = ys - yi, xs - xi
    fy = (fy * fy * (3 - 2 * fy))[:, None]
    fx = (fx * fx * (3 - 2 * fx))[None, :]
    a = g[yi % cy][:, xi % cells]
    b = g[yi % cy][:, (xi + 1) % cells]
    c = g[(yi + 1) % cy][:, xi % cells]
    d = g[(yi + 1) % cy][:, (xi + 1) % cells]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(n, cells, octaves=5, gain=0.5):
    v, a, t = np.zeros((n, n)), 1.0, 0.0
    for _ in range(octaves):
        if cells > n:
            break
        v += a * noise(n, cells)
        t += a
        a *= gain
        cells *= 2
    return v / t


def norm(a):
    return (a - a.min()) / (a.max() - a.min())


def smooth(lo, hi, x):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def wrap_blur(a, r):
    n = a.shape[0]
    p = int(r * 4) + 1
    im = Image.fromarray(np.pad(a, p, mode="wrap").astype(np.float32), "F")
    # Pillow blurs F images only by channel arithmetic, so do it with box passes
    x = np.asarray(im)
    k = max(1, int(r))
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.insert(x, 0, 0, axis=ax), axis=ax, dtype=np.float64)
            w = 2 * k + 1
            s = (np.take(c, range(w, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - w), axis=ax)) / w
            x = np.pad(s, [(k, k) if i == ax else (0, 0) for i in (0, 1)], mode="edge")
    return x[p : p + n, p : p + n]


def save(name, rgb, q=78):
    lin = np.clip(rgb[..., :3], 0, 1) ** 2.2
    print("  linear mean", [round(float(v), 3) for v in lin.mean((0, 1))])
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8))
    im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6, exact=True)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")


def tint(h, stops):
    """Colour ramp over a 0..1 field."""
    xs = [s[0] for s in stops]
    return np.stack([np.interp(h, xs, [s[1][i] for s in stops]) for i in range(3)], -1)


# ── lawn: tens of thousands of short blades, dark ones first ────────────────
def grass(n=1024):
    big = n * 2
    col = Image.new("RGB", (big, big), (46, 50, 26))
    hgt = Image.new("L", (big, big), 20)
    dc, dh = ImageDraw.Draw(col), ImageDraw.Draw(hgt)
    lush = fbm(64, 4, 4)
    N = 62000
    for i in range(N):
        k = i / N
        x, y = rng.random(2) * big
        L = big * (0.012 + 0.018 * rng.random())
        a = rng.normal(-math.pi / 2, 0.95)
        bend = rng.normal(0, 0.5)
        v = 0.42 + 0.5 * k + rng.normal(0, 0.08)
        l = lush[int(y / big * 64) % 64, int(x / big * 64) % 64]
        dry = rng.random() < 0.07 + 0.22 * max(0, l - 0.5)
        c = np.array([0.74, 0.68, 0.40]) if dry else np.array([0.42 + 0.16 * rng.random(), 0.58, 0.22 + 0.08 * rng.random()])
        c = tuple(int(255 * min(1, max(0, q * v * 1.25))) for q in c)
        pts = [(x, y), (x + math.cos(a) * L * 0.55, y + math.sin(a) * L * 0.55)]
        pts.append((pts[1][0] + math.cos(a + bend) * L * 0.45, pts[1][1] + math.sin(a + bend) * L * 0.45))
        w = 5 if rng.random() < 0.5 else 4
        for ox in (-big, 0, big):
            for oy in (-big, 0, big):
                q = [(px + ox, py + oy) for px, py in pts]
                if all(p[0] < -9 or p[0] > big + 9 or p[1] < -9 or p[1] > big + 9 for p in q):
                    continue
                dc.line(q, fill=c, width=w)
                dh.line(q, fill=int(40 + 205 * k), width=w)
    a = np.asarray(col.resize((n, n), Image.LANCZOS)) / 255.0
    h = np.asarray(hgt.resize((n, n), Image.LANCZOS)) / 255.0
    return a, h


# ── packed earth with grit and pebbles ──────────────────────────────────────
def earth(n=1024):
    base = fbm(n, 4, 8, 0.58)
    fine = rng.random((n, n))
    grit = wrap_blur(fine, 1)
    h = 0.55 * norm(base) + 0.45 * norm(grit)
    c = tint(norm(base * 0.6 + norm(fbm(n, 16, 6)) * 0.4), [(0, (0.50, 0.42, 0.32)), (0.45, (0.66, 0.57, 0.44)), (1, (0.79, 0.71, 0.57))])
    c *= (0.86 + 0.28 * norm(grit))[..., None]
    yy, xx = np.mgrid[0:n, 0:n]
    for _ in range(420):
        x, y = rng.random(2) * n
        r = 1.6 + rng.random() ** 3 * 5.5
        a, sq = rng.random() * math.pi, 0.6 + rng.random() * 0.35
        m = int(r * 2.2) + 2
        ix = np.arange(int(x) - m, int(x) + m) % n
        iy = np.arange(int(y) - m, int(y) + m) % n
        gx, gy = np.meshgrid(np.arange(-m, m), np.arange(-m, m))
        u = (gx * math.cos(a) + gy * math.sin(a)) / r
        v = (-gx * math.sin(a) + gy * math.cos(a)) / (r * sq)
        d = u * u + v * v
        dome = np.sqrt(np.clip(1 - d, 0, 1))
        on = smooth(1.05, 0.8, d)[..., None]
        shade = np.array([0.66, 0.62, 0.56]) * (0.7 + rng.random() * 0.45)
        lit = np.clip(0.75 + 0.35 * dome - 0.2 * v, 0.4, 1.3)[..., None]
        sel = np.ix_(iy, ix)
        ring = smooth(2.2, 1.0, d)[..., None] * (1 - on)
        c[sel] = (c[sel] * (1 - 0.35 * ring)) * (1 - on) + shade * lit * on
        h[sel] = np.maximum(h[sel], (0.5 + 0.5 * dome) * on[..., 0])
    return c, norm(h)


# ── flagstones: uneven courses of hand-cut granite with sandy joints ────────
def slabs(n=1024):
    rows = [0.13, 0.17, 0.145, 0.175, 0.15, 0.23]
    rows = np.cumsum(np.array(rows) / sum(rows))
    wx = (fbm(n, 6, 5) - 0.5) * 0.022
    wy = (fbm(n, 6, 5) - 0.5) * 0.022
    yy, xx = np.mgrid[0:n, 0:n] / n
    x, y = (xx + wx) % 1, (yy + wy) % 1
    edge = np.full((n, n), 9.0)
    ident = np.zeros((n, n), int)
    top = 0
    sid = 0
    for r in rows:
        inside = (y >= top) & (y < r)
        k = rng.integers(4, 6)
        w = 0.7 + rng.random(k) * 0.7
        cuts = np.cumsum(w / w.sum())
        shift = rng.random()
        xs = (x + shift) % 1
        left = 0
        for c in cuts:
            m = inside & (xs >= left) & (xs < c)
            dx = np.minimum(xs - left, c - xs)
            dy = np.minimum(y - top, r - y)
            # rounded corners
            q = 0.022
            d = np.where((dx < q) & (dy < q), q - np.hypot(q - dx, q - dy), np.minimum(dx, dy))
            edge[m] = d[m]
            ident[m] = sid
            sid += 1
            left = c
        top = r
    tone = 0.86 + rng.random(sid) * 0.22
    warm = rng.normal(0, 0.011, sid)
    tiltx, tilty = rng.normal(0, 0.05, sid), rng.normal(0, 0.05, sid)
    chips = (fbm(n, 24, 5) - 0.5) * 0.008
    stone = smooth(0.0028, 0.0085, edge + chips)
    rough = fbm(n, 12, 7, 0.62)
    speck = wrap_blur(rng.random((n, n)), 1)
    stain = fbm(n, 5, 6)
    base = tint(norm(rough), [(0, (0.47, 0.445, 0.405)), (0.5, (0.635, 0.61, 0.565)), (1, (0.76, 0.735, 0.685))])
    base *= tone[ident][..., None]
    base[..., 0] += warm[ident]
    base[..., 2] -= warm[ident]
    base *= (0.86 + 0.28 * norm(speck))[..., None] * (0.90 + 0.20 * rng.random((n, n)))[..., None]
    base *= (0.80 + 0.32 * smooth(0.3, 0.6, stain))[..., None]
    # worn, lighter arris and a dirty rim
    base *= (0.86 + 0.18 * smooth(0.008, 0.04, edge))[..., None]
    joint = tint(norm(speck * 0.6 + rough * 0.4), [(0, (0.27, 0.235, 0.18)), (1, (0.50, 0.44, 0.34))])
    moss = smooth(0.56, 0.68, fbm(n, 7, 5))[..., None]
    joint = joint * (1 - 0.7 * moss) + np.array([0.27, 0.32, 0.15]) * 0.7 * moss
    c = joint * (1 - stone[..., None]) + base * stone[..., None]
    cx, cy = (xx - 0.5), (yy - 0.5)
    h = stone * (0.62 + 0.16 * norm(rough) + 0.10 * smooth(0.005, 0.03, edge) + tiltx[ident] * cx + tilty[ident] * cy) + 0.06 * norm(speck) + (1 - stone) * 0.12
    return c, norm(h)


# ── small-scale relief for everything built from coloured parts ─────────────
def detail(n=512):
    # R: trowelled plaster, G: wood grain along v, B: dressed stone, A: a row of roof tiles
    plaster = norm(0.65 * norm(fbm(n, 5, 7, 0.6)) + 0.35 * norm(wrap_blur(rng.random((n, n)), 1)))
    yy, xx = np.mgrid[0:n, 0:n] / n
    warp = (fbm(n, 3, 3) - 0.5) * 0.10
    plank = (xx * 4).astype(int) % 4
    off = rng.random(4)[plank]
    streak = np.zeros((n, n))
    for cells, a in ((26, 0.4), (64, 0.35), (170, 0.25)):
        g = rng.random((3, cells))
        xs = ((xx + warp * 0.25 + off) % 1) * cells
        i = xs.astype(int)
        f = xs - i
        f = f * f * (3 - 2 * f)
        streak += a * (g[0][i % cells] * (1 - f) + g[0][(i + 1) % cells] * f)
    seam = np.minimum((xx * 4) % 1, 1 - (xx * 4) % 1)
    wood = norm(streak + 0.18 * (off - 0.5)) * 0.85 + 0.15
    wood *= smooth(0.0, 0.035, seam) * 0.75 + 0.25
    pits = smooth(0.62, 0.75, fbm(n, 40, 3))
    stone = np.clip(norm(fbm(n, 8, 7, 0.66)) - 0.35 * pits, 0, 1)
    # Korean roof: rounded cover tiles running down the slope (v), lapped every course
    t = (xx * 6) % 1
    cover = np.sqrt(np.clip(1 - ((t - 0.5) / 0.27) ** 2, 0, 1))
    pan = 0.28 * np.abs(t - 0.5) * 2
    lap = (yy * 5) % 1
    tile = np.maximum(cover * 0.85, pan) * (0.80 + 0.2 * lap)
    tile *= 1 - 0.55 * smooth(0.90, 0.99, lap)
    tile = np.clip(tile + (norm(fbm(n, 16, 5)) - 0.5) * 0.12, 0, 1)
    return np.stack([plaster, wood, stone, tile], -1)


# ── leaves ──────────────────────────────────────────────────────────────────
def leaf(d, x, y, a, L, W, c, vein):
    ca, sa = math.cos(a), math.sin(a)
    pts = []
    for t in np.linspace(0, 1, 9):
        w = W * math.sin(math.pi * t ** 0.75) * (1 - 0.12 * t)
        pts.append((t * L, w))
    out = pts + [(u, -v) for u, v in reversed(pts[1:-1])]
    P = [(x + u * ca - v * sa, y + u * sa + v * ca) for u, v in out]
    d.polygon(P, fill=c + (255,))
    half = [(x + u * ca - v * sa, y + u * sa + v * ca) for u, v in pts + [(0, 0)]]
    d.polygon(half, fill=tuple(int(q * 0.86) for q in c) + (255,))
    d.line([(x, y), (x + L * 0.95 * ca, y + L * 0.95 * sa)], fill=vein + (255,), width=max(2, int(W * 0.12)))


def spray(size, count, L, W, seed):
    """A bough seen from outside the crown: twigs fan out from the middle, leaves layered from shade to sun."""
    r = np.random.default_rng(seed)
    S = 3
    n = size * S
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    spots = []
    for i in range(15):
        a = i / 15 * 2 * math.pi + r.normal(0, 0.12)
        ln = n * (0.30 + 0.13 * r.random())
        x = y = n / 2
        for t in np.linspace(0, 1, 9):
            nx, ny = x + math.cos(a) * ln / 9, y + math.sin(a) * ln / 9
            d.line([(x, y), (nx, ny)], fill=(92, 78, 60, 255), width=max(3, int(n * 0.008 * (1.1 - t))))
            x, y = nx, ny
            a += r.normal(0, 0.10)
            if t > 0.15:
                spots.append((x, y, a))
    while len(spots) < count:
        x, y, a = spots[r.integers(len(spots))]
        spots.append((x + r.normal(0, n * 0.03), y + r.normal(0, n * 0.03), a + r.normal(0, 0.6)))
    for _ in range(26):
        a = r.random() * 2 * math.pi
        spots.append((n / 2 + math.cos(a) * n * 0.05, n / 2 + math.sin(a) * n * 0.05, a))
    r.shuffle(spots)
    for i, (x, y, a) in enumerate(spots):
        k = i / len(spots)
        for side in (-1, 1):
            v = 0.42 + 0.50 * k + r.normal(0, 0.05)
            g = np.array([0.95 + r.normal(0, 0.05), 1.0, 0.80 + r.normal(0, 0.06)]) * v
            c = tuple(int(255 * min(1, max(0, q))) for q in g)
            vein = tuple(int(min(255, q * 1.14)) for q in c)
            leaf(d, x, y, a + side * (0.35 + 0.7 * r.random()), n * L * (0.75 + 0.5 * r.random()), n * W * (0.75 + 0.4 * r.random()), c, vein)
    return im.resize((size, size), Image.LANCZOS)


def needles(size, seed):
    r = np.random.default_rng(seed)
    S = 3
    n = size * S
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    twigs = [((n * 0.5, n * 0.98), -math.pi / 2, n * 0.84)]
    for i in range(12):
        t = 0.05 + 0.07 * i
        side = -1 if i % 2 else 1
        twigs.append(((n * 0.5, n * (0.98 - 0.84 * t)), -math.pi / 2 + side * (1.0 - 0.3 * t), n * (0.47 - 0.4 * t)))
    todo = []
    for (x, y), a, ln in twigs:
        d.line([(x, y), (x + math.cos(a) * ln, y + math.sin(a) * ln)], fill=(98, 80, 60, 255), width=int(n * 0.008))
        for t in np.linspace(0.02, 1, int(130 * ln / n) + 4):
            for side in (-1, 1):
                todo.append((x + math.cos(a) * ln * t, y + math.sin(a) * ln * t, a + side * (0.45 + 0.5 * r.random())))
    r.shuffle(todo)
    for i, (x, y, a) in enumerate(todo):
        v = 0.45 + 0.5 * i / len(todo) + r.normal(0, 0.05)
        c = tuple(int(255 * min(1, max(0, q * v))) for q in (0.88, 1.0, 0.86))
        ln = n * (0.06 + 0.035 * r.random())
        d.line([(x, y), (x + math.cos(a) * ln, y + math.sin(a) * ln)], fill=c + (255,), width=int(n * 0.0085))
    return im.resize((size, size), Image.LANCZOS)


def tuft(size, seed):
    r = np.random.default_rng(seed)
    S = 3
    n = size * S
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i in range(46):
        k = i / 46
        x = n * (0.5 + r.normal(0, 0.13))
        lean = (x / n - 0.5) * 1.6 + r.normal(0, 0.22)
        H = n * (0.45 + 0.5 * r.random()) * (1 - 0.3 * abs(lean))
        w = n * (0.010 + 0.007 * r.random())
        L, R = [], []
        for t in np.linspace(0, 1, 9):
            cx = x + lean * H * 0.55 * t ** 1.8
            cy = n - H * t
            L.append((cx - w * (1 - t) ** 0.6, cy))
            R.append((cx + w * (1 - t) ** 0.6, cy))
        v = 0.55 + 0.4 * k
        c = tuple(int(255 * min(1, max(0, q * v))) for q in (0.95 + r.normal(0, 0.05), 1.0, 0.72))
        d.polygon(L + R[::-1], fill=c + (255,))
    return im.resize((size, size), Image.LANCZOS)


def bleed(im):
    """Carry leaf colour into the clear pixels, or the edges go dark when the picture is shrunk."""
    a = np.asarray(im).astype(np.float64) / 255
    rgb, al = a[..., :3], a[..., 3:]
    mean = (rgb * al).sum((0, 1)) / al.sum()
    acc, wt = rgb * al, al.copy()
    for rad in (2, 5, 12, 30):
        b = np.stack([wrap_blur(acc[..., i], rad) for i in range(3)], -1)
        w = wrap_blur(wt[..., 0], rad)[..., None]
        fill = np.where(w > 1e-3, b / np.maximum(w, 1e-3), mean)
        empty = wt < 0.02
        acc = np.where(empty, fill * 0.5, acc)
        wt = np.where(empty & (w > 1e-3), 0.5, wt)
    out = np.where(al > 0.02, rgb, np.where(wt > 0, acc / np.maximum(wt, 1e-3), mean))
    return np.concatenate([np.clip(out, 0, 1), al], -1)


def leaves(cell=512):
    cells = [spray(cell, 230, 0.074, 0.019, 5), spray(cell, 300, 0.055, 0.018, 6), needles(cell, 7), tuft(cell, 8)]
    out = np.zeros((cell * 2, cell * 2, 4))
    for i, im in enumerate(cells):
        y, x = (i // 2) * cell, (i % 2) * cell
        out[y : y + cell, x : x + cell] = bleed(im)
    return out


def water(n=512):
    """Slopes of a rippled water surface (R and G) and lacy foam (B)."""
    r = np.random.default_rng(77)
    # a wind sea: many whole-number waves, so it tiles, mostly running one way
    y, x = np.mgrid[0:n, 0:n] / n * 2 * np.pi
    h = np.zeros((n, n))
    for _ in range(150):
        k = 2 + 30 * r.random() ** 1.7
        a = r.normal(0.6, 0.75)
        kx, ky = round(k * math.cos(a)), round(k * math.sin(a))
        m = math.hypot(kx, ky)
        if m < 1.5:
            continue
        w = np.sin(kx * x + ky * y + r.random() * 6.283)
        # crests sharper than troughs
        h += (1 - np.abs(w) ** 1.4 * 1.0 if m < 14 else w * 0.7) / m**1.15
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * n / 2
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * n / 2
    s = 3.2 * max(gx.std(), gy.std())
    # foam: walls between drifting cells, thick and thin
    pts = r.random((150, 2)) * n
    yy, xx = np.mgrid[0:n, 0:n]
    wx = xx + 22 * (noise(n, 8, r) - 0.5)
    wy = yy + 22 * (noise(n, 8, r) - 0.5)
    near = np.full((2, n, n), 1e9)
    for px, py in pts:
        dx = np.abs(wx - px) % n
        dy = np.abs(wy - py) % n
        d = np.hypot(np.minimum(dx, n - dx), np.minimum(dy, n - dy))
        near[1] = np.minimum(near[1], np.maximum(near[0], d))
        near[0] = np.minimum(near[0], d)
    wall = near[1] - near[0]
    foam = np.exp(-wall / (2.0 + 7 * noise(n, 6, r)))
    foam = np.clip(foam * (0.55 + 0.6 * noise(n, 40, r)) + 0.12 * noise(n, 90, r), 0, 1)
    return np.stack([np.clip(0.5 + gx / s / 2, 0, 1), np.clip(0.5 + gy / s / 2, 0, 1), foam], -1)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    g, gh = grass()
    e, eh = earth()
    s, sh = slabs()
    save("grass.webp", g, 62)
    save("earth.webp", e, 66)
    save("slabs.webp", s, 80)
    # heights of the three grounds: R lawn, G earth, B flagstones
    save("relief.webp", np.stack([gh, eh, sh], -1), 72)
    save("detail.webp", detail(), 80)
    save("leaves.webp", leaves(), 80)
    save("water.webp", water(), 82)
