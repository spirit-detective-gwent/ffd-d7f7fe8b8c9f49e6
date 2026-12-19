"""masa v3 (Ernest, Dec 18 2026 t4794u): live hard-FAIL guardrail for Masa's dedicated kneel / down art in the post-fight freight-lift scene.
  masa_depot/masa_lift_downed_sprite_unclipped
    plays the Masa fight win -> freight-lift scene in a fresh 390x844 touch browser and samples every rendered Masa pose:
    a) dataset.bmpose is 'kneel' / 'down' (never '*-fallback') and no CSS rotate / rotation matrix is applied while the dedicated art exists
    b) the pose image really loads (naturalWidth > 0) and is the dedicated file (mb2_depot_fig_kneel / mb2_depot_fig_down)
    c) the rendered container (.wpose child, else .wsp) does not clip it: background-size contain and container aspect >= image aspect * 0.98,
       and no clipping ancestor (overflow hidden/clip) cuts the container by more than 2 pct
    d) the drawn body is fully on the 390x844 screen
    FAIL (never WARN) if a pose is never rendered, dedicated art exists but is not used, a rotated fallback shows, or clipping > 2 pct."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path: sys.path.insert(0, HERE)
import bclib as B

SET = "(function(){var S=c2S();S.q=S.q||{};S.q.cq2_s2_depot=1;var e=S.e;e.ns=e.ns||{};e.ns.cl=Object.assign(e.ns.cl||{},{key_cold:1,key_loft:1,key_lift:1,endo:1,kenta:'out',six:1,rag:1});save();return 1})()"
DLG = "(function(){var d=document.getElementById('wdlg');if(!d||!d.classList.contains('on'))return null;var b=d.querySelector('.bt button.hot')||d.querySelector('.bt button');var r=b&&b.getBoundingClientRect();return {t:(d.innerText||'').replace(/\\s+/g,' ').slice(0,80),btn:r&&r.width?[r.x+r.width/2,r.y+r.height/2]:null}})()"
OPTS = "[...document.querySelectorAll('button.bondopt')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.innerText, e.getBoundingClientRect().x+e.getBoundingClientRect().width/2, e.getBoundingClientRect().y+e.getBoundingClientRect().height/2])"
POSE = r"""(function(){var o=[];document.querySelectorAll('[data-bmpose]').forEach(function(el){
 var kind=el.dataset.bmpose; if(kind!=='kneel'&&kind!=='down'&&kind.indexOf('kneel')!==0&&kind.indexOf('down')!==0)return;
 var p=el.querySelector(':scope > b.wpose.bmMasaPose'), c=p||el, cs=getComputedStyle(el), pcs=getComputedStyle(c), ps=p?getComputedStyle(p):null;
 var bg=pcs.backgroundImage||'', m=/url\(["']?([^"')]+)/.exec(bg), url=m?m[1]:null;
 var artKey=kind.indexOf('kneel')===0?'mb2_depot_fig_kneel':'mb2_depot_fig_down', artExists=false;
 try{artExists=!!(typeof IMG!=='undefined'&&IMG[artKey])}catch(e){}
 var r=c.getBoundingClientRect(), clips=[];
 for(var n=c.parentElement;n&&n.nodeType===1;n=n.parentElement){var s=getComputedStyle(n);var ox=s.overflowX,oy=s.overflowY;
  if((ox!=='visible'&&ox!=='')||(oy!=='visible'&&oy!=='')){var q=n.getBoundingClientRect();
   var cutX=Math.max(0,q.left-r.left)+Math.max(0,r.right-q.right), cutY=Math.max(0,q.top-r.top)+Math.max(0,r.bottom-q.bottom);
   if(cutX>0.5||cutY>0.5)clips.push({anc:(n.className||n.id||n.tagName).toString().slice(0,40),ox:ox,oy:oy,cutX:Math.round(cutX*10)/10,cutY:Math.round(cutY*10)/10});}}
 var tf=cs.transform, rot=(cs.rotate&&cs.rotate!=='none')?'rotate:'+cs.rotate:'';
 if(!rot&&tf&&tf!=='none'){var mm=/matrix\(([^)]+)\)/.exec(tf);if(mm){var v=mm[1].split(',').map(Number);if(Math.abs(v[1])>0.01||Math.abs(v[2])>0.01)rot='matrix:'+tf;}}
 if(p&&ps.transform&&ps.transform!=='none'){var m2=/matrix\(([^)]+)\)/.exec(ps.transform);if(m2){var v2=m2[1].split(',').map(Number);if(Math.abs(v2[1])>0.01||Math.abs(v2[2])>0.01)rot=rot||('pose-matrix:'+ps.transform);}}
 o.push({pose:kind,artExists:artExists,hasPose:!!p,posed:el.classList.contains('posed'),url:url,file:url?url.replace(/\?.*$/,'').split('/').pop():null,
  bgs:pcs.backgroundSize,bgp:pcs.backgroundPosition,rot:rot||'none',rect:[r.left,r.top,r.right,r.bottom].map(function(v){return Math.round(v*10)/10}),
  size:[Math.round(r.width*10)/10,Math.round(r.height*10)/10],clips:clips,vw:innerWidth,vh:innerHeight});});
 return JSON.stringify(o)})()"""
NAT = r"""(function(u){return new Promise(function(res){var im=new Image();im.onload=function(){res(JSON.stringify([im.naturalWidth,im.naturalHeight]))};im.onerror=function(){res(JSON.stringify([0,0]))};im.src=u;setTimeout(function(){res(JSON.stringify([im.naturalWidth,im.naturalHeight]))},8000)})})"""

async def taps(pg):
    sk = await pg.evaluate("()=>{var k=[...document.querySelectorAll('#wintro, button, .skip')].find(e=>/^SKIP$/i.test((e.textContent||'').trim())&&e.offsetParent);if(!k)return null;var r=k.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    if sk: await pg.touchscreen.tap(*sk); return
    c = await pg.evaluate(B.GK.TAPS)
    if c: await pg.touchscreen.tap(c[0], c[1])

async def jl(pg, code):
    r = await B.J(pg, code)
    if isinstance(r, str):
        try: return json.loads(r)
        except Exception: return r
    return r

def judge(s, nat):
    """returns list of problems for one sampled pose"""
    bad = []
    kind = 'kneel' if s['pose'].startswith('kneel') else 'down'
    if s['pose'] != kind: bad.append('%s: dataset.bmpose is %r (fallback)' % (kind, s['pose']))
    if s['artExists'] and not s['hasPose']: bad.append('%s: dedicated art exists but no .wpose child is drawn' % kind)
    if s['rot'] != 'none': bad.append('%s: CSS rotation applied (%s)' % (kind, s['rot']))
    nw, nh = nat or (0, 0)
    if not nw or not nh: bad.append('%s: pose image did not load (naturalWidth %s)' % (kind, nw)); return bad
    if s['artExists'] and s['file'] != 'mb2_depot_fig_%s.webp' % kind: bad.append('%s: drawn file is %s, not the dedicated mb2_depot_fig_%s.webp' % (kind, s['file'], kind))
    w, h = s['size']
    ia = nw / float(nh)
    bgs = (s['bgs'] or '').strip()
    if bgs == 'contain':
        if h <= 0 or (w / h) < ia * 0.98: bad.append('%s: container %.1fx%.1f aspect %.3f < image aspect %.3f * 0.98 (clipped)' % (kind, w, h, w / h if h else 0, ia))
    else:
        # background-size auto 100% (or explicit px): image drawn at container height; drawn width = h * aspect
        try:
            parts = bgs.split()
            if len(parts) == 2 and parts[1].endswith('px'): dh = float(parts[1][:-2])
            elif len(parts) == 2 and parts[1].endswith('%'): dh = h * float(parts[1][:-1]) / 100
            else: dh = h
            if len(parts) == 2 and parts[0].endswith('px'): dw = float(parts[0][:-2])
            else: dw = dh * ia
        except Exception:
            dw = h * ia
        if w < dw * 0.98: bad.append('%s: rendered width %.1f < drawn image width %.1f * 0.98 (background-size %s clips it)' % (kind, w, dw, bgs))
    for c in s['clips']:
        if c['cutX'] > w * 0.02 or c['cutY'] > h * 0.02: bad.append('%s: ancestor %s (overflow %s/%s) cuts %.1fx%.1f px' % (kind, c['anc'], c['ox'], c['oy'], c['cutX'], c['cutY']))
    r = s['rect']
    if r[0] < -1 or r[1] < -1 or r[2] > s['vw'] + 1 or r[3] > s['vh'] + 1: bad.append('%s: pose container %s runs off the %sx%s screen' % (kind, r, s['vw'], s['vh']))
    return bad

async def run(site, outd=None):
    from playwright.async_api import async_playwright
    errs = []; samples = {}; shots = {}
    import time as _tm; T0 = _tm.time()
    async with async_playwright() as p:
        srv, b, ctx, pg = await B.boot_ch2(p, site, errs)
        pg.on('response', lambda r: errs.append('HTTP%d:' % r.status + r.url[-80:]) if r.status >= 400 else None)
        await B.J(pg, SET); await B.J(pg, "SAVE.hp=30; SAVE.sp=10; 1")
        await B.J(pg, "c2Go('dant',[480,650,3]); if(typeof c2Pop==='function') c2Pop(); 1")
        await pg.wait_for_timeout(2000); await B.skipall(pg, 4); await B.J(pg, B.HUSH)
        await B.J(pg, "c2Go('dshut',[800,980,3]); if(typeof c2Pop==='function') c2Pop(); 1")
        for j in range(60):
            await pg.wait_for_timeout(600)
            if await B.J(pg, "!!ST.inGame"): break
            await taps(pg)
        await pg.wait_for_timeout(3000)
        await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(B.GK.END) + " + ')(' + w + ')')", 'true')
        chose = False; choice_seen_at = None
        for i in range(1800):
            if _tm.time() - T0 > 400: break
            await pg.wait_for_timeout(50)
            if await B.J(pg, "!!ST.inGame"): continue
            for s in (await jl(pg, POSE)) or []:
                k = s['pose']
                samples.setdefault(k, []).append(s)
                if outd and k in ('kneel', 'down') and k not in shots and len(samples[k]) >= 4:
                    fp = os.path.join(outd, 'masa_pose_%s.png' % k); await pg.screenshot(path=fp); shots[k] = fp
            opts = await jl(pg, OPTS)
            if isinstance(opts, list) and opts:
                pick = [o for o in opts if 'brake wheel' in o[0]]
                if pick:
                    await pg.wait_for_timeout(700)
                    opts2 = await jl(pg, OPTS)
                    pick = [o for o in (opts2 or []) if 'brake wheel' in o[0]] or pick
                    await pg.evaluate("()=>{var o=[...document.querySelectorAll('button.bondopt')].filter(e=>e.getBoundingClientRect().width&&/brake wheel/.test(e.innerText))[0];if(o)o.click()}"); chose = True
                    await pg.wait_for_timeout(1500)
                    if not await jl(pg, OPTS): break
                    await pg.evaluate("()=>{var o=[...document.querySelectorAll('button.bondopt')].filter(e=>e.getBoundingClientRect().width&&/brake wheel/.test(e.innerText))[0];if(o)o.click()}"); break
            d = await jl(pg, DLG)
            if isinstance(d, dict) and d.get('btn'):
                await pg.wait_for_timeout(600); dd = await jl(pg, DLG)
                if isinstance(dd, dict) and dd.get('btn') and str(await B.J(pg, "[...document.querySelectorAll('button.bondopt')].filter(e=>e.getBoundingClientRect().width).length")) in ('0', 'None'):
                    await pg.evaluate("()=>{var d=document.getElementById('wdlg');var b=d&&(d.querySelector('.bt button.hot')||d.querySelector('.bt button'));if(b)b.click()}")
                continue
            if not d: await taps(pg)
        # keep sampling through the choice outcome so the down pose is seen after the brake too
        for i in range(160):
            await pg.wait_for_timeout(50)
            for s in (await jl(pg, POSE)) or []:
                samples.setdefault(s['pose'], []).append(s)
            if not await B.J(pg, "document.body.classList.contains('bmon')") and i > 40: break
            d = await jl(pg, DLG)
            if isinstance(d, dict) and d.get('btn') and i % 12 == 0: await pg.evaluate("()=>{var d=document.getElementById('wdlg');var b=d&&(d.querySelector('.bt button.hot')||d.querySelector('.bt button'));if(b)b.click()}")
        nat = {}
        for k, lst in samples.items():
            u = next((s['url'] for s in lst if s['url']), None)
            if u:
                r = await pg.evaluate("(u)=>window.__ev('(' + " + json.dumps(NAT) + " + ')(' + JSON.stringify(u) + ')')", u)
                # NAT returns a promise; evaluate through __ev may not await. Load directly instead.
                try: nat[k] = await pg.evaluate("(u)=>new Promise(function(res){var im=new Image();im.onload=function(){res([im.naturalWidth,im.naturalHeight])};im.onerror=function(){res([0,0])};im.src=u})", u)
                except Exception: nat[k] = [0, 0]
        await b.close(); srv.shutdown()
    problems = []; info = {'chose_balanced': chose, 'poses_seen': {k: len(v) for k, v in samples.items()}, 'http_errors': errs[:4], 'shots': shots}
    for kind in ('kneel', 'down'):
        lst = [s for k, v in samples.items() if k.startswith(kind) for s in v]
        if not lst: problems.append('%s: Masa %s pose never rendered in the post-fight lift scene' % (kind, kind)); continue
        probs = []
        for s in lst:
            kk = s['pose']
            probs += judge(s, nat.get(kk))
        probs = sorted(set(probs))
        problems += probs
        s0 = lst[len(lst) // 2]
        info[kind] = {'samples': len(lst), 'bmpose': sorted(set(s['pose'] for s in lst)), 'file': sorted(set(str(s['file']) for s in lst)), 'natural': nat.get(lst[0]['pose']),
                      'container': s0['size'], 'background_size': s0['bgs'], 'wpose_child': s0['hasPose'], 'rotate': sorted(set(s['rot'] for s in lst)), 'problems': probs or 'none'}
    bad_http = [e for e in errs if 'mb2_depot_fig' in e]
    if bad_http: problems.append('Masa pose art failed to load: %s' % bad_http[:2])
    info['problems'] = problems or 'none'
    return ('FAIL' if problems else 'PASS'), info

if __name__ == '__main__':
    import asyncio
    site = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(HERE, '..', '..'))
    print(json.dumps(asyncio.run(run(site, sys.argv[2] if len(sys.argv) > 2 else None)), indent=1))
