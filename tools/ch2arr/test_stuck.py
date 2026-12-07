"""Crafted stuck save: Sync Break learned, Hunting Ban open at step 5 ('Get up' unchecked), no next quest. Before (old tree) vs after (SITE=fixed tree).
OUT=shots dir, TAG=before|after."""
from lib2 import *
TAG = os.environ.get('TAG', 'after')
JR = "(function(){var t=(window.PTABS||[]).map(function(x){return x[0]+':'+x[2]});return t})()"
async def journal(pg, name):
    tabs = await J(pg, "(function(){try{return PTABS.map(function(x){return x[0]+':'+x[2]})}catch(e){return 'ERR '+e.message}})()")
    k = None
    for t in (tabs if isinstance(tabs, list) else []):
        if 'ournal' in t or 'uest' in t: k = t.split(':')[0]; break
    L('tabs', tabs, 'journal=', k)
    await J(pg, "(function(){W.dlg=false;W.busy=false;pause(%s);return 1})()" % json.dumps(k or 'story'))
    await pg.wait_for_timeout(900); await sh(pg, TAG + '_' + name)
    await J(pg, HUSH); await pg.wait_for_timeout(300)
SUM = "(function(){var S=c2S();return {qa:S.qa,hunt:S.q.cq2_hunt,scout:S.q.cq2_scout,hbDone:S.e.hbDone,les:SAVE.c2les,lesPend:S.e.lesPend}})()"
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 4)
        await J(pg, "(function(){var S=c2S();SAVE.c2les=SAVE.c2les||{};SAVE.c2les.assist=1;S.e.banL1=1;S.e.lesPend='';delete S.e.hbDone;S.e.les_assist_sent=0;save();return 1})()")
        await J(pg, "(function(){c2Go('gym',[740,760,3]);return 1})()"); await pg.wait_for_timeout(1500); await J(pg, HUSH)
        L('crafted', json.dumps(await J(pg, SUM)))
        await journal(pg, 'journal_stuck')
        # a reload-like trigger: the on-load repair runs on room load / journal / map
        await J(pg, "(function(){try{c2Pop()}catch(e){}return 1})()"); await pg.wait_for_timeout(1500)
        L('after trigger', json.dumps(await J(pg, SUM)))
        await journal(pg, 'journal_repaired')
        ev_ = await J(pg, "window.__fev.filter(function(e){return /getup|quest/.test(e)})")
        L('events', json.dumps(ev_))
        s = await J(pg, SUM)
        ok('Hunting Ban ticked (done)', s.get('hunt') == 9, json.dumps(s)); ok('Stop Punk Tetsu started', s.get('scout') is not None and s.get('qa') == 'cq2_scout', json.dumps(s))
        L('errs', json.dumps(errs[:5])); ok('0 console errors', len(errs) == 0, errs[:2])
        await b.close()
asyncio.run(main())
