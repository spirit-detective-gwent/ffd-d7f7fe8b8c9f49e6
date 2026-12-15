#!/workspace/pwenv/bin/python3
"""scene_check: the automated half of docs/SCENE_STANDARD.md. Plays a declared cutscene or world event in a real browser at 390x844, records frames,
sound cues, events, camera and sprite poses, and flags scenes that are still, slide a sprite instead of animating it, miss a declared sound, show upscaled art
in close-ups, run too long, can't be skipped, or leave loops running. Report-only; never edits the game.

  python3 tools/scene_check/scene_check.py --scene pole_takeover_nails      # one declared scene
  python3 tools/scene_check/scene_check.py --refs                          # the 4 reference scenes (must PASS)
  python3 tools/scene_check/scene_check.py --all                           # every declared scene
  options: --site DIR (folder with index.html + assets; default the worktree root)  --out DIR  --no-skip (skip the second, skip-test run)  --list
"""
import argparse, asyncio, io, json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sclib import *
import setups as SU
from analysis import analyze
from playwright.async_api import async_playwright

def load_scenes(): return json.load(open(os.path.join(HERE, 'scenes.json'), encoding='utf-8'))

async def record(pg, cfg, start, outdir, keep=True):
    """start the scene and record until it is done. returns (frames, run) ; frames = [{t, jpg, s}] run = {sounds, events, ...}"""
    os.makedirs(outdir, exist_ok=True); fdir = os.path.join(outdir, 'frames'); os.makedirs(fdir, exist_ok=True)
    for f in os.listdir(fdir): os.remove(os.path.join(fdir, f))
    await J(pg, open(os.path.join(HERE, 'recorder.js'), encoding='utf-8').read()); await pg.evaluate("window.__SC.reset()")
    base_anims = await pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming().iterations===Infinity).length")
    await start(); T0 = time.time(); frames = []; i = 0; dlg_since = None; dlg_txt = ''; done_at = None; last_ev = 0; battle_at = None; sting_since = None
    max_ms = cfg.get('max_ms', 60000) * 1.8; read_ms = cfg.get('read_ms', 1500); done_ev = re.compile(cfg['done_ev']) if cfg.get('done_ev') else None
    stop_why = 'timeout'; skip_probe = None
    while True:
        tq = time.time()
        buf = await pg.screenshot(type='jpeg', quality=82)
        s = json.loads(await pg.evaluate("()=>window.__SC.sample()")); dt = (time.time() - tq) * 1000
        s['t'] = int((time.time() - T0) * 1000 - dt / 2)
        name = '%04d_%06d.jpg' % (i, s['t']); open(os.path.join(fdir, name), 'wb').write(buf); frames.append({'t': s['t'], 'f': name, 's': s}); i += 1
        el = s['t']
        # ---- driver: read the line for read_ms, then tap Next. Bond cards are answered by the setup's test hook (FFF_BOND). Never taps Skip.
        if s['dlg']:
            txt = await pg.evaluate("()=>{var d=document.querySelector('#wdlg.on');return d?d.innerText.slice(0,160):''}")
            if txt != dlg_txt: dlg_txt = txt; dlg_since = el
            elif dlg_since is not None and el - dlg_since >= read_ms:
                c = await pg.evaluate(NEXT)
                if c: await pg.touchscreen.tap(c[0], c[1]); dlg_since = el
        else: dlg_txt = ''; dlg_since = None
        # a street-cleared / quest sting that pops over the scene is tapped away after it has been on screen 2.5 s (the scene is waiting behind it)
        if await pg.evaluate("()=>!!document.getElementById('nqsting')"):
            if sting_since is None: sting_since = el
            elif el - sting_since > 2500: await pg.touchscreen.tap(195, 420); sting_since = el
        else: sting_since = None
        if s['inb'] and cfg.get('battle') == 'win' :
            if battle_at is None: battle_at = el
            elif el - battle_at > 1500: await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(END) + " + ')(' + w + ')')", 'true'); battle_at = None
        # ---- done?
        evs = await pg.evaluate("()=>window.__SC.ev.slice(-80)")
        if done_ev and any(done_ev.search(e[1]) for e in evs): done_at = done_at or el
        elif cfg.get('done_js') and await J(pg, cfg['done_js']) is True: done_at = done_at or el
        elif cfg.get('done_inb') and s['inb']: done_at = done_at or el
        if done_at is not None and el - done_at >= cfg.get('done_pad_ms', 900): stop_why = 'done'; break
        if el > max_ms: break
    sc = await pg.evaluate("()=>({snd:window.__SC.snd, ev:window.__SC.ev})")
    await pg.wait_for_timeout(1800)
    end_anims = await pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming().iterations===Infinity).length")
    left = await pg.evaluate("()=>[].map.call(document.querySelectorAll(%s),e=>e.id||e.className).slice(0,6)" % json.dumps(cfg.get('leftover_sel', '#g352,#gkr2V,#gkr2F,#gkr2T,.gkr2sp,.gkbcS,.gkbcFl,.gkbcTint')))
    return frames, {'snd': sc['snd'], 'ev': sc['ev'], 'dur_ms': frames[-1]['t'] if frames else 0, 'stop': stop_why, 'anims0': base_anims, 'anims1': end_anims, 'leftover': left}

async def skip_test(p, site, cfg, errs):
    """second run: start the scene again, wait skip.after_ms, tap Skip / the screen, and measure how long until it is done"""
    sk = cfg.get('skip') or {}
    a2 = dict(cfg.get('args', {})); a2.update(sk.get('args', {}))   # skip.args: e.g. {'seen': 1} tests the second view of a scene that is only skippable after the first
    srv, b, ctx, pg, start = await getattr(SU, cfg['setup'])(p, site, errs, a2)
    try:
        await J(pg, open(os.path.join(HERE, 'recorder.js'), encoding='utf-8').read()); await pg.evaluate("window.__SC.reset()")
        await start(); t0 = time.time(); de = sk.get('end_ev') or cfg.get('done_ev'); done_ev = re.compile(de) if de else None   # skip.end_ev: the part the Skip control ends (e.g. the drain show inside a longer scene)
        we = re.compile(sk['wait_ev']) if sk.get('wait_ev') else None   # skip.wait_ev: read through dialogue until this event (the skippable part has started), then wait after_ms
        while we and (time.time() - t0) < 90:
            if any(we.search(e[1]) for e in await pg.evaluate("window.__SC.ev.slice(-200)")): break
            c = await pg.evaluate(NEXT)
            if c: await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(sk.get('after_ms', 2500))
        found = None
        for k in range(8):
            found = await pg.evaluate("window.__SC.sample()"); found = json.loads(found)['skip']
            if found: break
            await pg.wait_for_timeout(300)
        res = {'offered': bool(found), 'ended_ms': None}
        if found:
            c = await pg.evaluate(SKIPBTN)
            if not c: c = [195, 420]
            tt = time.time(); await pg.touchscreen.tap(*c)
            for k in range(60):
                await pg.wait_for_timeout(100)
                evs = await pg.evaluate("window.__SC.ev.slice(-80)")
                if (done_ev and any(done_ev.search(e[1]) for e in evs)) or (not done_ev and not await J(pg, "!!(W.cut||W.c2busy||document.getElementById('g352'))")):
                    res['ended_ms'] = int((time.time() - tt) * 1000); break
        return res
    finally:
        await b.close(); srv.shutdown()

async def run_one(p, site, sid, cfg, out, do_skip=True):
    errs = []; t_all = time.time(); L('==== scene', sid)
    srv, b, ctx, pg, start = await getattr(SU, cfg['setup'])(p, site, errs, cfg.get('args', {}))
    try:
        frames, run = await record(pg, cfg, start, os.path.join(out, sid))
    finally:
        await b.close(); srv.shutdown()
    res = analyze(sid, cfg, frames, run, os.path.join(out, sid))
    if do_skip and (cfg.get('skip') or {}).get('how', 'tap') != 'none':
        try: res['skip_run'] = await skip_test(p, site, cfg, errs)
        except Exception as e: res['skip_run'] = {'error': str(e)[:200]}
        from analysis import judge_skip
        judge_skip(cfg, res)
    res['console_errors'] = [e for e in errs if 'favicon' not in e][:6]; res['wall_s'] = int(time.time() - t_all)
    json.dump(res, open(os.path.join(out, sid, 'result.json'), 'w'), indent=1)
    return res

def report(results, out):
    L_ = ['# scene_check report', '', 'Generated ' + time.strftime('%Y-%m-%d %H:%M:%S %Z'), '']
    L_.append('| scene | tier | verdict | length | failures |'); L_.append('|---|---|---|---|---|')
    for r in results: L_.append('| %s | %s | **%s** | %.1f s | %s |' % (r['id'], r['tier'], r['verdict'], r['dur_ms'] / 1000, '; '.join(r['fail']) or '-'))
    for r in results:
        L_ += ['', '## ' + r['id'] + ' (' + r['verdict'] + ')', '', r.get('title', '')]
        for k in ('fail', 'warn'):
            for x in r[k]: L_.append('- %s: %s' % (k.upper(), x))
        for x in r.get('exemptions', []): L_.append('- EXEMPTION: ' + json.dumps(x))
        L_.append('- metrics: ' + json.dumps(r['metrics']))
        L_.append('- beats: ' + json.dumps(r['beats']))
    open(os.path.join(out, 'report.md'), 'w').write('\n'.join(L_) + '\n')

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--scene', action='append'); ap.add_argument('--refs', action='store_true'); ap.add_argument('--all', action='store_true')
    ap.add_argument('--site', default=os.path.dirname(os.path.dirname(HERE))); ap.add_argument('--out', default=os.path.join(HERE, 'out')); ap.add_argument('--no-skip', action='store_true'); ap.add_argument('--list', action='store_true')
    a = ap.parse_args(); S = load_scenes()['scenes']
    if a.list:
        for k, v in S.items(): print(k, v['tier'], v.get('title', ''))
        return 0
    ids = a.scene or [k for k, v in S.items() if a.all or (a.refs and v['tier'].startswith('reference'))]
    if not ids: ap.error('pick --scene ID, --refs or --all')
    os.makedirs(a.out, exist_ok=True); results = []
    async with async_playwright() as p:
        for sid in ids:
            try: results.append(await run_one(p, a.site, sid, S[sid], a.out, not a.no_skip))
            except Exception as e:
                import traceback; traceback.print_exc()
                results.append({'id': sid, 'tier': S[sid]['tier'], 'verdict': 'ERROR', 'fail': ['harness error: ' + str(e)[:200]], 'warn': [], 'dur_ms': 0, 'metrics': {}, 'beats': []})
    report(results, a.out)
    for r in results: print('%-26s %-5s %s' % (r['id'], r['verdict'], '; '.join(r['fail']) or 'ok'))
    return 1 if any(r['verdict'] in ('FAIL', 'ERROR') for r in results) else 0

if __name__ == '__main__': sys.exit(asyncio.run(main()))
