#!/usr/bin/env python3
"""Real-pixel helpers for Measure cleanup gate (v214):
  mode 'diff' <pngA> <pngB> -> {"diffRatio": float}
  mode 'contrast' <png> <boxes_json> -> [{"name":..., "ratio":..., "fg":..., "bg":...}]
  mode 'units' <png> <rects_json> -> {"step": {...}, "leaf": {...}, "clip": {...}}
"""
import sys, json, math
from collections import deque
from PIL import Image

def lum(rgb):
    out = []
    for c in rgb[:3]:
        v = c / 255.0
        out.append(v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2]

def cr(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def mode_diff(p1, p2):
    im1 = Image.open(p1).convert("RGB")
    im2 = Image.open(p2).convert("RGB")
    if im1.size != im2.size:
        im2 = im2.resize(im1.size)
    px1, px2 = im1.load(), im2.load()
    w, h = im1.size
    diff = 0
    for y in range(h):
        for x in range(w):
            a, b = px1[x, y], px2[x, y]
            if abs(a[0]-b[0]) + abs(a[1]-b[1]) + abs(a[2]-b[2]) > 24:
                diff += 1
    print(json.dumps({"diffRatio": diff / max(1, w * h), "diffPixels": diff}))

def mode_contrast(png, boxes_json):
    im = Image.open(png).convert("RGB")
    w, h = im.size
    px = im.load()
    boxes = json.loads(boxes_json)
    out = []
    for b in boxes:
        x0 = max(0, int(round(b["x"])))
        y0 = max(0, int(round(b["y"])))
        x1 = min(w, int(round(b["x"] + b["w"])))
        y1 = min(h, int(round(b["y"] + b["h"])))
        if x1 <= x0 or y1 <= y0:
            out.append({"name": b["name"], "ratio": 0, "err": "empty"})
            continue
        # Background = median color just inside the box (inset to skip any 2px CSS border)
        ins = min(6, max(1, min(x1 - x0, y1 - y0) // 6))
        ix0, iy0, ix1, iy1 = x0 + ins, y0 + ins, max(x0 + ins + 1, x1 - ins), max(y0 + ins + 1, y1 - ins)
        samples = []
        for x in range(ix0, ix1):
            samples.append(px[x, iy0])
            samples.append(px[x, iy1 - 1])
        for y in range(iy0, iy1):
            samples.append(px[ix0, y])
            samples.append(px[ix1 - 1, y])
        bg = tuple(sorted(c[i] for c in samples)[len(samples)//2] for i in range(3))
        ratios = []
        best_fg = bg
        best_r = 1.0
        for y in range(iy0, iy1):
            for x in range(ix0, ix1):
                c = px[x, y]
                r = cr(c, bg)
                if r > 1.3:
                    ratios.append((r, c))
        if ratios:
            ratios.sort(key=lambda t: t[0])
            idx = min(len(ratios) - 1, int(len(ratios) * 0.95))
            best_r, best_fg = ratios[idx]
        out.append({"name": b["name"], "ratio": round(best_r, 2), "bg": list(bg), "fg": list(best_fg)})
    print(json.dumps(out))

def analyze_step(im, rect):
    x0, y0, x1, y1 = rect
    # Inset by 2px*scale (avoid the brown tile border)
    W, H = x1 - x0, y1 - y0
    pad = max(2, int(round(min(W, H) * 0.10)))
    ix0, iy0, ix1, iy1 = x0 + pad, y0 + pad, x1 - pad, y1 - pad
    px = im.load()
    # Dark ink pixels (#2b2740 -> lum < 0.12)
    mask = set()
    for y in range(iy0, iy1):
        for x in range(ix0, ix1):
            if lum(px[x, y]) < 0.18:
                mask.add((x, y))
    # Connected components (4-connected)
    seen = set()
    comps = []
    for p in mask:
        if p in seen:
            continue
        q = deque([p])
        seen.add(p)
        pts = []
        while q:
            cx, cy = q.popleft()
            pts.append((cx, cy))
            for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                if (nx, ny) in mask and (nx, ny) not in seen:
                    seen.add((nx, ny))
                    q.append((nx, ny))
        if len(pts) >= 2:
            xs = [t[0] for t in pts]
            ys = [t[1] for t in pts]
            comps.append({
                "area": len(pts),
                "cx": sum(xs)/len(pts),
                "cy": sum(ys)/len(pts),
                "minx": min(xs), "maxx": max(xs),
                "miny": min(ys), "maxy": max(ys),
                "pts": pts
            })
    comps.sort(key=lambda c: c["area"], reverse=True)
    if not comps:
        return {"ok": False, "components": 0, "toes": 0, "ballW": 0, "heelW": 0, "heightFrac": 0}
    sole = comps[0]
    toes = [c for c in comps[1:] if c["cy"] < sole["miny"] + 2]
    # Sole ball width (top 40% of sole) vs heel width (bottom 30% of sole)
    s_h = max(1, sole["maxy"] - sole["miny"])
    ball_y_max = sole["miny"] + s_h * 0.42
    heel_y_min = sole["miny"] + s_h * 0.70
    ball_xs = [t[0] for t in sole["pts"] if t[1] <= ball_y_max]
    heel_xs = [t[0] for t in sole["pts"] if t[1] >= heel_y_min]
    ball_w = (max(ball_xs) - min(ball_xs) + 1) if ball_xs else 0
    heel_w = (max(heel_xs) - min(heel_xs) + 1) if heel_xs else 0
    all_ys = [t[1] for c in comps for t in c["pts"]]
    height_frac = (max(all_ys) - min(all_ys) + 1) / max(1, H)
    return {
        "components": len(comps),
        "toes": len(toes),
        "ballW": ball_w,
        "heelW": heel_w,
        "heightFrac": round(height_frac, 3),
        "ok": len(toes) == 4 and ball_w > heel_w and height_frac >= 0.55
    }

def analyze_leaf(im, rect):
    x0, y0, x1, y1 = rect
    W, H = x1 - x0, y1 - y0
    pad = max(2, int(round(min(W, H) * 0.10)))
    px = im.load()
    green = 0
    brown_stem = 0
    cream_inside = 0
    g_xs, g_ys = [], []
    for y in range(y0 + pad, y1 - pad):
        for x in range(x0 + pad, x1 - pad):
            r, g, b = px[x, y]
            if g > r + 10 and g > b + 5:
                green += 1
                g_xs.append(x); g_ys.append(y)
    # Check brown stem in lower-left quadrant and cream vein inside leaf bounding box
    if g_xs:
        gx0, gx1, gy0, gy1 = min(g_xs), max(g_xs), min(g_ys), max(g_ys)
        mid_x, mid_y = (gx0 + gx1) / 2.0, (gy0 + gy1) / 2.0
        for y in range(int(mid_y), y1 - pad):
            for x in range(x0 + pad, int(mid_x)):
                r, g, b = px[x, y]
                if r > b + 15 and lum((r, g, b)) < 0.35 and not (g > r + 10):
                    brown_stem += 1
        # Vein: cream/light pixels near the center of the green blade
        for y in range(gy0 + 2, max(gy0 + 3, gy1 - 2)):
            for x in range(gx0 + 2, max(gx0 + 3, gx1 - 2)):
                r, g, b = px[x, y]
                if lum((r, g, b)) > 0.45 and r > 170 and g > 150:
                    cream_inside += 1
    return {"green": green, "stem": brown_stem, "vein": cream_inside, "ok": green >= 15 and brown_stem >= 2 and cream_inside >= 2}

def analyze_clip(im, rect):
    x0, y0, x1, y1 = rect
    W, H = x1 - x0, y1 - y0
    pad = max(2, int(round(min(W, H) * 0.12)))
    px = im.load()
    dark = 0
    cream = 0
    for y in range(y0 + pad, y1 - pad):
        for x in range(x0 + pad, x1 - pad):
            l = lum(px[x, y])
            if l < 0.22:
                dark += 1
            elif l > 0.55:
                cream += 1
    # Must have substantial dark wire AND visible cream loops (not a solid blob)
    total = max(1, (x1 - x0 - 2*pad) * (y1 - y0 - 2*pad))
    return {"dark": dark, "cream": cream, "darkFrac": round(dark/total, 3), "creamFrac": round(cream/total, 3),
            "ok": dark >= 15 and cream >= 15 and (dark/total) < 0.65}

def mode_units(png, rects_json):
    im = Image.open(png).convert("RGB")
    rects = json.loads(rects_json)
    out = {}
    for item in rects:
        r = [int(round(item["x"])), int(round(item["y"])), int(round(item["x"]+item["w"])), int(round(item["y"]+item["h"]))]
        k = item["kind"]
        if k == "step":
            out[item["id"]] = analyze_step(im, r)
        elif k == "leaf":
            out[item["id"]] = analyze_leaf(im, r)
        elif k == "clip":
            out[item["id"]] = analyze_clip(im, r)
    print(json.dumps(out))

if __name__ == "__main__":
    m = sys.argv[1]
    if m == "diff":
        mode_diff(sys.argv[2], sys.argv[3])
    elif m == "contrast":
        mode_contrast(sys.argv[2], sys.argv[3])
    elif m == "units":
        mode_units(sys.argv[2], sys.argv[3])
