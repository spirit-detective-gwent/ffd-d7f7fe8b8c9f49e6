#!/usr/bin/env python3
"""Expand every Chapter 3 zone from 1600x1152 to 2816x2304 (4x area vs the original 1408x1152).

The verified 1600x1152 core (bridge, stairs, props, roads) is kept at its exact pixel scale and
centred in the bigger canvas (offset OX, OY). The new surrounding land is painted with the same
forest ground, extended roads, the continued mountain stream, new foot trails, terraces and
extra grounded props. Nothing is stretched.
"""
import json
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw

import ch3_build_sharp as B

ROOT = B.ROOT
ASSETS_DIR = B.ASSETS_DIR
CH3_JS = B.CH3_JS

NEW_W, NEW_H = 2816, 2304
OLD_W, OLD_H = 1600, 1152
OX, OY = (NEW_W - OLD_W) // 2, (NEW_H - OLD_H) // 2  # 608, 576
ROAD_CX = 800 + OX  # 1408

PREFIX = {
    "trailhead_teahouse": ("trailhead", 101, (0, 2, 0)),
    "cedar_switchbacks": ("cedar", 202, (-2, 0, 2)),
    "bamboo_camp": ("bamboo", 303, (-3, 4, 0)),
    "summit_shrine": ("summit", 404, (-1, 0, 4)),
}

SPR = {
    "cedar": ("tree", "assets/ch3/cedar_tall.webp", 150, 270),
    "cedar_slim": ("tree", "assets/ch3/cedar_slim.webp", 112, 236),
    "bamboo": ("tree", "assets/ch3/bamboo_clump.webp", 86, 220),
    "boulder": ("boulder", "assets/ch3/boulder.webp", 78, 64),
    "lantern": ("lantern", "assets/ch3/lantern.webp", 48, 84),
    "jizo": ("marker", "assets/ch3/jizo.webp", 36, 56),
    "sign": ("sign", "assets/ch3/trail_sign.webp", 42, 74),
    "wayside": ("wayside", "assets/ch3/wayside.webp", 78, 96),
    "torii": ("torii", "assets/ch3/torii.webp", 108, 180),
    "crate": ("crate", "assets/ch3/crate.webp", 44, 42),
    "rail": ("guardrail", "assets/ch3/guardrail.webp", 120, 36),
    "stall": ("stall", "assets/ch3/tea_stall.webp", 120, 146),
}


def translate_manifest(data):
    data["expanded4x"] = {"w": NEW_W, "h": NEW_H, "coreOffset": [OX, OY], "coreSize": [OLD_W, OLD_H]}
    sp = data.get("spawn")
    if isinstance(sp, dict) and "x" in sp:
        sp["x"] += OX
        sp["y"] += OY
    for s in data["sectors"]:
        s["bounds"] = {"x": 0, "y": 0, "w": NEW_W, "h": NEW_H}
        s["stand"]["x"] += OX
        s["stand"]["y"] += OY
        for L in s.get("lights", []):
            L["x"] += OX
            L["y"] += OY
        for m in s.get("atmosphereMotion", {}).get("motes", []):
            m["x"] = round(m["x"] + OX, 1)
            m["y"] = round(m["y"] + OY, 1)
        for lane in s.get("bikeLanes", []):
            lane["points"] = [[p[0] + OX, p[1] + OY] for p in lane["points"]]
        for path in s.get("paths", []):
            path["points"] = [[p[0] + OX, p[1] + OY] for p in path["points"]]
        for bp in s.get("bikeParkSpots", []):
            bp["x"] += OX
            bp["y"] += OY
        lay = s["layers"]
        for p in lay["props"]:
            p["x"] += OX
            p["y"] += OY
            if isinstance(p.get("depth"), (int, float)):
                p["depth"] += OY
        for c in lay["colliders"]:
            c["x"] += OX
            c["y"] += OY
        for tr in lay["transitions"]:
            tr["x"] += OX
            tr["y"] += OY
            if isinstance(tr.get("spawn"), dict):
                tr["spawn"]["x"] += OX
                tr["spawn"]["y"] += OY


def _arc(cx, cy, r, a0, a1, n=7):
    return [[int(round(cx + r * math.cos(math.radians(a)))), int(round(cy + r * math.sin(math.radians(a))))]
            for a in np.linspace(a0, a1, n)]


def hairpin_north(cx=ROAD_CX):
    """Sweeping switchback on the new north land (same pattern as the verified core hairpins).
    Returned south -> north. Vertical at the core join and at the north exit."""
    c = cx
    pts = [[c, OY + 4], [c, 530], [c, 480], [c + 440, 480]]
    pts += _arc(c + 440, 330, 150, 90, -90, 13)       # east bend, radius 150
    pts += [[c, 180], [c, 120], [c, 72]]
    return pts


def hairpin_south(cx=ROAD_CX):
    """Sweeping switchback on the new south land. Returned south -> north."""
    c = cx
    pts = [[c, NEW_H - 72], [c, NEW_H - 120], [c, NEW_H - 180], [c - 440, NEW_H - 180]]
    pts += _arc(c - 440, NEW_H - 330, 150, 90, 270, 13)  # west bend, radius 150
    pts += [[c, NEW_H - 480], [c, NEW_H - 530], [c, NEW_H - OY - 4]]
    return pts


def gentle_north(cx=ROAD_CX, amp=64):
    """Smooth S-curve on the new north land: vertical at the core join and at the north exit."""
    ys = np.linspace(OY + 4, 60, 60)
    out = []
    for y in ys:
        t = (OY + 4 - y) / float(OY + 4 - 60)
        out.append([int(round(cx + amp * math.sin(2 * math.pi * t) * math.sin(math.pi * t) ** 0.5)), int(round(y))])
    out[0] = [cx, OY + 4]
    out[-1] = [cx, 60]
    return out


def gentle_south(cx=ROAD_CX, amp=56):
    """Smooth S-curve on the new south land. Returned south -> north."""
    ys = np.linspace(NEW_H - 60, NEW_H - OY - 4, 60)
    out = []
    for y in ys:
        t = (y - (NEW_H - OY - 4)) / float((NEW_H - 60) - (NEW_H - OY - 4))
        out.append([int(round(cx + amp * math.sin(2 * math.pi * t) * math.sin(math.pi * t) ** 0.5)), int(round(y))])
    out[0] = [cx, NEW_H - 60]
    out[-1] = [cx, NEW_H - OY - 4]
    return out


def straight_south(cx=ROAD_CX):
    return [[cx, NEW_H - 60], [cx, NEW_H - OY - 4]]


def round_corners(pts, radius=70, step=7):
    """Replace sharp polyline corners with tangent quadratic fillets, then densify (no miter spikes)."""
    pts = [list(map(float, p)) for p in pts]
    ded = [pts[0]]
    for p in pts[1:]:
        if math.hypot(p[0] - ded[-1][0], p[1] - ded[-1][1]) > 1.0:
            ded.append(p)
    pts = ded
    if len(pts) < 3:
        return [[int(round(p[0])), int(round(p[1]))] for p in pts]
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b, c = pts[i - 1], pts[i], pts[i + 1]
        v1 = (a[0] - b[0], a[1] - b[1])
        v2 = (c[0] - b[0], c[1] - b[1])
        l1 = math.hypot(*v1)
        l2 = math.hypot(*v2)
        u1 = (v1[0] / l1, v1[1] / l1)
        u2 = (v2[0] / l2, v2[1] / l2)
        cosang = max(-1.0, min(1.0, u1[0] * u2[0] + u1[1] * u2[1]))
        ang = math.acos(cosang)
        if ang > math.radians(165):
            out.append(b)
            continue
        t = min(radius, l1 * 0.45, l2 * 0.45)
        p1 = (b[0] + u1[0] * t, b[1] + u1[1] * t)
        p2 = (b[0] + u2[0] * t, b[1] + u2[1] * t)
        n = max(4, int(t / step) * 2)
        for k in range(n + 1):
            q = k / n
            x = (1 - q) ** 2 * p1[0] + 2 * (1 - q) * q * b[0] + q ** 2 * p2[0]
            y = (1 - q) ** 2 * p1[1] + 2 * (1 - q) * q * b[1] + q ** 2 * p2[1]
            out.append([x, y])
    out.append(pts[-1])
    # densify straight runs
    dense = [out[0]]
    for a, b in zip(out, out[1:]):
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(d / 24))
        for k in range(1, n + 1):
            dense.append([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])
    return [[int(round(p[0])), int(round(p[1]))] for p in dense]


def smooth_lanes(s):
    for lane in s.get("bikeLanes", []):
        lane["_rawPoints"] = [list(p) for p in lane["points"]]
        lane["points"] = round_corners(lane["points"], radius=80 if s["id"] == "cedar_switchbacks" else 60)


def extend_lanes(s):
    """Lengthen the paved road to the new north/south edges (hairpins on the cedar climb)."""
    sid = s["id"]
    main = s["bikeLanes"][0]
    pts = [list(p) for p in main["points"]]
    core_top, core_bot = OY, OY + OLD_H
    inside = [p for p in pts if core_top < p[1] < core_bot]
    if sid == "cedar_switchbacks":
        north, south = hairpin_north(), hairpin_south()
    elif sid == "summit_shrine":
        north, south = [], straight_south()
    else:
        north, south = gentle_north(), gentle_south()
    # south extension runs south -> north and ends at the core edge; north extension starts at the core edge
    new_pts = south + inside + (north[1:] if north else [])
    if sid == "summit_shrine":
        new_pts = south + inside
    main["points"] = [[int(p[0]), int(p[1])] for p in new_pts]

    extra = []
    def trail(tid, kind, name, pts_, width=64):
        extra.append({"id": tid, "kind": kind, "name": name, "footOnly": True, "width": width, "points": pts_})
    if sid == "trailhead_teahouse":
        trail("torii_approach_west", "shrine", "Side shrine torii approach",
              [[ROAD_CX - 70, 400], [1230, 372], [1090, 300], [1040, 236]])
        trail("teahouse_plaza_east", "trail", "Teahouse plaza path",
              [[ROAD_CX + 70, 880], [1700, 830], [1960, 800], [2260, 790]])
        trail("south_turnout_trail", "trail", "South turnout trail",
              [[ROAD_CX + 70, 1960], [1660, 1990], [1880, 2080], [2030, 2060]])
    elif sid == "cedar_switchbacks":
        # Leaves the outer (east) shoulder of the upper-right hairpin bend and climbs to the terrace;
        # never crosses the asphalt.
        trail("hillside_terrace_trail", "shrine", "Hillside shrine terrace",
              [[2062, 330], [2110, 318], [2150, 300]], width=56)
        trail("south_forest_trail", "trail", "South forest trail",
              [[1240, 1824 - 86], [1100, 1660], [900, 1620], [760, 1660]])
    elif sid == "bamboo_camp":
        trail("east_camp_trail", "trail", "East camp trail",
              [[ROAD_CX + 70, 660], [1720, 620], [1960, 690], [2090, 680]])
        trail("north_camp_trail", "trail", "North camp trail",
              [[ROAD_CX - 70, 400], [1160, 340], [1000, 290], [960, 250]])
        trail("south_camp_trail", "trail", "South camp trail",
              [[ROAD_CX + 70, 1880], [1700, 1920], [1900, 1940], [2000, 1930]])
        trail("west_bamboo_trail", "trail", "West bamboo trail",
              [[ROAD_CX - 70, 1960], [1100, 1900], [860, 1820], [720, 1850]])
    elif sid == "summit_shrine":
        trail("east_lookout_trail", "trail", "East lookout trail",
              [[ROAD_CX + 70, 1980], [1700, 1980], [1900, 2030], [2000, 2030]])
        trail("west_summit_trail", "shrine", "West summit trail",
              [[952, 1536], [800, 1500], [660, 1400], [560, 1240], [520, 1060], [470, 900], [470, 812]])
    s["_paintedTrails"] = extra
    return extra


def move_transitions_to_edges(s):
    """Zone exits sit on the new outer edges where the road leaves the zone; arrivals land just inside."""
    for tr in s["layers"]["transitions"]:
        if tr["id"] == "north":
            tr["y"] = 0
        elif tr["id"] == "south":
            tr["y"] = NEW_H - tr.get("h", 88)
    for tr in s["layers"]["transitions"]:
        sp = tr.get("spawn")
        if not isinstance(sp, dict):
            continue
        # arriving from the neighbour to the north means landing at this zone's north end, and vice versa
        if tr["id"] == "south":
            sp["y"] = 176
        elif tr["id"] == "north":
            sp["y"] = NEW_H - 176
        sp["x"] = ROAD_CX


def rebuild_edge_colliders(s):
    sid = s["id"]
    cols = s["layers"]["colliders"]
    has_north = any(tr["id"] == "north" for tr in s["layers"]["transitions"])
    has_south = any(tr["id"] == "south" for tr in s["layers"]["transitions"])
    keep = []
    for c in cols:
        cid = c["id"]
        if cid in ("cliff_w", "cliff_e", "cliff_n", "cliff_s", "cliff_n_w", "cliff_n_e", "cliff_s_w", "cliff_s_e"):
            continue
        if cid in ("creek_w", "creek_e"):
            continue
        keep.append(c)
    keep.append({"id": "cliff_w", "x": 0, "y": 0, "w": 36, "h": NEW_H, "solid": True, "kind": "cliff"})
    keep.append({"id": "cliff_e", "x": NEW_W - 36, "y": 0, "w": 36, "h": NEW_H, "solid": True, "kind": "cliff"})
    if has_north:
        keep.append({"id": "cliff_n_w", "x": 0, "y": 0, "w": ROAD_CX - 100, "h": 36, "solid": True, "kind": "cliff"})
        keep.append({"id": "cliff_n_e", "x": ROAD_CX + 100, "y": 0, "w": NEW_W - ROAD_CX - 100, "h": 36, "solid": True, "kind": "cliff"})
    else:
        keep.append({"id": "cliff_n", "x": 0, "y": 0, "w": NEW_W, "h": 40, "solid": True, "kind": "cliff"})
    if has_south:
        keep.append({"id": "cliff_s_w", "x": 0, "y": NEW_H - 36, "w": ROAD_CX - 100, "h": 36, "solid": True, "kind": "cliff"})
        keep.append({"id": "cliff_s_e", "x": ROAD_CX + 100, "y": NEW_H - 36, "w": NEW_W - ROAD_CX - 100, "h": 36, "solid": True, "kind": "cliff"})
    else:
        keep.append({"id": "cliff_s", "x": 0, "y": NEW_H - 40, "w": NEW_W, "h": 40, "solid": True, "kind": "cliff"})
    if sid == "cedar_switchbacks":
        cy = 508 + OY
        keep.append({"id": "creek_w", "x": 0, "y": cy, "w": 700 + OX, "h": 100, "solid": True, "kind": "cliff"})
        keep.append({"id": "creek_e", "x": 900 + OX, "y": cy, "w": NEW_W - 900 - OX, "h": 100, "solid": True, "kind": "cliff"})
    s["layers"]["colliders"] = keep


def paint_stream_extension(rgb):
    """Continue the core mountain stream across the new east/west land at the same height."""
    core_w = OLD_W
    im = Image.new("RGB", (core_w, NEW_H), (0, 0, 0))
    # Build a wide strip by painting the stream for the full width, then crop/shift.
    wide = Image.fromarray(np.zeros((NEW_H, NEW_W, 3), dtype=np.uint8), "RGB")
    # Seed the wide image with forest-like colour so bank blending has no black.
    wide_arr = np.array(wide)
    wide_arr[:] = rgb[OY + 450, OX + 100]
    wide = Image.fromarray(wide_arr, "RGB")
    rng = random.Random(202 + 333)
    B.paint_mountain_stream(wide, NEW_W, rng)
    arr = np.array(wide, dtype=np.uint8)
    shifted = np.zeros_like(rgb)
    shifted[OY:, :] = arr[: NEW_H - OY, :]
    north, south = B._stream_edges(NEW_W)
    ys = np.arange(NEW_H)[:, None]
    xs = np.arange(NEW_W)[None, :]
    band = (ys >= north[None, :] - 22 + OY) & (ys <= south[None, :] + 22 + OY)
    outside = (xs < OX - 24) | (xs >= OX + OLD_W + 24)
    rgb[band & outside] = shifted[band & outside]
    for x in range(OX - 24, OX):
        a = (x - (OX - 24)) / 24.0
        col = band[:, x]
        rgb[col, x] = ((1 - a) * rgb[col, x] + a * shifted[col, x]).astype(np.uint8)
    for x in range(OX + OLD_W, OX + OLD_W + 24):
        a = 1.0 - (x - (OX + OLD_W)) / 24.0
        col = band[:, x]
        rgb[col, x] = ((1 - a) * rgb[col, x] + a * shifted[col, x]).astype(np.uint8)
    # The core stream was painted in core-local x, so its shoreline phase differs from the
    # full-width continuation. Blend is short; visually check the joins.


TERRACES = {}
CLEARINGS = {}


def _organic_poly(x0, y0, x1, y1, seed, wobble=14, n=40):
    rng = random.Random(seed)
    cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
    rx, ry = (x1 - x0) / 2.0, (y1 - y0) / 2.0
    ph = [rng.uniform(0, 6.28) for _ in range(3)]
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1.0 + 0.05 * math.sin(3 * a + ph[0]) + 0.035 * math.sin(5 * a + ph[1]) + 0.02 * math.sin(8 * a + ph[2])
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return pts


def paint_clearing(rgb, x0, y0, x1, y1, seed):
    """Packed-earth camp clearing with an organic edge (no rectangle)."""
    mask = Image.new("L", (rgb.shape[1], rgb.shape[0]), 0)
    md = ImageDraw.Draw(mask)
    poly = _organic_poly(x0, y0, x1, y1, seed)
    md.polygon(poly, fill=255)
    m = np.array(mask) > 0
    edge = np.array(mask.filter(__import__("PIL.ImageFilter", fromlist=["x"]).MaxFilter(5))) > 0
    rng = np.random.default_rng(seed)
    grain = rng.normal(0.0, 1.0, rgb.shape[:2])
    rgb[edge & ~m] = (rgb[edge & ~m].astype(np.float32) * 0.74).astype(np.uint8)
    col = np.stack([np.clip(74 + grain * 5, 50, 100), np.clip(68 + grain * 4.5, 46, 92), np.clip(54 + grain * 4, 36, 76)], -1).astype(np.uint8)
    rgb[m] = col[m]
    CLEARINGS.setdefault("cur", []).append((x0, y0, x1, y1))


def paint_stone_terrace(rgb, x0, y0, x1, y1, seed):
    """Raised stone terrace with a slightly irregular outline, flagstone courses and a front retaining face."""
    H, W = rgb.shape[:2]
    poly = _organic_poly(x0, y0, x1, y1, seed)
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).polygon([(x, y + 8) for x, y in poly], fill=255)
    mask0 = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask0).polygon(poly, fill=255)
    sm = (np.array(shadow) > 0) & ~(np.array(mask0) > 0)
    rgb[sm] = (rgb[sm].astype(np.float32) * 0.6).astype(np.uint8)
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    m = np.array(mask) > 0
    im = Image.fromarray(rgb, "RGB")
    d = ImageDraw.Draw(im)
    rng = random.Random(seed)
    d.polygon(poly, fill=(98, 100, 98))
    for ty in range(y0 - 20, y1 + 20, 24):
        d.line([(x0 - 30, ty), (x1 + 30, ty)], fill=(70, 72, 72), width=1)
        off = 12 if ((ty // 24) % 2) else 0
        for tx in range(x0 - 30 + off, x1 + 30, 32):
            d.line([(tx, ty), (tx, ty + 24)], fill=(74, 76, 76), width=1)
    for _ in range(int((x1 - x0) * (y1 - y0) / 30)):
        d.point((rng.randint(x0, x1), rng.randint(y0, y1)), fill=rng.choice([(84, 86, 84), (116, 118, 114), (76, 80, 76), (104, 104, 100)]))
    arr = np.array(im, dtype=np.uint8)
    base = np.stack([np.full((H, W), 98), np.full((H, W), 100), np.full((H, W), 98)], -1).astype(np.uint8)
    tex = arr
    rgb[m] = tex[m]
    # outline
    from PIL import ImageFilter
    dil = np.array(mask.filter(ImageFilter.MaxFilter(5))) > 0
    rgb[dil & ~m] = (40, 42, 42)
    # front retaining face below the lower edge
    face = np.zeros((H, W), bool)
    for k in range(1, 15):
        face[k:] |= m[:-k]
    face &= ~m
    rgb[face] = (66, 68, 68)
    lip = np.zeros((H, W), bool)
    lip[14:] |= m[:-14]
    lip &= ~m & ~face
    rgb[lip] = (36, 38, 38)
    TERRACES.setdefault("cur", []).append((x0, y0, x1, y1))


def draw_walls(elev, walls):
    d = ImageDraw.Draw(elev)
    for (x0, y0, x1, y1) in walls:
        d.rectangle([x0, y1, x1, y1 + 5], fill=(12, 16, 14, 110))
        d.rectangle([x0, y0, x1, y1], fill=(88, 90, 88, 255), outline=(42, 46, 46, 255), width=2)
        d.rectangle([x0 + 1, y0 + 1, x1 - 1, y0 + 5], fill=(122, 126, 122, 255))
        for idx, ry in enumerate(range(y0 + 6, y1, 14)):
            d.line([(x0, ry), (x1, ry)], fill=(48, 52, 52, 255), width=1)
            off = 14 if (idx % 2) else 0
            for rx in range(x0 + off, x1, 28):
                d.line([(rx, ry), (rx, min(y1, ry + 14))], fill=(52, 56, 56, 255), width=1)


NEW_WALLS = {
    "trailhead_teahouse": [(180, 300, 560, 356), (2260, 520, 2680, 576), (200, 1860, 600, 1916), (2300, 1700, 2700, 1756)],
    "cedar_switchbacks": [(200, 180, 600, 236), (2300, 300, 2700, 356), (150, 1900, 560, 1956), (2280, 1980, 2700, 2036)],
    "bamboo_camp": [(200, 260, 560, 316), (2300, 1500, 2700, 1556), (180, 2000, 560, 2056)],
    "summit_shrine": [(2280, 700, 2700, 756), (150, 1700, 560, 1756)],
}


def road_distance(s):
    lanes = [l for l in s.get("bikeLanes", [])]
    best = None
    for lane in lanes:
        dd, _ = B.polyline_distance_field(NEW_W, NEW_H, lane["points"], extend_ends=True)
        dd = dd - lane["width"] * 0.5
        best = dd if best is None else np.minimum(best, dd)
    return best


def place_props(s, ground_road_d, rng):
    sid = s["id"]
    props = s["layers"]["props"]
    placed = []

    def base_rect(p):
        return (p["x"], p["y"] + p["h"] * 0.55, p["x"] + p["w"], p["y"] + p["h"])

    def overlaps(a, b, pad=10):
        return not (a[2] + pad < b[0] or b[2] + pad < a[0] or a[3] + pad < b[1] or b[3] + pad < a[1])

    existing = [base_rect(p) for p in props if p.get("solid")]
    stream_top = 512 + OY - 30
    stream_bot = 612 + OY + 30

    def ok(kind_key, x, y, allow_core=False):
        kind, spr, w, h = SPR[kind_key]
        if x < 50 or y < 50 or x + w > NEW_W - 50 or y + h > NEW_H - 50:
            return False
        in_core = (OX - 40 < x + w and x < OX + OLD_W + 40 and OY - 40 < y + h and y < OY + OLD_H + 40)
        if in_core and not allow_core:
            return False
        # road clearance on the footprint
        fx0, fy0, fx1, fy1 = int(x), int(y + h * 0.55), int(x + w), int(y + h)
        if ground_road_d[max(0, fy0):fy1 + 1, max(0, fx0):fx1 + 1].min() < 26:
            return False
        if sid == "cedar_switchbacks" and fy1 > stream_top and fy0 < stream_bot:
            return False
        # keep new trails, terraces and clearings open: nothing may stand on (or overhang) them
        td = s.get("_trailDist")
        if td is not None:
            sx0, sy0, sx1, sy1 = int(x), int(y), int(x + w), int(y + h)
            if td[max(0, sy0):sy1 + 1, max(0, sx0):sx1 + 1].min() < 14:
                return False
        if kind_key in ("cedar", "cedar_slim", "bamboo", "boulder"):
            for (ax0, ay0, ax1, ay1) in s.get("_keepOpen", []):
                if x + w > ax0 - 8 and x < ax1 + 8 and y + h > ay0 - 8 and y + h * 0.55 < ay1 + 16:
                    return False
        r = (x, y + h * 0.55, x + w, y + h)
        for e in existing + placed:
            if overlaps(r, e):
                return False
        return True

    counter = [0]

    def add(kind_key, x, y, allow_core=False, pid=None):
        x, y = int(round(x)), int(round(y))
        if not ok(kind_key, x, y, allow_core):
            return None
        kind, spr, w, h = SPR[kind_key]
        counter[0] += 1
        p = {"id": pid or f"x4_{kind_key}_{counter[0]}", "kind": kind, "sprite": spr, "x": x, "y": y, "w": w, "h": h,
             "contactShadow": True, "solid": True}
        props.append(p)
        placed.append(base_rect(p))
        return p

    tree_key = "bamboo" if sid == "bamboo_camp" else "cedar"

    # Forest clusters across the new land (outside the core), denser toward the edges.
    tries = 0
    target = {"trailhead_teahouse": 70, "cedar_switchbacks": 84, "bamboo_camp": 80, "summit_shrine": 72}[sid]
    count = 0
    while count < target and tries < 6000:
        tries += 1
        x = rng.randint(50, NEW_W - 200)
        y = rng.randint(50, NEW_H - 320)
        key = tree_key if rng.random() > 0.18 or sid == "bamboo_camp" else "cedar_slim"
        if sid == "bamboo_camp":
            key = "bamboo"
        if add(key, x, y):
            count += 1
            # cluster companions
            for _ in range(rng.randint(0, 2)):
                if add(key, x + rng.randint(-120, 150), y + rng.randint(-70, 90)):
                    count += 1

    # Boulders scattered on the new land
    bcount, tries = 0, 0
    while bcount < 16 and tries < 1500:
        tries += 1
        if add("boulder", rng.randint(60, NEW_W - 140), rng.randint(60, NEW_H - 120)):
            bcount += 1

    # Roadside lanterns & jizo along the extended road, alternating sides
    main = s["bikeLanes"][0]
    half = main["width"] * 0.5
    ys_north = list(range(120, OY - 40, 150))
    ys_south = list(range(NEW_H - OY + 40, NEW_H - 120, 150))
    for i, yy in enumerate(ys_north + ys_south):
        _, rx, _ = B.dist_to_polyline(ROAD_CX, yy, main["points"])
        side = -1 if i % 2 == 0 else 1
        lx = rx + side * (half + 40) - 24
        add("lantern", lx, yy - 84)
        _, rx2, _ = B.dist_to_polyline(ROAD_CX, yy + 75, main["points"])
        add("jizo", rx2 - side * (half + 36) - 18, yy + 75 - 56)

    return add


def feature_props(s, add):
    sid = s["id"]
    if sid == "trailhead_teahouse":
        # Side shrine approach west of the north road extension
        add("torii", 980, 200 - 180 + 120)
        add("wayside", 900, 250)
        add("lantern", 1180, 330)
        add("lantern", 1900, 300)
        # Larger teahouse plaza to the east: stall already in core; add lanterns + sign
        add("sign", 1760, 560)
        add("lantern", 2300, 700)
        add("wayside", 2360, 1760)
        add("lantern", 1700, 1980)
        add("jizo", 1900, 2100)
    elif sid == "cedar_switchbacks":
        # Hillside shrine terrace (north-east)
        add("torii", 1960, 150)
        add("lantern", 1880, 250)
        add("lantern", 2140, 250)
        add("wayside", 2200, 330)
        add("jizo", 1760, 330)
        # Roadside guardrails on the new road stretches
        add("rail", ROAD_CX - 86 - 140, 300)
        add("rail", ROAD_CX + 86 + 24, 2040)
        add("sign", 1120, 2050)
    elif sid == "bamboo_camp":
        # East camp clearing
        for (cx, cy) in ((2040, 600), (2090, 612), (2060, 660)):
            add("crate", cx, cy)
        add("lantern", 1990, 560)
        add("sign", 2300, 560)
        # North camp clearing
        add("crate", 900, 200)
        add("crate", 950, 214)
        add("lantern", 860, 150)
        add("wayside", 1060, 180)
        # South camp
        add("stall", 1900, 1800)
        add("lantern", 1860, 1880)
        add("lantern", 2040, 1880)
        add("crate", 1980, 1960)
    elif sid == "summit_shrine":
        # East lookout terrace
        for i, rx in enumerate(range(1740, 2220, 130)):
            add("rail", rx, 2000, pid=f"rail_east_lookout_{i}")
        add("lantern", 1700, 1940)
        add("lantern", 2240, 1960)
        add("wayside", 2300, 2060)
        # West summit trail shrines
        add("torii", 420, 760)
        add("lantern", 360, 980)
        add("lantern", 520, 960)
        add("jizo", 440, 1260)


def expand_layers(s):
    sid = s["id"]
    pref, seed, tint = PREFIX[sid]
    core = {}
    for key in ("ground", "elevation", "canopy"):
        core[key] = Image.open(os.path.join(ROOT, s["layers"][key]["art"])).convert("RGBA" if key != "ground" else "RGB")
        assert core[key].size == (OLD_W, OLD_H), (sid, key, core[key].size)

    rgb = B.make_crisp_forest_ground(NEW_W, NEW_H, seed + 40, tint=tint)
    if sid == "cedar_switchbacks":
        paint_stream_extension(rgb)
    # foot paths (new + translated old: old ones get covered by the pasted core, so paint only matters outside)
    if sid == "bamboo_camp":
        paint_clearing(rgb, 1960, 560, 2240, 760, 11)
        paint_clearing(rgb, 820, 140, 1100, 300, 12)
        paint_clearing(rgb, 1840, 1820, 2160, 2020, 13)
    if sid == "trailhead_teahouse":
        paint_clearing(rgb, 880, 220, 1240, 470, 14)
        paint_stone_terrace(rgb, 2260, 640, 2640, 900, 15)
    if sid == "cedar_switchbacks":
        paint_stone_terrace(rgb, 1860, 170, 2240, 400, 16)
    if sid == "summit_shrine":
        paint_stone_terrace(rgb, 1700, 1880, 2300, 2120, 17)
        paint_stone_terrace(rgb, 300, 560, 640, 820, 18)
    lanes = list(s.get("bikeLanes", []))
    B.paint_sharp_asphalt_road(rgb, lanes, seed, extend_ends=(sid != "summit_shrine"))
    if sid == "summit_shrine":
        south_lane = [{"id": "ridge_road_ext", "width": 176, "points": [[ROAD_CX, NEW_H + 20], [ROAD_CX, 860 + OY]]}]
        B.paint_sharp_asphalt_road(rgb, south_lane, seed + 7, extend_ends=False)

    # Paste the verified core on top (exact pixels, no scaling).
    rgb[OY:OY + OLD_H, OX:OX + OLD_W] = np.array(core["ground"], dtype=np.uint8)
    B.bake_warm_light_pools(rgb, s.get("lights", []))
    Image.fromarray(rgb, "RGB").save(os.path.join(ASSETS_DIR, f"{pref}_ground.webp"), "WEBP", quality=90, method=5)

    elev = B.build_crisp_elevation(sid, OLD_W, OLD_H)  # core walls only; rebuilt below at new size
    big_elev = Image.new("RGBA", (NEW_W, NEW_H), (0, 0, 0, 0))
    big_elev.paste(elev, (OX, OY))
    draw_walls(big_elev, NEW_WALLS[sid])
    big_elev.save(os.path.join(ASSETS_DIR, f"{pref}_elevation.webp"), "WEBP", quality=90, method=5)
    build_canopy_4x(sid, NEW_W, NEW_H, seed).save(os.path.join(ASSETS_DIR, f"{pref}_canopy.webp"), "WEBP", quality=88, method=5)
    B.build_atmosphere(sid, NEW_W, NEW_H, seed).save(os.path.join(ASSETS_DIR, f"{pref}_mist.webp"), "WEBP", quality=88, method=5)
    return rgb


def extra_lights(s):
    sid = s["id"]
    add = {
        "trailhead_teahouse": [(1180, 400, 120), (1900, 380, 110), (2300, 770, 120), (1700, 2050, 110)],
        "cedar_switchbacks": [(1880, 320, 110), (2140, 320, 110), (ROAD_CX, 300, 120), (ROAD_CX, 2040, 120)],
        "bamboo_camp": [(1990, 630, 120), (860, 220, 110), (1860, 1950, 110), (2040, 1950, 110)],
        "summit_shrine": [(1700, 2010, 120), (2240, 2030, 120), (360, 1050, 100), (520, 1030, 100)],
    }[sid]
    for i, (x, y, r) in enumerate(add):
        s["lights"].append({"id": f"x4_light_{i}", "x": x, "y": y, "r": r, "strength": 0.4})


def build_canopy_4x(sid, w, h, seed):
    from PIL import ImageFilter
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = random.Random(seed + 1234)
    n = int(42 * (w * h) / float(OLD_W * OLD_H))
    for _ in range(n):
        side = rng.choice(["left", "right"])
        cx = rng.randint(20, 420) if side == "left" else rng.randint(w - 420, w - 20)
        cy = rng.randint(30, h - 30)
        rx = rng.randint(40, 90)
        ry = rng.randint(30, 64)
        shade = rng.randint(-6, 10)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(14 + shade, 24 + shade, 18 + shade // 2, rng.randint(56, 96)))
    im = im.filter(ImageFilter.GaussianBlur(radius=6))
    return im


AREAS = {
    "trailhead_teahouse": [(880, 220, 1240, 470), (2260, 640, 2640, 900), (1930, 1970, 2170, 2150)],
    "cedar_switchbacks": [(1860, 170, 2240, 400)],
    "bamboo_camp": [(1960, 560, 2240, 760), (820, 140, 1100, 300), (1840, 1820, 2160, 2020), (600, 1760, 830, 1930)],
    "summit_shrine": [(1700, 1880, 2300, 2120), (300, 560, 640, 820)],
}


def spread_motes(s):
    """Scatter drifting leaves/pollen over the new land too (drawn count stays capped for 60 FPS)."""
    am = s.get("atmosphereMotion")
    if not am:
        return
    rng = random.Random(77 + len(s["id"]))
    motes = am.setdefault("motes", [])
    base = list(motes)
    spots = [(300, 260), (2500, 300), (280, 1150), (2540, 1150), (320, 2050), (2500, 2040),
             (1000, 250), (1850, 220), (950, 2080), (1900, 2060), (1700, 1150), (1150, 1100)]
    for i, (x, y) in enumerate(spots):
        ref = base[i % len(base)] if base else {"kind": "leaf", "vx": 6, "vy": 10, "phase": 0}
        m = dict(ref)
        m["x"] = round(x + rng.randint(-60, 60), 1)
        m["y"] = round(y + rng.randint(-60, 60), 1)
        m["phase"] = round(rng.uniform(0, 6.28), 2)
        motes.append(m)
    am["maxMotes"] = 30


def main():
    txt = open(CH3_JS, "r", encoding="utf-8").read()
    prefix = txt[:txt.index("{")]
    data = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
    if data["sectors"][0]["bounds"]["w"] != OLD_W:
        raise SystemExit("manifest is not at 1600x1152; rebuild the core first")
    # Snapshot core layers before overwriting.
    translate_manifest(data)
    for s in data["sectors"]:
        extend_lanes(s)
        smooth_lanes(s)
        move_transitions_to_edges(s)
        rebuild_edge_colliders(s)
        extra_lights(s)
    # Save core copies in memory first
    cores = {}
    for s in data["sectors"]:
        pref = PREFIX[s["id"]][0]
        cores[s["id"]] = {k: Image.open(os.path.join(ASSETS_DIR, f"{pref}_{k}.webp")).copy() for k in ("ground", "elevation", "mist")}
    for i, s in enumerate(data["sectors"]):
        sid = s["id"]
        pref = PREFIX[sid][0]
        # temporarily point loader at snapshots
        rgb_core = cores[sid]
        # expand using snapshots
        s_layers = s["layers"]
        _expand_with_core(s, rgb_core)
        td = None
        for t in s.get("_paintedTrails", []):
            dd, _ = B.polyline_distance_field(NEW_W, NEW_H, t["points"], extend_ends=False)
            dd = dd - t["width"] * 0.5
            td = dd if td is None else np.minimum(td, dd)
        s["_trailDist"] = td
        s["_keepOpen"] = list(AREAS[sid])
        rd = road_distance(s)
        rng = random.Random(900 + i)
        add = place_props(s, rd, rng)
        feature_props(s, add)
        print(sid, "props", len(s_layers["props"]))
    for s in data["sectors"]:
        s.pop("_paintedTrails", None)
        s.pop("_trailDist", None)
        s.pop("_keepOpen", None)
        spread_motes(s)
    with open(CH3_JS, "w", encoding="utf-8") as f:
        f.write(prefix + json.dumps(data, indent=2) + ";\n")
    print("expanded to", NEW_W, NEW_H)


def _forest_like(a):
    a = a.astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (g > r + 6) & (g >= b - 2) & (np.abs(r - b) < 40)


def carry_core_features(rgb, core_rgb):
    """Keep the full-canvas forest floor continuous everywhere, and carry over only the verified core's
    built features (roads, paths, stairs, plazas, stream, stone) with a soft 3 px edge. Plain core forest
    floor is never pasted, so the old 1600x1152 rectangle cannot show."""
    from scipy import ndimage as ndi
    core = np.array(core_rgb.convert("RGB"), dtype=np.uint8)
    feat = ~_forest_like(core)
    feat = ndi.binary_closing(feat, iterations=2)
    feat = ndi.binary_opening(feat, iterations=1)
    lab, n = ndi.label(feat)
    if n:
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = np.asarray(sizes) >= 120
        feat = keep[lab]
    feat = ndi.binary_dilation(feat, iterations=2)
    alpha = ndi.gaussian_filter(feat.astype(np.float32), 1.2)[..., None]
    dst = rgb[OY:OY + OLD_H, OX:OX + OLD_W].astype(np.float32)
    rgb[OY:OY + OLD_H, OX:OX + OLD_W] = np.clip(dst * (1 - alpha) + core.astype(np.float32) * alpha, 0, 255).astype(np.uint8)
    return rgb


def blend_core_ground(rgb, core_rgb, feather=64):
    """Blend the verified core ground into the full-canvas forest with a smooth feathered band around
    the core rectangle, only where BOTH sides are plain forest floor. Roads, paths, stone and water keep
    their exact core pixels, and every new feature is painted afterwards so nothing is clipped."""
    from PIL import ImageFilter
    core = np.array(core_rgb.convert("RGB"), dtype=np.uint8)
    outer = rgb.astype(np.float32)
    placed = outer.copy()
    placed[OY:OY + OLD_H, OX:OX + OLD_W] = core
    H, W = rgb.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    inside = (xx >= OX) & (xx < OX + OLD_W) & (yy >= OY) & (yy < OY + OLD_H)
    d_in = np.minimum(np.minimum(xx - OX, OX + OLD_W - 1 - xx), np.minimum(yy - OY, OY + OLD_H - 1 - yy))
    dxo = np.maximum(np.maximum(OX - xx, xx - (OX + OLD_W - 1)), 0)
    dyo = np.maximum(np.maximum(OY - yy, yy - (OY + OLD_H - 1)), 0)
    signed = np.where(inside, d_in, -np.sqrt(dxo * dxo + dyo * dyo)).astype(np.float32)
    a = np.clip((signed + feather) / (2.0 * feather), 0.0, 1.0)
    a = a * a * (3 - 2 * a)
    f_placed = _forest_like(placed)
    f_outer = _forest_like(outer)
    # keep a margin away from any non-forest pixel so structure edges never get ghosted
    nonforest = Image.fromarray(((~(f_placed & f_outer)) * 255).astype(np.uint8), "L").filter(ImageFilter.MaxFilter(9))
    soft = np.array(nonforest) == 0
    hard = np.where(inside[..., None], placed, outer)
    mixed = outer * (1 - a[..., None]) + placed * a[..., None]
    res = np.where(soft[..., None], mixed, hard)
    return np.clip(res, 0, 255).astype(np.uint8)


def paint_stream_full(rgb):
    """Paint the mountain stream once across the full 2816 px width, in core-local x so it matches the
    verified core stream phase exactly, shifted down by OY. No stitch at the old core edges."""
    pad = OX
    canvas = np.zeros((OLD_H, NEW_W + pad, 3), dtype=np.uint8)
    canvas[:] = rgb[OY + 450, OX + 100]
    im = Image.fromarray(canvas, "RGB")
    B.paint_mountain_stream(im, NEW_W + pad, random.Random(202 + 333))
    painted = np.array(im, dtype=np.uint8)[:, pad:pad + NEW_W]
    north, south = B._stream_edges(NEW_W + pad)
    north, south = north[pad:], south[pad:]
    ys = np.arange(OLD_H)[:, None]
    band = (ys >= north[None, :] - 24) & (ys <= south[None, :] + 24)
    dst = rgb[OY:OY + OLD_H]
    dst[band] = painted[band]


def road_union_distance(lanes, raw=False):
    best = None
    for lane in lanes:
        pts = lane.get("_rawPoints", lane["points"]) if raw else lane["points"]
        ext = lane["id"] != "service_spur"
        dd, _ = B.polyline_distance_field(NEW_W, NEW_H, pts, extend_ends=ext)
        dd = dd - lane["width"] * 0.5
        best = dd if best is None else np.minimum(best, dd)
    return best


def round_hairpin_cusps(rgb, lanes, seed):
    """Round sharp concave hairpin noses whose offset white edge lines shoot out as a long miter spike.
    A morphological closing of the paved+curb mask finds cusp tips that are small (a long thin island is
    left alone); those tips are filled, the signed distance is recomputed from the rounded mask, and the
    asphalt, shoulder lines, gutter and curb are repainted inside a flat ellipse around the cusp that
    covers the whole spike but not the neighbouring corners. Amber center dashes are preserved."""
    from scipy import ndimage as ndi
    ed = road_union_distance(lanes)
    road = ed < 5.5
    R = 22
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
    disk = (xx * xx + yy * yy) <= R * R
    added = ndi.binary_closing(road, structure=disk) & ~road
    lab, n = ndi.label(added)
    keep = np.zeros_like(added)
    cusps = []
    for i in range(1, n + 1):
        comp = lab == i
        sz = int(comp.sum())
        if 150 <= sz <= 2500:
            keep |= comp
            ys, xs = np.nonzero(comp)
            cusps.append(((xs.min() + xs.max()) / 2.0, (ys.min() + ys.max()) / 2.0))
    if not cusps:
        return rgb
    closed = road | keep
    sd = ndi.distance_transform_edt(~closed) - ndi.distance_transform_edt(closed)
    H, W = sd.shape
    Y, X = np.mgrid[0:H, 0:W]
    zone = np.zeros_like(road)
    for cx, cy in cusps:
        zone |= ((X - cx) / 330.0) ** 2 + ((Y - cy) / 95.0) ** 2 <= 1.0
    g = rgb.copy()
    grain = np.random.default_rng(seed + 501).normal(0.0, 1.0, sd.shape).astype(np.float32)
    m = zone & (sd < 8.5)
    asph = np.clip(np.stack([42.0 + grain * 3.8, 45.0 + grain * 3.8, 55.0 + grain * 4.2], -1), 22, 84).astype(np.uint8)
    sel = m & (sd < -1.8)
    rgb[sel] = asph[sel]
    sel = m & (sd >= -11.0) & (sd <= -8.0) & (sd < -1.8)
    rgb[sel] = np.clip(np.stack([196 + grain * 5, 200 + grain * 5, 206 + grain * 5], -1), 0, 255).astype(np.uint8)[sel]
    rgb[m & (sd >= -1.8) & (sd < 0.5)] = np.array([26, 29, 36], dtype=np.uint8)
    sel = m & (sd >= 0.5) & (sd < 3.5)
    rgb[sel] = np.clip(np.stack([104 + grain * 4, 110 + grain * 4, 120 + grain * 4], -1), 0, 255).astype(np.uint8)[sel]
    sel = m & (sd >= 3.5) & (sd < 5.5)
    rgb[sel] = np.clip(np.stack([58 + grain * 3, 63 + grain * 3, 72 + grain * 3], -1), 0, 255).astype(np.uint8)[sel]
    sel = m & (sd >= 5.5) & (sd < 8.5)
    rgb[sel] = (g[sel].astype(np.float32) * 0.68).astype(np.uint8)
    gi = g.astype(np.int16)
    yel = (gi[..., 0] > 150) & (gi[..., 0] > gi[..., 2] + 40)
    rgb[yel & zone] = g[yel & zone]
    return rgb


def _expand_with_core(s, core):
    sid = s["id"]
    pref, seed, tint = PREFIX[sid]
    # 1. Full-canvas forest floor, then feather the verified core in (no rectangular border).
    rgb = B.make_crisp_forest_ground(NEW_W, NEW_H, seed + 40, tint=tint)
    rgb = carry_core_features(rgb, core["ground"])
    # 2. Everything new is painted AFTER blending so the old core rectangle can never clip it.
    if sid == "cedar_switchbacks":
        paint_stream_full(rgb)
    if sid == "bamboo_camp":
        paint_clearing(rgb, 1960, 560, 2240, 760, 11)
        paint_clearing(rgb, 820, 140, 1100, 300, 12)
        paint_clearing(rgb, 1840, 1820, 2160, 2020, 13)
        paint_clearing(rgb, 600, 1760, 830, 1930, 19)
    if sid == "trailhead_teahouse":
        paint_clearing(rgb, 880, 220, 1240, 470, 14)
        paint_stone_terrace(rgb, 2260, 640, 2640, 900, 15)
        paint_clearing(rgb, 1930, 1970, 2170, 2150, 20)
    if sid == "cedar_switchbacks":
        paint_stone_terrace(rgb, 1860, 170, 2240, 400, 16)
    if sid == "summit_shrine":
        paint_stone_terrace(rgb, 1700, 1880, 2300, 2120, 17)
        paint_stone_terrace(rgb, 300, 560, 640, 820, 18)
    lanes = s.get("bikeLanes", [])
    base = rgb.copy()
    # erase the core's original road (sharp corners) inside its corridor, then repaint with rounded lanes
    raw_d = road_union_distance(lanes, raw=True)
    new_d = road_union_distance(lanes, raw=False)
    corridor = (raw_d < 16) | (new_d < 16)
    core_rect = np.zeros(corridor.shape, bool)
    core_rect[OY:OY + OLD_H, OX:OX + OLD_W] = True
    rgb[corridor & core_rect] = base[corridor & core_rect]
    if sid == "cedar_switchbacks":
        # the bridge deck is a prop; keep road continuous under it
        pass
    B.paint_sharp_asphalt_road(rgb, [{"id": l["id"], "width": l["width"], "points": l["points"]} for l in lanes],
                               seed, extend_ends=(sid != "summit_shrine"))
    if sid == "cedar_switchbacks":
        round_hairpin_cusps(rgb, lanes, seed)
    # trails, clipped so they never paint over asphalt or the curb
    before = rgb.copy()
    trails = [dict(t, points=round_corners(t["points"], radius=60)) for t in s.get("_paintedTrails", [])]
    B.paint_shrine_paths(rgb, trails, seed)
    paved = np.minimum(raw_d, new_d) < 6.0
    rgb[paved] = before[paved]
    B.bake_warm_light_pools(rgb, s.get("lights", []))
    Image.fromarray(rgb, "RGB").save(os.path.join(ASSETS_DIR, f"{pref}_ground.webp"), "WEBP", quality=90, method=5)
    big_elev = Image.new("RGBA", (NEW_W, NEW_H), (0, 0, 0, 0))
    big_elev.paste(core["elevation"].convert("RGBA"), (OX, OY))
    draw_walls(big_elev, NEW_WALLS[sid])
    big_elev.save(os.path.join(ASSETS_DIR, f"{pref}_elevation.webp"), "WEBP", quality=90, method=5)
    build_canopy_4x(sid, NEW_W, NEW_H, seed).save(os.path.join(ASSETS_DIR, f"{pref}_canopy.webp"), "WEBP", quality=88, method=5)
    # One continuous full-canvas mist; the core mist is never pasted, so no rectangular mist seam.
    mist = B.build_atmosphere(sid, NEW_W, NEW_H, seed)
    mist.save(os.path.join(ASSETS_DIR, f"{pref}_mist.webp"), "WEBP", quality=88, method=5)
    for l in lanes:
        l.pop("_rawPoints", None)


if __name__ == "__main__":
    main()
