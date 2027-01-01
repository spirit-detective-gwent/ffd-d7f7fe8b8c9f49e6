#!/usr/bin/env python3
"""GG-448: Sota is absent from the Chapter 1 School Hallway until he walks out after the Music Room piano scene.
Loads saved games before and after the scene, then plays the piano scene from the before save.
Usage: python3 tools/scene_check/sota_hall_presence_check.py [--site DIR] [--proof DIR]
"""
import argparse, asyncio, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sclib

PASS = FAIL = 0
def check(ok, msg, detail=None):
    global PASS, FAIL
    if ok: PASS += 1
    else: FAIL += 1
    print(('PASS: ' if ok else 'FAIL: ') + msg + ('' if ok or detail is None else ' | ' + str(detail)), flush=True)

SNAP = r"""(function(){
 var d=document.getElementById('wdlg'), f=document.getElementById('wifade');
 var vis=function(e){if(!e||!e.parentNode)return false;var c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0&&r.width>0&&r.height>0;};
 var els=[...document.querySelectorAll('[data-hh="sota"],.sotakid')];
 var tags=(typeof tagDefs==='function'?tagDefs():[]).filter(function(t){return t&&/:hh:sota$/.test(t.key||'');});
 var q=(W.hhS||[]).filter(function(x){return x&&x.id==='sota';});
 return {room:W.inside&&W.inside.id, sota:SAVE.sota,
   els:els.map(function(e){var r=e.getBoundingClientRect();return {cls:e.className,hh:e.dataset.hh||'',visible:vis(e),rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      img:[e,...e.querySelectorAll('*')].map(function(x){return x.style&&x.style.backgroundImage||'';}).join(' ').replace(/https?:[^ ]*?(world|assets)/,'$1').trim()};}),
   records:q.map(function(x){return [Math.round(x.s.x),Math.round(x.s.y)];}),
   tags:tags.length, liveTags:(W.tagL||[]).filter(function(t){return t&&/:hh:sota$/.test(t.key||'')&&t.el&&vis(t.el);}).length,
   text:d&&d.classList.contains('on')?(d.innerText||'').replace(/\s+/g,' '):'',
   fade:!!(f&&f.classList.contains('on')), dlg:!!W.dlg,cut:!!W.cut,fading:!!W.fading,scr:W.scr|0,
   piano:[...document.querySelectorAll('.sotapno.seat')].some(vis),
   ryo:W.ryo?[Math.round(W.ryo.x),Math.round(W.ryo.y)]:null,
   aoi:W.aoi?[Math.round(W.aoi.x),Math.round(W.aoi.y)]:null};
})()"""

def absent(s):
    return isinstance(s, dict) and not s['records'] and not s['tags'] and not s['liveTags'] and not [e for e in s['els'] if e['hh'] == 'sota']

def present(s):
    return (isinstance(s, dict) and s['room'] == 'hall' and s['records'] == [[1650, 296]] and s['tags'] == 1
            and len([e for e in s['els'] if e['hh'] == 'sota' and e['visible']]) == 1)

async def run(args):
    from playwright.async_api import async_playwright
    site = os.path.abspath(args.site)
    srv, port = sclib.serve(site)
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await sclib.newpage(p, port, site, errs)
        try:
            J = lambda c: sclib.J(pg, c)
            async def shot(name):
                if args.proof:
                    os.makedirs(args.proof, exist_ok=True)
                    await pg.screenshot(path=os.path.join(args.proof, name + '.png'))
            await pg.add_init_script("""(()=>{try{var c=sessionStorage.getItem('__sota_load');if(c){localStorage.clear();localStorage.setItem('fff_world',c);sessionStorage.removeItem('__sota_load');}}catch(e){}})()""")

            # Create a base save from a fresh Chapter 1 world.
            await pg.touchscreen.tap(195, 420)
            await pg.evaluate("WORLD_API.freshEnter()")
            await pg.wait_for_timeout(1500)
            await sclib.skipall(pg)
            await J(sclib.HUSH)
            base = await J("(function(){try{unstage&&unstage()}catch(e){};W.scGen=(W.scGen|0)+1;SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;save();return JSON.parse(localStorage.getItem('fff_world')||'null');})()")
            if not isinstance(base, dict):
                raise RuntimeError('could not create base save: ' + str(base))

            async def load_save(state):
                save = json.loads(json.dumps(base))
                sc = save.get('sc') or {}
                sc.update(nurse=1, after=1, why=1, trainVisit=0, trainGate=0)
                after = state in ('after', 'legacy')
                sota = {'s2': 1, 'hallOut': 1} if state == 'after' else ({'s2': 1} if state == 'legacy' else {})
                save.update(intro=1, chapter=1, ch1=0, ch2=0, gouki=0, ngp=0, int=None,
                            mb={'mb_lib': 1}, qs={'q_mb_lib': 0 if state == 'early' else 9}, sc=sc,
                            sota=sota, hh={'tip': 1, 'key': 1} if after else {})
                await pg.evaluate("(c)=>sessionStorage.setItem('__sota_load',c)", json.dumps(save))
                await pg.reload(timeout=180000)
                await pg.wait_for_function('()=>!!(window.WORLD_API&&window.__ev)', timeout=120000)
                await pg.wait_for_timeout(500)
                await pg.evaluate("WORLD_API.enter(true)")
                await pg.wait_for_timeout(1200)
                await pg.wait_for_function("()=>!document.getElementById('svBoot')", timeout=30000)
                await J(sclib.HUSH)
                await J("root.FFF_NO_TUT=1;1")
                loaded = await J("({sota:SAVE.sota,mb:SAVE.mb,qs:SAVE.qs})")
                ok = isinstance(loaded, dict) and isinstance(loaded.get('sota'), dict) and bool(loaded['sota'].get('s2')) == after
                check(ok, state + ' save loaded: ' + str(loaded), loaded)
                await J("""(function(){try{if(W.inside)intExit(true)}catch(e){};W.dlg=false;W.cut=false;W.busy=false;W.scr=0;W.fading=false;W.path=[];
                   var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';}
                   intGo('hall',{at:[1790,330,0]});return 1;})()""")
                await pg.wait_for_timeout(1400)
                return await J(SNAP)

            early = await load_save('early')
            check(isinstance(early, dict) and early['room'] == 'hall' and absent(early),
                  'before Library hand-in: no Sota sprite or Talk prompt in the Hallway', early)

            await load_save('legacy')
            legacy = await J(SNAP)
            check(present(legacy), 'older save from after the piano scene: Sota is still at (1650, 296)', legacy)

            await load_save('after')
            await pg.wait_for_timeout(500)
            after = await J(SNAP)
            check(present(after), 'after piano save: Sota stands at his Hallway spot (1650, 296) with a Talk prompt', after)
            check(isinstance(after, dict) and after['room'] == 'hall' and 'in there' not in after['text'],
                  'after piano save: the piano scene does not replay', after)
            await shot('02_after_piano')

            await load_save('before')
            before = None
            for _ in range(20):
                before = await J(SNAP)
                if isinstance(before, dict):
                    if 'Someone' in before['text']:
                        break
                    if before['text']:
                        c = await pg.evaluate(sclib.NEXT)
                        if c:
                            await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(1000)
            before = await J(SNAP)
            check(isinstance(before, dict) and before['room'] == 'hall' and 'Someone' in before['text'] and 'in there' in before['text'],
                  "before piano save: Aoi says her hallway line", before)
            check(absent(before), "before piano save: no Sota sprite or Talk prompt during Aoi's line", before)
            await shot('01_before_piano')

            seen_room = False
            bad = []
            room_pos = None
            piano = False
            ended = False
            t0 = time.time()
            while time.time() - t0 < 150:
                s = await J(SNAP)
                if not isinstance(s, dict):
                    await pg.wait_for_timeout(300)
                    continue
                if s['room'] == 'cmus':
                    if not seen_room and not s['fade']:
                        seen_room = True
                        room_pos = {'ryo': s['ryo'], 'aoi': s['aoi']}
                    piano = piano or s['piano']
                    if [e for e in s['els'] if e['hh'] == 'sota']:
                        bad.append(s['els'])
                    if await J("!!(SAVE.hh&&SAVE.hh.tip)") is True:
                        spot = await J("sotaSpotKey()")
                        if spot not in (None, 'null'):
                            bad.append(('spot after quest popup', spot))
                if seen_room and s['room'] == 'hall' and not s['fade'] and not s['fading'] and not s['dlg'] and not s['cut'] and not s['scr']:
                    ended = True
                    break
                if s['text']:
                    c = await pg.evaluate(sclib.NEXT)
                    if c:
                        await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(350)
            check(seen_room, "Aoi's line leads into the Music Room: " + str(room_pos), room_pos)
            check(piano, 'Sota is seated at the piano in the Music Room')
            check(not bad, 'no hallway Sota during the Music Room scene', bad[:3])
            await pg.wait_for_timeout(800)
            final = await J(SNAP)
            check(ended and present(final), 'after playing the piano scene: back in the Hallway, Sota is at (1650, 296) with a Talk prompt', final)
            stored = await pg.evaluate("()=>{try{return JSON.parse(localStorage.getItem('fff_world')).sota}catch(e){return null}}")
            check(isinstance(stored, dict) and bool(stored.get('hallOut')), 'piano completion is stored in the save', stored)

            await J("intGo('c1a');1")
            await pg.wait_for_timeout(500)
            await J("intGo('hall',{at:[1790,330,0]});1")
            await pg.wait_for_timeout(1200)
            back = await J(SNAP)
            check(present(back), 'returning to the Hallway later: Sota is still there', back)
        finally:
            await b.close()
            srv.shutdown()
    check(not errs, 'no browser errors', errs[:8])

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--proof', default=None)
    args = ap.parse_args()
    asyncio.run(run(args))
    print(f'SOTA HALL PRESENCE CHECK: {PASS} PASS / {FAIL} FAIL')
    sys.exit(1 if FAIL else 0)

if __name__ == '__main__':
    main()
