#!/usr/bin/env python3
"""Permanent pixel-level door repaint seam check for The Blade and the Flame.

Named detectors (run on every historical door footprint AND full wall edges of every interior room):
  (a) discoloring          - tinted/brightness-shifted repaint patch on outer wall, or repeating
                             tiled/zipper/ladder seam strip or abrupt tone step beside wall border
  (b) leftover_door_parts  - leftover door hinge, frame, bracket, or handle pixels outside current door rect
  (c) extra_wall_piece     - jutting trim stub, doubled wall edge, or stray protrusion into outer wall
  (d) broken_wall_border   - wall trim / white border / dark outline band breaking across wall span
  (e) floor_strip_in_wall  - floor-colored vertical/horizontal strip protruding inside the wall border
  (+) wkitbg_mirror_sync   - sync between world/<room>.webp and assets/img/<hash>.webp, allowing only the painted first-aid box
  (+) repaint_details      - continuous thin furniture, symmetrical complete parts, smooth radial glows,
                             clean floor below furniture and clear inner walls (manifest "repaint_details")

Exit 0 = PASS, Exit 1 = FAIL.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MANIFEST_PATH = os.path.join(os.path.dirname(__file__), "door_footprint_manifest.json")

DETECTOR_COLORS = {
    "discoloring": (255, 190, 40),
    "leftover_door_parts": (255, 60, 60),
    "extra_wall_piece": (255, 110, 220),
    "broken_wall_border": (60, 210, 255),
    "floor_strip_in_wall": (120, 255, 100),
}


def find_wall_border_x(arr, side):
    """Locate the W or E vertical wall-border band (outer-black, light-trim, inner-black)."""
    H, W, _ = arr.shape
    y0, y1 = int(H * 0.15), int(H * 0.85)
    med = np.median(arr[y0:y1, :, :], axis=0)
    lum = med.mean(axis=1)
    xs = np.arange(0, int(W * 0.22)) if side == "W" else np.arange(int(W * 0.78), W)
    sub_lum = lum[xs]
    bright = np.where(sub_lum > 165)[0]
    if len(bright) < 2:
        return None
    runs = []
    s = prev = bright[0]
    for b in bright[1:]:
        if b == prev + 1:
            prev = b
        else:
            runs.append((s, prev))
            s = prev = b
    runs.append((s, prev))
    for r0, r1 in runs:
        rw = r1 - r0 + 1
        if 2 <= rw <= 22:
            gx0, gx1 = int(xs[r0]), int(xs[r1])
            left_dark = lum[max(0, gx0 - 4):gx0].min() < 105 if gx0 > 0 else False
            right_dark = lum[gx1 + 1:min(W, gx1 + 5)].min() < 105 if gx1 + 1 < W else False
            if left_dark or right_dark:
                bx0 = max(0, gx0 - 3)
                bx1 = min(W - 1, gx1 + 3)
                if side == "W":
                    ox0, ox1 = max(0, bx0 - 30), max(1, bx0 - 8)
                else:
                    ox0, ox1 = min(W - 1, bx1 + 8), min(W, bx1 + 30)
                if ox1 <= ox0:
                    continue
                outer_rgb = np.median(arr[y0:y1, ox0:ox1, :], axis=(0, 1))
                outer_std = arr[y0:y1, ox0:ox1, :].std(axis=(0, 1)).mean()
                if outer_std < 30:
                    return {
                        "bx0": bx0, "bx1": bx1,
                        "trim_x0": gx0, "trim_x1": gx1,
                        "ox0": ox0, "ox1": ox1,
                        "outer_rgb": outer_rgb,
                        "med_border": med[bx0:bx1 + 1, :],
                    }
    return None


def _overlaps_feature(features, side, y0, y1):
    for f in features:
        if f.get("side") != side:
            continue
        fy0, fy1 = f["y"]
        if min(y1, fy1) - max(y0, fy0) > 0:
            return True
    return False


def _mask_features(mask_1d, wy0, features, side):
    out = mask_1d.copy()
    for f in features:
        if f.get("side") != side:
            continue
        fy0, fy1 = f["y"]
        a = max(0, fy0 - wy0)
        b = min(len(out), fy1 - wy0)
        if b > a:
            out[a:b] = False
    return out


def _contiguous_runs(mask_1d, wy0, min_len):
    runs = []
    in_r = False
    s = 0
    for i, fl in enumerate(mask_1d):
        if fl and not in_r:
            in_r = True
            s = i
        elif not fl and in_r:
            in_r = False
            if i - s >= min_len:
                runs.append((wy0 + s, wy0 + i))
    if in_r and (len(mask_1d) - s) >= min_len:
        runs.append((wy0 + s, wy0 + len(mask_1d)))
    return runs


def scan_room(rid, entry, root):
    """Run all 5 named detectors across the full W/E wall edges of one room."""
    rel = entry["webp"]
    wp = os.path.join(root, rel)
    if not os.path.exists(wp):
        return [{"room": rid, "detector": "manifest_error", "side": "-", "box": [0, 0, 0, 0], "detail": f"missing {rel}"}]
    arr = np.array(Image.open(wp).convert("RGB"), dtype=np.float32)
    H, W, _ = arr.shape
    features = entry.get("wall_features", [])
    hits = []

    for side in ("W", "E"):
        wb = find_wall_border_x(arr, side)
        if not wb:
            continue
        bx0, bx1 = wb["bx0"], wb["bx1"]
        tx0, tx1 = wb["trim_x0"], wb["trim_x1"]
        outer_rgb = wb["outer_rgb"]
        med_border = wb["med_border"]

        border_diff_all = np.abs(arr[:, bx0:bx1 + 1, :] - med_border[None, :, :]).mean(axis=(1, 2))
        good_ys = np.where(border_diff_all < 20.0)[0]
        if len(good_ys) < H * 0.35:
            continue
        wy0, wy1 = int(good_ys.min()) + 6, int(good_ys.max()) - 6
        if wy1 - wy0 < 100:
            continue

        # Reference interior floor RGB (18..42px inside border)
        if side == "W":
            fx0, fx1 = min(W - 1, bx1 + 18), min(W, bx1 + 42)
        else:
            fx0, fx1 = max(0, bx0 - 42), max(1, bx0 - 18)
        floor_rgb = np.median(arr[int(H * 0.35):int(H * 0.80), fx0:fx1, :], axis=(0, 1))

        # --- DETECTOR (d): broken_wall_border ---
        trim_med = np.median(arr[good_ys, tx0:tx1 + 1, :], axis=0)
        trim_err = np.abs(arr[wy0:wy1, tx0:tx1 + 1, :] - trim_med[None, :, :]).mean(axis=(1, 2))
        # Also check inner black outline integrity when inner outline exists in median
        inner_x = min(W - 1, tx1 + 2) if side == "W" else max(0, tx0 - 2)
        inner_med = np.median(arr[good_ys, inner_x, :], axis=0)
        bad_trim = _mask_features(trim_err > 26.0, wy0, features, side)
        for yA, yB in _contiguous_runs(bad_trim, wy0, 8):
            mx = float(trim_err[yA - wy0:yB - wy0].max())
            hits.append({
                "room": rid, "webp": rel, "detector": "broken_wall_border", "side": side,
                "box": [tx0 - 2, yA, tx1 + 2, yB],
                "detail": f"trim broken y={yA}..{yB} (max_err={mx:.1f})"
            })

        # --- DETECTOR (e): floor_strip_in_wall ---
        trim_cols = arr[wy0:wy1, tx0:tx1 + 1, :]
        dist_floor = np.abs(trim_cols - floor_rgb[None, None, :]).mean(axis=2).min(axis=1)
        dist_trim = np.abs(trim_cols - trim_med[None, :, :]).mean(axis=2).max(axis=1)
        is_floor = _mask_features((dist_floor < 25.0) & (dist_trim > 34.0), wy0, features, side)
        for yA, yB in _contiguous_runs(is_floor, wy0, 10):
            hits.append({
                "room": rid, "webp": rel, "detector": "floor_strip_in_wall", "side": side,
                "box": [tx0 - 2, yA, tx1 + 2, yB],
                "detail": f"floor-colored strip inside wall trim y={yA}..{yB} ({yB - yA}px)"
            })

        # --- DETECTOR (b) leftover_door_parts & (c) extra_wall_piece ---
        if side == "W":
            px0, px1 = max(0, bx0 - 16), max(1, bx0 - 1)
        else:
            px0, px1 = min(W - 1, bx1 + 2), min(W, bx1 + 17)
        out_strip = arr[wy0:wy1, px0:px1, :]
        out_err = np.abs(out_strip - outer_rgb[None, None, :]).mean(axis=2)
        dark_prot = (out_strip.mean(axis=2) < 95.0) & (out_err > 35.0)
        any_prot = out_err > 22.0
        # Mask features row-wise
        row_dark = _mask_features(dark_prot.any(axis=1), wy0, features, side)
        row_any = _mask_features(any_prot.any(axis=1), wy0, features, side)
        for yA, yB in _contiguous_runs(row_dark, wy0, 5):
            sub = dark_prot[yA - wy0:yB - wy0]
            if int(sub.sum()) >= 14:
                ys_d, xs_d = np.where(sub)
                hits.append({
                    "room": rid, "webp": rel, "detector": "leftover_door_parts", "side": side,
                    "box": [int(px0 + xs_d.min()), int(yA + ys_d.min()), int(px0 + xs_d.max() + 2), int(yA + ys_d.max() + 2)],
                    "detail": f"dark door/hinge fragment protruding into outer wall y={yA}..{yB} ({int(sub.sum())}px)"
                })
        # Extra wall piece: jutting stub or wood/trim protrusion into outer wall (including outside broken border)
        for yA, yB in _contiguous_runs(row_any, wy0, 8):
            sub = any_prot[yA - wy0:yB - wy0]
            if int(sub.sum()) >= 25:
                ys_p, xs_p = np.where(sub)
                hits.append({
                    "room": rid, "webp": rel, "detector": "extra_wall_piece", "side": side,
                    "box": [int(px0 + xs_p.min()), int(yA + ys_p.min()), int(px0 + xs_p.max() + 2), int(yA + ys_p.max() + 2)],
                    "detail": f"extra wall piece / protrusion into outer wall y={yA}..{yB} ({int(sub.sum())}px)"
                })

        # --- DETECTOR (a): discoloring ---
        # (a1) Outer-wall tinted/brightness-shifted patch (2..26px outside border)
        if side == "W":
            dx0, dx1 = max(0, bx0 - 26), max(1, bx0 - 2)
        else:
            dx0, dx1 = min(W - 1, bx1 + 3), min(W, bx1 + 27)
        ow_band = arr[wy0:wy1, dx0:dx1, :]
        ow_err = np.abs(ow_band - outer_rgb[None, None, :]).mean(axis=2)
        discol_rows = _mask_features((ow_err.mean(axis=1) > 4.5) & (ow_err.max(axis=1) > 10.0), wy0, features, side)
        for yA, yB in _contiguous_runs(discol_rows, wy0, 25):
            hits.append({
                "room": rid, "webp": rel, "detector": "discoloring", "side": side,
                "box": [dx0, yA, dx1, yB],
                "detail": f"outer-wall discolored/patched band y={yA}..{yB} ({yB - yA}px)"
            })

        # (a2) Wall-adjacent repeating horizontal seam / zipper / ladder artifact
        # Compare horizontal-edge density in wall-adjacent strip (3..22px inside border) vs clean floor (40..62px inside)
        if side == "W":
            ax0, ax1 = min(W - 1, bx1 + 3), min(W, bx1 + 22)
            rx0, rx1 = min(W - 1, bx1 + 42), min(W, bx1 + 64)
        else:
            ax0, ax1 = max(0, bx0 - 22), max(1, bx0 - 3)
            rx0, rx1 = max(0, bx0 - 64), max(1, bx0 - 42)
        if ax1 - ax0 >= 10 and rx1 - rx0 >= 10:
            # Restrict to middle floor band y=30%..72% where side doors sit (avoids north wall / south threshold)
            my0, my1 = max(wy0, int(H * 0.30)), min(wy1, int(H * 0.72))
            if my1 - my0 >= 120:
                adj = arr[my0:my1, ax0:ax1, :]
                ref = arr[my0:my1, rx0:rx1, :]
                # Row-to-row luminance jump averaged across the strip width
                adj_dy = np.abs(adj[1:].mean(axis=(1, 2)) - adj[:-1].mean(axis=(1, 2)))
                ref_dy = np.abs(ref[1:].mean(axis=(1, 2)) - ref[:-1].mean(axis=(1, 2)))
                # Zero out rows belonging to documented architectural wall_features (e.g., floor lamp)
                fmask = _mask_features(np.ones(len(adj_dy), dtype=bool), my0, features, side)
                adj_dy = adj_dy * fmask
                # Count distinct horizontal tick/seam peaks (dy > 5.5, separated by >= 5px)
                def count_peaks(sig, thr=5.5):
                    peaks = []
                    i = 0
                    while i < len(sig):
                        if sig[i] > thr:
                            peaks.append(i)
                            i += 6
                        else:
                            i += 1
                    return peaks
                adj_peaks = count_peaks(adj_dy, 5.5)
                ref_peaks = count_peaks(ref_dy, 5.5)
                if len(adj_peaks) >= 7 and len(adj_peaks) >= len(ref_peaks) * 2.5 + 3:
                    hits.append({
                        "room": rid, "webp": rel, "detector": "discoloring", "side": side,
                        "box": [ax0, my0 + adj_peaks[0], ax1, my0 + adj_peaks[-1]],
                        "detail": f"repeating horizontal seam/zipper/ladder strip beside wall ({len(adj_peaks)} peaks vs {len(ref_peaks)} ref)"
                    })

                # Also check for high-contrast repeating tile/desk-clipping strip:
                # If the wall-adjacent strip has a sharp bright/pale rectangular cutout (e.g. dl_foyer W erasing the desk)
                # Look for >= 120px tall strip with periodic vertical autocorrelation at lag 10..32px > 0.72 AND strong dy
                adj_sig = adj.mean(axis=(1, 2))
                adj_sig_c = adj_sig - adj_sig.mean()
                denom = float(np.dot(adj_sig_c, adj_sig_c))
                if denom > 2000.0 and len(adj_peaks) >= 5:
                    best_ac = 0.0
                    best_lag = 0
                    for lag in range(10, 34):
                        ac = float(np.dot(adj_sig_c[:-lag], adj_sig_c[lag:])) / denom
                        if ac > best_ac:
                            best_ac = ac
                            best_lag = lag
                    if best_ac > 0.60 and len(adj_peaks) > len(ref_peaks) + 2:
                        # Avoid double-reporting if already reported above
                        if not any(h["detector"] == "discoloring" and h["side"] == side and "repeating" in h["detail"] for h in hits):
                            hits.append({
                                "room": rid, "webp": rel, "detector": "discoloring", "side": side,
                                "box": [ax0, my0 + adj_peaks[0], ax1, my0 + adj_peaks[-1]],
                                "detail": f"periodic tiled repaint strip beside wall (autocorr={best_ac:.2f} at lag={best_lag}px, {len(adj_peaks)} peaks)"
                            })


    # --- NORTH-WALL BASEBOARD / TRIM DETECTOR (d-N) ---
    # For any room with a historical North door footprint, verify the horizontal baseboard/trim band
    # across the historical N footprint (outside current N door rects and crop-verified wall_features)
    # has no leftover brown door-frame vertical posts or broken baseboard gap.
    n_fps = [fp for fp in entry.get("historical_footprints", []) if fp.get("side") == "N"]
    if n_fps:
        cur_n_doors = [d["box"] for d in entry.get("current_doors", []) if d.get("side") == "N"]
        # Locate north wall baseboard row (dark horizontal trim in y=10%..28% across middle x=18%..82%)
        nx0, nx1 = int(W * 0.18), int(W * 0.82)
        ny0, ny1 = int(H * 0.10), int(H * 0.28)
        med_rows = np.median(arr[ny0:ny1, nx0:nx1, :], axis=1)  # (ny, 3)
        row_lum = med_rows.mean(axis=1)
        # Baseboard is a thin dark/brown horizontal band (lum < 125) with lighter wall above it
        cand_y = None
        for ry in range(len(row_lum) - 1, 4, -1):
            if row_lum[ry] < 125 and row_lum[max(0, ry - 8):ry - 1].mean() > row_lum[ry] + 25:
                cand_y = ny0 + ry
                break
        if cand_y is not None and 6 <= cand_y < H - 6:
            # Check each historical N footprint for leftover vertical door-jamb posts crossing the baseboard
            # (a clean painted wall above cand_y has low horizontal gradient; a leftover door has vertical dark posts)
            base_med = np.median(arr[cand_y - 2:cand_y + 3, nx0:nx1, :], axis=1)  # (5, 3)
            for fp in n_fps:
                hx0, hy0, hx1, hy1 = fp["box"]
                # Only check actual N-wall door footprints (hy0 < H * 0.18, width 50..260px)
                if hy0 > int(H * 0.18) or (hx1 - hx0) > 280 or (hx1 - hx0) < 40:
                    continue
                sx0, sx1 = max(nx0, hx0), min(nx1, hx1)
                if sx1 - sx0 < 20:
                    continue
                # Skip if covered by a current N door
                covered = any(min(sx1, db[0] + db[2] + 16) - max(sx0, db[0] - 16) > (sx1 - sx0) * 0.5 for db in cur_n_doors)
                if covered:
                    continue
                base_err = np.abs(arr[cand_y - 2:cand_y + 3, sx0:sx1, :] - base_med[:, None, :]).mean(axis=(0, 2))
                # Also check the north wall band just above the baseboard (cand_y - 55 : cand_y - 8) for leftover painted doors
                wy_a = max(0, cand_y - 55)
                wy_b = max(wy_a + 10, cand_y - 8)
                wall_med = np.median(arr[wy_a:wy_b, nx0:nx1, :], axis=(0, 1))
                wall_err = np.abs(arr[wy_a:wy_b, sx0:sx1, :] - wall_med[None, None, :]).mean(axis=(0, 2))
                # Mask any crop-verified N wall features
                n_mask = (base_err > 42.0) | (wall_err > 48.0)
                for f in features:
                    if f.get("side") == "N":
                        fx0, fx1 = f["x"]
                        a = max(0, fx0 - sx0)
                        b = min(len(n_mask), fx1 - sx0)
                        if b > a:
                            n_mask[a:b] = False
                for xA, xB in _contiguous_runs(n_mask, sx0, 24):
                    mx = float(base_err[xA - sx0:xB - sx0].max())
                    hits.append({
                        "room": rid, "webp": rel, "detector": "broken_wall_border", "side": "N",
                        "box": [xA, cand_y - 4, xB, cand_y + 4],
                        "detail": f"north baseboard broken across old N door footprint x={xA}..{xB} y={cand_y} (max_err={mx:.1f})"
                    })

    return hits


def scan_repaint_details(rid, entry, root):
    """Verify thin furniture, complete symmetrical bases/shades, smooth glows and floor seams."""
    specs=entry.get("repaint_details", [])
    if not specs:
        return 0, []
    rel=entry["webp"]
    wp=os.path.join(root,rel)
    if not os.path.exists(wp):
        return len(specs), [{"room":rid,"webp":rel,"detector":"manifest_error","side":"-","box":[0,0,0,0],"detail":f"missing {rel}"}]
    arr=np.array(Image.open(wp).convert("RGB"),dtype=np.float32)
    lum=arr.mean(axis=2)
    H,W=lum.shape
    hits=[]

    def fail(det,box,detail):
        hits.append({"room":rid,"webp":rel,"detector":det,"side":spec.get("side","W"),"box":[int(v) for v in box],"detail":detail})

    for spec in specs:
        kind=spec["kind"]
        if kind=="floor_lamp":
            x0,x1=spec["pole_x"]
            y0,y1=spec["pole_y"]
            # A continuous pole is a narrow vertical line, clearly darker than the floor on both sides.
            missing=[]
            for y in range(y0,y1+1):
                ok=False
                for x in range(x0,x1+1):
                    left=float(np.median(lum[y,x-6:x-3]))
                    right=float(np.median(lum[y,x+4:x+7]))
                    if min(left,right)-float(lum[y,x]) >= 40 and lum[y,x] < 110:
                        ok=True
                        break
                if not ok:
                    missing.append(y)
            if len(missing)>1:
                fail("furniture_line_continuity",[x0,y0,x1,y1],
                     f"floor lamp pole is faint or broken on {len(missing)} rows (first y={missing[0]})")

            # Left and right halves of the shade and base must mirror each other and stay clear of the wall.
            cx=float(spec["center_x"])
            wall=int(spec["wall_inner_x"])
            for name in ("shade","base"):
                part=spec[name]
                a,b=part["y"]
                half=int(part["half_width"])
                asym=[]
                wall_touch=False
                for y in range(a,b+1):
                    # Detect dark outline pixels on either side.
                    row=lum[y]
                    lpos=[x for x in range(int(cx)-half,int(cx)-2) if row[x]<125]
                    rpos=[x for x in range(int(cx)+3,int(cx)+half+1) if row[x]<125]
                    if name=="shade":
                        lpos=[x for x in lpos if row[x]<100]
                        rpos=[x for x in rpos if row[x]<100]
                    else:
                        # Use the dark outer rim of the base, excluding neighbouring floor plank lines.
                        lpos=[x for x in lpos if row[x]<90]
                        rpos=[x for x in rpos if row[x]<90]
                    if not lpos or not rpos:
                        asym.append(99.0)
                        continue
                    ld=cx-min(lpos); rd=max(rpos)-cx
                    asym.append(abs(ld-rd))
                    if min(lpos)<=wall+2:
                        wall_touch=True
                bad=sum(v>3.0 for v in asym)
                if bad>max(1,len(asym)//5) or wall_touch:
                    fail("furniture_symmetry",[int(cx)-half,a,int(cx)+half,b],
                         f"floor lamp {name} is clipped or asymmetric on {bad}/{len(asym)} rows"+(" and touches the wall" if wall_touch else ""))

        elif kind=="vertical_outline":
            x0,x1=spec["x"]
            y0,y1=spec["y"]
            missing=[y for y in range(y0,y1+1) if float(lum[y,x0:x1+1].min())>spec.get("max_luminance",70)]
            if len(missing)>1:
                fail("furniture_line_continuity",[x0,y0,x1+1,y1+1],
                     f"{spec['name']} is broken on {len(missing)} rows (first y={missing[0]})")

        elif kind=="radial_glow":
            # Scan vertical strips inside individual floor planks, outward from the glow centre.
            # Each strip avoids furniture and vertical plank boundaries.
            cx,cy=spec["center"]
            bad=[]
            present=[]
            for strip in spec["strips"]:
                xa,xb=strip["x"]
                direction=strip["direction"]
                ya,yb=sorted(strip["y"])
                profile=np.median(lum[ya:yb+1,xa:xb+1],axis=1)
                # Bridge short horizontal plank joints with linear interpolation.
                for ja,jb in strip.get("ignore_y",[]):
                    if ya < ja and jb < yb:
                        v0=profile[ja-1-ya]; v1=profile[jb+1-ya]
                        for y in range(ja,jb+1):
                            profile[y-ya]=v0+(v1-v0)*(y-ja+1)/(jb-ja+2)
                smooth=profile.copy()
                for i in range(1,len(profile)-1):
                    smooth[i]=np.median(profile[i-1:i+2])
                if direction<0:
                    smooth=smooth[::-1]
                end=float(np.median(smooth[-4:]))
                start=float(np.median(smooth[:4]))
                present.append(start-end)
                rebound=float(np.max(smooth-np.minimum.accumulate(smooth)))
                drop=float(np.max(smooth[:-4]-smooth[4:]))
                # Require a gradual transition: several intermediate brightness levels.
                transition=int(np.sum((smooth > end+3.0) & (smooth < start-3.0)))
                if rebound>6.0 or drop>9.0 or transition<6:
                    bad.append(f"x={xa}..{xb} {'up' if direction<0 else 'down'}: rebound={rebound:.1f}, drop={drop:.1f}, transition={transition}px")
            if bad:
                fail("glow_banding",spec["box"],"lamp glow has a hard edge or uneven band: "+"; ".join(bad))
            elif min(present)<6.0:
                fail("glow_banding",spec["box"],f"lamp glow is missing or too faint (brightness difference {min(present):.1f})")

        elif kind=="floor_patch":
            x0,y0,x1,y1=spec["box"]
            # Below the left part of the furniture, the contact shadow must continue the same
            # vertical profile as the untouched shadow farther to the right.
            rx0,rx1=spec["reference_x"]
            fx0,fx1=spec["shadow_x"]
            reference=np.median(lum[y0:y1,rx0:rx1],axis=1)
            shadow=np.median(lum[y0:y1,fx0:fx1],axis=1)
            # Compare row-to-row changes so a slight difference in floor tone is tolerated.
            delta=np.abs(np.diff(shadow)-np.diff(reference))
            seam=np.where(delta>spec.get("max_row_jump",9.0))[0]
            region=lum[y0:y1,x0:x1]
            expected=np.median(lum[y1:y1+5,x0:x1],axis=0)[None,:].repeat(y1-y0,axis=0)
            # Expected shadow darkening for columns underneath the furniture.
            ref_floor=float(np.median(lum[y1:y1+5,rx0:rx1]))
            expected[:,fx0-x0:fx1-x0]+= (reference-ref_floor)[:,None]
            dark=(expected-region)>spec.get("max_darkness",22.0)
            cols=np.where(dark.sum(axis=0)>=4)[0]
            if len(seam) or len(cols):
                fail("furniture_floor_seam",[x0,y0,x1,y1],
                     f"floor patch below furniture has seams at rows {[int(y0+v+1) for v in seam[:6]]} and fragments in columns {[int(x0+v) for v in cols[:8]]}")

        elif kind=="inner_wall_protrusion":
            x0,y0,x1,y1=spec["box"]
            region=lum[y0:y1,x0:x1]
            # Compare against pixels farther into the room on the same row.
            ref=np.median(lum[y0:y1,x0-20:x0-8],axis=1)
            diff=np.abs(region-ref[:,None])
            bad=diff>35
            if int(bad.sum())>=8:
                fail("leftover_door_parts",[x0,y0,x1,y1],
                     f"fragment protruding from inner wall ({int(bad.sum())} pixels)")
        else:
            fail("manifest_error",[0,0,0,0],f"unknown repaint detail check {kind}")
    return len(specs),hits


import importlib.util as _fa_util
import functools as _fa_functools
_fa_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'firstaid_check', 'firstaid_boxes_check.py')

@_fa_functools.lru_cache(maxsize=1)
def _firstaid_module():
    spec = _fa_util.spec_from_file_location('firstaid_boxes_check', _fa_path)
    mod = _fa_util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def firstaid_only_difference(root, room, wp, ap):
    return _firstaid_module().synced_except_box(root, room, wp, ap)


def check_wkitbg_sync(root):
    issues = []
    checked = 0
    html = open(os.path.join(root, "index.html"), encoding="utf-8").read()
    for m in re.finditer(r"IMG\['wkitbg_([A-Za-z0-9_]+)'\]\s*=\s*'(assets/img/[^']+)'", html):
        room_name, rel_ap = m.group(1), m.group(2).split("?")[0]
        wp = os.path.join(root, "world", room_name + ".webp")
        ap = os.path.join(root, rel_ap)
        if os.path.exists(wp) and os.path.exists(ap):
            checked += 1
            if hashlib.sha256(open(wp, "rb").read()).digest() != hashlib.sha256(open(ap, "rb").read()).digest() and not firstaid_only_difference(root, room_name, wp, ap):
                issues.append({
                    "room": room_name, "webp": f"world/{room_name}.webp",
                    "detector": "wkitbg_mirror_sync", "side": "-", "box": [0, 0, 0, 0],
                    "detail": f"world/{room_name}.webp != {rel_ap}"
                })
    return checked, issues


def write_annotated_crops(root, hits, out_dir, target_rooms=("dl_safeA", "dl_office")):
    os.makedirs(out_dir, exist_ok=True)
    by_room = {}
    for h in hits:
        by_room.setdefault(h["room"], []).append(h)
    saved = []
    for rid in target_rooms:
        rhits = by_room.get(rid, [])
        if not rhits:
            continue
        im = Image.open(os.path.join(root, rhits[0]["webp"])).convert("RGB")
        W, H = im.size
        side = rhits[0]["side"]
        y_min = max(0, min(h["box"][1] for h in rhits) - 80)
        y_max = min(H, max(h["box"][3] for h in rhits) + 80)
        if side == "W":
            cx0, cx1 = 0, min(W, 340)
        else:
            cx0, cx1 = max(0, W - 340), W
        crop = im.crop((cx0, y_min, cx1, y_max))
        # Scale 2x and add right-side legend panel for crisp labels
        cw, ch = crop.size
        scaled = crop.resize((cw * 2, ch * 2), Image.NEAREST)
        canvas = Image.new("RGB", (cw * 2 + 340, max(ch * 2 + 40, 320)), (18, 18, 22))
        canvas.paste(scaled, (0, 32))
        d = ImageDraw.Draw(canvas)
        d.text((10, 8), f"{rid} ({rhits[0]['webp']}) [{side} wall] — {len(rhits)} detector hits", fill=(255, 240, 160))
        ly = 42
        for idx, h in enumerate(rhits):
            col = DETECTOR_COLORS.get(h["detector"], (255, 255, 255))
            bx0, by0, bx1, by1 = h["box"]
            rx0, ry0 = (bx0 - cx0) * 2, (by0 - y_min) * 2 + 32
            rx1, ry1 = (bx1 - cx0) * 2, (by1 - y_min) * 2 + 32
            # Offset overlapping boxes slightly by idx so every detector box is visible
            pad = idx * 3
            d.rectangle([rx0 - pad, ry0 - pad, rx1 + pad, ry1 + pad], outline=col, width=3)
            d.text((rx1 + pad + 4, max(34, ry0 + idx * 14)), f"[{idx+1}] {h['detector']}", fill=col)
            # Legend entry on right
            d.rectangle([cw * 2 + 12, ly, cw * 2 + 26, ly + 14], fill=col)
            d.text((cw * 2 + 34, ly), f"[{idx+1}] {h['detector']}", fill=col)
            d.text((cw * 2 + 34, ly + 16), h["detail"][:44], fill=(220, 220, 225))
            ly += 44
        outp = os.path.join(out_dir, f"annotated_{rid}.png")
        canvas.save(outp)
        saved.append(outp)
    return saved


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=ROOT)
    ap.add_argument("--annotate-dir", default=None)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    manifest = json.load(open(MANIFEST_PATH, encoding="utf-8"))
    rooms = manifest["rooms"]
    all_hits = []
    rooms_checked = 0
    seen_webps = set()

    for rid, entry in sorted(rooms.items()):
        if entry["webp"] in seen_webps:
            continue
        seen_webps.add(entry["webp"])
        rooms_checked += 1
        all_hits.extend(scan_room(rid, entry, args.root))

    detail_checked, detail_hits = 0, []
    detail_seen = set()
    for rid, entry in sorted(rooms.items()):
        if entry["webp"] in detail_seen:
            continue
        detail_seen.add(entry["webp"])
        n, h = scan_repaint_details(rid, entry, args.root)
        detail_checked += n
        detail_hits.extend(h)
    all_hits.extend(detail_hits)

    wkit_checked, sync_hits = check_wkitbg_sync(args.root)
    all_hits.extend(sync_hits)

    if args.annotate_dir:
        saved = write_annotated_crops(args.root, all_hits, args.annotate_dir)
        for p in saved:
            print(f"[ANNOTATED] {p}")

    if args.json:
        print(json.dumps({"rooms_checked": rooms_checked, "wkit_checked": wkit_checked, "hits": all_hits}, indent=2))
    else:
        for h in all_hits:
            print(f"[FAIL] {h['room']} ({h['webp']}) [{h['side']}] {h['detector']}: {h['detail']}")
        pas = rooms_checked * 5 + wkit_checked + detail_checked - len(all_hits)
        pas = max(0, pas)
        fail = len(all_hits)
        print(f"DOOR_SEAM_PIXEL_CHECK: {pas} PASS / 0 WARN / {fail} FAIL ({rooms_checked} rooms x 5 detectors, {wkit_checked} wkitbg mirrors, {detail_checked} repaint detail checks)")

    return 0 if not all_hits else 1


if __name__ == "__main__":
    sys.exit(main())
