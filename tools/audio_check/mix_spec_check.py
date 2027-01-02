#!/usr/bin/env python3
"""v6.7.31 Standing Audio Mixing Spec + Final FFVII Remake battle-voice gate (GGD-523).

Static checks on index.html:
  (a) card-battle voice gains <= 0.60 (kiai/hurt 0.45, callouts 0.55-0.60)
  (b) zero battle-BGM ducking on card-battle voices
  (c) separate story / narrator and overworld bark bus levels
  (d) all 5 FFF_BATTLE_VOICE categories are rotating no-repeat array pools with the exact
      chances / cooldowns, ryo_ember_breaker disabled, special only on c.t === 'sig',
      8000 ms global spoken spacing, force hook present
Live Playwright:
  (e) forced combat match for Ryo and Aoi: battle clips load and play, 0 pageerrors,
      0 battle-BGM ducking while card-battle voices play.
"""
import asyncio, functools, http.server, json, os, re, socket, socketserver, sys, threading
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else HERE.parents[1]).resolve()
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')

checks = []
def rec(name, ok, detail=''):
    checks.append((name, bool(ok)))
    print(('PASS ' if ok else 'FAIL ') + 'mix_spec/' + name + (' :: ' + str(detail) if detail != '' else ''), flush=True)

def block():
    a = HTML.index('/* BATTLE-VOICE:BEGIN')
    b = HTML.index('/* BATTLE-VOICE:END */', a)
    return HTML[a:b]

def obj_after(src, marker):
    i = src.index(marker)
    j = src.index('{', i)
    d = 0
    for k in range(j, len(src)):
        if src[k] == '{':
            d += 1
        elif src[k] == '}':
            d -= 1
            if d == 0:
                return src[j:k + 1]
    raise ValueError(marker)

def num(obj, key):
    m = re.search(r'\b' + key + r'\s*:\s*(-?[\d.]+)', obj)
    return float(m.group(1)) if m else None

def static_checks():
    try:
        BV = block()
    except ValueError:
        rec('battle_voice_block_present', False)
        return
    buses_src = obj_after(BV, 'root.FFF_AUDIO_BUSES =') if 'root.FFF_AUDIO_BUSES =' in BV else ''
    B = {k: num(buses_src, k) for k in ('battle_kiai', 'battle_hurt', 'battle_callout', 'battle_duck', 'story', 'story_duck', 'story_duck_sec', 'overworld_bark', 'overworld_bark_duck')}
    # (a) gains
    rec('gain_kiai_0.45', B['battle_kiai'] == 0.45, B['battle_kiai'])
    rec('gain_hurt_0.45', B['battle_hurt'] == 0.45, B['battle_hurt'])
    rec('gain_callout_0.55_0.60', B['battle_callout'] is not None and 0.55 <= B['battle_callout'] <= 0.60, B['battle_callout'])
    gains_ok = all(B[k] is not None and B[k] <= 0.60 for k in ('battle_kiai', 'battle_hurt', 'battle_callout'))
    rec('card_battle_voice_gains_le_0.60', gains_ok, B)
    uses_bus = "BUSES.battle_kiai" in BV and "BUSES.battle_hurt" in BV and "BUSES.battle_callout" in BV and 'sfxVol()' in BV
    rec('battle_voice_gain_reads_bus_and_player_volume', uses_bus)
    # (b) no ducking
    say_src = BV[BV.index('function say('):BV.index('function S()')]
    duck_calls = re.findall(r'duckK\s*\(', say_src) + re.findall(r'duckK\s*\(\s*0\.62', BV)
    stop_src = BV[BV.index('function stop('):BV.index('function say(')]
    rec('zero_battle_bgm_ducking_on_card_battle_voices', not duck_calls and 'duckK' not in stop_src and 'duckK' not in say_src and B['battle_duck'] == 1, {'duck_refs_in_say_or_stop': ('duckK' in say_src) or ('duckK' in stop_src)})
    rec('separate_battle_bus_node', "bus('battle')" in BV)
    # (c) story vs bark vs battle
    rec('story_bus_gain_0.74', B['story'] == 0.74, B['story'])  # v6.7.37 softer story voices
    rec('story_gentle_duck_0.70_0.12', B['story_duck'] == 0.70 and B['story_duck_sec'] == 0.12 and "makeLane('story', 'story', BUSES.story_duck, BUSES.story_duck_sec" in BV, (B['story_duck'], B['story_duck_sec']))
    rec('story_instant_tap_cutoff', "STORY.stop('tap')" in BV and 's.stop(0)' in BV and "cutLanes('scroll')" in BV)
    rec('overworld_bark_gain_0.65', B['overworld_bark'] == 0.65, B['overworld_bark'])  # v6.7.37 softer mood barks
    rec('overworld_bark_light_duck_0.82_1.0', B['overworld_bark_duck'] is not None and 0.82 <= B['overworld_bark_duck'] <= 1.0, B['overworld_bark_duck'])
    rec('overworld_bark_cooldown_and_tap_cutoff', "BUSES.overworld_bark_duck, 0.2, 2200" in BV and "BARK.stop('tap')" in BV)
    sep = (B['story'] or 0) > (B['battle_callout'] or 1) and (B['overworld_bark'] or 0) > (B['battle_callout'] or 1) and "bus(name)" in BV and "makeLane('story'" in BV and "makeLane('bark'" in BV
    rec('separate_story_bark_battle_bus_levels', sep, {'story': B['story'], 'bark': B['overworld_bark'], 'callout': B['battle_callout']})
    kbc = (ROOT / 'kitsune_boy_color.js').read_text(encoding='utf-8')
    kb_duck = len(re.findall(r'duckK', kbc))
    gm = re.search(r'const GAIN = \{([^}]*)\}', kbc)
    rec('kitsune_boy_8bit_no_bgm_ducking', kb_duck == 0 and gm is not None, {'duckK_refs': kb_duck, 'gains': gm.group(1).strip() if gm else None})
    # (d) pools, chances, cooldowns
    line_src = obj_after(BV, 'var LINE =')
    pools_ok, pool_detail = True, {}
    for who in ('ryo', 'aoi'):
        wm = re.search(who + r'\s*:\s*\{([^}]*(?:\][^}]*)*)\}', line_src)
        body = wm.group(1) if wm else ''
        for cat in ('start', 'kiai', 'special', 'taunt', 'hurt'):
            cm = re.search(r'\b' + cat + r'\s*:\s*(\[[^\]]*\])', body)
            is_arr = bool(cm)
            pool_detail[who + '.' + cat] = cm.group(1) if cm else None
            pools_ok = pools_ok and is_arr
    rec('all_5_categories_rotating_array_pools', pools_ok, pool_detail)
    rec('no_repeat_rotation', 'function shuffleBag(' in BV and 'V.bags[key]' in BV and 'function pick(' in BV)  # v6.7.37 shuffle bags
    ch = obj_after(BV, 'var CHANCE =')
    want_ch = {'start': 0.35, 'kiai': 0.35, 'special': 1.0, 'taunt': 0.30, 'hurt': 0.30}
    got_ch = {k: num(ch, k) for k in want_ch}
    rec('exact_chances', got_ch == want_ch and set(re.findall(r'(\w+)\s*:', ch)) == set(want_ch), got_ch)
    cd = obj_after(BV, 'var CD =')
    want_cd = {'kiai': 2500, 'special': 25000, 'taunt': 25000, 'hurt': 25000}
    got_cd = {k: num(cd, k) for k in want_cd}
    extra_cd = set(re.findall(r'(\w+)\s*:', cd)) - set(want_cd)
    rec('exact_cooldowns', got_cd == want_cd and not extra_cd, got_cd)
    sp = re.search(r'var GLOBAL_GAP = (\d+)', BV)
    spoken = re.search(r'var SPOKEN = \{([^}]*)\}', BV)
    spoken_keys = sorted(re.findall(r'(\w+)\s*:\s*1', spoken.group(1))) if spoken else []
    rec('global_spoken_spacing_8000', bool(sp) and sp.group(1) == '8000' and spoken_keys == ['hurt', 'special', 'start', 'taunt'] and "SPOKEN[kind] && t - V.spokenAt < GLOBAL_GAP" in BV, {'gap': sp.group(1) if sp else None, 'spoken': spoken_keys})
    dis = obj_after(BV, 'var DISABLED =')
    rec('ryo_ember_breaker_disabled', 'ryo_ember_breaker: 1' in dis and 'DISABLED[k]' in BV, dis)
    op = BV[BV.index('function onPlay('):BV.index('function cardById(')]
    sig_only = "if (c.t === 'sig') kd = 'special';" in op and "kd = 'special'" not in op.replace("if (c.t === 'sig') kd = 'special';", '') and 'heavyOf(' not in op
    rec('special_only_on_signature_cards', sig_only, op.strip()[:400])
    rec('single_speaker_cutoff', "stop('replace')" in say_src)
    rec('force_hook_present', 'force: function (on)' in BV and 'opt.force || V.force' in BV)
    # audio files stay on disk untouched (present)
    missing = [str(p) for w in ('ryo', 'aoi') for p in [ROOT / 'voice_pack' / 'battle' / w] if not p.is_dir()]
    n = len(list((ROOT / 'voice_pack' / 'battle').glob('*/*.wav')))
    rec('battle_voice_files_present_16', n == 16 and not missing, n)
    # Battle Voice Pack v2 checks (battle MP3s, 0 WAVs, 10-clip hero pools, 3-clip sig pools, exchanges)
    v2_dir = ROOT / 'voice_pack' / 'battle_v2'
    v2_mp3 = len(list(v2_dir.rglob('*.mp3'))) if v2_dir.is_dir() else 0
    v2_wav = len(list(v2_dir.rglob('*.wav'))) if v2_dir.is_dir() else 0
    rec('battle_v2_mp3_353_zero_wav', v2_mp3 == 393 and v2_wav == 0, {'mp3': v2_mp3, 'wav': v2_wav})  # v6.7.37 tut3_trash_01 removed + v6.7.49 six Big Daigo battle clips + v6.7.52 52 approved enemy hurt clips + Dec 31 2026 20 old random victory clips removed + Dec 31 four unused Mizuno grunts deleted + Jan 1 2027 ten Mizuno in-battle defeat and hero comeback clips removed (Mizuno now kneels and his post-fight scene replaces them)
    # Dec 29, 2026: 52 optional-interaction Chapter 1 voice clips deleted under the FFX voicing standard.
    # Previously this check only counted battle audio; see ch1_voice_counts.py for the before/after counts.
    sys.path.insert(0, str(HERE))
    from ch1_voice_counts import check_ch1_voice_counts
    ch1_ok, ch1_detail = check_ch1_voice_counts(ROOT)
    rec('ch1_voice_ffx_cleanup', ch1_ok, ch1_detail)
    v2_pool_lens = {}
    v2_pools_ok = True
    for who in ('ryo', 'aoi'):
        for cat in ('start', 'kiai', 'special', 'taunt', 'hurt'):
            arr = json.loads(pool_detail[who + '.' + cat]) if pool_detail.get(who + '.' + cat) else []
            v2_pool_lens[who + '.' + cat] = len(arr)
            want_n = 3 if cat == 'special' else 10
            v2_pools_ok = v2_pools_ok and len(arr) == want_n
    rec('battle_v2_hero_pool_sizes_10_and_3', v2_pools_ok, v2_pool_lens)
    removed = [f for f in (v2_dir / 'battle').rglob('*') if re.match(r'(ryo|aoi)_victory', f.name)]
    rec('battle_v2_random_victory_pool_removed',
        not removed and 'victory' not in re.findall(r'(\w+)\s*:', line_src)
        and not re.search(r'(ryo|aoi)_victory', BV)
        and not re.search(r"say\(\s*\w+\s*,\s*'victory'", BV)
        and not any(c.get('category') == 'victory' for c in json.loads((v2_dir / 'manifest.json').read_text(encoding='utf-8'))['clips']),
        [str(f) for f in removed])
    rec('battle_v2_legacy_specials_disabled', 'ryo_ember_breaker: 1' in dis and 'aoi_special_strike: 1' in dis, dis)
    rec('battle_v2_exchange_rules_30pct_120s_and_100pct_boss', 'var EXCHANGE_CHANCE = 0.30;' in BV and 'var EXCHANGE_CD = 120000;' in BV and 'subbossBossChance: 1.0' in BV)

def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def handler(tree):
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(tree), **kw)
        def log_message(self, *a):
            pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (tree / 'index.html').read_bytes()
                a, b = b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};root.WORLD_API = {'
                if raw.count(a) == 1:
                    raw = raw.replace(a, b, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    return Q

SETUP = "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1});root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;SAVE.act=%s;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"
SK = "()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"

async def ev(pg, code):
    return await pg.evaluate("async (c)=>{try{var r=await window.__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)

async def skipall(pg, n=14):
    await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")  # v6.7.42: regular New Game intro has no Skip; dismiss it for tests
    for _ in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c:
                break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)

async def to_play(pg, ms=35000):
    s = None
    for _ in range(int(ms / 400)):
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if isinstance(s, dict) and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'):
            return True
        if isinstance(s, dict) and s.get('ph') != 'play':
            await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    return False

DUCK_HOOK = """(function(){var AU=window.AUDIO; if(!AU||AU.__mixhook) return 1; AU.__mixhook=1; window.__ducks=[];
  var d=AU.duckK; if(typeof d==='function'){ AU.duckK=function(k){ window.__ducks.push({k:k,t:Math.round(performance.now()),voice:window.FFF_BATTLE_VOICE&&FFF_BATTLE_VOICE.state().playing}); return d.apply(this,arguments); }; }
  return 1})()"""

KINDS = {
    'ryo': {'start': 'ryo_battle_start', 'kiai': 'ryo_kiai', 'special': 'ryo_sig_', 'taunt': 'ryo_taunt', 'hurt': 'ryo_hurt'},
    'aoi': {'start': 'aoi_battle_start', 'kiai': 'aoi_kiai', 'special': 'aoi_sig_', 'taunt': 'aoi_counter', 'hurt': 'aoi_hurt'},
}

async def live_checks():
    from playwright.async_api import async_playwright
    port = freeport()
    srv = TS(('127.0.0.1', port), handler(ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto('http://127.0.0.1:%d/index.html' % port)
            await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
            await pg.touchscreen.tap(195, 420)
            await pg.wait_for_timeout(500)
            await pg.evaluate("WORLD_API.enter(true)")
            await pg.wait_for_timeout(1800)
            await skipall(pg)
            cfg = await pg.evaluate("()=>({buses:window.FFF_AUDIO_BUSES, ch:FFF_BATTLE_VOICE.chances, cd:FFF_BATTLE_VOICE.cooldowns, sp:FFF_BATTLE_VOICE.spacing, pools:FFF_BATTLE_VOICE.pools, dis:FFF_BATTLE_VOICE.disabled})")
            rec('live_bus_config_exposed', isinstance(cfg, dict) and cfg.get('buses', {}).get('battle_kiai') == 0.45 and cfg.get('sp') == 8000, cfg.get('buses') if isinstance(cfg, dict) else cfg)
            for hero in ('ryo', 'aoi'):
                await ev(pg, SETUP % json.dumps(hero))
                await ev(pg, "(function(){fight(['bully1'],false,{flv:1});return 1})()")
                await pg.wait_for_timeout(1600)
                ok = await to_play(pg)
                rec(hero + ':live_combat_reaches_play', ok)
                await pg.evaluate(DUCK_HOOK)
                await pg.evaluate("()=>{window.__ducks=[]; FFF_BATTLE_VOICE.force(true); FFF_BATTLE_VOICE.preload();}")
                for _ in range(80):
                    st = await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")
                    if st['loaded'] >= 86:
                        break
                    await pg.wait_for_timeout(250)
                st = await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")
                rec(hero + ':battle_v2_core_clips_loaded', st['loaded'] >= 86 and not st['failed'], {'loaded': st['loaded'], 'failed': st['failed']})
                played = {}
                for kind, prefix in KINDS[hero].items():
                    await pg.evaluate("()=>FFF_BATTLE_VOICE.stop('test')")
                    r = await pg.evaluate("(k)=>FFF_BATTLE_VOICE.say(%s, k, null, {force:true})" % json.dumps(hero), kind)
                    await pg.wait_for_timeout(350)
                    st = await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")
                    logs = [e for e in st['log'] if e.get('ev') == 'play' and e.get('kind') == kind and e.get('who') == hero]
                    last = logs[-1] if logs else None
                    played[kind] = {'ret': r, 'clip': last and last.get('k'), 'gain': last and last.get('gain')}
                    await pg.wait_for_timeout(400)
                def _pref_ok(kind, prefix, clip):
                    if not clip:
                        return False
                    clip = str(clip)
                    if kind == 'taunt' and prefix == 'aoi_counter':  # v6.7.37 shuffle bags: Aoi taunt pool mixes aoi_counter_open + aoi_taunt_*
                        return clip.startswith('aoi_counter') or clip.startswith('aoi_taunt')
                    if kind == 'start':  # v6.7.37 shuffle bags: start pools mix <hero>_battle_start_1/2 + <hero>_start_03..10
                        return clip.startswith(prefix) or clip.startswith(prefix.split('_')[0] + '_start_')
                    return clip.startswith(prefix)
                good = all(v['ret'] is True and _pref_ok(kind, prefix, v['clip']) for (kind, prefix), v in zip(KINDS[hero].items(), played.values()))
                rec(hero + ':forced_clips_play_for_each_category', good, played)
                if hero == 'ryo':
                    await pg.evaluate("()=>FFF_BATTLE_VOICE.stop('test')")
                    r = await pg.evaluate("()=>FFF_BATTLE_VOICE.say('ryo', 'special', 'ryo_ember_breaker', {force:true})")
                    r2 = await pg.evaluate("()=>FFF_BATTLE_VOICE.say('aoi', 'special', 'aoi_special_strike', {force:true})")
                    st = await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")
                    rec('ryo:legacy_ember_breaker_stays_disabled_even_forced', r is False and r2 is False and st['playing'] not in ('ryo_ember_breaker', 'aoi_special_strike'), {'ret_ryo': r, 'ret_aoi': r2, 'playing': st['playing']})
                exp = {'kiai': 0.45, 'hurt': 0.45}
                g_ok = all(abs((v['gain'] or 0) - exp.get(k, 0.58)) < 1e-6 for k, v in played.items() if v['gain'] is not None) and all(v['gain'] is not None for v in played.values())
                rec(hero + ':live_playback_gains_match_bus', g_ok, {k: v['gain'] for k, v in played.items()})
                ducks = await pg.evaluate("()=>window.__ducks")
                bad = [d for d in ducks if d.get('k') is not None and d['k'] < 1]
                rec(hero + ':zero_battle_bgm_ducking_during_voices', not bad, {'duck_calls': ducks[:10]})
                # gates without force: cooldowns / spacing observable through the log
                await pg.evaluate("()=>{FFF_BATTLE_VOICE.force(false); FFF_BATTLE_VOICE.stop('test');}")
                await pg.evaluate("()=>FFF_BATTLE_VOICE.stop('test')")
                for _ in range(30):
                    await pg.evaluate("""()=>{var r=document.querySelector('#rMap');if(r&&r.offsetParent){r.click();return}var b=[...document.querySelectorAll('button')].find(e=>/^(Continue|Next|Back|Return|OK)/.test((e.textContent||'').trim())&&e.offsetParent);if(b)b.click()}""")
                    st = await ev(pg, "({inGame:FFF_UI.ST.inGame})")
                    if isinstance(st, dict) and not st.get('inGame'):
                        break
                    await skipall(pg, 2); await pg.wait_for_timeout(500)
            # story / bark lanes: levels and ducking
            lanes = await pg.evaluate("""async ()=>{
              var A=AUDIO.st; if(!A||!A.ctx) return {err:'no ctx'};
              var buf=A.ctx.createBuffer(1, A.ctx.sampleRate, A.ctx.sampleRate);
              window.__ducks=[];
              var s1=FFF_STORY_VOICE.play(buf); var ds=window.__ducks.slice(); var ss=FFF_STORY_VOICE.state();
              FFF_STORY_VOICE.stop('test');
              window.__ducks=[];
              var b1=FFF_BARK_VOICE.play(buf); var db=window.__ducks.slice();
              var b2=FFF_BARK_VOICE.play(buf);
              FFF_BARK_VOICE.stop('test');
              return {story:s1, storyDuck:ds, storyState:ss, bark:b1, barkDuck:db, barkRepeat:b2};
            }""")
            sd = [d['k'] for d in lanes.get('storyDuck', [])] if isinstance(lanes, dict) else []
            bd = [d['k'] for d in lanes.get('barkDuck', [])] if isinstance(lanes, dict) else []
            rec('live_story_bus_ducks_gently_0.70', lanes.get('story') is True and 0.70 in sd, lanes)
            rec('live_bark_bus_light_or_no_duck', lanes.get('bark') is True and all(k >= 0.82 for k in bd), bd)
            rec('live_bark_cooldown_blocks_repeat', lanes.get('barkRepeat') is False, lanes.get('barkRepeat'))
            await b.close()
    finally:
        srv.shutdown()
    rec('live_zero_pageerrors', not errs, errs[:6])

def main():
    static_checks()
    if '--static' not in sys.argv:
        asyncio.run(live_checks())
    fails = [c for c in checks if not c[1]]
    print('MIX SPEC CHECK: %d PASS / 0 WARN / %d FAIL' % (len(checks) - len(fails), len(fails)), flush=True)
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
