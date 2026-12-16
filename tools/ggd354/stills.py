"""GGD-354 before/after stills. python3 tools/ggd354/stills.py before|after
Uses the reorg_verify harness (outside the repo). SITE=<tree> picks the build. All stills are STAGED: the HUD is hidden the way the
GGD-360 flame stills did it (style tag), Ryo is teleported next to the subject, and state B (Jin took Minato-so) is forced by patching FFF_TURFMAP.isCaptured."""
import os, sys, asyncio, io, json
MODE = sys.argv[1]; ONLY = sys.argv[2:]  # optional subject names to retake
OUT = '/workspace/ch2-combined/wt/review'
H = '/workspace/ch2-combined/reorg_verify/verify_4streets.py'
src = open(H).read(); src = src[:src.rindex('asyncio.run(')]
sys.argv = [H]; G0 = {'__file__': H, '__name__': 'h354'}; os.chdir('/workspace/ch2-combined'); exec(compile(src, H, 'exec'), G0)
J, boot, HOOK, drain, clear_dlg, apply, seed = [G0[k] for k in ('J', 'boot', 'HOOK', 'drain', 'clear_dlg', 'apply', 'seed')]
HIDE = "#whud,#uiRow,#wSwap,#uiBadge,#wtoast,#wquest,#wloc,#dlg,#wdlg,.wtalk,.wbub,.intmark,.c2tag,.ntag,#dbg,.dbg{visibility:hidden!important} .wtag,#gbHeat,#gbStk,#gbPA,#ckheat,.gbexit,.wbub2,.wsay,.qmark,.owtalk,.markb,.opnmark,.jhint,.ehint,.hint{display:none!important}"
FIND = r"""(function(id){var L=[];(W.ints||[]).forEach(function(s){L.push(s)});['c2cit','c2n'].forEach(function(k){var o=W[k]||{};Object.keys(o).forEach(function(q){L.push(o[q])})});
if(window.FFF_DKW&&FFF_DKW.s)L.push(FFF_DKW.s);try{var I=FFF_NT.IN;if(I){L.push(I.keeper);(I.cust||[]).forEach(function(s){L.push(s)})}}catch(e){}
[].slice.call(document.querySelectorAll('#world .wsp')).forEach(function(e){if(e._s)L.push(e._s)});
for(var i=0;i<L.length;i++){var s=L[i];if(!s||!s.el)continue;var d=s.el.dataset;if((d.npc||d.who||d.hh)===id&&typeof s.x==='number')return JSON.stringify([s.x,s.y,s.el.className,d.terr||null])}return 'null'})"""
SUBJ = [('gekko', 'gekko', 'n13gk', None), ('haru', 'mina', 'nq_haru', None), ('tomebaa', 'sentoU', 'nq_tome', None), ('tanuki_patron', 'izak', 'izp_old', None),
        ('bunta_streaks', 'town', 'nq_bunta', (4600, 3686)), ('minato_B_jin', 'mina', 'nq_mori', None)]
async def go(pg, rk, at=None):
    if at is None: at = await J(pg, "JSON.stringify(INT['c2_%s']&&INT['c2_%s']['in']||[0,0,0])" % (rk, rk)) if rk != 'town' else [4352, 3346]
    if isinstance(at, str): at = json.loads(at)
    await J(pg, "c2Go('%s',[%d,%d,0]);1" % (rk, at[0], at[1])); await pg.wait_for_timeout(1600); await clear_dlg(pg, 4)
async def main():
    from playwright.async_api import async_playwright
    from PIL import Image
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, HOOK); await drain(pg, 8); await clear_dlg(pg); await apply(pg, seed(''))
        for name, rk, who, at in SUBJ:
            if ONLY and name not in ONLY: continue
            if name.endswith('_B_jin'):
                await J(pg, "(function(){var T=FFF_TURFMAP,o=T.isCaptured;if(!T.__o354){T.__o354=o;T.isCaptured=function(id){return id==='mi'||o.apply(this,arguments)}}c2S().e.run_fac='neo';return 1})()")
            await go(pg, rk, at if rk == 'town' else None)
            f = None
            for w in (who if isinstance(who, list) else [who]):
                f = await J(pg, FIND + "('%s')" % w); f = json.loads(f) if isinstance(f, str) else f
                if f: who = w; break
            if not f: print('NOTFOUND', name, who, rk); continue
            await J(pg, "c2Go('%s',[%d,%d,0]);1" % (rk, f[0] + 46, f[1] + 40)); await pg.wait_for_timeout(1800); await clear_dlg(pg, 4)
            f = await J(pg, FIND + "('%s')" % who); f = json.loads(f) if isinstance(f, str) else f
            await pg.add_style_tag(content=HIDE)
            await pg.wait_for_timeout(500)
            bb = await pg.evaluate("(function(id){var e=[].slice.call(document.querySelectorAll('#world .wsp')).filter(function(e){var d=e.dataset;return (d.npc||d.who||d.hh)===id&&getComputedStyle(e).display!=='none'})[0];if(!e)return null;var r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})('%s')" % who)
            png = await pg.screenshot(); fn = '%s/ggd354_%s_%s_staged.png' % (OUT, name, MODE); open(fn, 'wb').write(png)
            print('SHOT', fn, who, f, bb)
            if bb:
                im = Image.open(io.BytesIO(png)); cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
                c = im.crop((int(cx - 90), int(cy - 110), int(cx + 90), int(cy + 90))).resize((360, 400), Image.NEAREST)
                c.save('/tmp/g354/crop_%s_%s.png' % (name, MODE))
        await b.close()
asyncio.run(main())
