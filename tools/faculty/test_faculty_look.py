"""sun1-faculty (Erik t989u): every examinable in the Staff Room annex shows a clean line (no raw HTML tags).
Taps each Look/Search tag with a real touch (tagTap fallback if the tag is off screen), reads the bubble / dialog / toast.
Usage: test_faculty_look.py [ROOT] [SHOTDIR]   (/workspace/pwenv/bin/python3)"""
import asyncio, sys, json, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fh import *
from playwright.async_api import async_playwright
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SH = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if SH: SH.mkdir(parents=True, exist_ok=True)
TAG = re.compile(r'</?[a-z][^>]*>|&lt;|class=', re.I)
R = []
def ok(n, c, info=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('  ' + str(info)[:260] if info != '' else ''), flush=True)
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib'])
        G = await J(pg, "JSON.stringify(FFF_SR.G)"); LOOK = await J(pg, "JSON.stringify(FFF_SR.LOOK)")
        # the text-only bubble guard: markup in any comment() line never shows literally
        await J(pg, "if(typeof commentHide==='function')commentHide();W.inside&&intExit(true);comment([['ryo','<p class=\"dim\">Guard check.</p>']]);1"); await pg.wait_for_timeout(300)
        bb = await J(pg, BUB); ok('comment() guard strips markup', bb['line'] == 'Guard check.', bb)
        n = 0
        await J(pg, "(function(){var e0=FFF_UI.ev;root.__evl=[];FFF_UI.ev=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};return 1})()")
        order = sorted(G['rooms'].items(), key=lambda kv: any(s[3] in ('box', 'stash') for s in kv[1]['spots']))  # the box room last (its pickup scene runs on)
        for k, Rm in order:
            Rm = dict(Rm); Rm['spots'] = sorted([x for x in Rm['spots'] if x[3] not in ('flyer', 'drop')], key=lambda s: s[3] in ('box', 'stash'))  # flyer/drop: conditional, covered by test_faculty_added
            await sr_room(pg, k)
            await J(pg, "(function(){var S=FFF_SR.S();(W.dgF||[]).forEach(function(f){S.f[f.key]=1;f.s.el.remove()});W.dgF=[];return 1})()")  # no roamers in the way of the taps
            for s in Rm['spots']:
                sid = 'sr_' + s[0]; key = 'sr_%s:%s' % (k, sid)
                await J(pg, "if(typeof commentHide==='function')commentHide();1"); await ev(pg, HUSH)
                await put(pg, s[2][0], s[2][1], 3)
                tags = await J(pg, TAGS); t = [x for x in tags if x['key'] == key]
                ok('%s/%s: tag present' % (k, s[0]), t, [x['key'] for x in tags])
                if not t: continue
                if t[0]['r'] and 0 < t[0]['r'][0] < 390 and 0 < t[0]['r'][1] < 844: await pg.touchscreen.tap(t[0]['r'][0], t[0]['r'][1]); how = 'touch'
                else: await J(pg, "(function(){var t=(W.tagL||[]).find(function(t){return t.key==='%s'});return String(tagTap(t))})()" % key); how = 'tagTap'
                bb = None
                for _ in range(8):
                    await pg.wait_for_timeout(250); bb = await J(pg, BUB)
                    if bb['on'] or bb['dlgOn']: break
                txt = ' | '.join([bb['line'], bb['dlg'], bb['toast']])
                if s[3] == 'look':
                    want = LOOK[s[0]]
                    ok('%s/%s (%s): bubble shows the line as plain text' % (k, s[0], how), bb['on'] and bb['line'] == want, bb)
                    if SH and s[0] == 'ptable': await pg.screenshot(path=str(SH / 'handouts_line.png'))
                else:
                    evl = await J(pg, "JSON.stringify(root.__evl.splice(0))")
                    hit = [e for e in evl if (':kit:' in e or 'hh' in e or 'pickup' in e or 'sr:' in e)]
                    ok('%s/%s (%s): %s responds (bubble/dialog or its event)' % (k, s[0], how, s[3]), bb['on'] or bb['dlgOn'] or bb['toast'] or hit, {'bb': bb, 'ev': hit[:4], 'blocked': [e for e in evl if 'toast:blocked' in e]})
                ok('%s/%s: no HTML tags in any bubble' % (k, s[0]), not TAG.search(txt) and '<' not in bb['line'], txt)
                n += 1
                for _ in range(14):  # tap through a scene (the box note / the cabinet pickup) so later taps are free
                    if not (await J(pg, BUB))['dlgOn']: break
                    await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null})[0];if(b)b.click();else d.click();return 1})()"); await pg.wait_for_timeout(380)
                await J(pg, "try{phClose()}catch(e){};if(typeof commentHide==='function')commentHide();1"); await ev(pg, HUSH)
        # once the note is read and the handheld taken, the box and the cabinet read as plain Look lines
        await pg.wait_for_timeout(1800); await ev(pg, HUSH)  # the pickup's late "Got:" toast hides any bubble, let it pass
        await J(pg, "SAVE.hh.clue=1;SAVE.hh.own=1;save();1")
        for k, sid in (('staff', 'cbox'), ('print', 'pcab')):
            Rm = G['rooms'][k]; s = [x for x in Rm['spots'] if x[0] == sid][0]
            await sr_room(pg, k); await J(pg, "(function(){(W.dgF||[]).forEach(function(f){f.s.el.remove()});W.dgF=[];return 1})()")
            await put(pg, s[2][0], s[2][1], 3); await J(pg, "dgAct('sr_%s');1" % sid); await pg.wait_for_timeout(500); bb = await J(pg, BUB)
            ok('%s/%s after: Look line as plain text' % (k, sid), bb['on'] and bb['line'] == LOOK[sid] and not bb['dlgOn'], bb)
            await J(pg, "if(typeof commentHide==='function')commentHide();1")
        ok('every examinable tapped (%d)' % n, n == sum(len([x for x in r['spots'] if x[3] not in ('flyer', 'drop')]) for r in G['rooms'].values()), n)
        ok('no page errors', not errs, errs[:3])
        await b.close()
    c = sum(1 for _, x in R if x); print('\n%d/%d passed' % (c, len(R)))
    sys.exit(0 if c == len(R) else 1)
asyncio.run(main())
