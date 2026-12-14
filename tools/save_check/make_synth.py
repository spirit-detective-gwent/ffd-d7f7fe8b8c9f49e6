#!/workspace/pwenv/bin/python3
"""Build the non-played fixtures of the corpus (re-runnable, deterministic):
  repo__*   saves already in the repo's test folders (copied byte-for-byte as storage, labelled with where they came from)
  synth__*  hand-edited variants of played fixtures that model old-save shapes a played build cannot produce any more
usage: make_synth.py            (needs the pub__* fixtures from gen_fixtures.py first)"""
import json, os, copy, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sclib import CORPUS, WT, expect_of
def ld(i): return json.load(open(os.path.join(CORPUS, i + '.json')))
def put(fx):
    json.dump(fx, open(os.path.join(CORPUS, fx['id'] + '.json'), 'w'), indent=1); print('wrote', fx['id'])
def synth(base, name, label, edit, **extra):
    fx = copy.deepcopy(ld(base)); fx['id'] = 'synth__' + name; fx['label'] = label
    fx['source'] = {'kind': 'synthetic', 'derived_from': base, 'build': fx['source']['build'], 'how': 'played fixture %s, then edited by make_synth.py' % base}
    edit(fx['storage']); fx.update(extra); fx.pop('level_on_source_build', None) if extra.get('drop_level', True) else None; fx.pop('drop_level', None); put(fx)

# ---- repo test saves
for name, rel, label, how in [
  ('erik_hotel_respawned', 'tools/hotelpull/fixtures/erik_hotel_respawned.json', "Chapter 2 save from the hotel-respawn bug report (no svV stamp, items null, c2pre 1)", 'tools/hotelpull/fixtures (GGD hotel respawn)'),
  ('alleycat_c1', 'tools/alleycat/save_c1.json', 'Alley-cat test save: NG+ run (ngp 1), Ch1 crews down, no svV stamp', 'tools/alleycat/save_c1.json')]:
    o = json.load(open(os.path.join(WT, rel)))
    put({'id': 'repo__' + name, 'label': label, 'source': {'kind': 'repo-test-save', 'build': 'unknown (older, pre-svV stamp)', 'path': rel, 'how': how}, 'point': name, 'storage': {'fff_world': o}})
# the tiny save written by the NG+ test harness
put({'id': 'repo__tiny_ngp_test', 'label': 'Smallest save that still loads: {ch1,gouki,x,y,intro} as written by the NG+ test helper (index.html localStorage.setItem in the NG+ unlock path)',
     'source': {'kind': 'repo-test-save', 'build': 'unknown', 'path': 'index.html (NG+ helper, setItem fff_world)', 'how': 'literal object'}, 'point': 'tiny', 'storage': {'fff_world': {'ch1': 1, 'gouki': 1, 'x': 10, 'y': 10, 'intro': 1}}})

# ---- synthetic variants
def no_stamp(s):
    for k in ('svV', 'svI', 'svW', 'svT'): s['fff_world'].pop(k, None)
synth('pub__ch1_late', 'pre_stamp_ch1', 'Late Ch1 save from before saves were version-stamped (no svV/svI/svW/svT)', no_stamp)
def old_v(s): s['fff_world']['svV'] = 300
synth('pub__ch2_mid_neo', 'svv300_ch2', 'Ch2 save stamped with the oldest accepted version (svV 300 = SV_MIN)', old_v)
DROP = ['c2own', 'c2les', 'c2hp', 'c2acc', 'journalLog', 'crewRep', 'qTrack', 'qTrackPick', 'hh', 'sota', 'gsk', 'supLay', 'cxNew', 'cxItem', 'cxFood', 'bx', 'sit', 'wkit', 'mealEdge', 'books', 'herbs', 'arcTok', 'ch1end', 'bike', 'chk', 'padBinds', 'padRev', 'binds', 'gseen', 'gear', 'shops', 'ntCrew', 'find', 'craft', 'foeStr', 'ambRate', 'xpMode', 'c2kos', 'n9craft', 'phBag', 'enhIntro', 'genjiTeach', 'evoLesson']
def drop(s):
    for k in DROP: s['fff_world'].pop(k, None)
    c2 = (s['fff_world'].get('dg') or {}).get('c2') or {}
    for k in list(c2.get('e', {})):
        if isinstance(c2['e'][k], dict) and k not in ('nq', 'tk'): c2['e'].pop(k)       # newer module state blocks absent
synth('pub__ch2_mid_dep', 'missing_new_fields_ch2', 'Ch2 save as an OLD build would have written it: %d newer SAVE fields and the newer Ch2 module blocks missing' % len(DROP), drop)
def sr(s): s['fff_world']['int'] = {'id': 'sr_office', 'x': 573, 'y': 600, 'd': 0}
synth('pub__ch1_late', 'old_room_sr_office', 'Late Ch1 save parked in the OLD faculty room sr_office (rooms were renamed: office -> staff)', sr, allow_change=['int'], hold_roamers=True)   # faculty guards spot Ryo ~12-25 s after load and start a battle (which rightly refuses the Menu): the harness holds them
def corrupt(s):
    good = json.dumps(s['fff_world'], separators=(',', ':')); s['fff_world_prev'] = copy.deepcopy(s['fff_world']); s['fff_world'] = good[:len(good) // 2]
synth('pub__ch1_late', 'corrupt_autosave_with_backup', 'Autosave cut in half (power loss); fff_world_prev holds the last good save -> the game must recover from it', corrupt, expect_from='fff_world_prev', expect_recovery=True)
def slot_only(s):
    s['fff_slot1'] = copy.deepcopy(s['fff_world']); s['fff_slot1']['svT'] = s['fff_slot1'].get('svT') or 1; del s['fff_world']
synth('pub__ch2_mid_arc', 'slot1_only_ch2', 'No autosave, only manual Slot 1 (Chapter 2): Continue must be off and Load Game > Slot 1 must work', slot_only, flow='load_slot1', expect_from='fff_slot1')
