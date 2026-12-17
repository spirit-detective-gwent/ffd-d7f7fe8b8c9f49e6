"""POLISH (Erik/Ernest): no depot patrol may reach Ryo within ~8 s of him coming through any door. For every door into a patrol room:
jump to the room on the other side, walk through the door (FFF_S2P5.goDoor), then stand still for SECS and log every patrol's state and distance.
A probe FAILS if any patrol goes alert/chase/force, a fight starts, or a man comes within 150 px. usage: PYTHONPATH=... python3 tools/masadepot2/patrolprobe.py SITE [secs]"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'building_check')); os.environ['BC_BKIT'] = '1'
import bclib as B
from playwright.async_api import async_playwright
SITE = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 8.5; STATE = 'before_boss+nails'
CLEAR = "(function(){W.dlg=false;W.cut=false;W.busy=false;var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''}var e=c2S().e;e.dp=e.dp||{};e.dp.safeTip=1;e.dp.fire=1;return 1})()"
SAMPLE = "JSON.stringify({room:c2Room(),ryo:[W.ryo.x|0,W.ryo.y|0],fight:!!(W.dgFight||(window.G&&G.inGame)),f:(W.dgF||[]).filter(function(q){return q&&q.s&&!q.off}).map(function(q){return [(q.key||q.id),q.st,Math.round(Math.hypot(q.s.x-W.ryo.x,q.s.y-W.ryo.y)),q.s.x|0,q.s.y|0]})})"
async def main():
    errs = []; bad = []; n = 0
    async with async_playwright() as p:
        srv, b, ctx, pg = await B.boot_ch2(p, SITE, errs)
        await B.J(pg, "(function(){var q=c2S().q;q.cq2_n_look=9;q.cq2_s2_gar=9;q.cq2_tk_dep=9;root.FFF_TK_PRE=function(){return true};return 1})()")
        doors = await B.J(pg, "JSON.stringify(FFF_S2P5.DOORS)"); doors = json.loads(doors) if isinstance(doors, str) else doors
        prooms = await B.J(pg, "JSON.stringify(Object.keys(FFF_DEP356.LAYOUT))"); prooms = json.loads(prooms) if isinstance(prooms, str) else prooms
        probes = [(None, 'dyard', 'town gate')]
        for k, ds in doors.items():
            for d in ds:
                if d[3] in prooms: probes.append((k, d[3], d[0]))
        for src, dst, did in probes:
            if src is None: await B.J(pg, "FFF_BKIT.jump('masa_depot','dyard','%s')" % STATE)
            else: await B.J(pg, "FFF_BKIT.jump('masa_depot','%s','%s')" % (src, STATE))
            await pg.wait_for_timeout(2200); await B.drain(pg, 20); await B.J(pg, B.HUSH); await B.J(pg, CLEAR)
            if src is not None:
                await B.J(pg, "(function(){(W.dgF||[]).forEach(function(f){f.stun=1e9});W.cool=9;return 1})()")
                await B.J(pg, "FFF_S2P5.goDoor('%s')" % did)
                for i in range(30):
                    await pg.wait_for_timeout(150)
                    if await B.J(pg, "c2Room()") == dst and await B.J(pg, "!W.fading") is True: break
                await B.J(pg, CLEAR)
            n += 1; worst = 1e9; why = []
            t = 0.0
            while t < SECS:
                s = await B.J(pg, SAMPLE); s = json.loads(s) if isinstance(s, str) else s
                if s['room'] != dst: why.append('room ' + str(s['room'])); break
                if s['fight']: why.append('fight at %.1fs' % t); break
                for f in s['f']:
                    worst = min(worst, f[2])
                    if f[1] in ('alert', 'chase', 'force'): why.append('%s %s at %.1fs (%dpx)' % (f[0], f[1], t, f[2]))
                    if f[2] < 150: why.append('%s within %dpx at %.1fs' % (f[0], f[2], t))
                if why: break
                await pg.wait_for_timeout(500); t += 0.5
            ok = not why
            print('%-6s <- %-7s %-13s %s closest=%s %s' % (dst, src or 'town', did, 'OK ' if ok else 'XX ', worst if worst < 1e9 else '-', '; '.join(why[:2])), flush=True)
            if not ok: bad.append((dst, src, did, why[:2]))
        print('probes', n, 'bad', len(bad), 'errors', errs[:3])
asyncio.run(main())
