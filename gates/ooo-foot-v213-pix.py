#!/usr/bin/env python3
"""Pixel analysis for gates/ooo-foot-v213.js. Reads JSON on stdin: {cmd, ...}. Prints JSON."""
import json, sys, io, base64, math
import numpy as np
from PIL import Image

def img_of(b64):
    return np.asarray(Image.open(io.BytesIO(base64.b64decode(b64.split(',')[-1]))).convert('RGB')).astype(int)

def lin(c):
    c = c/255.0
    return c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4
def lum(rgb):
    return 0.2126*lin(rgb[0]) + 0.7152*lin(rgb[1]) + 0.0722*lin(rgb[2])
def contrast(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi+0.05)/(lo+0.05)

def label(mask):
    """4-connected components, returns label array and count."""
    H, W = mask.shape
    lab = np.zeros((H, W), int); n = 0
    from collections import deque
    for y in range(H):
        for x in range(W):
            if mask[y, x] and lab[y, x] == 0:
                n += 1; lab[y, x] = n; q = deque([(y, x)])
                while q:
                    cy, cx = q.popleft()
                    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny, nx = cy+dy, cx+dx
                        if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = n; q.append((ny, nx))
    return lab, n

CREAM = np.array([255, 242, 216])

def tile_metrics(b64, N):
    """Tile svg rendered at N x N px (device px). Plate: circle r=47 units, centre 50,50 in 100 units."""
    a = img_of(b64)
    H, W = a.shape[:2]
    s = W/100.0
    yy, xx = np.mgrid[0:H, 0:W]
    rr = np.hypot((xx+0.5)/s - 50, (yy+0.5)/s - 50)
    d = np.abs(a - CREAM).sum(axis=2)
    ink = (d > 30) & (rr < 44.5)   # inside the plate, away from the ring (ring inner edge ~46)
    ys, xs = np.nonzero(ink)
    if len(xs) == 0:
        return {'empty': True}
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w = (x1-x0+1)/s; h = (y1-y0+1)/s
    # ink touching the outer plate area (outside r 44.5 but inside ring) would mean overflow
    outer = (d > 30) & (rr >= 45.5) & (rr < 46.0)
    return {'w': round(w, 2), 'h': round(h, 2), 'max': round(max(w, h), 2), 'area': int(ink.sum()),
            'areaUnits': round(ink.sum()/(s*s), 1),
            'cx': round(((x0+x1+1)/2)/s, 2), 'cy': round(((y0+y1+1)/2)/s, 2),
            'maxr': round(float(rr[ink].max()), 2), 'outside': int(outer.sum())}

def foot_metrics(b64, N):
    """Foot tile rendered at N px. Count separate toe blobs above the sole, measure 4th vs little toe."""
    a = img_of(b64)
    H, W = a.shape[:2]; s = W/100.0
    d = np.abs(a - CREAM).sum(axis=2)
    ink = d > 60
    yy, xx = np.mgrid[0:H, 0:W]
    # toe band: rows above the sole top. Find sole top from the outline: use rows.
    rows = np.nonzero(ink.any(axis=1))[0]
    if len(rows) == 0: return {'empty': True}
    top = rows.min()
    # For each row, count runs of ink; toes are separate blobs in the upper rows.
    # Segment toe blobs: label ink in the region above the sole. Sole top is where the outline dome begins.
    # Use a horizontal scan: the first row where ink becomes one wide connected run spanning the ball.
    return {'top': int(top)}


def comps(mask, conn=8):
    H, W = mask.shape
    lab = np.zeros((H, W), int); n = 0; sizes = []
    from collections import deque
    nb = [(1,0),(-1,0),(0,1),(0,-1)] + ([(1,1),(1,-1),(-1,1),(-1,-1)] if conn == 8 else [])
    for y in range(H):
        for x in np.nonzero(mask[y])[0]:
            if lab[y, x] == 0:
                n += 1; lab[y, x] = n; q = deque([(y, x)]); sz = 0
                while q:
                    cy, cx = q.popleft(); sz += 1
                    for dy, dx in nb:
                        ny, nx = cy+dy, cx+dx
                        if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = n; q.append((ny, nx))
                sizes.append(sz)
    return lab, sizes

def foot_px(b64, thr):
    a = img_of(b64); H, W = a.shape[:2]; s = W/100.0
    R, G, B = a[...,0], a[...,1], a[...,2]
    dcream = np.abs(a - CREAM).sum(axis=2)
    brown = (np.abs(a - np.array([114, 88, 63])).sum(axis=2) < 90)
    dark = (R < 110) & (G < 100) & (B < 100)
    fill = (dcream > thr) & (~brown) & (~dark) & (R > 200) & (R >= G) & (G >= B)
    lab, sizes = comps(fill, 8)
    blobs = []
    for i, sz in enumerate(sizes, 1):
        if sz < max(2, 0.0008*W*H): continue
        ys, xs = np.nonzero(lab == i)
        blobs.append({'id': i, 'size': int(sz), 'x0': int(xs.min()), 'x1': int(xs.max()), 'y0': int(ys.min()), 'y1': int(ys.max()),
                      'cx': float(xs.mean()), 'cy': float(ys.mean())})
    blobs.sort(key=lambda b: b['cx'])
    if not blobs: return {'empty': True}
    sole = max(blobs, key=lambda b: b['size'])
    toes = [b for b in blobs if b is not sole and b['cy'] < sole['cy']]
    others = [b for b in blobs if b is not sole and b['cy'] >= sole['cy']]
    res = {'nFillBlobs': len(blobs), 'nToes': len(toes), 'otherBlobs': len(others),
           'toes': [{'w': round((t['x1']-t['x0']+1)/s, 2), 'h': round((t['y1']-t['y0']+1)/s, 2), 'size': t['size'], 'cx': round(t['cx']/s, 2), 'cy': round(t['cy']/s, 2)} for t in toes]}
    if len(toes) >= 2:
        t4, t5 = toes[-2], toes[-1]
        res['toe4'] = {'w': t4['x1']-t4['x0']+1, 'h': t4['y1']-t4['y0']+1, 'size': t4['size']}
        res['toe5'] = {'w': t5['x1']-t5['x0']+1, 'h': t5['y1']-t5['y0']+1, 'size': t5['size']}
    yy, xx = np.mgrid[0:H, 0:W]
    rr = np.hypot((xx+0.5)/s - 50, (yy+0.5)/s - 50)
    inside = rr < 45.5
    fd = dark & inside & ((yy+0.5)/s > 50)
    barrier = (brown | fill) & inside
    outside_region = (~barrier) & inside
    lab2, _ = comps(outside_region, 4)
    rim = (rr > 43.5) & (rr < 45.5) & outside_region
    outlabels = set(np.unique(lab2[rim]).tolist()) - {0}
    isout = np.isin(lab2, list(outlabels))
    enclosed = outside_region & ~isout
    nfd = int(fd.sum()); bad = 0
    for y, x in zip(*np.nonzero(fd)):
        y0, y1 = max(0, y-1), min(H, y+2); x0, x1 = max(0, x-1), min(W, x+2)
        if (outside_region[y0:y1, x0:x1] & isout[y0:y1, x0:x1]).any() and not enclosed[y0:y1, x0:x1].any():
            bad += 1
    oy, ox = np.nonzero(outside_region & isout)
    fy, fx = np.nonzero(fd)
    mind = None
    if len(fy) and len(oy):
        step = max(1, len(oy)//3000)
        oy2, ox2 = oy[::step], ox[::step]
        st2 = max(1, len(fy)//400)
        mind = float(min(np.min(np.hypot(oy2-y, ox2-x)) for y, x in zip(fy[::st2], fx[::st2])))
    blush = (R > 200) & (G < 175) & (B < 170) & (R - G > 60) & inside & ((yy+0.5)/s > 50)
    res['face'] = {'darkPx': nfd, 'darkTouchingOutside': bad, 'minDistToOutsideUnits': round(mind/s, 2) if mind is not None else None,
                   'blushPx': int(blush.sum())}
    return res


TOES = [(115.14,100.16,19.25),(151.26,98.34,11.97),(177.86,102.19,10.01),(197.81,113.67,8.12),(204.46,132.08,7.4)]
def _bil(d, x, y):
    H, W = d.shape
    x0 = int(math.floor(x-0.5)); y0 = int(math.floor(y-0.5)); fx = x-0.5-x0; fy = y-0.5-y0
    x0 = min(max(x0, 0), W-2); y0 = min(max(y0, 0), H-2)
    return float(d[y0, x0]*(1-fx)*(1-fy) + d[y0, x0+1]*fx*(1-fy) + d[y0+1, x0]*(1-fx)*fy + d[y0+1, x0+1]*fx*fy)
def _prof(d, p, q, n=61):
    return [_bil(d, p[0]+(q[0]-p[0])*t/(n-1), p[1]+(q[1]-p[1])*t/(n-1)) for t in range(n)]
def _outline(v): return v >= 150
def _peach(v): return 40 <= v < 150
def _cream(v): return v < 40
def _sep(pr):
    mid = pr[len(pr)//4: len(pr)*3//4+1]
    return any(_outline(v) or _cream(v) for v in mid)

def foot3(b64, N, circles):
    a = img_of(b64); d = np.abs(a - CREAM).sum(axis=2).astype(float)
    P = [((8+cx*.28)*N/100.0, (8+cy*.28)*N/100.0, r*.28*N/100.0) for cx, cy, r in circles]
    cen = [_bil(d, x, y) for x, y, _ in P]
    drawn = [(_peach(c) or _outline(c)) for c in cen]
    adj = [_sep(_prof(d, P[i][:2], P[i+1][:2])) for i in range(len(P)-1)]
    sole = []
    for (x, y, r) in P:
        found = False
        for ang in range(0, 360, 10):
            t = math.radians(ang); q = (x + math.cos(t)*r*3.2, y + math.sin(t)*r*3.2)
            pr = _prof(d, (x, y), q, 41); state = 0
            for v in pr[1:]:
                if state == 0 and (_outline(v) or _cream(v)): state = 1
                elif state == 1 and _peach(v): state = 2; break
            if state == 2: found = True; break
        sole.append(found)
    n = sum(1 for i in range(len(P)) if drawn[i] and sole[i] and (i == 0 or adj[i-1]) and (i == len(P)-1 or adj[i]))
    R, G, B = a[...,0], a[...,1], a[...,2]
    peach = (R > 225) & (G > 170) & (G < 232) & (B > 130) & (B < 200) & (R - B > 50)
    lab, sizes = comps(peach, 8)
    ext = []
    for (x, y, r) in P:
        xi, yi = int(round(x-0.5)), int(round(y-0.5))
        l = lab[yi, xi] if 0 <= yi < lab.shape[0] and 0 <= xi < lab.shape[1] else 0
        if l == 0:
            ext.append(None); continue
        ys, xs = np.nonzero(lab == l)
        ext.append({'w': round((xs.max()-xs.min()+1)*100.0/N, 2), 'h': round((ys.max()-ys.min()+1)*100.0/N, 2), 'size': int(len(xs))})
    return {'centres': [round(c) for c in cen], 'drawn': drawn, 'adjSeparated': adj, 'soleSeparated': sole, 'nToes': n, 'toeExtent': ext}

def runs_profile(b64):
    a = img_of(b64); H, W = a.shape[:2]
    d = np.abs(a - CREAM).sum(axis=2); ink = d > 60
    prof = []
    for y in range(H):
        row = ink[y]; runs = 0; prev = False
        for v in row:
            if v and not prev: runs += 1
            prev = v
        prof.append(runs)
    return prof

def text_contrast(b64, rects, dpr):
    """For each text rect (CSS px relative to the screenshot origin), find ink pixels vs background pixels.
    Background = modal colour of the rect; ink = pixels far from background. Ratio = median ink vs median bg."""
    a = img_of(b64); H, W = a.shape[:2]
    out = []
    for r in rects:
        x0 = max(0, int(math.floor(r['x']*dpr))); y0 = max(0, int(math.floor(r['y']*dpr)))
        x1 = min(W, int(math.ceil((r['x']+r['w'])*dpr))); y1 = min(H, int(math.ceil((r['y']+r['h'])*dpr)))
        if x1 <= x0 or y1 <= y0:
            out.append({'id': r['id'], 'error': 'offscreen', 'ratio': 0}); continue
        sub = a[y0:y1, x0:x1].reshape(-1, 3)
        cols, counts = np.unique(sub, axis=0, return_counts=True)
        bg = cols[counts.argmax()]
        dist = np.abs(sub - bg).sum(axis=1)
        ink = sub[dist > 120]
        if len(ink) < 3:
            out.append({'id': r['id'], 'error': 'no-ink', 'ratio': 0, 'bg': bg.tolist()}); continue
        # core ink: pixels furthest from bg (avoid antialias fringe)
        dd = np.abs(ink - bg).sum(axis=1)
        core = ink[dd >= np.percentile(dd, 60)]
        fg = np.median(core, axis=0)
        bgp = sub[dist <= 30]
        bgm = np.median(bgp, axis=0) if len(bgp) else bg
        out.append({'id': r['id'], 'ratio': round(contrast(fg, bgm), 2), 'fg': [int(v) for v in fg], 'bg': [int(v) for v in bgm], 'text': r.get('text', '')})
    return out

def tile_masks(b64):
    a = img_of(b64); H, W = a.shape[:2]; s = W/100.0
    yy, xx = np.mgrid[0:H, 0:W]
    rr = np.hypot((xx+0.5)/s - 50, (yy+0.5)/s - 50)
    d = np.abs(a - CREAM).sum(axis=2)
    return a, s, rr, d

def tile_glow(b64):
    """As tile_metrics, but faint translucent glow pixels (opacity < .5, which art63 leaves without an outline) count as ink."""
    a, s, rr, d = tile_masks(b64)
    ink = (d > 8) & (rr < 44.5)
    ys, xs = np.nonzero(ink)
    if len(xs) == 0: return {'empty': True}
    return {'max': round(max(xs.max()-xs.min()+1, ys.max()-ys.min()+1)/s, 2), 'w': round((xs.max()-xs.min()+1)/s, 2), 'h': round((ys.max()-ys.min()+1)/s, 2)}

def tile_outside(b64):
    """Non-plate, non-ring pixels in the band between r 44.8 and the ring's inner edge (~45.6): picture spilling out of the plate."""
    a, s, rr, d = tile_masks(b64)
    ring = np.abs(a - np.array([114, 88, 63])).sum(axis=2) < 120
    band = (rr >= 44.8) & (rr <= 45.6)
    spill = band & (d > 30) & ~ring
    return int(spill.sum())

def foot_px2(b64):
    """Toe count from pixels: a pixel is 'foot' when it differs from the cream plate.
    Toes = connected components of foot pixels that do not touch the sole component."""
    a, s, rr, d = tile_masks(b64)
    H, W = d.shape
    foot = (d > 40) & (rr < 45.5)
    lab, sizes = comps(foot, 8)
    if not sizes: return {'empty': True}
    big = int(np.argmax(sizes)) + 1
    sole_top = np.nonzero(lab == big)[0].min()
    toes = []
    for i, sz in enumerate(sizes, 1):
        if i == big or sz < 2: continue
        ys, xs = np.nonzero(lab == i)
        if ys.max() < sole_top + 0.12*H:   # above / beside the sole top
            toes.append({'size': int(sz), 'w': int(xs.max()-xs.min()+1), 'h': int(ys.max()-ys.min()+1), 'cx': float(xs.mean()), 'x0': int(xs.min()), 'x1': int(xs.max())})
    toes.sort(key=lambda t: t['cx'])
    res = {'nComponents': len(sizes), 'nToes': len(toes), 'toes': [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in t.items()} for t in toes]}
    if len(toes) >= 2:
        t4, t5 = toes[-2], toes[-1]
        res['toe4'] = t4; res['toe5'] = t5
        res['littleSmaller'] = bool(t5['size'] < t4['size'] and max(t5['w'], t5['h']) <= max(t4['w'], t4['h']))
    # gaps between neighbouring toes: background columns between blobs
    return res

def diff(a64, b64):
    a = img_of(a64); b = img_of(b64)
    if a.shape != b.shape: return {'same': False, 'why': 'size %s vs %s' % (a.shape, b.shape)}
    dd = np.abs(a-b).sum(axis=2)
    return {'same': bool((dd > 24).sum() == 0), 'changed': int((dd > 24).sum()), 'maxd': int(dd.max())}

P = json.load(sys.stdin)
cmd = P['cmd']
if cmd == 'tiles':
    print(json.dumps({k: tile_metrics(v, P.get('N')) for k, v in P['imgs'].items()}))
elif cmd == 'contrast':
    print(json.dumps(text_contrast(P['png'], P['rects'], P.get('dpr', 1))))
elif cmd == 'diff':
    print(json.dumps([diff(x, y) for x, y in P['pairs']]))
elif cmd == 'foot':
    print(json.dumps({k: foot_px(v, P.get('thr', 60)) for k, v in P['imgs'].items()}))
elif cmd == 'outlinecontrast':
    o = {}
    for k, v in P['imgs'].items():
        a = img_of(v); H, W = a.shape[:2]
        brown = np.abs(a - np.array([114, 88, 63])).sum(axis=2) < 60
        cream = np.abs(a - CREAM).sum(axis=2) < 12
        if brown.sum() == 0 or cream.sum() == 0:
            o[k] = {'ratio': 0, 'why': 'no outline or plate pixels'}; continue
        fg = np.median(a[brown], axis=0); bg = np.median(a[cream], axis=0)
        o[k] = {'ratio': round(contrast(fg, bg), 2), 'outlinePx': int(brown.sum())}
    print(json.dumps(o))
elif cmd == 'tiles2':
    o = {}
    for k, v in P['imgs'].items():
        m = tile_metrics(v, None); g = tile_glow(v)
        m['spill'] = tile_outside(v); m['glowMax'] = g.get('max')
        o[k] = m
    print(json.dumps(o))
elif cmd == 'foot2':
    print(json.dumps({k: foot_px2(v) for k, v in P['imgs'].items()}))
elif cmd == 'foot3':
    cs = P.get('circles') or TOES
    print(json.dumps({k: foot3(v, int(k[1:]), cs) for k, v in P['imgs'].items()}))
elif cmd == 'profile':
    print(json.dumps(runs_profile(P['png'])))
