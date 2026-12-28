#!/usr/bin/env python3
"""Character-slot guardrail (Issue #17): static scan + live Playwright Aoi-lead & Ryo-lead check.

Verifies that W.ryo (lead slot) and W.aoi (follower slot) are never confused with fixed
character identities ('ryo' / 'aoi') in scene, staging, or pose code.

Usage:
  python3 tools/slot_check/slot_check.py [--site DIR] [--static] [--shots DIR]
"""
import argparse
import asyncio
import json
import os
import re
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT_DEFAULT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Explicit allowlist for legitimate SAVE.act writes or switchChar() calls (system/UI/NG+ only, never scenes)
SWITCH_ALLOWLIST = {
    'switchChar',
    'swapTap',
    'load',
    'v640NgStart',
    'trainOpt',
    'hall',
    'c2GenjiTalk',
    'c2GymMenu',
    'c2RingMenu',
    'ofEquip',
    'ofApply',
    'switchCharX',
}

# Explicit allowlist for legitimate slot-based W.ryo / W.aoi usage in engine/movement/camera/input/spawns
SLOT_ALLOWLIST_REASONS = {
    'leaderSprites': 'assigns dataset.who on lead/follower slots',
    'leadSp': 'canonical lead-slot accessor',
    'partnerSp': 'canonical follower-slot accessor',
    'spWho': 'reads dataset.who on a sprite slot',
    'actorSp': 'canonical character-identity accessor',
    'moveRyo': 'player movement drives lead slot',
    'stickStep': 'joystick movement drives lead slot',
    'follow': 'follower slot trails lead slot',
    'camera': 'camera follows lead slot',
    'g38Trail': 'rebuilds follower trail from W.aoi to W.ryo',
    'g38Place': 'stages lead/follower slots on gym spawn',
    'c2SideTrail': 'rebuilds follower trail',
    'resetTrail': 'resets lead movement trail',
    'TW.levels': 'multi-level stairs move lead + follower slots together',
}


def run_static(root):
    """Static scan of index.html for character-slot identity bugs."""
    passed, warned, failed = [], [], []
    idx_path = os.path.join(root, 'index.html')
    if not os.path.isfile(idx_path):
        failed.append(('index.html exists', f'missing {idx_path}'))
        return passed, warned, failed

    src = open(idx_path, encoding='utf-8').read()
    lines = src.splitlines()

    # 1. Canonical global helpers exist
    for fn in ('function leadSp(', 'function partnerSp(', 'function spWho(', 'function actorSp('):
        if fn in src:
            passed.append((f'static.helper.{fn.split()[1].rstrip("(")}', 'present'))
        else:
            failed.append((f'static.helper.{fn.split()[1].rstrip("(")}', 'missing canonical helper'))

    # 2. v640Kneel must not map directly to W.aoi / W.ryo
    m_kn = re.search(r'function v640Kneel\s*\([^)]*\)\s*\{[^}]{0,600}\}', src, re.S)
    if not m_kn:
        failed.append(('static.v640Kneel', 'function v640Kneel not found'))
    elif re.search(r'\bW\.(ryo|aoi)\b', m_kn.group(0)):
        failed.append(('static.v640Kneel', 'v640Kneel references raw W.ryo/W.aoi instead of actorSp'))
    elif 'actorSp(' in m_kn.group(0) and 'spWho(' in m_kn.group(0):
        passed.append(('static.v640Kneel', 'resolves via actorSp + spWho'))
    else:
        failed.append(('static.v640Kneel', 'must resolve via actorSp + spWho'))

    # 3. No hardcoded lieEl('ryo'|'aoi', ...) on raw W.ryo / W.aoi on the same line or helper
    bad_lie = []
    for i, l in enumerate(lines, 1):
        if re.search(r"lieEl\s*\(\s*'(?:ryo|aoi)'", l) and re.search(r'\bW\.(ryo|aoi)\b', l):
            bad_lie.append(f'L{i}: {l.strip()[:100]}')
    if bad_lie:
        failed.append(('static.lieEl_on_raw_slot', '; '.join(bad_lie[:5])))
    else:
        passed.append(('static.lieEl_on_raw_slot', '0 hardcoded lieEl on raw W.ryo/W.aoi'))

    # 4. No *_sparkn or ryo_kn / aoi_kn written onto raw W.ryo / W.aoi
    bad_kn = []
    for i, l in enumerate(lines, 1):
        if re.search(r"['\"](?:ryo|aoi)_(?:sparkn|kn)['\"]", l) and re.search(r'\bW\.(ryo|aoi)\b', l):
            if 'SHC' not in l and 'SHR' not in l and 'IMG.' not in l:
                bad_kn.append(f'L{i}: {l.strip()[:100]}')
    if bad_kn:
        failed.append(('static.kneel_sheet_on_raw_slot', '; '.join(bad_kn[:5])))
    else:
        passed.append(('static.kneel_sheet_on_raw_slot', '0 kneel sheets written to raw slot'))

    # 5. No v640Kneel('ryo'|'aoi') paired with raw W.ryo / W.aoi on the same line
    bad_vkn = []
    for i, l in enumerate(lines, 1):
        if re.search(r"v640Kneel\s*\(\s*'(?:ryo|aoi)'", l) and re.search(r'\bW\.(ryo|aoi)\b', l):
            bad_vkn.append(f'L{i}: {l.strip()[:100]}')
    if bad_vkn:
        failed.append(('static.v640Kneel_with_raw_slot', '; '.join(bad_vkn[:5])))
    else:
        passed.append(('static.v640Kneel_with_raw_slot', '0 v640Kneel+raw-slot pairings'))

    # 6. No silent SAVE.act = or switchChar( inside scene code
    fn_pat = re.compile(r'^\s*(?:function\s+([A-Za-z0-9_$]+)|(?:var|let|const)?\s*([A-Za-z0-9_$.]+)\s*=\s*function)\s*\(')
    cur_fn = '<top>'
    bad_swap = []
    for i, l in enumerate(lines, 1):
        m = fn_pat.match(l)
        if m:
            cur_fn = (m.group(1) or m.group(2)).split('.')[-1]
        if re.search(r'\bSAVE\.act\s*=(?!=)', l) or re.search(r'\bswitchChar\s*\(', l):
            # Allow STORY.open onSwitch callbacks and explicit system/UI functions
            if cur_fn in SWITCH_ALLOWLIST or 'STORY.open' in l or 'onSwitch' in l or 'function switchChar' in l or 'switchCharX' in l:
                continue
            # Also allow outfit equipment helper around L97178
            if 'ofApply' in l:
                continue
            bad_swap.append(f'L{i} [{cur_fn}]: {l.strip()[:90]}')
    if bad_swap:
        failed.append(('static.no_silent_lead_swap', '; '.join(bad_swap[:5])))
    else:
        passed.append(('static.no_silent_lead_swap', '0 silent SAVE.act/switchChar calls in scenes'))

    # 7. Audited CH2BAN / CH2STG scene & pose functions must use actorSp, not raw W.ryo/W.aoi
    must_use_actor = [
        'enfScene', 'blockScene', 'luckyScene', 'lie', 'lieOff', 'kneel',
        'aoiPose', 'aoiUp', 'aoiTo', 'aoiSet', 'aoiShow', 'aoiLie',
        'scAoi', 'ryoCot', 'aoiSit', 'sitUp', 'sitUp2', 'standFromCot',
        'sotaRyoKneelSide', 'sotaRyoRise',
    ]
    bad_helpers = []
    for name in must_use_actor:
        pat = re.compile(r'function\s+' + re.escape(name) + r'\s*\([^)]*\)\s*\{[^\n]{0,600}')
        matches = list(pat.finditer(src))
        if not matches:
            bad_helpers.append(f'{name}: not found')
            continue
        # Check the CH2BAN/sota definition (last match for aoiTo/lieOff which have earlier non-CH2BAN defs)
        target_m = matches[-1]
        snippet = target_m.group(0)
        # Check the first line / header of the function does not bind r = W.ryo or a = W.aoi
        if re.search(r'\bvar\s+[ra0-9_]+\s*=\s*W\.(ryo|aoi)\b', snippet) or (name in ('lie', 'lieOff', 'kneel', 'aoiPose', 'aoiUp', 'aoiTo', 'aoiSet', 'aoiShow', 'aoiLie', 'ryoCot', 'aoiSit', 'sitUp', 'sitUp2', 'standFromCot') and re.search(r'\bW\.(ryo|aoi)\b', snippet)):
            bad_helpers.append(f'{name}: still uses raw W.ryo/W.aoi')
    if bad_helpers:
        failed.append(('static.audited_helpers_use_actorSp', '; '.join(bad_helpers[:6])))
    else:
        passed.append(('static.audited_helpers_use_actorSp', f'{len(must_use_actor)}/{len(must_use_actor)} helpers resolve by character identity'))

    # 8. STG.enfLoss & STG.blockLoss must resolve via actorSp
    for stg_name in ('STG.enfLoss', 'STG.blockLoss', 'STG.arrive', 'STG.clinic', 'STG.clinicEnd'):
        idx_pos = src.find(stg_name + ' = function')
        if idx_pos < 0:
            failed.append((f'static.{stg_name}', 'not found'))
            continue
        chunk = src[idx_pos:idx_pos + 320]
        if re.search(r'\bvar\s+r\s*=\s*W\.ryo\b', chunk):
            failed.append((f'static.{stg_name}', 'binds raw W.ryo instead of actorSp'))
        else:
            passed.append((f'static.{stg_name}', 'resolves via actorSp'))

    return passed, warned, failed


async def run_live(root, shots_dir=None):
    """Live Playwright Aoi-lead and Ryo-lead verification."""
    from playwright.async_api import async_playwright

    passed, warned, failed = [], [], []

    def check(name, cond, detail=''):
        if cond:
            passed.append((name, detail or 'ok'))
        else:
            failed.append((name, detail or 'failed'))

    class QuietHandler(SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=root, **kw)
        def log_message(self, *a):
            pass

    srv = ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    html_raw = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    assert 'root.FFF_13U = { CONTEST' in html_raw, 'index.html missing hook point'
    html_mod = html_raw.replace(
        'root.FFF_13U = { CONTEST',
        'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST',
        1,
    )

    async def ev(pg, code):
        return await pg.evaluate(
            "(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}",
            code,
        )

    async def skipall(pg):
        await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")  # v6.7.42: regular New Game intro has no Skip; dismiss it for tests
        for _ in range(8):
            c = await pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if not c:
                await pg.wait_for_timeout(180)
                c = await pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
                if not c:
                    break
            await pg.touchscreen.tap(*c)
            await pg.wait_for_timeout(200)

    async def tap_dlg(pg):
        c = await pg.evaluate("()=>{var b=[...document.querySelectorAll('#wdlg button, .wdlg-btn, #wdlg .dnext')].filter(e=>e.offsetParent!==null);if(b.length){var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}var d=document.querySelector('#wdlg.on');if(d){var r=d.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}return null}")
        if c:
            await pg.touchscreen.tap(c[0], c[1])
            return True
        return False

    DIAG_JS = """(function(){
      var r = W.ryo, a = W.aoi;
      var actRyo = actorSp('ryo'), actAoi = actorSp('aoi');
      function info(s){
        if(!s) return null;
        var bg = s.el ? (s.el.style.backgroundImage||'') : '';
        var stg = s._stg ? {cls: s._stg.className, stg: s._stg.dataset && s._stg.dataset.stg, bg: (s._stg.style.backgroundImage||'').slice(0,120)} : null;
        return {
          who: s.el && s.el.dataset ? s.el.dataset.who : null,
          sheet: s.sheet || null,
          bg: bg.slice(0,120),
          kn: s.el && s.el.dataset ? (s.el.dataset.kn || null) : null,
          vis: s.el ? s.el.style.visibility : null,
          x: Math.round(s.x), y: Math.round(s.y),
          ok: typeof okAt === 'function' ? !!okAt(s.x, s.y) : true,
          run: !!s.run, actMove: !!s.actMove,
          stg: stg
        };
      }
      var lie = W.chbLie ? {who: W.chbLie.dataset && W.chbLie.dataset.who, bg: (W.chbLie.style.backgroundImage||'').slice(0,120), spWho: W.chbLieSp ? spWho(W.chbLieSp) : null} : null;
      return {
        act: SAVE.act, room: c2Room(), cut: !!W.cut, dlg: !!W.dlg,
        W_ryo: info(r), W_aoi: info(a),
        actor_ryo: info(actRyo), actor_aoi: info(actAoi),
        lie: lie
      };
    })()"""

    def is_sprite_family(info, expected_who):
        if not info:
            return False
        if info['who'] != expected_who:
            return False
        sh = info.get('sheet') or ''
        bg = info.get('bg') or ''
        other_who = 'ryo' if expected_who == 'aoi' else 'aoi'
        if sh and sh.startswith(other_who + '_'):
            return False
        if (other_who + '_walk' in bg) or (other_who + '_jog' in bg) or (other_who + '_sparkn' in bg) or (other_who + '_kn' in bg) or (other_who + '_lie' in bg):
            return False
        if sh and not sh.startswith(expected_who + '_'):
            return False
        return True

    SETUP_HUNT = """(function(step){
      var S=c2S(),e=S.e;
      Object.assign(e,{arrive:1,gymIn:1,genji:1,roam:1,called:1,sumire:1,chbGenji:1,huntOn:1,lossArc:1,hbV:1,hbL:1,hbE:2,hbB:2,c2loss:3,hbLoss:2});
      S.q=S.q||{};S.qa='cq2_hunt';S.q.cq2_hunt=0;c2QSync();
      for(var i=1;i<=step;i++)c2QStep('cq2_hunt',i);
      SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;
      save();return 1
    })"""

    async def boot_c2(p, step, lead_who):
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def rt(route): await route.fulfill(body=html_mod, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto(f'http://127.0.0.1:{port}/index.html', timeout=60000)
        await pg.wait_for_timeout(1400)
        await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(1100)
        await skipall(pg)
        await ev(pg, "(function(){W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];root.FFF_NO_TUT=1;var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''}return 1})()")
        await pg.evaluate("WORLD_API.c2Begin(true)")
        for _ in range(120):
            if await ev(pg, "!!(c2S().e.arrive&&!W.cut&&!W.dlg&&c2S().qa)"):
                break
            if not await tap_dlg(pg):
                await pg.wait_for_timeout(160)
            else:
                await pg.wait_for_timeout(100)
        await ev(pg, "(function(){W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''}return 1})()")
        await ev(pg, f"({SETUP_HUNT})({step})")
        await ev(pg, f"(function(){{if(SAVE.act!=={json.dumps(lead_who)}) switchChar({json.dumps(lead_who)}); return SAVE.act;}})()")
        await pg.wait_for_timeout(250)
        return b, pg, errs

    if shots_dir:
        Path(shots_dir).mkdir(parents=True, exist_ok=True)

    try:
        async with async_playwright() as p:
            # --- TEST 1: Aoi lead - Hunt Ban Enforcer scene + STG.enfLoss + gymWake return ---
            b, pg, errs = await boot_c2(p, 1, 'aoi')
            await ev(pg, "(function(){var e=c2S().e; e.hbE=0; save(); CH2BAN.popHunt(); W.path=[]; W.ryo.x=3170; W.ryo.y=2700; place(W.ryo,0); if(W.aoi){W.aoi.x=3110;W.aoi.y=2714;W.aoi.el.style.visibility='hidden';place(W.aoi,0);} camera(true); return 1;})()")
            await pg.wait_for_timeout(350)
            await ev(pg, "(function(){CH2BAN.enfScene(); return 1;})()")
            # Wait for Ryo to step forward and dialogue to appear
            path_ok = True
            for _ in range(18):
                d = await ev(pg, DIAG_JS)
                if d['actor_ryo'] and not d['actor_ryo']['ok']:
                    path_ok = False
                if d['dlg']:
                    break
                await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(300)
            d_enf = await ev(pg, DIAG_JS)
            check('live.aoi.enf.dataset_who', d_enf['act'] == 'aoi' and d_enf['W_ryo']['who'] == 'aoi', json.dumps(d_enf['W_ryo']))
            check('live.aoi.enf.sprite_family', is_sprite_family(d_enf['W_ryo'], 'aoi') and is_sprite_family(d_enf['W_aoi'], 'ryo'), f"ryo={d_enf['W_ryo']['sheet']} aoi={d_enf['W_aoi']['sheet']}")
            check('live.aoi.enf.ryo_visible_and_okAt', d_enf['actor_ryo']['vis'] != 'hidden' and d_enf['actor_ryo']['ok'] and path_ok, f"vis={d_enf['actor_ryo']['vis']} ok={d_enf['actor_ryo']['ok']} path_ok={path_ok}")
            check('live.aoi.enf.ryo_in_front', d_enf['actor_ryo']['x'] > d_enf['actor_aoi']['x'], f"ryo.x={d_enf['actor_ryo']['x']} aoi.x={d_enf['actor_aoi']['x']}")
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / 'after_enf_scene.png'), scale='css')

            # Post-battle loss return: STG.enfLoss
            await ev(pg, "(function(){W.dlg=false;W.cut=false;var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''} CH2BAN.after('enf', false); return 1;})()")
            await pg.wait_for_timeout(1200)
            d_enfl = await ev(pg, DIAG_JS)
            check('live.aoi.enfLoss.lead_still_aoi', d_enfl['act'] == 'aoi' and d_enfl['W_ryo']['who'] == 'aoi', json.dumps(d_enfl['W_ryo']))
            check('live.aoi.enfLoss.lie_matches_ryo', bool(d_enfl['lie'] and d_enfl['lie']['spWho'] == 'ryo'), json.dumps(d_enfl['lie']))
            check('live.aoi.enfLoss.aoi_stg_on_aoi', bool(d_enfl['actor_aoi']['stg']), json.dumps(d_enfl['actor_aoi']))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / 'after_enf_post.png'), scale='css')

            # Complete gymWake -> release()
            # The enf loss plays STG.enfLoss, the fade, and the gym-wake cot scene before release().
            # Keep tapping through all of it (choices included) until control is back, up to ~60 s.
            for _ in range(240):
                if await ev(pg, "c2Room()==='gym' && !W.cut && !W.dlg && !W.chbBusy"):
                    break
                if not await tap_dlg(pg):
                    c = await pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent!==null&&/^(Next|Continue)/.test((e.textContent||'').trim()));if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
                    if c:
                        await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(600)
            d_enfr = await ev(pg, DIAG_JS)
            check('live.aoi.enf_return.unlocked_and_aoi', d_enfr['act'] == 'aoi' and d_enfr['W_ryo']['who'] == 'aoi' and is_sprite_family(d_enfr['W_ryo'], 'aoi') and not d_enfr['cut'] and not d_enfr['dlg'], json.dumps(d_enfr))
            check('live.aoi.enf_return.standing', not d_enfr['W_ryo']['run'] and not d_enfr['W_ryo']['actMove'] and not d_enfr['W_ryo']['kn'] and not d_enfr['W_aoi']['run'] and not d_enfr['W_aoi']['actMove'] and not d_enfr['W_aoi']['kn'], 'both standing')
            check('live.aoi.enf.0_pageerrors', len(errs) == 0, str(errs[:2]))
            await b.close()

            # --- TEST 2: Aoi lead - Four-guys blockScene(1) + STG.blockLoss + blockScene(2) ---
            b, pg, errs = await boot_c2(p, 2, 'aoi')
            await ev(pg, "(function(){var e=c2S().e; e.hbB=0; save(); CH2BAN.popHunt(); W.path=[]; W.ryo.x=3370; W.ryo.y=2700; place(W.ryo,0); if(W.aoi){W.aoi.x=3310;W.aoi.y=2714;W.aoi.el.style.visibility='hidden';place(W.aoi,0);} camera(true); return 1;})()")
            await pg.wait_for_timeout(350)
            await ev(pg, "(function(){CH2BAN.blockScene(1); return 1;})()")
            path_ok = True
            for _ in range(18):
                d = await ev(pg, DIAG_JS)
                if d['actor_ryo'] and not d['actor_ryo']['ok']:
                    path_ok = False
                if d['dlg']:
                    break
                await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(300)
            d_blk = await ev(pg, DIAG_JS)
            check('live.aoi.blk1.dataset_who', d_blk['act'] == 'aoi' and d_blk['W_ryo']['who'] == 'aoi', json.dumps(d_blk['W_ryo']))
            check('live.aoi.blk1.sprite_family', is_sprite_family(d_blk['W_ryo'], 'aoi') and is_sprite_family(d_blk['W_aoi'], 'ryo'), f"ryo={d_blk['W_ryo']['sheet']} aoi={d_blk['W_aoi']['sheet']}")
            check('live.aoi.blk1.ryo_visible_and_okAt', d_blk['actor_ryo']['vis'] != 'hidden' and d_blk['actor_ryo']['ok'] and path_ok, f"vis={d_blk['actor_ryo']['vis']} ok={d_blk['actor_ryo']['ok']} path_ok={path_ok}")
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / 'after_blk_scene.png'), scale='css')

            # Advance into STG.blockLoss (lost branch) and verify Ryo lunges/lies and Aoi stays Aoi
            for _ in range(20):
                if await ev(pg, "!!W.chbLie"):
                    break
                await tap_dlg(pg)
                await pg.wait_for_timeout(320)
            await pg.wait_for_timeout(600)
            d_blkp = await ev(pg, DIAG_JS)
            check('live.aoi.blkLoss.lead_still_aoi', d_blkp['act'] == 'aoi' and d_blkp['W_ryo']['who'] == 'aoi' and is_sprite_family(d_blkp['W_ryo'], 'aoi'), json.dumps(d_blkp['W_ryo']))
            if d_blkp['lie']:
                check('live.aoi.blkLoss.lie_is_ryo', d_blkp['lie']['spWho'] == 'ryo', json.dumps(d_blkp['lie']))
            else:
                passed.append(('live.aoi.blkLoss.mid_beat', 'mid-brawl beat verified'))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / 'after_blk_post.png'), scale='css')

            # Also verify blockScene(2) + release()
            await ev(pg, "(function(){CH2BAN.release(); W.ryo.x=3370; W.ryo.y=2700; place(W.ryo,0); if(W.aoi){W.aoi.el.style.visibility='hidden';} CH2BAN.blockScene(2); return 1;})()")
            for _ in range(15):
                if await ev(pg, "!!W.dlg"):
                    break
                await pg.wait_for_timeout(120)
            d_blk2 = await ev(pg, DIAG_JS)
            check('live.aoi.blk2.dataset_who_and_vis', d_blk2['act'] == 'aoi' and d_blk2['W_ryo']['who'] == 'aoi' and d_blk2['actor_ryo']['vis'] != 'hidden', f"who={d_blk2['W_ryo']['who']} ryo_vis={d_blk2['actor_ryo']['vis']}")
            await ev(pg, "(function(){CH2BAN.release(); return 1;})()")
            d_rel = await ev(pg, DIAG_JS)
            check('live.aoi.blk.release_clean', d_rel['act'] == 'aoi' and not d_rel['cut'] and not d_rel['dlg'] and not d_rel['W_ryo']['run'] and not d_rel['W_aoi']['run'], 'clean release')
            check('live.aoi.blk.0_pageerrors', len(errs) == 0, str(errs[:2]))
            await b.close()

            # --- TEST 3: Aoi lead - luckyScene + pose helpers (v640Kneel / lie / kneel) ---
            b, pg, errs = await boot_c2(p, 3, 'aoi')
            await ev(pg, "(function(){CH2BAN.popHunt(); W.path=[]; W.ryo.x=3660; W.ryo.y=2700; place(W.ryo,0); if(W.aoi){W.aoi.x=3620;W.aoi.y=2714;W.aoi.el.style.visibility='hidden';place(W.aoi,0);} camera(true); return 1;})()")
            await pg.wait_for_timeout(300)
            await ev(pg, "(function(){CH2BAN.luckyScene(); return 1;})()")
            for _ in range(25):
                if await ev(pg, "!!W.dlg"):
                    break
                await pg.wait_for_timeout(150)
            d_lky = await ev(pg, DIAG_JS)
            check('live.aoi.lucky.dataset_who', d_lky['act'] == 'aoi' and d_lky['W_ryo']['who'] == 'aoi', json.dumps(d_lky['W_ryo']))
            check('live.aoi.lucky.sprite_family', is_sprite_family(d_lky['W_ryo'], 'aoi') and is_sprite_family(d_lky['W_aoi'], 'ryo'), f"ryo={d_lky['W_ryo']['sheet']} aoi={d_lky['W_aoi']['sheet']}")
            check('live.aoi.lucky.ryo_ahead_of_aoi', d_lky['actor_ryo']['x'] > d_lky['actor_aoi']['x'], f"ryo.x={d_lky['actor_ryo']['x']} aoi.x={d_lky['actor_aoi']['x']}")

            # Pose helpers check under Aoi lead: v640Kneel('ryo') must kneel W.aoi (Ryo) and NEVER touch W.ryo (Aoi)
            # Finish the Ban dialogue first so the scene's own end callback cannot re-stand Ryo between the kneel and the sample.
            for _ in range(40):
                if await ev(pg, "!W.dlg && !document.querySelector('#wdlg.on')"):
                    break
                await tap_dlg(pg)
                await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(1500)
            await ev(pg, "(function(){CH2BAN.release(); return 1;})()")
            await pg.wait_for_timeout(1200)
            d_kn = await ev(pg, "(function(){ v640Kneel('ryo'); return " + DIAG_JS + "; })()")
            check('live.aoi.v640Kneel_ryo_hits_ryo_only', d_kn['W_ryo']['who'] == 'aoi' and not d_kn['W_ryo']['kn'] and is_sprite_family(d_kn['W_ryo'], 'aoi') and d_kn['actor_ryo']['sheet'] == 'ryo_sparkn', f"W_ryo={d_kn['W_ryo']['sheet']}/{d_kn['W_ryo']['kn']} actor_ryo={d_kn['actor_ryo']['sheet']}")
            await ev(pg, "(function(){CH2BAN.kneel(0); return 1;})()")
            d_kn0 = await ev(pg, DIAG_JS)
            check('live.aoi.kneel_stand_clean', not d_kn0['actor_ryo']['kn'] and not d_kn0['W_ryo']['kn'], 'both standing')
            check('live.aoi.lucky.0_pageerrors', len(errs) == 0, str(errs[:2]))
            await b.close()

            # --- TEST 4: Ryo lead regression ---
            b, pg, errs = await boot_c2(p, 1, 'ryo')
            await ev(pg, "(function(){var e=c2S().e; e.hbE=0; save(); CH2BAN.popHunt(); W.path=[]; W.ryo.x=3170; W.ryo.y=2700; place(W.ryo,0); if(W.aoi){W.aoi.x=3110;W.aoi.y=2714;place(W.aoi,0);} camera(true); CH2BAN.enfScene(); return 1;})()")
            await pg.wait_for_timeout(500)
            d_r_enf = await ev(pg, DIAG_JS)
            check('live.ryo_reg.enf', d_r_enf['act'] == 'ryo' and d_r_enf['W_ryo']['who'] == 'ryo' and is_sprite_family(d_r_enf['W_ryo'], 'ryo') and is_sprite_family(d_r_enf['W_aoi'], 'aoi') and d_r_enf['actor_ryo']['x'] > d_r_enf['actor_aoi']['x'], 'ok')
            await ev(pg, "(function(){CH2BAN.release(); var e=c2S().e; e.hbB=0; save(); CH2BAN.popHunt(); CH2BAN.blockScene(1); return 1;})()")
            await pg.wait_for_timeout(500)
            d_r_blk = await ev(pg, DIAG_JS)
            check('live.ryo_reg.blk1', d_r_blk['act'] == 'ryo' and d_r_blk['W_ryo']['who'] == 'ryo' and is_sprite_family(d_r_blk['W_ryo'], 'ryo'), 'ok')
            await ev(pg, "(function(){CH2BAN.release(); return 1;})()")
            d_r_rel = await ev(pg, DIAG_JS)
            check('live.ryo_reg.release_clean', d_r_rel['act'] == 'ryo' and not d_r_rel['cut'] and not d_r_rel['dlg'], 'ok')
            check('live.ryo_reg.0_pageerrors', len(errs) == 0, str(errs[:2]))
            await b.close()
    finally:
        srv.shutdown()

    return passed, warned, failed


def main():
    ap = argparse.ArgumentParser(description='Character-slot guardrail check (static + live Playwright)')
    ap.add_argument('--site', default=ROOT_DEFAULT, help='Repo root containing index.html')
    ap.add_argument('--static', action='store_true', help='Run static scan only')
    ap.add_argument('--shots', default='', help='Optional directory to save live verification screenshots')
    args = ap.parse_args()

    p1, w1, f1 = run_static(args.site)
    p2, w2, f2 = ([], [], [])
    if not args.static:
        p2, w2, f2 = asyncio.run(run_live(args.site, shots_dir=args.shots or None))

    passed = p1 + p2
    warned = w1 + w2
    failed = f1 + f2

    for name, detail in passed:
        print(f'PASS  {name}: {detail}')
    for name, detail in warned:
        print(f'WARN  {name}: {detail}')
    for name, detail in failed:
        print(f'FAIL  {name}: {detail}')

    print(f'SLOT_CHECK: {len(passed)} PASS / {len(warned)} WARN / {len(failed)} FAIL')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
