#!/usr/bin/env python3
"""gouki-pa (Erik t1302u): Chapter One, Gouki's school PA moments become a short back-and-forth with a loudspeaker
"shout" bubble: jagged burst box, a code-painted wall horn with the bubble's tail coming out of it, crackle/scanline tint,
Gouki's painted bust per line (calm / smirk / angry / glare), Ryo and Aoi answering in normal boxes, a PA click + two-tone
chime (existing 'tick' + 'gong' sfx) when the speaker comes on.
Idempotent: every edit checks its marker first. usage: python3 tools/goukipa/apply.py [index.html]
Also (re)paints portraits/gouki_smirk.webp and gouki_glare.webp from his existing busts (tools/goukipa/paint_faces.py)."""
import sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
IDX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
s = open(IDX, encoding='utf-8').read(); s0 = s
done = []; skip = []
def rep(tag, old, new, marker):
    global s
    if marker in s: skip.append(tag + ' (present)'); return
    n = s.count(old)
    if n != 1: skip.append('%s (anchor x%d)' % (tag, n)); return
    s = s.replace(old, new); done.append(tag)

# ---------------- CSS ----------------
CSS = r'''<style id="gouki-pa-css">/* gouki-pa: Gouki over the school PA (jagged shout bubble + wall horn) */
#wdlg.scene.pa{background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important;padding:20px 22px 16px!important;isolation:isolate}
#wdlg.scene.pa>*{position:relative;z-index:1}
#wdlg.scene.pa>svg.pa-burst{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;z-index:0;pointer-events:none;filter:drop-shadow(0 0 7px rgba(170,95,255,.55)) drop-shadow(0 8px 18px rgba(0,0,0,.65))}
#wdlg.scene.pa>i.pa-horn{position:absolute;right:6px;bottom:calc(100% + 4px);width:78px;height:66px;z-index:2;pointer-events:none;background:no-repeat center/contain;transform-origin:80% 20%}
#wdlg.scene.pa .tw{min-height:4.2em}
#wdlg.scene.pa .tx p.q,#wdlg.scene.pa .tw p.q{font-style:normal!important;font-weight:800!important;color:#f7f0ff!important;letter-spacing:.012em;text-shadow:0 0 9px rgba(176,104,255,.6),0 1px 0 rgba(0,0,0,.9)!important;-webkit-text-stroke:0!important}
#wdlg.scene.pa .snm{color:#f3e9ff!important;letter-spacing:.06em}
#wdlg.scene.pa .snm::after{content:"\00a0\00a0\25C9 SCHOOL PA";font-size:10.5px;font-style:normal;font-weight:800;letter-spacing:.16em;color:#c6a0ff;vertical-align:2px}
#wdlg.scene.pa .sh.pt-hang .pt2{clip-path:polygon(0 3%,9% 0,22% 2.5%,38% 0,55% 2%,72% 0,88% 2.5%,100% 0,98% 18%,100% 36%,97.5% 54%,100% 72%,98% 88%,100% 100%,82% 97.5%,64% 100%,46% 98%,28% 100%,12% 97.5%,0 100%,2.5% 82%,0 64%,2% 46%,0 28%,2.5% 12%);filter:none!important}
#wdlg.scene.pa .sh.pt-hang .pt2::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(10,0,24,.22) 0 1px,transparent 1px 3px),linear-gradient(180deg,rgba(255,255,255,.03),rgba(0,0,0,.24));pointer-events:none}
#wdlg.scene.pa.pa-in>svg.pa-burst,#wdlg.scene.pa.pa-in .sh.pt-hang .pt2{animation:paCrk .46s steps(1,end) 1}
#wdlg.scene.pa.pa-in>i.pa-horn{animation:paHorn .34s ease-out 1}
@keyframes paCrk{0%{opacity:.35}12%{opacity:1}22%{opacity:.55}34%{opacity:1}52%{opacity:.8}64%{opacity:1}}
@keyframes paHorn{0%{transform:rotate(0)}25%{transform:rotate(-5deg) translateY(1px)}50%{transform:rotate(4deg)}75%{transform:rotate(-2deg)}100%{transform:rotate(0)}}
@media (prefers-reduced-motion:reduce){#wdlg.scene.pa.pa-in>svg.pa-burst,#wdlg.scene.pa.pa-in .sh.pt-hang .pt2,#wdlg.scene.pa.pa-in>i.pa-horn{animation:none}}
</style>
'''
rep('css', '</head>', CSS + '</head>', 'id="gouki-pa-css"')

# ---------------- JS: faces ----------------
rep('faces', 'function ptMoodOf(who, opt, txt) {',
    "PT_HAS.gouki_smirk = 1; PT_HAS.gouki_glare = 1; /* gouki-pa: code-painted from gouki_calm / gouki_angry (tools/goukipa/paint_faces.py) */\nfunction ptMoodOf(who, opt, txt) {",
    'PT_HAS.gouki_smirk = 1;')

# ---------------- JS: the PA dressing ----------------
PAJS = r'''/* gouki-pa (Erik t1302u): a scene row ['gouki', text, { pa: 1, mood }] is Gouki over the school PA: the box becomes a jagged shout
 * bubble whose tail runs up into a code-painted wall horn (top right), his bust gets a broadcast crackle, and the mood picks the
 * face (calm / smirk / angry / glare). ['', text, { pa: 'on' }] = the click + two-tone chime as the speaker comes on; { pa: 'off' } =
 * the click off. One SVG per line, redrawn only when the box resizes (ResizeObserver while that line is up). No loops. */
var PA_HORN = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 78 66"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".45" stop-color="#9aa3ad"/><stop offset="1" stop-color="#4b525b"/></linearGradient><radialGradient id="o" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0b0710"/><stop offset=".7" stop-color="#1d1626"/><stop offset="1" stop-color="#3a3346"/></radialGradient></defs>'
  + '<path d="M60 2h14v9H66v8h-6z" fill="#3b4048" stroke="#14161a" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<path d="M58 14l8 6-4 6-9-4z" fill="#59606a" stroke="#14161a" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<path d="M54 20L62 27 30 56 12 38z" fill="url(#m)" stroke="#14161a" stroke-width="2" stroke-linejoin="round"/>'
  + '<path d="M50 23l6 5" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>'
  + '<ellipse cx="20" cy="48" rx="13.5" ry="7.5" transform="rotate(-43 20 48)" fill="url(#o)" stroke="#14161a" stroke-width="2.2"/>'
  + '<ellipse cx="20" cy="48" rx="10" ry="5" transform="rotate(-43 20 48)" fill="none" stroke="#b58cff" stroke-opacity=".7" stroke-width="1.2"/>'
  + '<path d="M3 30l4 2-3 3 5 1" fill="none" stroke="#c9a2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  + '<path d="M8 62l3-4 2 4 3-5" fill="none" stroke="#c9a2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  + '<path d="M1 46l5 0" stroke="#c9a2ff" stroke-width="2" stroke-linecap="round"/></svg>');
function paRnd(k) { var x = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
function paPath(w, h, seed) {
  var m = 2, dIn = 8, st = 17, P = [], k = seed * 31 + 7;
  function edge(x0, y0, x1, y1, nx, ny, skipA, skipB) { /* spikes out along the normal (nx, ny); the body sits dIn inside */
    var L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / st)), j;
    for (j = 0; j < n; j++) {
      var t = j / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, out = (j % 2 === 1);
      if (skipA != null && x > skipA && x < skipB) continue;
      var jit = (paRnd(k++) - 0.5) * 4, dd = out ? 0 : dIn + (paRnd(k++) - 0.5) * 3;
      P.push([x - nx * dd + (ny ? jit : 0), y - ny * dd + (nx ? jit : 0)]);
    }
  }
  /* top edge (left to right) with the tail cut in, then right, bottom, left */
  var tA = w - 142, tB = w - 98;
  edge(m + 10, m, tA, m, 0, -1);
  P.push([tA, m + dIn], [w - 112, -6], [w - 122, -9], [w - 74, -21], [w - 96, -1], [w - 88, -3], [tB, m + dIn]);
  edge(tB, m, w - m - 10, m, 0, -1);
  edge(w - m, m + 6, w - m, h - m - 6, 1, 0);
  edge(w - m - 10, h - m, m + 10, h - m, 0, 1);
  edge(m, h - m - 6, m, m + 6, -1, 0);
  return 'M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z';
}
function paDraw(d, seed) {
  var sv = d.querySelector('svg.pa-burst'); if (!sv) return;
  var w = d.offsetWidth, h = d.offsetHeight; if (!w || !h) return;
  if (sv.dataset.wh === w + 'x' + h) return; sv.dataset.wh = w + 'x' + h;
  sv.setAttribute('viewBox', '0 0 ' + w + ' ' + h); var pth = paPath(w, h, seed);
  sv.innerHTML = '<defs><linearGradient id="paF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1640"/><stop offset=".55" stop-color="#170d26"/><stop offset="1" stop-color="#0d0816"/></linearGradient>'
    + '<pattern id="paS" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="rgba(255,255,255,.045)"/></pattern></defs>'
    + '<path d="' + pth + '" fill="url(#paF)"/><path d="' + pth + '" fill="url(#paS)"/>'
    + '<path d="' + pth + '" fill="none" stroke="#9b6cff" stroke-width="6" stroke-linejoin="miter" stroke-opacity=".45"/>'
    + '<path d="' + pth + '" fill="none" stroke="#f4ecff" stroke-width="2.4" stroke-linejoin="miter"/>';
}
function paDress(d, ln, paL, id, i) {
  var o = (ln && ln[2]) || {};
  if (root.__paRO) { try { root.__paRO.disconnect(); } catch (e0) {} }
  if (o.pa === 'on') { try { AU.play('tick', { gain: 0.55, rate: 0.62 }); setTimeout(function () { AU.play('gong', { gain: 0.2, rate: 2.05 }); }, 140); setTimeout(function () { AU.play('gong', { gain: 0.18, rate: 1.62 }); }, 470); } catch (eA) {} ev('world:pa:on:' + (id || 'talk')); return; }
  if (o.pa === 'off') { try { AU.play('tick', { gain: 0.45, rate: 0.5 }); } catch (eB) {} ev('world:pa:off:' + (id || 'talk')); return; }
  if (!paL || !d) return;
  var prevPa = !!root.__paLast && root.__paLast === (id || 'talk') + ':' + (i - 1) || false;
  d.classList.add('pa'); if (!prevPa) d.classList.add('pa-in');
  var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'pa-burst'); sv.setAttribute('aria-hidden', 'true'); d.insertBefore(sv, d.firstChild);
  var hn = document.createElement('i'); hn.className = 'pa-horn'; hn.style.backgroundImage = 'url("' + PA_HORN + '")'; d.appendChild(hn);
  var seed = (i | 0) + 3; paDraw(d, seed);
  if (root.ResizeObserver) { root.__paRO = root.__paRO || new ResizeObserver(function () { var dd = document.getElementById('wdlg'); if (!dd || !dd.classList.contains('pa')) { try { root.__paRO.disconnect(); } catch (e1) {} return; } paDraw(dd, dd.__paSeed | 0); }); d.__paSeed = seed; try { root.__paRO.observe(d); } catch (e2) {} }
  try { AU.play('tick', { gain: 0.32, rate: 0.8 }); } catch (eC) {}
  root.__paLast = (id || 'talk') + ':' + i;
  ev('world:pa:line:' + (id || 'talk') + ':' + (i + 1) + ':' + (o.mood || ''));
}
function scene(id, pre, done, i) {'''
rep('pajs', 'function scene(id, pre, done, i) {', PAJS, 'function paDress(d, ln, paL, id, i)')

rep('paL', 'var ln = L[i], who = ln[0], last = i >= L.length - 1, txt = ln[1];',
    'var ln = L[i], who = ln[0], last = i >= L.length - 1, txt = ln[1]; var paL = !!(ln[2] && ln[2].pa === 1 && who); /* gouki-pa */', 'var paL = !!(ln[2] && ln[2].pa === 1 && who);')
rep('scam', 'if (root.FFF_SCAM) { try { FFF_SCAM.line(id, ln, i, L);',
    'if (root.FFF_SCAM) { try { FFF_SCAM.line(id, paL ? [\'\', ln[1], ln[2]] : ln, i, L);', "FFF_SCAM.line(id, paL ? ['', ln[1], ln[2]] : ln, i, L);")
rep('mood', 'var mood = ptMoodOf(who, ln[2], ln[1], id), paint',
    'var mood = paL && ln[2].mood ? ln[2].mood : ptMoodOf(who, ln[2], ln[1], id), paint', 'var mood = paL && ln[2].mood ? ln[2].mood')
rep('slam', "var slam = (mood === 'angry' || mood === 'rage') &&",
    "var slam = (mood === 'angry' || mood === 'rage' || (paL && mood === 'glare')) &&", "(paL && mood === 'glare')")
rep('place', 'dlgPlace(d, true, who); /* v6.5.63: dock to the current speaker; slide if the side changes */',
    "if (typeof paDress === 'function') { try { paDress(d, ln, paL, id, i); } catch (ePa) { ev('world:pa:err:' + (ePa && ePa.message)); } } dlgPlace(d, true, paL ? '' : who); /* v6.5.63: dock to the current speaker; slide if the side changes (gouki-pa: the PA has no sprite) */",
    'paDress(d, ln, paL, id, i); } catch (ePa)')

# ---------------- the four PA moments ----------------
def G(t, mood): return "['gouki', '" + t + "', { pa: 1, mood: '" + mood + "' }]"
OLD_LIB = "    ['', '<p class=\"dim\">The PA clicks. Breathing.</p><p><b>\\u201c{slow}One shelf down.{/slow} Nine in my bleachers.\\u201d</b></p>']], /* ch1-script I-2/I-5 */"
NEW_LIB = ("    ['', '<p class=\"dim\">The ceiling speaker clicks on. Breathing, close to the mic.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2/I-5 line kept verbatim */\n"
  "    " + G("{slow}One shelf down.{/slow} Nine in my bleachers.", 'calm') + ",\n"
  "    ['ryo', 'Gouki. Come down here and say that.', { mood: 'angry' }],\n"
  "    " + G("And miss the view? {slow}They sit so still for me, Kazan.{/slow}", 'smirk') + ",\n"
  "    ['aoi', 'They\\u2019re not yours. We\\u2019re taking every one of them back.', { mood: 'angry' }],\n"
  "    " + G("{shout}Then hurry.{/shout} {slow}I get hungry when I wait.{/slow}", 'glare') + ",\n"
  "    ['', '<p class=\"dim\">The speaker clicks off. The stacks go quiet.</p>', { pa: 'off' }]],")
rep('lib', OLD_LIB, NEW_LIB, 'And miss the view?')
OLD_ART = "    ['', '<p class=\"dim\">The PA clicks. Breathing.</p><p><b>\\u201c{slow}Mai always did lose the beat.{/slow} Eleven.\\u201d</b></p>'], /* ch1-script I-2/I-5 */"
NEW_ART = ("    ['', '<p class=\"dim\">The hall speakers crackle on. Breathing, close to the mic.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2/I-5 line kept verbatim */\n"
  "    " + G("{slow}Mai always did lose the beat.{/slow} Eleven.", 'smirk') + ",\n"
  "    ['ryo', 'She kept time for you. That\\u2019s all you\\u2019ve got for her?', { mood: 'angry' }],\n"
  "    " + G("She kept time. {slow}Now she\\u2019s out of it.{/slow}", 'calm') + ",\n"
  "    ['aoi', '{quiet}He\\u2019s counting them like points.{/quiet}', { mood: 'neutral' }],\n"
  "    " + G("{slow}Points win games, Hayase.{/slow} {shout}And I don\\u2019t lose.{/shout}", 'glare') + ",\n"
  "    ['', '<p class=\"dim\">The speakers cut out mid-hiss.</p>', { pa: 'off' }],")
rep('art', OLD_ART, NEW_ART, 'Points win games, Hayase.')
OLD_CAF = "    ['', '<p class=\"dim\">The PA clicks. Breathing.</p><p><b>\\u201c{slow}Kurata. I\\u2019ll eat without you.{/slow} Thirteen.\\u201d</b></p>']], /* ch1-script I-2/I-5 */"
NEW_CAF = ("    ['', '<p class=\"dim\">The kitchen tannoy clicks on. Breathing, close to the mic.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2/I-5 line kept verbatim */\n"
  "    " + G("{slow}Kurata. I\\u2019ll eat without you.{/slow} Thirteen.", 'calm') + ",\n"
  "    ['aoi', 'He was your friend. He fed this whole school for you.', { mood: 'angry' }],\n"
  "    " + G("{slow}And now he\\u2019s empty.{/slow} Empty things get thrown out.", 'angry') + ",\n"
  "    ['ryo', 'Save your breath, Gouki. You\\u2019ll want it when I get there.', { mood: 'angry' }],\n"
  "    " + G("{slow}Come hungry, Kazan.{/slow} {shout}I always am.{/shout}", 'glare') + ",\n"
  "    ['', '<p class=\"dim\">The tannoy clicks off. Down the long tables, nobody moves.</p>', { pa: 'off' }]],")
rep('caf', OLD_CAF, NEW_CAF, 'Come hungry, Kazan.')
OLD_FLD = "    ['', '<p class=\"dim\">The PA clicks. Breathing.</p><p><b>\\u201c{slow}Come on, then.{/slow} I saved you seats.\\u201d</b></p>'], /* ch1-script I-2 */"
NEW_FLD = ("    ['', '<p class=\"dim\">Every PA horn on the grounds squeals at once. Then breathing.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2 line kept verbatim */\n"
  "    " + G("{slow}Come on, then.{/slow} I saved you seats.", 'smirk') + ",\n"
  "    ['ryo', 'All four of your corners are down, Gouki.', { mood: 'angry' }],\n"
  "    " + G("Corners were for counting. {slow}Every seat\\u2019s full now, except two.{/slow}", 'calm') + ",\n"
  "    ['aoi', '{quiet}He means us.{/quiet}', { mood: 'neutral' }],\n"
  "    " + G("{shout}Front row.{/shout} {slow}Don\\u2019t keep me waiting.{/slow}", 'glare') + ",\n"
  "    ['', '<p class=\"dim\">The horns cut out together. Up the hill, the gym stays lit.</p>', { pa: 'off' }],")
rep('fld', OLD_FLD, NEW_FLD, 'Every seat\\u2019s full now, except two.')

OLD_TINT = 'linear-gradient(180deg,rgba(150,80,255,.06),rgba(120,50,230,.28))'
if OLD_TINT in s: s = s.replace(OLD_TINT, 'linear-gradient(180deg,rgba(255,255,255,.03),rgba(0,0,0,.24))'); done.append('tint (no purple on his face, Erik t1318u)')
if s != s0: open(IDX, 'w', encoding='utf-8').write(s)
# faces (same face, code-painted); only when missing so a re-apply is byte-stable
for nm in ('smirk', 'glare'):
    if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(IDX)), 'portraits', 'gouki_%s.webp' % nm)):
        subprocess.check_call([sys.executable, os.path.join(HERE, 'paint_faces.py'), os.path.dirname(os.path.abspath(IDX))]); break
print('gouki-pa applied:', done or 'nothing new'); print('skipped:', skip or 'none')
