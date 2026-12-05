#!/workspace/pwenv/bin/python3
"""bando-run (Erik t1248s6791): KEEP the Timing Booth lever, but the slowdown lasts until Bando trips on a correctly set hurdle
(instead of FLD_FEE.slowDur 3.5 s of real time). Trip = when he reaches the set hurdle he stumbles in place FLD_FEE.tripT s ('Tripped!' bubble, existing bubbleOn),
then runs at full speed again and the lever cooldown (FLD_FEE.cool) starts. Slots, fouls, the near-arc lane fee: unchanged.
On-track cue while slowed: the existing .fslow class, its ::after badge now reads SLOWED (pure CSS on the sprite, no loop).
Everything rides fldFrame (no new timers / rAF). usage: patch_trip.py <worktree>"""
import sys
from pathlib import Path
WT = Path(sys.argv[1]); p = WT / 'index.html'; src = p.read_text(encoding='utf-8')
def rep(a, b, n=1):
    global src
    if b in src: return
    assert src.count(a) == n, (src.count(a), a[:90]); src = src.replace(a, b)
rep("var FLD_FEE = { near: 100, lap: 0.85, slow: 0.45, slowDur: 3.5, cool: 5 };",
    "var FLD_FEE = { near: 100, lap: 0.85, slow: 0.45, slowDur: 3.5, cool: 5, untilTrip: 1, tripT: 0.7 }; /* bando-run (Erik t1248s6791): untilTrip = the lever's slow holds until a set hurdle trips him (slowDur unused then); tripT = stumble, s */")
rep("function fldSlowOn() { var S = fldS(); return !!(S.e.slowUntil && fldNow() < S.e.slowUntil); }",
    "function fldSlowOn() { var S = fldS(); return !!(S.e.slowTrip || (S.e.slowUntil && fldNow() < S.e.slowUntil)); }")
rep("  if (S.e.slowArm) return 0; if (S.e.slowUntil && fldNow() < S.e.slowUntil) return 0;",
    "  if (S.e.slowArm || S.e.slowTrip) return 0; if (S.e.slowUntil && fldNow() < S.e.slowUntil) return 0;")
rep("S.e.slowArm = 0; S.e.slowUntil = now + FLD_FEE.slowDur * 1000; S.e.leverReady = S.e.slowUntil + FLD_FEE.cool * 1000; save(); ev('world:field:slow:start');",
    "S.e.slowArm = 0; if (FLD_FEE.untilTrip) { S.e.slowTrip = 1; S.e.slowUntil = 0; S.e.leverReady = 0; } else { S.e.slowUntil = now + FLD_FEE.slowDur * 1000; S.e.leverReady = S.e.slowUntil + FLD_FEE.cool * 1000; } save(); ev('world:field:slow:start');")
# the trip: on every correctly set hurdle
rep("  S.sl[slot] = 1; W.carry = null; save(); fldCarryEl(); fldSlotProp(slot); AU.play('place', { gain: 0.7 });",
    "  S.sl[slot] = 1; W.carry = null; save(); fldCarryEl(); fldSlotProp(slot); AU.play('place', { gain: 0.7 }); fldTripArm(slot);")
rep("function fldNow() { return Date.now(); }",
    "function fldNow() { return Date.now(); }\n"
    "/* bando-run (Erik t1248s6791): a set hurdle trips him. The lever's slow ends here, the cooldown starts here; the stumble is counted down in fldFrame. */\n"
    "function fldTrip(slot) { var S = fldS(), lap = W.fldLap, was = !!S.e.slowTrip; if (was) { S.e.slowTrip = 0; S.e.leverReady = fldNow() + FLD_FEE.cool * 1000; save(); }\n"
    "  if (lap && lap.s && !lap.postBond) { lap.trip = FLD_FEE.tripT; if (typeof bubbleOn === 'function') bubbleOn(lap.s, 'Tripped!'); }\n"
    "  AU.play('hit', { gain: 0.5 }); ev('world:field:trip:' + slot + ':' + (was ? 'slow' : 'full')); fldSlowTick(); }\n"
    "/* he trips when he reaches the hurdle (checked in fldFrame); the third hurdle, or no live lap, trips at once (the exit scene takes over) */\n"
    "function fldTripArm(slot) { var lap = W.fldLap; if (!lap || !lap.s || lap.postBond || fldDone() >= 3) { fldTrip(slot); return; } if (lap.tripSlot) fldTrip(lap.tripSlot); lap.tripSlot = slot; ev('world:field:trip:arm:' + slot); }")
rep("lap.t += (dt || 0.016) * FLD_FEE.lap * (slow ? FLD_FEE.slow : 1); var ang = lap.t * Math.PI * 2;",
    "if (lap.trip > 0) lap.trip -= (dt || 0.016); else lap.t += (dt || 0.016) * FLD_FEE.lap * (slow ? FLD_FEE.slow : 1); var ang = lap.t * Math.PI * 2; if (lap.tripSlot && Math.abs(angD(ang, fldSlotAng(lap.tripSlot))) < 0.14) { var tsl = lap.tripSlot; lap.tripSlot = null; fldTrip(tsl); }")
rep("function fldLeave() { if (W.carry && String(W.carry).indexOf('h:') === 0) fldDrop('leave');",
    "function fldLeave() { if (W.fldLap && W.fldLap.tripSlot) { var tsl = W.fldLap.tripSlot; W.fldLap.tripSlot = null; fldTrip(tsl); } if (W.carry && String(W.carry).indexOf('h:') === 0) fldDrop('leave');")
rep('.fslow::after{content:"";position:absolute;left:50%;top:-14px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#fff;border:2px solid #1c1622;box-shadow:inset 0 0 0 3px #6fb6e8}',
    '.fslow::after{content:"SLOWED";position:absolute;left:50%;top:-20px;transform:translateX(-50%);white-space:nowrap;font:900 11px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;background:#2f7fc0;padding:3px 6px 2px;border-radius:8px;border:2px solid #1c1622;box-shadow:0 2px 0 rgba(0,0,0,.35)}')
# lines
rep("lever: [['', '<p class=\"dim\">The lever clunks down. Out on the track, a buzzer. A few seconds. That is all.</p>'], ['aoi', 'Make them count, Kazan.', { mood: 'neutral' }]],",
    "lever: [['', '<p class=\"dim\">The lever clunks down. Out on the track, a buzzer. His stride drags.</p>'], ['aoi', 'He stays slow until a hurdle trips him. Set one, Kazan.', { mood: 'neutral' }]],")
rep("lever2: [['', '<p class=\"dim\">The lever clunks down. A few seconds.</p>']],",
    "lever2: [['', '<p class=\"dim\">The lever clunks down. He slows again.</p>']],")
rep("lever_used: [['ryo', 'It\\u2019s already down. Use the seconds you have.', { mood: 'neutral' }]],",
    "lever_used: [['ryo', 'It\\u2019s already down. He\\u2019s slow until he hits a hurdle.', { mood: 'neutral' }]],")
rep("leap: [['', '<p class=\"dim\">He clears the hurdle without looking. The lane mark shakes.</p>'],",
    "leap: [['', '<p class=\"dim\">His foot catches the hurdle. He stumbles, then finds his stride again.</p>'],")
rep("['', '<p class=\"dim\">Hurdle set. He weaves past. (' + n + '/3)</p>']",
    "['', '<p class=\"dim\">Hurdle set. When he comes round, he clips it, stumbles, and runs on at full speed. (' + n + '/3)</p>']")
p.write_text(src, encoding='utf-8'); print('patched trip')
