#!/usr/bin/env python3
"""v6.5.79 art-door (Erik t1457u): Ceramics west fire door trigger + code-painted exterior west fire door. Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(P, encoding='utf8').read()
TAG = '/* v6.5.79 art-door'
if TAG in s:
    print('already applied'); sys.exit(0)
# 1. trigger rect: Ryo's furthest-left x in Ceramics (95*0.95-5=90) was 4 px outside r (right edge 86.45) so walking into the door never fired
old = "gW: { r: [28, 330, 91, 560], at: [110, 445], west: 1 } }, /* sun3-dread-art: the west fire door (opens from inside) */"
new = "gW: { r: [28, 330, 118, 560], at: [110, 445], west: 1 } }, /* sun3-dread-art: the west fire door (opens from inside) */ /* v6.5.79 art-door (Erik t1457u): the trigger now reaches the painted door (x 76-112 at this scale); it ended at 86, but Ryo stops at x 90, so walking in never fired */"
assert s.count(old) == 1; s = s.replace(old, new)
# 1b. tap goal reachable: the old 'at' (3480) is behind the path grid's edge (~3448)
anchor0 = "var ENTS = (WD.ents || []).map(function (e) { var o = {}; for (var k in e) o[k] = e[k]; o.dir = { S: 0, N: 3, E: 2, W: 1 }[e.side]; o.out = e.out.concat([o.dir]); return o; });"
assert s.count(anchor0) == 1
s = s.replace(anchor0, anchor0 + " ENTS.forEach(function (e) { if (e.id === 'artwing_w') { e.at = [3446, 570]; e.thr = [3440, 500, 3510, 640]; } }); /* v6.5.79 art-door (Erik t1457u): Ryo cannot path past x~3448 (grid), so a tap goal inside the old threshold (x >= 3454) was never reached; the threshold now starts at 3440 and the tap goal is its first free cell */")
# 1c. a tap on the painted fire door walks to the doorway and goes in (act = the entrance), like tapping the main door
a1 = "  var path = findPath(W.ryo.x, W.ryo.y, goal.x, goal.y);"
assert s.count(a1) == 1
s = s.replace(a1, "  if (!W.inside && !(act && act.id === 'ckdoor') && x >= 3440 && x <= 3516 && y >= 474 && y <= 664) { var wde = entOf('artwing_w'); if (wde) { goal.x = wde.at[0]; goal.y = wde.at[1]; act = { ent: wde, id: 'ent:artwing_w' }; } } /* v6.5.79 art-door (Erik t1457u): a tap on the west fire door walks to it and goes in */\n" + a1)
# 2. exterior west door overlay (static canvas painted once; no loop)
anchor = "  if (ip) W.infGlow = mk('wglow inf', ip.x, ip.y - 14, '<i>\u271a</i>');\n"
assert s.count(anchor) == 1, s.count(anchor)
code = r"""  /* v6.5.79 art-door (Erik t1457u): the Art & Music west entrance was a floating cream box with two stubs. Painted over once with a real fire door set flush in the wall (steel leaf, frame, wired window, push bar, EXIT sign, threshold step). Static canvas, no loop. */
  (function () { try { var X0 = 3446, Y0 = 474, CW = 72, CH = 192, c = document.createElement('canvas'); c.width = CW * 2; c.height = CH * 2; c.className = 'wexdoor'; c.style.cssText = 'position:absolute;left:' + X0 + 'px;top:' + Y0 + 'px;width:' + CW + 'px;height:' + CH + 'px;z-index:2;pointer-events:none'; var g = c.getContext('2d'); g.scale(2, 2);
    function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x - X0, y - Y0, w, h); }
    var gr = g.createLinearGradient(0, 497 - Y0, 0, 640 - Y0); gr.addColorStop(0, '#c2b9a7'); gr.addColorStop(0.3, '#c7bca2'); gr.addColorStop(0.6, '#cabda0'); gr.addColorStop(1, '#c4b89d'); g.fillStyle = gr; g.fillRect(3458 - X0, 497 - Y0, 52, 143); for (var fx = 0; fx < 7; fx++) { g.globalAlpha = (fx + 1) / 8; g.fillRect(3451 + fx - X0, 497 - Y0, 1, 143); } g.globalAlpha = 1; R(3477, 480, 33, 19, '#c2b9a7'); /* the old box and its top stub: pavement, feathered into the haze on the left */
    R(3452, 640, 59, 3, '#2d2d2f'); R(3478, 643, 33, 18, '#7d956d'); /* grass edge continues where the bottom stub was */
    R(3452, 499, 58, 1, '#c3bb9f');
    R(3468, 524, 12, 90, '#bfb69c'); R(3468, 524, 12, 1, '#cdc4ac'); R(3468, 613, 12, 1, '#a89f88'); R(3468, 524, 1, 90, '#aea58e'); R(3479, 524, 1, 90, '#aea58e'); /* threshold step */
    R(3479, 506, 31, 2, '#201d26'); R(3477, 508, 3, 124, '#201d26'); /* frame, flush with the wall edge */
    R(3480, 508, 30, 124, '#8f969d'); R(3480, 508, 30, 3, '#b9bfc5'); R(3480, 508, 2, 124, '#b9bfc5'); R(3508, 508, 2, 124, '#6f767d'); R(3480, 630, 30, 2, '#201d26');
    R(3484, 513, 22, 114, '#201d26'); R(3485, 514, 20, 112, '#69737d'); R(3485, 514, 20, 112, '#69737d'); R(3485, 514, 2, 112, '#7f8993'); R(3503, 514, 2, 112, '#555e67'); /* door leaf */
    R(3488, 521, 14, 26, '#201d26'); R(3489, 522, 12, 24, '#9cb6c8'); R(3489, 522, 12, 4, '#c6dbe8'); R(3494, 522, 1, 24, '#6f8798'); R(3489, 533, 12, 1, '#6f8798'); /* wired window */
    R(3486, 560, 18, 7, '#201d26'); R(3487, 561, 16, 4, '#e3e7ea'); R(3487, 565, 16, 1, '#8d949a'); R(3486, 559, 2, 9, '#201d26'); R(3502, 559, 2, 9, '#201d26'); /* push bar */
    R(3485, 612, 20, 14, '#4b535b'); R(3485, 612, 20, 1, '#79828b'); /* kick plate */
    R(3485, 524, 1, 1, '#201d26'); R(3483, 530, 2, 6, '#201d26'); R(3483, 580, 2, 6, '#201d26'); R(3483, 600, 2, 6, '#201d26'); /* hinges */
    R(3482, 488, 26, 12, '#201d26'); R(3483, 489, 24, 10, '#1f8a4c'); R(3483, 489, 24, 2, '#35b36a'); /* EXIT sign */
    [[3485, 'E'], [3490, 'X'], [3495, 'I'], [3499, 'T']].forEach(function (L) { var F = { E: ['111', '100', '110', '100', '111'], X: ['101', '101', '010', '101', '101'], I: ['1', '1', '1', '1', '1'], T: ['111', '010', '010', '010', '010'] }[L[1]]; F.forEach(function (row, j) { for (var i = 0; i < row.length; i++) if (row[i] === '1') R(L[0] + i, 491 + j, 1, 1, '#eafff0'); }); });
    map.appendChild(c); W.exDoor = c; } catch (e) {} })();
"""
s = s.replace(anchor, anchor + code)
open(P, 'w', encoding='utf8').write(s); print('applied')
