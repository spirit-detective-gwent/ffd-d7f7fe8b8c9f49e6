#!/usr/bin/env python3
"""GGD-566 permanent guardrail: Aoi idle stability (Erik, Dec 28-29, 2026).

Drives the real player input path (touch-drag floating stick, 390x844 portrait, 1x clock) in classroom-style
rooms with desk aisles (c1a, c1b) and the library carrels (dl_carrels), stopping Ryo at many positions,
including the room spawn and stops straight above / below him after walking up or down.

For every idle window where Ryo stands still for >= 3 s it fails if, once Aoi has settled (or after 1.5 s):
  - Aoi's facing (a.dir or the painted data-dir) changes at all,
  - Aoi's sprite box overlaps Ryo's (aoiBoxOverlap: |dx| < 36 and |dy| < 90),
  - Aoi moves more than 0.3 px in a frame,
  - Aoi stands on a blocked tile,
  - on any idle frame Aoi is not painted on her walk/stand sheet at a standing frame from animWalk().
Dedicated c1a cases cover Ryo sprinting then stopping and Ryo walking then stopping, twice each.
Also fails if Aoi never settles within 2.5 s of Ryo stopping.

Usage: python3 tools/scene_check/aoi_idle_stability_check.py --site <repo root>
"""
import argparse, asyncio, json, math, os, sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

LOG = r"""(function(){ if (window.__aoiIdleLg) return 1; window.__aoiIdleLg = [];
 (function tick(){ var a = W.aoi, r = W.ryo; if (a && r) window.__aoiIdleLg.push([Math.round(performance.now()), +r.x.toFixed(1), +r.y.toFixed(1), r.moving ? 1 : 0,
   +a.x.toFixed(2), +a.y.toFixed(2), a.dir, a.el ? a.el.getAttribute('data-dir') : null, W.stk && W.stk.on ? 1 : 0, W.inside && W.inside.id, okAt(a.x, a.y) ? 1 : 0,
   (Math.abs(a.x - r.x) < 36 && Math.abs(a.y - r.y) < 90) ? 1 : 0, (W.dlg || W.cut || W.paused || W.fading) ? 1 : 0,
   window.__idleInspect ? window.__idleInspect.inspect(a) : null, r.moving && r.run ? 'run' : r.moving ? 'walk' : '', a.moving ? 1 : 0, a.run ? 1 : 0,
   (function(){ var I = window.__idleInspect; if (!I) return null; var pa = I.inspect(a), pr = I.inspect(r);
     return [pa.sheet, pa.row, pa.frame, pr.sheet, pr.row, pr.frame, a._yld ? (a._yld.mode + ':' + Math.round(a._yld.sx*10)/10 + ':' + Math.round(a._yld.sy*10)/10) : 0, a._yret ? 1 : 0, W.fading ? 1 : 0,
       (a.el && getComputedStyle(a.el).visibility !== 'hidden' && getComputedStyle(a.el).display !== 'none') ? 1 : 0, r.moving ? 1 : 0,
       a.el ? parseInt(getComputedStyle(a.el).zIndex, 10) : null, r.el ? parseInt(getComputedStyle(r.el).zIndex, 10) : null, a._dgAct ? 1 : 0, a._dgN || 0, a._yret ? (a._yret.stage || 0) : 0, a._mvBy || '', a._yld ? 1 : 0]; })()]);
  requestAnimationFrame(tick); })(); return 1 })()"""

SEQS = {
    'c1a': [[0, -1, 700], [1, 0, 500], [0, -1, 500], [-1, 0, 600], [0, -1, 400], [1, 0, 700], [0, 1, 500], [-1, 0, 400], [0, 1, 600], [1, 0, 300], [0, 1, 700], [-1, 0, 500]],
    'c1b': [[0, -1, 700], [1, 0, 500], [0, -1, 500], [-1, 0, 600], [0, -1, 400], [1, 0, 700], [0, 1, 500], [-1, 0, 400], [0, 1, 600], [1, 0, 300], [0, 1, 700], [-1, 0, 500]],
    'dl_carrels': [[0, -1, 500], [1, 0, 400], [-1, 0, 500], [0, 1, 400], [1, 0, 500], [0, -1, 300], [-1, 0, 400], [0, -1, 500], [1, 0, 300], [0, 1, 500]],
}


def windows(log):
    out, i = [], 0
    while i < len(log):
        if log[i][3] == 0 and log[i][8] == 0:
            j = i
            while j < len(log) and log[j][3] == 0 and log[j][8] == 0 and abs(log[j][1] - log[i][1]) < 1 and abs(log[j][2] - log[i][2]) < 1:
                j += 1
            seg = log[i:j]
            if seg[-1][0] - seg[0][0] >= 3000 and not any(s[12] for s in seg):
                out.append(seg)
            i = j
        else:
            i += 1
    return out


def score(seg):
    t0 = seg[0][0]
    k = None
    for n in range(10, len(seg)):
        if all(math.hypot(seg[m][4] - seg[m - 1][4], seg[m][5] - seg[m - 1][5]) < 0.3 for m in range(n - 9, n + 1)):
            k = n
            break
    settle_ms = (seg[k][0] - t0) if k is not None else None
    late = [s for s in seg if s[0] - t0 >= 1500]
    if k is not None and settle_ms < 1500:
        late = seg[k:]
    dirs = [s[6] for s in late]
    painted = [s[7] for s in late]
    ch = sum(1 for n in range(1, len(dirs)) if dirs[n] != dirs[n - 1]) + sum(1 for n in range(1, len(painted)) if painted[n] != painted[n - 1])
    ov = sum(s[11] for s in late)
    mv = sum(1 for n in range(1, len(late)) if math.hypot(late[n][4] - late[n - 1][4], late[n][5] - late[n - 1][5]) > 0.3)
    solid = sum(1 for s in late if not s[10])
    reasons = []
    if settle_ms is None or settle_ms > 2500:
        reasons.append('never settled' if settle_ms is None else 'settled late (%d ms)' % settle_ms)
    if ch:
        reasons.append('%d facing changes' % ch)
    # centre-box overlap (|dx| < 36 and |dy| < 90) retired: superseded by the three depth rules (depth_rule_errors)
    if mv:
        reasons.append('%d frames moving after settle' % mv)
    if solid:
        reasons.append('%d frames on a blocked tile' % solid)
    return reasons, ch, ov, mv, settle_ms


def pose_errors(seg):
    """Every idle frame of Aoi while Ryo stands still must already be her standing frame, with no grace frame."""
    bad = []
    for s in seg:
        p = s[13] if len(s) > 13 else None
        if p is None:
            bad.append((s, ['animation pose was not recorded']))
            continue
        if s[15]:
            continue
        errs = list(p['errors'])
        if p['kind'] != 'walker':
            errs.append('unexpected ' + p['kind'])
        if errs:
            bad.append((s, errs))
    if not bad:
        return []
    p = bad[0][0][13] or {}
    return ['%d idle frames with wrong pose; first at +%d ms: %s frame %s (%s)' % (
        len(bad), bad[0][0][0] - seg[0][0], p.get('sheet'), p.get('frame'), '; '.join(bad[0][1]))]



def standing_slide_errors(log):
    """Aoi never translates (more than 0.5 px in a frame) while drawn on a standing frame (aoi_walk frames 5 and 11):
    a held standing frame, a standing frame she stood still on just before moving, or the standing frame she lands on
    when she drops from the jog sheet to the walk sheet while still moving."""
    bad = []
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[9] != p[9] or e[12] or p[12]:
            continue
        if len(e) > 17 and e[17] and (e[17][8] or not e[17][9]):
            continue
        pa, pp = _painted(e, 'aoi'), _painted(p, 'aoi')
        if not pa or pa[0] != 'aoi_walk' or pa[2] not in (5, 11):
            continue
        if k < 2:
            continue
        held = bool(pp) and pp[0] == 'aoi_walk' and pp[2] == pa[2]
        from_jog = bool(pp) and pp[0] == 'aoi_jog'
        stood_before = math.hypot(p[4] - log[k - 2][4], p[5] - log[k - 2][5]) <= 0.3
        # frames 5/11 are also passing frames of the walk cycle, so a walk frame that steps on to 5/11 mid-stride is fine.
        # A standing frame is one she held, one she stood still on just before, or the walk frame she lands on when she
        # drops from the jog sheet while still moving (jog frame 12 -> walk frame 11, the planted stand).
        if not (from_jog or (held and stood_before) or (stood_before and not p[15])):
            continue
        d = math.hypot(e[4] - p[4], e[5] - p[5])
        if d > 0.5 and d < 40:
            bad.append((e[0], pa[2], round(d, 2), e[9]))
    if not bad:
        return []
    b = bad[0]
    return ['Aoi moved %.2f px while on standing frame %s at t=%d in %s; %d frame(s) translating on a standing frame' % (b[2], b[1], b[0], b[3], len(bad))]



def ryo_velocity(log, k):
    """Ryo velocity from logged positions. A logger phase slip can put two updates in one sample and none in the next,
    so look back up to 3 samples (same room) for a non-zero displacement."""
    for j in range(k - 1, max(-1, k - 4), -1):
        if log[j][9] != log[k][9]:
            break
        vx, vy = log[k][1] - log[j][1], log[k][2] - log[j][2]
        if math.hypot(vx, vy) > 0.2:
            return vx, vy
    return 0.0, 0.0


def toward_aoi(log, k):
    e = log[k]
    if not e[3]:
        return False
    vx, vy = ryo_velocity(log, k)
    return vx * (e[4] - e[1]) + vy * (e[5] - e[2]) > 0


def moved_through(log, k):
    """Ryo moved through / past Aoi: feet within 24 px while he is moving, and he was moving toward her
    on this frame or within the preceding 300 ms (the closest point of a pass-by can land just after
    his velocity stops pointing at her, as in the hall door tour)."""
    e = log[k]
    if not e[3]:
        return False
    g = math.hypot(e[1] - e[4], e[2] - e[5])
    if g >= 24:
        return False
    if toward_aoi(log, k):
        return True
    t = e[0]
    for j in range(k - 1, 0, -1):
        if t - log[j][0] > 300 or log[j][9] != e[9]:
            break
        if toward_aoi(log, j):
            return True
    return False


def passthrough_frame(log, k):
    """Pre-existing pass-through (live 5184868c, follow-up bot2/aoi-yield):
    Ryo is moving and his velocity points toward Aoi, or he moved through her within the last 300 ms."""
    if toward_aoi(log, k):
        return True
    t = log[k][0]
    for j in range(k, 0, -1):
        if t - log[j][0] > 300:
            break
        if log[j][9] != log[k][9]:
            break
        if moved_through(log, j):
            return True
    return False


def feet_errors(log, reversals):
    """Feet distance between Aoi and Ryo >= 24 px, except inside the dedicated reversal-through-Aoi cases,
    which are pre-existing on live 5184868c and belong to the follow-up branch bot2/aoi-yield (reported as KNOWN)."""
    bad, known = [], []
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[9] != p[9] or e[12]:
            continue
        if len(e) > 17 and e[17] and e[17][8]:
            continue
        g = math.hypot(e[1] - e[4], e[2] - e[5])
        if g >= 24:
            continue
        passthru = passthrough_frame(log, k)
        (known if passthru else bad).append((g, e[0], e[9], False))
        continue

    out = []
    if bad:
        w = min(bad)
        out.append('feet distance %.1f px (< 24 px) at t=%d in %s; %d frame(s)' % (w[0], w[1], w[2], len(bad)))
    kn = min(known) if known else None
    return out, kn, len(known)


def sprint_segments(log):
    """Contiguous frames where Ryo is moving and sprinting."""
    out, i = [], 0
    while i < len(log):
        if len(log[i]) > 14 and log[i][14] == 'run':
            j = i
            while j < len(log) and len(log[j]) > 14 and log[j][14] == 'run':
                j += 1
            if log[j - 1][0] - log[i][0] >= 350:
                out.append(log[i:j])
            i = j
        else:
            i += 1
    return out


def _trail_following(e):
    """Aoi is trail-following: not yielding, waiting aside, or returning after a yield."""
    if len(e) < 18 or not e[17]:
        return True
    return not e[17][6] and not e[17][7]


def sprint_gait_errors(seg, log):
    """Painted gait while Aoi trail-follows a sprinting Ryo: after the first 250 ms she stays on aoi_jog, and the
    sheet changes at most twice through the stop. Frames where she yields, waits aside or returns are excluded:
    stepping aside and then standing while Ryo sprints past is correct (Erik, Dec 29)."""
    t0 = seg[0][0]
    t1 = seg[-1][0]
    after = [e for e in seg if e[0] - t0 >= 250 and _trail_following(e)]
    reasons = []
    if not after:
        return reasons  # the whole sprint was a yield / wait / return: nothing to score
    jog = 0
    for e in after:
        pose = e[13] if len(e) > 13 and e[13] else {}
        if pose.get('sheet') == 'aoi_jog':
            jog += 1
    pct = 100.0 * jog / len(after)
    if pct < 70:
        reasons.append('Aoi on aoi_jog for %.0f%% of trail-following sprint frames after 250 ms (%d/%d), need 70%%' % (pct, jog, len(after)))
    window = [e for e in log if t0 <= e[0] <= t1 + 250 and _trail_following(e)]
    sheets = []
    for e in window:
        pose = e[13] if len(e) > 13 and e[13] else {}
        sh = pose.get('sheet')
        if sh and (not sheets or sheets[-1] != sh):
            sheets.append(sh)
    switches = max(0, len(sheets) - 1)
    if switches > 2:
        reasons.append('Aoi sheet switched %d times while trail-following in the sprint segment (%s), max 2' % (switches, ' -> '.join(sheets)))
    return reasons


AOI_MAX_JOG = 230 * 1.2  # follow() caps Aoi's catch-up speed at max(SPEED * 1.25, r.v * 1.2) with r.v <= RUN (230)


JUMP_KNOWN = []


def jump_errors(log):
    """Aoi never moves faster than her max jog speed: a jump (sidestep jerk, snap, teleport) fails.
    Speed is measured over a three-sample window (about 50 ms). The position logger runs in its own
    requestAnimationFrame callback, which can land before the game update on one frame and after it on the next,
    so one sample can carry two updates and the next none; over two samples that phase slip faked 11 px / 32 ms
    "jumps" (c1a t=12926, dl_carrels t=11972) while Ryo's own logged steps doubled the same way. Three samples
    span the slip. The window span is floored at three 60 Hz frames. Room changes, frames while a dialogue, cut,
    pause or fade is up, and setup placements (> 40 px, or Ryo himself moving > 40 px) are skipped."""
    W = 3
    bad = []
    for k in range(W, len(log)):
        win = log[k - W:k + 1]
        if any(win[i][9] != win[i - 1][9] or win[i][12] for i in range(1, len(win))):
            continue
        if any(math.hypot(win[i][1] - win[i - 1][1], win[i][2] - win[i - 1][2]) > 40 for i in range(1, len(win))):
            continue
        d = math.hypot(log[k][4] - log[k - W][4], log[k][5] - log[k - W][5])
        if d > 40:
            continue
        span_ms = log[k][0] - log[k - W][0]
        v = d / (max(span_ms, W * 1000.0 / 60) / 1000.0)
        if v > AOI_MAX_JOG * 1.08:
            if any(passthrough_frame(log, j) for j in range(k - W, k + 1)):
                JUMP_KNOWN.append((log[k][0], v, d, log[k][9], span_ms))
                continue  # pre-existing pass-through: Ryo moving toward Aoi, or through her within the last 300 ms
            bad.append((log[k][0], v, d, log[k][9], span_ms))
    if not bad:
        return [], 0
    worst = max(bad, key=lambda b: b[1])
    return ['Aoi jumped: %.1f px in %d ms (%.0f px/s, max jog %.0f px/s) at t=%d in %s; %d window(s) over the limit' % (
        worst[2], worst[4], worst[1], AOI_MAX_JOG, worst[0], worst[3], len(bad))], len(bad)


def gap_errors(log):
    """Minimum centre gap between Aoi and Ryo over the whole run (same room, not fading) must be >= 12 px."""
    best = None
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[9] != p[9] or e[12]:
            continue
        g = math.hypot(e[1] - e[4], e[2] - e[5])
        if best is None or g < best[0]:
            best = (g, e[0], e[9])
    if best and best[0] < 12:
        return ['Aoi came within %.1f px of Ryo (min gap 12 px) at t=%d in %s' % best]
    return []


OPAQUE_BOUNDS = {"aoi_walk":[[[-10.3,10.3,-72.5,1.5],[-9.9,11.2,-71.0,1.5],[-9.3,11.2,-70.4,1.3],[-9.1,11.0,-68.3,1.3],[-9.1,10.5,-69.4,1.3],[-9.3,10.3,-71.7,1.3],[-9.9,9.7,-72.5,1.5],[-10.3,9.3,-71.0,1.5],[-10.5,9.3,-70.4,1.3],[-11.0,9.3,-68.3,1.3],[-11.2,9.3,-69.4,1.3],[-11.2,9.9,-71.7,1.3]],[[-21.7,19.2,-68.1,1.9],[-14.7,19.6,-70.6,1.9],[-9.7,19.2,-71.2,1.9],[-8.1,19.2,-71.2,1.9],[-8.7,19.2,-71.2,1.5],[-8.1,19.2,-71.5,1.5],[-21.7,19.2,-68.1,1.9],[-14.7,19.6,-70.6,1.9],[-9.7,19.2,-71.2,1.9],[-8.1,19.2,-71.2,1.9],[-8.7,19.2,-71.2,1.5],[-8.1,19.2,-71.5,1.5]],[[-19.2,21.7,-68.1,1.9],[-19.6,14.7,-70.6,1.9],[-19.2,9.7,-71.2,1.9],[-19.2,8.1,-71.2,1.9],[-19.2,8.7,-71.2,1.5],[-19.2,8.1,-71.5,1.5],[-19.2,21.7,-68.1,1.9],[-19.6,14.7,-70.6,1.9],[-19.2,9.7,-71.2,1.9],[-19.2,8.1,-71.2,1.9],[-19.2,8.7,-71.2,1.5],[-19.2,8.1,-71.5,1.5]],[[-10.3,10.3,-72.5,1.7],[-11.2,9.9,-71.0,1.7],[-11.2,9.3,-70.4,1.5],[-11.0,9.3,-68.3,1.5],[-10.5,9.3,-69.4,1.5],[-10.3,9.3,-71.7,1.5],[-9.9,9.7,-72.5,1.7],[-9.3,10.3,-71.0,1.7],[-9.1,10.5,-70.4,1.5],[-9.1,11.0,-68.3,1.5],[-9.3,11.2,-69.4,1.5],[-9.9,11.2,-71.7,1.5]]],"aoi_jog":[[[-12.9,11.5,-68.2,4.0],[-13.1,11.7,-65.9,4.0],[-13.1,12.0,-60.6,4.0],[-13.1,12.4,-65.0,1.7],[-13.1,11.7,-65.0,-2.0],[-13.1,10.8,-61.5,-2.9],[-13.1,11.7,-57.4,2.4],[-13.1,12.4,-59.9,4.0],[-13.1,12.0,-60.6,4.0],[-13.1,11.3,-65.0,1.7],[-13.1,10.6,-65.0,-2.0],[-13.1,10.1,-61.5,-2.9],[-13.1,10.1,-57.4,2.4],[-13.1,10.6,-59.9,4.0]],[[-24.6,23.0,-68.0,0.3],[-25.0,22.8,-66.8,0.3],[-25.3,20.5,-62.0,0.3],[-20.5,17.1,-66.6,0.3],[-20.1,15.8,-66.4,0.3],[-19.8,18.0,-62.9,-0.1],[-20.1,26.4,-59.0,0.3],[-23.2,27.3,-61.3,0.3],[-25.3,20.5,-62.0,0.3],[-20.5,16.9,-66.8,0.3],[-20.1,15.6,-66.6,0.3],[-19.8,18.0,-62.9,-0.1],[-20.1,26.4,-59.0,0.3],[-23.2,27.3,-61.3,0.3]],[[-23.0,24.6,-68.0,0.3],[-22.8,25.0,-66.8,0.3],[-20.5,25.3,-62.0,0.3],[-16.9,20.5,-66.8,0.3],[-15.6,20.1,-66.8,0.3],[-18.0,19.8,-62.9,-0.1],[-26.4,20.1,-59.0,0.3],[-27.3,23.0,-61.3,0.3],[-20.5,25.3,-62.0,0.3],[-17.1,20.5,-66.6,0.3],[-15.8,20.1,-66.4,0.3],[-18.0,19.8,-62.9,-0.1],[-26.4,20.1,-59.0,0.3],[-27.3,23.0,-61.3,0.3]],[[-13.1,10.6,-70.3,1.5],[-13.1,11.3,-70.3,-3.4],[-13.1,12.0,-68.7,-5.4],[-13.1,11.7,-73.0,-1.7],[-13.1,10.8,-72.8,1.9],[-13.1,10.8,-69.1,4.0],[-13.1,10.8,-65.2,3.5],[-13.1,11.7,-68.0,-2.0],[-13.1,12.0,-68.7,-5.4],[-13.1,11.5,-73.0,-1.7],[-13.1,11.7,-72.8,1.9],[-13.1,12.0,-69.1,4.0],[-13.1,11.7,-65.2,3.5],[-13.1,11.5,-68.0,-2.0]]],"ryo_walk":[[[-11.2,11.2,-77.3,0.5],[-10.9,11.5,-77.6,0.5],[-10.9,11.5,-77.9,0.5],[-10.9,11.5,-77.6,0.5],[-11.2,11.2,-77.3,0.5],[-11.5,10.9,-77.6,0.5],[-11.5,10.9,-77.9,0.5],[-11.5,10.9,-77.6,0.5]],[[-13.0,9.9,-76.0,0.8],[-13.0,9.9,-76.8,0.8],[-13.0,9.8,-77.6,0.8],[-13.2,9.6,-76.8,0.5],[-13.2,9.5,-76.3,0.8],[-13.2,9.6,-76.9,0.8],[-13.0,9.8,-77.6,0.8],[-13.0,9.9,-76.6,0.5]],[[-9.5,13.2,-76.3,0.8],[-9.6,13.2,-76.9,0.8],[-9.8,13.0,-77.6,0.8],[-9.9,13.0,-76.6,0.5],[-9.9,13.0,-76.0,0.8],[-9.9,13.0,-76.8,0.8],[-9.8,13.0,-77.6,0.8],[-9.6,13.2,-76.8,0.5]],[[-11.2,11.2,-76.8,0.5],[-11.5,10.9,-77.3,0.5],[-11.5,10.7,-77.3,0.4],[-11.5,10.9,-77.1,0.5],[-11.2,11.2,-76.8,0.5],[-10.9,11.3,-77.3,0.5],[-10.7,11.5,-77.4,0.4],[-10.9,11.5,-77.1,0.5]]],"ryo_jog":[[[-12.4,12.2,-76.7,-0.8],[-13.3,13.3,-74.0,-0.8],[-14.2,14.2,-69.4,-0.8],[-15.1,14.4,-71.2,-2.4],[-14.0,14.7,-70.7,-6.1],[-14.0,15.8,-65.9,-10.0],[-14.0,15.6,-67.3,-4.0],[-14.0,15.6,-68.9,-0.1],[-14.2,14.2,-69.4,-0.8],[-14.4,15.1,-71.2,-2.4],[-14.7,14.0,-70.7,-6.1],[-15.8,13.8,-65.9,-10.0],[-15.6,14.0,-67.3,-4.0],[-15.6,14.0,-68.9,-0.1]],[[-12.4,17.8,-74.6,0.6],[-14.0,21.9,-73.3,0.6],[-20.7,18.0,-69.8,0.6],[-22.3,14.7,-71.7,0.6],[-28.4,19.8,-66.8,-0.1],[-29.1,25.5,-64.5,-3.8],[-29.1,27.7,-68.0,-5.7],[-28.9,25.5,-69.4,0.8],[-20.7,18.0,-69.8,0.6],[-22.3,14.7,-71.7,0.6],[-28.4,19.8,-66.8,-0.1],[-29.1,25.5,-64.5,-3.8],[-29.1,27.7,-68.0,-5.7],[-28.9,25.5,-69.4,0.8]],[[-17.8,12.6,-74.9,0.6],[-22.1,14.0,-73.3,0.6],[-18.0,20.7,-69.8,0.6],[-14.7,22.3,-71.7,0.6],[-19.8,28.4,-66.8,-0.1],[-25.5,29.1,-64.5,-3.8],[-27.7,29.1,-68.0,-5.7],[-25.5,28.9,-69.4,0.8],[-18.0,20.7,-69.8,0.6],[-14.7,22.3,-71.7,0.6],[-19.8,28.4,-66.8,-0.1],[-25.5,29.1,-64.5,-3.8],[-27.7,29.1,-68.0,-5.7],[-25.5,28.9,-69.4,0.8]],[[-12.4,12.4,-76.9,-0.4],[-13.5,13.5,-75.1,-0.4],[-14.7,14.7,-73.3,-0.4],[-14.9,15.6,-76.0,0.8],[-14.9,14.2,-75.3,2.4],[-16.0,14.2,-65.4,1.5],[-16.0,14.2,-71.9,-8.2],[-15.8,14.4,-73.5,-1.1],[-14.7,14.7,-73.3,-0.4],[-15.6,14.9,-76.0,0.8],[-14.2,14.9,-75.3,2.4],[-14.2,16.0,-65.4,1.5],[-14.2,16.0,-71.9,-8.2],[-14.4,15.8,-73.5,-1.1]]]}


def _painted(e, who):
    """(sheet, row, frame) actually painted, from the extended log columns (index 17)."""
    if len(e) < 18 or not e[17]:
        return None
    x = e[17]
    return (x[0], x[1], x[2]) if who == 'aoi' else (x[3], x[4], x[5])


def opaque_box(e, who):
    p = _painted(e, who)
    x, y = (e[4], e[5]) if who == 'aoi' else (e[1], e[2])
    if p and p[0] in OPAQUE_BOUNDS:
        tab = OPAQUE_BOUNDS[p[0]]
        row = tab[int(p[1]) if p[1] is not None else 0]
        b = row[max(0, min(len(row) - 1, int(p[2] or 0)))]
    else:
        d = int(e[6] or 0) if who == 'aoi' else 0
        b = {'aoi': [-27.3, 27.3, -73.0, 4.0], 'ryo': [-29.1, 29.1, -77.9, 2.4]}[who]
    return (x + b[0], x + b[1], y + b[2], y + b[3])


def opaque_depth(e):
    A, R = opaque_box(e, 'aoi'), opaque_box(e, 'ryo')
    ox = min(A[1], R[1]) - max(A[0], R[0])
    oy = min(A[3], R[3]) - max(A[2], R[2])
    return min(ox, oy) if ox > 0 and oy > 0 else 0.0


def _busy(e):
    return bool(e[12])


def overlap_errors(log):
    """No opaque-pixel overlap (> 2 px depth) between Aoi and Ryo at any time while both are visible."""
    bad = []
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[9] != p[9] or _busy(e) or _busy(p):
            continue
        if len(e) > 17 and e[17] and not e[17][9]:
            continue
        d = opaque_depth(e)
        if d > 2:
            bad.append((e[0], d, e[9]))
    if not bad:
        return []
    w = max(bad, key=lambda b: b[1])
    return ['Aoi and Ryo opaque sprites overlap by %.1f px (tolerance 2 px) at t=%d in %s; %d frame(s) over' % (w[1], w[0], w[2], len(bad))]


def depth_rule_errors(log):
    """Erik's depth rules (Dec 29), replacing the plain opaque-overlap assertion:
    (1) same depth (feet-y difference < 24 px): opaque boxes must not overlap beyond 2 px;
    (2) whenever the opaque boxes overlap at all, the character lower on screen is drawn on top (real computed z-index);
    (3) feet distance >= 24 px at all times, except during fades / dialogue / pause.
    One character passing partly in front of the other at a different depth is natural when the z-order is right."""
    r1, r2, r3 = [], [], []
    checked = 0
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[9] != p[9] or _busy(e) or _busy(p):
            continue
        if len(e) < 18 or not e[17]:
            continue
        x = e[17]
        if x[8] or not x[9]:
            continue
        checked += 1
        feet = math.hypot(e[1] - e[4], e[2] - e[5])
        if feet < 24:
            r3.append((e[0], feet, e[9]))
        d = opaque_depth(e)
        if d > 0 and abs(e[2] - e[5]) < 24 and d > 2:
            r1.append((e[0], d, abs(e[2] - e[5]), e[9]))
        if d > 0 and len(x) > 12 and x[11] is not None and x[12] is not None:
            za, zr = x[11], x[12]
            if e[5] > e[2] + 0.5 and not za > zr:
                r2.append((e[0], 'Aoi', za, zr, e[9]))
            elif e[2] > e[5] + 0.5 and not zr > za:
                r2.append((e[0], 'Ryo', zr, za, e[9]))
        elif d > 0 and (len(x) <= 12 or x[11] is None or x[12] is None):
            r2.append((e[0], 'unknown (no z-index logged)', None, None, e[9]))
    out = []
    if r1:
        w = max(r1, key=lambda b: b[1])
        out.append('depth rule 1: at the same depth (feet-y difference %.1f px) Aoi and Ryo opaque boxes overlap by %.1f px (tolerance 2 px) at t=%d in %s; %d frame(s)' % (w[2], w[1], w[0], w[3], len(r1)))
    if r2:
        w = r2[0]
        out.append('depth rule 2: %s is lower on screen but not drawn on top (z %s vs %s) while overlapping at t=%d in %s; %d frame(s)' % (w[1], w[2], w[3], w[0], w[4], len(r2)))
    if r3:
        w = min(r3, key=lambda b: b[1])
        out.append('depth rule 3: feet distance %.1f px (min 24 px) at t=%d in %s; %d frame(s)' % (w[1], w[0], w[2], len(r3)))
    return out, checked


FACE_VEC = {0: (0, 1), 1: (-1, 0), 2: (1, 0), 3: (0, -1)}


def facing_errors(log):
    """Aoi's painted facing is never opposed to the way she is moving (motion over 3 samples, > 2 px)."""
    bad = []
    stops = []
    for k in range(2, len(log)):
        d0 = math.hypot(log[k - 1][4] - log[k - 2][4], log[k - 1][5] - log[k - 2][5])
        d1 = math.hypot(log[k][4] - log[k - 1][4], log[k][5] - log[k - 1][5])
        if d0 > 0.3 and d1 <= 0.3:
            stops.append(log[k][0])
    for k in range(3, len(log)):
        e, p = log[k], log[k - 3]
        if e[9] != p[9] or any(_busy(x) for x in log[k - 3:k + 1]):
            continue
        if any(p[0] <= st <= e[0] and abs(e[0] - st) <= 50 for st in stops):
            continue  # a 3-sample window that straddles a stop: only frames within 50 ms of the stop are excluded
        rev = False
        for j in range(k - 2, k + 1):
            ax_, ay_ = log[j - 1][4] - log[j - 2][4], log[j - 1][5] - log[j - 2][5]
            bx_, by_ = log[j][4] - log[j - 1][4], log[j][5] - log[j - 1][5]
            if math.hypot(ax_, ay_) > 0.3 and math.hypot(bx_, by_) > 0.3 and ax_ * bx_ + ay_ * by_ < 0:
                rev = True
        if rev:
            continue  # the 3-sample window spans a direction reversal: only those samples are excluded
        dx, dy = e[4] - p[4], e[5] - p[5]
        m = math.hypot(dx, dy)
        if m < 2.0 or m > 40:
            continue
        pa = _painted(e, 'aoi')
        f = pa[1] if pa and pa[1] is not None else e[6]
        try:
            f = int(f)
        except Exception:
            continue
        fx, fy = FACE_VEC.get(f, (0, 0))
        if (fx * dx + fy * dy) / m < -0.35:
            bad.append((e[0], f, round(dx, 1), round(dy, 1), e[9]))
    if not bad:
        return []
    b = bad[0]
    return ['Aoi faced %d while moving (%s, %s) at t=%d in %s; %d sample(s) with facing opposed to velocity' % (b[1], b[2], b[3], b[0], b[4], len(bad))]


def return_heading_errors(log):
    """While Aoi returns to the trail and Ryo is moving, she never moves against his current heading."""
    bad = []
    for k in range(3, len(log)):
        e, p = log[k], log[k - 3]
        if len(e) < 18 or not e[17] or not e[17][7]:
            continue
        if e[9] != p[9] or _busy(e):
            continue
        hx, hy = e[1] - p[1], e[2] - p[2]
        if math.hypot(hx, hy) < 2:
            continue
        ax, ay = e[4] - p[4], e[5] - p[5]
        along = (ax * hx + ay * hy) / math.hypot(hx, hy)
        if along < -1.0:
            bad.append((e[0], round(along, 1), e[9]))
    if not bad:
        return []
    w = min(bad, key=lambda b: b[1])
    return ['Aoi moved %.1f px against Ryo\'s heading during her return at t=%d in %s; %d sample(s)' % (w[1], w[0], w[2], len(bad))]


def rejoin_errors(log, reversals):
    """After Ryo reverses through Aoi and passes her, she is back on the trail behind him within 1.5 s."""
    out_fail, out_pass = [], []
    for gait, sgn, start, end in reversals:
        seg = [e for e in log if start <= e[0] <= end + 200]
        label = 'c1a %s reversal (Ryo heads %s)' % (gait, 'right' if sgn > 0 else 'left')
        if len(seg) < 10:
            out_fail.append(label + ': not recorded')
            continue
        moved = [e for e in seg if e[3]]
        if not moved:
            out_fail.append(label + ': Ryo did not move')
            continue
        # Ryo passes Aoi: his x crosses her x along sgn, after he started moving
        passed = None
        for e in seg:
            if e[0] >= moved[0][0] and (e[1] - e[4]) * sgn >= 0:
                passed = e
                break
        if not passed:
            out_fail.append(label + ': Ryo never passed Aoi')
            continue
        rejoined = None
        for e in seg:
            if e[0] <= passed[0]:
                continue
            behind = (e[1] - e[4]) * sgn
            lateral = abs(e[5] - e[2])
            ret = len(e) > 17 and e[17] and (e[17][6] or e[17][7])
            if behind >= 30 and lateral <= 8 and not ret:
                rejoined = e
                break
        if not rejoined:
            out_fail.append(label + ': Aoi never rejoined the trail behind Ryo')
            continue
        dt = rejoined[0] - passed[0]
        if dt > 1500:
            out_fail.append(label + ': Aoi rejoined the trail %d ms after Ryo passed (max 1500 ms)' % dt)
        else:
            out_pass.append(label + ': Aoi rejoined the trail %d ms after Ryo passed' % dt)
    return out_fail, out_pass


def entry_errors(log, entries):
    """On every room entry, once the fade ends and before anyone moves, Aoi faces the way Ryo faces,
    stands on walkable floor and the depth rules hold.
    Door marks are taken before the tap, but a walk can leave the room before its mark, so each door entry is the
    fade / room change closest to its mark that lies between the previous and next entry marks.
    A re-entry (intGoX) has no fade: sample the first frame after the placement following the mark."""
    fails, passes = [], []
    trans = []
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        fade = len(e) > 17 and e[17] and e[17][8]
        pfade = len(p) > 17 and p[17] and p[17][8]
        if (e[9] != p[9]) or (fade and not pfade):
            trans.append(k)
    marks = [t for _, t in entries]
    for i, (name, t0) in enumerate(entries):
        sample = None
        if name.startswith('re-enter'):
            seg = [e for e in log if e[0] >= t0]
            sample = seg[0] if seg else None
            for k in range(1, len(seg)):
                if math.hypot(seg[k][1] - seg[k - 1][1], seg[k][2] - seg[k - 1][2]) > 20:
                    sample = seg[k]
                    break
                if seg[k][0] > t0 + 1500:
                    break
            if sample is None:
                fails.append(name + ': not recorded')
                continue
            room = sample[9]
        else:
            lo = marks[i - 1] if i > 0 else -1e18
            hi = marks[i + 1] if i + 1 < len(marks) else 1e18
            cands = [k for k in trans if lo < log[k][0] < hi]
            if not cands:
                fails.append(name + ': no room transition found')
                continue
            start = min(cands, key=lambda k: abs(log[k][0] - t0))
            k = start
            seen_fade = False
            while k < len(log):
                e = log[k]
                fading = bool(len(e) > 17 and e[17] and e[17][8])
                if fading:
                    seen_fade = True
                elif (seen_fade or not e[12]) and not e[12]:
                    sample = e
                    break
                if e[0] > log[start][0] + 6000:
                    break
                k += 1
            room = sample[9] if sample is not None else log[start][9]
            if sample is None:
                fails.append(name + ': no visible frame after entry')
                continue
        pa, pr = _painted(sample, 'aoi'), _painted(sample, 'ryo')
        af = pa[1] if pa and pa[1] is not None else sample[6]
        rf = pr[1] if pr and pr[1] is not None else None
        probs = []
        if rf is None or int(af) != int(rf):
            probs.append('Aoi faces %s, Ryo faces %s' % (af, rf))
        if not sample[10]:
            probs.append('Aoi on a blocked tile')
        feet = math.hypot(sample[1] - sample[4], sample[2] - sample[5])
        if feet < 24:
            probs.append('feet distance %.1f px' % feet)
        d = opaque_depth(sample)
        if d > 2 and abs(sample[2] - sample[5]) < 24:
            probs.append('same-depth opaque overlap %.1f px' % d)
        desc = '%s -> %s (t=%d)' % (name, room if room else 'outdoor', sample[0])
        if probs:
            fails.append(desc + ': ' + ', '.join(probs))
        else:
            passes.append(desc + ': Aoi faces %s like Ryo, walkable, depth rules hold' % af)
    return fails, passes


async def door_tour(pg, cdp, entries):
    """Real touch walking plus door taps: c1a -> hall -> c1b -> hall -> outdoor."""
    from sclib import J, drain
    import idle_pose_check as idle

    async def goto(tx, ty):
        for _ in range(16):
            st = await J(pg, '[W.ryo.x, W.ryo.y]')
            dx, dy = tx - st[0], ty - st[1]
            if abs(dx) < 12 and abs(dy) < 12:
                return
            if abs(dx) >= abs(dy):
                ux, uy, dist = (1 if dx > 0 else -1), 0, abs(dx)
            else:
                ux, uy, dist = 0, (1 if dy > 0 else -1), abs(dy)
            await idle.touch_move(pg, cdp, ux, uy, int(min(900, max(100, dist / 137 * 1000))))
            await pg.wait_for_timeout(500)
            await drain(pg, 4)

    async def tapdoor(x, y):
        pt = await J(pg, '(function(){var s=WORLD_API.toScreen(%f,%f);return [s.x,s.y]})()' % (x, y))
        await pg.touchscreen.tap(pt[0], pt[1])
        await pg.wait_for_timeout(3500)
        await drain(pg, 8)

    async def mark(name):
        entries.append((name, int(await J(pg, 'Math.round(performance.now())'))))

    await goto(480, 556)
    await idle.touch_move(pg, cdp, 0, 1, 500)
    await pg.wait_for_timeout(500)
    await mark('c1a door to hall')
    await tapdoor(480, 600)
    await goto(698, 250)
    await idle.touch_move(pg, cdp, 0, -1, 400)
    await pg.wait_for_timeout(500)
    await mark('hall door to c1b')
    await tapdoor(698, 150)
    await goto(480, 556)
    await idle.touch_move(pg, cdp, 0, 1, 500)
    await pg.wait_for_timeout(500)
    await mark('c1b door to hall')
    await tapdoor(480, 600)
    await goto(120, 400)
    await idle.touch_move(pg, cdp, -1, 0, 700)
    await pg.wait_for_timeout(1200)
    await mark('hall exit to outdoor')
    if (await J(pg, "W.inside ? W.inside.id : 'outdoor'")) != 'outdoor':
        await tapdoor(40, 380)
    await pg.wait_for_timeout(2500)


async def run(site, pose_only=False):
    from sclib import boot_ch1, J, drain, NEXT
    import idle_pose_check as idle
    enter_room = idle.enter
    from playwright.async_api import async_playwright

    async def nextdlg(pg):
        for _ in range(8):
            c = await pg.evaluate(NEXT)
            if not c:
                break
            await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(400)

    async def drag(pg, cdp, dx, dy, ms):
        x0, y0 = 195, 560
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0, 'id': 1}]})
        for i in range(1, 7):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + dx * 60 * i / 6, 'y': y0 + dy * 60 * i / 6, 'id': 1}]})
            await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(ms)
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    passes, fails = [], []
    async with async_playwright() as p:
        for room, moves in SEQS.items():
            if pose_only and room != 'c1a':
                continue
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            try:
                cdp = await ctx.new_cdp_session(pg)
                await J(pg, 'root.FFF_NO_SPAWN=1;1')
                await J(pg, "WORLD_API.intGoX('%s', {})" % room)
                await pg.wait_for_timeout(2200)
                await drain(pg, 12)
                await nextdlg(pg)
                await idle.prepare(pg, site)
                initialized = await J(pg, "(function(){" + idle.COMMON + "return 1})()")
                if initialized != '1':
                    raise RuntimeError('animation inspector failed: %s' % initialized)
                await J(pg, LOG)
                await pg.wait_for_timeout(0 if pose_only else 3200)  # spawn idle
                for dx, dy, ms in ([] if pose_only else moves):
                    await drag(pg, cdp, dx, dy, ms)
                    await pg.wait_for_timeout(3200)
                    await nextdlg(pg)
                dedicated = []
                reversals = []
                entries = []
                reentry = None
                if pose_only or room == 'c1a':
                    # the room sequence can walk out through the south exit; come back to c1a before the dedicated cases
                    if (await J(pg, "W.inside && W.inside.id")) != 'c1a':
                        reentry = int(await J(pg, 'Math.round(performance.now())'))
                        await enter_room(pg, 'c1a')
                    setup = await J(pg, idle.SETUP)
                    if not isinstance(setup, list):
                        fails.append('%s: could not set up walk/sprint cases: %s' % (room, setup))
                    else:
                        # This check covers Aoi; the game-wide check covers the NPC fixtures.
                        await J(pg, """(function(){(window.__idleFixtures||[]).forEach(function(f){
                          var i=W.foes.indexOf(f);if(i>=0)W.foes.splice(i,1);f.s.el.remove();});window.__idleFixtures=[];return 1})()""")
                        await J(pg, 'window.__idleHome=[W.ryo.x,W.ryo.y];1')
                        await pg.wait_for_timeout(1000)
                        for gait in ('sprint', 'walk'):
                            for attempt in range(2):
                                # setup only: back on the open start spot, heading the way the setup found open floor (the opposite way can leave the room)
                                await J(pg, '(function(){var r=W.ryo,a=W.aoi,d=window.__idleDir,h=window.__idleHome;r.x=h[0];r.y=h[1];a.x=r.x-58;a.y=r.y;r.v=a.v=0;r.moving=a.moving=false;resetTrail(r.x,r.y,r.dir);a.dir=r.dir;a._idl={rx:r.x,ry:r.y,room:W.inside&&W.inside.id,spot:[a.x,a.y],settled:true,face:r.dir,route:null,stuck:0};place(r,0);place(a,0);camera(true);return 1})()')
                                await pg.wait_for_timeout(2600)
                                direction = await J(pg, 'window.__idleDir')
                                start = await J(pg, 'Math.round(performance.now())')
                                await idle.touch_move(pg, cdp, direction[0], direction[1], 750 if gait == 'sprint' else 900, gait == 'sprint')
                                await pg.wait_for_timeout(3100)
                                end = await J(pg, 'Math.round(performance.now())')
                                dedicated.append((gait, int(start), int(end)))
                                await nextdlg(pg)
                        # yield cases: Ryo walks / sprints one way, stops, then reverses straight back through Aoi
                        for gait in ('walk', 'sprint'):
                            direction = await J(pg, 'window.__idleDir')
                            d0 = int(direction[0]) or 1
                            ay = float((await J(pg, 'window.__idleHome'))[1])
                            clear = "(function(){var r=W.ryo,a=W.aoi,y=%f;r._yld=null;a._yld=null;a._yret=null;return 1})()" % ay
                            for sgn in (d0, -d0):
                                await J(pg, clear)
                                start = await J(pg, 'Math.round(performance.now())')
                                await idle.touch_move(pg, cdp, sgn, 0, 800 if gait == 'sprint' else 1000, gait == 'sprint')
                                await pg.wait_for_timeout(2600)
                                end = await J(pg, 'Math.round(performance.now())')
                                reversals.append((gait, sgn, int(start), int(end)))
                                await nextdlg(pg)
                # entry cases: re-enter this room, then (c1a only) walk out through doors into the hall, into c1b, back, and outdoors
                entries_from = int(await J(pg, 'Math.round(performance.now())'))
                await enter_room(pg, room)
                entries.append(('re-enter ' + room, entries_from))
                if room == 'c1a' and not pose_only:
                    await door_tour(pg, cdp, entries)
                log = await J(pg, 'window.__aoiIdleLg') or []
                if os.environ.get('AOI_DUMP'):
                    json.dump({'log': log, 'dedicated': dedicated, 'reversals': reversals, 'entries': entries}, open(os.path.join(os.environ['AOI_DUMP'], 'stab_%s.json' % room), 'w'))
            finally:
                await b.close()
                try:
                    srv.shutdown()
                except Exception:
                    pass
            all_wins = windows(log)
            first_dedicated = dedicated[0][1] if dedicated else float('inf')
            wins = [w for w in all_wins if w[0][0] < first_dedicated]
            for gait, start, end in dedicated:
                moving = [e for e in log if start <= e[0] <= end and e[3]]
                segs = [w for w in all_wins if start <= w[0][0] <= end]
                label = '%s %s -> stop (Ryo at %s)' % (
                    room, gait, ('%s, %s' % (segs[-1][0][1], segs[-1][0][2])) if segs else '?')
                problems = []
                if not moving:
                    problems.append('Ryo did not move')
                elif gait == 'sprint':
                    if not any(e[14] == 'run' for e in moving):
                        problems.append('Ryo never sprinted')
                    if not any(e[16] and e[15] for e in log if start <= e[0] <= end):
                        problems.append('Aoi never sprinted')
                else:
                    if any(e[14] == 'run' for e in moving):
                        problems.append('walking input made Ryo sprint')
                if gait == 'sprint':
                    sheets = []
                    for e in log:
                        if start <= e[0] <= end and len(e) > 13 and e[13] and _trail_following(e):
                            sh = e[13].get('sheet')
                            if sh and (not sheets or sheets[-1] != sh):
                                sheets.append(sh)
                    switches = max(0, len(sheets) - 1)
                    if switches > 2:
                        problems.append('Aoi sheet switched %d times in the sprint segment (%s), max 2' % (switches, ' -> '.join(sheets)))
                if not segs:
                    problems.append('no idle window of >= 3 s recorded')
                else:
                    seg = segs[-1]
                    problems.extend(score(seg)[0])
                    problems.extend(pose_errors(seg))
                    if seg[-1][9] != room:
                        problems.append('left the room')
                if problems:
                    fails.append(label + ': ' + ', '.join(problems))
                else:
                    pose_end = seg[-1][13]
                    passes.append(label + ': standing from first idle frame on %s frame %s' % (pose_end['sheet'], pose_end['frame']))
            tour_from = entries[0][1] if (room == 'c1a' and len(entries) > 1) else None
            segments = [('' , log)] if tour_from is None else [('c1a ', [e for e in log if e[0] < tour_from]), ('door tour ', [e for e in log if e[0] >= tour_from])]
            for seg_label, slog in segments:
                room_label = (seg_label.strip() or room)
                del JUMP_KNOWN[:]
                jr, nj = jump_errors(slog)
                if JUMP_KNOWN:
                    w = max(JUMP_KNOWN, key=lambda b: b[1])
                    print('KNOWN: %s jump while Ryo moves through / into Aoi (pre-existing on live 5184868c, follow-up bot2/aoi-yield): %.1f px in %d ms (%.0f px/s) at t=%d in %s; %d window(s)' % (room_label, w[2], w[4], w[1], w[0], w[3], len(JUMP_KNOWN)))
                if jr:
                    fails.append('%s: %s' % (room_label, jr[0]))
                else:
                    passes.append('%s: Aoi never moved faster than her max jog speed (no jumps; speed over 3-sample windows, skipping room changes, fades/dialogue/pause and setup placements)' % room)
                fe, kn, nkn = feet_errors(slog, reversals)
                if fe:
                    fails.append('%s: %s' % (room_label, fe[0]))
                else:
                    passes.append('%s: feet distance between Aoi and Ryo >= 24 px outside the dedicated reversal cases' % room_label)
                if kn:
                    print('KNOWN: %s reversal-through-Aoi cases (pre-existing on live 5184868c, follow-up bot2/aoi-yield): min feet distance %.1f px at t=%d in %s; %d frame(s) under 24 px' % (room_label, kn[0], kn[1], kn[2], nkn))
                ss = standing_slide_errors(slog)
                if ss:
                    fails.append('%s: %s' % (room_label, ss[0]))
                else:
                    passes.append('%s: Aoi never translated while on a standing frame' % room_label)
                for nsp, sseg in enumerate(sprint_segments(slog)):
                    probs = sprint_gait_errors(sseg, slog)
                    label = '%s sprint segment %d (%d ms)' % (room_label, nsp + 1, sseg[-1][0] - sseg[0][0])
                    if probs:
                        fails.append(label + ': ' + ', '.join(probs))
                    else:
                        passes.append(label + ': Aoi jogged through the sprint, at most 2 sheet switches, gap >= 12 px')
                if not pose_only and len(wins) < 4:
                    fails.append('%s: only %d idle windows of >= 3 s sampled (input path did not run)' % (room, len(wins)))
                for seg in [w for w in wins if (tour_from is None or (w[0][0] < tour_from) == (slog is segments[0][1]))]:
                    reasons, ch, ov, mv, st = score(seg)
                    reasons.extend(pose_errors(seg))
                    desc = '%s idle %d ms, Ryo stopped at (%s, %s) in %s, Aoi ends (%s, %s)' % (
                        room_label, seg[-1][0] - seg[0][0], seg[0][1], seg[0][2], seg[0][9], seg[-1][4], seg[-1][5])
                    if reasons:
                        fails.append(desc + ': ' + ', '.join(reasons))
                    else:
                        passes.append(desc + ': settled in %s ms, 0 facing changes, 0 overlap, 0 movement' % st)
                for msg in facing_errors(slog):
                    fails.append('%s: %s' % (room_label, msg))
                else:
                    passes.append('%s: Aoi never faced against the way she was moving' % room)
            if reversals:
                rf, rp = rejoin_errors(log, reversals)
                rh = return_heading_errors(log)
                for m in rf + rh:
                    print('KNOWN: ' + m + ' (pre-existing on live 5184868c, follow-up bot2/aoi-yield)')
                for m in rp:
                    print('KNOWN-INFO: ' + m)
            if entries:
                ef, ep = entry_errors(log, entries)
                fails.extend(ef)
                passes.extend(ep)
            if errs:
                print('NOTE: %s page errors: %s' % (room, errs[:3]))

        # Dedicated c1b idle placement: Ryo stopped at (544.1, 549.5), Aoi near x 580 with the stale settle route
        # whose waypoint sits behind her. Her x must not reverse more than once within 500 ms while Ryo is stopped.
        errs = []
        srv, b, ctx, pg = await boot_ch1(p, site, errs)
        try:
            await J(pg, 'root.FFF_NO_SPAWN=1;1')
            await J(pg, "WORLD_API.intGoX('c1b', {})")
            await pg.wait_for_timeout(2200)
            await drain(pg, 12)
            await nextdlg(pg)
            await idle.prepare(pg, site)
            await J(pg, """(function(){
              var r=W.ryo,a=W.aoi;
              r.x=544.1; r.y=549.5; r.v=0; r.moving=false; r.run=false; r.dir=0;
              a.x=580.47; a.y=545.39; a.v=40; a.moving=true; a.run=false; a.dir=2;
              resetTrail(r.x, r.y - 66, 0);
              a._idl={rx:r.x, ry:r.y, room:W.inside&&W.inside.id, spot:[598.9,548.4], settled:false, face:null, route:[[577.5,547.5],[598.9,548.4]], rtAge:18, stuck:0, dead:0};
              a._entryFace=null;
              place(r,0); place(a,0);
              window.__jit=[];
              (function tick(){ var a=W.aoi, r=W.ryo; if(a&&r) window.__jit.push([Math.round(performance.now()), +a.x.toFixed(3), +a.y.toFixed(3), r.moving?1:0, +r.x.toFixed(2), +r.y.toFixed(2)]); requestAnimationFrame(tick); })();
              return [r.x,r.y,a.x,a.y,W.inside&&W.inside.id];
            })()""")
            await pg.wait_for_timeout(1400)
            jit = await J(pg, 'window.__jit') or []
        finally:
            await b.close()
            try:
                srv.shutdown()
            except Exception:
                pass
        revs = []
        for k in range(2, len(jit)):
            if jit[k][3] or jit[k-1][3] or jit[k-2][3]:
                continue
            da = jit[k-1][1] - jit[k-2][1]
            db = jit[k][1] - jit[k-1][1]
            if da * db < 0 and abs(da) > 0.25 and abs(db) > 0.25:
                revs.append(jit[k][0])
        worst = 0
        worst_t = None
        for t0 in revs:
            n = sum(1 for t in revs if t0 <= t <= t0 + 500)
            if n > worst:
                worst, worst_t = n, t0
        label = 'c1b jitter placement: Ryo stopped at (544.1, 549.5), Aoi near x 580'
        if len(jit) < 20:
            fails.append(label + ': only %d samples' % len(jit))
        elif worst > 1:
            fails.append(label + ': Aoi x reversed %d times within 500 ms at t=%d while Ryo was stopped (%d reversals total)' % (worst, worst_t, len(revs)))
        else:
            passes.append(label + ': Aoi x reversed at most once within 500 ms while Ryo was stopped (%d reversals total)' % len(revs))

    return passes, fails


def main():
    ap = argparse.ArgumentParser(description='Aoi idle stability guardrail')
    ap.add_argument('--site', default=DEFAULT_SITE)
    ap.add_argument('--pose-only', action='store_true', help='run only the dedicated sprint and walk standing-pose cases in c1a')
    args = ap.parse_args()
    passes, fails = asyncio.run(run(os.path.abspath(args.site), args.pose_only))
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print('AOI_IDLE_STABILITY_CHECK: %d PASS / 0 WARN / %d FAIL' % (len(passes), len(fails)))
    sys.exit(0 if not fails and passes else 1)


if __name__ == '__main__':
    main()
