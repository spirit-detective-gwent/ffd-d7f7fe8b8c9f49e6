#!/usr/bin/env python3
"""Build sharp, crisp, Kitsune-Chuo-matched Chapter 3 overworld assets and widened roads."""
import json
import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = "/workspace/ch3-sharp-wt"
import subprocess
ASSETS_DIR = os.path.join(ROOT, "assets", "ch3")
CH3_JS = os.path.join(ROOT, "chapters", "ch3_forest.js")

SRC_IMAGES = {
  "cedar_tall": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/465901a7aee2252d97868279bee96cbe0df66dd4b9b0a259d3e1b4a9e80548ca.jpg",
  "bamboo_clump": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/84ce16cb7f85fffcfd7fe60b1ca0284fc4068d91b38257c275b3965acc15f2cc.jpg",
  "torii": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/c286e861d1927fd25f5ee3abd7e322b0f626516bc4eb9ce46e6875df6383a2d2.jpg",
  "tea_stall": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/45df963e381250d43700da480d6981fb72622a3e8d432cc530cc51d0713815d8.jpg",
  "lantern": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/fcefd21078ffd0298145963219a7130e77bae04433d78a11a43f2d25905654f4.jpg",
  "bike": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/f99579d2996eb270ff0bcac7502ad5d1e01d2a1540dd1ca93c229b4b9323e106.jpg",
  "boulder": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/2c97c42c796799ded170f7afe6369cbe677014fe457973a8af1e3f0e01625d61.jpg",
  "jizo": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/47988290d0e94d286187287cbba90414a4a2b1438eeffc38e87a5e8aaae3a3e3.jpg",
  "wayside": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/e222390cdb64b0a2004f6134386f6224a5f1c27ee8c2aa2a88ee48fdc21004bc.jpg",
  "trail_sign": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/955d991e338de4ac00a776572fa08028aad8495fe28779be80a6902ebe743098.jpg",
  "crate": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/be01b3d8eac4338eb83ce63e50c58166861570a7338e68a4ae79df663d668099.jpg",
  "guardrail": "/cursor/stores/user/grok-bot/agents/c1867947-1316-4cc0-924e-4a972d7f5c52/assets/0c15d41ff67ff85e47600718013f6da48635fcf0bee77a721f5bdbbd8cad810a.jpg",
  "bridge": os.path.join(ROOT, "assets_src", "ch3", "bridge_ns.jpg")
}


def chroma_key_magenta(im: Image.Image, green_foliage: bool = False) -> Image.Image:
    """Remove solid magenta (#FF00FF) background cleanly with zero pink fringe."""
    arr = np.array(im.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Magenta score: high R and high B, significantly higher than G.
    # Crimson red (bike tank, torii, jizo bib) has low B, so min(r, b) - g cleanly separates magenta from red!
    rb_min = np.minimum(r, b)
    mag_excess = rb_min - g
    # Also ensure B is actually strong (not dark grey or red)
    is_bg = (mag_excess > 32.0) & (b > 95.0) & (r > 95.0)
    # Soft feather band for anti-aliased edges
    alpha = np.ones_like(r) * 255.0
    alpha[is_bg] = 0.0

    # Soft transition band: mag_excess between 12 and 32 with noticeable B
    feather = (~is_bg) & (mag_excess > 12.0) & (b > 75.0) & (r > 75.0)
    t = np.clip((mag_excess[feather] - 12.0) / 20.0, 0.0, 1.0)
    alpha[feather] = (1.0 - t) * 255.0

    # Despill magenta tint on semi-transparent and edge pixels
    spill = (alpha > 0) & (mag_excess > 4.0) & (b > 65.0)
    if np.any(spill):
        # Clamp B and R down toward G on magenta-contaminated edge pixels
        new_b = np.minimum(b[spill], np.maximum(g[spill] + 8.0, b[spill] * 0.45))
        new_r = np.minimum(r[spill], np.maximum(g[spill] + 18.0, r[spill] * 0.72))
        arr[spill, 2] = new_b
        arr[spill, 0] = new_r

    if green_foliage:
        # Remove any warm magenta/pinkish spill on fine bamboo/cedar needle tips
        pink_tip = (alpha > 0) & ((r - g) > 6.0) & (b > 35.0)
        if np.any(pink_tip):
            arr[pink_tip, 0] = np.minimum(r[pink_tip], g[pink_tip] * 0.85)
            arr[pink_tip, 2] = np.minimum(b[pink_tip], g[pink_tip] * 0.72)
        # Also aggressively key out faint magenta halos around fine leaves
        halo = (alpha > 0) & (mag_excess > 6.0) & (b > 58.0)
        alpha[halo] = np.minimum(alpha[halo], 40.0)

    arr[:, :, 3] = np.clip(alpha, 0, 255)
    out = Image.fromarray(arr.astype(np.uint8), "RGBA")
    return out


def trim_alpha(im: Image.Image, thresh: int = 24) -> Image.Image:
    arr = np.array(im)
    mask = arr[:, :, 3] > thresh
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return im
    return im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def fit_grounded_sprite(
    src_path: str,
    target_w: int,
    target_h: int,
    pad_x: int = 2,
    pad_top: int = 2,
    bottom_margin: int = 2,
    add_shadow: bool = True,
    shadow_width_ratio: float = 0.78,
    shadow_h: int = 10,
    brightness: float = 0.92,
    saturation: float = 0.90,
    contrast: float = 1.06,
    slim_x: float = 1.0,
    stretch: bool = False,
    rotate_deg: float = 0.0,
    crop_box=None,
    green_foliage: bool = False,
) -> Image.Image:
    im = Image.open(src_path).convert("RGBA")
    if crop_box is not None:
        w0, h0 = im.size
        im = im.crop((int(crop_box[0]*w0), int(crop_box[1]*h0), int(crop_box[2]*w0), int(crop_box[3]*h0)))
    im = chroma_key_magenta(im, green_foliage=green_foliage)
    if rotate_deg:
        im = im.rotate(rotate_deg, resample=Image.BICUBIC, expand=True)
    im = trim_alpha(im, thresh=28)

    # Color-grade slightly to blend into twilight Kitsune-Chuo palette
    rgb = im.convert("RGB")
    a = im.split()[3]
    rgb = ImageEnhance.Color(rgb).enhance(saturation)
    rgb = ImageEnhance.Brightness(rgb).enhance(brightness)
    rgb = ImageEnhance.Contrast(rgb).enhance(contrast)
    im = Image.merge("RGBA", (*rgb.split(), a))

    avail_w = max(8, target_w - pad_x * 2)
    avail_h = max(8, target_h - pad_top - bottom_margin)
    sw, sh = im.size
    scale = min(avail_w / max(1, sw * slim_x), avail_h / max(1, sh))
    nw = max(4, int(round(sw * slim_x * scale)))
    nh = max(4, int(round(sh * scale)))
    if stretch:
        # Deck structures (the N-S bridge) fill their footprint exactly.
        nw, nh = avail_w, avail_h
    resized = im.resize((nw, nh), Image.LANCZOS)

    # Crisp unsharp mask on RGB only (preserve clean alpha)
    r_rgb = resized.convert("RGB").filter(ImageFilter.UnsharpMask(radius=0.8, percent=75, threshold=2))
    r_a = resized.split()[3]
    # Clean any stray low-alpha halo
    a_arr = np.array(r_a)
    a_arr[a_arr < 22] = 0
    resized = Image.merge("RGBA", (*r_rgb.split(), Image.fromarray(a_arr)))

    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    px = (target_w - nw) // 2
    py = target_h - bottom_margin - nh

    if add_shadow:
        sh_layer = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh_layer)
        sh_w = int(nw * shadow_width_ratio)
        cx = target_w // 2
        cy = target_h - max(2, bottom_margin + 1)
        x0 = max(1, cx - sh_w // 2)
        x1 = min(target_w - 2, cx + sh_w // 2)
        y0 = max(1, cy - shadow_h // 2)
        y1 = min(target_h - 1, cy + max(2, shadow_h // 3))
        sd.ellipse([x0, y0, x1, y1], fill=(12, 16, 14, 130))
        sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=1.6))
        canvas = Image.alpha_composite(canvas, sh_layer)

    canvas.alpha_composite(resized, (px, py))
    return canvas


def build_grate_sprite(w: int = 36, h: int = 18) -> Image.Image:
    """Crisp cast-iron Japanese road drainage grate (sits flush inside road gutter)."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Recessed dark steel frame
    d.rectangle([1, 1, w - 2, h - 2], fill=(24, 28, 34, 245), outline=(66, 74, 84, 255), width=1)
    d.rectangle([2, 2, w - 3, h - 3], outline=(40, 46, 54, 255), width=1)
    # Crisp vertical iron slots
    for x in range(5, w - 4, 4):
        d.rectangle([x, 3, x + 1, h - 4], fill=(12, 14, 18, 255))
        d.line([(x + 2, 3), (x + 2, h - 4)], fill=(58, 64, 74, 255), width=1)
    # Center cross bar
    d.line([(3, h // 2), (w - 4, h // 2)], fill=(56, 62, 72, 255), width=1)
    return im


def build_twigs_sprite(w: int = 60, h: int = 24) -> Image.Image:
    """Subtle, crisp fallen cedar twigs and pine needles."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = random.Random(303)
    # Subtle ground shadow
    for _ in range(10):
        x0 = rng.randint(6, w - 18)
        y0 = rng.randint(6, h - 6)
        dx = rng.randint(8, 16)
        dy = rng.randint(-4, 4)
        d.line([(x0, y0 + 1), (x0 + dx, y0 + dy + 1)], fill=(14, 18, 14, 95), width=2)
        col = rng.choice([(78, 56, 38, 225), (66, 48, 32, 220), (88, 66, 44, 215)])
        d.line([(x0, y0), (x0 + dx, y0 + dy)], fill=col, width=1)
    for _ in range(18):
        x0 = rng.randint(4, w - 8)
        y0 = rng.randint(4, h - 5)
        col = rng.choice([(44, 62, 36, 210), (54, 72, 40, 200), (86, 72, 42, 195)])
        d.line([(x0, y0), (x0 + rng.randint(3, 6), y0 + rng.randint(-2, 2))], fill=col, width=1)
    return im


def build_all_sprites():
    os.makedirs(ASSETS_DIR, exist_ok=True)
    specs = {
        "cedar_tall.webp": dict(src="cedar_tall", w=150, h=270, shadow_width_ratio=0.58, shadow_h=14, brightness=0.90, saturation=0.88, green_foliage=True),
        "cedar_slim.webp": dict(src="cedar_tall", w=112, h=236, shadow_width_ratio=0.55, shadow_h=12, brightness=0.84, saturation=0.82, slim_x=0.84, green_foliage=True),
        "bamboo_clump.webp": dict(src="bamboo_clump", w=86, h=220, shadow_width_ratio=0.62, shadow_h=12, brightness=0.92, saturation=0.94, green_foliage=True),
        "bamboo_tall.webp": dict(src="bamboo_clump", w=70, h=240, shadow_width_ratio=0.56, shadow_h=10, brightness=0.88, saturation=0.92, slim_x=0.82, green_foliage=True),
        "torii.webp": dict(src="torii", w=108, h=200, shadow_width_ratio=0.88, shadow_h=12, brightness=0.92, saturation=0.92),
        "torii_grand.webp": dict(src="torii", w=160, h=230, shadow_width_ratio=0.90, shadow_h=14, brightness=0.94, saturation=0.95),
        "tea_stall.webp": dict(src="tea_stall", w=120, h=146, shadow_width_ratio=0.88, shadow_h=14, brightness=0.94, saturation=0.92),
        "lantern.webp": dict(src="lantern", w=48, h=84, shadow_width_ratio=0.76, shadow_h=8, brightness=0.94, saturation=0.90),
        "bike.webp": dict(src="bike", w=58, h=44, shadow_width_ratio=0.86, shadow_h=10, brightness=0.94, saturation=0.94, bottom_margin=2),
        "boulder.webp": dict(src="boulder", w=78, h=64, shadow_width_ratio=0.86, shadow_h=10, brightness=0.88, saturation=0.86),
        "jizo.webp": dict(src="jizo", w=36, h=56, shadow_width_ratio=0.82, shadow_h=7, brightness=0.90, saturation=0.88),
        "wayside.webp": dict(src="wayside", w=78, h=96, shadow_width_ratio=0.88, shadow_h=10, brightness=0.92, saturation=0.90),
        "trail_sign.webp": dict(src="trail_sign", w=42, h=74, shadow_width_ratio=0.55, shadow_h=7, brightness=0.90, saturation=0.88),
        "crate.webp": dict(src="crate", w=44, h=42, shadow_width_ratio=0.88, shadow_h=8, brightness=0.90, saturation=0.88),
        "guardrail.webp": dict(src="guardrail", w=120, h=36, shadow_width_ratio=0.92, shadow_h=6, brightness=0.88, saturation=0.85, bottom_margin=1),
        "bridge.webp": dict(src="bridge", w=200, h=164, stretch=True, add_shadow=False, brightness=0.90, saturation=0.88, bottom_margin=0, pad_top=0, pad_x=0),
    }

    for fname, cfg in specs.items():
        sp = cfg.pop("src")
        w, h = cfg.pop("w"), cfg.pop("h")
        im = fit_grounded_sprite(SRC_IMAGES[sp], w, h, **cfg)
        out_path = os.path.join(ASSETS_DIR, fname)
        im.save(out_path, "WEBP", quality=92, method=6)
        # Verify bottom contact
        arr = np.array(im)
        ys = np.where(arr[:, :, 3] > 24)[0]
        bottom_gap = (h - 1 - int(ys.max())) if len(ys) else h
        print(f"  saved {fname:20s} {w:3d}x{h:3d}  bottom_gap={bottom_gap}px")

    grate = build_grate_sprite(36, 18)
    grate.save(os.path.join(ASSETS_DIR, "grate.webp"), "WEBP", quality=95, method=6)
    twigs = build_twigs_sprite(60, 24)
    twigs.save(os.path.join(ASSETS_DIR, "twigs.webp"), "WEBP", quality=92, method=6)
    print("  saved grate.webp (36x18) & twigs.webp (60x24)")


# ---------- Geometry helpers for widened roads & prop clearance ----------

def dist_point_to_seg(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    l2 = vx * vx + vy * vy
    if l2 <= 1e-6:
        return math.hypot(px - ax, py - ay), ax, ay
    t = max(0.0, min(1.0, (wx * vx + wy * vy) / l2))
    cx, cy = ax + t * vx, ay + t * vy
    return math.hypot(px - cx, py - cy), cx, cy


def dist_to_polyline(px, py, pts):
    best_d = 1e9
    best_c = (px, py)
    for i in range(len(pts) - 1):
        d, cx, cy = dist_point_to_seg(px, py, pts[i][0], pts[i][1], pts[i+1][0], pts[i+1][1])
        if d < best_d:
            best_d = d
            best_c = (cx, cy)
    return best_d, best_c[0], best_c[1]


def update_manifest():
    base = os.path.join(ROOT, "assets_src", "ch3", "ch3_forest.v3.js")
    txt = open(base if os.path.exists(base) else CH3_JS, "r", encoding="utf-8").read()
    prefix = txt[:txt.index("{")]
    data = json.loads(txt[txt.index("{"):txt.rindex("}")+1])
    # Wagashi Row draws people ~52-56 px tall on the phone; match that human-to-road proportion in Ch3.
    data["ryoRenderHeight"] = 54

    # Widen roads to realistic two-lane motorbike-ready width (172-176 px)
    ROAD_WIDTHS = {
        "toge_approach": 176,
        "toge_switchbacks": 172,
        "service_road": 176,
        "service_spur": 160,
        "ridge_road": 176,
    }

    for s in data["sectors"]:
        sid = s["id"]
        bw, bh = s["bounds"]["w"], s["bounds"]["h"]

        # 1. Widen bike lanes & extend to clean sector edges where transitions exist
        for lane in s.get("bikeLanes", []):
            lid = lane["id"]
            if lid in ROAD_WIDTHS:
                lane["width"] = ROAD_WIDTHS[lid]
            # Keep points inside bounds for env_check (points stay within bounds, ground art extends to edges!)
            if lid == "toge_switchbacks":
                # Smooth switchback points slightly so 172px wide road has generous turning radius
                lane["points"] = [
                    [800, 1080], [800, 990], [1240, 960], [1330, 870],
                    [1240, 780], [800, 748], [800, 360], [800, 300],
                    [460, 265], [340, 200], [490, 140], [800, 118], [800, 72]
                ]
            elif lid == "toge_approach":
                lane["points"] = [[800, 1080], [776, 960], [800, 860], [800, 360], [824, 240], [800, 150], [800, 72]]
            elif lid == "service_road":
                lane["points"] = [[800, 1080], [800, 900], [836, 740], [836, 460], [800, 280], [800, 150], [800, 72]]
            elif lid == "service_spur":
                lane["points"] = [[836, 640], [1200, 620], [1200, 470]]
            elif lid == "ridge_road":
                lane["points"] = [[800, 1080], [800, 860]]

        # 2. Widen north/south transitions to 200px (700..900) & adjust cliff colliders
        for tr in s["layers"]["transitions"]:
            if tr["id"] in ("north", "south"):
                tr["x"] = 700
                tr["w"] = 200
        for col in s["layers"]["colliders"]:
            if col["id"] in ("cliff_n_w", "cliff_s_w"):
                col["w"] = 700
            elif col["id"] in ("cliff_n_e", "cliff_s_e"):
                col["x"] = 900
                col["w"] = bw - 900

        # 3. Adjust bridge & bridge guardrails in cedar_switchbacks for 172px road
        new_props = []
        grates_to_rebuild = []
        for p in s["layers"]["props"]:
            if "grate.webp" in p["sprite"]:
                grates_to_rebuild.append(p)
                continue

            if sid == "cedar_switchbacks":
                if p["id"] == "creek_bridge":
                    # North-south timber road bridge: deck spans the 172px road, open ends N/S.
                    p["x"] = 700
                    p["y"] = 468
                    p["w"] = 200
                    p["h"] = 164
                    p["depth"] = 468
                    p["solid"] = False
                elif p["id"] in ("rail_bridge_l", "rail_bridge_r"):
                    # Stream-bank guardrails planted on the grass shoulder north of the canal wall (wall top y=510).
                    p["x"] = 590 if p["id"] == "rail_bridge_l" else 910
                    p["y"] = 470
                    p["w"] = 100
                    p["h"] = 36
                    p["contactShadow"] = True
                elif p["id"] == "lantern_bridge":
                    p["x"] = 632
                    p["y"] = 434

            if sid == "trailhead_teahouse":
                if p["id"] == "trail_torii":
                    p["x"] = 576
                    p["y"] = 496
                elif p["id"] == "tea_stall":
                    p["x"] = 914
                    p["y"] = 484
                elif p["id"] == "lantern_tea":
                    p["x"] = 934
                    p["y"] = 388
                elif p["id"] == "lantern_gate":
                    p["x"] = 626
                    p["y"] = 400
                elif p["id"] == "bike_parked":
                    # Riding-scale parked motorcycle for 54 px Ryo (~58x44), same ground contact and centre as before.
                    p["x"] = 618
                    p["y"] = 792
                    p["w"] = 58
                    p["h"] = 44
                elif p["id"] == "rail_l":
                    p["x"] = 468
                    p["y"] = 472
                elif p["id"] == "rail_r":
                    p["x"] = 918
                    p["y"] = 640

            if sid == "bamboo_camp":
                if p["id"] == "camp_crate_a":
                    p["x"] = 680
                    p["y"] = 520
                elif p["id"] == "camp_crate_b":
                    p["x"] = 690
                    p["y"] = 700
                elif p["id"] == "camp_crate_c":
                    p["x"] = 656
                    p["y"] = 758

            # Automatic road clearance check for all solid props (except bridge)
            if p.get("solid") and p["kind"] != "bridge":
                # Check bottom footprint center & corners against every bikeLane
                for _ in range(12):
                    cx = p["x"] + p["w"] * 0.5
                    cy = p["y"] + p["h"] - 12
                    pushed = False
                    for lane in s.get("bikeLanes", []):
                        half_w = lane["width"] * 0.5
                        d, rx, ry = dist_to_polyline(cx, cy, lane["points"])
                        need = half_w + p["w"] * 0.42 + 12
                        if d < need:
                            dx = cx - rx
                            dy = cy - ry
                            norm = math.hypot(dx, dy)
                            if norm < 1e-3:
                                dx, dy, norm = (1.0 if cx >= rx else -1.0), 0.0, 1.0
                            shift = (need - d) + 4
                            p["x"] = int(round(max(44, min(bw - p["w"] - 44, p["x"] + dx / norm * shift))))
                            p["y"] = int(round(max(44, min(bh - p["h"] - 44, p["y"] + dy / norm * shift))))
                            pushed = True
                    if not pushed:
                        break
            new_props.append(p)

        # 4. Place flush road drainage grates STRICTLY INSIDE the road gutter!
        gw, gh = 36, 18
        if sid == "trailhead_teahouse":
            # Vertical main road around x=800, half_w=88 -> right gutter at x=800+88-gw-8 = 844
            for idx, gy in enumerate([950, 820, 640, 440, 260, 150]):
                # find road center x at gy
                _, rx, _ = dist_to_polyline(800, gy, s["bikeLanes"][0]["points"])
                gx = int(round(rx + 88 - gw - 10))
                new_props.append({
                    "id": f"grate_{idx}", "kind": "grate", "sprite": "assets/ch3/grate.webp",
                    "x": gx, "y": gy, "w": gw, "h": gh, "contactShadow": False, "solid": False, "depth": 10
                })
        elif sid == "cedar_switchbacks":
            # Place grates strictly inside vertical & horizontal straight sections of the 172px road (half_w=86)
            placements = [
                (800 + 86 - gw - 10, 1010),
                (1040, 960 + 86 - gh - 12),
                (1040, 765 - 86 + 12),
                (800 + 86 - gw - 10, 670),
                (800 + 86 - gw - 10, 430),
                (620, 282 - 86 + 12),
                (630, 130 + 86 - gh - 12),
            ]
            for idx, (gx, gy) in enumerate(placements):
                new_props.append({
                    "id": f"grate_{idx}", "kind": "grate", "sprite": "assets/ch3/grate.webp",
                    "x": int(gx), "y": int(gy), "w": gw, "h": gh, "contactShadow": False, "solid": False, "depth": 10
                })
        elif sid == "bamboo_camp":
            for idx, gy in enumerate([960, 790, 560, 390, 190]):
                _, rx, _ = dist_to_polyline(800, gy, s["bikeLanes"][0]["points"])
                gx = int(round(rx + 88 - gw - 10))
                new_props.append({
                    "id": f"grate_{idx}", "kind": "grate", "sprite": "assets/ch3/grate.webp",
                    "x": gx, "y": gy, "w": gw, "h": gh, "contactShadow": False, "solid": False, "depth": 10
                })
        elif sid == "summit_shrine":
            new_props.append({
                "id": "grate_0", "kind": "grate", "sprite": "assets/ch3/grate.webp",
                "x": 800 + 88 - gw - 10, "y": 950, "w": gw, "h": gh, "contactShadow": False, "solid": False, "depth": 10
            })

        # Update lights in trailhead_teahouse slightly to align with repositioned tea stall & torii
        if sid == "trailhead_teahouse":
            s["lights"] = [
                {"id": "tea_lantern_l", "x": 968, "y": 468, "r": 175, "strength": 0.72},
                {"id": "tea_lantern_r", "x": 1030, "y": 620, "r": 130, "strength": 0.45},
                {"id": "gate_lantern", "x": 650, "y": 465, "r": 125, "strength": 0.42},
            ]

        s["layers"]["props"] = new_props

        if sid == "cedar_switchbacks":
            for p in new_props:
                if p["id"] == "jizo_22":
                    # Was standing in the canal; move onto the south grass bank beside the road.
                    p["x"], p["y"] = 912, 622
                if p["id"] == "cedar_tall_0" and p["y"] + p["h"] < 616:
                    p["y"] = 616 - p["h"]
            cols = s["layers"]["colliders"]
            for c in cols:
                if c["id"] == "creek_w":
                    c["w"] = 700 - c["x"]
                elif c["id"] == "creek_e":
                    c["w"] = c["x"] + c["w"] - 900
                    c["x"] = 900
            # Solid left/right bridge parapets drawn as part of bridge.webp; deck between stays open.
            cols[:] = [c for c in cols if not str(c["id"]).startswith("bridge_parapet")]
            cols.append({"id": "bridge_parapet_l", "x": 700, "y": 468, "w": 22, "h": 164, "solid": True, "kind": "parapet"})
            cols.append({"id": "bridge_parapet_r", "x": 878, "y": 468, "w": 22, "h": 164, "solid": True, "kind": "parapet"})
        if sid == "summit_shrine":
            for p in new_props:
                if str(p["id"]).startswith("rail_view_"):
                    # Stand the overlook guardrails on the grass above the pond rim (rim top y=1066).
                    p["y"] = 1026
                    p["contactShadow"] = True

    with open(CH3_JS, "w", encoding="utf-8") as f:
        f.write(prefix + json.dumps(data, indent=2) + ";\n")
    print("Updated chapters/ch3_forest.js with widened roads and flush gutter grates.")
    return data


# ---------- Sharp, Crisp Kitsune-Chuo Terrain & Layer Painting ----------

def make_crisp_forest_ground(w: int, h: int, seed: int, tint=(0, 0, 0)) -> np.ndarray:
    """Crisp, fine-grained dark twilight forest turf (NO giant blurry Gaussian smears!)."""
    rng = np.random.default_rng(seed)

    # Multi-scale bilinear value noise for organic ground modulation (sharp, not blurry)
    def value_noise(grid_w, grid_h):
        g = rng.random((grid_h, grid_w), dtype=np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8), "L").resize((w, h), Image.BICUBIC)
        return np.array(im, dtype=np.float32) / 255.0

    n_macro = value_noise(14, 10)
    n_med = value_noise(56, 40)
    n_fine = value_noise(220, 160)
    # Pixel-sharp micro grain (like crisp RPG grass/moss texture)
    n_micro = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)

    # Base Kitsune-Chuo twilight park/mountain forest palette
    # Muted deep forest green with subtle mossy olive & cool cedar shade
    base_r = 34.0 + tint[0] + (n_macro - 0.5) * 14.0 + (n_med - 0.5) * 10.0 + (n_fine - 0.5) * 8.0 + n_micro * 3.2
    base_g = 52.0 + tint[1] + (n_macro - 0.5) * 18.0 + (n_med - 0.5) * 14.0 + (n_fine - 0.5) * 10.0 + n_micro * 4.2
    base_b = 39.0 + tint[2] + (n_macro - 0.5) * 10.0 + (n_med - 0.5) * 8.0 + (n_fine - 0.5) * 6.0 + n_micro * 2.8

    # Crisp subtle grass tufts & fallen leaf flecks (2-3 px sharp strokes, NOT cartoony squiggles)
    rgb = np.stack([
        np.clip(base_r, 14, 90),
        np.clip(base_g, 20, 112),
        np.clip(base_b, 16, 86),
    ], axis=-1).astype(np.uint8)

    im = Image.fromarray(rgb, "RGB")
    d = ImageDraw.Draw(im)
    prng = random.Random(seed + 77)
    for _ in range(2600):
        x = prng.randint(0, w - 3)
        y = prng.randint(0, h - 3)
        c = prng.choice([
            (26, 42, 30), (30, 48, 34), (44, 66, 46), (50, 74, 50),
            (38, 56, 40), (54, 64, 42), (24, 36, 28)
        ])
        d.line([(x, y), (x + prng.choice([-1, 0, 1]), y - prng.randint(1, 3))], fill=c, width=1)
    # Tiny crisp pebble/moss flecks
    for _ in range(700):
        x = prng.randint(0, w - 2)
        y = prng.randint(0, h - 2)
        c = prng.choice([(62, 68, 58), (48, 54, 48), (70, 62, 48)])
        d.point((x, y), fill=c)
    return np.array(im, dtype=np.uint8)


def polyline_distance_field(w: int, h: int, pts, extend_ends=False):
    """Compute exact Euclidean distance (in pixels) to a polyline, vectorized via numpy."""
    pts = [list(p) for p in pts]
    if extend_ends and len(pts) >= 2:
        # Extend start/end smoothly to sector borders if near y<=90 or y>=h-90
        if pts[0][1] >= h - 100:
            pts[0] = [pts[0][0], h + 20]
        if pts[-1][1] <= 100:
            pts[-1] = [pts[-1][0], -20]

    # Compute on 1/2 resolution then upsample? NO — exact full-res is fast in numpy with 10 segments!
    # Actually at 1600x1152 (1.84M pixels), 12 segments takes ~0.35s in float32!
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    min_d2 = np.full((h, w), 1e12, dtype=np.float32)
    best_s = np.zeros((h, w), dtype=np.float32)

    cum_len = 0.0
    for i in range(len(pts) - 1):
        ax, ay = float(pts[i][0]), float(pts[i][1])
        bx, by = float(pts[i+1][0]), float(pts[i+1][1])
        vx, vy = bx - ax, by - ay
        l2 = vx * vx + vy * vy
        seg_len = math.sqrt(l2) if l2 > 0 else 1.0
        t = np.clip(((xx - ax) * vx + (yy - ay) * vy) / max(l2, 1e-6), 0.0, 1.0)
        dx = xx - (ax + t * vx)
        dy = yy - (ay + t * vy)
        d2 = dx * dx + dy * dy
        better = d2 < min_d2
        min_d2 = np.where(better, d2, min_d2)
        best_s = np.where(better, cum_len + t * seg_len, best_s)
        cum_len += seg_len

    return np.sqrt(min_d2), best_s


def paint_sharp_asphalt_road(rgb: np.ndarray, lanes, seed: int, extend_ends=True):
    """Render sharp, crisp two-lane Kitsune-Chuo asphalt roads with concrete curbs & dashes."""
    h, w, _ = rgb.shape
    rng = np.random.default_rng(seed + 501)
    grain = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)

    # Combine distance fields across lanes
    min_dist = np.full((h, w), 1e9, dtype=np.float32)
    lane_half = np.full((h, w), 88.0, dtype=np.float32)
    lane_s = np.zeros((h, w), dtype=np.float32)

    for lane in lanes:
        hw = lane["width"] * 0.5
        ext = extend_ends and (lane["id"] != "service_spur")
        d, s = polyline_distance_field(w, h, lane["points"], extend_ends=ext)
        # Normalized distance from road edge (d - hw) so junctions merge seamlessly!
        edge_d = d - hw
        cur_edge_d = min_dist - lane_half
        better = edge_d < cur_edge_d
        min_dist = np.where(better, d, min_dist)
        lane_half = np.where(better, hw, lane_half)
        lane_s = np.where(better, s, lane_s)

    ed = min_dist - lane_half  # < 0 inside road, 0..7 curb, >7 grass

    # 1. Crisp outer dirt/gravel verge (2px tight dark shadow against grass — ZERO blurry halo!)
    verge = (ed >= 5.0) & (ed < 8.5)
    rgb[verge] = (rgb[verge].astype(np.float32) * 0.68).astype(np.uint8)

    # 2. Crisp concrete stone curb (0..5.5 px outside asphalt)
    curb_outer = (ed >= 3.5) & (ed < 5.5)
    curb_top = (ed >= 0.5) & (ed < 3.5)
    gutter_line = (ed >= -1.8) & (ed < 0.5)

    # Subtle stone curb joint lines every 28 px along road
    joint = (np.mod(lane_s, 28.0) < 1.6) & (curb_top | curb_outer)

    rgb[curb_outer] = np.clip(np.stack([58 + grain*3, 63 + grain*3, 72 + grain*3], -1), 0, 255).astype(np.uint8)[curb_outer]
    rgb[curb_top] = np.clip(np.stack([104 + grain*4, 110 + grain*4, 120 + grain*4], -1), 0, 255).astype(np.uint8)[curb_top]
    rgb[joint] = np.array([44, 48, 56], dtype=np.uint8)
    rgb[gutter_line] = np.array([26, 29, 36], dtype=np.uint8)

    # 3. Deep charcoal-slate Kitsune-Chuo asphalt (ed < -1.8)
    asphalt = ed < -1.8
    # Subtle tire-track wear & fine asphalt aggregate
    wear = np.exp(-((np.abs(min_dist - lane_half * 0.45)) / 18.0) ** 2) * 5.0
    ar = np.clip(42.0 - wear + grain * 3.8, 22, 68)
    ag = np.clip(45.0 - wear + grain * 3.8, 24, 72)
    ab = np.clip(55.0 - wear + grain * 4.2, 30, 84)
    asph_rgb = np.stack([ar, ag, ab], axis=-1).astype(np.uint8)
    rgb[asphalt] = asph_rgb[asphalt]

    # 4. Crisp solid white shoulder lines (8..11 px inside curb)
    shoulder = (ed >= -11.0) & (ed <= -8.0) & (min_dist > 14.0)
    rgb[shoulder] = np.clip(np.stack([196 + grain*5, 200 + grain*5, 206 + grain*5], -1), 0, 255).astype(np.uint8)[shoulder]

    # 5. Crisp two-lane dashed amber-white centerline (|min_dist| <= 2.2, dashed every 44px)
    center_dash = (min_dist <= 2.2) & (np.mod(lane_s, 48.0) < 24.0) & asphalt
    rgb[center_dash] = np.clip(np.stack([218 + grain*5, 198 + grain*5, 132 + grain*5], -1), 0, 255).astype(np.uint8)[center_dash]


def paint_shrine_paths(rgb: np.ndarray, paths, seed: int):
    """Crisp packed-earth & stepping-stone foot shrine paths (NO blurry beige ovals!)."""
    h, w, _ = rgb.shape
    rng = np.random.default_rng(seed + 801)
    grain = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)

    for path in paths:
        if path["id"] == "summit_stairs":
            continue  # summit stairs drawn crisp separately
        hw = path["width"] * 0.5
        d, s = polyline_distance_field(w, h, path["points"], extend_ends=False)
        ed = d - hw

        # Crisp dark earth border edge (2px)
        border = (ed >= 0.0) & (ed < 2.8)
        rgb[border] = (rgb[border].astype(np.float32) * 0.72).astype(np.uint8)

        # Packed mountain earth & gravel
        inside = ed < 0.0
        pr = np.clip(92.0 + grain * 6.0, 56, 128)
        pg = np.clip(86.0 + grain * 5.5, 52, 120)
        pb = np.clip(74.0 + grain * 5.0, 44, 108)
        rgb[inside] = np.stack([pr, pg, pb], axis=-1).astype(np.uint8)[inside]

        # Crisp flagstone pavers down the middle
        stone_band = (d < hw * 0.68) & (np.mod(s, 26.0) > 3.5) & (np.mod(s, 26.0) < 22.5)
        sr = np.clip(112.0 + grain * 5.0, 76, 148)
        sg = np.clip(110.0 + grain * 5.0, 74, 144)
        sb = np.clip(104.0 + grain * 5.0, 68, 138)
        rgb[stone_band] = np.stack([sr, sg, sb], axis=-1).astype(np.uint8)[stone_band]


def paint_bike_parks(rgb: np.ndarray, spots, seed: int):
    """Crisp gravel/stone pull-off pads for torii bike parking."""
    im = Image.fromarray(rgb, "RGB")
    d = ImageDraw.Draw(im)
    rng = random.Random(seed + 909)
    for sp in spots:
        x0, y0 = sp["x"] - 8, sp["y"] - 6
        x1, y1 = sp["x"] + sp["w"] + 8, sp["y"] + sp["h"] + 6
        d.rounded_rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], radius=8, fill=(24, 30, 26))
        d.rounded_rectangle([x0, y0, x1, y1], radius=6, fill=(66, 68, 66), outline=(88, 92, 90), width=1)
        for ty in range(y0 + 18, y1 - 4, 18):
            d.line([(x0 + 4, ty), (x1 - 4, ty)], fill=(54, 56, 56), width=1)
        for tx in range(x0 + 24, x1 - 4, 24):
            d.line([(tx, y0 + 4), (tx, y1 - 4)], fill=(54, 56, 56), width=1)
        for _ in range(320):
            px = rng.randint(x0 + 3, x1 - 3)
            py = rng.randint(y0 + 3, y1 - 3)
            c = rng.choice([(54, 56, 54), (82, 84, 80), (48, 52, 54), (90, 88, 82)])
            d.point((px, py), fill=c)
    rgb[:] = np.array(im, dtype=np.uint8)



def _stream_edges(w: int):
    """Organic, slightly curving north/south shorelines of the Cedar Switchbacks stream."""
    xs = np.arange(w, dtype=np.float32)
    north = 512.0 + 7.0 * np.sin(xs / 143.0 + 0.6) + 3.5 * np.sin(xs / 47.0) + 1.8 * np.sin(xs / 19.0 + 1.3)
    south = 612.0 + 8.0 * np.sin(xs / 167.0 + 2.4) + 3.0 * np.sin(xs / 53.0 + 0.9) + 1.6 * np.sin(xs / 23.0)
    return north, south


def paint_mountain_stream(im: Image.Image, w: int, rng: random.Random):
    """Flowing mountain creek with mossy river-stone and mossy-earth banks, shoreline pebbles and ripples."""
    h = im.height
    north, south = _stream_edges(w)
    ys = np.arange(h, dtype=np.float32)[:, None]
    n = north[None, :]
    so = south[None, :]
    base = np.array(im, dtype=np.float32)
    grng = np.random.default_rng(4242)
    grain = grng.normal(0.0, 1.0, (h, w)).astype(np.float32)

    water = (ys >= n) & (ys <= so)
    bank_n = (ys >= n - 16) & (ys < n)
    bank_s = (ys > so) & (ys <= so + 16)

    mid = (n + so) * 0.5
    half = np.maximum(1.0, (so - n) * 0.5)
    t = np.clip(1.0 - np.abs(ys - mid) / half, 0.0, 1.0)
    wr = 20 + 10 * t + grain * 2.2
    wg = 40 + 16 * t + grain * 2.2
    wb = 54 + 18 * t + grain * 2.6
    for ch, arr in enumerate((wr, wg, wb)):
        base[:, :, ch] = np.where(water, arr, base[:, :, ch])

    for mask in (bank_n, bank_s):
        er = 60 + grain * 4.0 + 4.0 * np.sin(np.arange(w)[None, :] / 11.0)
        eg = 64 + grain * 4.0
        eb = 44 + grain * 3.0
        for ch, arr in enumerate((er, eg, eb)):
            base[:, :, ch] = np.where(mask, arr, base[:, :, ch])
    wet_n = (ys >= n) & (ys < n + 3)
    wet_s = (ys <= so) & (ys > so - 3)
    for ch in range(3):
        base[:, :, ch] = np.where(wet_n | wet_s, base[:, :, ch] * 0.72, base[:, :, ch])
    im.paste(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB"))
    d = ImageDraw.Draw(im)

    stone_cols = [(96, 100, 96), (112, 112, 104), (84, 90, 86), (124, 122, 112), (74, 82, 78)]
    moss_cols = [(70, 96, 48), (82, 108, 54), (60, 86, 44)]

    def stone(cx, cy, rx, ry, mossy=True):
        col = rng.choice(stone_cols)
        d.ellipse([cx - rx + 1, cy - ry + 2, cx + rx + 1, cy + ry + 2], fill=(28, 34, 28))
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col, outline=(46, 50, 46))
        d.arc([cx - rx + 1, cy - ry + 1, cx + rx - 1, cy + ry - 1], 190, 330, fill=tuple(min(255, c + 30) for c in col))
        if mossy and rng.random() < 0.6:
            d.pieslice([cx - rx, cy - ry, cx + rx, cy + ry], 200, 340, fill=rng.choice(moss_cols))

    for edge, sign in ((north, -1), (south, 1)):
        x = rng.randint(0, 20)
        while x < w:
            rx = rng.randint(5, 12)
            ry = rng.randint(4, 8)
            cy = edge[min(w - 1, x)] + sign * rng.uniform(1.0, 9.0)
            stone(x, cy, rx, ry)
            for _ in range(rng.randint(1, 3)):
                px = x + rng.randint(-14, 14)
                py = edge[min(w - 1, max(0, px))] - sign * rng.uniform(1.0, 5.0)
                pr = rng.randint(1, 3)
                d.ellipse([px - pr, py - pr * 0.7, px + pr, py + pr * 0.7], fill=rng.choice([(118, 120, 112), (140, 140, 130), (92, 98, 94)]))
            x += rx * 2 + rng.randint(2, 16)
        for _ in range(w // 14):
            mx = rng.randint(0, w - 1)
            my = edge[mx] + sign * rng.uniform(9.0, 15.0)
            mr = rng.randint(3, 7)
            d.ellipse([mx - mr, my - mr * 0.6, mx + mr, my + mr * 0.6], fill=rng.choice(moss_cols))

    for _ in range(230):
        wx = rng.randint(0, w - 40)
        top = north[wx] + 8
        bot = south[wx] - 8
        if bot - top < 6:
            continue
        wy = rng.uniform(top, bot)
        wl = rng.randint(10, 36)
        col = rng.choice([(52, 84, 104), (70, 104, 124), (40, 66, 84), (92, 126, 142)])
        bend = rng.choice([-1, 0, 1])
        d.line([(wx, wy), (wx + wl * 0.5, wy + bend), (wx + wl, wy)], fill=col, width=1)
    for _ in range(26):
        rx_ = rng.randint(30, w - 30)
        if 670 < rx_ < 930:
            continue
        ry_ = rng.uniform(north[rx_] + 22, south[rx_] - 22)
        stone(rx_, ry_, rng.randint(6, 11), rng.randint(4, 7), mossy=False)
        d.arc([rx_ - 16, ry_ - 6, rx_ + 16, ry_ + 10], 20, 160, fill=(120, 150, 164))



def paint_sector_specials(sid: str, rgb: np.ndarray, seed: int):
    """Sector-specific crisp architectural terrain details (canal, summit stairs, shrine plaza, camp clearing)."""
    im = Image.fromarray(rgb, "RGB")
    d = ImageDraw.Draw(im)
    rng = random.Random(seed + 333)
    h, w, _ = rgb.shape

    if sid == "cedar_switchbacks":
        # Natural rocky mountain stream (no straight concrete canal walls).
        paint_mountain_stream(im, w, rng)

    elif sid == "bamboo_camp":
        # Crisp packed-earth & mossy-stone camp clearing west of the service road
        cx0, cy0, cx1, cy1 = 480, 504, 704, 784
        d.rounded_rectangle([cx0 - 3, cy0 - 3, cx1 + 3, cy1 + 3], radius=18, fill=(28, 38, 28))
        d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=15, fill=(68, 64, 52), outline=(48, 52, 42), width=2)
        for _ in range(950):
            px = rng.randint(cx0 + 6, cx1 - 6)
            py = rng.randint(cy0 + 6, cy1 - 6)
            c = rng.choice([(56, 54, 44), (82, 76, 62), (48, 58, 42), (90, 82, 66)])
            d.point((px, py), fill=c)

    elif sid == "summit_shrine":
        # 1. Crisp carved stone shrine plaza at top (x=620..980, y=180..440) — NO blurry white oval!
        px0, py0, px1, py1 = 620, 200, 980, 444
        d.rectangle([px0 - 4, py0 - 4, px1 + 4, py1 + 4], fill=(28, 34, 30))
        d.rectangle([px0, py0, px1, py1], fill=(96, 98, 96), outline=(126, 128, 124), width=2)
        for ty in range(py0, py1, 24):
            d.line([(px0, ty), (px1, ty)], fill=(68, 70, 68), width=1)
            off = 12 if ((ty // 24) % 2) else 0
            for tx in range(px0 + off, px1, 32):
                d.line([(tx, ty), (tx, min(py1, ty + 24))], fill=(72, 74, 72), width=1)
        # Subtle stone texture flecks
        for _ in range(900):
            sx = rng.randint(px0 + 2, px1 - 2)
            sy = rng.randint(py0 + 2, py1 - 2)
            c = rng.choice([(82, 84, 82), (112, 114, 110), (74, 78, 74)])
            d.point((sx, sy), fill=c)

        # 2. Crisp carved granite shrine stairs (x=736..864, y=444..848)
        sx0, sx1 = 736, 864
        sy0, sy1 = 444, 848
        # Low carved stone side cheeks flanking the stairs, with a lit top edge and a crisp outer shadow
        for (cx0, cx1) in ((sx0 - 14, sx0), (sx1, sx1 + 14)):
            d.rectangle([cx0 - 2, sy0, cx1 + 2, sy1 + 2], fill=(30, 34, 32))
            d.rectangle([cx0, sy0, cx1, sy1], fill=(92, 94, 92))
            d.rectangle([cx0 + 2, sy0, cx0 + 5, sy1], fill=(128, 128, 122))
            d.line([(cx1 - 1, sy0), (cx1 - 1, sy1)], fill=(58, 60, 60), width=1)
            for jy in range(sy0 + 36, sy1, 36):
                d.line([(cx0, jy), (cx1, jy)], fill=(62, 64, 64), width=1)
        # Newel blocks at the foot of each cheek
        for (cx0, cx1) in ((sx0 - 16, sx0 + 1), (sx1 - 1, sx1 + 16)):
            d.rectangle([cx0, sy1 - 14, cx1, sy1 + 4], fill=(104, 104, 100), outline=(48, 50, 50), width=1)
            d.line([(cx0 + 1, sy1 - 13), (cx1 - 1, sy1 - 13)], fill=(138, 138, 132), width=1)
        step_h = 18
        for sy in range(sy0, sy1, step_h):
            # Tread top highlight + stone body + crisp riser shadow
            d.rectangle([sx0, sy, sx1, sy + step_h - 1], fill=(116, 114, 108))
            d.line([(sx0, sy), (sx1, sy)], fill=(142, 140, 134), width=1)
            d.rectangle([sx0, sy + step_h - 4, sx1, sy + step_h - 1], fill=(58, 58, 56))
            # Vertical stone joints
            for jx in (sx0 + 42, sx0 + 86):
                d.line([(jx, sy), (jx, sy + step_h - 1)], fill=(76, 76, 74), width=1)

        # 3. Crisp stone-rimmed mountain overlook water below the guardrails (y=1064..1136)
        d.rounded_rectangle([64, 1066, 620, 1138], radius=12, fill=(74, 78, 76), outline=(38, 42, 40), width=2)
        d.rounded_rectangle([72, 1072, 612, 1132], radius=8, fill=(20, 38, 54), outline=(42, 62, 78), width=1)
        for _ in range(110):
            wx = rng.randint(82, 570)
            wy = rng.randint(1078, 1126)
            wl = rng.randint(10, 34)
            d.line([(wx, wy), (wx + wl, wy)], fill=rng.choice([(48, 78, 102), (64, 98, 124)]), width=1)

    if sid == "summit_shrine":
        # Flush granite threshold slab where the asphalt ridge road meets the bottom step.
        d.rectangle([722, 846, 878, 866], fill=(40, 42, 44))
        d.rectangle([724, 847, 876, 864], fill=(112, 110, 104), outline=(70, 70, 68), width=1)
        d.line([(725, 848), (875, 848)], fill=(146, 144, 138), width=1)
        d.line([(725, 863), (875, 863)], fill=(64, 64, 62), width=1)
        for jx in range(748, 876, 32):
            d.line([(jx, 849), (jx, 862)], fill=(80, 80, 78), width=1)
        for _ in range(120):
            px_ = rng.randint(726, 874)
            py_ = rng.randint(849, 862)
            d.point((px_, py_), fill=rng.choice([(100, 98, 94), (124, 122, 116), (92, 92, 88)]))
    if sid == "cedar_switchbacks":
        # Flush stone/asphalt transition aprons at the open north & south bridge ends (bridge y 484..636).
        for (ay0, ay1) in ((460, 470), (630, 640)):
            d.rectangle([712, ay0, 888, ay1], fill=(98, 100, 102))
            d.line([(712, ay0), (888, ay0)], fill=(126, 128, 130), width=1)
            d.line([(712, ay1), (888, ay1)], fill=(56, 58, 62), width=1)
            for jx in range(736, 888, 30):
                d.line([(jx, ay0 + 1), (jx, ay1 - 1)], fill=(76, 78, 82), width=1)
    rgb[:] = np.array(im, dtype=np.uint8)


def bake_warm_light_pools(rgb: np.ndarray, lights):
    """Bake subtle warm Kitsune-Chuo amber lantern light pools onto the ground."""
    if not lights:
        return
    h, w, _ = rgb.shape
    out = rgb.astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for lgt in lights:
        lx, ly, r = float(lgt["x"]), float(lgt["y"]), float(lgt["r"])
        strength = float(lgt.get("strength", 0.45)) * 0.55
        d2 = (xx - lx) ** 2 + (yy - ly) ** 2
        falloff = np.exp(-d2 / (2.0 * (r * 0.46) ** 2)) * strength
        out[:, :, 0] += falloff * 140.0
        out[:, :, 1] += falloff * 96.0
        out[:, :, 2] += falloff * 38.0
    rgb[:] = np.clip(out, 0, 255).astype(np.uint8)


def build_crisp_elevation(sid: str, w: int, h: int) -> Image.Image:
    """Crisp stone terrace retaining walls (no blurry edges)."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    walls = []
    if sid == "trailhead_teahouse":
        walls = [(80, 860, 480, 916), (1080, 430, 1340, 486)]
    elif sid == "cedar_switchbacks":
        walls = [(40, 60, 260, 112), (1380, 996, 1560, 1052)]
    elif sid == "bamboo_camp":
        walls = [(60, 160, 340, 212), (1260, 380, 1520, 436)]
    elif sid == "summit_shrine":
        walls = [(580, 444, 724, 486), (876, 444, 1020, 486)]

    for (x0, y0, x1, y1) in walls:
        # Crisp ground shadow below wall
        d.rectangle([x0, y1, x1, y1 + 5], fill=(12, 16, 14, 110))
        # Stone courses
        d.rectangle([x0, y0, x1, y1], fill=(88, 90, 88, 255), outline=(42, 46, 46, 255), width=2)
        d.rectangle([x0 + 1, y0 + 1, x1 - 1, y0 + 5], fill=(122, 126, 122, 255))
        row_h = 14
        for idx, ry in enumerate(range(y0 + 6, y1, row_h)):
            d.line([(x0, ry), (x1, ry)], fill=(48, 52, 52, 255), width=1)
            off = 14 if (idx % 2) else 0
            for rx in range(x0 + off, x1, 28):
                d.line([(rx, ry), (rx, min(y1, ry + row_h))], fill=(52, 56, 56, 255), width=1)
    return im


def build_crisp_canopy(sid: str, w: int, h: int, seed: int) -> Image.Image:
    """Subtle, non-cartoony dappled forest edge shade (replaces floating green circles!)."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = random.Random(seed + 1234)
    # Soft organic shade patches strictly near outer forest edges (never over the road!)
    for _ in range(42):
        side = rng.choice(["left", "right"])
        cx = rng.randint(20, 260) if side == "left" else rng.randint(w - 260, w - 20)
        cy = rng.randint(30, h - 30)
        rx = rng.randint(28, 64)
        ry = rng.randint(22, 48)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(14, 24, 18, 42))
    im = im.filter(ImageFilter.GaussianBlur(radius=6))
    return im


def build_atmosphere(sid: str, w: int, h: int, seed: int) -> Image.Image:
    """Textured cool twilight mountain mist + subtle upper-ridge moonlight & south foreground depth."""
    rng = np.random.default_rng(seed + 777)
    g = rng.random((28, 40), dtype=np.float32)
    wisp = np.array(Image.fromarray((g * 255).astype(np.uint8), "L").resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.0
    g2 = rng.random((72, 100), dtype=np.float32)
    wisp2 = np.array(Image.fromarray((g2 * 255).astype(np.uint8), "L").resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.0
    mist_tex = wisp * 0.65 + wisp2 * 0.35

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ny = yy / h  # 0 at north ridge, 1 at south foreground
    nx = (xx / w - 0.5) * 2.0
    rad = np.sqrt(nx * nx + ((ny - 0.5) * 2.0) ** 2)
    vig = np.clip((rad - 0.68) / 0.85, 0.0, 1.0) ** 1.6

    # Upper mountain ridge gets subtle cool silver-blue mist (brighter), lower edge gets deep indigo shade -> real atmospheric depth!
    north_mist = np.clip(1.0 - ny * 2.2, 0.0, 1.0) * (0.45 + 0.55 * mist_tex)
    south_shade = np.clip((ny - 0.62) / 0.38, 0.0, 1.0) * (0.55 + 0.45 * mist_tex)

    # RGB varies naturally from cool moonlight mist (115, 138, 168) in north to deep slate-indigo (14, 20, 32) in south
    r = np.clip(18.0 + north_mist * 108.0 + mist_tex * 18.0, 10, 160)
    gc = np.clip(26.0 + north_mist * 124.0 + mist_tex * 22.0, 14, 180)
    b = np.clip(40.0 + north_mist * 144.0 + mist_tex * 26.0, 22, 210)
    a = np.clip(vig * 48.0 + north_mist * 52.0 + south_shade * 58.0, 0, 96)

    arr = np.stack([r, gc, b, a], axis=-1).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def build_all_sector_layers(data):
    PREFIX_MAP = {
        "trailhead_teahouse": ("trailhead", 101, (0, 2, 0)),
        "cedar_switchbacks": ("cedar", 202, (-2, 0, 2)),
        "bamboo_camp": ("bamboo", 303, (-3, 4, 0)),
        "summit_shrine": ("summit", 404, (-1, 0, 4)),
    }
    for s in data["sectors"]:
        sid = s["id"]
        pref, seed, tint = PREFIX_MAP[sid]
        w, h = s["bounds"]["w"], s["bounds"]["h"]
        print(f"Painting sector {sid} ({w}x{h})...")

        rgb = make_crisp_forest_ground(w, h, seed, tint=tint)
        paint_shrine_paths(rgb, s.get("paths", []), seed)
        paint_bike_parks(rgb, s.get("bikeParkSpots", []), seed)
        paint_sector_specials(sid, rgb, seed)
        paint_sharp_asphalt_road(rgb, s.get("bikeLanes", []), seed, extend_ends=(sid != "summit_shrine"))
        if sid == "summit_shrine":
            # Extend ridge_road cleanly to south edge y=1152
            south_lane = [{"id": "ridge_road_ext", "width": 176, "points": [[800, 1170], [800, 860]]}]
            paint_sharp_asphalt_road(rgb, south_lane, seed + 7, extend_ends=False)
            # Re-stamp stairs over road north end for crisp join
            paint_sector_specials(sid, rgb, seed)

        bake_warm_light_pools(rgb, s.get("lights", []))

        Image.fromarray(rgb, "RGB").save(os.path.join(ASSETS_DIR, f"{pref}_ground.webp"), "WEBP", quality=90, method=5)
        build_crisp_elevation(sid, w, h).save(os.path.join(ASSETS_DIR, f"{pref}_elevation.webp"), "WEBP", quality=90, method=5)
        build_crisp_canopy(sid, w, h, seed).save(os.path.join(ASSETS_DIR, f"{pref}_canopy.webp"), "WEBP", quality=88, method=5)
        build_atmosphere(sid, w, h, seed).save(os.path.join(ASSETS_DIR, f"{pref}_mist.webp"), "WEBP", quality=88, method=5)
        print(f"  saved {pref}_ground/elevation/canopy/mist.webp")


if __name__ == "__main__":
    print("=== 1. Building crisp grounded sprites ===")
    build_all_sprites()
    print("=== 2. Updating ch3_forest.js (widened roads + flush grates) ===")
    data = update_manifest()
    print("=== 3. Painting sharp Kitsune-Chuo sector layers ===")
    build_all_sector_layers(data)
    print("DONE!")
