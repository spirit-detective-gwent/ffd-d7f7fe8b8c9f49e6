#!/workspace/pwenv/bin/python3
"""v6568-hhicon (Erik t739u / t740u / t742u): obtain-handheld quest icon rule.

While an obtain-the-handheld quest is open, its giver shows ONLY the gold quest
marker (no chat icon). After that quest is finished, the gold-border chat icon
returns if they can be challenged. Challengers always keep the gold-border chat
icon, including after a first win and when broke (purse 0). Never both icons.
Hit areas stay at the live Talk size (R: 78). No new always-running loops.

Usage: test_hhicon.py [ROOT] [--shots DIR] [--label before|after] [--perf]
Default ROOT is this worktree. Assertions run for --label after (the default).
--label before records live behavior and screenshots without the after-fix checks.
"""
import argparse, asyncio, json, sys, time
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import ev, boot, newpage, HUSH
from srv import serve
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve()
DEF_ROOT = HERE.parents[2]
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))

INSPECT = r"""JSON.stringify((function(id){
  var q=(W.hhS||[]).filter(function(r){return r.id===id})[0];
  var room=W.inside&&W.inside.id, key=room+':hh:'+id;
  var t=(W.tagL||[]).filter(function(x){return x.key===key})[0];
  var el=t&&t.el, spr=q&&q.s&&q.s.el;
  var qmark=!!(spr&&spr.querySelector('.qmark.hhq'));
  var tb=!!(el&&el.querySelector('.tb'));
  var vsi=!!(el&&el.querySelector('.vsi'));
  var vs=!!(el&&el.classList.contains('vs'));
  var give=root.FFF_HH&&FFF_HH.give;
  return {
    id:id, spawned:!!q, room:room, key:key,
    giveOpen:!!(give&&give.open(id)), marked:!!(give&&give.marked(id)),
    hhQuest:!!(t&&t.hhQuest), hhIcon:!!(t&&t.hhIcon),
    cls:(t&&t.cls)||'', R:t&&t.R,
    qmark:qmark, tb:tb, vsi:vsi, vs:vs, hhq:!!(el&&el.classList.contains('hhq')),
    both:qmark&&tb, aria:el&&el.getAttribute('aria-label')
  };
})(%s))"""

SET_HH = r"""(function(o){
  var base={tip:0,own:0,ann:0,beat:{},unl:{ryo:1},qs:{},bn:[],cheats:{},bp:{},named:{},gl:{},sel:'ryo',pu:{}};
  SAVE.hh=Object.assign(base,o||{});
  if(o&&o.beat) SAVE.hh.beat=Object.assign({},o.beat);
  if(o&&o.pu) SAVE.hh.pu=Object.assign({},o.pu);
  try{save();}catch(e){}
  return SAVE.hh;
})(%s)"""

FRAME = r"""(function(){
  try{libGo('ante');}catch(e){return {err:String(e)}}
  try{clearRoam();W.spawnT=1e12;}catch(e){}
  try{if(typeof hhSpawn==='function'){} if(FFF_HH&&FFF_HH.spawn) FFF_HH.spawn();}catch(e){}
  var q=(W.hhS||[]).filter(function(r){return r.id==='sota'})[0];
  if(q&&q.talk){W.ryo.x=q.talk[0];W.ryo.y=q.talk[1];place(W.ryo,0);}
  try{if(W.aoi&&W.aoi.el){W.aoi.el.style.visibility='hidden';}}catch(e){}
  try{W.zoom=1.15;W.zoomShow=1.15;if(typeof applyCamS==='function')applyCamS();}catch(e){}
  try{camera(true);}catch(e){}
  try{W.tagSig='';tagsBuild();}catch(e){}
  return {ok:!!q, loc:W.loc, id:W.inside&&W.inside.id, n:(W.hhS||[]).map(function(r){return r.id})};
})()"""

SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

def stats(ft):
    ft = ft[2:]
    if not ft:
        return dict(fps=0, low1=0, over20=0, frames=0)
    tot = sum(ft)
    s = sorted(ft, reverse=True)
    n = max(1, len(ft)//100)
    return dict(fps=round(1000*len(ft)/tot, 1), low1=round(1000/(sum(s[:n])/n), 1), over20=sum(1 for x in ft if x > 20), frames=len(ft))

R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:400] if info != '' else ''), flush=True)

async def J(pg, c):
    r = await ev(pg, c)
    try:
        return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception:
        return r

async def inspect(pg, id):
    return await J(pg, INSPECT % json.dumps(id))

async def set_hh(pg, **o):
    return await J(pg, SET_HH % json.dumps(o))

async def frame_lib(pg):
    info = await J(pg, "JSON.stringify(" + FRAME + ")")
    await pg.wait_for_timeout(700)
    await J(pg, HUSH)
    await J(pg, "try{W.tagSig='';tagsBuild();}catch(e){}1")
    await pg.wait_for_timeout(300)
    return info

def expect_quest(info):
    return (info.get('spawned') and info.get('qmark') and not info.get('tb') and not info.get('vsi')
            and not info.get('vs') and not info.get('both') and info.get('R') == 78
            and info.get('hhq') and not info.get('hhIcon'))

def expect_chat(info):
    return (info.get('spawned') and not info.get('qmark') and info.get('tb') and info.get('vsi')
            and info.get('vs') and not info.get('both') and info.get('R') == 78
            and not info.get('hhq') and info.get('hhIcon') and not info.get('hhQuest'))

async def shot(pg, out, name):
    if not out:
        return None
    path = out / name
    await pg.screenshot(path=str(path))
    print('SHOT', path, flush=True)
    return path

async def crop_icon(pg, src, out, *sels):
    if not src or not out:
        return
    boxes = []
    for s in sels:
        b = await pg.evaluate("""(s)=>{var e=document.querySelector(s);if(!e)return null;var r=e.getBoundingClientRect();if(!r.width&&!r.height)return null;return {x:r.x,y:r.y,w:r.width,h:r.height};}""", s)
        if b:
            boxes.append(b)
    if not boxes:
        return
    try:
        from PIL import Image
    except Exception:
        return
    im = Image.open(src)
    scale = im.width / 390.0
    x0 = min(b['x'] for b in boxes) * scale - 80
    y0 = min(b['y'] for b in boxes) * scale - 80
    x1 = max(b['x'] + b['w'] for b in boxes) * scale + 80
    y1 = max(b['y'] + b['h'] for b in boxes) * scale + 160
    x0, y0 = max(0, int(x0)), max(0, int(y0))
    x1, y1 = min(im.width, int(x1)), min(im.height, int(y1))
    if x1 - x0 < 200:
        x0 = max(0, x1 - 200)
    if y1 - y0 < 240:
        y0 = max(0, y1 - 240)
    im.crop((x0, y0, x1, y1)).save(out)
    print('CROP', out, (x1-x0, y1-y0), flush=True)

async def window_fps(pg, cdp, secs, rate=1):
    if cdp:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
    await pg.evaluate(SAMP)
    m0 = None
    if cdp:
        m0 = await cdp.send('Performance.getMetrics')
        m0 = {x['name']: x['value'] for x in m0['metrics']}
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = None
    if cdp:
        m1 = await cdp.send('Performance.getMetrics')
        m1 = {x['name']: x['value'] for x in m1['metrics']}
    await pg.evaluate("window.__run=false")
    ft = await pg.evaluate("window.__ft")
    r = stats(ft)
    if m0 and m1 and m1['Timestamp'] != m0['Timestamp']:
        r['busy'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / (m1['Timestamp'] - m0['Timestamp']), 1)
    else:
        r['busy'] = None
    r['rate'] = rate
    return r

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root', nargs='?', default=str(DEF_ROOT))
    ap.add_argument('--shots', default='')
    ap.add_argument('--label', default='after', choices=['before', 'after'])
    ap.add_argument('--perf', action='store_true')
    args = ap.parse_args()
    root = str(Path(args.root).resolve())
    out = Path(args.shots) if args.shots else None
    if out:
        out.mkdir(parents=True, exist_ok=True)
    after = args.label == 'after'
    port = serve(root)
    print('root', root, 'port', port, 'label', args.label, flush=True)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, root, errs, save=SAVE0)
        await pg.wait_for_timeout(800)
        await boot(pg, cont=True)
        await pg.wait_for_timeout(800)
        await J(pg, "clearRoam();W.spawnT=1e12;1")
        await J(pg, HUSH)

        # Shared rule is a table, not per-NPC patches
        givers = await J(pg, "JSON.stringify((FFF_HH.give&&FFF_HH.give.list)||[])")
        if after:
            ids = [g.get('id') for g in (givers or [])]
            ok('HH_GIVE lists Sota as the obtain-handheld quest giver', ids == ['sota'] and givers[0].get('qid') == 'hh_q', givers)
            ok('HH_GIVE has no challenger ids (rin/haru/kaito/yuto/glitch)', not set(ids) & {'rin','haru','kaito','yuto','glitch'}, ids)

        # ---- 1. fresh run: library clear, quest available, no tip, no own ----
        await set_hh(pg)
        fr = await frame_lib(pg)
        print('frame fresh', fr, flush=True)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        print('fresh sota', sota, 'rin', rin, flush=True)
        p1 = await shot(pg, out, f'{args.label}_sota_fresh.png')
        await crop_icon(pg, p1, out / f'{args.label}_sota_fresh_zoom.png' if out else None,
                        '[data-hh=sota] .qmark.hhq', '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb', '[data-hh=sota]')
        if after:
            ok('fresh: Sota shows only the gold quest marker', expect_quest(sota), sota)
            ok('fresh: Rin is not spawned (need the handheld first)', not rin.get('spawned'), rin)
            ok('fresh: never both icons on Sota', not sota.get('both'), sota)
            ok('fresh: Talk hit area stays R=78', sota.get('R') == 78, sota)
        else:
            ok('before/fresh: Sota is spawned in Silent Study', sota.get('spawned') and sota.get('room') == 'dl_ante', sota)

        # ---- 2. quest in progress: tipped, not owned ----
        await set_hh(pg, tip=1)
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        print('progress (tip) sota', sota, flush=True)
        p2 = await shot(pg, out, f'{args.label}_sota_progress_tip.png')
        await crop_icon(pg, p2, out / f'{args.label}_sota_progress_tip_zoom.png' if out else None,
                        '[data-hh=sota] .qmark.hhq', '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb', '[data-hh=sota]')
        if after:
            ok('in progress (tipped, no handheld): Sota still has only the gold quest marker', expect_quest(sota), sota)

        # ---- 3. quest in progress: owned, not yet beaten ----
        await set_hh(pg, tip=1, own=1)
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        print('progress (own) sota', sota, 'rin', rin, flush=True)
        p3 = await shot(pg, out, f'{args.label}_sota_progress_own.png')
        await crop_icon(pg, p3, out / f'{args.label}_sota_progress_own_zoom.png' if out else None,
                        '[data-hh=sota] .qmark.hhq', '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb',
                        '#wtags .wtag[data-k="dl_ante:hh:rin"]', '[data-hh=sota]', '[data-hh=rin]')
        if after:
            ok('in progress (owned, not beaten): Sota still has only the gold quest marker', expect_quest(sota), sota)
            ok('in progress: Rin (challenger) has the gold-border chat icon, no quest marker', expect_chat(rin), rin)
            ok('in progress: never both on Sota or Rin', not sota.get('both') and not rin.get('both'), [sota, rin])
        else:
            ok('before/owned: Rin has a Talk tag once the handheld is owned', rin.get('spawned'), rin)

        # ---- 4. quest complete: beaten Sota ----
        await set_hh(pg, tip=1, own=1, beat={'sota': 1}, bn=['sota'], unl={'ryo': 1, 'aoi': 1}, qs={'ryo': 1})
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        print('complete sota', sota, 'rin', rin, flush=True)
        p4 = await shot(pg, out, f'{args.label}_sota_complete.png')
        await crop_icon(pg, p4, out / f'{args.label}_sota_complete_zoom.png' if out else None,
                        '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb',
                        '[data-hh=sota] .qmark.hhq', '[data-hh=sota]')
        if after:
            ok('quest complete: Sota shows the gold-border chat icon, no quest marker', expect_chat(sota), sota)
            ok('quest complete: Rin still has the gold-border chat icon', expect_chat(rin), rin)

        # ---- 5. broke challengers (purse 0 + already beaten) ----
        await set_hh(pg, tip=1, own=1, beat={'sota': 1, 'rin': 1}, bn=['sota', 'rin'],
                     unl={'ryo': 1, 'aoi': 1, 'masa': 1}, qs={'ryo': 2},
                     pu={'sota': 0, 'rin': 0, 'haru': 0})
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        print('broke sota', sota, 'rin', rin, flush=True)
        p5 = await shot(pg, out, f'{args.label}_broke_sota_rin.png')
        await crop_icon(pg, p5, out / f'{args.label}_broke_sota_rin_zoom.png' if out else None,
                        '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:rin"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb',
                        '#wtags .wtag[data-k="dl_ante:hh:rin"] .tb',
                        '[data-hh=sota]', '[data-hh=rin]')
        if after:
            ok('broke Sota (beaten, purse 0): gold-border chat icon stays', expect_chat(sota), sota)
            ok('broke Rin (challenger, purse 0): gold-border chat icon stays, no quest marker', expect_chat(rin), rin)

        # ---- 6. save / reload mid-quest (tipped, owned, not beaten) ----
        await set_hh(pg, tip=1, own=1)
        try:
            await J(pg, "save();1")
        except Exception:
            pass
        mid_before = await J(pg, "JSON.stringify({tip:!!SAVE.hh.tip,own:!!SAVE.hh.own,beat:SAVE.hh.beat})")
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH)
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        mid_after = await J(pg, "JSON.stringify({tip:!!SAVE.hh.tip,own:!!SAVE.hh.own,beat:SAVE.hh.beat})")
        print('reload mid', mid_before, mid_after, sota, rin, flush=True)
        p6 = await shot(pg, out, f'{args.label}_reload_progress.png')
        if after:
            ok('save/reload mid-quest: tip/own persist, Sota not beaten', mid_after.get('tip') and mid_after.get('own') and not (mid_after.get('beat') or {}).get('sota'), mid_after)
            ok('save/reload mid-quest: Sota still has only the gold quest marker', expect_quest(sota), sota)
            ok('save/reload mid-quest: Rin still has the gold-border chat icon', expect_chat(rin), rin)

        # ---- 7. save / reload after complete ----
        await set_hh(pg, tip=1, own=1, beat={'sota': 1}, bn=['sota'], unl={'ryo': 1, 'aoi': 1}, qs={'ryo': 1})
        try:
            await J(pg, "save();1")
        except Exception:
            pass
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH)
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        print('reload complete', sota, flush=True)
        p7 = await shot(pg, out, f'{args.label}_reload_complete.png')
        if after:
            ok('save/reload after complete: Sota has the gold-border chat icon, no quest marker', expect_chat(sota), sota)

        # ---- 8. NG+: fresh SAVE.hh, library still cleared ----
        await J(pg, """(function(){
          SAVE.hh=null; try{save();}catch(e){}
          return {hh:SAVE.hh, lib:typeof beaten==='function'&&beaten('mb_lib')};
        })()""")
        ng = await J(pg, "JSON.stringify({hh:SAVE.hh, lib:typeof beaten==='function'&&beaten('mb_lib')})")
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH)
        # If reload restored hh from a previous save blob, force a fresh hh after boot when simulating NG+
        await J(pg, """(function(){
          SAVE.hh=null; try{ if(typeof hhS==='function'){ /* leave it empty until first access */ } }catch(e){}
          try{save();}catch(e){}
          return 1;
        })()""")
        await set_hh(pg)  # fresh empty hh, purses default
        await frame_lib(pg)
        sota = await inspect(pg, 'sota')
        rin = await inspect(pg, 'rin')
        ng2 = await J(pg, "JSON.stringify({hh:SAVE.hh, lib:beaten('mb_lib')})")
        print('ng+', ng, ng2, sota, rin, flush=True)
        p8 = await shot(pg, out, f'{args.label}_ngp_fresh.png')
        await crop_icon(pg, p8, out / f'{args.label}_ngp_fresh_zoom.png' if out else None,
                        '[data-hh=sota] .qmark.hhq', '#wtags .wtag[data-k="dl_ante:hh:sota"]',
                        '#wtags .wtag[data-k="dl_ante:hh:sota"] .tb', '[data-hh=sota]')
        if after:
            ok('NG+ (fresh hh, library still clear): Sota shows only the gold quest marker again', expect_quest(sota), sota)
            ok('NG+: Rin is not spawned until the handheld is obtained again', not rin.get('spawned'), rin)

        # ---- perf: Silent Study room, 1x and 4x ----
        perf = None
        if args.perf or after:
            await set_hh(pg, tip=1, own=1, beat={'sota': 1}, bn=['sota'], unl={'ryo': 1, 'aoi': 1})
            await frame_lib(pg)
            cdp = await ctx.new_cdp_session(pg)
            await cdp.send('Performance.enable')
            p1x = await window_fps(pg, cdp, 4, 1)
            p4x = await window_fps(pg, cdp, 4, 4)
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            perf = {'room': 'dl_ante', '1x': p1x, '4x': p4x, 'label': args.label}
            print('PERF', json.dumps(perf), flush=True)
            if after:
                ok('Silent Study fps at 1x is 55+', (p1x.get('fps') or 0) >= 55, p1x)

        print('ERRS', errs[:8], flush=True)
        failed = [n for n, c in R if not c]
        print('RESULT', json.dumps({'label': args.label, 'pass': sum(1 for _,c in R if c), 'fail': len(failed), 'failed': failed, 'perf': perf}), flush=True)
        await b.close()
        sys.exit(1 if failed else 0)

if __name__ == '__main__':
    asyncio.run(main())
