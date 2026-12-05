"""gouki-r2show (Erik t1319u / t1320u / t1323u): Ch1 Gouki fight, Gym Main Court.
 1. Gouki's line "Nobody put this in me. I picked every one of them." is gone (gkMotive goes straight to Ryo's next line; nothing refers back to it).
 2. Round two opens with the drain cutscene (tools/gouki-r2show/gkr2show.js: pan over both stands, spirits leave the spectators, the spectators
    DIE (painted drop sheets, no gore), spirits pour into Gouki, light show, ~8 s, tap to skip). The bodies stay for the rest of the fight (SAVE.gkR2).
 3. Spectators never wake: Aoi's shrine line is now "The ones up there... we couldn't save them." (Ryo's next line unchanged); Gouki's post-fight talk no
    longer says "your three" wake; revive text no longer has Kimura's head drop (he is already down).
Assets: world/cafe_stu_fall.webp (same bytes as gouki-collapse), world/stu_{tanaka,mori,kimura}_drop.webp (tools/gouki-r2show/paint_drop.py).
Idempotent: the JS/CSS blocks are marker-bounded (/*GKR2SHOW_BEGIN*/../*GKR2SHOW_END*/) and re-written in place; the small hand edits carry a GKR2SHOW tag and are skipped when present.
usage: python3 apply.py [index.html]   (run after rebuild_ch1int.sh; order-independent vs gouki-collapse / r2-redraw / strike-rules / gouki-pa; run no-foxfire last)"""
import sys, os, re, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
def rep(old, new, tag):
    global t
    if tag in t and old not in t: return
    n = t.count(old); assert n == 1, (tag, n, old[:90]); t = t.replace(old, new, 1)
def rep_all(old, new, cnt, tag):
    global t
    n = t.count(old)
    if n == 0 and new in t: return
    assert n == cnt, (tag, n, old[:90]); t = t.replace(old, new)
def block(begin, end, body):
    global t
    i = t.find(begin)
    if i >= 0:
        j = t.index(end, i) + len(end); t = t[:i] + body + t[j:]; return True
    return False

# --- 1. the line ---
rep("""  out.push(['gouki', 'Nobody put this in me. {slow}I picked every one of them.{/slow}', { mood: 'calm' }]); /* t3524u: Gouki acts of his own free will, no spirit in him */\n""",
    """  /* GKR2SHOW (Erik t1319u): "Nobody put this in me. I picked every one of them." removed - straight to Ryo's question */\n""", 'GKR2SHOW (Erik t1319u)')

# --- 2. css ---
svg = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 80'><defs><radialGradient id='g' cx='50%' cy='62%' r='55%'><stop offset='0' stop-color='#fff'/><stop offset='.45' stop-color='#e4c8ff'/><stop offset='1' stop-color='#8a3cff'/></radialGradient>"
       "<filter id='b' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='5'/></filter></defs>"
       "<path d='M30 4C36 22 50 34 50 52C50 66 41 74 30 74C19 74 10 66 10 52C10 42 16 36 20 28C22 34 24 36 27 38C25 26 26 14 30 4Z' fill='#a259ff' filter='url(#b)'/>"
       "<path d='M30 4C36 22 50 34 50 52C50 66 41 74 30 74C19 74 10 66 10 52C10 42 16 36 20 28C22 34 24 36 27 38C25 26 26 14 30 4Z' fill='url(#g)' stroke='#f6ecff' stroke-opacity='.85' stroke-width='1.2'/>"
       "<ellipse cx='23' cy='55' rx='3' ry='4.6' fill='#2a0c4d'/><ellipse cx='37' cy='55' rx='3' ry='4.6' fill='#2a0c4d'/></svg>")
URL = "url(\"data:image/svg+xml," + urllib.parse.quote(svg, safe="/:=,' ") .replace("'", "%27") + "\")"
CSS = ("/*GKR2SHOW_CSS_BEGIN*/\n"
 ".wsp.gkr2b{pointer-events:none;background-repeat:no-repeat;filter:grayscale(.9) brightness(.78) contrast(.95)}.wsp.gkr2b.dead{filter:grayscale(.97) brightness(.55)}\n"
 ".wsp.gkfeed.gkr2tug{filter:grayscale(.2) brightness(1.2) drop-shadow(0 0 5px rgba(190,110,255,.95));animation:gkr2tug .1s linear 6}@keyframes gkr2tug{0%,100%{translate:0 0}25%{translate:-1.8px -1px}75%{translate:1.8px 0}}\n"
 ".gkr2sp{position:absolute;left:0;top:0;width:44px;height:58px;margin:-29px 0 0 -22px;background:" + URL + " center/100% 100% no-repeat;pointer-events:none;will-change:transform,opacity}\n"
 ".gkr2spark,.gkr2glow{position:absolute;left:0;top:0;pointer-events:none;border-radius:50%;will-change:transform,opacity}.gkr2spark{width:70px;height:70px;margin:-35px 0 0 -35px;background:radial-gradient(circle,#fff,rgba(200,140,255,.7) 40%,rgba(130,50,255,0) 70%)}\n"
 ".gkr2glow{width:240px;height:240px;margin:-120px 0 0 -120px;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(190,110,255,.6) 35%,rgba(120,40,255,0) 70%)}\n"
 ".gkr2beam{position:absolute;left:0;top:0;width:34px;height:560px;margin-left:-17px;transform-origin:50% 100%;pointer-events:none;background:linear-gradient(to top,rgba(255,255,255,.95),rgba(214,160,255,.7) 30%,rgba(140,60,255,0));will-change:transform,opacity}\n"
 ".gkr2ring{position:absolute;left:0;top:0;width:120px;height:56px;margin:-28px 0 0 -60px;border-radius:50%;border:4px solid rgba(220,160,255,.95);box-shadow:0 0 14px 4px rgba(150,70,255,.8),inset 0 0 12px rgba(180,100,255,.7);pointer-events:none;will-change:transform,opacity}\n"
 "#gkr2V{position:fixed;inset:0;pointer-events:none;z-index:29;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse 52% 36% at 50% 52%,rgba(0,0,0,0) 0,rgba(24,6,48,.28) 58%,rgba(10,2,26,.78) 100%)}#gkr2V.on{opacity:1}\n"
 "#gkr2F{position:fixed;inset:0;pointer-events:none;z-index:31;opacity:0;background:radial-gradient(circle at 50% 52%,#fff,rgba(222,180,255,.92) 42%,rgba(120,40,220,.75))}\n"
 "#gkr2T{position:fixed;inset:0;z-index:70;background:transparent;touch-action:manipulation}#gkr2T i{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);padding:5px 12px;border-radius:14px;font:600 12px/1 system-ui,sans-serif;font-style:normal;color:#eadcff;background:rgba(16,6,32,.62);border:1px solid rgba(190,140,255,.5);opacity:0;transition:opacity .5s}#gkr2T.on i{opacity:.9}\n"
 "/*GKR2SHOW_CSS_END*/")
if not block("/*GKR2SHOW_CSS_BEGIN*/", "/*GKR2SHOW_CSS_END*/", CSS):
    rep("@keyframes gkw{", CSS + "\n@keyframes gkw{", 'GKR2SHOW_CSS_BEGIN')

# --- 3. js block (after gkFeedCrowd) ---
JS = open(os.path.join(HERE, 'gkr2show.js'), encoding='utf8').read().rstrip('\n')
if not block("/*GKR2SHOW_BEGIN*/", "/*GKR2SHOW_END*/", JS):
    rep("function gymPlaques(k) {", JS + "\nfunction gymPlaques(k) {", 'GKR2SHOW_BEGIN')

# --- 4. gkFeedCrowd: spectators registered for the show; bodies when already drained ---
rep("function gkFeedCrowd(R) { var n = 0, add = function (sh, p) { if (!IMG[sh]) return; var s =",
    "function gkFeedCrowd(R) { var n = 0; W.gkCrowd = []; var add = function (sh, p) { if (!IMG[sh]) return; if (gkR2Dead()) { gkR2Rest(R, sh, p); n++; return; } /* GKR2SHOW: drained in round two = bodies */ var s =", 'GKR2SHOW: drained')
rep("s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, p[0] < 640 ? 0 : Math.PI); n++; return s; };",
    "s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, p[0] < 640 ? 0 : Math.PI); n++; W.gkCrowd.push({ s: s, sh: sh, p: p }); return s; };", 'W.gkCrowd.push')

# --- 5. script: the cutscene replaces the 'row slumps' narration; nobody wakes ---
OLD_N = """      ['', '<p class="dim">Up in the bleachers, a whole row slumps at once. Tanaka, Mori and Kimura are in it. Power floods him. Cuts close. Full strength.</p>', { kneel: 0 }],\n"""
NEW_N = """      ['@fn', function (nx) { gkR2Show(nx); }], /* GKR2SHOW: the drain cutscene */\n      ['', '<p class="dim">The stands go still. Nobody up there is breathing. Power floods him. Cuts close. Full strength.</p>', { kneel: 0 }],\n"""
rep_all(OLD_N, NEW_N, 3, 'GKR2SHOW: the drain cutscene')
rep_all("""'<p class="dim">Gouki drops again. The medallion flares in his fist. In the bleachers, another row goes limp. Kimura\\u2019s head drops to his chest.</p>'""",
        """'<p class="dim">Gouki drops again. The medallion flares in his fist. Nothing in the stands moves anymore. He rises on what is left of them.</p>'""", 3, 'Nothing in the stands moves anymore')
rep("L.push(['aoi', 'The bleachers, too. Some of them still haven\\u2019t opened their eyes.'], ['ryo', 'We were too slow for them.']);",
    "L.push(['aoi', 'The ones up there\\u2026 we couldn\\u2019t save them.'], ['ryo', 'We were too slow for them.']); /* GKR2SHOW (Erik t1323u): the drained bleachers never wake */", "we couldn\\u2019t save them.")  # tolerant: gouki-ending (GGD-233) makes the same text change
rep("'They\\u2019re waking up. Your three too. Weaker. {slow}Not my problem.{/slow}']",
    "'The ones I only borrowed are waking up. Weaker. {slow}Not my problem.{/slow}'] /* GKR2SHOW: not the bleachers */", 'The ones I only borrowed')
rep("SAVE.gouki = 1; SAVE.dbl = 1; SAVE.gkPh = 0; SAVE.gkRevives = 0; SAVE.gkPhp = null; SAVE.gkPsp = null; qBeat('gouki');",
    "SAVE.gouki = 1; SAVE.dbl = 1; SAVE.gkPh = 0; SAVE.gkRevives = 0; SAVE.gkPhp = null; SAVE.gkPsp = null; SAVE.gkR2 = 0; qBeat('gouki');", 'SAVE.gkR2 = 0')
open(P, 'w', encoding='utf8').write(t); print('applied', P)
