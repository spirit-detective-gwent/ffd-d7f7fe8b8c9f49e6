#!/usr/bin/env python3
"""Overworld and environment quality gate for Chapters 3 and 4.

Hand-drawn modular maps only: real sprite assets, walkable lanes, reachable
docks and torii bike parks, and a phone-viewport render check. Exit 0 only
when the FAIL count is 0. WARNs stay visible and do not fail the run.

  python3 tools/env_check/env_check.py --chapter 3 --static
  python3 tools/env_check/env_check.py --chapter 4 --render --json out/ch4.json
  python3 tools/env_check/env_check.py --map chapters/ch3_forest.js --static --render

See tools/env_check/ENV_ART_STANDARD.md for the manifest schema and the craft bar.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import statistics
import sys
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

RYO_H = 74
TILE = 32
PHONE_W, PHONE_H = 390, 844
# A locked 60 Hz refresh measures about 16.67 ms. 16.6 false-fails that
# vsync; 16.8 still rejects a dropped frame (~33 ms).
FRAME_BUDGET_MS = 16.8
P95_FAIL_MS = 33.3
P95_WARN_MS = 22.0
MAX_PROP_PX = 1024
PROP_WARN_PX = 768
MIN_FOOT = 48
MIN_BIKE = 96
MIN_BOAT = 80
DOOR_OPENING = 48
BLOCK_OVERLAP = 0.35

CHAPTER_FILES = {
    3: os.path.join('chapters', 'ch3_forest.js'),
    4: os.path.join('chapters', 'ch4_harbor.js'),
}

# On-map height as a multiple of Ryo's standing sprite. Outside the band is a
# WARN; far outside it, or above 8x / under 0.08x, is a FAIL.
KIND_BAND = {
    'tree': (1.3, 4.5),
    'boulder': (0.4, 2.0),
    'torii': (1.6, 3.8),
    'lantern': (0.45, 1.5),
    'bridge': (0.25, 1.8),
    'guardrail': (0.2, 1.1),
    'stall': (1.0, 2.2),
    'dock': (0.25, 1.4),
    'bollard': (0.2, 0.85),
    'boat': (0.7, 2.8),
    'bike': (0.5, 1.35),
    'crate': (0.25, 1.2),
    'vending': (0.9, 1.7),
}
WORLD_KINDS = set(KIND_BAND)
UNWALKABLE = set(WORLD_KINDS)
WALKABLE_OK = {'bridge', 'dock'}
LONG_KINDS = {'bridge', 'guardrail', 'dock', 'boat', 'bike'}

KIND_ALIAS = {
    'trees': 'tree', 'boulders': 'boulder', 'torii_gate': 'torii',
    'stone_lantern': 'lantern', 'wooden_bridge': 'bridge', 'tea_stall': 'stall',
    'stall': 'stall', 'motorbike': 'bike', 'vending_machine': 'vending',
    'rail': 'guardrail', 'rails': 'guardrail', 'guard_rail': 'guardrail',
    'crate_stack': 'crate', 'crates': 'crate', 'boats': 'boat', 'bikes': 'bike',
}
SHAPES = {'rect', 'rectangle', 'circle', 'ellipse', 'arc', 'vector', 'box', 'square'}
LAYER_ALIASES = {
    'ground': ('ground', 'terrain'),
    'elevation': ('elevation', 'terraces', 'terrace'),
    'atmosphere': ('atmosphere', 'mist', 'fog'),
    'canopy': ('canopy', 'foliage'),
    'water': ('water', 'sea', 'harbor', 'harbour'),
}
ART_LAYERS = ('ground', 'elevation', 'atmosphere')
TEXT_KEYS = {'title', 'name', 'label', 'description', 'subtitle', 'caption', 'sign', 'text', 'blurb', 'plaque'}
SKIP_STRING_KEYS = {'sprite', 'art', 'src', 'image', 'overview', 'phone', 'harness', 'file', 'path'}
FOX_RX = re.compile(r'fox[\s-]*fire|foxfire|nine[\s-]*tails?', re.I)
TOGE_RX = re.compile(r'to\u0304?ge|touge|tōge|toge', re.I)
CH3_ROLES = (
    ('trailhead', re.compile(r'trailhead|tea\s*house', re.I)),
    ('switchbacks', re.compile(r'switchback|creek', re.I)),
    ('bamboo_camp', re.compile(r'bamboo|forward\s*camp', re.I)),
    ('summit', re.compile(r'summit|great\s*shrine', re.I)),
)
CH4_ROLES = (
    ('fish_market', re.compile(r'fish\s*market|wharf', re.I)),
    ('pier', re.compile(r'pier\s*4|container', re.I)),
    ('drydock', re.compile(r'drydock|shipyard', re.I)),
    ('breakwater', re.compile(r'tide[\s-]*gate|breakwater', re.I)),
)
SHRINE_RX = re.compile(r'shrine|foot|trail', re.I)
DRAW_NAME_RX = re.compile(
    r'(?:function\s+|(?:const|let|var)\s+)((?:draw|paint|render)(?:Tree|Boulder|Torii|Lantern|Bridge|Guardrail|Stall|Dock|Bollard|Boat|Bike|Crate|Vending)\w*)',
    re.I)
PRIM_RX = re.compile(r'\b(fillRect|strokeRect|arc|ellipse)\s*\(')
ASSET_RX = re.compile(r'assets/|\.png|\.webp|drawImage\s*\(')
ASSIGN_RX = re.compile(
    r'(?:window\.\w+|module\.exports|exports\.default|export\s+default|var\s+\w+|let\s+\w+|const\s+\w+)\s*=\s*\{')


class Report:
    def __init__(self):
        self.items = []

    def add(self, section, check, status, info=None, target=''):
        status = status.upper()
        if status not in ('PASS', 'WARN', 'FAIL'):
            raise ValueError(status)
        self.items.append({
            'status': status,
            'section': section,
            'check': check,
            'target': target or '',
            'info': info if info is not None else {},
        })

    def counts(self):
        c = {'PASS': 0, 'WARN': 0, 'FAIL': 0}
        for it in self.items:
            c[it['status']] += 1
        return c

    def verdict(self):
        return 'FAIL' if self.counts()['FAIL'] else 'PASS'


def norm_kind(kind):
    k = str(kind or '').strip().lower().replace('-', '_').replace(' ', '_')
    return KIND_ALIAS.get(k, k)


def sprite_of(prop):
    for key in ('sprite', 'art', 'src', 'image'):
        if prop.get(key):
            return str(prop[key])
    return ''


def rect_of(obj):
    if obj is None:
        return None
    if all(k in obj for k in ('x', 'y', 'w', 'h')):
        return {k: float(obj[k]) for k in ('x', 'y', 'w', 'h')}
    if 'at' in obj and 'size' in obj:
        return {'x': float(obj['at'][0]), 'y': float(obj['at'][1]), 'w': float(obj['size'][0]), 'h': float(obj['size'][1])}
    if 'bbox' in obj and len(obj['bbox']) >= 4:
        b = obj['bbox']
        return {'x': float(b[0]), 'y': float(b[1]), 'w': float(b[2]), 'h': float(b[3])}
    return None


def has_shadow(prop):
    if prop.get('contactShadow') is True or prop.get('contact_shadow') is True:
        return True
    shadow = prop.get('shadow')
    if shadow is True:
        return True
    if isinstance(shadow, dict) and shadow.get('contact') is not False and shadow.get('contactShadow') is not False:
        return True
    return False


def is_procedural(prop):
    shape = str(prop.get('shape') or prop.get('draw') or '').strip().lower()
    if shape in SHAPES or prop.get('primitive') is True:
        return True
    if not sprite_of(prop) and any(prop.get(k) for k in ('fill', 'color', 'fillStyle')):
        return True
    kind = norm_kind(prop.get('kind') or prop.get('type') or '')
    if kind in WORLD_KINDS and not sprite_of(prop):
        return True
    return False


def needs_solid(prop):
    if prop.get('walkable') is True:
        return False
    kind = norm_kind(prop.get('kind') or prop.get('type') or '')
    return kind in UNWALKABLE


def layer_entry(layers, canonical):
    if not isinstance(layers, dict):
        return None, None
    for name in LAYER_ALIASES[canonical]:
        if name in layers:
            return name, layers[name]
    return None, None


def art_refs(entry):
    """Image paths declared on a layer entry (object or list of objects)."""
    refs = []
    items = entry if isinstance(entry, list) else [entry]
    for item in items:
        if isinstance(item, str):
            refs.append(item)
        elif isinstance(item, dict):
            for key in ('art', 'sprite', 'src', 'image'):
                if item.get(key):
                    refs.append(str(item[key]))
            if any(item.get(k) for k in ('fill', 'color', 'fillStyle')) and not sprite_of(item) and not item.get('art'):
                refs.append(None)  # flat fill marker
    return refs


def sector_list(sector, key):
    if key in sector:
        return sector[key]
    layers = sector.get('layers') if isinstance(sector.get('layers'), dict) else {}
    if key in layers:
        return layers[key]
    return None


def xy_of(point):
    if isinstance(point, dict):
        return float(point['x']), float(point['y'])
    return float(point[0]), float(point[1])


def overlap_area(a, b):
    ox = min(a['x'] + a['w'], b['x'] + b['w']) - max(a['x'], b['x'])
    oy = min(a['y'] + a['h'], b['y'] + b['h']) - max(a['y'], b['y'])
    if ox <= 0 or oy <= 0:
        return 0.0
    return ox * oy


def point_in_rect(x, y, rect):
    return rect['x'] <= x < rect['x'] + rect['w'] and rect['y'] <= y < rect['y'] + rect['h']


def point_in_bounds(x, y, bounds):
    return bounds['x'] <= x < bounds['x'] + bounds['w'] and bounds['y'] <= y < bounds['y'] + bounds['h']


# ---------------------------------------------------------------- parse
def strip_comments(src):
    out = []
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c in '"\'':
            raw, i = _take_quoted(src, i)
            out.append(raw)
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            i += 2
            while i < n and src[i] != '\n':
                i += 1
            continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            i += 2
            while i + 1 < n and not (src[i] == '*' and src[i + 1] == '/'):
                if src[i] == '\n':
                    out.append('\n')
                i += 1
            i = min(n, i + 2)
            continue
        out.append(c)
        i += 1
    return ''.join(out)


def _take_quoted(src, i):
    q = src[i]
    j = i + 1
    while j < len(src):
        if src[j] == '\\':
            j += 2
            continue
        if src[j] == q:
            return src[i:j + 1], j + 1
        j += 1
    return src[i:], len(src)


def _balanced(src, start):
    depth = 0
    i, n = start, len(src)
    while i < n:
        c = src[i]
        if c in '"\'':
            _, i = _take_quoted(src, i)
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return src[start:i + 1]
        i += 1
    raise ValueError('unterminated object')


def extract_object(src):
    stripped = strip_comments(src)
    match = ASSIGN_RX.search(stripped)
    if match:
        start = stripped.find('{', match.start())
    else:
        start = stripped.find('{')
    if start < 0:
        raise ValueError('no map object in file')
    return _balanced(stripped, start)


def js_to_json(src):
    """Convert a JS object literal (no functions) into a JSON string."""
    out = []
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c in ' \t\r\n':
            out.append(c)
            i += 1
            continue
        if c in '"\'':
            raw, i = _take_quoted(src, i)
            out.append(json.dumps(_unescape_js(raw[1:-1]), ensure_ascii=False))
            continue
        if c == '-' or c.isdigit():
            j = i + 1
            while j < n and src[j] in '0123456789.eE+-':
                j += 1
            out.append(src[i:j])
            i = j
            continue
        if c.isalpha() or c in '_$':
            j = i + 1
            while j < n and (src[j].isalnum() or src[j] in '_$'):
                j += 1
            word = src[i:j]
            k = j
            while k < n and src[k] in ' \t\r\n':
                k += 1
            if word in ('function',) or (k < n and src[k:k + 2] == '=>'):
                raise ValueError('map object contains procedural code (%s)' % word)
            if k < n and src[k] == ':':
                out.append(json.dumps(word))
            elif word in ('true', 'false', 'null'):
                out.append(word)
            elif word == 'undefined':
                out.append('null')
            else:
                raise ValueError('unexpected identifier %s' % word)
            i = j
            continue
        if c == ',':
            k = i + 1
            while k < n and src[k] in ' \t\r\n':
                k += 1
            if k < n and src[k] in '}]':
                i += 1
                continue
        out.append(c)
        i += 1
    return ''.join(out)


def _unescape_js(body):
    out = []
    i, n = 0, len(body)
    while i < n:
        if body[i] != '\\':
            out.append(body[i])
            i += 1
            continue
        i += 1
        if i >= n:
            break
        esc = body[i]
        mapping = {'n': '\n', 'r': '\r', 't': '\t', '\\': '\\', "'": "'", '"': '"', '/': '/'}
        if esc in mapping:
            out.append(mapping[esc])
            i += 1
        elif esc == 'u' and i + 4 < n:
            out.append(chr(int(body[i + 1:i + 5], 16)))
            i += 5
        else:
            out.append(esc)
            i += 1
    return ''.join(out)


def parse_source(text, path):
    if path.endswith('.json'):
        return json.loads(text), text
    blob = extract_object(text)
    return json.loads(js_to_json(blob)), text


def load_manifest(path):
    with open(path, encoding='utf-8') as fh:
        text = fh.read()
    return parse_source(text, path)


def scan_procedural_draws(src):
    """Functions named drawTree / paintTorii / … that stroke primitives and never a sprite."""
    stripped = strip_comments(src)
    hits = []
    for match in DRAW_NAME_RX.finditer(stripped):
        brace = stripped.find('{', match.end())
        if brace < 0:
            continue
        try:
            body = _balanced(stripped, brace)
        except ValueError:
            continue
        if PRIM_RX.search(body) and not ASSET_RX.search(body):
            hits.append(match.group(1))
    return hits


# ---------------------------------------------------------------- images
def _open_image(path):
    from PIL import Image
    im = Image.open(path)
    im.load()
    return im


def texture_stats(im):
    from PIL import Image
    rgba = im.convert('RGBA')
    if max(rgba.size) > 160:
        scale = 160 / max(rgba.size)
        rgba = rgba.resize((max(1, int(rgba.width * scale)), max(1, int(rgba.height * scale))), Image.Resampling.BOX)
    px = rgba.load()
    w, h = rgba.size
    buckets = {}
    n = s1 = s2 = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 16:
                continue
            key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
            buckets[key] = buckets.get(key, 0) + 1
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            s1 += lum
            s2 += lum * lum
            n += 1
    if n == 0:
        return {'opaque': 0, 'distinct': 0, 'top': 1.0, 'std': 0.0, 'w': im.size[0], 'h': im.size[1]}
    distinct = sum(1 for v in buckets.values() if v / n > 0.02)
    top = max(buckets.values()) / n
    std = max(0.0, s2 / n - (s1 / n) ** 2) ** 0.5
    return {'opaque': n, 'distinct': distinct, 'top': round(top, 3), 'std': round(std, 2), 'w': im.size[0], 'h': im.size[1]}


def is_untextured(stats):
    if stats['opaque'] < 12:
        return True
    return stats['std'] < 4.0 or (stats['distinct'] <= 2 and stats['top'] >= 0.95)


def resolve_asset(root, ref):
    ref = ref.replace('\\', '/').lstrip('/')
    return os.path.normpath(os.path.join(root, ref)), ref


def judge_scale(kind, disp_h, ryo):
    ratio = disp_h / float(ryo or RYO_H)
    info = {'height_px': round(disp_h, 1), 'x_ryo': round(ratio, 2), 'ryo_px': ryo}
    if ratio > 8 or ratio < 0.08:
        info['note'] = 'absurd scale %.2fx Ryo (standing %d px)' % (ratio, ryo)
        return 'FAIL', info
    band = KIND_BAND.get(kind)
    if not band:
        if ratio > 6:
            info['note'] = 'unknown prop %.2fx Ryo' % ratio
            return 'WARN', info
        return 'PASS', info
    lo, hi = band
    info['band'] = [lo, hi]
    if ratio < lo * 0.65 or ratio > hi * 1.35:
        info['note'] = '%s is %.2fx Ryo, far outside %.2f–%.2fx' % (kind, ratio, lo, hi)
        return 'FAIL', info
    if ratio < lo or ratio > hi:
        info['note'] = '%s is %.2fx Ryo, outside the %.2f–%.2fx band' % (kind, ratio, lo, hi)
        return 'WARN', info
    return 'PASS', info


# ---------------------------------------------------------------- geometry
def grid_size(bounds, tile):
    cols = max(1, int(math.ceil(bounds['w'] / tile)))
    rows = max(1, int(math.ceil(bounds['h'] / tile)))
    return cols, rows


def cell_at(x, y, bounds, tile):
    return int(math.floor((x - bounds['x']) / tile)), int(math.floor((y - bounds['y']) / tile))


def cell_center(c, r, bounds, tile):
    return bounds['x'] + (c + 0.5) * tile, bounds['y'] + (r + 0.5) * tile


def rect_cells(rect, bounds, tile, cols, rows):
    cells = []
    if rect is None:
        return cells
    for r in range(rows):
        for c in range(cols):
            cx, cy = cell_center(c, r, bounds, tile)
            if point_in_rect(cx, cy, rect):
                cells.append((c, r))
    return cells


def solid_rects(sector):
    rects = []
    for col in sector_list(sector, 'colliders') or []:
        if not isinstance(col, dict) or col.get('solid') is False:
            continue
        rect = rect_of(col)
        if rect:
            rects.append(rect)
    for prop in sector_list(sector, 'props') or []:
        if not isinstance(prop, dict):
            continue
        if prop.get('walkable') is True or prop.get('solid') is not True:
            continue
        rect = rect_of(prop)
        if rect:
            rects.append(rect)
    return rects


def blocked_cells(sector, tile):
    bounds = sector['bounds']
    cols, rows = grid_size(bounds, tile)
    blocked = set()
    solids = solid_rects(sector)
    for r in range(rows):
        for c in range(cols):
            cx, cy = cell_center(c, r, bounds, tile)
            if any(point_in_rect(cx, cy, s) for s in solids):
                blocked.add((c, r))
    return {'cols': cols, 'rows': rows, 'blocked': blocked, 'bounds': bounds, 'solids': solids}


def lane_kind_min(kind, group):
    k = norm_kind(kind)
    if group == 'water' or k in ('boat', 'water', 'channel'):
        return MIN_BOAT
    if k in ('foot', 'shrine', 'trail', 'path'):
        return MIN_FOOT
    if k in ('bike', 'paved', 'toge', 'coastal', 'road') or group == 'bike':
        return MIN_BIKE
    if group == 'foot':
        return MIN_FOOT
    return MIN_FOOT


def is_toge(lane):
    blob = ' '.join(str(lane.get(k) or '') for k in ('id', 'name', 'kind', 'label', 'road'))
    return bool(TOGE_RX.search(blob))


def sector_blob(sector):
    return ' '.join(str(sector.get(k) or '') for k in ('id', 'name', 'description', 'label'))


def match_roles(sectors, roles):
    found, missing = {}, []
    for key, rx in roles:
        hit = next((s for s in sectors if rx.search(sector_blob(s))), None)
        if hit:
            found[key] = hit
        else:
            missing.append(key)
    return found, missing


def is_shrine_path(path):
    kind = norm_kind(path.get('kind') or '')
    if kind in ('bike', 'paved', 'coastal', 'toge'):
        return False
    blob = ' '.join([kind, str(path.get('id') or ''), str(path.get('name') or ''), str(path.get('label') or '')])
    return bool(SHRINE_RX.search(blob))


def sample_polyline(points, step):
    if len(points) < 2:
        return []
    samples = [points[0]]
    for a, b in zip(points, points[1:]):
        dist = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(math.ceil(dist / step)))
        for i in range(1, n + 1):
            t = i / n
            samples.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return samples


def clearance_at(points, width, solids, bounds, tile):
    """Smallest free perpendicular width along the polyline, and 1-tile pinches."""
    step = max(4.0, tile / 2.0)
    samples = sample_polyline(points, step)
    if len(samples) < 2:
        return None, []
    worst = width
    pinches = []
    probe = max(2.0, tile / 4.0)
    for i, (x, y) in enumerate(samples):
        nxt = samples[min(i + 1, len(samples) - 1)]
        prv = samples[max(i - 1, 0)]
        dx, dy = (nxt[0] - prv[0], nxt[1] - prv[1])
        length = math.hypot(dx, dy) or 1.0
        px, py = -dy / length, dx / length
        free = 0.0
        for sign in (-1.0, 1.0):
            dist = 0.0
            while dist + probe <= width / 2.0 + 1e-6:
                dist += probe
                sx, sy = x + px * sign * dist, y + py * sign * dist
                if not point_in_bounds(sx, sy, bounds) or any(point_in_rect(sx, sy, s) for s in solids):
                    dist -= probe
                    break
            free += max(0.0, dist)
        worst = min(worst, free)
        if free <= tile + 0.5:
            pinches.append({'x': round(x, 1), 'y': round(y, 1), 'free_px': round(free, 1)})
    return worst, pinches


def navigate(manifest, tile):
    """Flood-fill walkable cells from spawn, crossing sector transitions."""
    sectors = {s['id']: s for s in manifest.get('sectors') or [] if isinstance(s, dict) and s.get('id')}
    graphs = {}
    for sid, sector in sectors.items():
        if isinstance(sector.get('bounds'), dict):
            graphs[sid] = blocked_cells(sector, tile)
    spawn = manifest.get('spawn') or {}
    seen = set()
    if spawn.get('sector') not in graphs:
        return seen, graphs
    g0 = graphs[spawn['sector']]
    start = cell_at(float(spawn['x']), float(spawn['y']), g0['bounds'], tile)
    if not _inside(start, g0) or start in g0['blocked']:
        return seen, graphs
    q = deque([(spawn['sector'], start)])
    seen.add((spawn['sector'], start))
    warps = _warps(sectors, graphs, tile)
    while q:
        sid, cell = q.popleft()
        g = graphs[sid]
        c, r = cell
        for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nxt = (c + dc, r + dr)
            key = (sid, nxt)
            if key in seen or not _inside(nxt, g) or nxt in g['blocked']:
                continue
            seen.add(key)
            q.append(key)
        for dest_sid, dest_cell in warps.get((sid, cell), ()):
            key = (dest_sid, dest_cell)
            if key in seen:
                continue
            dg = graphs.get(dest_sid)
            if not dg or not _inside(dest_cell, dg) or dest_cell in dg['blocked']:
                continue
            seen.add(key)
            q.append(key)
    return seen, graphs


def _inside(cell, graph):
    c, r = cell
    return 0 <= c < graph['cols'] and 0 <= r < graph['rows']


def _warps(sectors, graphs, tile):
    warps = {}
    for sid, sector in sectors.items():
        if sid not in graphs:
            continue
        g = graphs[sid]
        for trans in sector_list(sector, 'transitions') or []:
            if not isinstance(trans, dict):
                continue
            dest = trans.get('to')
            if dest not in graphs:
                continue
            landing = trans.get('spawn') or trans.get('toSpawn')
            if not isinstance(landing, dict) or 'x' not in landing or 'y' not in landing:
                continue
            dest_cell = cell_at(float(landing['x']), float(landing['y']), graphs[dest]['bounds'], tile)
            rect = rect_of(trans)
            for cell in rect_cells(rect, g['bounds'], tile, g['cols'], g['rows']):
                warps.setdefault((sid, cell), []).append((dest, dest_cell))
    return warps


def _reachable_target(seen, sector_id, rect, graph):
    if graph is None or rect is None:
        return 'missing', []
    cells = rect_cells(rect, graph['bounds'], graph.get('tile', TILE), graph['cols'], graph['rows'])
    # tile is stored by caller via graph; rect_cells needs the same tile the grid used.
    walkable = [c for c in cells if c not in graph['blocked']]
    if not cells or not walkable:
        return 'blocked', cells
    if any((sector_id, c) in seen for c in walkable):
        return 'ok', walkable
    return 'unreachable', walkable


# ---------------------------------------------------------------- static checks
def check_manifest(data, root, report, source='', render=False, outdir=None, chapter=None):
    if not isinstance(data, dict):
        report.add('schema', 'parse', 'FAIL', {'note': 'map root must be an object'})
        return
    if chapter is None and data.get('chapter') in (3, 4):
        chapter = int(data['chapter'])
    if chapter is not None and data.get('chapter') not in (None, chapter):
        report.add('schema', 'chapter_mismatch', 'FAIL', {
            'note': 'file says chapter %s, flag says %s' % (data.get('chapter'), chapter),
        })
    ryo = int(data.get('ryoHeight') or RYO_H)
    if abs(ryo - RYO_H) > 8:
        report.add('schema', 'ryo_height', 'WARN', {'note': 'ryoHeight %s is far from the %d px standing sprite' % (ryo, RYO_H)})
    else:
        report.add('schema', 'ryo_height', 'PASS', {'ryo_px': ryo})
    tile = int(data.get('tile') or TILE)
    sectors = data.get('sectors')
    if not isinstance(sectors, list) or not sectors:
        report.add('schema', 'sectors', 'FAIL', {'note': 'sectors must be a non-empty list'})
        return
    ids = [s.get('id') for s in sectors if isinstance(s, dict)]
    if len(ids) != len(set(ids)) or any(not i for i in ids):
        report.add('schema', 'sector_ids', 'FAIL', {'note': 'every sector needs a unique id', 'ids': ids})
    else:
        report.add('schema', 'sector_ids', 'PASS', {'ids': ids})

    _check_chapter_shape(data, chapter, report)
    _check_fox(data, report)
    for hit in scan_procedural_draws(source):
        report.add('props', 'procedural_draw', 'FAIL', {
            'note': '%s draws with fillRect/arc and no sprite asset' % hit,
        }, hit)

    spawn = data.get('spawn') if isinstance(data.get('spawn'), dict) else {}
    report.add(
        'schema', 'spawn',
        'PASS' if spawn.get('sector') in ids and 'x' in spawn and 'y' in spawn else 'FAIL',
        {'spawn': spawn, 'note': 'spawn is {sector, x, y} inside a real sector'},
    )

    for sector in sectors:
        if isinstance(sector, dict):
            _check_sector(sector, root, report, ryo, tile)

    seen, graphs = navigate(data, tile)
    for g in graphs.values():
        g['tile'] = tile
    _check_spawn_cell(data, graphs, tile, report)
    _check_reach(data, seen, graphs, tile, report, chapter)
    _check_lanes(data, tile, report)
    _check_blocked_features(data, report)

    if render:
        _check_render(data, root, report, outdir or os.path.join(HERE, 'out', str(data.get('id') or 'map')))


def _check_chapter_shape(data, chapter, report):
    sectors = [s for s in data.get('sectors') or [] if isinstance(s, dict)]
    if chapter not in (3, 4):
        return
    report.add(
        'schema', 'four_sectors',
        'PASS' if len(sectors) == 4 else 'FAIL',
        {'note': 'chapter %d is 4 linked sectors' % chapter, 'sectors': len(sectors)},
    )
    missing_keys = []
    for sector in sectors:
        need = ['bikeLanes', 'bikeParkSpots']
        if chapter == 4:
            need += ['boatDocks', 'waterways']
        if chapter == 3:
            need.append('paths')
        for key in need:
            if sector_list(sector, key) is None:
                missing_keys.append('%s.%s' % (sector.get('id'), key))
    report.add(
        'schema', 'sector_keys',
        'PASS' if not missing_keys else 'FAIL',
        {'missing': missing_keys, 'note': 'declare the list even when it is empty'},
    )
    if chapter == 3:
        lanes = [l for s in sectors for l in (sector_list(s, 'bikeLanes') or []) if isinstance(l, dict)]
        paths = [p for s in sectors for p in (sector_list(s, 'paths') or []) if isinstance(p, dict)]
        parks = [p for s in sectors for p in (sector_list(s, 'bikeParkSpots') or []) if isinstance(p, dict)]
        toge = [l for l in lanes if is_toge(l)]
        shrine = [p for p in paths if is_shrine_path(p)]
        torii = [p for p in parks if norm_kind(p.get('kind') or '') == 'torii' or TOGE_RX.search(str(p.get('id') or '')) or re.search(r'torii', str(p.get('kind') or '') + str(p.get('id') or ''), re.I)]
        report.add('schema', 'toge_road', 'PASS' if toge else 'FAIL', {
            'note': 'a paved tōge bike road (id, name, or kind contains toge / tōge / touge)',
            'lanes': [l.get('id') for l in lanes],
        })
        report.add('schema', 'shrine_trail', 'PASS' if shrine else 'FAIL', {
            'note': 'a foot-only shrine trail (kind or id contains shrine, foot, or trail)',
        })
        report.add('schema', 'torii_park', 'PASS' if torii else 'FAIL', {
            'note': 'a torii bike-park spot',
        })
        _found, missing_roles = match_roles(sectors, CH3_ROLES)
        report.add('schema', 'sector_plan', 'PASS' if not missing_roles else 'FAIL', {
            'note': 'the four sectors are Trailhead Tea House, Cedar Switchbacks, Bamboo Grove / Forward Camp, and Summit Great Shrine',
            'missing': missing_roles,
        })
    if chapter == 4:
        bare = []
        docks = 0
        ways = 0
        lanes = 0
        for sector in sectors:
            d = [x for x in (sector_list(sector, 'boatDocks') or []) if isinstance(x, dict)]
            w = [x for x in (sector_list(sector, 'waterways') or []) if isinstance(x, dict)]
            b = [x for x in (sector_list(sector, 'bikeLanes') or []) if isinstance(x, dict)]
            docks += len(d)
            ways += len(w)
            lanes += len(b)
            if not d or not b:
                bare.append(sector.get('id'))
        report.add('schema', 'quadrants_ready', 'PASS' if not bare else 'FAIL', {
            'note': 'each harbor quadrant has a bike lane and a boat dock',
            'missing': bare,
        })
        report.add('schema', 'waterways', 'PASS' if ways else 'FAIL', {'note': 'at least one boat channel', 'n': ways})
        report.add('schema', 'bike_lanes', 'PASS' if lanes else 'FAIL', {'n': lanes})
        report.add('schema', 'boat_docks', 'PASS' if docks else 'FAIL', {'n': docks})
        _found, missing_roles = match_roles(sectors, CH4_ROLES)
        report.add('schema', 'sector_plan', 'PASS' if not missing_roles else 'FAIL', {
            'note': 'the four quadrants are Fish Market, Pier 4, Drydock / Shipyard, and Tide-Gate Breakwater',
            'missing': missing_roles,
        })


def _check_fox(data, report):
    hits = []
    def walk(obj):
        if isinstance(obj, dict):
            for key, val in obj.items():
                if key in SKIP_STRING_KEYS:
                    continue
                if key in TEXT_KEYS:
                    if isinstance(val, str) and FOX_RX.search(val):
                        hits.append('%s: %s' % (key, val[:80]))
                    elif isinstance(val, list):
                        for item in val:
                            if isinstance(item, str) and FOX_RX.search(item):
                                hits.append('%s: %s' % (key, item[:80]))
                    else:
                        walk(val)
                else:
                    walk(val)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)
    walk(data)
    report.add('text', 'fox_fire', 'PASS' if not hits else 'FAIL', {
        'note': 'no Fox Fire / Foxfire / nine-tail motif in titles, labels, or descriptions',
        'hits': hits[:8],
    })


def _check_sector(sector, root, report, ryo, tile):
    sid = str(sector.get('id') or '?')
    missing = [k for k in ('id', 'name', 'biome', 'bounds') if not sector.get(k)]
    bounds = sector.get('bounds')
    bounds_ok = isinstance(bounds, dict) and all(isinstance(bounds.get(k), (int, float)) and (k in ('x', 'y') or bounds.get(k) > 0) for k in ('x', 'y', 'w', 'h'))
    if missing or not bounds_ok:
        report.add('schema', 'sector_meta', 'FAIL', {'missing': missing, 'bounds': bounds}, sid)
    else:
        report.add('schema', 'sector_meta', 'PASS', {'name': sector.get('name'), 'biome': sector.get('biome')}, sid)
    _check_layers(sector, root, report, sid)
    props = sector_list(sector, 'props') or []
    world = [p for p in props if isinstance(p, dict) and norm_kind(p.get('kind') or p.get('type') or '') in WORLD_KINDS]
    if len(world) < 3:
        report.add('props', 'sparse', 'WARN', {'note': 'sector has %d hand-drawn world props; a lush screen wants at least 3' % len(world), 'n': len(world)}, sid)
    else:
        report.add('props', 'density', 'PASS', {'n': len(world)}, sid)
    for prop in props:
        if isinstance(prop, dict):
            _check_prop(prop, root, report, ryo, sid)
    for col in sector_list(sector, 'colliders') or []:
        if isinstance(col, dict) and norm_kind(col.get('kind') or '') in WORLD_KINDS:
            report.add('colliders', 'disguised_prop', 'FAIL', {
                'note': 'a %s is an invisible collider; draw it as a sprite prop' % norm_kind(col.get('kind')),
            }, '%s/%s' % (sid, col.get('id') or 'collider'))


def _check_layers(sector, root, report, sid):
    layers = sector.get('layers')
    if not isinstance(layers, dict):
        report.add('schema', 'layers', 'FAIL', {'note': 'layers object is required'}, sid)
        return
    missing = []
    for name in ART_LAYERS + ('props', 'colliders', 'transitions'):
        key, entry = layer_entry(layers, name) if name in LAYER_ALIASES else (name if name in layers else None, layers.get(name))
        if name in ('props', 'colliders', 'transitions'):
            if name not in layers or not isinstance(layers.get(name), list):
                missing.append(name)
        elif entry is None:
            missing.append(name)
    _, canopy = layer_entry(layers, 'canopy')
    _, water = layer_entry(layers, 'water')
    if canopy is None and water is None:
        missing.append('canopy|water')
    if missing:
        report.add('schema', 'layers', 'FAIL', {
            'note': 'need ground, elevation, atmosphere, props, colliders, transitions, and canopy or water',
            'missing': missing,
        }, sid)
    else:
        report.add('schema', 'layers', 'PASS', {}, sid)
    for name in ART_LAYERS + ('canopy', 'water'):
        key, entry = layer_entry(layers, name)
        if entry is None:
            continue
        for ref in art_refs(entry):
            label = '%s/%s' % (sid, key or name)
            if ref is None:
                report.add('layers', 'flat_fill', 'FAIL', {'note': '%s is a flat color fill, not a painted layer' % (key or name)}, label)
                continue
            _check_layer_art(ref, root, report, label)


def _check_layer_art(ref, root, report, target):
    if not isinstance(ref, str) or not ref.lower().endswith(('.png', '.webp')):
        report.add('layers', 'art_format', 'FAIL', {'note': 'layer art must be a png or webp', 'ref': ref}, target)
        return
    if 'assets/' not in ref.replace('\\', '/'):
        report.add('layers', 'asset_path', 'FAIL', {'note': 'layer art lives under assets/', 'ref': ref}, target)
        return
    full, rel = resolve_asset(root, ref)
    if not os.path.isfile(full):
        report.add('layers', 'missing_art', 'FAIL', {'note': 'missing layer art %s' % rel}, target)
        return
    try:
        stats = texture_stats(_open_image(full))
    except Exception as exc:
        report.add('layers', 'missing_art', 'FAIL', {'note': 'unreadable layer art: %s' % exc}, target)
        return
    if is_untextured(stats):
        report.add('layers', 'untextured', 'FAIL', {'note': 'layer image is a flat untextured fill', 'stats': stats}, target)
    else:
        long_side = max(stats['w'], stats['h'])
        if long_side > 4096:
            report.add('layers', 'texture_size', 'FAIL', {'note': 'layer %d px is too large for a phone' % long_side}, target)
        elif long_side > 2048:
            report.add('layers', 'texture_size', 'WARN', {'note': 'layer %d px is heavy on a phone' % long_side}, target)
        else:
            report.add('layers', 'painted', 'PASS', {'ref': rel, 'px': [stats['w'], stats['h']]}, target)


def _check_prop(prop, root, report, ryo, sid):
    pid = str(prop.get('id') or prop.get('kind') or 'prop')
    target = '%s/%s' % (sid, pid)
    kind = norm_kind(prop.get('kind') or prop.get('type') or '')
    if is_procedural(prop):
        report.add('props', 'procedural', 'FAIL', {
            'note': '%s is a vector/rect/circle prop with no hand-drawn sprite' % (kind or pid),
            'kind': kind,
        }, target)
        return
    ref = sprite_of(prop)
    if kind not in WORLD_KINDS and not ref:
        return
    if not ref:
        report.add('props', 'procedural', 'FAIL', {'note': '%s has no sprite' % (kind or pid)}, target)
        return
    rel_key = ref.replace('\\', '/')
    if not rel_key.lower().endswith(('.png', '.webp')):
        report.add('props', 'vector_asset', 'FAIL', {'note': 'sprite must be png or webp, not %s' % rel_key}, target)
        return
    if 'assets/' not in rel_key:
        report.add('props', 'asset_path', 'FAIL', {'note': 'prop sprite must live under assets/', 'ref': rel_key}, target)
        return
    full, rel = resolve_asset(root, ref)
    if not os.path.isfile(full):
        report.add('props', 'missing_asset', 'FAIL', {'note': 'missing sprite %s' % rel}, target)
        return
    try:
        im = _open_image(full)
    except Exception as exc:
        report.add('props', 'missing_asset', 'FAIL', {'note': 'unreadable sprite: %s' % exc}, target)
        return
    stats = texture_stats(im)
    long_side = max(im.size)
    if long_side > MAX_PROP_PX:
        report.add('props', 'ultra_hd', 'FAIL', {'note': 'prop texture is %dx%d; cap is %d px' % (im.size[0], im.size[1], MAX_PROP_PX)}, target)
    elif long_side > PROP_WARN_PX:
        report.add('props', 'ultra_hd', 'WARN', {'note': 'prop texture is %dx%d, close to the %d px cap' % (im.size[0], im.size[1], MAX_PROP_PX)}, target)
    else:
        report.add('props', 'resolution', 'PASS', {'px': list(im.size)}, target)
    if is_untextured(stats):
        report.add('props', 'untextured', 'FAIL', {'note': 'sprite is a flat untextured fill', 'stats': stats}, target)
    else:
        report.add('props', 'hand_drawn', 'PASS', {'std': stats['std'], 'distinct': stats['distinct']}, target)
    rect = rect_of(prop)
    disp_h = rect['h'] if rect else im.size[1]
    disp_w = rect['w'] if rect else im.size[0]
    if kind in KIND_BAND or kind in WORLD_KINDS:
        status, info = judge_scale(kind, disp_h, ryo)
        if kind not in LONG_KINDS and disp_w / float(ryo) > 8:
            status = 'FAIL'
            info = dict(info, note='width %.0f px is %.1fx Ryo' % (disp_w, disp_w / float(ryo)))
        report.add('props', 'scale', status, info, target)
    if im.size[1] > 0 and disp_h > im.size[1] * 2.5:
        report.add('props', 'upscale', 'FAIL', {'note': 'drawn at %.0f px from a %d px sprite' % (disp_h, im.size[1])}, target)
    elif im.size[1] > 0 and disp_h > im.size[1] * 1.25:
        report.add('props', 'upscale', 'WARN', {'note': 'drawn larger than the sprite (%0.f vs %d)' % (disp_h, im.size[1])}, target)
    grounded = prop.get('grounded') is not False and prop.get('wall') is not True
    if grounded and kind in WORLD_KINDS:
        report.add('props', 'contact_shadow', 'PASS' if has_shadow(prop) else 'FAIL', {
            'note': 'grounded props declare contactShadow: true',
        }, target)
    if needs_solid(prop):
        report.add('props', 'solid', 'PASS' if prop.get('solid') is True else 'FAIL', {
            'note': 'unwalkable %s needs solid: true' % kind,
        }, target)


def _check_spawn_cell(data, graphs, tile, report):
    spawn = data.get('spawn') or {}
    sid = spawn.get('sector')
    g = graphs.get(sid)
    if not g or 'x' not in spawn:
        return
    cell = cell_at(float(spawn['x']), float(spawn['y']), g['bounds'], tile)
    if not _inside(cell, g):
        report.add('reach', 'spawn', 'FAIL', {'note': 'spawn is outside the sector bounds', 'cell': cell}, sid)
    elif cell in g['blocked']:
        report.add('reach', 'spawn', 'FAIL', {'note': 'spawn cell is solid; Ryo cannot stand there', 'cell': cell}, sid)
    else:
        report.add('reach', 'spawn', 'PASS', {'cell': list(cell)}, sid)


def _boat_only_ids(data, chapter):
    if chapter != 4:
        return set()
    sectors = [s for s in data.get('sectors') or [] if isinstance(s, dict)]
    found, _missing = match_roles(sectors, CH4_ROLES)
    hit = found.get('breakwater')
    return {hit['id']} if hit else set()


def _channel_reaches(data, reached_sectors, boat_only):
    """A walk-reached quadrant with a channel can land at a breakwater dock."""
    if not boat_only:
        return set()
    linked = False
    for sector in data.get('sectors') or []:
        if not isinstance(sector, dict):
            continue
        if sector.get('id') in reached_sectors and sector_list(sector, 'waterways'):
            linked = True
            break
    if not linked:
        return set()
    reached = set()
    for sector in data.get('sectors') or []:
        if isinstance(sector, dict) and sector.get('id') in boat_only and (sector_list(sector, 'boatDocks') or sector_list(sector, 'waterways')):
            reached.add(sector['id'])
    return reached


def _check_reach(data, seen, graphs, tile, report, chapter=None):
    sectors = [s for s in data.get('sectors') or [] if isinstance(s, dict) and s.get('id') in graphs]
    reached_sectors = {sid for sid, _ in seen}
    spawn_sid = (data.get('spawn') or {}).get('sector')
    boat_only = _boat_only_ids(data, chapter)
    by_boat = _channel_reaches(data, reached_sectors, boat_only)
    for sector in sectors:
        sid = sector['id']
        if sid in boat_only:
            _check_boat_only(sector, by_boat, graphs, report)
            continue
        if sid != spawn_sid:
            report.add('reach', 'sector', 'PASS' if sid in reached_sectors else 'FAIL', {
                'note': 'sector is reachable from spawn' if sid in reached_sectors else 'no transition path from spawn reaches this sector',
            }, sid)
        _reach_group(sector, 'transitions', 'transition', seen, graphs, report)
        _reach_group(sector, 'bikeParkSpots', 'bike_park', seen, graphs, report)
        _reach_group(sector, 'boatDocks', 'boat_dock', seen, graphs, report)
        for trans in sector_list(sector, 'transitions') or []:
            if isinstance(trans, dict) and trans.get('to') in boat_only and trans.get('by') not in ('boat', 'water') and trans.get('mode') not in ('boat', 'water'):
                report.add('reach', 'breakwater_by_boat', 'FAIL', {
                    'note': 'Tide-Gate Breakwater is reached by boat across the channel, not by a foot transition',
                }, '%s/%s' % (sid, trans.get('id') or 'door'))
        for trans in sector_list(sector, 'transitions') or []:
            if not isinstance(trans, dict):
                continue
            dest = trans.get('to')
            back = False
            dest_sector = next((s for s in sectors if s.get('id') == dest), None)
            if dest_sector:
                for other in sector_list(dest_sector, 'transitions') or []:
                    if isinstance(other, dict) and other.get('to') == sid:
                        back = True
            if not back and trans.get('oneWay') is not True:
                report.add('reach', 'one_way', 'WARN', {
                    'note': 'transition %s has no return from %s; set oneWay with a reason if that is intended' % (trans.get('id'), dest),
                }, '%s/%s' % (sid, trans.get('id') or 'door'))
            opening = 0
            rect = rect_of(trans)
            if rect:
                opening = max(rect['w'], rect['h'])
            report.add('transitions', 'opening', 'PASS' if opening >= DOOR_OPENING else 'FAIL', {
                'note': 'doorway opening is %.0f px (minimum %d, so Ryo is not squeezed through 1 tile)' % (opening, DOOR_OPENING),
            }, '%s/%s' % (sid, trans.get('id') or 'door'))
            if not isinstance(trans.get('spawn') or trans.get('toSpawn'), dict):
                report.add('transitions', 'landing', 'FAIL', {'note': 'transition needs spawn: {x, y} in the destination sector'}, '%s/%s' % (sid, trans.get('id') or 'door'))


def _check_boat_only(sector, by_boat, graphs, report):
    """The SE breakwater is entered by boat. Foot doors to it fail; its dock must still be a clear stand."""
    sid = sector['id']
    arrived = sid in by_boat
    report.add('reach', 'by_boat', 'PASS' if arrived else 'FAIL', {
        'note': 'a channel in a sector you can walk to reaches this dock' if arrived else 'no waterway connects spawn to the breakwater',
    }, sid)
    for trans in sector_list(sector, 'transitions') or []:
        if not isinstance(trans, dict):
            continue
        if trans.get('by') in ('boat', 'water') or trans.get('mode') in ('boat', 'water'):
            continue
        report.add('reach', 'breakwater_by_boat', 'FAIL', {
            'note': 'Tide-Gate Breakwater has no foot link; cross by boat',
        }, '%s/%s' % (sid, trans.get('id') or 'door'))
    g = graphs.get(sid)
    for key, check in (('boatDocks', 'boat_dock'), ('bikeParkSpots', 'bike_park')):
        for item in sector_list(sector, key) or []:
            if not isinstance(item, dict):
                continue
            target = '%s/%s' % (sid, item.get('id') or check)
            state, _cells = _reachable_target(set(), sid, rect_of(item), g)
            if state == 'blocked':
                report.add('reach', check, 'FAIL', {'note': 'no walkable cell inside; a solid covers it'}, target)
            elif not arrived:
                report.add('reach', check, 'FAIL', {'note': 'not reachable by boat from spawn'}, target)
            else:
                report.add('reach', check, 'PASS', {'note': 'clear stand, entered by boat'}, target)


def _reach_group(sector, key, check, seen, graphs, report):
    sid = sector['id']
    g = graphs.get(sid)
    items = sector_list(sector, key) or []
    for item in items:
        if not isinstance(item, dict):
            continue
        target = '%s/%s' % (sid, item.get('id') or check)
        state, _cells = _reachable_target(seen, sid, rect_of(item), g)
        if state == 'ok':
            report.add('reach', check, 'PASS', {}, target)
        elif state == 'blocked':
            report.add('reach', check, 'FAIL', {'note': 'no walkable cell inside; a solid covers it'}, target)
        else:
            report.add('reach', check, 'FAIL', {'note': 'not reachable from spawn'}, target)


def _check_lanes(data, tile, report):
    groups = (
        ('bikeLanes', 'bike'),
        ('paths', 'foot'),
        ('waterways', 'water'),
    )
    for sector in data.get('sectors') or []:
        if not isinstance(sector, dict) or not isinstance(sector.get('bounds'), dict):
            continue
        sid = sector['id']
        solids = solid_rects(sector)
        bounds = sector['bounds']
        for key, group in groups:
            lanes = sector_list(sector, key)
            if not lanes:
                continue
            for lane in lanes:
                if not isinstance(lane, dict):
                    continue
                _check_one_lane(lane, group, solids, bounds, tile, report, sid)


def _check_one_lane(lane, group, solids, bounds, tile, report, sid):
    target = '%s/%s' % (sid, lane.get('id') or group)
    try:
        points = [xy_of(p) for p in lane.get('points') or []]
    except (TypeError, KeyError, IndexError, ValueError):
        report.add('lanes', 'geometry', 'FAIL', {'note': 'points must be [[x, y], …]'}, target)
        return
    if len(points) < 2:
        report.add('lanes', 'geometry', 'FAIL', {'note': 'a lane needs at least two points'}, target)
        return
    width = float(lane.get('width') or 0)
    required = lane_kind_min(lane.get('kind'), group)
    if width < required:
        report.add('lanes', 'min_width', 'FAIL', {
            'note': '%s width %.0f px is under the %d px minimum' % (group, width, required),
        }, target)
    else:
        report.add('lanes', 'min_width', 'PASS', {'width': width, 'minimum': required}, target)
    worst, pinches = clearance_at(points, width or required, solids, bounds, tile)
    if worst is None:
        return
    if pinches:
        report.add('lanes', 'bottleneck', 'FAIL', {
            'note': 'free width collapses to one tile (%d px); Ryo or the bike gets wedged' % tile,
            'pinches': pinches[:4],
            'free_px': round(worst, 1),
        }, target)
    elif worst + 0.5 < required:
        report.add('lanes', 'clearance', 'FAIL', {
            'note': 'solids pinch the lane to %.0f px (minimum %d)' % (worst, required),
            'free_px': round(worst, 1),
        }, target)
    else:
        report.add('lanes', 'clearance', 'PASS', {'free_px': round(worst, 1)}, target)


def _check_blocked_features(data, report):
    for sector in data.get('sectors') or []:
        if not isinstance(sector, dict):
            continue
        sid = sector['id']
        solids = []
        for prop in sector_list(sector, 'props') or []:
            if isinstance(prop, dict) and prop.get('solid') is True and prop.get('walkable') is not True:
                rect = rect_of(prop)
                if rect:
                    solids.append((prop, rect))
        features = []
        for key, label in (('transitions', 'transition'), ('bikeParkSpots', 'spot'), ('boatDocks', 'spot')):
            for item in sector_list(sector, key) or []:
                if isinstance(item, dict) and rect_of(item):
                    features.append((label, item, rect_of(item)))
        for prop in sector_list(sector, 'props') or []:
            if isinstance(prop, dict) and (norm_kind(prop.get('kind') or '') == 'bridge' or prop.get('bridge') is True):
                rect = rect_of(prop)
                if rect:
                    features.append(('bridge', prop, rect))
                if prop.get('solid') is True and prop.get('walkable') is not True:
                    report.add('props', 'bridge_solid', 'FAIL', {
                        'note': 'a bridge deck is walkable; put solid: true on the rails, not the deck',
                    }, '%s/%s' % (sid, prop.get('id') or 'bridge'))
        for prop, prect in solids:
            for label, item, frect in features:
                if prop is item:
                    continue
                area = frect['w'] * frect['h']
                if area <= 0:
                    continue
                frac = overlap_area(prect, frect) / area
                if frac >= BLOCK_OVERLAP:
                    check = {'transition': 'prop_blocks_transition', 'spot': 'prop_blocks_spot', 'bridge': 'prop_blocks_bridge'}[label]
                    report.add('clearance', check, 'FAIL', {
                        'note': '%s covers %.0f%% of %s' % (prop.get('id'), frac * 100, item.get('id') or label),
                        'fraction': round(frac, 2),
                    }, '%s/%s' % (sid, item.get('id') or label))


# ---------------------------------------------------------------- render
def tile_flat(std, top, distinct):
    return std < 12.0 and top >= 0.85 and distinct <= 6


def water_exempt(std, in_water):
    """Open water with wave or reflection variance is not a dead zone."""
    return bool(in_water) and std >= 8.0


def analyze_image(im, water_rects=None):
    from PIL import Image
    rgb = im.convert('RGB')
    w, h = rgb.size
    tile = 32 if min(w, h) >= 160 else 16
    px = rgb.load()
    water_rects = water_rects or []
    tiles = []
    for ty in range(0, h - tile + 1, tile):
        for tx in range(0, w - tile + 1, tile):
            tiles.append(_tile_stat(px, tx, ty, tile, water_rects))
    regions = _flat_regions(tiles, tile)
    dead = []
    image_area = float(w * h)
    for region in regions:
        frac = region['area'] / image_area
        if frac >= 0.08 or (region['tiles'] >= 8 and frac >= 0.05):
            dead.append({
                'tiles': region['tiles'],
                'fraction': round(frac, 3),
                'mean': region['mean'],
                'bbox': region['bbox'],
            })
    neon = _neon_blocks(px, w, h)
    depth = _depth_range(px, w, h)
    palette = _palette(px, w, h)
    return {'dead_zones': dead, 'neon': neon, 'depth_range': round(depth, 2), 'saturation': round(palette, 3), 'size': [w, h]}


def _tile_stat(px, tx, ty, tile, water_rects):
    buckets = {}
    s1 = s2 = n = 0
    sr = sg = sb = 0
    for y in range(ty, ty + tile):
        for x in range(tx, tx + tile):
            r, g, b = px[x, y][:3]
            key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
            buckets[key] = buckets.get(key, 0) + 1
            lum = 0.3 * r + 0.59 * g + 0.11 * b
            s1 += lum
            s2 += lum * lum
            sr += r
            sg += g
            sb += b
            n += 1
    n = max(n, 1)
    distinct = sum(1 for v in buckets.values() if v / n > 0.02)
    top = max(buckets.values()) / n if buckets else 1
    std = max(0.0, s2 / n - (s1 / n) ** 2) ** 0.5
    cx, cy = tx + tile / 2.0, ty + tile / 2.0
    in_water = any(point_in_rect(cx, cy, rect) for rect in water_rects)
    flat = tile_flat(std, top, distinct) and not water_exempt(std, in_water)
    return {
        'tx': tx, 'ty': ty, 'flat': flat, 'std': std, 'in_water': in_water,
        'mean': (sr / n, sg / n, sb / n),
    }


def _flat_regions(tiles, tile):
    by_pos = {(t['tx'], t['ty']): t for t in tiles}
    seen = set()
    regions = []
    for t in tiles:
        if not t['flat'] or (t['tx'], t['ty']) in seen:
            continue
        q = deque([(t['tx'], t['ty'])])
        seen.add((t['tx'], t['ty']))
        members = []
        while q:
            x, y = q.popleft()
            cur = by_pos[(x, y)]
            members.append(cur)
            for dx, dy in ((tile, 0), (-tile, 0), (0, tile), (0, -tile)):
                nxt = (x + dx, y + dy)
                other = by_pos.get(nxt)
                if not other or nxt in seen or not other['flat']:
                    continue
                if _color_dist(cur['mean'], other['mean']) > 28:
                    continue
                seen.add(nxt)
                q.append(nxt)
        xs = [m['tx'] for m in members]
        ys = [m['ty'] for m in members]
        regions.append({
            'tiles': len(members),
            'area': len(members) * tile * tile,
            'mean': [round(sum(m['mean'][i] for m in members) / len(members)) for i in range(3)],
            'bbox': [min(xs), min(ys), max(xs) + tile, max(ys) + tile],
        })
    return regions


def _color_dist(a, b):
    return math.sqrt(sum((a[i] - b[i]) ** 2 for i in range(3)))


def _neon_pixel(r, g, b):
    if r > 220 and b > 220 and g < 50:
        return 'magenta'
    if g > 220 and b > 220 and r < 50:
        return 'cyan'
    return ''


def _neon_blocks(px, w, h):
    blocks = []
    seen = set()
    step = 1 if w * h < 400000 else 2
    for y in range(0, h, step):
        for x in range(0, w, step):
            if (x, y) in seen:
                continue
            kind = _neon_pixel(*px[x, y][:3])
            if not kind:
                continue
            q = deque([(x, y)])
            seen.add((x, y))
            n = 0
            while q:
                cx, cy = q.popleft()
                n += 1
                for dx, dy in ((step, 0), (-step, 0), (0, step), (0, -step)):
                    nx, ny = cx + dx, cy + dy
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or (nx, ny) in seen:
                        continue
                    if _neon_pixel(*px[nx, ny][:3]) != kind:
                        continue
                    seen.add((nx, ny))
                    q.append((nx, ny))
            area = n * step * step
            if area >= 144:
                blocks.append({'kind': kind, 'px': area, 'at': [x, y]})
    return blocks


def _depth_range(px, w, h):
    bands = []
    for i in range(3):
        y0, y1 = int(h * i / 3), int(h * (i + 1) / 3)
        acc = n = 0
        for y in range(y0, max(y0 + 1, y1), max(1, (y1 - y0) // 24 or 1)):
            for x in range(0, w, max(1, w // 24)):
                r, g, b = px[x, y][:3]
                acc += 0.3 * r + 0.59 * g + 0.11 * b
                n += 1
        bands.append(acc / max(1, n))
    return max(bands) - min(bands)


def _palette(px, w, h):
    sats = []
    for y in range(0, h, max(1, h // 40)):
        for x in range(0, w, max(1, w // 40)):
            r, g, b = px[x, y][:3]
            mx, mn = max(r, g, b), min(r, g, b)
            sats.append(0 if mx == 0 else (mx - mn) / mx)
    return sum(sats) / max(1, len(sats))


def phone_closeup(im):
    from PIL import Image
    rgb = im.convert('RGB')
    w, h = rgb.size
    if w >= 780 and h >= 1688:
        left, top = (w - 780) // 2, (h - 1688) // 2
        crop = rgb.crop((left, top, left + 780, top + 1688))
        return crop.resize((PHONE_W, PHONE_H), Image.Resampling.LANCZOS)
    if w >= PHONE_W and h >= PHONE_H:
        left, top = (w - PHONE_W) // 2, (h - PHONE_H) // 2
        return rgb.crop((left, top, left + PHONE_W, top + PHONE_H))
    canvas = Image.new('RGB', (PHONE_W, PHONE_H), (18, 22, 28))
    canvas.paste(rgb, ((PHONE_W - w) // 2, (PHONE_H - h) // 2))
    return canvas


def judge_frame_times(times, viewport=(PHONE_W, PHONE_H), dpr=2):
    info = {'viewport': list(viewport), 'device_scale_factor': dpr, 'samples': len(times or [])}
    if not times:
        info['note'] = 'no frame samples'
        return 'WARN', info
    avg = statistics.fmean(times)
    p95 = _percentile(times, 95)
    info.update(avg_ms=round(avg, 2), p95_ms=round(p95, 2), budget_ms=FRAME_BUDGET_MS)
    if len(times) < 20 and avg <= FRAME_BUDGET_MS and p95 <= P95_FAIL_MS:
        info['note'] = 'fewer than 20 frames; sample a longer stretch on device'
        return 'WARN', info
    if avg > FRAME_BUDGET_MS or p95 > P95_FAIL_MS:
        info['note'] = 'average %.1f ms, p95 %.1f ms; phone budget is %.1f ms' % (avg, p95, FRAME_BUDGET_MS)
        return 'FAIL', info
    if p95 > P95_WARN_MS:
        info['note'] = 'p95 %.1f ms spikes above %.1f ms' % (p95, P95_WARN_MS)
        return 'WARN', info
    info['note'] = 'average %.1f ms at %dx%d @ %dx' % (avg, viewport[0], viewport[1], dpr)
    return 'PASS', info


def _percentile(values, p):
    ordered = sorted(values)
    if not ordered:
        return 0.0
    if len(ordered) == 1:
        return float(ordered[0])
    k = (len(ordered) - 1) * (p / 100.0)
    lo, hi = math.floor(k), math.ceil(k)
    if lo == hi:
        return float(ordered[int(k)])
    return float(ordered[lo] * (hi - k) + ordered[hi] * (k - lo))


def _check_render(data, root, report, outdir):
    os.makedirs(outdir, exist_ok=True)
    renders = data.get('renders') if isinstance(data.get('renders'), dict) else {}
    sectors = renders.get('sectors') or []
    harness = data.get('harness') or renders.get('harness')
    if harness and not sectors:
        _render_playwright(harness, root, data, report, outdir)
        return
    if not sectors:
        sibling = _find_harness(data, root)
        if sibling:
            _render_playwright(sibling, root, data, report, outdir)
            return
        report.add('render', 'no_target', 'FAIL', {
            'note': 'no renders.sectors images and no preview harness; --render needs one of them',
        })
        return
    for entry in sectors:
        if not isinstance(entry, dict):
            continue
        _check_render_entry(entry, root, report, outdir)
    times = renders.get('frameTimesMs') or renders.get('frame_times_ms')
    if times:
        status, info = judge_frame_times(list(times))
        report.add('perf', 'frame_budget', status, info, '390x844@2x')
    else:
        report.add('perf', 'frame_budget', 'WARN', {
            'note': 'no frameTimesMs on the render manifest and no harness was measured',
            'viewport': [PHONE_W, PHONE_H],
            'device_scale_factor': 2,
        }, '390x844@2x')


def _find_harness(data, root):
    mid = str(data.get('id') or '')
    candidates = [
        os.path.join(root, 'chapters', mid + '.preview.html'),
        os.path.join(root, 'chapters', 'preview.html'),
    ]
    for path in candidates:
        if os.path.isfile(path):
            return path
    return ''


def _check_render_entry(entry, root, report, outdir):
    sid = str(entry.get('id') or 'sector')
    ref = entry.get('overview') or entry.get('image')
    if not ref:
        report.add('render', 'overview', 'FAIL', {'note': 'sector render needs an overview image'}, sid)
        return
    full, rel = resolve_asset(root, ref) if not os.path.isabs(ref) else (ref, ref)
    if not os.path.isfile(full):
        # also try beside the manifest root literally
        report.add('render', 'overview', 'FAIL', {'note': 'missing overview %s' % rel}, sid)
        return
    im = _open_image(full)
    water = []
    for rect in entry.get('waterRects') or entry.get('water') or []:
        got = rect_of(rect) if isinstance(rect, dict) else None
        if got:
            water.append(got)
    result = analyze_image(im, water)
    if result['dead_zones']:
        report.add('render', 'dead_zone', 'FAIL', {
            'note': 'flat untextured region in %s' % sid,
            'regions': result['dead_zones'][:4],
        }, sid)
    else:
        report.add('render', 'dead_zone', 'PASS', {'size': result['size']}, sid)
    if result['neon']:
        report.add('render', 'neon', 'FAIL', {'note': 'placeholder magenta/cyan block', 'blocks': result['neon'][:4]}, sid)
    else:
        report.add('render', 'neon', 'PASS', {}, sid)
    if result['depth_range'] < 12:
        report.add('render', 'depth', 'WARN', {
            'note': 'little layered depth (band luminance range %.1f)' % result['depth_range'],
        }, sid)
    else:
        report.add('render', 'depth', 'PASS', {'band_range': result['depth_range']}, sid)
    if result['saturation'] > 0.75:
        report.add('render', 'palette', 'WARN', {'note': 'mean saturation %.2f reads neon rather than a natural palette' % result['saturation']}, sid)
    else:
        report.add('render', 'palette', 'PASS', {'saturation': result['saturation']}, sid)
    overview_path = os.path.join(outdir, '%s_overview.png' % sid)
    phone_path = os.path.join(outdir, '%s_phone_390x844.png' % sid)
    im.convert('RGB').save(overview_path)
    close = phone_closeup(im)
    close.save(phone_path)
    if close.size != (PHONE_W, PHONE_H):
        report.add('render', 'phone_export', 'FAIL', {'note': 'phone close-up is %s' % (close.size,)}, sid)
    else:
        report.add('render', 'phone_export', 'PASS', {'overview': overview_path, 'phone': phone_path}, sid)


def _render_playwright(harness, root, data, report, outdir):
    try:
        from playwright.sync_api import sync_playwright
    except Exception as exc:
        report.add('render', 'playwright', 'FAIL', {'note': 'Playwright is not installed (%s)' % exc})
        return
    import functools
    import http.server
    import threading
    directory = root if os.path.isdir(root) else os.path.dirname(os.path.abspath(harness))
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=directory)
    try:
        httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    except Exception as exc:
        report.add('render', 'playwright', 'FAIL', {'note': 'could not serve the harness: %s' % exc})
        return
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    port = httpd.server_address[1]
    rel = os.path.relpath(os.path.abspath(harness), directory)
    url = 'http://127.0.0.1:%d/%s' % (port, rel.replace(os.sep, '/'))
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            context = browser.new_context(
                viewport={'width': PHONE_W, 'height': PHONE_H},
                device_scale_factor=2,
                is_mobile=True,
                has_touch=True,
            )
            page = context.new_page()
            page.goto(url, wait_until='load', timeout=30000)
            page.wait_for_function('window.ENV_READY === true', timeout=15000)
            times = page.evaluate("""() => new Promise((resolve) => {
                const samples = [];
                let last = performance.now();
                let n = 0;
                function tick(t) {
                    samples.push(t - last);
                    last = t;
                    n += 1;
                    if (n < 90) requestAnimationFrame(tick);
                    else resolve(samples.slice(1));
                }
                requestAnimationFrame(tick);
            })""")
            sectors = page.evaluate("""() => (window.ENV_SECTORS || []).map(s => ({id: s.id, canvas: s.canvas}))""")
            os.makedirs(outdir, exist_ok=True)
            if not sectors:
                shot = os.path.join(outdir, 'viewport_phone_390x844.png')
                page.screenshot(path=shot)
                _ingest_shot(shot, 'viewport', report, outdir)
            for sector in sectors or []:
                data_url = page.eval_on_selector('#' + sector['canvas'], "c => c.toDataURL('image/png')")
                _save_data_url(data_url, sector['id'], report, outdir)
            phone = os.path.join(outdir, 'viewport_phone_2x.png')
            page.screenshot(path=phone)
            close = phone_closeup(_open_image(phone))
            close_path = os.path.join(outdir, 'viewport_phone_390x844.png')
            close.save(close_path)
            report.add('render', 'phone_export', 'PASS' if close.size == (PHONE_W, PHONE_H) else 'FAIL', {
                'phone': close_path, 'viewport': [PHONE_W, PHONE_H], 'device_scale_factor': 2,
            }, 'viewport')
            status, info = judge_frame_times(list(times or []), (PHONE_W, PHONE_H), 2)
            report.add('perf', 'frame_budget', status, info, '390x844@2x')
            browser.close()
    except Exception as exc:
        report.add('render', 'playwright', 'FAIL', {'note': 'harness render failed: %s' % exc, 'url': url})
    finally:
        httpd.shutdown()


def _save_data_url(data_url, sid, report, outdir):
    import base64
    import io
    raw = data_url.split(',', 1)[-1]
    im = _open_image(io.BytesIO(base64.b64decode(raw)))
    entry_path = os.path.join(outdir, '%s_overview.png' % sid)
    im.convert('RGB').save(entry_path)
    result = analyze_image(im, [])
    if result['dead_zones']:
        report.add('render', 'dead_zone', 'FAIL', {'regions': result['dead_zones'][:3]}, sid)
    else:
        report.add('render', 'dead_zone', 'PASS', {'size': result['size']}, sid)
    if result['neon']:
        report.add('render', 'neon', 'FAIL', {'blocks': result['neon'][:3]}, sid)
    else:
        report.add('render', 'neon', 'PASS', {}, sid)
    report.add('render', 'depth', 'PASS' if result['depth_range'] >= 12 else 'WARN', {'band_range': result['depth_range']}, sid)
    report.add('render', 'palette', 'PASS' if result['saturation'] <= 0.75 else 'WARN', {'saturation': result['saturation']}, sid)


def _ingest_shot(path, sid, report, outdir):
    im = _open_image(path)
    result = analyze_image(im, [])
    report.add('render', 'dead_zone', 'FAIL' if result['dead_zones'] else 'PASS', {'regions': result['dead_zones'][:3]}, sid)


# ---------------------------------------------------------------- cli
def check_path(path, root, report, render=False, outdir=None, chapter=None):
    if not os.path.isfile(path):
        report.add('schema', 'map_file', 'FAIL', {
            'note': 'modular map is not on disk yet: %s' % path,
            'path': path,
        })
        return
    try:
        data, source = load_manifest(path)
    except Exception as exc:
        report.add('schema', 'parse', 'FAIL', {'note': str(exc), 'path': path})
        return
    if outdir is None and render:
        outdir = os.path.join(HERE, 'out', str((data or {}).get('id') or 'map'))
    check_manifest(data, root, report, source=source, render=render, outdir=outdir, chapter=chapter)


def format_report(report):
    lines = []
    order = {'FAIL': 0, 'WARN': 1, 'PASS': 2}
    for it in sorted(report.items, key=lambda r: (order[r['status']], r['section'], r['check'], r['target'])):
        detail = ''
        if it['status'] != 'PASS':
            detail = '  ' + _short(it['info'])
        where = ('  ' + it['target']) if it['target'] else ''
        lines.append('%s  %s/%s%s%s' % (it['status'], it['section'], it['check'], where, detail))
    counts = report.counts()
    lines.append('PASS / WARN / FAIL: %d / %d / %d' % (counts['PASS'], counts['WARN'], counts['FAIL']))
    lines.append('VERDICT %s' % report.verdict())
    return '\n'.join(lines)


def _short(info):
    if isinstance(info, str):
        return info[:200]
    if isinstance(info, dict):
        if info.get('note'):
            return str(info['note'])[:200]
        return json.dumps(info, ensure_ascii=False)[:200]
    return str(info)[:200]


def write_json(report, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    payload = {'verdict': report.verdict(), 'counts': report.counts(), 'items': report.items}
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(payload, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    return payload


def resolve_targets(chapters, maps, root):
    targets = []
    if maps:
        chapter = chapters[0] if len(chapters) == 1 else None
        if len(chapters) > 1 and len(chapters) != len(maps):
            raise SystemExit('pass one --chapter for every --map, or a single --chapter')
        for i, path in enumerate(maps):
            ch = chapters[i] if len(chapters) == len(maps) and len(chapters) > 1 else chapter
            full = path if os.path.isabs(path) else os.path.join(root, path) if not os.path.isfile(path) else path
            if not os.path.isfile(full) and not os.path.isabs(path):
                alt = os.path.join(root, path)
                full = alt
            targets.append((full, ch))
        return targets
    chosen = chapters or [3, 4]
    for ch in chosen:
        targets.append((os.path.join(root, CHAPTER_FILES[ch]), ch))
    return targets


def main(argv=None):
    ap = argparse.ArgumentParser(description='Overworld and environment quality gate (Ch3 forest, Ch4 harbor).')
    ap.add_argument('--chapter', action='append', type=int, choices=[3, 4], default=[], help='3 = chapters/ch3_forest.js, 4 = chapters/ch4_harbor.js')
    ap.add_argument('--map', action='append', default=[], help='manifest path (.js or .json); repeatable')
    ap.add_argument('--root', default=ROOT, help='project root used to resolve assets/ and chapters/')
    ap.add_argument('--static', action='store_true', help='schema, sprites, lanes, and reachability (this is also the default)')
    ap.add_argument('--render', action='store_true', help='flat-region, palette, phone export, and 390x844 @ 2x frame budget')
    ap.add_argument('--json', dest='json_path', help='write the verdict and every row to this path')
    ap.add_argument('--out', help='directory for overview and 390x844 phone PNGs')
    ap.add_argument('--harness', help='preview HTML with window.ENV_READY for the Playwright render pass')
    args = ap.parse_args(argv)
    root = os.path.abspath(args.root)
    try:
        targets = resolve_targets(args.chapter, args.map, root)
    except SystemExit as exc:
        print('FAIL  schema/args  %s' % exc, file=sys.stderr)
        print('PASS / WARN / FAIL: 0 / 0 / 1')
        print('VERDICT FAIL')
        return 1
    report = Report()
    if not targets:
        report.add('schema', 'map_file', 'FAIL', {'note': 'nothing to check'})
    ran_harness = False
    for path, chapter in targets:
        check_path(path, root, report, render=args.render and not args.harness, outdir=args.out, chapter=chapter)
        if args.render and args.harness and not ran_harness:
            ran_harness = True
            data = {}
            if os.path.isfile(path):
                try:
                    data, _source = load_manifest(path)
                except Exception:
                    data = {}
            outdir = args.out or os.path.join(HERE, 'out', str((data or {}).get('id') or 'harness'))
            _render_playwright(args.harness, root, data or {}, report, outdir)
    # --static is the default path; --render adds the visual gate. Both together are the full gate.
    text = format_report(report)
    print(text)
    if args.json_path:
        write_json(report, args.json_path)
    if not report.items:
        return 1
    return 1 if report.counts()['FAIL'] else 0


if __name__ == '__main__':
    sys.exit(main())
