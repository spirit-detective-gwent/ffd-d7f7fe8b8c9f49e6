#!/workspace/pwenv/bin/python3
"""scene_check: the automated half of docs/SCENE_STANDARD.md. Plays a declared cutscene or world event in a real browser at 390x844, records frames,
sound cues, events, camera and sprite poses, and flags scenes that are still, slide a sprite instead of animating it, miss a declared sound, show upscaled art
in close-ups, run too long, can't be skipped, or leave loops running. Report-only; never edits the game.

  python3 tools/scene_check/scene_check.py --scene pole_takeover_nails      # one declared scene
  python3 tools/scene_check/scene_check.py --refs                          # the 4 reference scenes (must PASS)
  python3 tools/scene_check/scene_check.py --all                           # every declared scene
  python3 tools/scene_check/scene_check.py --self-test                  # GG-276: prove the S4 aspect guard, S14 end_state and S15 banner checks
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
    run = {}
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
    await post_scene(pg, cfg, run, T0)
    sc = await pg.evaluate("()=>({snd:window.__SC.snd, ev:window.__SC.ev})")
    end_anims = await pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming&&a.effect.getComputedTiming().iterations===Infinity).length")
    left = await pg.evaluate("()=>[].map.call(document.querySelectorAll(%s),e=>e.id||e.className).slice(0,6)" % json.dumps(cfg.get('leftover_sel', '#g352,#gkr2V,#gkr2F,#gkr2T,.gkr2sp,.gkbcS,.gkbcFl,.gkbcTint')))
    run.update({'snd': sc['snd'], 'ev': sc['ev'], 'dur_ms': frames[-1]['t'] if frames else 0, 'stop': stop_why, 'anims0': base_anims, 'anims1': end_anims, 'leftover': left})
    return frames, run

READ_STATE = "(function(){try{var v=(%s);return JSON.stringify(v===undefined?null:v)}catch(e){return JSON.stringify({'__error':String(e&&e.message||e)})}})()"
BANNERS = "()=>{try{return window.__SC&&window.__SC.banners?window.__SC.banners():[]}catch(e){return []}}"

async def read_state(pg, js):
    try:
        v = await pg.evaluate("(c)=>{try{return window.__ev ? window.__ev(c) : eval(c)}catch(e){return JSON.stringify({'__error':String(e&&e.message||e)})}}", READ_STATE % js)   # game scope, like sclib.J
        return json.loads(v) if isinstance(v, str) else v
    except Exception as e:
        return {'__error': str(e)[:160]}

async def post_scene(pg, cfg, run, T0):
    """GG-276: right after the scene ends, capture story banners (S15) and, when declared, the end_state (S14); again after the settle;
    then, when end_state.reenter_js is declared, run it and read the state after re-entry."""
    es = cfg.get('end_state') or {}
    settle_ms = int(es.get('settle_ms', 1800))
    snap = {'settle_ms': settle_ms} if es else None
    post = []
    async def grab(label):
        try: ban = await pg.evaluate(BANNERS)
        except Exception: ban = []
        post.append({'label': label, 't': int((time.time() - T0) * 1000), 'ban': ban})
    await grab('right after the end')
    if es: snap['end'] = await read_state(pg, es['js']) if es.get('js') else {'__error': 'end_state.js is not declared'}
    await pg.wait_for_timeout(settle_ms)
    await grab('after the %d ms settle' % settle_ms)
    if es: snap['settle'] = await read_state(pg, es['js'])
    if es and es.get('reenter_js'):
        try:
            await pg.evaluate(READ_STATE % es['reenter_js'])
        except Exception as e:
            snap['reenter'] = {'__error': 'reenter_js failed: ' + str(e)[:140]}
        await pg.wait_for_timeout(int(es.get('reenter_wait_ms', 1500)))
        if 'reenter' not in snap:
            snap['reenter'] = await read_state(pg, es.get('reenter_state_js') or es['js'])
        await grab('after re-entry')
    run['post_banners'] = post
    if snap is not None: run['end_state'] = snap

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

# ---- GG-276 self-test: proves the 3 new checks PASS on clean data and FAIL on each defect ------------------------------------------------
def _st_frames(tmp, n=12, asp=None, ban=None, step=100):
    from PIL import Image as _I
    fdir = os.path.join(tmp, 'frames'); os.makedirs(fdir, exist_ok=True)
    frames = []
    for i in range(n):
        im = _I.new('L', (98, 211), 40 if i % 2 else 200).convert('RGB'); name = '%04d_%06d.jpg' % (i, i * step); im.save(os.path.join(fdir, name))
        s = {'t': i * step, 'sp': [[1, 10 + i * 3, 20, 'p%d' % (i % 3), 10, 20, 40, 60, 'masa']], 'big': [], 'cam': [0, 0, 1], 'dlg': False, 'inb': False, 'skip': False,
             'asp': [list(a) for a in (asp(i) if callable(asp) else (asp or []))], 'ban': list(ban(i) if callable(ban) else (ban or []))}
        frames.append({'t': i * step, 'f': name, 's': s})
    return frames

def self_test():
    import tempfile
    from analysis import analyze
    base_cfg = {'tier': 'ch2', 'title': 'self-test', 'beats': [{'id': 'b1', 'from': 'ev:start', 'min_moving': 0.0, 'reason': 'self-test synthetic frames'}], 'max_ms': 60000}
    results = []
    def case(name, cfg, frames_kw, run_extra, want_fail, needle=None):
        tmp = tempfile.mkdtemp(prefix='sc_selftest_')
        frames = _st_frames(tmp, **frames_kw)
        run = {'snd': [], 'ev': [[0, 'ev:start'], [1100, 'ev:done']], 'stop': 'done', 'anims0': 0, 'anims1': 0, 'leftover': []}
        run.update(run_extra)
        c = dict(base_cfg); c.update(cfg)
        res = analyze(name, c, frames, run, tmp)
        gg = [f for f in res['fail'] if f.startswith(('S4 distorted', 'S14', 'S15', 'distortion_ok', 'no_story_banners'))]
        ok = (bool(gg) == want_fail) and (needle is None or any(needle in f for f in gg))
        results.append(ok)
        print('%-5s %-58s %s' % ('ok' if ok else 'BAD', name, ('FAIL as expected: ' + gg[0][:150]) if gg else ('PASS' if not want_fail else 'no GG-276 failure reported')))
        for x in res.get('exemptions', []):
            if x.get('kind') == 'distortion_ok': print('      EXEMPTION: ' + json.dumps(x))
        return res

    clean_asp = [[1, 'masa', 0.75, 0.75, 'bg-frame'], [2, 'ryo', 0.75, 0.79, 'bg-frame']]
    es_cfg = {'end_state': {'js': 'x', 'expect': {'masa_down': True, 'lift_open': True, 'standing_crew': 0}, 'reenter_js': 'y'}}
    good = {'masa_down': True, 'lift_open': True, 'standing_crew': 0}
    # clean
    case('clean: aspect ok, end_state holds, no banners (new ch2 default)', {}, {'asp': clean_asp},
         {'end_state': {'settle_ms': 1800, 'end': dict(good), 'settle': dict(good), 'reenter': dict(good)}, 'post_banners': [{'label': 'settle', 't': 2900, 'ban': []}]}, False)
    case('clean: end_state holds (no re-entry declared)', {'end_state': {'js': 'x', 'expect': good}}, {},
         {'end_state': {'settle_ms': 1800, 'end': dict(good), 'settle': dict(good)}}, False)
    # (a) end_state snap-back / re-entry mismatch
    case('(a) end_state snap-back after the 1.8 s settle', es_cfg, {},
         {'end_state': {'settle_ms': 1800, 'end': dict(good), 'settle': {'masa_down': False, 'lift_open': False, 'standing_crew': 1}, 'reenter': dict(good)}}, True, 'after the 1800 ms settle')
    case('(a) end_state snap-back right after the scene', es_cfg, {},
         {'end_state': {'settle_ms': 1800, 'end': {'masa_down': False, 'lift_open': True, 'standing_crew': 0}, 'settle': dict(good), 'reenter': dict(good)}}, True, 'right after the scene')
    case('(a) end_state re-entry mismatch (lift closed on revisit)', es_cfg, {},
         {'end_state': {'settle_ms': 1800, 'end': dict(good), 'settle': dict(good), 'reenter': {'masa_down': True, 'lift_open': False, 'standing_crew': 0}}}, True, 'after re-entry')
    case('(a) end_state re-entry state missing', es_cfg, {},
         {'end_state': {'settle_ms': 1800, 'end': dict(good), 'settle': dict(good), 'reenter': None}}, True, 're-entry')
    # (b) distortion
    case('(b) sprite stretched 25% wide (aspect guard)', {}, {'asp': [[1, 'masa', 0.75, 0.9375, 'bg-frame']]}, {}, True, 'S4 distorted sprite: "masa"')
    case('(b) sprite squashed 15% (aspect guard)', {}, {'asp': [[1, 'masa', 0.75, 0.6375, 'img']]}, {}, True, 'S4 distorted sprite')
    case('clean: 8% deviation stays under the 10% limit', {}, {'asp': [[1, 'masa', 0.75, 0.81, 'bg-frame']]}, {}, False)
    case('clean: one-sample 30% glitch is ignored (needs 2 in a row)', {}, {'asp': lambda i: [[1, 'masa', 0.75, 0.975 if i == 5 else 0.75, 'bg-frame']]}, {}, False)
    r = case('clean: declared distortion_ok with a reason is exempt (printed)', {'distortion_ok': [{'who': 'masa', 'reason': 'self-test exemption'}]}, {'asp': [[1, 'masa', 0.75, 0.9375, 'bg-frame']]}, {}, False)
    case('(b) distortion_ok without a reason FAILS', {'distortion_ok': [{'who': 'masa'}]}, {'asp': clean_asp}, {}, True, 'no reason')
    # (c) banners
    case('(c) phone-call banner during the scene (DOM #nsRadio)', {}, {'ban': lambda i: [['#nsRadio', 'FLIP Nails wants you at the booth.']] if 4 <= i <= 7 else []}, {}, True, 'S15 story banner: #nsRadio during')
    case('(c) phone-call banner right after the scene', {}, {}, {'post_banners': [{'label': 'right after the end', 't': 1300, 'ban': [['#nsRadio', 'FLIP Bring the medallion.']]}]}, True, 'after the scene')
    case('(c) radio event logged right after the scene', {}, {}, {'ev': [[0, 'ev:start'], [1100, 'ev:done'], [2400, 'radio:FLIP']]}, True, 'radio:FLIP')
    case('clean: legacy scene without the flag is not judged by S15', {'tier': 'reference'}, {'ban': [['#nsRadio', 'old']]}, {}, False)
    case('clean: scene declaring no_story_banners false is not judged', {'no_story_banners': False}, {'ban': [['#nsRadio', 'x']]}, {}, False)
    case('(c) legacy scene that declares no_story_banners true is judged', {'tier': 'reference', 'no_story_banners': True}, {'ban': [['#nsRadio', 'x']]}, {}, True, 'S15')
    n_ok = sum(results); print('SELF-TEST', 'PASS' if n_ok == len(results) else 'FAIL', '%d/%d cases' % (n_ok, len(results)))
    return 0 if n_ok == len(results) else 1


async def recorder_probe():
    """live check of recorder.js on a synthetic page (no game): a 3:4 image drawn at its own aspect, the same image stretched 25% wide,
    a background spritesheet frame, and a visible #nsRadio banner."""
    import tempfile
    from playwright.async_api import async_playwright
    from PIL import Image as _I
    d = tempfile.mkdtemp(prefix='sc_probe_'); _I.new('RGB', (96, 128), (200, 40, 40)).save(os.path.join(d, 'a.png')); _I.new('RGB', (384, 512), (40, 40, 200)).save(os.path.join(d, 'sheet.png'))
    html = """<!doctype html><html><body style='margin:0'>
    <img class='wsp' data-who='img_ok' src='a.png' style='position:absolute;left:10px;top:10px;width:48px;height:64px'>
    <img class='wsp' data-who='img_stretched' src='a.png' style='position:absolute;left:80px;top:10px;width:60px;height:64px'>
    <div class='wsp' data-who='bg_ok' style='position:absolute;left:160px;top:10px;width:48px;height:64px;background-image:url(sheet.png);background-size:192px 256px'></div>
    <div class='wsp' data-who='bg_stretched' style='position:absolute;left:230px;top:10px;width:48px;height:64px;background-image:url(sheet.png);background-size:240px 256px'></div>
    <div class='wsp lying' data-who='bg_rotated' style='position:absolute;left:300px;top:10px;width:48px;height:64px;background-image:url(sheet.png);background-size:192px 256px;transform:rotate(-90deg)'></div>
    <div id='nsRadio' class='on' style='position:absolute;left:10px;top:300px;width:200px;height:30px;opacity:1'>FLIP Nails wants you at the booth.</div>
    </body></html>"""
    open(os.path.join(d, 'index.html'), 'w').write(html)
    import threading, http.server, functools
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=d)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844})
        await pg.goto('http://127.0.0.1:%d/index.html' % srv.server_address[1]); await pg.wait_for_timeout(500)
        await pg.evaluate(open(os.path.join(HERE, 'recorder.js'), encoding='utf-8').read())
        await pg.evaluate("window.__SC.sample()"); await pg.wait_for_timeout(700)   # first sample starts loading background images
        smp = json.loads(await pg.evaluate("()=>window.__SC.sample()"))
        await b.close()
    srv.shutdown()
    asp = {a[1]: a for a in smp.get('asp', [])}
    exp = {'img_ok': 1.0, 'img_stretched': 1.25, 'bg_ok': 1.0, 'bg_stretched': 1.25, 'bg_rotated': 1.0}
    for who, want in exp.items():
        a = asp.get(who)
        got = (a[3] / a[2]) if a else None
        ok = got is not None and abs(got - want) < 0.02
        if not ok: bad.append(who)
        print('%-5s recorder aspect %-14s drawn/source = %s (want %.2f)' % ('ok' if ok else 'BAD', who, '%.3f' % got if got is not None else 'missing', want))
    ban = smp.get('ban') or []
    ok = any(x[0] == '#nsRadio' for x in ban)
    if not ok: bad.append('banner')
    print('%-5s recorder banner  visible #nsRadio reported: %s' % ('ok' if ok else 'BAD', json.dumps(ban)))
    print('RECORDER PROBE', 'PASS' if not bad else 'FAIL')
    return 1 if bad else 0

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--scene', action='append'); ap.add_argument('--refs', action='store_true'); ap.add_argument('--all', action='store_true')
    ap.add_argument('--site', default=os.path.dirname(os.path.dirname(HERE))); ap.add_argument('--out', default=os.path.join(HERE, 'out')); ap.add_argument('--no-skip', action='store_true'); ap.add_argument('--list', action='store_true'); ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args(); S = load_scenes()['scenes']
    if a.self_test:
        S = load_scenes()['scenes']   # scenes.json must still parse
        rc = self_test()
        # live recorder probe: the injected recorder reports aspect + banners on a synthetic page
        rc2 = await recorder_probe()
        return rc or rc2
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
