#!/usr/bin/env python3
"""bike-merge: wires the motor-scooter chase into index.html. Every edit is an exact, counted replacement (fails loudly if the source moved);
re-running on an already patched file is refused (MB_BEGIN present). Inputs: tools/mbike/rkt.json (atlas.py), tools/mbchase/mb_block.js."""
import os, re, json, sys
HERE = os.path.dirname(os.path.abspath(__file__)); TREE = os.path.join(HERE, '..', '..'); P = os.path.join(TREE, 'index.html')
s = open(P, encoding='utf-8').read()
if '/*MB_BEGIN*/' in s: raise SystemExit('already applied')
def sub(a, b, n=1, tag=''):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('patch %s: expected %d, found %d: %r' % (tag, n, c, a[:100]))
    s = s.replace(a, b)
RKT = open(os.path.join(TREE, 'tools', 'mbike', 'rkt.json')).read().strip()
m = re.search(r'var RKT = /\*RK_TABLE\*/\{.*?\};\n', s)
assert m and s.count('/*RK_TABLE*/') == 1
s = s[:m.start()] + 'var RKT = /*RK_TABLE*/' + RKT + ';\n' + s[m.end():]
# --- the rack: motor scooters in a painted pad (map_r4c1, tools/mbike/pad.py) ---
sub(""" * West rack (x 1128-1284, y 3483-3534): a 5-lane slotted scooter rack PAINTED INTO map_r4c1 (3 painted scooters: blue, red, a folded black one) with lanes 3-4 left
 * empty for Ryo's and Aoi's two scooters, which are live sprites (world/rk_atlas.webp) cable-locked together all chapter: no glint, no marker, never rideable. Tapping""",
""" * West lot (bike-merge, Ernest t3884u; x 1122-1294, y 3464-3542): a motorbike pad PAINTED INTO map_r4c1 by tools/mbike/pad.py (five bays, a cream scooter in the
 * fifth); Ryo's red and Aoi's mint step-through motor scooters (1999, open-face helmets hung on the left grips) stand nose-in in bays 2 and 4 as live sprites
 * (world/mb_atlas.webp, code-painted by tools/mbike), cable-locked together through the rear wheels all chapter: no glint, no marker, never rideable. Tapping""", tag='hdr1')
sub(""" * (~6 s total), the run on down Gate Avenue to the rack, then the take-out: Aoi cuts the cable (katana cels), the padlock drops, Aoi pulls her scooter out first, Ryo a beat
 * later, both turn it to the walkway, step on and kick off. The slots stay empty, the padlock stays on the pad (SAVE.ch1). Control is handed back at ride start: sotaShrine's
 * done() (the Chapter 1 card on this branch; the scooter chase wrap on sun3-bike). All frames are exported from the approved mock rig by tools/sota/art3/export_rack.py. */""",
""" * (~6 s total), the run on down Gate Avenue to the lot, then the take-out: Aoi cuts the cable (katana cels), the padlock drops, Aoi takes her helmet off the grip, puts it
 * on, wheels her scooter back out of its bay, turns it east, swings on and starts it; Ryo a beat later. The bays stay empty, the padlock stays on the pad (SAVE.ch1).
 * sotaShrine's done() then runs bikeChase (the ride-out, the push-in and the chase, MB_BEGIN). Frames: tools/mbike/frames.py + atlas.py (the timelines are in RKT). */""", tag='hdr2')
sub("var RKV = 'rk2',", "var RKV = 'mb1',", tag='rkv')
sub("var RK_BANTER = [['aoi', 'Folding scooters? Those are imported.'], ['ryo', 'Someone\\u2019s rich.'], ['aoi', 'Locked, too.']];",
    "var RK_BANTER = [['aoi', 'Two scooters. Keys still in them.'], ['ryo', 'Somebody\\u2019s asking for it.'], ['aoi', 'Chained together, though.']];", tag='banter')
sub("background:url(world/rk_atlas.webp?v=' + RKV + ')", "background:url(world/mb_atlas.webp?v=' + RKV + ')", tag='css')
sub("rkPut('pr', 'park_ryo', RKT.L[0], RKT.AY); rkPut('pa', 'park_aoi', RKT.L[1], RKT.AY);", "rkPut('pr', 'ryo_park', RKT.L[0], RKT.AY); rkPut('pa', 'aoi_park', RKT.L[1], RKT.AY);", tag='park')
sub("rkPut('lk', 'lock', lk[0], lk[1] + dy * 0.83, 4);", "rkPut('lk', 'lock', lk[0], lk[1] + dy * 0.3, 4);", tag='lockdrop')
sub("ao.x = AO[0] + (RKT.L[1] - AO[0]) * i / 3; ao.y = AO[1] + (RKT.AY + 3 - AO[1]) * i / 3;", "ao.x = AO[0] + (RKT.L[1] + RKT.SX - AO[0]) * i / 3; ao.y = AO[1] + (RKT.AY + 1 - AO[1]) * i / 3;", tag='aowalk')
sub("""  /* the take-out: Aoi grips her teal scooter and swings it out of its slot (3/4 stance, the scooter stays beside her and in plain view), backs out of the rack with it, turns,
   * steps on (held), kicks off; Ryo side-steps in a beat later and does the same with the orange one. The slots stay visibly empty. One sprite per scooter throughout (the parked
   * pair is drawn straight, the same pixels as the grip frame), no swap pop. */""",
"""  /* the take-out (RKT.aoi / RKT.ryo, 110 ms a step): Aoi, at her scooter's left side, lifts the helmet off the grip and puts it on, takes the bars, wheels it back out of the
   * bay, turns it east, swings on and starts it; Ryo steps in a beat later and does the same. One sprite per scooter + rider throughout, no swap pop. */""", tag='tohdr')
sub("ry.x = RY[0] + (RKT.L[0] - RY[0]) * f; ry.y = RY[1] + (RKT.AY + 3 - RY[1]) * f;", "ry.x = RY[0] + (RKT.L[0] + RKT.SX - RY[0]) * f; ry.y = RY[1] + (RKT.AY + 1 - RY[1]) * f;", tag='rywalk')
sub("if (i === 5 || (i > 5 && i < 19 && i % 5 === 3)) sotaSndRack('roll'); if (/kick[1-3]$/.test(a[0]) && a[0] !== last.a) sotaSndRack('kick'); last.a = a[0]; last.r = r[0];",
    "mbCue(a[0], last.a); if (ir >= 0) mbCue(r[0], last.r); last.a = a[0]; last.r = ir >= 0 ? r[0] : '';", tag='cues')
sub("if (i === 30) { sotaCamBase(T(1500), null); } }]); })(i);", "if (i === 28) { mbCamOut(T(1500)); } }]); })(i);", tag='cambase')
# preload the chase frame at the start of the run to the lot; its warm-up waits for the leg-A black
sub("ev('world:sota:rack:start'); RKS.busy = 1; sotaCamEnd();", "ev('world:sota:rack:start'); RKS.busy = 1; try { mbPreload(); } catch (e0) {} sotaCamEnd();", tag='pre')
sub("ry.x = 1440; ry.y = 3190; ao.x = 1470; ao.y = 3156; camSnap = 1; ev('world:sota:rack:cut');", "ry.x = 1440; ry.y = 3190; ao.x = 1470; ao.y = 3156; camSnap = 1; ev('world:sota:rack:cut'); try { mbQuiet(); } catch (e0) {}", tag='quiet')
# --- the old kick-scooter chase stays as bikeChaseOld; the new one is MB_BEGIN ---
sub("function bikeChase(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (opt.handoff) sotaChaseMusic();",
    "function bikeChaseOld(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (opt.handoff) sotaChaseMusic();", tag='old')
sub("['', '<p class=\"dim\">They fold the scooters and step aboard. The doors close on ' + ST.name + '.</p>']], function () { ev('world:bike:board'); bkClose(B);",
    "['', '<p class=\"dim\">They leave the scooters at the curb and step aboard. The doors close on ' + ST.name + '.</p>']], function () { ev('world:bike:board'); bkClose(B);", tag='oldboard')
blk = open(os.path.join(HERE, 'mb_block.js'), encoding='utf-8').read()
sub("root.FFF_BIKE = { start: bikeChase,", blk + "root.FFF_BIKE = { start: bikeChase,", tag='block')
# --- the station: the chase lands it at the ticket machines; nobody carries a scooter ---
sub(" * Own canvas + own rAF only while it plays (stopped at the end). Riders use only the existing jog (run) sheets and carry the folded scooters. */",
    " * Own canvas + own rAF only while it plays (stopped at the end). Riders use only the existing jog (run) sheets. o.from: the first live phase (the motor-scooter chase starts\n * at 'ticket': its own lot arrival and station card come first). */", tag='st0')
sub("H.ditched = 0; H.ticket = 0;", "H.ditched = 1; H.ticket = 0;", tag='st1')
sub("phase(kind === 'live' ? 'ditch' : 'gates');", "phase(kind === 'live' ? (o.from || 'ditch') : 'gates');", tag='st2')
sub(" if (!H.ditched) pc(g, 'scooter_f', x + 14 * s2, y - 44 * s2 + (run ? Math.sin(H.t * 24) * 1.5 : 0), 13 * s2, 30 * s2); }", " }", tag='st3')
sub("  /* --- live station (on the 5:00 clock): ditch the borrowed scooters, buy a ticket, pick 2\\u756a\\u7dda, then the short stairs and the platform --- */",
    "  /* --- live station (on the 5:00 clock): the run in from the curb, buy a ticket, pick 2\\u756a\\u7dda, then the short stairs and the platform --- */", tag='st4')
sub("    /* scooters dumped in a rush at the curb, they run for the doors */ pc(g, 'scooter_f', 80, 430, 36, 80); pc(g, 'scooter_f', 118, 438, 36, 80);\n",
    "    /* they run from the curb for the doors (the scooters are in the station lot) */\n", tag='st5')
sub("DZ.reset = function () { DZ.init(DZ.opt); };", "DZ.reset = function () { DZ.init(DZ.opt); };\n/* bike-merge: what the station scene alone needs (the atlases, the station name, the sound bed's audio), without building the old chase district */\nDZ.stationPrep = function (opt) { opt = opt || {}; load(opt.base || DZ.base || 'world/'); if (opt.station) DZ.name = opt.station; if (opt.audio) snd.init(opt.audio); };", tag='prep')
# --- lines that named kick scooters ---
sub("The scooters are out of the rack. Ban\\u2019s motorcycle is long gone down Gate Avenue, and the train leaves in eight minutes.",
    "The scooters are out of the lot. Ban\\u2019s motorcycle is long gone down Gate Avenue, and the train leaves in eight minutes.", tag='ready')
sub("place(ry, 0); place(ao, 0); try { sotaDusk(2); } catch (e1) {} camera(true); ev('world:chase:pickup'); }, then); }",
    "place(ry, 0); place(ao, 0); try { sotaDusk(2); } catch (e1) {} try { mbSeat(); mbPreload(); mbQuiet(1); } catch (e2) {} camera(true); ev('world:chase:pickup'); }, then); }", tag='pick')
sub("(function () { if (typeof sotaShrine !== 'function' || sotaShrine._bk) return; var base = sotaShrine; sotaShrine = function (done) { base(function () {", "(function () { if (typeof sotaShrine !== 'function' || sotaShrine._bk) return; var base = sotaShrine; sotaShrine = function (done) { if (!root.FFF_BIKE_OFF) { try { mbPreload(); } catch (e0) {} } /* bike-merge: the chase frame loads while the shrine scene reads (a static dialog); its warm-up waits for the black at the rack cut */ base(function () {", tag='shrinepre')
sub("chase Ban to the station on two folding kick scooters (1999: aluminium deck, T-bar, small wheels; Ernest t3570u-t3581u)",
    "chase Ban to the station on two folding kick scooters (1999: aluminium deck, T-bar, small wheels; Ernest t3570u-t3581u) [bike-merge: superseded by the motor-scooter chase, MB_BEGIN; this district chase is kept as bikeChaseOld, unused]", tag='oldhdr')
# --- round 3: no kick-scooter art or wording left in Chapter 1 (Ernest: the locked-up vehicles are motor scooters) ---
sub("function sotaWarm() { try { new Image().src = 'world/rk_atlas.webp?v=' + RKV; } catch (e) {}", "function sotaWarm() { try { new Image().src = 'world/mb_atlas.webp?v=' + RKV; } catch (e) {}", tag='warm')
sub("'<p class=\"dim\">Two folding kick scooters are chained to the shrine fence. Aoi breaks the old lock with one strike.</p>'",
    "'<p class=\"dim\">Two motor scooters stand chained together in the Gate Plaza lot, keys in. Aoi cuts the cable with one strike.</p>'", tag='oldtxt')
sub("<p><b>Push ahead</b> to kick along, <b>tilt</b> to steer, <b>let go</b> to coast, <b>pull back</b> to brake.</p><p><b>Tap ahead</b> for a harder push-off. <b>Swipe up</b> to hop.</p>",
    "<p><b>Push ahead</b> to open the throttle, <b>tilt</b> to steer, <b>let go</b> to coast, <b>pull back</b> to brake.</p><p><b>Tap ahead</b> for a burst of speed. <b>Swipe up</b> to hop.</p>", n=2, tag='oldhelp')
open(P, 'w', encoding='utf-8').write(s)
print('applied; index.html', len(s.encode('utf-8')), 'bytes')
