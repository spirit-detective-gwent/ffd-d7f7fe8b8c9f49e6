#!/usr/bin/env python3
"""
Generate 1x GBA pixel-art VFX sprite sheet for Kitsune BOY (Dragon Ball: Advanced Adventure style).
Zero anti-aliasing, zero black outlines, strict 4-step indexed color ramps for crisp runtime palette-swapping.
Outputs:
  assets/kitsune_vfx_sheet.png
  /tmp/vfx_sheet_preview_3x.png (optional preview on dark grid if --preview is passed)
"""
import math
import os
import json
import sys
from PIL import Image

# 4-step palette-swappable energy ramp (exact RGBA values matched in kitsune_boy_color.js)
E_CORE   = (255, 255, 255, 255)  # #FFFFFF white-hot core
E_BRIGHT = (232, 248, 255, 255)  # #E8F8FF bright inner glow
E_MID    = ( 68, 204, 255, 255)  # #44CCFF mid energy
E_DEEP   = (  0, 102, 204, 255)  # #0066CC deep outer fringe

# Warm gold/cream ramp for melee Tiers 1-2 (light_hit, finisher_ring)
G_CORE   = (255, 255, 255, 255)  # #FFFFFF
G_BRIGHT = (255, 248, 204, 255)  # #FFF8CC
G_MID    = (255, 216,  56, 255)  # #FFD838
G_DEEP   = (232, 139,  20, 255)  # #E88B14

# Dust puff ramp (Tier 4 Stage 4 landing dust)
D_HI     = (244, 240, 232, 255)  # #F4F0E8
D_MID    = (200, 192, 180, 255)  # #C8C0B4
D_SHAD   = (140, 132, 122, 255)  # #8C847A

TRANSP   = (0, 0, 0, 0)


class PixCanvas:
    def __init__(self, w, h):
        self.w = w
        self.h = h
        self.px = [[TRANSP for _ in range(w)] for _ in range(h)]

    def set(self, x, y, col):
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < self.w and 0 <= yi < self.h:
            self.px[yi][xi] = col

    def get(self, x, y):
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < self.w and 0 <= yi < self.h:
            return self.px[yi][xi]
        return TRANSP

    def circle(self, cx, cy, r, col):
        if r <= 0:
            return
        r2 = r * r
        x0 = max(0, int(math.floor(cx - r)))
        x1 = min(self.w - 1, int(math.ceil(cx + r)))
        y0 = max(0, int(math.floor(cy - r)))
        y1 = min(self.h - 1, int(math.ceil(cy + r)))
        for y in range(y0, y1 + 1):
            dy = y - cy
            for x in range(x0, x1 + 1):
                dx = x - cx
                if dx * dx + dy * dy <= r2:
                    self.px[y][x] = col

    def ellipse(self, cx, cy, rx, ry, col):
        if rx <= 0 or ry <= 0:
            return
        x0 = max(0, int(math.floor(cx - rx)))
        x1 = min(self.w - 1, int(math.ceil(cx + rx)))
        y0 = max(0, int(math.floor(cy - ry)))
        y1 = min(self.h - 1, int(math.ceil(cy + ry)))
        for y in range(y0, y1 + 1):
            dy = (y - cy) / ry
            for x in range(x0, x1 + 1):
                dx = (x - cx) / rx
                if dx * dx + dy * dy <= 1.0:
                    self.px[y][x] = col

    def clear_circle(self, cx, cy, r):
        self.circle(cx, cy, r, TRANSP)

    def spike(self, x0, y0, ang, length, base_hw, col):
        """Draw a razor-sharp 1px-tapered pixel spike from (x0,y0) at angle ang."""
        steps = max(2, int(math.ceil(length * 2.5)))
        ca, sa = math.cos(ang), math.sin(ang)
        px, py = -sa, ca
        for i in range(steps + 1):
            t = i / steps
            dist = t * length
            hw = base_hw * ((1.0 - t) ** 1.15)
            cx = x0 + ca * dist
            cy = y0 + sa * dist
            if hw < 0.45:
                self.set(cx, cy, col)
            else:
                n = int(math.ceil(hw * 2))
                for k in range(-n, n + 1):
                    off = (k / max(1, n)) * hw
                    self.set(cx + px * off, cy + py * off, col)

    def spark(self, x, y, col, size=1):
        if size <= 1:
            self.set(x, y, col)
        elif size == 2:
            self.set(x, y, col)
            self.set(x + 1, y, col)
            self.set(x, y + 1, col)
            self.set(x + 1, y + 1, col)
        else:
            # Tiny 1px diamond glint
            self.set(x, y, col)
            self.set(x - 1, y, col)
            self.set(x + 1, y, col)
            self.set(x, y - 1, col)
            self.set(x, y + 1, col)

    def rim_pass(self, outer_col, check_cols=None):
        """Add a crisp 1px outer pixel fringe around non-transparent pixels (not black!)."""
        to_set = []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x] != TRANSP:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < self.w and 0 <= ny < self.h:
                        c = self.px[ny][nx]
                        if c != TRANSP and (check_cols is None or c in check_cols):
                            to_set.append((x, y))
                            break
        for x, y in to_set:
            self.px[y][x] = outer_col

    def to_image(self):
        img = Image.new("RGBA", (self.w, self.h), TRANSP)
        flat = [c for row in self.px for c in row]
        img.putdata(flat)
        return img


# ============================================================
# TIER 1: LIGHT HIT (3 frames, 32x32) - DB:AA compact warm pop
# ============================================================
def make_light_hit(frame):
    cv = PixCanvas(32, 32)
    cx, cy = 15.5, 15.5
    if frame == 0:
        # Tight bright ignition star with soft yellow rim
        for i in range(8):
            ang = i * (math.pi / 4) + 0.12
            L = 10.5 if i % 2 == 0 else 7.0
            cv.spike(cx, cy, ang, L, 2.2 if i % 2 == 0 else 1.5, G_MID)
        cv.circle(cx, cy, 5.2, G_MID)
        for i in range(4):
            ang = i * (math.pi / 2) + 0.12
            cv.spike(cx, cy, ang, 7.5, 1.4, G_BRIGHT)
        cv.circle(cx, cy, 3.8, G_BRIGHT)
        cv.circle(cx, cy, 2.2, G_CORE)
        # Tiny detached sparks
        cv.spark(5, 7, G_MID, 1)
        cv.spark(26, 9, G_BRIGHT, 1)
        cv.spark(24, 25, G_DEEP, 1)
    elif frame == 1:
        # Peak DB:AA light hit pop: sharp golden rays, cream core, flying 1-2px sparks
        for i in range(8):
            ang = i * (math.pi / 4) + 0.28
            L = 13.5 if i % 2 == 0 else 9.0
            cv.spike(cx, cy, ang, L, 2.4 if i % 2 == 0 else 1.6, G_DEEP)
            cv.spike(cx, cy, ang, L - 1.5, 1.8 if i % 2 == 0 else 1.2, G_MID)
        cv.circle(cx, cy, 6.2, G_MID)
        for i in range(8):
            ang = i * (math.pi / 4) + 0.28
            cv.spike(cx, cy, ang, 7.0 if i % 2 == 0 else 4.8, 1.2, G_BRIGHT)
        cv.circle(cx, cy, 4.2, G_BRIGHT)
        cv.circle(cx, cy, 2.0, G_CORE)
        # Crisp pixel sparks
        for sx, sy, col, sz in [
            (3, 11, G_MID, 1), (28, 6, G_BRIGHT, 1), (27, 22, G_MID, 1),
            (6, 26, G_DEEP, 1), (19, 3, G_MID, 1), (12, 28, G_BRIGHT, 1),
        ]:
            cv.spark(sx, sy, col, sz)
    else:
        # Frame 2: Crisp dissipating pixel burst + open tiny sparks
        for i in range(8):
            ang = i * (math.pi / 4) + 0.42
            r0 = 6.5
            r1 = 13.5 if i % 2 == 0 else 10.5
            cv.spike(cx + math.cos(ang) * r0, cy + math.sin(ang) * r0, ang, r1 - r0, 1.3, G_MID)
            cv.set(cx + math.cos(ang) * (r1 + 0.8), cy + math.sin(ang) * (r1 + 0.8), G_DEEP)
            cv.set(cx + math.cos(ang) * (r0 + 1.0), cy + math.sin(ang) * (r0 + 1.0), G_BRIGHT)
        # Tiny fading center cross
        cv.spark(15, 15, G_BRIGHT, 3)
        cv.set(15, 15, G_CORE)
        for sx, sy, col in [(4, 5, G_DEEP), (27, 13, G_MID), (22, 28, G_DEEP), (6, 22, G_MID)]:
            cv.spark(sx, sy, col, 1)
    return cv.to_image()


# ============================================================
# TIER 2: HOLLOW GOLDEN FINISHER RING (3 frames, 56x56)
# Open hollow center so fist/kick & opponent stay clearly visible!
# ============================================================
def make_finisher_ring(frame):
    cv = PixCanvas(56, 56)
    cx, cy = 27.5, 27.5
    if frame == 0:
        inner_r, ring_r, n_rays = 8.5, 13.5, 12
        # Radiating golden needles from the ring outward
        for i in range(n_rays):
            ang = i * (2 * math.pi / n_rays) + 0.15
            L = 9.5 if i % 2 == 0 else 5.5
            rx = cx + math.cos(ang) * (ring_r - 1.5)
            ry = cy + math.sin(ang) * (ring_r - 1.5)
            cv.spike(rx, ry, ang, L, 1.9 if i % 2 == 0 else 1.2, G_DEEP)
            cv.spike(rx, ry, ang, max(2.0, L - 1.8), 1.3 if i % 2 == 0 else 0.9, G_MID)
        cv.circle(cx, cy, ring_r, G_MID)
        cv.circle(cx, cy, ring_r - 1.8, G_BRIGHT)
        cv.circle(cx, cy, inner_r + 1.4, G_CORE)
        cv.clear_circle(cx, cy, inner_r)
    elif frame == 1:
        # Full-bloom hollow radiating golden burst ring (signature DB:AA finisher!)
        inner_r, ring_r, n_rays = 13.5, 18.0, 14
        for i in range(n_rays):
            ang = i * (2 * math.pi / n_rays) + 0.08
            L = 10.0 if i % 2 == 0 else 6.0
            rx = cx + math.cos(ang) * (ring_r - 2.0)
            ry = cy + math.sin(ang) * (ring_r - 2.0)
            cv.spike(rx, ry, ang, L, 2.0 if i % 2 == 0 else 1.2, G_DEEP)
            cv.spike(rx, ry, ang, max(2.0, L - 2.0), 1.4 if i % 2 == 0 else 0.9, G_MID)
            cv.spike(rx, ry, ang, max(1.5, L - 4.5), 0.9, G_BRIGHT)
        cv.circle(cx, cy, ring_r, G_MID)
        cv.circle(cx, cy, ring_r - 1.6, G_BRIGHT)
        cv.circle(cx, cy, inner_r + 1.3, G_CORE)
        cv.clear_circle(cx, cy, inner_r)
        # Scattered outer flecks
        for i in range(7):
            ang = i * (2 * math.pi / 7) + 0.45
            cv.spark(cx + math.cos(ang) * 25.5, cy + math.sin(ang) * 25.5, G_MID if i % 2 == 0 else G_BRIGHT, 1)
    else:
        # Expanding fractured hollow ring dissolving into crisp pixel arcs
        inner_r, ring_r, n_rays = 18.0, 21.2, 12
        for i in range(n_rays):
            ang = i * (2 * math.pi / n_rays) + 0.25
            # Draw segmented arc pixels
            for da in (-0.12, -0.06, 0.0, 0.06, 0.12):
                a = ang + da
                cv.set(cx + math.cos(a) * (ring_r - 0.5), cy + math.sin(a) * (ring_r - 0.5), G_MID)
                if abs(da) < 0.08:
                    cv.set(cx + math.cos(a) * (inner_r + 0.8), cy + math.sin(a) * (inner_r + 0.8), G_BRIGHT)
            # Short outer needle
            rx = cx + math.cos(ang) * ring_r
            ry = cy + math.sin(ang) * ring_r
            cv.spike(rx, ry, ang, 5.2 if i % 2 == 0 else 3.2, 1.1, G_DEEP if i % 2 else G_MID)
    return cv.to_image()


# ============================================================
# TIER 3: B POWER SPLASH (4 frames, 64x64, palette-swapped)
# Directional white-core explosion of power (Launcher / Meteor / Counter)
# ============================================================
def make_power_splash(frame):
    cv = PixCanvas(64, 64)
    cx, cy = 31.5, 31.5
    if frame == 0:
        # Tight white-hot ignition with razor-sharp directional spikes
        for i in range(10):
            ang = i * (2 * math.pi / 10) + (0.18 if i % 2 else -0.08)
            L = 19.0 if i % 2 == 0 else 12.0
            cv.spike(cx, cy, ang, L, 3.0 if i % 2 == 0 else 1.8, E_DEEP)
            cv.spike(cx, cy, ang, L - 2.0, 2.2 if i % 2 == 0 else 1.3, E_MID)
        cv.circle(cx, cy, 9.5, E_MID)
        for i in range(5):
            ang = i * (2 * math.pi / 5) - 0.08
            cv.spike(cx, cy, ang, 13.0, 1.6, E_BRIGHT)
        cv.circle(cx, cy, 6.8, E_BRIGHT)
        cv.circle(cx, cy, 4.2, E_CORE)
    elif frame == 1:
        # Peak DB:AA explosion of power: sculpted energy lobes + sharp radial spikes + droplets
        lobes = [
            (0, 0, 12.0), (9, -7, 8.5), (-9, -6, 8.0), (10, 6, 8.0),
            (-8, 8, 7.5), (0, -11, 7.5), (1, 11, 7.0)
        ]
        # Deep outer spikes first
        for i in range(12):
            ang = i * (2 * math.pi / 12) + 0.14
            L = 29.0 if i % 3 == 0 else (23.0 if i % 2 == 0 else 17.0)
            cv.spike(cx, cy, ang, L, 3.2 if i % 3 == 0 else 2.2, E_DEEP)
            cv.spike(cx, cy, ang, L - 2.5, 2.3 if i % 3 == 0 else 1.5, E_MID)
        for lx, ly, lr in lobes:
            cv.circle(cx + lx, cy + ly, lr + 1.2, E_DEEP)
        for lx, ly, lr in lobes:
            cv.circle(cx + lx, cy + ly, lr, E_MID)
        # Inner bright splash + spikes
        for i in range(8):
            ang = i * (2 * math.pi / 8) + 0.14
            cv.spike(cx, cy, ang, 17.5 if i % 2 == 0 else 12.5, 2.0, E_BRIGHT)
        for lx, ly, lr in lobes:
            cv.circle(cx + lx * 0.65, cy + ly * 0.65, lr * 0.68, E_BRIGHT)
        cv.circle(cx, cy, 7.2, E_CORE)
        for i in range(4):
            ang = i * (math.pi / 2) + 0.14
            cv.spike(cx, cy, ang, 11.5, 1.4, E_CORE)
        # Detached flying energy droplets
        for i in range(8):
            ang = i * (2 * math.pi / 8) + 0.52
            r = 25.5 if i % 2 == 0 else 28.5
            cv.spark(cx + math.cos(ang) * r, cy + math.sin(ang) * r, E_BRIGHT if i % 2 == 0 else E_MID, 2 if i % 3 == 0 else 1)
    elif frame == 2:
        # Expanding hollowing power burst with jagged scalloped energy ring
        for i in range(12):
            ang = i * (2 * math.pi / 12) + 0.22
            r0 = 13.0
            L = 17.0 if i % 2 == 0 else 11.0
            sx, sy = cx + math.cos(ang) * r0, cy + math.sin(ang) * r0
            cv.spike(sx, sy, ang, L, 3.0 if i % 2 == 0 else 2.0, E_DEEP)
            cv.spike(sx, sy, ang, L - 2.0, 2.0 if i % 2 == 0 else 1.3, E_MID)
            cv.spike(sx, sy, ang, max(2.5, L - 6.0), 1.2, E_BRIGHT)
        # Scalloped mid ring puffs
        for i in range(10):
            ang = i * (2 * math.pi / 10) + 0.05
            px, py = cx + math.cos(ang) * 16.5, cy + math.sin(ang) * 16.5
            cv.circle(px, py, 5.2, E_MID)
            cv.circle(px - math.cos(ang) * 1.4, py - math.sin(ang) * 1.4, 3.2, E_BRIGHT)
        cv.clear_circle(cx, cy, 11.5)
        # Tiny lingering white star in center
        cv.spark(31, 31, E_CORE, 3)
    else:
        # Frame 3: Dispersing outer energy wisps & sparks
        for i in range(10):
            ang = i * (2 * math.pi / 10) + 0.35
            r0 = 19.5
            sx, sy = cx + math.cos(ang) * r0, cy + math.sin(ang) * r0
            cv.spike(sx, sy, ang, 8.5 if i % 2 == 0 else 5.5, 1.6, E_DEEP)
            cv.spike(sx, sy, ang, 6.0 if i % 2 == 0 else 3.5, 1.0, E_MID)
            cv.set(sx, sy, E_BRIGHT)
        for i in range(6):
            ang = i * (2 * math.pi / 6) + 0.7
            cv.spark(cx + math.cos(ang) * 28.0, cy + math.sin(ang) * 28.0, E_BRIGHT if i % 2 else E_MID, 1)
    return cv.to_image()


# ============================================================
# TIER 4A: MUZZLE FLARE (2 frames, 48x48, palette-swapped)
# Forward-cupped Kamehameha palm flare at caster's hands (facing +X)
# ============================================================
def make_muzzle_flare(frame):
    cv = PixCanvas(48, 48)
    cx, cy = 20.0, 23.5
    pulse = 1.0 if frame == 0 else 1.15
    # Forward-streaming energy collar & radial needles
    for i in range(10):
        ang = -1.35 + i * (2.70 / 9.0) + (0.06 if frame else 0.0)
        L = (21.0 if i in (0, 4, 5, 9) else 15.0) * pulse
        cv.spike(cx, cy, ang, L, 2.8, E_DEEP)
        cv.spike(cx, cy, ang, L - 2.2, 2.0, E_MID)
    # Back-swept cupped flares
    for ang in (2.35, -2.35, 2.75, -2.75):
        cv.spike(cx, cy, ang, 12.5 * pulse, 2.2, E_DEEP)
        cv.spike(cx, cy, ang, 10.0 * pulse, 1.5, E_MID)
    # Layered glowing palm sphere
    cv.ellipse(cx + 2, cy, 11.5 * pulse, 13.0 * pulse, E_DEEP)
    cv.ellipse(cx + 2, cy, 10.0 * pulse, 11.5 * pulse, E_MID)
    cv.ellipse(cx + 3, cy, 7.5 * pulse, 8.8 * pulse, E_BRIGHT)
    cv.ellipse(cx + 4, cy, 4.8 * pulse, 5.8 * pulse, E_CORE)
    # Forward crisp lightning needles
    for dy in (-4, 0, 4):
        cv.spike(cx + 4, cy + dy, dy * 0.06, 17.0 * pulse, 1.4, E_BRIGHT)
    cv.spike(cx + 5, cy, 0.0, 14.0 * pulse, 1.8, E_CORE)
    # Tiny sparks
    for sx, sy in [(38, 12), (41, 33), (12, 9), (14, 38)]:
        cv.spark(sx + (frame * 2), sy, E_BRIGHT if frame else E_MID, 1)
    return cv.to_image()


# ============================================================
# TIER 4B: BEAM SHAFT (2 frames, 64x40, tileable horizontally, palette-swapped)
# Crackling animated GBA pixel-art beam shaft (zero flat rectangles!)
# ============================================================
def make_beam_shaft(frame):
    cv = PixCanvas(64, 40)
    cy = 19.5
    phase = 0.0 if frame == 0 else math.pi
    for x in range(64):
        t = (x / 64.0) * 2.0 * math.pi
        # Organic undulating plasma edges (2 frequencies so it crackles)
        w1 = math.sin(t * 2.0 + phase) * 2.2 + math.sin(t * 5.0 - phase * 0.7) * 1.1
        w2 = math.cos(t * 2.0 + phase * 0.8) * 2.0 + math.sin(t * 4.0 + phase) * 1.2
        outer_top = int(round(cy - 13.5 - w1))
        outer_bot = int(round(cy + 13.5 + w2))
        mid_top   = int(round(cy - 10.5 - w1 * 0.8))
        mid_bot   = int(round(cy + 10.5 + w2 * 0.8))
        br_top    = int(round(cy - 6.8 - math.sin(t * 3.0 + phase) * 1.4))
        br_bot    = int(round(cy + 6.8 + math.cos(t * 3.0 + phase) * 1.4))
        core_off  = math.sin(t * 4.0 + phase) * 1.2
        core_top  = int(round(cy - 3.2 + core_off))
        core_bot  = int(round(cy + 3.2 + core_off))
        for y in range(max(0, outer_top), min(40, outer_bot + 1)):
            if core_top <= y <= core_bot:
                cv.set(x, y, E_CORE)
            elif br_top <= y <= br_bot:
                cv.set(x, y, E_BRIGHT)
            elif mid_top <= y <= mid_bot:
                cv.set(x, y, E_MID)
            else:
                cv.set(x, y, E_DEEP)
        # Crackling pixel energy ribs / arcs racing across the shaft
        rib_y = cy + math.sin(t * 3.0 + phase) * 9.5
        if (x + frame * 11) % 7 < 3:
            cv.set(x, rib_y, E_CORE)
            cv.set(x, rib_y + 1, E_BRIGHT)
        # Detached plasma sparks just outside the shaft
        if (x + frame * 17) % 19 == 0:
            cv.set(x, outer_top - 2, E_BRIGHT)
        if (x + frame * 13 + 7) % 23 == 0:
            cv.set(x, outer_bot + 2, E_MID)
    return cv.to_image()


# ============================================================
# TIER 4C: SHON'RYU REDRAWN 1x PIXEL-ART CRIMSON WAVE (3 frames, 72x68)
# Swept-back surging curved plasma crescent wave with crackling arcs & trailing wisps!
# Facing +X, leading crest near x=64, trailing wisps toward x=2.
# ============================================================
def make_crimson_wave(frame):
    cv = PixCanvas(72, 68)
    cy = 33.5
    phase = frame * 2.1
    # 1. Trailing plasma wisps sweeping behind the crescent (deep + mid)
    for k in range(7):
        wy = cy + (k - 3) * 8.2 + math.sin(phase + k * 1.3) * 2.0
        # Curved crescent spine x position at this y
        yn = (wy - cy) / 28.0
        spine_x = 52.0 - (yn * yn) * 24.0
        tail_len = 26.0 - abs(yn) * 9.0 + math.sin(phase + k * 1.9) * 4.5
        cv.spike(spine_x, wy, math.pi + yn * 0.18, tail_len, 3.2 - abs(yn) * 0.9, E_DEEP)
        cv.spike(spine_x + 2, wy, math.pi + yn * 0.18, max(5.0, tail_len - 5.0), 2.1 - abs(yn) * 0.6, E_MID)

    # 2. Main curved surging crescent wave body (pixel-by-pixel sculpted C-crest)
    for y in range(4, 64):
        yn = (y - cy) / 29.5
        if abs(yn) > 1.0:
            continue
        # Parabolic forward-swept leading edge
        ripple = math.sin(yn * 7.5 + phase) * 1.6
        lead_x = 63.0 - (yn * yn) * 32.0 + ripple
        # Thickest in the middle, tapering to sharp plasma horns at top & bottom
        thick = (1.0 - yn * yn * 0.88) * 21.0 + math.cos(yn * 9.0 - phase) * 1.8
        back_x = lead_x - max(2.5, thick)
        for x in range(max(0, int(math.floor(back_x))), min(72, int(math.ceil(lead_x)) + 1)):
            d_lead = lead_x - x
            # Sharp layered energy ramp from leading edge backward
            if d_lead <= 3.0 * (1.0 - yn * yn * 0.65):
                col = E_CORE
            elif d_lead <= 7.2 * (1.0 - yn * yn * 0.55):
                col = E_BRIGHT
            elif d_lead <= thick * 0.72:
                col = E_MID
            else:
                col = E_DEEP
            cv.set(x, y, col)

    # 3. Forward-leaping leading-edge crackling horns & energy needles
    for horn_y, ang in [(8, -0.55), (59, 0.55), (20, -0.22), (47, 0.22), (33.5, 0.0)]:
        yn = (horn_y - cy) / 29.5
        lx = 62.0 - (yn * yn) * 31.0
        L = 8.0 + (2.5 if horn_y == 33.5 else 0.0) + math.sin(phase + horn_y) * 1.5
        cv.spike(lx - 2, horn_y, ang, L, 1.8, E_BRIGHT)
        cv.spike(lx - 1, horn_y, ang, L * 0.65, 1.1, E_CORE)

    # 4. Internal crackling lightning veins across the wave crest
    for i in range(5):
        vy = 14 + i * 10 + ((frame * 3 + i * 2) % 4) - 2
        yn = (vy - cy) / 29.5
        lx = 59.0 - (yn * yn) * 30.0
        cv.spike(lx - 3, vy, math.pi + (0.28 if i % 2 else -0.28), 11.0, 1.2, E_CORE)

    # 5. Detached plasma sparks trailing behind
    sparks = [
        (12 + frame * 3, 14, E_MID), (8 + frame * 2, 27, E_BRIGHT),
        (14 + frame * 3, 41, E_DEEP), (18 + frame * 2, 53, E_MID),
        (26 + frame * 2, 10, E_BRIGHT), (24 + frame * 2, 58, E_BRIGHT),
        (66, 26 + frame * 3, E_CORE), (65, 40 - frame * 2, E_BRIGHT),
    ]
    for sx, sy, col in sparks:
        cv.spark(sx, sy, col, 2 if col == E_MID else 1)
    return cv.to_image()


# ============================================================
# TIER 4D: STAGE 1 IMPACT WRAP (3 frames, 84x84, palette-swapped)
# Billowing Kamehameha body-wrap explosion over, under & around opponent!
# Sculpted crescent-shaded pixel-art cloud puffs + sharp radial needles.
# ============================================================
def draw_sculpted_puff(cv, x, y, r, toward_cx, toward_cy):
    """Draw a DB:AA pixel-art energy puff with inner highlight crescent & outer fringe."""
    dx = toward_cx - x
    dy = toward_cy - y
    mag = math.hypot(dx, dy) or 1.0
    ux, uy = dx / mag, dy / mag
    cv.circle(x, y, r + 1.3, E_DEEP)
    cv.circle(x, y, r, E_MID)
    cv.circle(x + ux * (r * 0.24), y + uy * (r * 0.24), r * 0.72, E_BRIGHT)
    cv.circle(x + ux * (r * 0.42), y + uy * (r * 0.42), r * 0.40, E_CORE)


def make_impact_wrap(frame):
    cv = PixCanvas(84, 84)
    cx, cy = 41.5, 41.5
    scale = [0.78, 1.0, 1.12][frame]
    # 1. Sharp radial piercing energy spikes shooting out from behind the cloud
    n_spikes = 14
    for i in range(n_spikes):
        ang = i * (2 * math.pi / n_spikes) + frame * 0.19
        L = (38.0 if i % 2 == 0 else 28.0) * min(1.06, scale)
        cv.spike(cx, cy, ang, L, 3.6 if i % 2 == 0 else 2.2, E_DEEP)
        cv.spike(cx, cy, ang, L - 2.5, 2.5 if i % 2 == 0 else 1.5, E_MID)
        if i % 2 == 0:
            cv.spike(cx, cy, ang, L - 6.0, 1.4, E_BRIGHT)

    # 2. Multi-lobe billowing cloud wrapping ABOVE, BELOW, and AROUND the opponent
    puffs = [
        # Top wrap (over the head)
        (0, -22, 13.5), (-11, -18, 11.0), (12, -17, 11.5),
        # Bottom wrap (under the feet/legs)
        (0, 22, 13.0), (-12, 18, 11.0), (12, 17, 11.5),
        # Left & right billowing flanks
        (-19, -4, 12.0), (-17, 7, 10.5), (20, -3, 12.5), (18, 8, 11.0),
        # Central surging core
        (-4, -5, 13.0), (5, 4, 13.0), (0, 0, 14.0),
    ]
    # Outer deep pass first for cohesive silhouette
    for px, py, pr in puffs:
        rot = frame * 0.12
        rx = px * math.cos(rot) - py * math.sin(rot)
        ry = px * math.sin(rot) + py * math.cos(rot)
        cv.circle(cx + rx * scale, cy + ry * scale, pr * scale + 1.5, E_DEEP)
    for px, py, pr in puffs:
        rot = frame * 0.12
        rx = px * math.cos(rot) - py * math.sin(rot)
        ry = px * math.sin(rot) + py * math.cos(rot)
        cv.circle(cx + rx * scale, cy + ry * scale, pr * scale, E_MID)
    # Sculpted crescent highlights on each lobe (gives authentic GBA shaded cloud look!)
    for px, py, pr in puffs:
        rot = frame * 0.12
        rx = (px * math.cos(rot) - py * math.sin(rot)) * scale
        ry = (px * math.sin(rot) + py * math.cos(rot)) * scale
        mag = math.hypot(rx, ry) or 1.0
        ux, uy = -rx / mag, -ry / mag
        cv.circle(cx + rx + ux * (pr * scale * 0.25), cy + ry + uy * (pr * scale * 0.25), pr * scale * 0.68, E_BRIGHT)
    # Blinding white-hot sculpted heart
    cv.circle(cx, cy, 13.5 * scale, E_CORE)
    for i in range(6):
        ang = i * (math.pi / 3) + frame * 0.25
        cv.spike(cx, cy, ang, 21.0 * scale, 2.0, E_CORE)

    # 3. Flying pixel embers around the wrap
    for i in range(10):
        ang = i * (2 * math.pi / 10) + frame * 0.31 + 0.15
        r = 35.0 + (i % 3) * 2.5
        cv.spark(cx + math.cos(ang) * r, cy + math.sin(ang) * r, E_BRIGHT if i % 2 == 0 else E_MID, 2 if i % 3 == 0 else 1)
    return cv.to_image()


# ============================================================
# TIER 4E: STAGE 2 IMPACT DOME (3 frames, 96x96, palette-swapped)
# Expanding billowing energy dome as the enemy pops up & back!
# ============================================================
def make_impact_dome(frame):
    cv = PixCanvas(96, 96)
    cx, cy = 47.5, 47.5
    if frame == 0:
        # Massive surging billowing dome with sharp rays
        for i in range(16):
            ang = i * (2 * math.pi / 16) + 0.1
            L = 45.0 if i % 2 == 0 else 36.0
            cv.spike(cx, cy, ang, L, 3.8 if i % 2 == 0 else 2.2, E_DEEP)
            cv.spike(cx, cy, ang, L - 3.0, 2.5 if i % 2 == 0 else 1.5, E_MID)
        # Ring of 10 overlapping billowing clouds
        ring_puffs = [(math.cos(i * 2 * math.pi / 10) * 24, math.sin(i * 2 * math.pi / 10) * 24, 14.5 if i % 2 == 0 else 12.0) for i in range(10)]
        for px, py, pr in ring_puffs:
            cv.circle(cx + px, cy + py, pr + 1.5, E_DEEP)
        cv.circle(cx, cy, 29.0, E_MID)
        for px, py, pr in ring_puffs:
            cv.circle(cx + px, cy + py, pr, E_MID)
        for px, py, pr in ring_puffs:
            cv.circle(cx + px * 0.78, cy + py * 0.78, pr * 0.72, E_BRIGHT)
        cv.circle(cx, cy, 21.0, E_BRIGHT)
        cv.circle(cx, cy, 13.5, E_CORE)
    elif frame == 1:
        # Hollowing expanding shock-dome: sculpted scalloped outer shell breaking open!
        for i in range(14):
            ang = i * (2 * math.pi / 14) + 0.22
            sx, sy = cx + math.cos(ang) * 26, cy + math.sin(ang) * 26
            cv.spike(sx, sy, ang, 19.0 if i % 2 == 0 else 13.0, 3.2, E_DEEP)
            cv.spike(sx, sy, ang, 15.0 if i % 2 == 0 else 10.0, 2.0, E_MID)
        for i in range(12):
            ang = i * (2 * math.pi / 12)
            px, py = cx + math.cos(ang) * 30.0, cy + math.sin(ang) * 30.0
            r = 11.5 if i % 2 == 0 else 9.0
            cv.circle(px, py, r + 1.2, E_DEEP)
        for i in range(12):
            ang = i * (2 * math.pi / 12)
            px, py = cx + math.cos(ang) * 30.0, cy + math.sin(ang) * 30.0
            r = 11.5 if i % 2 == 0 else 9.0
            cv.circle(px, py, r, E_MID)
            cv.circle(px - math.cos(ang) * 2.5, py - math.sin(ang) * 2.5, r * 0.62, E_BRIGHT)
        # Clear hollow interior so the flying victim reads cleanly!
        cv.clear_circle(cx, cy, 21.5)
        # Crisp inner rim glint
        for i in range(12):
            ang = i * (2 * math.pi / 12) + 0.12
            cv.spark(cx + math.cos(ang) * 23.0, cy + math.sin(ang) * 23.0, E_CORE, 2 if i % 2 == 0 else 1)
    else:
        # Frame 2: Dissipating outer scalloped energy puffs & streaking pixel sparks
        for i in range(10):
            ang = i * (2 * math.pi / 10) + 0.31
            px, py = cx + math.cos(ang) * 35.5, cy + math.sin(ang) * 35.5
            r = 7.2 if i % 2 == 0 else 5.2
            cv.circle(px, py, r, E_DEEP)
            cv.circle(px - math.cos(ang) * 1.2, py - math.sin(ang) * 1.2, r * 0.68, E_MID)
            cv.circle(px - math.cos(ang) * 2.0, py - math.sin(ang) * 2.0, r * 0.36, E_BRIGHT)
            cv.spike(px, py, ang, 8.5, 1.5, E_MID)
        cv.clear_circle(cx, cy, 29.0)
        for i in range(12):
            ang = i * (2 * math.pi / 12) + 0.15
            cv.spark(cx + math.cos(ang) * 43.0, cy + math.sin(ang) * 43.0, E_BRIGHT if i % 2 == 0 else E_MID, 1)
    return cv.to_image()


# ============================================================
# TIER 4F: STAGE 4 GROUND CRASH (3 frames, 80x44, palette-swapped)
# Floor-hugging shock burst when blasted opponent crashes on rooftop!
# Floor line is at y = 39 (bottom-anchored).
# ============================================================
def make_ground_crash(frame):
    cv = PixCanvas(80, 44)
    cx, fy = 39.5, 39.0
    if frame == 0:
        # Sharp flat floor flash + V-shaped lateral shock spikes
        cv.ellipse(cx, fy - 2, 26, 6.5, E_DEEP)
        cv.ellipse(cx, fy - 2, 22, 5.0, E_MID)
        cv.ellipse(cx, fy - 2, 15, 3.5, E_BRIGHT)
        cv.ellipse(cx, fy - 2, 9, 2.2, E_CORE)
        for ang in (-0.25, -0.58, -1.05, -1.57, -2.09, -2.56, -2.89):
            L = 24.0 if abs(ang + 1.57) > 0.7 else 16.0
            cv.spike(cx, fy - 3, ang, L, 2.6, E_DEEP)
            cv.spike(cx, fy - 3, ang, L - 2.5, 1.7, E_MID)
            cv.spike(cx, fy - 3, ang, max(3.0, L - 6.0), 1.0, E_BRIGHT)
    elif frame == 1:
        # Wide billowing upward-curving shockwave splash + radiating sparks
        for side in (-1, 1):
            for k, (ox, oy, r) in enumerate([(14, -5, 8.5), (24, -10, 7.2), (31, -15, 5.2)]):
                cv.circle(cx + side * ox, fy + oy, r + 1.2, E_DEEP)
                cv.circle(cx + side * ox, fy + oy, r, E_MID)
                cv.circle(cx + side * (ox - 1.5), fy + oy + 1.2, r * 0.62, E_BRIGHT)
            cv.spike(cx + side * 10, fy - 4, -0.45 if side > 0 else -(math.pi - 0.45), 25.0, 2.5, E_MID)
            cv.spike(cx + side * 8, fy - 6, -0.82 if side > 0 else -(math.pi - 0.82), 20.0, 1.8, E_BRIGHT)
        cv.ellipse(cx, fy - 2, 22, 4.5, E_BRIGHT)
        cv.ellipse(cx, fy - 2, 13, 2.5, E_CORE)
        # Clear below floor line
        for y in range(40, 44):
            for x in range(80):
                cv.px[y][x] = TRANSP
    else:
        # Fading ground sparks & lateral wisps
        for side in (-1, 1):
            for ox, oy, col in [(22, -6, E_MID), (31, -13, E_BRIGHT), (36, -20, E_DEEP), (14, -16, E_MID), (27, -24, E_BRIGHT)]:
                cv.spark(cx + side * ox, fy + oy, col, 2 if col == E_MID else 1)
            cv.spike(cx + side * 24, fy - 5, -0.22 if side > 0 else -(math.pi - 0.22), 11.0, 1.4, E_DEEP)
    return cv.to_image()


# ============================================================
# TIER 4G: FLOOR DUST PUFF (3 frames, 32x28, neutral warm-gray dust)
# ============================================================
def make_dust_puff(frame):
    cv = PixCanvas(32, 28)
    cx, cy = 15.5, 16.5
    if frame == 0:
        puffs = [(-5, 3, 5.5), (5, 3, 5.5), (0, -1, 6.5)]
    elif frame == 1:
        puffs = [(-8, 2, 6.5), (8, 2, 6.2), (-2, -4, 7.2), (4, -3, 6.0)]
    else:
        puffs = [(-10, 0, 4.8), (10, -1, 4.5), (-3, -6, 5.2), (5, -5, 4.2)]
    for px, py, pr in puffs:
        cv.circle(cx + px, cy + py + 1.0, pr, D_SHAD)
    for px, py, pr in puffs:
        cv.circle(cx + px, cy + py, pr * 0.88, D_MID)
    for px, py, pr in puffs:
        cv.circle(cx + px - 1.2, cy + py - 1.4, pr * 0.52, D_HI)
    return cv.to_image()


def build_sheet():
    rows = [
        ("light_hit",     [make_light_hit(i) for i in range(3)],     False),
        ("finisher_ring", [make_finisher_ring(i) for i in range(3)], False),
        ("power_splash",  [make_power_splash(i) for i in range(4)],  True),
        ("muzzle_flare",  [make_muzzle_flare(i) for i in range(2)],  True),
        ("beam_shaft",    [make_beam_shaft(i) for i in range(2)],    True),
        ("crimson_wave",  [make_crimson_wave(i) for i in range(3)],  True),
        ("impact_wrap",   [make_impact_wrap(i) for i in range(3)],   True),
        ("impact_dome",   [make_impact_dome(i) for i in range(3)],   True),
        ("ground_crash",  [make_ground_crash(i) for i in range(3)],  True),
        ("dust_puff",     [make_dust_puff(i) for i in range(3)],     False),
    ]

    pad = 2
    row_widths = [sum(im.width + pad for im in frames) + pad for _, frames, _ in rows]
    sheet_w = max(row_widths)
    sheet_h = sum(max(im.height for im in frames) + pad for _, frames, _ in rows) + pad

    sheet = Image.new("RGBA", (sheet_w, sheet_h), TRANSP)
    meta = {"sheetW": sheet_w, "sheetH": sheet_h, "anims": {}}

    y = pad
    total_frames = 0
    for name, frames, swappable in rows:
        x = pad
        rh = max(im.height for im in frames)
        boxes = []
        for im in frames:
            sheet.paste(im, (x, y))
            boxes.append([x, y, im.width, im.height])
            x += im.width + pad
            total_frames += 1
        meta["anims"][name] = {"swappable": swappable, "frames": boxes}
        y += rh + pad

    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    assets_dir = os.path.join(repo_root, "assets")
    os.makedirs(assets_dir, exist_ok=True)
    out_png = os.path.join(assets_dir, "kitsune_vfx_sheet.png")
    sheet.save(out_png, "PNG", optimize=True)

    # Verify strict palette / zero anti-aliasing / zero black outlines
    allowed = {
        TRANSP, E_CORE, E_BRIGHT, E_MID, E_DEEP,
        G_CORE, G_BRIGHT, G_MID, G_DEEP,
        D_HI, D_MID, D_SHAD,
    }
    bad = 0
    for p in sheet.getdata():
        if p not in allowed:
            bad += 1
    assert bad == 0, f"Found {bad} off-palette or anti-aliased pixels!"

    if "--preview" in sys.argv:
        bg = Image.new("RGBA", (sheet_w, sheet_h), (18, 16, 28, 255))
        bg.alpha_composite(sheet)
        prev = bg.resize((sheet_w * 3, sheet_h * 3), Image.NEAREST)
        prev.save("/tmp/vfx_sheet_preview_3x.png", "PNG")

    print(f"Wrote {out_png} ({sheet_w}x{sheet_h}, {total_frames} frames, 0 off-palette pixels)")
    print("META_JSON:" + json.dumps(meta))


if __name__ == "__main__":
    build_sheet()
