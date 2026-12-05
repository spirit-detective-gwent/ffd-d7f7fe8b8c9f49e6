#!/usr/bin/env python3
"""gouki-ending (Erik t1321u / t1323u / t1327u): Chapter One, Gouki's post-defeat ending rewritten (script /workspace/story-arc/gouki_ending_v2.md).
- SCENES.gouki: new shared confession + three per-path reactions (flag = bondPathKey(): fierce | balanced | strategic)
- the medallion reveal: a centred code-painted close-up card (world/gouki_medal.webp) + Gouki kneeling with his palm open
  (world/gouki_kn_palm.webp, brown eyes); scene rows may carry {palm:1} to keep that pose through his kneel reset
- after the flame punch Aoi says, quietly, "That one was for them."
- shrine scene: Aoi looks back toward the gym: "The ones up there... we couldn't save them." / Ryo: "We were too slow for them."
  (accepts the original line, the gouki-r2show state, or this patch's own state)
Idempotent and marker-bounded: blocks /*GKEND_..._BEGIN*/ .. /*GKEND_..._END*/ are rewritten in place; text edits check their marker.
usage: python3 tools/goukiending/apply.py [index.html]   (paints the two world/*.webp if missing; --repaint forces)"""
import sys, os, re, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
IDX = args[0] if args else os.path.join(ROOT, 'index.html')
WORLD = os.path.join(os.path.dirname(os.path.abspath(IDX)), 'world')
s = open(IDX, encoding='utf-8').read()
done, skip = [], []

def rep(tag, olds, new, marker):
    """replace the first of `olds` that matches exactly once; skip when `marker` is already in the file"""
    global s
    if marker in s: skip.append(tag + ' (present)'); return
    for old in (olds if isinstance(olds, list) else [olds]):
        if s.count(old) == 1: s = s.replace(old, new); done.append(tag); return
    skip.append('%s (anchor x%s)' % (tag, [s.count(o) for o in (olds if isinstance(olds, list) else [olds])]))

def block(tag, begin, end, body, anchor, before=True):
    """marker-bounded block: rewrite in place if present, else insert at `anchor` (must be unique)"""
    global s
    text = begin + '\n' + body + '\n' + end
    i = s.find(begin)
    if i >= 0:
        j = s.index(end, i) + len(end)
        if s[i:j] == text: skip.append(tag + ' (unchanged)'); return
        s = s[:i] + text + s[j:]; done.append(tag + ' (updated)'); return
    if s.count(anchor) != 1: skip.append('%s (anchor x%d)' % (tag, s.count(anchor))); return
    s = s.replace(anchor, text + '\n' + anchor if before else anchor + '\n' + text); done.append(tag)

# ------------------------------------------------------------------ CSS
CSS = r'''#gkMedal{position:absolute;left:50%;top:10.2%;box-sizing:border-box;width:min(42vw,164px);padding:10px 10px 7px;z-index:38;pointer-events:none;opacity:0;transform:translateX(-50%) scale(.86);transition:opacity .45s ease,transform .45s cubic-bezier(.2,.8,.3,1);text-align:center;border-radius:18px;background:radial-gradient(ellipse at 50% 38%,rgba(52,30,34,.92),rgba(12,9,20,.94) 78%);box-shadow:0 0 0 2px rgba(255,170,90,.65),0 0 26px rgba(255,120,40,.35),0 14px 34px rgba(0,0,0,.75)}
#gkMedal.on{opacity:1;transform:translateX(-50%) scale(1)}
#gkMedal i{display:block;width:100%;aspect-ratio:1;background:center/contain no-repeat;filter:drop-shadow(0 0 10px rgba(255,130,50,.4))}
#gkMedal b{display:inline-block;margin-top:6px;font:800 10px/1.2 system-ui,sans-serif;letter-spacing:.14em;color:#ffe9cf;text-transform:uppercase}
@media (prefers-reduced-motion:reduce){#gkMedal,#gkMedal.on{transition:none}}'''
CSS_OPEN = '<style id="gouki-ending-css">'
i0 = s.find('/*GKEND_CSS_BEGIN*/')
if i0 >= 0 and s[max(0, i0 - len(CSS_OPEN) - 1):i0].strip() != CSS_OPEN:  # migrate an earlier un-wrapped insert (CSS text outside a <style> tag)
    j0 = s.index('/*GKEND_CSS_END*/', i0) + len('/*GKEND_CSS_END*/'); s = s[:i0] + s[j0:].lstrip('\n'); done.append('css (migrated: removed raw block)')
if '/*GKEND_CSS_BEGIN*/' in s:
    block('css', '/*GKEND_CSS_BEGIN*/', '/*GKEND_CSS_END*/', CSS, '</head>')
else:
    block('css', CSS_OPEN + '/*GKEND_CSS_BEGIN*/', '/*GKEND_CSS_END*/</style>', CSS, '</head>')

# ------------------------------------------------------------------ JS block (before gkFinPunch)
JS = r'''/* gouki-ending (Erik t1321u/t1323u/t1327u): the post-defeat confession. Script: /workspace/story-arc/gouki_ending_v2.md. No loops, no timers beyond the card fade. */
var GKEND_ART = 0;
function gkEndArt() { if (GKEND_ART) return; GKEND_ART = 1; IMG.gouki_kn_palm = wUrl('gouki_kn_palm'); IMG.gouki_medal = wUrl('gouki_medal'); SHC.gouki_kn_palm = 4; try { (new Image()).src = IMG.gouki_kn_palm; (new Image()).src = IMG.gouki_medal; } catch (e) {} }
/* Gouki kneeling with his palm open (code-painted sheet, same cel grid as gouki_kn; the breathing loop in gkStage keeps animating via s.knS) */
function gkPalm(on) { var s = gkSpr(); if (!s || !s.el || s.gkPose !== 1) return; var inn = s !== W.gouki, w = inn ? (s.gW || SPW) : SPW, h = inn ? (s.gH || SPH) : SPH;
  if (on) { gkEndArt(); s.palm = 1; s.knS = 'gouki_kn_palm'; s.el.style.backgroundImage = 'url(' + IMG.gouki_kn_palm + ')'; frameBg(s.el, 'gouki_kn_palm', s.el.dataset.knf | 0, 0, w, h); ev('world:gkend:palm:1'); }
  else if (s.palm) { s.palm = 0; s.knS = 'gouki_kn'; s.el.style.backgroundImage = 'url(' + IMG.gouki_kn + ')'; frameBg(s.el, 'gouki_kn', s.el.dataset.knf | 0, 0, w, h); ev('world:gkend:palm:0'); } }
/* the medallion close-up: a centred card above the dialogue box while it is revealed */
function gkMedal(on, nx) { var old = document.getElementById('gkMedal');
  if (!on) { if (old) { old.classList.remove('on'); setTimeout(function () { if (old.parentNode) old.remove(); }, 480); ev('world:gkend:medal:0'); } if (nx) nx(); return; }
  gkEndArt(); if (old) old.remove();
  var host = ($('#wdlg') && $('#wdlg').parentNode) || document.body, c = document.createElement('div'); c.id = 'gkMedal'; c.innerHTML = '<i style="background-image:url(' + IMG.gouki_medal + ')"></i><b>Gouki\u2019s Medallion</b>';
  host.appendChild(c); gkMedalFit(c, host); requestAnimationFrame(function () { c.classList.add('on'); }); try { AU.play('gong', { gain: 0.45 }); } catch (e) {} ev('world:gkend:medal:1');
  if (nx) setTimeout(nx, Math.round(520 * cinK())); }
/* fit the card under the top HUD (top bar, badge, pills, STRIKES box) with 12px clear, and clear of Gouki's head with 12px:
   centred when it fits above his head, otherwise slid sideways to the roomier side of his head, shrinking a little only if neither fits */
function gkMedalFit(c, host) { try { var hr = host.getBoundingClientRect(), hud = 64, g = gkSpr(), r, W0 = 156, M = 12, w = W0, cx = hr.width / 2, top, H, hd = null;
  ['uiRow', 'uiBadge', 'whud', 'wstat', 'witems', 'wloc', 'gkhush'].forEach(function (id) { var e = document.getElementById(id); if (!e) return; var q = e.getBoundingClientRect(); if (q.height && q.height < 220 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden') hud = Math.max(hud, q.bottom - hr.top); });
  top = Math.round(hud + M); c.style.top = top + 'px'; c.style.width = w + 'px'; H = c.offsetHeight || (w + 30);
  if (g && g.el) { r = g.el.getBoundingClientRect(); if (r.height) hd = { t: r.top - hr.top + r.height * 0.25, l: r.left - hr.left + r.width * 0.3, r: r.left - hr.left + r.width * 0.7 }; }
  if (hd && top + H + M > hd.t && cx + w / 2 + M > hd.l && cx - w / 2 - M < hd.r) {
    var roomL = hd.l - M - M, roomR = hr.width - M - (hd.r + M);
    if (Math.max(roomL, roomR) >= 128) { w = Math.min(W0, Math.max(roomL, roomR)); cx = roomL >= roomR ? Math.max(M + w / 2, Math.min(hd.l - M - w / 2, hr.width / 2)) : Math.min(hr.width - M - w / 2, Math.max(hd.r + M + w / 2, hr.width / 2)); }
    else { w = Math.max(120, Math.min(W0, hd.t - M - top - (H - w))); } }
  c.style.width = Math.round(w) + 'px'; c.style.left = Math.round(cx) + 'px'; c.dataset.fit = [top, hd ? Math.round(hd.t) : -1, Math.round(w), Math.round(cx)].join(','); } catch (er) {} }
/* the shrine beat: Aoi turns to face the gym while she says it, then back to the group (her own walk-sheet facing; no new art).
   GGD-236 hook: the bleachers rows live only here, so a bond-choice branch can swap them by saved kids without touching sotaShrineLines(). */
function gkEndLook(on) { var a = W.aoi; if (!a || !a.el) return;
  if (on) { if (a.gkLook0 == null) a.gkLook0 = a.dir; a.dir = dirTo(a, GYM.x, GYM.y); }
  else { if (a.gkLook0 == null) return; a.dir = a.gkLook0; a.gkLook0 = null; }
  animWalk(a, 0); place(a, 0); ev('world:gkend:look:' + (on ? a.dir : 'back')); }
function gkEndShrineRows() { return [
  ['@fn', function (nx) { gkEndLook(1); nx(); }],
  ['', '<p class="dim">Aoi looks back toward the gym, toward the bleachers.</p>'],
  ['aoi', 'The ones up there\u2026 we couldn\u2019t save them.'],
  ['@fn', function (nx) { gkEndLook(0); nx(); }],
  ['ryo', 'We were too slow for them.']]; }
function gkEndScene() {
  var core = [
    ['', '<p class="dim">Gouki stays on his knees. Clear eyes. Breathing. Unrepentant.</p>', { kneel: 1 }],
    ['', '<p class="dim">By the court wall, two of his enforcers blink and stare at their own hands. Up in the bleachers, nobody moves.</p>', { kneel: 1, cam: 'bars+push', z: 1.6, ms: 2400 }],
    ['ryo', 'You said get through you.{p} We did.{p} How\u2019d you break the stone?', { mood: 'neutral' }],
    ['gouki', '{slow}With this.{/slow}', { kneel: 1, mood: 'beaten' }],
    ['@fn', function (nx) { gkPalm(1); gkMedal(1, nx); }],
    ['', '<p class="dim">He opens his fist. A black medallion, warm as a coal. A ring of marks around the edge, and one of them cut the wrong way.</p>', { kneel: 1, palm: 1 }],
    ['aoi', '{slow}That mark\u2026{/slow}{p} That\u2019s a Warden ward.{p} {slow}Cut backwards.{/slow}', { mood: 'neutral' }],
    ['aoi', 'Where did you get that?', { mood: 'neutral' }],
    ['gouki', 'A man in a gray coat.', { kneel: 1, palm: 1, mood: 'calm' }],
    ['gouki', 'He put it in my hand and told me where your stone was. {slow}Where it would crack.{/slow}', { kneel: 1, palm: 1, mood: 'calm' }],
    ['aoi', '{quiet}He knew our stone.{/quiet}', { mood: 'neutral' }],
    ['@fn', function (nx) { gkMedal(0); gkPalm(0); nx(); }],
    ['gouki', 'He said I\u2019d never run dry. Never go down again.{p} It just had to come from somewhere.', { kneel: 1, mood: 'calm' }],
    ['gouki', 'All I had to do was take their lives.{p=600} The bleachers. Tanaka. Mori. Kimura.', { kneel: 1, mood: 'calm' }],
    ['gouki', 'He asked if I could live with that.{p=600} {slow}I said yes before he finished asking.{/slow}', { kneel: 1, mood: 'calm' }],
    ['gouki', '{slow}I\u2019d say it again.{/slow}', { kneel: 1, cam: 'bars+push', z: 1.6, ms: 2400, mood: 'calm' }]];
  var P = {
    fierce: [
      ['ryo', '{slow}You\u2019d say it again.{/slow}{p} {shout}They had names!{/shout}', { hype: 1, cam: 'shake', onShout: 1, mood: 'rage' }],
      ['gouki', 'I said them. {slow}That\u2019s all they were for.{/slow}', { kneel: 1, mood: 'calm' }],
      ['aoi', '{quiet}Under my family\u2019s stone. On my watch.{/quiet}', { mood: 'sad' }],
      ['aoi', 'He stays breathing. He answers to the Wardens. Fight me on that and we have another problem.', { mood: 'neutral' }],
      ['gouki', 'Do it. I\u2019m not running.', { kneel: 1, mood: 'beaten' }],
      ['ryo', 'Don\u2019t mistake me walking away for forgiving him.', { hype: 1, mood: 'neutral' }]],
    balanced: [
      ['ryo', 'You sat in class with them. Ate lunch next to them.', { mood: 'neutral' }],
      ['gouki', 'That\u2019s what made it easy.', { kneel: 1, mood: 'calm' }],
      ['aoi', 'The Wardens should have felt the crack from the shrine. This is on us.', { mood: 'sad' }],
      ['aoi', 'Wardens take him. {slow}You don\u2019t have to carry this with your own hands.{/slow}', { mood: 'neutral' }],
      ['gouki', 'Do it. I\u2019m not running.', { kneel: 1, mood: 'beaten' }],
      ['ryo', 'I\u2019m still watching what he does before we go.', { mood: 'neutral' }]],
    strategic: [
      ['ryo', '{brisk}Tanaka, Mori, Kimura. You picked the ones nobody would come looking for.{/brisk}', { mood: 'neutral' }],
      ['gouki', 'Nobody did.', { kneel: 1, mood: 'calm' }],
      ['aoi', 'Someone handed a student the key to a Warden seal. This isn\u2019t a school fight anymore. We find the man in the gray coat.', { mood: 'neutral' }],
      ['aoi', '{brisk}The Wardens will hold him.{/brisk}', { mood: 'neutral' }],
      ['gouki', 'Do it. I\u2019m not running.', { kneel: 1, mood: 'beaten' }],
      ['ryo', '{quiet}Tanaka. Mori. Kimura.{/quiet} You say their names every day you\u2019re in there.', { mood: 'neutral' }]] };
  return { fierce: core.concat(P.fierce), balanced: core.concat(P.balanced), strategic: core.concat(P.strategic) }; }'''
block('js', '/*GKEND_BEGIN*/', '/*GKEND_END*/', JS, 'function gkFinPunch(done) {')

# ------------------------------------------------------------------ SCENES.gouki -> built by gkEndScene()
SC_BEGIN = '/*GKEND_SC_BEGIN*/'; SC_END = '/*GKEND_SC_END*/'
if SC_BEGIN in s: skip.append('scene (present)')
else:
    a = s.find("  gouki: {\n    fierce: [\n      ['', '<p class=\"dim\">Gouki stays on his knees.")
    b = s.find("  ending: [\n    ['', '<strong>The Broken Shrine, that night</strong>")
    if a < 0 or b < 0 or b < a or s.count("  ending: [\n    ['', '<strong>The Broken Shrine, that night</strong>") != 1: skip.append('scene (anchors %d %d)' % (a, b))
    else:
        s = s[:a] + '  ' + SC_BEGIN + ' gouki: gkEndScene(), ' + SC_END + '\n' + s[b:]; done.append('scene')

# ------------------------------------------------------------------ scene(): rows with {palm:1} keep the open palm after the kneel reset
rep('palm-hook', "if (ln[2] && ln[2].kneel != null && !W.gkFloor) gkStage(kn);",
    "if (ln[2] && ln[2].kneel != null && !W.gkFloor) gkStage(kn); if (ln[2] && ln[2].palm && kn && !W.gkFloor && typeof gkPalm === 'function') gkPalm(1); /* GKEND palm */",
    '/* GKEND palm */')

# ------------------------------------------------------------------ after the flame punch
rep('after-punch', "scene(null, [['aoi', 'Clean hit. He\\u2019ll feel that in the morning.']], function () {",
    "scene(null, [['aoi', '{quiet}That one was for them.{/quiet}', { mood: 'sad' }]], function () { /* GKEND (Erik t1327u) */",
    '/* GKEND (Erik t1327u) */')

# ------------------------------------------------------------------ shrine line (original, gouki-r2show state, or ours)
V1_SHRINE = ("L.push(['', '<p class=\"dim\">Aoi looks back toward the gym, toward the bleachers.</p>'], ['aoi', 'The ones up there\\u2026 we couldn\\u2019t save them.'], ['ryo', 'We were too slow for them.']); "
             "/* GKEND (Erik t1323u): the drained bleachers never wake; GKR2SHOW (Erik t1323u) */")
NEW_SHRINE = ("L.push.apply(L, gkEndShrineRows()); "
              "/* GKEND shrine hook (Erik t1323u): rows + Aoi's look-back live in gkEndShrineRows(); the drained bleachers never wake; GKR2SHOW (Erik t1323u) */")
rep('shrine-line', [
    "L.push(['aoi', 'The bleachers, too. Some of them still haven\\u2019t opened their eyes.'], ['ryo', 'We were too slow for them.']);",
    "L.push(['aoi', 'The ones up there\\u2026 we couldn\\u2019t save them.'], ['ryo', 'We were too slow for them.']); /* GKR2SHOW (Erik t1323u): the drained bleachers never wake */",
    V1_SHRINE],
    NEW_SHRINE, '/* GKEND shrine hook')

open(IDX, 'w', encoding='utf-8').write(s)

# ------------------------------------------------------------------ art
def art():
    force = '--repaint' in sys.argv
    pal, med = os.path.join(WORLD, 'gouki_kn_palm.webp'), os.path.join(WORLD, 'gouki_medal.webp')
    if force or not os.path.exists(med):
        subprocess.check_call([sys.executable, os.path.join(HERE, 'paint_medal.py'), med]); done.append('art medal')
    if force or not os.path.exists(pal):
        m = re.search(r'"gouki_kn":"data:image/webp;base64,([^"]+)"', s)
        if not m: skip.append('art palm (no gouki_kn source)'); return
        src = '/tmp/gkend_gouki_kn_%d.webp' % os.getpid(); open(src, 'wb').write(base64.b64decode(m.group(1)))
        try: subprocess.check_call([sys.executable, os.path.join(HERE, 'paint_palm.py'), src, pal])
        finally: os.remove(src)
        done.append('art palm')
art()
print('gouki-ending apply: done=%s skipped=%s' % (done, skip))
