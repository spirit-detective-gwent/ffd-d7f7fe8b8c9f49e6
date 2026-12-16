"""GGD-354 possessed talk-box stills, 390x844. STAGED: Ryo is teleported beside the citizen and the talk is opened with scene() using that
citizen's own corrupted line set (FFF_ROSTER.xtLines / FFF_TERR.L[owner]); the roster's scene wrapper adds {mood:'possessed'} as in real play.
python3 tools/ggd354/talk_stills.py  (SITE=wt)"""
import os, sys, asyncio, json
OUT = '/workspace/ch2-combined/wt/review'
H = '/workspace/ch2-combined/reorg_verify/verify_4streets.py'
src = open(H).read(); src = src[:src.rindex('asyncio.run(')]
sys.argv = [H]; G0 = {'__file__': H, '__name__': 'h354t'}; os.chdir('/workspace/ch2-combined'); exec(compile(src, H, 'exec'), G0)
J, boot, HOOK, drain, clear_dlg, apply, seed = [G0[k] for k in ('J', 'boot', 'HOOK', 'drain', 'clear_dlg', 'apply', 'seed')]
SUBJ = [('gekko', 'gekko', 'n13gk'), ('sayo', 'jsstrip', 'j6_sayo'), ('tanuki_patron', 'izak', 'izp_old')]
FIND = r"""(function(id){var L=[].slice.call(document.querySelectorAll('#world .wsp')).filter(function(e){var d=e.dataset;return (d.npc||d.who||d.hh)===id&&e._s});
if(!L.length){var all=[];(W.ints||[]).forEach(function(s){all.push(s)});['c2cit','c2n'].forEach(function(k){var o=W[k]||{};Object.keys(o).forEach(function(q){all.push(o[q])})});
for(var i=0;i<all.length;i++){var s=all[i];if(s&&s.el&&(s.el.dataset.npc||s.el.dataset.who)===id)return JSON.stringify([s.x,s.y])}return 'null'}return JSON.stringify([L[0]._s.x,L[0]._s.y])})"""
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, HOOK); await drain(pg, 8); await clear_dlg(pg); await apply(pg, seed(''))
        for name, rk, who in SUBJ:
            at = await J(pg, "JSON.stringify(INT['c2_%s']&&INT['c2_%s']['in']||[0,0,0])" % (rk, rk)); at = json.loads(at) if isinstance(at, str) else at
            await J(pg, "c2Go('%s',[%d,%d,0]);1" % (rk, at[0], at[1])); await pg.wait_for_timeout(1600); await clear_dlg(pg, 4)
            f = await J(pg, FIND + "('%s')" % who); f = json.loads(f) if isinstance(f, str) else f
            if f: await J(pg, "c2Go('%s',[%d,%d,0]);1" % (rk, f[0] + 46, f[1] + 40)); await pg.wait_for_timeout(1600); await clear_dlg(pg, 4)
            info = await J(pg, r"""(function(who){var RS=FFF_ROSTER,TR=FFF_TERR,st=RS.XT[who],o=st?RS.owner(st):null,ln=RS.xtLines(who);var t=ln&&ln.length?ln[0][1]:(o&&TR.L&&(TR.L[who+':'+o]||TR.L[o])||[''])[0];
              scene(null,[[who,t]]);return JSON.stringify({st:st,o:o,pid:ptPaintId(who),url:ptPaintUrl(who,'possessed'),t:t})})('%s')""" % who)
            await pg.wait_for_timeout(1800)
            png = await pg.screenshot(); fn = '%s/ggd354_talk_%s_staged.png' % (OUT, name); open(fn, 'wb').write(png); print('TALK', fn, info)
            await clear_dlg(pg, 6); await pg.wait_for_timeout(500)
        g = await J(pg, "JSON.stringify({pid:ptPaintId('c2_gray'),n:ptPaintUrl('c2_gray','neutral'),a:ptPaintUrl('c2_gray','angry')})"); print('GRAY_ENEMY', g)
        await b.close()
asyncio.run(main())
