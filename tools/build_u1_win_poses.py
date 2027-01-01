#!/usr/bin/env python3
"""Build hand-drawn front/back win poses for Ryo and Aoi.

Every frame starts from the real overworld front (row 0) or back (row 3) sprite
pixels and replaces only the moving arm, hand, sword/saya, or hair with
code-painted SVG using colors sampled from the sprites and matching ink weight.
"""
import base64
import io
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

# Sampled palettes from world/ryo_walk.webp, world/aoi_walk.webp, world/aoi_rdy.webp
RYO = dict(
    ink='#100f18',
    j_base='#211f2b',
    j_dark='#15131f',
    j_hi='#343240',
    shirt='#c32932',
    skin='#eab995',
    skin_sh='#c8916c',
    hair='#16151c',
    btn='#e4c456',
)

AOI = dict(
    ink='#121018',
    g_base='#2e4a3c',
    g_dark='#223429',
    g_hi='#3e5e4e',
    white='#e8eee9',
    belt='#563d2d',
    gold='#d8b24c',
    skin='#f0c3a5',
    skin_sh='#cf9a7c',
    hair='#17151f',
    hair_hi='#322f3e',
    blade='#dff1ff',
    blade_ed='#8fc2eb',
    saya='#1a1620',
    saya_hi='#302b3a',
)

cache = {}
def crop_inner(hero, sheet, row, col):
    key = (hero, sheet, row, col)
    if key in cache:
        return cache[key].copy()
    im = Image.open(ROOT / 'world' / f'{hero}_{sheet}.webp').convert('RGBA')
    cols = 4 if sheet == 'rdy' else (8 if hero == 'ryo' else 12)
    cw, ch = im.width / cols, im.height / 4
    box = tuple(round(v) for v in (
        (col + 8/208) * cw, (row + 8/272) * ch,
        (col + 200/208) * cw, (row + 264/272) * ch))
    res = im.crop(box).resize((192, 256), Image.Resampling.LANCZOS)
    cache[key] = res
    return res.copy()

def erase_polys(im, polys):
    """Erase specified polygon regions (in 192x256 coords) to transparent."""
    mask = Image.new('L', im.size, 255)
    dr = ImageDraw.Draw(mask)
    for poly in polys:
        dr.polygon(poly, fill=0)
    r, g, b, a = im.split()
    a = Image.composite(a, Image.new('L', im.size, 0), mask)
    return Image.merge('RGBA', (r, g, b, a))

def shift_head(im, dx=0, dy=0, head_bottom=64):
    """Gently shift the head region (above head_bottom) by (dx, dy) for bow/exhale."""
    if dx == 0 and dy == 0:
        return im
    out = im.copy()
    head = im.crop((0, 0, 192, head_bottom))
    dr = ImageDraw.Draw(out)
    dr.rectangle((0, 0, 192, head_bottom - 4), fill=(0, 0, 0, 0))
    out.alpha_composite(head, (dx, dy))
    return out

def to_data_uri(im):
    buf = io.BytesIO()
    im.save(buf, format='PNG')
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

# ---- SVG drawing helpers (192x256 viewBox, stroke=2.5 matches sprite outline) ----

def svg_sleeve_arm(x0, y0, xm, ym, x1, y1, pal_base, pal_hi, pal_dark, ink, w0=13.5, w1=10.0, show_cuff=True):
    """Code-painted 2-segment sleeve (shoulder -> elbow -> wrist) with highlight & outline."""
    cuff = f'<circle cx="{x1}" cy="{y1}" r="{w1*0.5}" fill="{pal_dark}" stroke="{ink}" stroke-width="2.0"/>' if show_cuff else ''
    return f'''
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="M {x0} {y0} L {xm} {ym} L {x1} {y1}" fill="none" stroke="{ink}" stroke-width="{w0+4.6}"/>
      <path d="M {x0} {y0} L {xm} {ym} L {x1} {y1}" fill="none" stroke="{pal_base}" stroke-width="{w0}"/>
      <path d="M {x0-1.5} {y0} L {xm-1.5} {ym} L {x1-1.2} {y1}" fill="none" stroke="{pal_hi}" stroke-width="2.5" opacity="0.85"/>
      <path d="M {x0+2.2} {y0+1} L {xm+2.0} {ym+1} L {x1+1.5} {y1}" fill="none" stroke="{pal_dark}" stroke-width="2.3" opacity="0.7"/>
      {cuff}
    </g>'''

def svg_fist(cx, cy, skin, shade, ink, r=6.0):
    return f'''
    <g>
      <ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r*0.92}" fill="{skin}" stroke="{ink}" stroke-width="2.3"/>
      <path d="M {cx-r*0.5} {cy+1} Q {cx} {cy+r*0.55} {cx+r*0.5} {cy+1}" fill="none" stroke="{shade}" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="{cx-2}" y1="{cy-1.5}" x2="{cx-2}" y2="{cy+2}" stroke="{ink}" stroke-width="1.2" opacity="0.65"/>
      <line x1="{cx+1.5}" y1="{cy-1.5}" x2="{cx+1.5}" y2="{cy+2}" stroke="{ink}" stroke-width="1.2" opacity="0.65"/>
    </g>'''

def svg_point_hand(cx, cy, dx, dy, skin, shade, ink):
    tx, ty = cx + dx * 10.5, cy + dy * 10.5
    return f'''
    <g stroke-linecap="round" stroke-linejoin="round">
      <line x1="{cx}" y1="{cy}" x2="{tx}" y2="{ty}" stroke="{ink}" stroke-width="6.8"/>
      <line x1="{cx}" y1="{cy}" x2="{tx}" y2="{ty}" stroke="{skin}" stroke-width="3.2"/>
      <circle cx="{cx}" cy="{cy}" r="5.3" fill="{skin}" stroke="{ink}" stroke-width="2.2"/>
      <path d="M {cx-2} {cy+1.5} Q {cx} {cy+3.5} {cx+2.5} {cy+1.5}" fill="none" stroke="{shade}" stroke-width="1.4"/>
    </g>'''

def svg_open_hand(cx, cy, skin, shade, ink, rx=5.5, ry=4.8, angle=0):
    return f'''
    <g transform="rotate({angle} {cx} {cy})">
      <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{skin}" stroke="{ink}" stroke-width="2.2"/>
      <path d="M {cx-rx*0.4} {cy+1} Q {cx} {cy+ry*0.55} {cx+rx*0.45} {cy+1}" fill="none" stroke="{shade}" stroke-width="1.3" stroke-linecap="round"/>
    </g>'''

def ryo_left_torso_patch():
    return f'''
    <g>
      <path d="M 73 67 L 80 67 L 80 138 L 73 138 Z" fill="{RYO['j_base']}"/>
      <line x1="76.5" y1="69" x2="76.5" y2="136" stroke="{RYO['j_hi']}" stroke-width="2.0" opacity="0.8"/>
      <line x1="73" y1="67" x2="73" y2="138" stroke="{RYO['ink']}" stroke-width="2.5"/>
    </g>'''

def ryo_right_torso_patch():
    return f'''
    <g>
      <path d="M 113 67 L 120 67 L 120 138 L 113 138 Z" fill="{RYO['j_base']}"/>
      <line x1="116" y1="69" x2="116" y2="136" stroke="{RYO['j_hi']}" stroke-width="2.0" opacity="0.8"/>
      <line x1="120" y1="67" x2="120" y2="138" stroke="{RYO['ink']}" stroke-width="2.5"/>
    </g>'''

def ryo_back_torso_edges():
    return f'''
    <g>
      <path d="M 70 67 L 76 67 L 76 158 L 70 158 Z" fill="{RYO['j_base']}"/>
      <line x1="70.5" y1="67" x2="70.5" y2="158" stroke="{RYO['ink']}" stroke-width="2.5"/>
      <path d="M 113 67 L 119 67 L 119 158 L 113 158 Z" fill="{RYO['j_base']}"/>
      <line x1="118.5" y1="67" x2="118.5" y2="158" stroke="{RYO['ink']}" stroke-width="2.5"/>
    </g>'''

def aoi_left_torso_patch():
    """Patch Aoi's viewer-left torso, belt, and upper skirt edge where original hanging hand sat."""
    return f'''
    <g>
      <path d="M 77 77 L 83 77 L 83 128 L 77 128 Z" fill="{AOI['g_base']}"/>
      <path d="M 77 127 L 85 127 L 85 133 L 76 133 Z" fill="{AOI['belt']}" stroke="{AOI['ink']}" stroke-width="1.5"/>
      <path d="M 76 133 L 85 133 L 84 152 L 73 152 Z" fill="{AOI['g_base']}"/>
      <line x1="80.5" y1="134" x2="79" y2="152" stroke="{AOI['g_dark']}" stroke-width="1.6"/>
      <line x1="77" y1="77" x2="76" y2="133" stroke="{AOI['ink']}" stroke-width="2.4"/>
      <line x1="76" y1="133" x2="73" y2="152" stroke="{AOI['ink']}" stroke-width="2.4"/>
    </g>'''

def aoi_right_torso_patch():
    """Patch Aoi's viewer-right torso, belt, and upper skirt edge where original hanging hand sat."""
    return f'''
    <g>
      <path d="M 109 77 L 115 77 L 115 128 L 109 128 Z" fill="{AOI['g_base']}"/>
      <path d="M 109 127 L 117 127 L 117 133 L 109 133 Z" fill="{AOI['belt']}" stroke="{AOI['ink']}" stroke-width="1.5"/>
      <path d="M 111 133 L 117 133 L 122 156 L 111 156 Z" fill="{AOI['g_base']}"/>
      <line x1="115" y1="134" x2="117" y2="156" stroke="{AOI['g_dark']}" stroke-width="1.6"/>
      <line x1="115" y1="77" x2="116.5" y2="133" stroke="{AOI['ink']}" stroke-width="2.4"/>
      <line x1="116.5" y1="133" x2="122" y2="156" stroke="{AOI['ink']}" stroke-width="2.4"/>
    </g>'''

def aoi_back_patch(include_right_edge=True):
    """Clean back sailor uniform behind Aoi's ponytail + right torso/belt edge."""
    right_part = f'''
      <path d="M 109 75 L 115 75 L 116 128 L 109 128 Z" fill="{AOI['g_base']}"/>
      <path d="M 109 127 L 117 127 L 117 133 L 109 133 Z" fill="{AOI['belt']}" stroke="{AOI['ink']}" stroke-width="1.4"/>
      <path d="M 111 133 L 117 133 L 122 154 L 111 154 Z" fill="{AOI['g_base']}"/>
      <line x1="115" y1="134" x2="117" y2="154" stroke="{AOI['g_dark']}" stroke-width="1.5"/>
      <line x1="115" y1="75" x2="116.5" y2="133" stroke="{AOI['ink']}" stroke-width="2.4"/>
      <line x1="116.5" y1="133" x2="122" y2="154" stroke="{AOI['ink']}" stroke-width="2.4"/>''' if include_right_edge else ''
    return f'''
    <g>
      <path d="M 81 74 L 111 74 L 112 128 L 80 128 Z" fill="{AOI['g_base']}"/>
      <path d="M 80 127 L 112 127 L 112 133 L 80 133 Z" fill="{AOI['belt']}" stroke="{AOI['ink']}" stroke-width="1.4"/>
      <rect x="81" y="102" width="30" height="3.2" fill="{AOI['white']}"/>
      <line x1="81" y1="101.5" x2="111" y2="101.5" stroke="{AOI['ink']}" stroke-width="1.2"/>
      <line x1="81" y1="105.5" x2="111" y2="105.5" stroke="{AOI['ink']}" stroke-width="1.2"/>
      {right_part}
    </g>'''

def aoi_saya_front():
    return f'''
    <g stroke-linecap="round" stroke-linejoin="round">
      <line x1="110" y1="131" x2="127" y2="181" stroke="{AOI['ink']}" stroke-width="10.2"/>
      <line x1="110" y1="131" x2="127" y2="181" stroke="{AOI['saya']}" stroke-width="6.0"/>
      <line x1="109" y1="132" x2="126" y2="180" stroke="{AOI['saya_hi']}" stroke-width="1.8"/>
      <line x1="108.5" y1="129.5" x2="112.5" y2="132.5" stroke="{AOI['gold']}" stroke-width="3.4"/>
      <circle cx="127" cy="181" r="3.1" fill="{AOI['gold']}" stroke="{AOI['ink']}" stroke-width="1.6"/>
    </g>'''

def aoi_katana(hx, hy, bx, by, show_hilt=True, draw_blade=True):
    dx, dy = bx - hx, by - hy
    L = max(1.0, math.hypot(dx, dy))
    ux, uy = dx / L, dy / L
    px, py = -uy, ux
    t1x, t1y = hx + px * 5.2, hy + py * 5.2
    t2x, t2y = hx - px * 5.2, hy - py * 5.2
    gx, gy = hx - ux * 10.5, hy - uy * 10.5
    blade_svg = ''
    if draw_blade:
        blade_svg = f'''
      <line x1="{hx:.1f}" y1="{hy:.1f}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{AOI['ink']}" stroke-width="7.0" stroke-linecap="round"/>
      <line x1="{hx:.1f}" y1="{hy:.1f}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{AOI['blade_ed']}" stroke-width="3.8" stroke-linecap="round"/>
      <line x1="{hx:.1f}" y1="{hy:.1f}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{AOI['blade']}" stroke-width="2.1" stroke-linecap="round"/>'''
    hilt_svg = ''
    if show_hilt:
        hilt_svg = f'''
      <line x1="{gx:.1f}" y1="{gy:.1f}" x2="{hx:.1f}" y2="{hy:.1f}" stroke="{AOI['ink']}" stroke-width="6.8" stroke-linecap="round"/>
      <line x1="{gx:.1f}" y1="{gy:.1f}" x2="{hx:.1f}" y2="{hy:.1f}" stroke="{AOI['saya']}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="{t1x:.1f}" y1="{t1y:.1f}" x2="{t2x:.1f}" y2="{t2y:.1f}" stroke="{AOI['ink']}" stroke-width="4.8" stroke-linecap="round"/>
      <line x1="{t1x:.1f}" y1="{t1y:.1f}" x2="{t2x:.1f}" y2="{t2y:.1f}" stroke="{AOI['gold']}" stroke-width="2.4" stroke-linecap="round"/>'''
    return f'<g>{blade_svg}{hilt_svg}</g>'

# Precise arm/hair erase polygons (leaving head, neck, and skirt 100% intact!)
RYO_F_LARM = [(55, 58), (79, 58), (79, 67), (75, 67), (75, 136), (55, 136)]
RYO_F_RARM = [(113, 58), (138, 58), (138, 136), (117, 136), (117, 67), (113, 67)]
RYO_B_LARMS = [
    [(54, 58), (77, 58), (77, 67), (73, 67), (73, 136), (54, 136)],
    [(112, 58), (136, 58), (136, 136), (116, 136), (116, 67), (112, 67)],
]
AOI_F_LARM = [(60, 72), (79, 72), (79, 131), (74, 150), (60, 150)]
AOI_F_RARM = [(113, 72), (134, 72), (134, 154), (122, 154), (116, 132), (113, 131)]
AOI_B_RARM = [(113, 72), (134, 72), (134, 154), (122, 154), (116, 132), (113, 130)]
AOI_B_PONY = [(82, 74), (103, 74), (103, 99), (82, 99)]


def build_ryo_frames():
    rf = crop_inner('ryo', 'walk', 0, 2)
    rb = crop_inner('ryo', 'walk', 3, 2)
    specs = []

    # Row 0: Settle - Fist shake (FRONT)
    row0 = []
    b0 = erase_polys(rf, [RYO_F_LARM])
    s0 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 63, 100, 56, 86, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(55, 83, RYO['skin'], RYO['skin_sh'], RYO['ink'], 6.2)
    row0.append((b0, s0))

    b1 = erase_polys(rf, [RYO_F_LARM])
    s1 = ryo_left_torso_patch() + svg_sleeve_arm(71, 75, 62, 103, 51, 98, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(49, 98, RYO['skin'], RYO['skin_sh'], RYO['ink'], 6.2) + '''
      <path d="M 43 84 Q 38 92 41 101" fill="none" stroke="#fff6e6" stroke-width="2.0" stroke-linecap="round" opacity="0.85"/>
      <path d="M 47 80 Q 43 86 45 92" fill="none" stroke="#fff6e6" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>'''
    row0.append((b1, s1))

    b2 = erase_polys(rf, [RYO_F_LARM])
    s2 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 63, 99, 57, 84, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(56, 81, RYO['skin'], RYO['skin_sh'], RYO['ink'], 6.2) + '''
      <path d="M 44 96 Q 42 88 47 81" fill="none" stroke="#fff6e6" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>'''
    row0.append((b2, s2))

    b3 = erase_polys(rf, [RYO_F_LARM])
    s3 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 67, 102, 66, 122, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(66, 127, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.8)
    row0.append((b3, s3))
    specs.append(dict(
        label='Ryo - Settle', facing='FRONT (toward camera)',
        src='Base: ryo_walk.webp r0 c2 + hand-drawn right arm & fist shake',
        frames=row0))

    # Row 1: Grade S - Turns his back to camera and puts hands in pockets (FRONT -> BACK)
    row1 = []
    b0 = erase_polys(rf, [RYO_F_LARM, RYO_F_RARM])
    s0 = (ryo_left_torso_patch() + ryo_right_torso_patch()
          + svg_sleeve_arm(72, 74, 65, 102, 75, 123, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 9.0, False)
          + svg_sleeve_arm(121, 74, 128, 102, 118, 123, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 9.0, False)
          + f'<path d="M 73 118 L 80 128" stroke="{RYO["ink"]}" stroke-width="2.6" stroke-linecap="round"/>'
          + f'<path d="M 120 118 L 113 128" stroke="{RYO["ink"]}" stroke-width="2.6" stroke-linecap="round"/>')
    row1.append((b0, s0))

    b1 = erase_polys(rb, RYO_B_LARMS)
    s1 = (ryo_back_torso_edges()
          + svg_sleeve_arm(70, 74, 60, 103, 72, 124, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.5, False)
          + svg_sleeve_arm(119, 74, 129, 103, 117, 124, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.5, False)
          + f'<path d="M 70 118 L 77 129" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>'
          + f'<path d="M 119 118 L 112 129" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>')
    row1.append((b1, s1))

    b2 = erase_polys(rb, RYO_B_LARMS)
    s2 = (ryo_back_torso_edges()
          + svg_sleeve_arm(70, 75, 62, 105, 73, 127, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.5, False)
          + svg_sleeve_arm(119, 75, 127, 105, 116, 127, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.5, False)
          + f'<path d="M 70 121 L 78 133" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>'
          + f'<path d="M 119 121 L 111 133" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>')
    row1.append((b2, s2))

    b3 = shift_head(erase_polys(rb, RYO_B_LARMS), 0, 1, 62)
    s3 = (ryo_back_torso_edges()
          + svg_sleeve_arm(70, 76, 63, 106, 74, 128, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.2, False)
          + svg_sleeve_arm(119, 76, 126, 106, 115, 128, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 13.0, 8.2, False)
          + f'<path d="M 70 122 L 78 134" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>'
          + f'<path d="M 119 122 L 111 134" stroke="{RYO["ink"]}" stroke-width="2.8" stroke-linecap="round"/>')
    row1.append((b3, s3))
    specs.append(dict(
        label='Ryo - S', facing='FRONT -> BACK (away)',
        src='Base: ryo_walk.webp r0 c2 -> r3 c2 + hands-in-pockets arms',
        frames=row1))

    # Row 2: Grade A - Points down at the enemy (FRONT)
    row2 = []
    b0 = erase_polys(rf, [RYO_F_LARM])
    s0 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 63, 100, 58, 112, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_open_hand(57, 117, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.2, 4.8, 25)
    row2.append((b0, s0))

    b1 = erase_polys(rf, [RYO_F_LARM])
    s1 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 60, 99, 49, 118, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_point_hand(47, 121, -0.55, 0.84, RYO['skin'], RYO['skin_sh'], RYO['ink'])
    row2.append((b1, s1))

    b2 = erase_polys(rf, [RYO_F_LARM])
    s2 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 59, 98, 46, 120, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_point_hand(44, 123, -0.52, 0.85, RYO['skin'], RYO['skin_sh'], RYO['ink'])
    row2.append((b2, s2))
    row2.append((b2.copy(), s2))
    specs.append(dict(
        label='Ryo - A', facing='FRONT (toward camera)',
        src='Base: ryo_walk.webp r0 c2 + controlled downward point',
        frames=row2))

    # Row 3: Grade B - Shakes out his fist and rolls a shoulder (FRONT)
    row3 = []
    b0 = erase_polys(rf, [RYO_F_LARM])
    s0 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 63, 100, 56, 90, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(54, 88, RYO['skin'], RYO['skin_sh'], RYO['ink'], 6.0)
    row3.append((b0, s0))

    b1 = shift_head(erase_polys(rf, [RYO_F_LARM, RYO_F_RARM]), -1, 0, 64)
    s1 = (ryo_left_torso_patch() + ryo_right_torso_patch()
          + svg_sleeve_arm(71, 75, 62, 104, 53, 110, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_fist(51, 113, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.8)
          + '''<path d="M 44 96 Q 41 105 44 112" fill="none" stroke="#fff6e6" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>'''
          + svg_sleeve_arm(122, 68, 126, 96, 124, 119, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_fist(124, 124, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6))
    row3.append((b1, s1))

    b2 = erase_polys(rf, [RYO_F_LARM, RYO_F_RARM])
    s2 = (ryo_left_torso_patch() + ryo_right_torso_patch()
          + svg_sleeve_arm(71, 74, 66, 102, 64, 121, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_fist(64, 126, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
          + svg_sleeve_arm(121, 71, 127, 99, 124, 122, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_fist(124, 127, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
          + '''<path d="M 122 61 Q 133 63 134 73" fill="none" stroke="#fff6e6" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>''')
    row3.append((b2, s2))

    b3 = erase_polys(rf, [RYO_F_LARM])
    s3 = ryo_left_torso_patch() + svg_sleeve_arm(71, 74, 68, 102, 68, 122, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(68, 127, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
    row3.append((b3, s3))
    specs.append(dict(
        label='Ryo - B', facing='FRONT (toward camera)',
        src='Base: ryo_walk.webp r0 c2 + fist shake & shoulder roll',
        frames=row3))

    # Row 4: Grade C - Wipes his mouth, winded (FRONT)
    row4 = []
    b0 = shift_head(erase_polys(rf, [RYO_F_LARM]), 0, 2, 64)
    s0 = ryo_left_torso_patch() + svg_sleeve_arm(71, 75, 62, 95, 79, 73, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']) + svg_fist(83, 69, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
    row4.append((b0, s0))

    b1 = shift_head(erase_polys(rf, [RYO_F_LARM]), 0, 2, 64)
    s1 = ryo_left_torso_patch() + svg_sleeve_arm(71, 75, 61, 86, 91, 56, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 12.8, 9.5) + svg_fist(96, 54, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
    row4.append((b1, s1))

    b2 = shift_head(erase_polys(rf, [RYO_F_LARM]), 0, 3, 64)
    s2 = (ryo_left_torso_patch()
          + svg_sleeve_arm(71, 76, 63, 89, 98, 59, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'], 12.8, 9.5)
          + svg_fist(103, 57, RYO['skin'], RYO['skin_sh'], RYO['ink'], 5.6)
          + '''<path d="M 111 55 Q 119 53 122 48" fill="none" stroke="#e8eef6" stroke-width="2.0" stroke-linecap="round" opacity="0.8"/>
               <circle cx="124" cy="46" r="2.2" fill="#e8eef6" opacity="0.7"/>''')
    row4.append((b2, s2))

    b3 = shift_head(erase_polys(rf, [RYO_F_LARM, RYO_F_RARM]), 0, 4, 64)
    s3 = (ryo_left_torso_patch() + ryo_right_torso_patch()
          + svg_sleeve_arm(71, 77, 66, 106, 67, 128, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_open_hand(67, 134, RYO['skin'], RYO['skin_sh'], RYO['ink'], 4.8, 5.4, 8)
          + svg_sleeve_arm(121, 77, 126, 106, 125, 128, RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink'])
          + svg_open_hand(125, 134, RYO['skin'], RYO['skin_sh'], RYO['ink'], 4.8, 5.4, -8))
    row4.append((b3, s3))
    specs.append(dict(
        label='Ryo - C', facing='FRONT (toward camera)',
        src='Base: ryo_walk.webp r0 c2 + mouth wipe & winded slump',
        frames=row4))

    return specs


def build_aoi_frames():
    af = crop_inner('aoi', 'walk', 0, 5)
    ab = crop_inner('aoi', 'walk', 3, 5)
    ar0 = crop_inner('aoi', 'rdy', 0, 0)
    ar2 = crop_inner('aoi', 'rdy', 0, 2)
    specs = []

    # Row 0: Settle - Sword flick then sheathe (FRONT, blade going into saya)
    row0 = []
    b0 = erase_polys(af, [AOI_F_LARM, AOI_F_RARM])
    s0 = (aoi_left_torso_patch() + aoi_right_torso_patch() + aoi_saya_front()
          + aoi_katana(55, 113, 27, 141, True, True)
          + '''<path d="M 24 123 Q 19 135 27 146" fill="none" stroke="#dff1ff" stroke-width="2.1" stroke-linecap="round" opacity="0.9"/>'''
          + svg_sleeve_arm(74, 82, 65, 103, 56, 112, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_fist(55, 113, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.1)
          + svg_sleeve_arm(116, 82, 121, 108, 112, 129, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(110, 131, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0, 4.4, -20))
    row0.append((b0, s0))

    b1 = erase_polys(af, [AOI_F_LARM, AOI_F_RARM])
    s1 = (aoi_left_torso_patch() + aoi_right_torso_patch() + aoi_saya_front()
          + aoi_katana(89, 103, 110, 131, True, True)
          + svg_sleeve_arm(74, 82, 72, 101, 86, 102, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_fist(88, 102, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.1)
          + svg_sleeve_arm(116, 82, 121, 108, 113, 129, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(111, 131, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0, 4.4, -20))
    row0.append((b1, s1))

    b2 = erase_polys(af, [AOI_F_LARM, AOI_F_RARM])
    s2 = (aoi_left_torso_patch() + aoi_right_torso_patch() + aoi_saya_front()
          + aoi_katana(104, 122, 110, 131, True, True)
          + svg_sleeve_arm(74, 82, 82, 108, 101, 120, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_fist(103, 121, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0)
          + svg_sleeve_arm(116, 82, 121, 108, 114, 130, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(112, 132, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.2, -20))
    row0.append((b2, s2))

    # f3 (HOLD): fully sheathed, crisp 4-point sparkle star at tsuba, calm poised stand
    b3 = erase_polys(af, [AOI_F_RARM])
    s3 = (aoi_right_torso_patch() + aoi_saya_front()
          + aoi_katana(109.5, 130, 111, 132, True, False)
          + '''<path d="M 109.5 123 L 110.8 128.2 L 116 129.5 L 110.8 130.8 L 109.5 136 L 108.2 130.8 L 103 129.5 L 108.2 128.2 Z" fill="#fffdf0" stroke="#e8c85a" stroke-width="0.9"/>'''
          + svg_sleeve_arm(116, 82, 120, 109, 118, 131, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(118, 136, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.8, 0))
    row0.append((b3, s3))
    specs.append(dict(
        label='Aoi - Settle', facing='FRONT (toward camera)',
        src='Base: aoi_walk.webp r0 c5 + sword flick & sheathe into saya',
        frames=row0))

    # Row 1: Grade S - Turns her back and flicks her hair (FRONT -> BACK)
    row1 = []
    row1.append((af.copy(), ''))

    b1 = erase_polys(ab, [AOI_B_RARM, AOI_B_PONY])
    s1 = (aoi_back_patch(True)
          + svg_sleeve_arm(116, 82, 128, 86, 109, 68, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.2, 8.8)
          + svg_open_hand(106, 66, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.4, -30)
          + f'''<path d="M 90 64 C 98 66, 111 69, 116 80 C 107 86, 95 84, 89 75 Z" fill="{AOI['hair']}" stroke="{AOI['ink']}" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M 94 68 Q 106 71 111 78" fill="none" stroke="{AOI['hair_hi']}" stroke-width="2.0" stroke-linecap="round"/>''')
    row1.append((b1, s1))

    b2 = erase_polys(ab, [AOI_B_RARM, AOI_B_PONY])
    s2 = (aoi_back_patch(True)
          + svg_sleeve_arm(116, 82, 130, 88, 128, 72, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.2, 8.8)
          + svg_open_hand(128, 69, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.2, -55)
          + f'''<path d="M 90 64 C 105 63, 124 68, 136 81 C 123 89, 103 85, 90 75 Z" fill="{AOI['hair']}" stroke="{AOI['ink']}" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M 97 68 Q 116 71 128 79" fill="none" stroke="{AOI['hair_hi']}" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M 118 63 Q 133 67 140 77" fill="none" stroke="#e8eee9" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>''')
    row1.append((b2, s2))

    b3 = erase_polys(ab, [AOI_B_PONY])
    s3 = (aoi_back_patch(False)
          + f'''<path d="M 88 64 C 95 69, 104 78, 102 96 C 93 95, 85 89, 85 75 Z" fill="{AOI['hair']}" stroke="{AOI['ink']}" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M 91 69 Q 96 80 96 91" fill="none" stroke="{AOI['hair_hi']}" stroke-width="2.0" stroke-linecap="round"/>''')
    row1.append((b3, s3))
    specs.append(dict(
        label='Aoi - S', facing='FRONT -> BACK (away)',
        src='Base: aoi_walk.webp r0 c5 -> r3 c5 + hair flick animation',
        frames=row1))

    # Row 2: Grade A - Brushes off her sleeve (FRONT)
    row2 = []
    b0 = shift_head(erase_polys(af, [AOI_F_LARM, AOI_F_RARM]), 0, 1, 72)
    s0 = (aoi_left_torso_patch() + aoi_right_torso_patch()
          + svg_sleeve_arm(116, 82, 120, 106, 108, 118, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(105, 120, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.4, 25)
          + svg_sleeve_arm(74, 82, 82, 102, 109, 96, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(113, 95, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0, 4.2, -15))
    row2.append((b0, s0))

    b1 = shift_head(erase_polys(af, [AOI_F_LARM, AOI_F_RARM]), 0, 1, 72)
    s1 = (aoi_left_torso_patch() + aoi_right_torso_patch()
          + svg_sleeve_arm(116, 82, 120, 106, 108, 119, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(105, 121, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.4, 25)
          + svg_sleeve_arm(74, 82, 84, 107, 112, 109, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(115, 110, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0, 4.2, 20)
          + '''<path d="M 124 102 L 132 108 M 125 111 L 133 116" stroke="#f0f4f2" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>''')
    row2.append((b1, s1))

    b2 = shift_head(erase_polys(af, [AOI_F_LARM, AOI_F_RARM]), 0, 1, 72)
    s2 = (aoi_left_torso_patch() + aoi_right_torso_patch()
          + svg_sleeve_arm(116, 82, 120, 108, 113, 125, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(112, 129, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.4, 10)
          + svg_sleeve_arm(74, 82, 82, 110, 103, 120, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(106, 122, AOI['skin'], AOI['skin_sh'], AOI['ink'], 4.8, 4.2, 35)
          + '''<circle cx="129" cy="118" r="1.8" fill="#f0f4f2" opacity="0.8"/><circle cx="134" cy="123" r="1.4" fill="#f0f4f2" opacity="0.65"/>''')
    row2.append((b2, s2))

    row2.append((shift_head(af, 0, 1, 72), ''))
    specs.append(dict(
        label='Aoi - A', facing='FRONT (toward camera)',
        src='Base: aoi_walk.webp r0 c5 + sleeve brush animation',
        frames=row2))

    # Row 3: Grade B - Lowers her guard into a stand (EXISTING, KEEP)
    specs.append(dict(
        label='Aoi - B', facing='FRONT (toward camera)',
        src='Existing: aoi_rdy.webp r0 c0, c2 -> aoi_walk.webp r0 c5',
        frames=[(ar0, ''), (ar2, ''), (af.copy(), ''), (af.copy(), '')]))

    # Row 4: Grade C - Steadies herself, hand on her side (FRONT)
    row4 = []
    b0 = shift_head(erase_polys(af, [AOI_F_LARM]), 0, 1, 72)
    s0 = aoi_left_torso_patch() + svg_sleeve_arm(74, 82, 64, 105, 76, 117, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0) + svg_open_hand(79, 118, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.0, 4.4, 10)
    row4.append((b0, s0))

    b1 = shift_head(erase_polys(af, [AOI_F_LARM]), 0, 2, 72)
    s1 = aoi_left_torso_patch() + svg_sleeve_arm(74, 83, 62, 108, 81, 118, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0) + svg_open_hand(85, 118, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.3, 4.5, 4)
    row4.append((b1, s1))

    b2 = shift_head(erase_polys(af, [AOI_F_LARM]), 0, 2, 72)
    s2 = (aoi_left_torso_patch()
          + svg_sleeve_arm(74, 83, 62, 108, 81, 118, AOI['g_base'], AOI['g_hi'], AOI['g_dark'], AOI['ink'], 11.5, 9.0)
          + svg_open_hand(85, 118, AOI['skin'], AOI['skin_sh'], AOI['ink'], 5.3, 4.5, 4)
          + '''<path d="M 103 65 Q 111 63 114 59" fill="none" stroke="#e8eef6" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>''')
    row4.append((b2, s2))
    row4.append((b1.copy(), s1))
    specs.append(dict(
        label='Aoi - C', facing='FRONT (toward camera)',
        src='Base: aoi_walk.webp r0 c5 + hand on side, steadying stance',
        frames=row4))

    return specs


def render_svgs(jobs):
    html_items = [(idx, to_data_uri(base_im), svg_inner) for idx, (base_im, svg_inner) in enumerate(jobs)]
    close_script = '</' + 'script>'
    html = (
        '<!doctype html><html><body style="margin:0;background:transparent">'
        '<canvas id="cv" width="192" height="256"></canvas>'
        '<script>'
        'window.renderOne = async function(uri, svgInner) {'
        '  const cv = document.getElementById("cv");'
        '  const ctx = cv.getContext("2d");'
        '  ctx.clearRect(0, 0, 192, 256);'
        '  const loadImg = (src) => new Promise((res, rej) => {'
        '    const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src;'
        '  });'
        '  const base = await loadImg(uri);'
        '  ctx.drawImage(base, 0, 0, 192, 256);'
        '  if (svgInner && svgInner.trim()) {'
        '    const svg = "<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"192\\" height=\\"256\\" viewBox=\\"0 0 192 256\\">" + svgInner + "</svg>";'
        '    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });'
        '    const url = URL.createObjectURL(blob);'
        '    try { const ov = await loadImg(url); ctx.drawImage(ov, 0, 0, 192, 256); } finally { URL.revokeObjectURL(url); }'
        '  }'
        '  return cv.toDataURL("image/png");'
        '};'
        + close_script + '</body></html>'
    )

    out = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/opt/google/chrome-159/chrome', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 200, 'height': 264})
        page.set_content(html)
        for idx, uri, svg_inner in html_items:
            data_url = page.evaluate('([u, s]) => window.renderOne(u, s)', [uri, svg_inner])
            raw = base64.b64decode(data_url.split(',', 1)[1])
            inner = Image.open(io.BytesIO(raw)).convert('RGBA')
            cell = Image.new('RGBA', (208, 272), (0, 0, 0, 0))
            cell.paste(inner, (8, 8))
            out.append(cell)
        browser.close()
    return out


def main():
    ryo_specs = build_ryo_frames()
    aoi_specs = build_aoi_frames()
    all_jobs = []
    for sp in ryo_specs:
        all_jobs.extend(sp['frames'])
    for sp in aoi_specs:
        all_jobs.extend(sp['frames'])

    rendered = render_svgs(all_jobs)
    ryo_cells = rendered[:20]
    aoi_cells = rendered[20:]

    for hero, cells in [('ryo', ryo_cells), ('aoi', aoi_cells)]:
        sheet = Image.new('RGBA', (832, 1360), (0, 0, 0, 0))
        for r in range(5):
            for c in range(4):
                sheet.paste(cells[r * 4 + c], (c * 208, r * 272))
        sheet.save(ROOT / 'world' / f'{hero}_u1win.webp', lossless=True, method=6)

    left, top, rh = 380, 96, 236
    panel = left + 4 * 168 + 14
    W = panel * 2
    H = top + 5 * rh + 40
    canvas = Image.new('RGB', (W, H), (239, 237, 231))
    d = ImageDraw.Draw(canvas)
    reg = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    bold = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    font = lambda n, b=False: ImageFont.truetype(bold if b else reg, n)

    d.text((24, 18), 'Hand-drawn Front/Back Win Poses - Ryo & Aoi', font=font(34, True), fill=(25, 28, 34))
    d.text((24, 62), '4 frames per pose (left to right, frame 4 held). Built directly on real front/back sprite pixels with sampled colors.',
           font=font(19), fill=(55, 60, 70))

    def wrap(text, fnt, width):
        lines, line = [], ''
        for word in text.split():
            t = (line + ' ' + word).strip()
            if d.textlength(t, font=fnt) <= width:
                line = t
            else:
                if line:
                    lines.append(line)
                line = word
        if line:
            lines.append(line)
        return lines

    for hi, (specs, cells) in enumerate([(ryo_specs, ryo_cells), (aoi_specs, aoi_cells)]):
        for row, sp in enumerate(specs):
            x0, y0 = hi * panel, top + row * rh
            d.rectangle((x0 + 10, y0 + 4, x0 + panel - 10, y0 + rh - 5), fill=(250, 249, 245), outline=(211, 208, 200))
            y = y0 + 16
            d.text((x0 + 24, y), sp['label'], font=font(27, True), fill=(25, 28, 34))
            y += 38
            col = (35, 80, 135) if 'BACK' in sp['facing'] else (35, 105, 65)
            d.text((x0 + 24, y), sp['facing'], font=font(18, True), fill=col)
            y += 30
            for line in wrap(sp['src'], font(16), left - 40):
                d.text((x0 + 24, y), line, font=font(16), fill=(60, 64, 72))
                y += 22
            for c in range(4):
                cell = cells[row * 4 + c]
                inner = cell.crop((8, 8, 200, 264)).resize((156, 208), Image.Resampling.LANCZOS)
                x = x0 + left + c * 168
                d.rectangle((x, y0 + 10, x + 162, y0 + rh - 10), fill=(190, 192, 196))
                canvas.paste(inner, (x + 3, y0 + 14), inner)
                tag = '4 (HOLD)' if c == 3 else str(c + 1)
                d.text((x + 6, y0 + 12), tag, font=font(14, True), fill=(25, 28, 34))

    canvas.save(ROOT / 'proof' / 'win' / 'early' / 'pose_sheet.png')
    print('Wrote polished sheets & pose_sheet.png')

if __name__ == '__main__':
    main()
