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



# ---- Jan 1, 2027 revisions: Ryo S, Ryo A, Aoi B, Aoi C ----
import numpy as np

_rev_id = 0

def rev_img(im):
    return f'<image width="192" height="256" href="{to_data_uri(im)}"/>'

def rev_split(im, pts):
    return ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts)

def rev_path(pts, close=True):
    return 'M ' + ' L '.join(f'{x:.2f} {y:.2f}' for x, y in pts) + (' Z' if close else '')

def rev_sleeve(s, e, w, hero='ryo'):
    """Tapered cloth sleeve with a curved elbow, cuff and folded shading."""
    global _rev_id
    _rev_id += 1
    cid = f'rev-sleeve-{_rev_id}'
    if hero == 'ryo':
        base, hi, dark, ink = RYO['j_base'], RYO['j_hi'], RYO['j_dark'], RYO['ink']
        widths = (16.0, 13.4, 9.6)
    else:
        base, hi, dark, ink = REV_AOI['base'], REV_AOI['hi'], REV_AOI['dark'], AOI['ink']
        widths = (13.0, 11.3, 8.2)

    def mix(a, b, t):
        return (a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t)

    # Rounded elbow: straight-ish upper sleeve and forearm joined by a short curve.
    p = mix(e, s, .28)
    q = mix(e, w, .28)
    center = []
    for t in np.linspace(0, 1, 8, endpoint=False):
        center.append(mix(s, p, float(t)))
    for t in np.linspace(0, 1, 7, endpoint=False):
        center.append(mix(mix(p, e, float(t)), mix(e, q, float(t)), float(t)))
    for t in np.linspace(0, 1, 8):
        center.append(mix(q, w, float(t)))

    left, right, inner_l, inner_r, normals = [], [], [], [], []
    n = len(center)
    for i, c in enumerate(center):
        a, b = center[max(0, i-1)], center[min(n-1, i+1)]
        dx, dy = b[0]-a[0], b[1]-a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy/l, dx/l
        t = i/(n-1)
        ww = widths[0] + (widths[1]-widths[0])*(t/.5) if t <= .5 else widths[1] + (widths[2]-widths[1])*((t-.5)/.5)
        # Slight fullness above the elbow and a softly gathered cuff.
        ww += .8*math.sin(math.pi*t)
        normals.append((nx, ny))
        left.append((c[0]+nx*ww/2, c[1]+ny*ww/2))
        right.append((c[0]-nx*ww/2, c[1]-ny*ww/2))
        inner_l.append((c[0]+nx*ww*.24, c[1]+ny*ww*.24))
        inner_r.append((c[0]-nx*ww*.20, c[1]-ny*ww*.20))

    # Rounded shoulder cap joining the two sides of the sleeve.
    dx, dy = center[0][0]-center[1][0], center[0][1]-center[1][1]
    dl = math.hypot(dx, dy) or 1.0
    back = (dx/dl, dy/dl)
    across0 = ((left[0][0]-right[0][0])/2, (left[0][1]-right[0][1])/2)
    cap = []
    for k in range(1, 12):
        ang = math.pi*k/12
        cap.append((
            s[0] - across0[0]*math.cos(ang) + back[0]*math.sin(ang)*widths[0]/2,
            s[1] - across0[1]*math.cos(ang) + back[1]*math.sin(ang)*widths[0]/2))
    outline = left + list(reversed(right)) + cap

    d = rev_path(outline)
    shade = rev_path(right + list(reversed(inner_r)))
    light = rev_path(inner_l[2:9], False)
    light2 = rev_path(inner_l[15:19], False)

    def across(i, f0, f1, shift=0):
        c = center[i]; nx, ny = normals[i]
        tx2, ty2 = ny, -nx
        return [
            (c[0]+nx*f0+tx2*shift, c[1]+ny*f0+ty2*shift),
            (c[0]+nx*(f0+f1)/2+tx2*(shift+1.8), c[1]+ny*(f0+f1)/2+ty2*(shift+1.8)),
            (c[0]+nx*f1+tx2*shift, c[1]+ny*f1+ty2*shift)]

    cuff = rev_path(across(20, -8, 8), False)
    folds = ''
    for i, f0, f1 in [(11, -7, 2), (14, -2, 6), (17, -6, 0)]:
        folds += f'<path d="{rev_path(across(i,f0,f1),False)}" fill="none" stroke="{dark}" stroke-width="1.5" stroke-linecap="round"/>'
    return f'''<g>
      <defs><clipPath id="{cid}"><path d="{d}"/></clipPath></defs>
      <path d="{d}" fill="{base}"/>
      <g clip-path="url(#{cid})">
        <path d="{shade}" fill="{dark}"/>
        <path d="{light}" fill="none" stroke="{hi}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="{light2}" fill="none" stroke="{hi}" stroke-width="1.8" stroke-linecap="round"/>
        {folds}
        <path d="{cuff}" fill="none" stroke="{ink}" stroke-width="1.6"/>
      </g>
      <path d="{d}" fill="none" stroke="{ink}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>'''

# Colors sampled directly from Aoi's front sprite.
REV_AOI = dict(base='#2e4a3c', hi='#3e5e4e', dark='#223429',
               gold='#c0a376', blue='#8fc2eb')

def rev_hand(c, toward, hero='aoi', kind='open'):
    """Shaped palm and fingers; local +y follows the direction from the wrist."""
    pal = RYO if hero == 'ryo' else AOI
    skin, shade, ink = pal['skin'], pal['skin_sh'], pal['ink']
    dx, dy = c[0]-toward[0], c[1]-toward[1]
    angle = math.degrees(math.atan2(-dx, dy))
    if kind == 'point':
        shape = ('M -3.4 -4.2 C -5.2 -2.7 -5.5 1.2 -4.2 3.2 '
                 'C -3.2 4.7 -1.7 4.6 -1.0 3.5 L -.8 11.7 '
                 'C -.5 13.5 1.7 13.5 2.0 11.7 L 2.3 3.8 '
                 'C 5.1 4.0 5.7 1.2 4.8 -1.0 '
                 'C 4.4 -3.5 3.6 -4.4 2.7 -4.6 Z')
        detail = 'M -4.1 .3 Q -1.3 1.5 1.8 .1 M -3.5 2.7 Q -1 3.5 1.8 2.2 M 4.1 -2.5 Q 1.8 -3.4 .3 -1.0'
    elif kind == 'grip':
        shape = ('M -3.5 -4.5 C -5.3 -3 -5.7 1.7 -4.1 3.8 '
                 'C -2.6 5.4 2.8 5.2 4.2 3.3 C 5.5 1.4 5.2 -2.8 3.5 -4.4 '
                 'C 1.4 -5.2 -1.5 -5.2 -3.5 -4.5 Z')
        detail = 'M -3.8 -1.0 Q -.4 -3.5 3.6 -1.2 M -1.8 1.4 L 3.9 1.2 M -1.5 3.3 L 3.3 3.1'
    else:
        shape = ('M -3.3 -4.6 C -5 -3.5 -5.4 -1.1 -5.7 .1 '
                 'L -7.0 -.4 C -8.1 .3 -6.8 3.0 -5.0 4.0 '
                 'C -4.7 6.2 -3.0 7.2 -1.8 6.0 '
                 'C -.8 8.0 .8 7.8 1.2 6.1 '
                 'C 2.7 7.1 3.8 5.6 3.6 4.3 '
                 'C 5.3 4.5 5.5 2.5 4.7 1.0 L 3.5 -4.3 '
                 'C 1.4 -5.2 -1.4 -5.3 -3.3 -4.6 Z')
        detail = 'M -2.7 2.1 L -2.4 5.3 M .1 2.4 L .2 5.8 M 2.5 1.8 L 3.0 4.0 M -4.5 .0 Q -2.7 1.8 -1.0 .4'
    return f'''<g transform="translate({c[0]:.2f} {c[1]:.2f}) rotate({angle:.2f})">
      <path d="{shape}" fill="{skin}" stroke="{ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="{detail}" fill="none" stroke="{shade}" stroke-width="1.25" stroke-linecap="round"/>
    </g>'''

def rev_brow_hand(c, side=1):
    """Open hand lying across the brow, with separate fingers."""
    global _rev_id
    x, y = c
    return f'''<g transform="translate({x:.2f} {y:.2f}) scale({side} 1)">
    <path d="M 5 -3.7 C 2 -5.3 -2 -5.0 -5 -4.5 L -10 -4.0
      C -11.7 -3.6 -11.5 -1.8 -9.8 -1.5 L -12 -.8
      C -13.3 -.1 -12.5 1.5 -10.8 1.6 L -10.8 2.0
      C -11.5 3.4 -9.8 4.0 -8.2 3.6
      C -6.5 5.1 -3.5 4.7 -1.5 4.1 L 3.8 3.8
      C 6.4 2.7 6.8 -1.8 5 -3.7 Z"
      fill="{AOI['skin']}" stroke="{AOI['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M -9.5 -1.5 Q -5 -1.8 -2 -1.3 M -10.2 1.6 Q -5.5 1.4 -2.5 1.2 M -8 3.6 Q -5 3.1 -3 3.0 M 2 3.5 Q -1 1.5 .5 -.2"
      fill="none" stroke="{AOI['skin_sh']}" stroke-width="1.15" stroke-linecap="round"/>
    </g>'''

def rev_parts(im, hero, back=False):
    a = np.array(im)
    mask_im = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(mask_im)
    if hero == 'ryo' and back:
        # Entire back hair, including its lower edge; shoulders begin below it.
        d.polygon([(0,0),(191,0),(191,60),(102,60),(101,59),(87,59),(85,61),(0,61)], fill=255)
    elif hero == 'ryo':
        d.polygon([(0,0),(191,0),(191,59),(113,59),(108,59),(104,61),(88,61),(82,59),(0,59)], fill=255)
    else:
        # Aoi's chin and both side locks extend below the top of her collar.
        d.polygon([(0,0),(191,0),(191,63),(119,63),(119,73),(108,74),
                   (107,66),(102,70),(98,72),(91,71),(85,67),(84,74),
                   (73,74),(73,64),(0,64)], fill=255)
    mask = np.array(mask_im)>0
    h=a.copy(); b=a.copy()
    h[~mask]=0
    b[mask]=0
    return Image.fromarray(h), Image.fromarray(b)

def rev_warp(im, kind, amount=0, tilt=0):
    """Move the real upper-body pixels while keeping the lower body and feet fixed."""
    a = np.array(im)
    yy, xx = np.indices(a.shape[:2], dtype=float)
    if kind == 'breath':
        top, bottom = 80.0, 127.0
        moved = top + amount
        sy = yy.copy()
        upper = yy <= moved
        mid = (yy > moved) & (yy < bottom)
        sy[upper] = yy[upper]-amount
        sy[mid] = bottom + (yy[mid]-bottom)*(bottom-top)/(bottom-moved)
        sx = xx.copy()
        # Upper chest follows the shoulders slightly outward on an inhale.
    else:
        w = np.clip((158.0-yy)/(158.0-72.0), 0, 1)
        w = w*w*(3-2*w)
        sx = xx-amount*w
        sy = yy-tilt*(sx-96)*w
    ix = np.rint(sx).astype(int); iy = np.rint(sy).astype(int)
    valid = (ix >= 0) & (ix < 192) & (iy >= 0) & (iy < 256)
    out = np.zeros_like(a)
    out[valid] = a[iy[valid], ix[valid]]
    return Image.fromarray(out)

def rev_turn_face(head, amount):
    """Shift Ryo's existing facial features toward his gaze, retaining his front head."""
    if not amount:
        return head
    a = np.array(head)
    out = a.copy()
    for y in range(35, 60):
        if y < 40:
            vy = (y-35)/5
        elif y > 54:
            vy = (59-y)/5
        else:
            vy = 1
        for x in range(77, 114):
            u = (x-77)/36
            hx = math.sin(math.pi*u)**2
            sx = int(round(x-amount*vy*hx))
            if 0 <= sx < 192 and a[y, x, 3] > 0:
                out[y, x] = a[y, sx]
    return Image.fromarray(out)

def rev_move_head(head, hero, back=False, angle=0, dx=0, dy=0):
    center = (94 if back else 95, 57) if hero == 'ryo' else (96, 68)
    # Positive angle tilts the top of the head toward viewer-right.
    return head.rotate(-angle, resample=Image.Resampling.BICUBIC, center=center,
                       translate=(dx, dy))

def rev_neck(hero, x, y0, y1, back=False):
    pal = RYO if hero == 'ryo' else AOI
    fill = pal['skin_sh']
    return (f'<path d="M {x-5:.1f} {y0:.1f} Q {x:.1f} {y0-3:.1f} {x+5:.1f} {y0:.1f} '
            f'L {x+5:.1f} {y1:.1f} Q {x:.1f} {y1+3:.1f} {x-5:.1f} {y1:.1f} Z" '
            f'fill="{fill}" stroke="{pal["ink"]}" stroke-width="2.2"/>')

def rev_exact_palette():
    """Use exact opaque colors from the source sprites for newly painted details."""
    sources = {
        'ryo': [crop_inner('ryo','walk',0,2), crop_inner('ryo','walk',3,2)],
        'aoi': [crop_inner('aoi','walk',0,5), crop_inner('aoi','rdy',0,0)],
    }
    result = {}
    for hero, ims in sources.items():
        a = np.concatenate([np.array(im).reshape(-1,4) for im in ims])
        result[hero] = np.unique(a[a[:,3] == 255, :3], axis=0).astype(int)
    return result

def rev_snap_colors(svg, hero, palette):
    import re
    colors = palette[hero]
    memo = {}
    def sub(m):
        col = m.group(0)
        if col not in memo:
            rgb = np.array([int(col[i:i+2],16) for i in (1,3,5)])
            c = colors[((colors-rgb)**2).sum(axis=1).argmin()]
            memo[col] = '#%02x%02x%02x' % tuple(int(v) for v in c)
        return memo[col]
    return re.sub(r'#[0-9a-fA-F]{6}\b', sub, svg)

def rev_ryo_forward_point(elbow, wrist, point=True, angle=0):
    """Back view of Ryo reaching away from the camera; local -y goes up-screen."""
    ink = RYO['ink']
    wx, wy = wrist
    if point:
        # View from behind the hand: curled knuckles around a short, receding index finger.
        hand = (
            'M -4 4 C -6.5 2 -7 -1.5 -5.8 -4 '
            'C -5.3 -6.6 -3.4 -7.2 -2.1 -6.2 '
            'L -1.9 -12.4 C -1.7 -14.5 .8 -14.6 1.2 -12.4 L 1.8 -6.3 '
            'C 3.6 -7.3 5.5 -5.8 5.6 -3.8 '
            'C 7.3 -2.5 6.7 .8 5.1 2.5 C 3.8 4.5 -2.2 5.2 -4 4 Z')
        detail = (
            'M -5.4 -1.3 Q -4.4 -3.8 -2.7 -3.1 '
            'M -2.5 -2.8 Q -1.6 -4.7 .1 -3.2 '
            'M 1.9 -2.8 Q 3.4 -4.6 5.1 -2.5 '
            'M -4.8 1.4 Q -1.8 .1 .2 1.5 L 3.4 .5 '
            'M -1.4 -.8 L -1.5 1 M 1.8 -1 L 2 1.2')
    else:
        hand = (
            'M -4 4 C -6.5 2 -7 -1 -5.8 -3.5 '
            'C -5.6 -6.5 -3.8 -7.5 -2.5 -6 '
            'C -2 -8.6 .1 -8.8 .7 -6.3 '
            'C 2.4 -8 4.3 -6.8 4.3 -4.8 '
            'C 6.5 -4.8 6.8 -2.2 5.7 -1 '
            'C 6.8 1.5 4.5 4.5 2.5 4.5 Z')
        detail = 'M -2.5 -5.5 L -2.3 -1.8 M .8 -5.8 L .9 -2 M 4 -4.5 L 3.7 -1.5 M -4.8 0 Q -1 -1.5 1.5 1.2'
    hx, hy = wx, wy - 2
    hand_svg = f'''<g transform="translate({hx:.2f} {hy:.2f}) rotate({angle:.2f})">
        <path d="{hand}" fill="{RYO['skin']}" stroke="{ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="{detail}" fill="none" stroke="{RYO['skin_sh']}" stroke-width="1.25" stroke-linecap="round"/>
      </g>'''
    if elbow[1] > 90:
        return rev_sleeve((114,73),elbow,wrist,'ryo') + hand_svg

    ex, ey = elbow
    base, hi, dark = RYO['j_base'], RYO['j_hi'], RYO['j_dark']
    outer = (
        f'M 107 66 C 112 64 118 64 121 65 '
        f'C 125 65 {wx-5:.1f} {wy+4:.1f} {wx-4.5:.1f} {wy:.1f} '
        f'Q {wx:.1f} {wy-2:.1f} {wx+4.5:.1f} {wy:.1f} '
        f'C {wx+6:.1f} {wy+10:.1f} {ex+8:.1f} {ey-2:.1f} {ex+7:.1f} {ey+4:.1f} '
        f'C {ex+6:.1f} {ey+11:.1f} {ex-1:.1f} {ey+14:.1f} 121 {min(91,ey+14):.1f} '
        f'L 118 {min(91,ey+15):.1f}')
    return f'''<g stroke-linejoin="round" stroke-linecap="round">
      <path d="{outer} L 107 84 Z" fill="{base}"/>
      <path d="M 110 69 L 121 70 Q 125 {ey:.1f} 124 {min(89,ey+8):.1f} L 117 {min(91,ey+13):.1f} L 110 84 Z" fill="{base}"/>
      <path d="{outer}" fill="none" stroke="{ink}" stroke-width="2.5"/>
      <path d="M 116 72 Q {ex-1:.1f} {ey+7:.1f} {wx+2:.1f} {wy+6:.1f}" fill="none" stroke="{dark}" stroke-width="2.4"/>
      <path d="M 111 68 Q 117 67 122 72" fill="none" stroke="{hi}" stroke-width="2.3"/>
      <path d="M {ex-4:.1f} {ey+9:.1f} Q {ex+2:.1f} {ey+8:.1f} {ex+4:.1f} {ey+3:.1f} M {ex-2:.1f} {ey+2:.1f} Q {ex+1:.1f} {ey:.1f} {ex+2:.1f} {ey-2:.1f}" fill="none" stroke="{dark}" stroke-width="1.5"/>
      <path d="M 114 {min(86,ey+11):.1f} Q 119 {min(84,ey+8):.1f} 121 {min(80,ey+5):.1f}" fill="none" stroke="{dark}" stroke-width="1.8"/>
      <path d="M {wx-4.5:.1f} {wy+3.5:.1f} Q {wx:.1f} {wy+5.5:.1f} {wx+4.7:.1f} {wy+3.5:.1f}" fill="none" stroke="{ink}" stroke-width="1.8"/>
      {hand_svg}
    </g>'''


def rev_ryo_down_point(i):
    """Back view: the foreshortened forearm ends below shoulder height and points down ahead."""
    ink, base, hi, dark = RYO['ink'], RYO['j_base'], RYO['j_hi'], RYO['j_dark']
    # Wrist, finger angle, and elbow position for each forward-reaching frame.
    wx, wy, angle, ex, ey = {
        1: (130.0, 82.0, 45, 125.0, 85.0),
        2: (138.0, 73.5, 35, 126.0, 75.0),
        3: (137.0, 75.0, 40, 125.5, 76.0),
    }[i]
    rad = math.radians(angle)
    ux, uy = math.cos(rad), math.sin(rad)
    nx, ny = -uy, ux
    a = (wx-nx*4.6, wy-ny*4.6)
    b = (wx+nx*4.6, wy+ny*4.6)
    bottom_y = ey+9
    outer = (
        f'M 104 66 C 110 64 117 64 121 66 '
        f'C {a[0]-5:.1f} {a[1]-3:.1f} {a[0]-3:.1f} {a[1]-1:.1f} {a[0]:.1f} {a[1]:.1f} '
        f'Q {wx+ux*1.8:.1f} {wy+uy*1.8:.1f} {b[0]:.1f} {b[1]:.1f} '
        f'C {b[0]-3:.1f} {b[1]+3:.1f} {ex+1:.1f} {ey+8:.1f} {ex-4:.1f} {ey+9:.1f} '
        f'Q 118 {bottom_y:.1f} 116 {bottom_y+1:.1f}')
    if i > 1:
        # Index finger extends from the top of the hand; three fingers curl below.
        shape = (
            'M -5 -3.8 C -2.8 -6.1 1.5 -6.4 4 -5.1 '
            'L 12.8 -4.8 C 15.1 -4.7 15.3 -1.6 13 -1.1 '
            'L 5.4 -.5 C 7.2 .5 6.8 2.7 5.1 3.2 '
            'C 6.3 4.4 5.3 6.1 3.5 6.2 '
            'C 3.6 8 1.2 8.5 -.3 7.4 '
            'C -3.7 6.8 -5.8 4.5 -5.6 1.7 Z')
        fingers = 'M 1.7 3.0 Q 3.5 3.4 5.1 3.2 M .8 6.0 Q 2.2 6.4 3.5 6.2'
    else:
        shape = (
            'M -5 -3.8 C -2.8 -6 2 -6.1 4.5 -4.5 '
            'C 7 -3.5 7.2 -.5 5.8 .8 '
            'C 7 2 6.3 3.8 4.8 4.2 '
            'C 5.3 5.8 3.7 7 2.2 6.7 '
            'C .7 8.3 -2 7.4 -3.5 6 '
            'C -5.8 4.4 -6.2 -.8 -5 -3.8 Z')
        fingers = 'M 2.8 .7 L 5.8 .8 M 2.8 4 L 4.8 4.2'
    thumb = (
        'M -4.5 -1.8 C -2.5 -2.8 -.8 -1.4 1.2 -.4 '
        'C 3.4 .7 4.5 1.3 3.5 2.7 '
        'C 2.7 3.8 .6 3 -1.1 2.5 '
        'C -3.2 2.2 -4.8 1.2 -5 .1 Z')
    return f'''<g stroke-linejoin="round" stroke-linecap="round">
      <defs><clipPath id="ryo-down-{i}"><path d="{outer} L 104 86 Z"/></clipPath></defs>
      <path d="{outer} L 104 86 Z" fill="{base}"/>
      <g clip-path="url(#ryo-down-{i})">
        <path d="M 111 {bottom_y-2:.1f} Q {ex-1:.1f} {ey+7:.1f} {b[0]:.1f} {b[1]+1:.1f}" fill="none" stroke="{dark}" stroke-width="4"/>
        <path d="M 111 67 Q 119 66 {a[0]-3:.1f} {a[1]+2:.1f}" fill="none" stroke="{hi}" stroke-width="2.4"/>
        <path d="M 114 76 Q 117 {ey+1:.1f} 121 {ey+3:.1f} M {ex-5:.1f} {ey+4:.1f} Q {ex-1:.1f} {ey+1:.1f} {ex:.1f} {ey-1:.1f}" fill="none" stroke="{dark}" stroke-width="1.6"/>
        <path d="M {a[0]-ux*2.5:.1f} {a[1]-uy*2.5:.1f} Q {wx-ux*1:.1f} {wy-uy*1:.1f} {b[0]-ux*2.5:.1f} {b[1]-uy*2.5:.1f}" fill="none" stroke="{ink}" stroke-width="1.5"/>
      </g>
      <path d="{outer}" fill="none" stroke="{ink}" stroke-width="2.5"/>
      <g transform="translate({wx+ux*2:.2f} {wy+uy*2:.2f}) rotate({angle}) scale(1.08)">
        <path d="{shape}" fill="{RYO['skin']}" stroke="{ink}" stroke-width="2.5"/>
        <path d="{fingers}" fill="none" stroke="{ink}" stroke-width="1.15"/>
        <path d="{thumb}" fill="{RYO['skin']}" stroke="{ink}" stroke-width="1.25"/>
      </g>
    </g>'''


def revise_poses(ryo_specs, aoi_specs):
    rf = crop_inner('ryo','walk',0,2)
    rb = crop_inner('ryo','walk',3,2)
    af = crop_inner('aoi','walk',0,5)
    ar0 = crop_inner('aoi','rdy',0,0)
    empty = Image.new('RGBA',(192,256),(0,0,0,0))
    palette = rev_exact_palette()

    # Prepare bodies with all original moving arms and shoulder caps removed.
    prepared = render_svgs([
        (rev_remove_arms(rf,'ryo',False), rev_ryo_shoulder_patch(False)),
        (rev_remove_arms(rb,'ryo',True), rev_ryo_shoulder_patch(True)),
        (rev_remove_arms(af,'aoi',False), rev_aoi_patch()),
    ])
    prepared = [c.crop((8,8,200,264)) for c in prepared]
    rfp, rbp, afp = prepared

    # Ryo S: front -> turns back and rolls neck -> rolls other way and reaches pockets -> pockets.
    s_frames = []
    s_frames.append((empty, rev_img(rf)))

    bh, bb = rev_parts(rb,'ryo',True)
    head = rev_move_head(bh,'ryo',True,angle=-28,dx=-5,dy=2)
    s_frames.append((empty,
        rev_neck('ryo',92,51,68,True) + rev_img(bb) + rev_img(head)
        + '<path d="M 57 42 Q 51 28 61 17 M 53 37 L 51 28 L 60 30" fill="#e8eee9" stroke="#e8eee9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'))

    ph, pb = rev_parts(rbp,'ryo',True)
    head = rev_move_head(ph,'ryo',True,angle=27,dx=5,dy=2)
    pockets = (
        f'<path d="M 72 126 Q 77 134 81 143 M 116 126 Q 111 134 107 143" fill="none" stroke="{RYO["ink"]}" stroke-width="4.5" stroke-linecap="round"/>'
        f'<path d="M 74 124 Q 80 133 84 142 M 114 124 Q 108 133 104 142" fill="none" stroke="{RYO["j_hi"]}" stroke-width="2.1" stroke-linecap="round"/>')
    frame = (rev_neck('ryo',96,51,68,True)+rev_img(pb)+pockets+rev_img(head)
        + rev_sleeve((72,72),(49,91),(59,114),'ryo')
        + rev_sleeve((116,72),(141,91),(130,114),'ryo')
        + rev_hand((61,119),(59,114),'ryo','grip')
        + rev_hand((128,119),(130,114),'ryo','grip')
        + '<path d="M 72 5 Q 101 -1 128 12 M 122 5 L 130 13 L 120 16" fill="none" stroke="#e8eee9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
    # Keep motion marks away from the upper edge.
    frame = frame.replace(
        '<path d="M 72 5 Q 101 -1 128 12 M 122 5 L 130 13 L 120 16" fill="none" stroke="#e8eee9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        '<path d="M 137 31 Q 143 43 136 54 M 131 49 L 136 55 L 142 51" fill="none" stroke="#e8eee9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
    s_frames.append((empty,frame))

    head = rev_move_head(ph,'ryo',True,angle=11,dx=2,dy=3)
    frame = (rev_neck('ryo',95,53,69,True)+rev_img(pb)+rev_img(head)
        + rev_sleeve((72,72),(51,101),(76,134),'ryo')
        + rev_sleeve((116,72),(138,101),(112,134),'ryo')
        # Coat pocket fronts cover the wrists and hands.
        + f'<path d="M 70 132 Q 78 134 84 143 L 85 152 L 72 149 Z" fill="{RYO["j_base"]}"/>'
        + f'<path d="M 118 132 Q 110 134 104 143 L 103 152 L 116 149 Z" fill="{RYO["j_base"]}"/>'
        + f'<path d="M 68 128 Q 76 133 83 144 Q 84 147 82 149" fill="none" stroke="{RYO["ink"]}" stroke-width="3.0" stroke-linecap="round"/>'
        + f'<path d="M 120 128 Q 112 133 105 144 Q 104 147 106 149" fill="none" stroke="{RYO["ink"]}" stroke-width="3.0" stroke-linecap="round"/>'
        + f'<path d="M 70 134 Q 75 139 79 145 M 118 134 Q 113 139 109 145" fill="none" stroke="{RYO["j_hi"]}" stroke-width="2.0" stroke-linecap="round"/>')
    s_frames.append((empty,frame))
    ryo_specs[1].update(src='Turns back, rolls neck, then slides both hands into pockets', frames=s_frames)

    # Ryo A: from his real back sprite. Point straight ahead, up-screen,
    # toward the enemy lying on the ground in front of him.
    back_right=np.array(rb).copy()
    back_right[61:137,110:]=0
    back_right[137:153,121:]=0
    # Clear the lower end of the original hanging sleeve, keeping the coat edge.
    right_patch=f'''<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M 108 66 Q 116 66 119 73 L 119 138 L 108 138 Z" fill="{RYO['j_base']}"/>
      <path d="M 108 66 Q 116 66 119 73 L 119 138" fill="none" stroke="{RYO['ink']}" stroke-width="2.5"/>
    </g>'''
    rback=render_svgs([(Image.fromarray(back_right),right_patch)])[0].crop((8,8,200,264))
    ah0,ab0=rev_parts(rback,'ryo',True)
    a_frames=[]
    # The real back arm is about 34 px shoulder-to-elbow and 31 px elbow-to-wrist.
    # These projected segments are shorter because the arm extends into the scene.
    configs=[
        dict(dy=0,elbow=(123,99),wrist=(128,124),point=False,angle=170),
        dict(dy=1,elbow=(128,76),wrist=(132,61),point=False,angle=5),
        dict(dy=3,elbow=(128,68),wrist=(130,55),point=True,angle=-10),
        dict(dy=4,elbow=(128,70),wrist=(129,58),point=True,angle=-12),
    ]
    for i,c in enumerate(configs):
        dy=c['dy']
        # Nod toward the floor ahead: the top of the head moves down a little
        # more than its base, keeping the head level rather than tilting sideways.
        if dy:
            sy=1-dy/340.0
            head=ah0.transform(ah0.size,Image.Transform.AFFINE,
                (1,0,0,0,1/sy,59-(59+dy)/sy),resample=Image.Resampling.BICUBIC)
        else:
            head=ah0.copy()
        # Draw the receding arm before the head, and let its near shoulder
        # overlap the coat so the shoulder stays joined to the body.
        frame=(rev_neck('ryo',94,52+dy,69,True)
               +rev_img(ab0)
               +(rev_ryo_down_point(i) if i>0 else rev_ryo_forward_point(c['elbow'],c['wrist'],c['point'],c['angle']))
               +rev_img(head))
        a_frames.append((empty,frame))
    ryo_specs[2].update(
        facing='BACK (away from camera)',
        src='Back to camera, head lowered slightly; foreshortened arm points forward and down at the enemy lying up-screen',
        frames=a_frames)

    # Aoi B: consistent saya at her side; align, insert tip, slide halfway, seat and click.
    mouth=(117.0,132.0)
    end=(145.0,173.0)
    length=math.hypot(end[0]-mouth[0],end[1]-mouth[1])
    u=((end[0]-mouth[0])/length,(end[1]-mouth[1])/length)
    p=(-u[1],u[0])

    def pt(origin, axis, dist):
        return (origin[0]+axis[0]*dist,origin[1]+axis[1]*dist)

    def line(a,b,color,width,cap='round'):
        return (f'<line x1="{a[0]:.2f}" y1="{a[1]:.2f}" x2="{b[0]:.2f}" y2="{b[1]:.2f}" '
                f'stroke="{color}" stroke-width="{width}" stroke-linecap="{cap}"/>')

    def saya(m=mouth, en=end):
        return (
            f'<path d="M 113 130 Q 123 129 {m[0]+3:.1f} {m[1]+8:.1f}" fill="none" stroke="{AOI["belt"]}" stroke-width="3.5"/>'
            +line(m,en,AOI['ink'],10.4)
            +line(m,en,AOI['saya'],6.0)
            +line(pt(m,p,-1.4),pt(en,p,-1.4),AOI['saya_hi'],1.7)
            +line(pt(m,p,-3.7),pt(m,p,3.7),AOI['ink'],5.5)
            +line(pt(m,p,-3.5),pt(m,p,3.5),REV_AOI['gold'],2.7)
            +line(pt(en,u,-5),pt(en,u,-2),REV_AOI['gold'],5.8))

    def sword(g, direction, visible):
        q=(-direction[1],direction[0])
        tip=pt(g,direction,visible)
        pommel=pt(g,direction,-15)
        blade=''
        if visible>0:
            blade=(line(g,tip,AOI['ink'],7.2,'butt')
                   +line(g,tip,REV_AOI['blue'],4.2,'butt')
                   +line(pt(g,q,-.7),pt(tip,q,-.7),AOI['blade'],2.0,'butt'))
        hilt=(line(pommel,g,AOI['ink'],7.4)
              +line(pommel,g,AOI['belt'],3.8)
              +line(pt(g,q,-6),pt(g,q,6),AOI['ink'],5.2)
              +line(pt(g,q,-5.5),pt(g,q,5.5),REV_AOI['gold'],2.6))
        return blade,hilt

    b_frames=[]
    # Frame 1 retains the real forward guard and sword, with the saya added at her side.
    # Draw the lower saya behind the ready sprite so it is present before insertion.
    b_frames.append((empty,rev_img(ar0)+saya()))

    for i, exposed in enumerate([38.0,19.0,0.0],start=1):
        g=pt(mouth,u,-exposed)
        grip=pt(g,u,-8.0)
        if exposed:
            blade,hilt=sword(g,u,exposed+2.0)
        else:
            blade,hilt=sword(g,u,0)
        # Hold the outer side of the upper saya; the blade enters in front of her waist.
        holder=pt(mouth,u,5)
        holder=(holder[0]+6.0,holder[1]-2.0)
        if i==1:
            elbow=(85,108)
        elif i==2:
            elbow=(86,114)
        else:
            elbow=(89,119)
        shoulder=(79,82)
        # Bend the sword arm outward/down, keeping both segments natural in length.
        tx,ty=grip[0]-5-shoulder[0],grip[1]+1-shoulder[1]
        dist=math.hypot(tx,ty)
        upper,fore=27.0,25.0
        if abs(upper-fore)<dist<upper+fore:
            along=(upper*upper-fore*fore+dist*dist)/(2*dist)
            height=math.sqrt(max(0,upper*upper-along*along))
            bx=shoulder[0]+tx/dist*along
            by=shoulder[1]+ty/dist*along
            elbow=max([
                (bx-ty/dist*height,by+tx/dist*height),
                (bx+ty/dist*height,by-tx/dist*height)],key=lambda q:q[1])
        ah,ab=rev_parts(afp,'aoi')
        ah=rev_move_head(ah,'aoi',angle=(5 if i<3 else 0),dx=(1 if i<3 else 0),dy=(i if i<3 else 0))

        # Draw a continuous flared skirt edge over the previous step at the hem.
        sheath_body=afp.copy()
        for y in range(150,164):
            edge=76-8.5*((y-133)/26)
            for x in range(60,73):
                if x < edge-0.5:
                    sheath_body.putpixel((x,y),(0,0,0,0))
        frame=rev_img(sheath_body)+(
            f'<path d="M 76 133 L 80 133 L 80 158 L 74 160.5 L 68 161 L 67 159 Z" fill="{AOI["g_base"]}"/>'
            f'<path d="M 76 133 L 67.5 159 Q 67.3 161 69 161.2 L 74 161" fill="none" stroke="{AOI["ink"]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<path d="M 77.2 147 L 73.2 156.5" fill="none" stroke="{AOI["g_dark"]}" stroke-width="1.6" stroke-linecap="round"/>')
        # Real Aoi front sprite: shoulder -> elbow about 28 px,
        # elbow -> wrist about 26 px.
        saya_shoulder=(116.0,81.0)
        saya_wrist=(holder[0]+2.0,holder[1]-4.0)
        sx,sy=saya_wrist[0]-saya_shoulder[0],saya_wrist[1]-saya_shoulder[1]
        sd=math.hypot(sx,sy)
        su,sf=28.0,26.0
        sa=(su*su-sf*sf+sd*sd)/(2*sd)
        shgt=math.sqrt(max(0,su*su-sa*sa))
        saya_elbow=max([
            (saya_shoulder[0]+sx/sd*sa-sy/sd*shgt,saya_shoulder[1]+sy/sd*sa+sx/sd*shgt),
            (saya_shoulder[0]+sx/sd*sa+sy/sd*shgt,saya_shoulder[1]+sy/sd*sa-sx/sd*shgt)],
            key=lambda q:q[0])
        # Keep the forearm length consistent across all three sheathing frames.
        frame += (
            rev_sleeve(saya_shoulder,saya_elbow,saya_wrist,'aoi')
            +saya())
        frame += rev_hand(holder,saya_wrist,'aoi','grip')
        frame += blade
        if exposed:
            frame += line(pt(mouth,p,-3.5),pt(mouth,p,3.5),AOI['ink'],4.8)
            frame += line(pt(mouth,p,-3.3),pt(mouth,p,3.3),REV_AOI['gold'],2.2)
        frame += (
            rev_sleeve(shoulder,elbow,(grip[0]-5,grip[1]+1),'aoi')
            +hilt
            +rev_hand(grip,elbow,'aoi','grip'))
        if i==2:
            d0=pt(g,p,-11)
            d1=pt(d0,u,10)
            frame += line(d0,d1,'#e8eee9',1.8)
            frame += f'<path d="M {d1[0]-4:.1f} {d1[1]-2:.1f} L {d1[0]:.1f} {d1[1]:.1f} L {d1[0]+1:.1f} {d1[1]-5:.1f}" fill="none" stroke="#e8eee9" stroke-width="1.8"/>'
        if i==3:
            cx,cy=mouth[0]-13,mouth[1]-5
            frame += (
                f'<path d="M {cx:.1f} {cy-6:.1f} Q {cx+1:.1f} {cy-1:.1f} {cx+5:.1f} {cy:.1f} '
                f'Q {cx+1:.1f} {cy+1:.1f} {cx:.1f} {cy+6:.1f} '
                f'Q {cx-1:.1f} {cy+1:.1f} {cx-5:.1f} {cy:.1f} '
                f'Q {cx-1:.1f} {cy-1:.1f} {cx:.1f} {cy-6:.1f} Z" fill="#e8eee9" stroke="{REV_AOI["gold"]}" stroke-width="1"/>'
                +line((mouth[0]-9,mouth[1]+5),(mouth[0]-14,mouth[1]+8),'#e8eee9',1.6))
        b_frames.append((empty,frame))
    aoi_specs[3].update(src='Lowers guard, slides blade into saya at her side; tsuba click',frames=b_frames)

    # Aoi C: one full catch of breath. Viewer-left hand stays on her side.
    c_frames=[]
    ah,ab=rev_parts(afp,'aoi')
    breaths=[
        dict(body=3, head=1, angle=-3),
        dict(body=-9, head=-7, angle=-2),
        dict(body=-1, head=0, angle=4),
        dict(body=9, head=10, angle=7),
    ]
    for i,c in enumerate(breaths):
        dy=c['body']; hy=c['head']
        body=rev_warp(afp,'breath',dy)
        head=empty.copy()
        hy=dy
        ls=(79,81+dy)
        rs=(113,81+dy)
        # Connect the outer shoulders to the real collar; draw behind the torso center.
        shoulder_join=(
            f'<path d="M 74 {81+dy} Q 80 {74+dy} 88 {76+dy*.8} '
            f'L 105 {76+dy*.8} Q 112 {74+dy} 118 {81+dy} '
            f'L 116 {96+dy*.5} L 76 {96+dy*.5} Z" '
            f'fill="{REV_AOI["base"]}" stroke="{AOI["ink"]}" stroke-width="2.5" stroke-linejoin="round"/>')
        frame=rev_img(body)

        side_elbow=(54,101+dy*.65) if i in (0,1) else ((55,104+dy*.5) if i==2 else (57,111))
        side_hand=(78,120+dy*.2)
        frame += (
            rev_sleeve(ls,side_elbow,(side_hand[0]-4,side_hand[1]+1),'aoi')
            +rev_hand(side_hand,(side_hand[0]-10,side_hand[1]+2),'aoi','open')
            +rev_img(head))
        if i==0:
            elbow=(135,99+dy*.4); wrist=(132,75+hy)
            frame += rev_sleeve(rs,elbow,wrist,'aoi')
            frame += rev_hand((130,70+hy),elbow,'aoi','open')
        elif i==1:
            elbow=(139,62+dy*.15); wrist=(99,45+hy)
            frame += rev_sleeve(rs,elbow,wrist,'aoi')
            frame += rev_brow_hand((96,46+hy),1)
        elif i==2:
            elbow=(139,76+dy*.35); wrist=(113,46+hy)
            frame += rev_sleeve(rs,elbow,wrist,'aoi')
            frame += rev_brow_hand((112,46+hy),1)
        else:
            elbow=(140,102); wrist=(137,88)
            frame += rev_sleeve(rs,elbow,wrist,'aoi')
            frame += rev_hand((135,83),elbow,'aoi','open')
            frame += (
                '<path d="M 121 73 Q 128 70 135 70 M 122 78 Q 128 78 132 77" fill="none" stroke="#e8eee9" stroke-width="2.0" stroke-linecap="round"/>'
                '<path d="M 47 91 L 47 101 M 43 97 L 47 102 L 51 97 M 153 108 L 153 117 M 149 113 L 153 118 L 157 113" fill="none" stroke="#e8eee9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
        if i==1:
            frame += '<path d="M 60 68 L 60 59 M 56 63 L 60 58 L 64 63 M 145 57 L 145 48 M 141 52 L 145 47 L 149 52" fill="none" stroke="#e8eee9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        c_frames.append((empty,frame))
    aoi_specs[4].update(src='Catches breath: shoulders rise and fall, hand on side, wipes brow',frames=c_frames)

    for specs,rows,hero in [(ryo_specs,[1,2],'ryo'),(aoi_specs,[3,4],'aoi')]:
        for r in rows:
            specs[r]['frames']=[(base,rev_snap_colors(svg,hero,palette)) for base,svg in specs[r]['frames']]

def rev_remove_arms(im, hero, back=False):
    a=np.array(im).copy()
    if hero=='ryo':
        # Start below the head so the chin and hair remain intact.
        top=62
        a[top:137,:82]=0
        a[top:137,110:]=0
        if not back:
            a[59:62,:84]=0
            a[59:62,111:]=0
        # Clear any remaining fingertips beside the coat.
        left,right=(68,121) if back else (71,123)
        a[137:153,:left]=0
        a[137:153,right:]=0
    else:
        out=erase_polys(im,[AOI_F_LARM,AOI_F_RARM])
        a=np.array(out).copy()
        # Remove small shoulder remnants without changing the hair or collar.
        a[74:80,:83]=0
        a[74:80,113:]=0
        # Cover remnants of the original hands on the skirt, preserving its outline.
        for y in range(133,153):
            for x0,x1 in [(68,90),(105,128)]:
                for x in range(x0,x1):
                    r,g,b,al=[int(v) for v in a[y,x]]
                    if al and r>115 and g>75 and r>g+18 and g>b+5:
                        a[y,x]=(46,74,60,255)
    return Image.fromarray(a)

def rev_ryo_shoulder_patch(back=False):
    if back:
        l,r=69,119
    else:
        l,r=72,122
    li,ri=84,109
    # The new sleeves form the outer shoulder silhouette.
    return f'''<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M {li} 66 Q {l+3} 66 {l} 73 L {l-1} 138 L {li} 138 Z" fill="{RYO['j_base']}"/>
      <path d="M {ri} 66 Q {r-3} 66 {r} 73 L {r} 138 L {ri} 138 Z" fill="{RYO['j_base']}"/>
      <path d="M {li} 66 Q {l+3} 66 {l} 73 L {l-1} 138 M {ri} 66 Q {r-3} 66 {r} 73 L {r} 138" fill="none" stroke="{RYO['ink']}" stroke-width="2.5"/>
    </g>'''

def rev_aoi_patch():
    return aoi_left_torso_patch()+aoi_right_torso_patch()+f'''<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M 85 78 Q 80 79 78 87 L 78 92 L 85 92 Z" fill="{AOI['g_base']}"/>
      <path d="M 109 79 Q 113 79 115 87 L 115 92 L 109 92 Z" fill="{AOI['g_base']}"/>
    </g>'''

def rev_write_sheet(ryo_cells,aoi_cells):
    reg='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    font=lambda n,b=False: ImageFont.truetype(bold if b else reg,n)
    selected=[
        ('Ryo - A (BACK)',ryo_cells,2,['1  Back to camera','2  Brings arm forward','3  Points down at enemy ahead','4  Holds forward point (HOLD)']),
    ]
    cw,ch=360,430
    game_h=94
    canvas=Image.new('RGB',(cw*4,66+len(selected)*(ch+game_h+45)),(239,237,231))
    d=ImageDraw.Draw(canvas)
    d.text((18,16),'Revised win poses - zoomed frames and game scale',font=font(29,True),fill=(25,28,34))
    y=62
    for title,cells,row,labels in selected:
        d.text((14,y),title,font=font(22,True),fill=(25,28,34))
        y+=34
        for c in range(4):
            x=c*cw
            inner=cells[row*4+c].crop((8,8,200,264))
            crop=inner.crop((30,0,175,256))
            scale=1.52
            crop=crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.NEAREST)
            d.rectangle((x+4,y,x+cw-5,y+ch-39),fill=(190,192,196))
            canvas.paste(crop,(x+(cw-crop.width)//2,y+1),crop)
            d.text((x+12,y+ch-30),labels[c],font=font(16,True),fill=(25,28,34))
            d.rectangle((x+4,y+ch,x+cw-5,y+ch+game_h-1),fill=(112,112,124))
            mobile=inner.resize((49,65),Image.Resampling.LANCZOS)
            cell=inner.resize((61,81),Image.Resampling.LANCZOS)
            canvas.paste(mobile,(x+105,y+ch+24),mobile)
            canvas.paste(cell,(x+205,y+ch+8),cell)
            d.text((x+12,y+ch+25),'Game',font=font(13,True),fill=(245,245,245))
            d.text((x+12,y+ch+43),'scale',font=font(13,True),fill=(245,245,245))
        y+=ch+game_h+10
    canvas=canvas.crop((0,0,canvas.width,y))
    canvas.save(ROOT/'proof'/'win'/'early'/'pose_sheet_rev4.png')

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
    revise_poses(ryo_specs, aoi_specs)
    all_jobs = []
    for sp in ryo_specs:
        all_jobs.extend(sp['frames'])
    for sp in aoi_specs:
        all_jobs.extend(sp['frames'])

    rendered = render_svgs(all_jobs)
    ryo_cells = rendered[:20]
    aoi_cells = rendered[20:]

    for hero, cells in [('ryo', ryo_cells), ('aoi', aoi_cells)]:
        # Preserve every pose Erik approved or left pending, pixel for pixel.
        previous_path = ROOT / 'world' / f'{hero}_u1win.webp'
        if previous_path.exists():
            previous = Image.open(previous_path).convert('RGBA')
            changed = {2} if hero == 'ryo' else set()
            for r in range(5):
                if r not in changed:
                    for c in range(4):
                        cells[r*4+c] = previous.crop((c*208, r*272, (c+1)*208, (r+1)*272))
        sheet = Image.new('RGBA', (832, 1360), (0, 0, 0, 0))
        for r in range(5):
            for c in range(4):
                sheet.paste(cells[r * 4 + c], (c * 208, r * 272))
        sheet.save(ROOT / 'world' / f'{hero}_u1win.webp', lossless=True, method=6, exact=True)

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
    rev_write_sheet(ryo_cells, aoi_cells)
    print('Wrote polished sheets & pose_sheet.png')

if __name__ == '__main__':
    main()
