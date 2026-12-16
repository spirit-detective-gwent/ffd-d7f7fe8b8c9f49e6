#!/usr/bin/env python3
"""patch_fix1.py [index.html]: sprite_check pass on the puppeted enemy frames (after patch_infra.py + patch_moves.py). Idempotent.
- His hurt frame 1 has the fist at the neck line, so the neck cut sliced the fist and a piece flew off with the head (C11 specks): frames 0 / 2 only (hands between the cuts).
- Less extra neck give (0.42 -> 0.25 of flex): a deep head bend opened a skin wedge at the collar and carried a piece of his earphone cord away from him (C11 halo).
- Less extra hip give (0.85 -> 0.6 of flex; Aoi front's lead-in 0.55 -> 0.4): his long coat hem is cut into the thigh band, and a deep hip bend fanned it out
  in uninked strips (C10 thin outline); in Ryo's front CQC the stagger and fall after the last blow keep 0.45 of it."""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'; s = open(p).read(); n0 = s
R = [("[f < 16.6 ? 1 : 2, rmp(f, 13.2, 14)]", "[f < 16.6 ? 0 : 2, rmp(f, 13.2, 14)]"),
     ("[f < 19 ? 2 : 1, rmp(f, 9, 9.8)]", "[f < 19 ? 2 : 0, rmp(f, 9, 9.8)]"),
     ("[f < 26 ? 2 : 1, f < 21 ?", "[f < 26 ? 2 : 0, f < 21 ?"),
     ("[f < 25.9 ? 1 : f < 33 ? 2 : 1, rmp(f, 16.5, 17.5)]", "[f < 25.9 ? 0 : f < 33 ? 2 : 0, rmp(f, 16.5, 17.5) * (f < 36 ? 1 : 0.45)]"),
     ("vP.pupF = f < 38.5 ? 2 : 1;", "vP.pupF = f < 38.5 ? 2 : 0;"),
     ("mN = 0.18 + 0.42 * fx", "mN = 0.18 + 0.25 * fx"),
     ("mH = 0.2 + 0.85 * fx", "mH = 0.2 + 0.6 * fx"),
     ("f < 21 ? 0.55 * rmp(f, 3, 6) : 0.55 + 0.45 * rmp(f, 21, 21.8)]", "f < 21 ? 0.4 * rmp(f, 3, 6) : 0.4 + 0.6 * rmp(f, 21, 21.8)]"),
     # hero: Ryo back's raised hands for the chop, elbows bent (straight-up arms measured as a stretched figure, C7)
     ("arm: { L: { a: 3.0, b: 0.12, s: -0.47, sy: 14 }, R: { a: 3.0, b: 0.12, s: -0.47, sy: 14 } }, lean: -0.1, nodN: 0.1, mouth: 'grit' })],",
      "arm: { L: { a: 2.2, b: 0.5, s: -0.47, sy: 8 }, R: { a: 2.2, b: 0.5, s: -0.47, sy: 8 } }, lean: -0.1, nodN: 0.1, mouth: 'grit' })], /* @@AMBREDO: hands up for the chop, elbows bent (the straight-up arms read as a stretched figure, sprite_check C7) */"),
     ("arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.17, nodN: 0.1, mouth: 'grit' })],",
      "arm: { L: { a: 2.25, b: 0.45, s: -0.47, sy: 10 }, R: { a: 2.25, b: 0.45, s: -0.47, sy: 10 } }, lean: -0.17, nodN: 0.1, mouth: 'grit' })],"),
     ("arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.22, nodN: 0.12, mouth: 'shout' })],",
      "arm: { L: { a: 2.25, b: 0.45, s: -0.47, sy: 10 }, R: { a: 2.25, b: 0.45, s: -0.47, sy: 10 } }, lean: -0.22, nodN: 0.12, mouth: 'shout' })],"),
     # hero: Ryo front CQC's two-palm shove lands with the elbows just soft (dead-straight arms as he is pushed off, C7)
     ("ds = Ts[1] - Ss[1], cS = Ss[0] + Math.sqrt(Math.max(0, Lr * Lr - ds * ds)) - Ts[0];",
      "ds = Ts[1] - Ss[1], cS = Ss[0] + Math.sqrt(Math.max(0, 0.9 * Lr * Lr - ds * ds)) - Ts[0]; /* @@AMBREDO: palms land with the elbows just soft (a dead-straight pair read as stretched arms as he is pushed off, sprite_check C7) */")]
for a, b in R:
    if b in s: continue
    assert s.count(a) == 1, a
    s = s.replace(a, b)
if s != n0: open(p, 'w').write(s)
print('ok', 'changed' if s != n0 else 'already applied')
