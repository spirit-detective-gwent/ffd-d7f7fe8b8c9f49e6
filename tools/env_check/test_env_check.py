#!/usr/bin/env python3
"""Self-tests for the overworld environment gate.

A synthetic hand-drawn map must exit 0. Crude vectors, missing or ultra-HD
sprites, a blocked transition, a flat render, and Fox Fire copy must exit 1.
"""
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stdout

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import env_check
from PIL import Image

W, H = 360, 400
ROAD_Y = 210


def _paint(path, w, h, color_at):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im = Image.new('RGBA', (w, h))
    px = im.load()
    for y in range(h):
        for x in range(w):
            px[x, y] = color_at(x, y, w, h)
    im.save(path)


def _noise(base, x, y):
    n = ((x * 53 + y * 97) * 13) % 80
    return tuple(max(0, min(255, c - 36 + n)) for c in base) + (255,)


def _write_art(root):
    art = os.path.join(root, 'assets', 'env')
    def band(name, base, accent):
        def at(x, y, w, h):
            if y < h * 0.25 or x < 2 or y > h - 3:
                return accent + (255,)
            return _noise(base, x, y)
        _paint(os.path.join(art, name), 48, 48, at)
    band('ground.png', (70, 110, 55), (40, 70, 32))
    band('terrace.png', (120, 96, 64), (70, 52, 36))
    band('canopy.png', (36, 78, 40), (18, 40, 22))
    band('mist.png', (176, 188, 182), (140, 156, 160))
    band('water.png', (36, 96, 150), (18, 60, 110))
    sprites = {
        'torii.png': ((48, 124), (92, 48, 42), (40, 22, 20)),
        'lantern.png': ((28, 60), (150, 118, 70), (60, 40, 28)),
        'boulder.png': ((24, 48), (110, 108, 100), (60, 58, 54)),
        'dock.png': ((140, 40), (128, 96, 60), (70, 48, 30)),
        'boat.png': ((64, 56), (48, 78, 110), (20, 30, 48)),
        'bollard.png': ((16, 28), (70, 72, 74), (30, 32, 34)),
        'crate.png': ((36, 40), (150, 112, 64), (90, 60, 32)),
        'door.png': ((32, 80), (130, 100, 70), (70, 48, 32)),
        'park.png': ((40, 36), (140, 100, 60), (80, 50, 30)),
        'ultra.png': ((1025, 48), (110, 108, 100), (50, 48, 44)),
    }
    for name, (size, base, accent) in sprites.items():
        w, h = size
        def at(x, y, w, h, base=base, accent=accent):
            if y < max(2, h // 5) or x % 11 == 0:
                return accent + (255,)
            return _noise(base, x, y)
        _paint(os.path.join(art, name), w, h, at)
    def rich(x, y, w, h):
        t = y / float(h)
        if t < 0.33:
            base = (186, 198, 190)
        elif t < 0.66:
            base = (64, 118, 58)
        else:
            base = (96, 70, 44)
        return _noise(base, x, y)
    _paint(os.path.join(root, 'preview', 'rich.png'), 192, 160, rich)
    _paint(os.path.join(root, 'preview', 'flat.png'), 192, 160, lambda x, y, w, h: (90, 120, 70, 255))


def _prop(pid, kind, sprite, x, y, w, h, solid=True, walkable=False):
    prop = {
        'id': pid, 'kind': kind, 'sprite': 'assets/env/' + sprite,
        'x': x, 'y': y, 'w': w, 'h': h,
        'contactShadow': True, 'solid': solid,
    }
    if walkable:
        prop['walkable'] = True
        prop['solid'] = False
    return prop


def _layers(props, canopy=True):
    layers = {
        'ground': {'art': 'assets/env/ground.png'},
        'elevation': {'art': 'assets/env/terrace.png'},
        'atmosphere': {'art': 'assets/env/mist.png'},
        'props': props,
        'colliders': [{'id': 'cliff', 'x': 0, 'y': 0, 'w': W, 'h': 32, 'solid': True}],
        'transitions': [],
    }
    if canopy:
        layers['canopy'] = {'art': 'assets/env/canopy.png'}
    else:
        layers['water'] = {'art': 'assets/env/water.png'}
    return layers


def _forest_props():
    return [
        _prop('torii', 'torii', 'torii.png', 100, 34, 48, 124),
        _prop('lantern', 'lantern', 'lantern.png', 200, 78, 28, 60),
        _prop('boulder', 'boulder', 'boulder.png', 300, 40, 24, 48),
    ]


def _harbor_props():
    return [
        _prop('pier_prop', 'dock', 'dock.png', 120, 300, 140, 40, walkable=True),
        _prop('skiff', 'boat', 'boat.png', 280, 300, 64, 56),
        _prop('bollard', 'bollard', 'bollard.png', 24, 48, 16, 28),
        _prop('crate', 'crate', 'crate.png', 40, 100, 36, 40),
    ]


def _link(sectors, skip_last=False):
    group = sectors[:-1] if skip_last else sectors
    n = len(group)
    for i, sector in enumerate(group):
        east = group[(i + 1) % n]
        west = group[(i - 1) % n]
        sector['layers']['transitions'] = [
            {'id': 'east', 'to': east['id'], 'x': 328, 'y': 186, 'w': 32, 'h': 80, 'spawn': {'x': 48, 'y': ROAD_Y}},
            {'id': 'west', 'to': west['id'], 'x': 0, 'y': 186, 'w': 32, 'h': 80, 'spawn': {'x': 300, 'y': ROAD_Y}},
        ]
    if skip_last:
        sectors[-1]['layers']['transitions'] = []


def _bike(lane_id='toge_pass', kind='paved'):
    return {'id': lane_id, 'kind': kind, 'name': lane_id, 'width': 96, 'points': [[40, ROAD_Y], [320, ROAD_Y]]}


def _shrine():
    return {'id': 'shrine_trail', 'kind': 'shrine', 'name': 'Shrine steps', 'footOnly': True, 'width': 48,
            'points': [[80, ROAD_Y], [80, 330]]}


def _dock():
    return {'id': 'pier', 'kind': 'dock', 'name': 'Pier', 'x': 120, 'y': 300, 'w': 140, 'h': 40}


def _channel():
    return {'id': 'channel', 'kind': 'boat', 'name': 'Harbor channel', 'width': 80, 'points': [[40, 340], [200, 340]]}


def _park():
    return {'id': 'torii_park', 'kind': 'torii', 'name': 'Torii bike park', 'x': 168, 'y': 200, 'w': 40, 'h': 36}


def build_map(root, kind='generic'):
    """kind: generic (2 sectors, bike + shrine + dock), ch3 (4 forest), ch4 (4 harbor)."""
    if kind == 'ch3':
        sectors = []
        for i, (sid, name) in enumerate((
            ('trailhead', 'Trailhead Tea House'),
            ('switchbacks', 'Cedar Switchbacks'),
            ('bamboo', 'Misty Bamboo Grove'),
            ('summit', 'Summit Great Shrine'),
        )):
            sector = {
                'id': sid, 'name': name, 'biome': 'mountain_forest',
                'description': 'Cedar shade over a paved mountain pass.',
                'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
                'layers': _layers(_forest_props(), canopy=True),
                'bikeLanes': [_bike()] if i == 0 else [],
                'bikeParkSpots': [_park()] if i == 0 else [],
                'paths': [_shrine()] if i == 1 else [],
                'boatDocks': [], 'waterways': [],
            }
            sectors.append(sector)
        chapter, title, mid = 3, 'Forested Mountain and Shrine Trail', 'ch3_forest'
    elif kind == 'ch4':
        sectors = []
        for i, (sid, name) in enumerate((
            ('fish_market', 'Fish Market Wharf'),
            ('pier4', 'Pier 4 Container Yard'),
            ('drydock', 'Drydock Shipyard'),
            ('breakwater', 'Tide-Gate Breakwater'),
        )):
            sector = {
                'id': sid, 'name': name, 'biome': 'harbor',
                'description': 'Kitsune Bay shipyard, bike road and boat pier.',
                'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
                'layers': _layers(_harbor_props(), canopy=False),
                'bikeLanes': [_bike('coastal_%d' % i, 'coastal')],
                'bikeParkSpots': [],
                'paths': [],
                'boatDocks': [_dock()],
                'waterways': [_channel()],
            }
            sectors.append(sector)
        chapter, title, mid = 4, 'Expanded Shipyard and Kitsune Bay Harbor', 'ch4_harbor'
        _link(sectors, skip_last=True)
    else:
        gate = {
            'id': 'gate', 'name': 'Cedar Gate', 'biome': 'mountain_forest',
            'description': 'The paved pass climbs into cedar shade.',
            'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
            'layers': _layers(_forest_props(), canopy=True),
            'bikeLanes': [_bike()],
            'bikeParkSpots': [_park()],
            'paths': [_shrine()],
            'boatDocks': [], 'waterways': [],
        }
        bay = {
            'id': 'bay', 'name': 'Kitsune Bay', 'biome': 'harbor',
            'description': 'A working pier on the bay, with a coastal bike road.',
            'bounds': {'x': 0, 'y': 0, 'w': W, 'h': H},
            'layers': _layers(_harbor_props(), canopy=False),
            'bikeLanes': [_bike('coastal_road', 'coastal')],
            'bikeParkSpots': [],
            'paths': [],
            'boatDocks': [_dock()],
            'waterways': [_channel()],
        }
        sectors = [gate, bay]
        chapter, title, mid = None, 'Ridge and bay fixture', 'fixture'
        _link(sectors)
    if kind == 'ch3':
        _link(sectors)
    data = {
        'id': mid, 'title': title, 'tile': 32, 'ryoHeight': 74,
        'spawn': {'sector': sectors[0]['id'], 'x': 48, 'y': ROAD_Y},
        'sectors': sectors,
        'renders': {
            'frameTimesMs': [12.2, 13.1, 12.8, 14.4, 11.9] * 8,
            'sectors': [
                {'id': s['id'], 'overview': 'preview/rich.png'} for s in sectors
            ],
        },
    }
    if chapter:
        data['chapter'] = chapter
    return data


def _write_js(root, data, name='map.js'):
    path = os.path.join(root, name)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('// fixture map\nwindow.FIXTURE_MAP = %s;\n' % json.dumps(data, ensure_ascii=False, indent=2))
    return path


def _run(args):
    buf = io.StringIO()
    with redirect_stdout(buf):
        code = env_check.main(args)
    text = buf.getvalue()
    return code, text


def _json_of(text, path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


class EnvCheckTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix='env_check_')
        _write_art(self.tmp)
        self.out = os.path.join(self.tmp, 'out')
        self.report = os.path.join(self.tmp, 'report.json')

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _args(self, path, chapter=None, render=False):
        args = ['--map', path, '--root', self.tmp, '--json', self.report, '--out', self.out]
        if chapter:
            args += ['--chapter', str(chapter)]
        if render:
            args.append('--render')
        else:
            args.append('--static')
        return args

    def _fail_rows(self, data, check):
        return [i for i in data['items'] if i['status'] == 'FAIL' and i['check'] == check]

    def test_compliant_map_passes_static_and_render(self):
        path = _write_js(self.tmp, build_map(self.tmp, 'generic'))
        code, text = _run(self._args(path, render=True))
        data = _json_of(text, self.report)
        bad = [i for i in data['items'] if i['status'] != 'PASS']
        self.assertEqual(bad, [], text)
        self.assertEqual(code, 0, text)
        self.assertRegex(text, r'PASS / WARN / FAIL: \d+ / 0 / 0')
        self.assertIn('VERDICT PASS', text)
        self.assertEqual(data['counts']['FAIL'], 0)
        self.assertEqual(data['verdict'], 'PASS')
        checks = {(i['check'], i['status']) for i in data['items']}
        self.assertIn(('bike_park', 'PASS'), checks)
        self.assertIn(('boat_dock', 'PASS'), checks)
        self.assertIn(('frame_budget', 'PASS'), checks)
        self.assertIn(('dead_zone', 'PASS'), checks)
        with Image.open(os.path.join(self.out, 'gate_phone_390x844.png')) as phone:
            self.assertEqual(phone.size, (390, 844))
        self.assertTrue(os.path.isfile(os.path.join(self.out, 'gate_overview.png')))
        self.assertTrue(os.path.isfile(os.path.join(self.out, 'bay_phone_390x844.png')))

    def test_cli_subprocess_matches_summary(self):
        path = _write_js(self.tmp, build_map(self.tmp, 'generic'))
        proc = subprocess.run(
            [sys.executable, os.path.join(HERE, 'env_check.py'), '--map', path, '--root', self.tmp,
             '--static', '--json', self.report],
            capture_output=True, text=True, check=False,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertRegex(proc.stdout, r'PASS / WARN / FAIL: \d+ / 0 / 0')
        with open(self.report, encoding='utf-8') as fh:
            data = json.load(fh)
        line = re.search(r'PASS / WARN / FAIL: (\d+) / (\d+) / (\d+)', proc.stdout)
        self.assertEqual([int(n) for n in line.groups()], [data['counts']['PASS'], data['counts']['WARN'], data['counts']['FAIL']])

    def test_chapter3_and_chapter4_shapes_pass(self):
        for kind, chapter in (('ch3', 3), ('ch4', 4)):
            path = _write_js(self.tmp, build_map(self.tmp, kind), name='%s.js' % kind)
            code, text = _run(self._args(path, chapter=chapter))
            data = _json_of(text, self.report)
            bad = [i for i in data['items'] if i['status'] != 'PASS']
            self.assertEqual(bad, [], '%s\n%s' % (kind, text))
            self.assertEqual(code, 0)

    def test_missing_chapter_file_fails(self):
        code, text = _run(['--chapter', '3', '--root', self.tmp, '--static', '--json', self.report])
        data = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(data, 'map_file'))
        self.assertIn('ch3_forest.js', text)

    def test_procedural_prop_and_draw_function_fail(self):
        data = build_map(self.tmp, 'generic')
        data['sectors'][0]['layers']['props'].append({
            'id': 'tree_box', 'kind': 'tree', 'shape': 'rect', 'fill': '#1d4a22',
            'x': 250, 'y': 40, 'w': 36, 'h': 80,
        })
        path = _write_js(self.tmp, data)
        with open(path, 'a', encoding='utf-8') as fh:
            fh.write('\nfunction drawTree(g) {\n  g.fillStyle = "#1b4d22";\n  g.fillRect(0, 0, 40, 80);\n  g.arc(20, 20, 16, 0, 6);\n  g.fill();\n}\n')
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'procedural'), text)
        self.assertTrue(self._fail_rows(report, 'procedural_draw'), text)

    def test_missing_sprite_fails(self):
        data = build_map(self.tmp, 'generic')
        data['sectors'][0]['layers']['props'][0]['sprite'] = 'assets/env/missing_torii.png'
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'missing_asset'), text)

    def test_ultra_hd_sprite_fails(self):
        data = build_map(self.tmp, 'generic')
        boulder = data['sectors'][0]['layers']['props'][2]
        boulder['sprite'] = 'assets/env/ultra.png'
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        rows = self._fail_rows(report, 'ultra_hd')
        self.assertTrue(rows, text)
        self.assertGreater(rows[0]['info'].get('note', '').find('1025') + 1, 0)

    def test_absurd_scale_fails(self):
        data = build_map(self.tmp, 'generic')
        crate = data['sectors'][1]['layers']['props'][3]
        crate['h'] = 700
        crate['sprite'] = 'assets/env/ultra.png'
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'scale') or self._fail_rows(report, 'ultra_hd'), text)

    def test_blocked_transition_park_and_dock_fail(self):
        data = build_map(self.tmp, 'generic')
        gate, bay = data['sectors']
        door = gate['layers']['transitions'][0]
        park = gate['bikeParkSpots'][0]
        dock = bay['boatDocks'][0]
        gate['layers']['props'].append(_prop('block_door', 'crate', 'door.png', door['x'], door['y'], door['w'], door['h']))
        gate['layers']['props'].append(_prop('block_park', 'crate', 'park.png', park['x'], park['y'], park['w'], park['h']))
        bay['layers']['props'].append(_prop('block_dock', 'crate', 'crate.png', dock['x'], dock['y'], dock['w'], dock['h']))
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'prop_blocks_transition') or self._fail_rows(report, 'transition'), text)
        self.assertTrue(self._fail_rows(report, 'bike_park') or self._fail_rows(report, 'prop_blocks_spot'), text)
        dock_fail = [i for i in report['items'] if i['status'] == 'FAIL' and i['check'] in ('boat_dock', 'prop_blocks_spot') and 'pier' in i.get('target', '')]
        self.assertTrue(dock_fail, text)

    def test_one_tile_lane_fails(self):
        data = build_map(self.tmp, 'generic')
        data['sectors'][0]['paths'][0]['width'] = 32
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'min_width') or self._fail_rows(report, 'bottleneck'), text)

    def test_flat_dead_zone_fails_render(self):
        data = build_map(self.tmp, 'generic')
        for entry in data['renders']['sectors']:
            entry['overview'] = 'preview/flat.png'
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path, render=True))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'dead_zone'), text)
        self.assertGreaterEqual(len(self._fail_rows(report, 'dead_zone')), 1)

    def test_fox_fire_player_text_fails(self):
        for label in ('Fox Fire Ridge', 'Foxfire landing', 'Fox-Fire stairs', 'the nine-tail gate'):
            data = build_map(self.tmp, 'generic')
            data['sectors'][0]['name'] = label
            path = _write_js(self.tmp, data, name='fox.js')
            code, text = _run(self._args(path))
            report = _json_of(text, self.report)
            self.assertEqual(code, 1, text)
            self.assertTrue(self._fail_rows(report, 'fox_fire'), '%s\n%s' % (label, text))

    def test_breakwater_foot_link_fails(self):
        data = build_map(self.tmp, 'ch4')
        data['sectors'][0]['layers']['transitions'].append({
            'id': 'walk_to_island', 'to': 'breakwater', 'x': 200, 'y': 186, 'w': 32, 'h': 80,
            'spawn': {'x': 48, 'y': ROAD_Y},
        })
        path = _write_js(self.tmp, data, name='island.js')
        code, text = _run(self._args(path, chapter=4))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'breakwater_by_boat'), text)

    def test_kitsune_place_name_is_allowed(self):
        data = build_map(self.tmp, 'ch4')
        path = _write_js(self.tmp, data, name='harbor.js')
        code, text = _run(self._args(path, chapter=4))
        self.assertEqual(code, 0, text)

    def test_missing_shadow_and_solid_fail(self):
        data = build_map(self.tmp, 'generic')
        torii = data['sectors'][0]['layers']['props'][0]
        torii['solid'] = False
        torii.pop('contactShadow')
        path = _write_js(self.tmp, data)
        code, text = _run(self._args(path))
        report = _json_of(text, self.report)
        self.assertEqual(code, 1, text)
        self.assertTrue(self._fail_rows(report, 'solid'), text)
        self.assertTrue(self._fail_rows(report, 'contact_shadow'), text)

    def test_water_variance_is_not_a_dead_zone(self):
        w = h = 160
        flat_water = Image.new('RGB', (w, h), (30, 90, 150))
        wavy = Image.new('RGB', (w, h), (30, 90, 150))
        px = wavy.load()
        for y in range(h // 2):
            for x in range(w):
                if (x + y) % 14 == 0:
                    px[x, y] = (70, 130, 190)
        land = Image.new('RGB', (w, h))
        lp = land.load()
        for y in range(h):
            for x in range(w):
                if y < h // 2:
                    lp[x, y] = px[x, y]
                else:
                    lp[x, y] = _noise((80, 110, 50), x, y)[:3]
        water = [{'x': 0, 'y': 0, 'w': w, 'h': h // 2}]
        exempt = env_check.analyze_image(land, water)
        flagged = env_check.analyze_image(land, [])
        solid = env_check.analyze_image(flat_water, water)
        self.assertEqual(exempt['dead_zones'], [], exempt)
        self.assertTrue(flagged['dead_zones'], flagged)
        self.assertTrue(solid['dead_zones'], solid)
        self.assertTrue(env_check.water_exempt(10, True))
        self.assertFalse(env_check.water_exempt(10, False))
        self.assertTrue(env_check.tile_flat(10, 0.93, 2))

    def test_neon_block_fails(self):
        im = Image.new('RGB', (160, 160), (70, 100, 60))
        px = im.load()
        for y in range(160):
            for x in range(160):
                px[x, y] = _noise((70, 110, 55), x, y)[:3]
        for y in range(20, 44):
            for x in range(20, 44):
                px[x, y] = (255, 0, 255)
        result = env_check.analyze_image(im, [])
        self.assertTrue(result['neon'], result)

    def test_frame_budget(self):
        status, _ = env_check.judge_frame_times([12.0, 13.0, 14.0, 15.0] * 10)
        self.assertEqual(status, 'PASS')
        status, info = env_check.judge_frame_times([20.0] * 30)
        self.assertEqual(status, 'FAIL', info)
        status, info = env_check.judge_frame_times([12.0] * 37 + [50.0, 50.0, 50.0])
        self.assertEqual(status, 'FAIL', info)
        self.assertLessEqual(info['avg_ms'], 16.6)
        status, info = env_check.judge_frame_times([12.0] * 37 + [24.0, 24.0, 25.0])
        self.assertEqual(status, 'WARN', info)

    def test_guide_example_parses(self):
        with open(os.path.join(HERE, 'ENV_ART_STANDARD.md'), encoding='utf-8') as fh:
            text = fh.read()
        match = re.search(r'```js\n(.*?)```', text, re.S)
        self.assertIsNotNone(match)
        data, _ = env_check.parse_source(match.group(1), 'example.js')
        self.assertEqual(data['id'], 'ch3_forest')
        self.assertEqual(len(data['sectors']), 1)
        self.assertIn('tōge', json.dumps(data, ensure_ascii=False))


if __name__ == '__main__':
    unittest.main()
