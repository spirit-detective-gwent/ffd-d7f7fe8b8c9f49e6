"""CH2STG v1 beat runner: BEAT=bump|genji|enf|blk_won|blk_lost|wake3 [PATH=balanced|fierce|strategic] [VID=dir] SITE OUT PT_SPEED.
Plays the beat, a still on every new dialog line and during each staged action (no dialog up), optional video, 0-console-error check."""
import sys, time, subprocess; sys.path.insert(0, '/workspace/ch2-arrival-582/tools/ch2arr')
from lib2 import *
BEAT = os.environ.get('BEAT', 'enf'); PATHK = os.environ.get('PATH_K', 'balanced'); VID = os.environ.get('VID', '')
T0 = [0]; MARK = {}
# harness only: the Ch2 help-index tip from c2Begin is long dismissed in real play by the time of these beats; hide it so it does not cover the staging
TIPX = """(function(){var out='';document.querySelectorAll('div,section,aside').forEach(function(d){if(d.dataset.stgTip)return;var t=d.innerText||'';if(t.length<400&&/HELP INDEX/i.test(t)&&/Gold ping|Lantern Alley/.test(t)){var c=getComputedStyle(d);if(c.position==='fixed'||c.position==='absolute'){d.dataset.stgTip=1;d.style.display='none';out+=(d.id||'')+'.'+d.className+' ';}}});return out})()"""
async def run_beat(pg, stop, n=400):
    seen = []; gap = 0; k = 0
    for i in range(n):
        if await J(pg, stop): return True, seen
        HT = await pg.evaluate(TIPX)
        if HT and i < 3: L('  tip hidden:', HT)
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(1000); await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'); await pg.wait_for_timeout(1500); continue
        t = await dlgtext(pg)
        if t:
            gap = 0
            if not seen or seen[-1] != t:
                seen.append(t); k += 1; L('  dlg:', t[:100]); await pg.wait_for_timeout(350); await sh(pg, 'd%02d' % k)
            c = await pg.evaluate(TAPS2)
            if c: await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(450 if not VID else 1100)
        else:
            gap += 1
            if gap % 3 == 1 and gap < 18: await sh(pg, 'a%02d_%d' % (k, gap))
            await pg.wait_for_timeout(300)
    return False, seen
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        if VID:
            orig = p.chromium.launch
            async def launch(*a, **kw):
                b = await orig(*a, **kw); onc = b.new_context
                async def nc(*a2, **k2):
                    k2['record_video_dir'] = VID; k2['record_video_size'] = {'width': 390, 'height': 844}; T0[0] = time.time(); return await onc(*a2, **k2)
                b.new_context = nc; return b
            p.chromium.launch = launch
        if BEAT == 'bump':
            b, pg = await boot2(p, port)
            await J(pg, "(function(){SAVE.bond=SAVE.bond||{};SAVE.bond.path='%s';SAVE.bond.lock=1;return 1})()" % PATHK)
            MARK['s'] = time.time(); await pg.evaluate("WORLD_API.c2Begin(true)")
            ok_, seen = await run_beat(pg, "!!(c2S().e.arrive&&!W.cut&&!W.dlg&&c2S().qa&&!document.querySelector('#wdlg.on'))", 260)
        else:
            b, pg = await boot_hunt(p, port, {'enf': 1, 'blk_won': 2, 'blk_lost': 2, 'wake3': 3, 'genji': 0}[BEAT], PATHK)
            if BEAT == 'genji':
                await J(pg, "(function(){var S=c2S();S.e.genji=0;S.e.chbGenji=0;S.qa=CQ.arrive;S.q[CQ.arrive]=0;c2QSync();c2Go('gym',[640,780,3]);return 1})()"); await pg.wait_for_timeout(1500)
                await sh(pg, 'marker_genji'); MARK['s'] = time.time(); await J(pg, "c2GenjiFirst()")
                ok_, seen = await run_beat(pg, "!!(c2S().qa==='cq2_onestop'&&!W.cut&&!W.dlg)", 300)
            elif BEAT == 'enf':
                await J(pg, "(function(){var e=c2S().e;e.hbE=0;save();return 1})()"); await J(pg, "CH2BAN.popHunt()"); await tp(pg, 3170, 2700, 3110, 2714); await pg.wait_for_timeout(900); await J(pg, "retag()") if False else None
                await J(pg, "CH2BAN.STG.marks()"); await sh(pg, 'marker_enf')
                MARK['s'] = time.time(); await J(pg, "(function(){CH2BAN.after('enf',false);return 1})()")
                ok_, seen = await run_beat(pg, "!!(c2Room()==='gym'&&!W.cut&&!W.dlg&&c2S().q.cq2_hunt>=2)", 300)
            elif BEAT.startswith('blk'):
                await J(pg, "(function(){var e=c2S().e;e.hbB=0;save();return 1})()"); await J(pg, "CH2BAN.popHunt()"); await tp(pg, 3370, 2700, 3310, 2714); await pg.wait_for_timeout(900); await J(pg, "CH2BAN.STG.marks()"); await sh(pg, 'marker_blk')
                MARK['s'] = time.time(); await J(pg, "(function(){CH2BAN.after('blk2',%s);return 1})()" % ('true' if BEAT == 'blk_won' else 'false'))
                ok_, seen = await run_beat(pg, "!!(c2Room()==='gym'&&!W.cut&&!W.dlg&&c2S().q.cq2_hunt>=3)", 300)
            else:
                await J(pg, "(function(){var e=c2S().e;e.banL1=1;c2QStep('cq2_hunt',4);return 1})()"); MARK['s'] = time.time(); await J(pg, "CH2BAN.threeDays()")
                ok_, seen = await run_beat(pg, "!!(FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)||/Lesson one/.test(document.querySelector('#wdlg.on')?document.querySelector('#wdlg.on').innerText:'')", 400)
        MARK['e'] = time.time(); L('beat done', ok_, len(seen))
        L('stg', json.dumps([e for e in (await J(pg, "window.__fev||[]")) if 'stg' in e][-40:]))
        L('errs', errs[:5]); ok('0 console errors', not errs, errs[:3])
        vp = pg.video; await b.close()
        if VID and vp:
            src = await vp.path(); ss = max(0, MARK['s'] - T0[0] - 0.5); du = MARK['e'] - MARK['s'] + 1.0
            dst = os.path.join(VID, BEAT + ('_' + PATHK if PATHK != 'balanced' else '') + '_1x.mp4')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % ss, '-i', src, '-t', '%.2f' % du, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', dst]); L('video', dst)
asyncio.run(main())
