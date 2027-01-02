#!/usr/bin/env python3
"""GG-446: one win-voice system. Real taps finish story fights with the KO exchange roll forced.
Miss -> no hero voice; hit -> enemy last words, then the hero reply shown on #vPose;
sub-bosses and bosses always exchange, even when the roll would miss and the cooldown is active."""
import asyncio, json, os, re, signal, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else os.environ.get('SITE', os.path.join(HERE, '..', '..')))
sys.path.insert(0, os.path.join(SITE, 'tools/testenv/hhtools'))
import h, srv
from playwright.async_api import async_playwright

FAILS = []
def check(name, ok, detail=''):
    if not ok: FAILS.append(name)
    print(('PASS ' if ok else 'FAIL ') + 'victory_voice/' + name + (' :: ' + json.dumps(detail, ensure_ascii=False) if detail != '' else ''), flush=True)

def norm(s):
    s = str(s or '').replace('\u2060', '').replace('’', "'").replace('‘', "'")
    return re.sub(r'\s+', ' ', re.sub('[“”"]', '', s)).strip()

# hero, enemy, mode
CASES = [
    ('ryo', 'bully1', 'miss'),
    ('ryo', 'bully1', 'hit'),
    ('aoi', 'bully1', 'miss'),
    ('aoi', 'bully1', 'hit'),
    ('ryo', 'mb_art', 'boss'),
    ('aoi', 'gouki', 'boss'),
    ('ryo', None, 'practice'),
]

INSTALL = r"""() => {
  var R = window.__vv = {events: [], log: [], story: [], poses: [], ko: false, rolls: []};
  FFF_BATTLE_VOICE.force(false);
  if (window.CH1_VOICE && !CH1_VOICE.__vvOrig) {
    var orig = CH1_VOICE.playLine;
    CH1_VOICE.__vvOrig = orig;
    CH1_VOICE.playLine = function(who, text, opts) {
      var res = orig.apply(this, arguments), cur = window.__vv;
      if (cur && who) Promise.resolve(res).then(function(v) {
        if (v) cur.story.push({who: who, text: String(text || ''), result: typeof v === 'object' ? JSON.stringify(v).slice(0,200) : v});
      }).catch(function(){});
      return res;
    };
  }
  if (window.__vvObs) window.__vvObs.disconnect();
  window.__vvObs = new MutationObserver(function() {
    var q = document.querySelector('#vPose .q');
    if (q && q.textContent && R.ko && R.poses.indexOf(q.textContent) < 0) R.poses.push(q.textContent);
  });
  window.__vvObs.observe(document.body, {childList: true, subtree: true, characterData: true});
  return 1;
}"""

def served():
    html = h.body(os.path.join(SITE, 'index.html'))
    a = html.index('/* BATTLE-VOICE:BEGIN'); b = html.index('/* BATTLE-VOICE:END */', a)
    bv = html[a:b]
    def rep(old, new):
        nonlocal bv
        assert bv.count(old) == 1, old
        bv = bv.replace(old, new)
    rep('function onEvent(s) {', """function onEvent(s) {
    if (window.__vv) { window.__vv.events.push(String(s)); if (String(s) === 'ko') window.__vv.ko = true; }""")
    rep('function log(o) {', """function log(o) {
    if (window.__vv) window.__vv.log.push(JSON.parse(JSON.stringify(Object.assign({}, o, {afterKo: window.__vv.ko}))));""")
    # Replace only the KO exchange rolls in the served test copy.
    n = bv.count('Math.random() >= EXCHANGE_CHANCE')
    assert n == 2, n
    bv = bv.replace('Math.random() >= EXCHANGE_CHANCE',
                    "(window.__vvRoll != null ? (window.__vv && window.__vv.rolls.push(window.__vvRoll), window.__vvRoll) : Math.random()) >= EXCHANGE_CHANCE")
    out = html[:a] + bv + html[b:]
    # Approved new regular Chapter 1 win scene: observe its map poses, bubbles and audio.
    # Only the served test copy is changed.
    if 'root.FFF_U1_WIN = {' in out and 'function decideVoiced() {' in out:
        def add(old, new):
            nonlocal out
            assert out.count(old) == 1, old
            out = out.replace(old, new)
        add('  function decideVoiced() {', """  function decideVoiced() {
    if (window.__vv && window.__vv.resetNew) { S.lastVoiceAt = -1e9; window.__vv.resetNew = false; }""")
        roll = '''    var t = performance.now();
    if (t - S.lastVoiceAt < EXCHANGE_CD) return false;
    if (Math.random() >= EXCHANGE_CHANCE) return false;'''
        add(roll, roll.replace('Math.random()', "(window.__vv && window.__vvRoll != null ? (window.__vv.rolls.push(window.__vvRoll), window.__vvRoll) : Math.random())"))
        add('    ensureCss(); preloadPoses(); var myTok = ++S.tok; S.active = true;',
            """    ensureCss(); preloadPoses(); var myTok = ++S.tok; S.active = true;
    if (window.__vv) window.__vv.u1 = {winner: cfg.b ? cfg.b.winner : null, poses: [], bubbles: [], files: [], captions: {}};""")
        add('  function showBubble(who, text, targetEl) {', """  function showBubble(who, text, targetEl) {
    if (window.__vv && window.__vv.u1) window.__vv.u1.bubbles.push({who: who, text: text});""")
        add('    function setSyncPose(a, col) {', """    function setSyncPose(a, col) {
    if (window.__vv && window.__vv.u1) window.__vv.u1.requestedPose = true;""")
        add('    function syncFreeze(now) {', """    function syncFreeze(now) {""") if False else None
        add("      var w = a.el.offsetWidth || (WB().SPW || 56), h = a.el.offsetHeight || (WB().SPH || 74);",
            """      if (window.__vv && window.__vv.u1 && a.el.isConnected && window.__vv.u1.poses.indexOf(a.who) < 0) window.__vv.u1.poses.push(a.who);
      var w = a.el.offsetWidth || (WB().SPW || 56), h = a.el.offsetHeight || (WB().SPH || 74);""")
        add('        var h = A.playFile(url, { gain: gainVal != null ? gainVal : 0.92 });',
            """        var h = A.playFile(url, { gain: gainVal != null ? gainVal : 0.92 });
        if (window.__vv && window.__vv.u1 && /voice_pack\\/(defeat_vo\\/|battle_v2\\/trash\\/)/.test(url)) {
          (function (R, url, h) {
            var m = url.match(/voice_pack\\/defeat_vo\\/([^/]+)\\/pair_(\\d+)\\.mp3/);
            var m2 = url.match(/voice_pack\\/battle_v2\\/trash\\/(ryo|aoi)\\/([^/]+)\\.mp3/);
            var who = m ? m[1] : m2[1], k = m ? 'defeat:' + m[1] + ':' + m[2] : m2[3];
            PAIRS.forEach(function (q) { if (q && q.clip === k) R.u1.captions[k] = q.hero; });
            R.log.push({ev:'play', kind:'exchange', who:who, k:k, part:m?1:2, afterKo:R.ko});
            var started = performance.now();
            (function poll() {
              var n = h && h.n && h.n.s;
              if (n) { n.addEventListener('ended', function () { R.log.push({ev:'ended', who:who, k:k, afterKo:R.ko}); }); }
              else if (performance.now() - started < 5000) setTimeout(poll, 20);
            })();
          })(window.__vv, url, h);
        }""")
        add('  root.FFF_U1_WIN = {', """  window.__vvNewRules = {chance: EXCHANGE_CHANCE, cooldown: EXCHANGE_CD};
  root.FFF_U1_WIN = {""")

    anchor = 'async function koPhase() {'
    assert out.count(anchor) == 1
    return out.replace(anchor, chr(10).join(["window.__vvKo = function () { return koPhase(); };", anchor]))

async def dismiss(pg):
    for _ in range(3):
        done = await pg.evaluate("""()=>{var b=[...document.querySelectorAll('#smRes .smr-go, #result.on button')].find(e=>e.offsetParent!==null && (e.matches('#smRes .smr-go') || /^(Continue|Back|Next)/.test(e.textContent.trim())));if(b){b.click();return true;}return false;}""")
        if not done: break
        await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{window.__vv=null;window.__vvRoll=null;FFF_BATTLE_VOICE.stop('test');var r=document.getElementById('result');if(r)r.classList.remove('on');var p=document.getElementById('vPose');if(p){p.className='';p.innerHTML='';}return 1}")

async def fight(pg, hero, foe, mode, voices):
    name = '%s_%s_%s' % (hero, foe or 'duel', mode)
    await dismiss(pg)
    await pg.evaluate("()=>{if(window.FFF_U1_WIN&&FFF_U1_WIN.state().active)FFF_U1_WIN.cleanup();return 1}")
    await pg.evaluate("([h,f,m])=>{SAVE.act=h;FFF_BATTLE_VOICE.force(false);if(m!=='boss')FFF_BATTLE_VOICE.resetExchangeCooldown();FFF_UI.startMatch(h,f?{foes:[f],hp:[6],boss:f==='gouki',mini:f&&f.indexOf('mb_')===0?f:undefined,drop:0,ctx:{}}:undefined);return 1}", [hero, foe, mode])
    await pg.wait_for_timeout(7000)
    if not foe:
        check(name + ':starts_nonstory', await pg.evaluate("()=>!!FFF_UI.ST.b && !FFF_UI.ST.story"))
    await pg.evaluate(INSTALL)
    if mode in ('miss', 'hit'):
        await pg.evaluate("()=>{window.__vv.resetNew=true;return 1}")
    await pg.evaluate("""(m)=>{
      window.__vvRoll = m==='hit' ? 0.299 : 0.30;
      var b=FFF_UI.ST.b; b.s[1].hp=1; b.s[1].guard=0; if(b.grp)b.grp.forEach(g=>{g.hp=1;g.guard=0;});
      b.s[0].hp=b.s[0].max||b.s[0].hp;
      return 1;
    }""", mode)
    if not foe:
        # Non-story duel: send the same KO event the duel sends when the player wins.
        await pg.evaluate("()=>{FFF_UI.ST.b.winner=0;FFF_UI.ST.b.over=true;FFF_UI.ST.events.push('ko');return 1}")
        await pg.wait_for_timeout(2500)
    else:
        if mode == 'boss':
            if foe.startswith('mb_'):
                line = next(c['text'] for c in json.load(open(os.path.join(SITE, 'voice_pack/battle_v2/manifest.json'), encoding='utf-8'))['clips'] if c['id'].startswith(foe + '_defeat_vs_'))
                await pg.evaluate("(l)=>{FFF_UI.ST.story.koLine=l;return 1}", line)
            # Boss combat has its own phases and guards; run the game's real KO and victory sequence directly.
            await pg.evaluate("""()=>{var b=FFF_UI.ST.b;b.s[1].hp=0;if(b.grp)b.grp.forEach(g=>g.hp=0);b.winner=0;b.over=true;window.__vvKo();return 1}""")
        else:
            for attempt in range(4):
                # Wait until an attack card can actually receive the tap. Do not call dismiss()
                # here: it clears the forced exchange roll and the recorded voice log.
                try:
                    await pg.locator('#hand .card.t-atk').first.wait_for(state='visible', timeout=15000)
                except Exception as e:
                    print('  wait card', name, str(e).splitlines()[0], flush=True)
                card = pg.locator('#hand .card.t-atk').first
                try:
                    await card.tap(timeout=10000)
                    await pg.wait_for_timeout(800)
                    await pg.locator('#preview.live').tap(timeout=5000)
                except Exception as e:
                    print('  tap retry', name, str(e).splitlines()[0], flush=True)
                t1 = time.time()
                while time.time() - t1 < 12:
                    if await pg.evaluate("()=>!!(FFF_UI.ST.b&&FFF_UI.ST.b.over)"): break
                    await pg.wait_for_timeout(500)
                if await pg.evaluate("()=>!!(FFF_UI.ST.b&&FFF_UI.ST.b.over)"): break
                await pg.evaluate("()=>{var b=FFF_UI.ST.b;b.s[1].hp=1;if(b.grp)b.grp.forEach(g=>g.hp=1);FFF_UI.render(false);return 1}")
    t0 = time.time(); pose_at = None
    new_candidate = bool(foe and mode in ('miss', 'hit') and await pg.evaluate("()=>!!window.__vvNewRules"))
    while new_candidate and time.time() - t0 < 75:
        st = await pg.evaluate("()=>({seen:!!window.__vv.u1,active:!!(window.FFF_U1_WIN&&FFF_U1_WIN.state().active)})")
        if st['seen'] and not st['active']: break
        if not st['seen'] and time.time() - t0 > 12: break
        await pg.wait_for_timeout(400)
    is_new = await pg.evaluate("()=>!!window.__vv.u1")
    t0 = time.time()
    while foe and not is_new and time.time() - t0 < 45:
        st = await pg.evaluate("""()=>{var R=window.__vv,q=document.querySelector('#vPose .q');if(q&&q.textContent&&R.ko&&R.poses.indexOf(q.textContent)<0)R.poses.push(q.textContent);
          return {ko:R.ko,pose:R.poses.length>0,reply:R.log.some(e=>e.afterKo&&e.ev==='play'&&e.part===2),res:!!(document.querySelector('#result.on')||document.querySelector('#smRes.on'))};}""")
        if st['pose']:
            pose_at = pose_at or time.time()
            waited = time.time() - pose_at
            if mode == 'miss' and waited > 6: break
            if mode != 'miss' and st['reply'] and waited > 1.5: break
        await pg.wait_for_timeout(500)
    R = await pg.evaluate("()=>({R:window.__vv,winner:window.__vv.u1?window.__vv.u1.winner:(FFF_UI.ST.b&&FFF_UI.ST.b.winner),pose:(document.querySelector('#vPose .q')||{}).textContent||''})")
    d = R['R']
    if d.get('u1'):
        u = d['u1']
        voices = dict(voices)
        voices.update(u['captions'])
        heroes = ['ryo', 'aoi'] if mode == 'hit' else [hero]
        hero_bubbles = [b['text'] for b in u['bubbles'] if b['who'] == hero]
        d['poses'] = []
        if all(w in u['poses'] for w in heroes):
            d['poses'] = hero_bubbles or ['new win pose: ' + ', '.join(u['poses'])]
        if mode == 'hit':
            check(name + ':new_scene_enemy_then_hero_bubbles', [b['who'] for b in u['bubbles']] == [foe, hero], u['bubbles'])
        else:
            check(name + ':new_scene_silent', not u['bubbles'], u['bubbles'])
        released = await pg.evaluate("()=>!FFF_U1_WIN.state().active&&!FFF_U1_WBRIDGE.W.u1WinHold&&!FFF_U1_WBRIDGE.W.busy")
        check(name + ':new_scene_released', released)
    plays = [e for e in d['log'] if e.get('ev') == 'play' and e.get('afterKo')]
    print('  ', name, json.dumps({'plays': [[e.get('k'), e.get('kind'), e.get('who')] for e in plays], 'pose': d['poses'][-1:] , 'rolls': d['rolls'], 'story': d['story']}, ensure_ascii=False), flush=True)
    check(name + ':fight_won', d['ko'] and R['winner'] == 0, {'winner': R['winner'], 'events': [e for e in d['events'] if re.match(r'^(ko|vc:|sm:cap)', e)]})
    hero_plays = [e for e in plays if e.get('who') in ('ryo', 'aoi')]
    if foe: check(name + ':victory_pose_shown', bool(d['poses']))
    if mode in ('miss', 'practice'):
        check(name + ':no_hero_win_voice', not hero_plays and not any(e.get('kind') in ('exchange', 'victory') for e in plays) and not [x for x in d['story'] if x['who'] in ('ryo', 'aoi')],
              {'hero': [e.get('k') for e in hero_plays], 'story': d['story']})
        if mode == 'miss': check(name + ':exchange_roll_forced_miss', bool(d['rolls']), d['rolls'])
        return
    ex = [e for e in plays if e.get('kind') == 'exchange']
    ok_order = False
    if len(ex) == 2:
        first, second = ex
        i1 = d['log'].index(first); i2 = d['log'].index(second)
        ok_order = (first.get('who') == foe and second.get('who') == hero and i1 < i2 and
                    any(e.get('ev') == 'ended' and e.get('k') == first.get('k') for e in d['log'][i1 + 1:i2]))
    check(name + ':enemy_then_hero_reply', ok_order, [[e.get('k'), e.get('who')] for e in ex])
    reply = ex[1].get('k') if len(ex) == 2 else None
    pose = norm(d['poses'][-1]) if d['poses'] else ''
    check(name + ':reply_matches_pose', bool(reply and pose and norm(voices.get(reply)) == pose), {'reply': reply, 'spoken': voices.get(reply), 'pose': pose})
    check(name + ':no_extra_hero_voice', len(hero_plays) == 1, [e.get('k') for e in hero_plays])
    if mode == 'hit': check(name + ':exchange_roll_forced_hit', bool(d['rolls']), d['rolls'])
    if mode == 'boss': check(name + ':boss_ignores_roll', ok_order and not d['rolls'], d['rolls'])

async def extra(pg, voices):
    # Regular cooldown, then each remaining boss: dispatch the real end-of-fight events.
    await dismiss(pg)
    await pg.evaluate("()=>{SAVE.act='ryo';FFF_UI.startMatch('ryo',{foes:['bully1'],hp:[6],boss:false,drop:0,ctx:{}});return 1}")
    await pg.wait_for_timeout(5000)
    await pg.evaluate(INSTALL)
    # Real play calls SM.lastWords() before sm:cap:enemy, which records this KO's enemy.
    # This injected caption skips that, so drop the previous fight's lastKo (Aoi vs Gouki)
    # or the caption is voiced as Gouki instead of bully1.
    await pg.evaluate("()=>{if(window.FFF_SM)FFF_SM.lastKo=null;FFF_BATTLE_VOICE.force(false);FFF_BATTLE_VOICE.resetExchangeCooldown();window.__vvRoll=0.1;FFF_UI.ST.events.push('ko');FFF_UI.ST.events.push('sm:cap:enemy:bully1');return 1}")
    await pg.wait_for_timeout(1500)
    first = await pg.evaluate("()=>FFF_BATTLE_VOICE.state().exLastAt")
    await pg.evaluate("()=>{FFF_BATTLE_VOICE.stop('test');FFF_UI.startMatch('ryo',{foes:['bully1'],hp:[6],boss:false,drop:0,ctx:{}});return 1}")
    await pg.wait_for_timeout(5000)
    await pg.evaluate(INSTALL)
    await pg.evaluate("()=>{if(window.FFF_SM)FFF_SM.lastKo=null;window.__vvRoll=0.1;FFF_UI.ST.events.push('ko');FFF_UI.ST.events.push('sm:cap:enemy:bully1');return 1}")
    await pg.wait_for_timeout(3000)
    d = await pg.evaluate("()=>window.__vv")
    check('cooldown_120s_blocks_regular_exchange_silently',
          bool(first) and any(e.get('ev') == 'ex-cooldown' for e in d['log']) and
          not any(e.get('ev') == 'play' and e.get('afterKo') and (e.get('who') in ('ryo','aoi') or e.get('kind') == 'exchange') for e in d['log']),
          d['log'])
    for foe in ('mb_field', 'mb_cafe', 'mb_lib', 'gouki'):
        await pg.evaluate("()=>{FFF_BATTLE_VOICE.stop('test');return 1}")
        await pg.evaluate(INSTALL)
        r = await pg.evaluate("""async (f)=>{var V=FFF_BATTLE_VOICE;window.__vv.ko=true;FFF_SM.lastKo=null;FFF_UI.ST.events.push('sm:cap:enemy:'+f);
           for(var i=0;i<40;i++){await new Promise(r=>setTimeout(r,250));if(window.__vv.log.some(e=>e.ev==='play'&&e.part===2))break;}
           return window.__vv.log.filter(e=>e.ev==='play');}""", foe)
        check('boss_event_%s_always_exchanges_during_cooldown' % foe,
              len(r) == 2 and r[0].get('who') == foe and r[1].get('who') == 'ryo', [e.get('k') for e in r])
    # Duo and Goki finale lines remain available.
    for label, setup in (
        ('goki_finale', "FFF_UI.ST.events.push('vc:pose:duo:fierce');"),
        ('duo', "var p=document.getElementById('vPose');p.innerHTML='<p class=\"q duoq\">Same time next week?<br>Only if they get better.</p>';FFF_UI.ST.events.push('match:start:ryo');FFF_UI.ST.events.push('vc:pose:test');"),
    ):
        await pg.evaluate("()=>{FFF_BATTLE_VOICE.stop('test');return 1}")
        await pg.evaluate("()=>{FFF_UI.startMatch('ryo',{foes:['bully1'],hp:[6],boss:false,drop:0,ctx:{}});return 1}")
        await pg.wait_for_timeout(3500)
        await pg.evaluate(INSTALL)
        r = await pg.evaluate("""async (code)=>{window.__ev(code);for(var i=0;i<40;i++){await new Promise(r=>setTimeout(r,250));if(window.__vv.log.some(e=>e.ev==='play'&&/^duo_/.test(e.k||'')))break;}return window.__vv.log.filter(e=>e.ev==='play'&&/^duo_/.test(e.k||'')).map(e=>e.k);}""", setup)
        want = 'duo_gouki_fierce_ryo' if label == 'goki_finale' else 'duo_trash_02_ryo'
        check(label + '_line_kept', want in r, r)

async def main():
    html_disk = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
    bv = html_disk[html_disk.index('/* BATTLE-VOICE:BEGIN'):html_disk.index('/* BATTLE-VOICE:END */')]
    manifest = json.load(open(os.path.join(SITE, 'voice_pack/battle_v2/manifest.json'), encoding='utf-8'))
    voices = {c['id']: c.get('text') for c in manifest['clips']}
    check('exchange_chance_30pct_cooldown_120s', 'var EXCHANGE_CHANCE = 0.30;' in bv and 'var EXCHANGE_CD = 120000;' in bv)
    html = served()
    save = json.load(open(os.path.join(SITE, 'tools/testenv/hhtools/save_c1.json')))
    save.update(ch1=0, gouki=0, ngp=0, ch2=0); save['mb'] = {}; save['hp'] = 46
    port = srv.serve(SITE)
    selected = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        try:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.set_default_timeout(20000)
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            async def rt(route): await route.fulfill(body=html, content_type='text/html')
            await pg.route('**/index.html', rt)
            await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=120000)
            await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
            await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
            await pg.reload(timeout=120000)
            await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
            await pg.wait_for_timeout(1500)
            await pg.evaluate("WORLD_API.enter(true)")
            await pg.wait_for_timeout(1800)
            await h.skipall(pg)
            await h.ev(pg, h.HUSH)
            await h.ev(pg, "root.FFF_SKIP_INTRO=1;SAVE.intro=1;W.tut=false;1")
            removed = await pg.evaluate("""()=>{var V=FFF_BATTLE_VOICE;return !( 'victory' in V.chances) && !('victory' in V.pools.ryo) && !('victory' in V.pools.aoi) && !Object.keys(V.clips).some(k=>/^(ryo|aoi)_victory/.test(k)) && !V.say('ryo','victory',null,{force:true});}""")
            check('random_victory_pool_removed', removed)
            rules = await pg.evaluate("()=>window.__vvNewRules||null")
            if rules:
                check('new_scene_exchange_chance_30pct_cooldown_120s', rules.get('chance') == 0.30 and rules.get('cooldown') == 120000, rules)
            for hero, foe, mode in CASES:
                name = '%s_%s_%s' % (hero, foe or 'duel', mode)
                if selected and not any(s in name for s in selected): continue
                try:
                    await asyncio.wait_for(fight(pg, hero, foe, mode, voices), timeout=150)
                except Exception as e:
                    check(name + ':completed', False, repr(e)[:500])
            if not selected or 'extra' in selected:
                try:
                    await asyncio.wait_for(extra(pg, voices), timeout=240)
                except Exception as e:
                    check('extra:completed', False, repr(e)[:500])
            check('zero_pageerrors', not errors, errors[:6])
        finally:
            await b.close()

def timeout_handler(*_):
    raise SystemExit('victory_voice_single_check: hard timeout')

if __name__ == '__main__':
    signal.signal(signal.SIGALRM, timeout_handler)
    signal.alarm(1200)
    asyncio.run(main())
    print('VICTORY VOICE CHECK: %d FAIL' % len(FAILS), flush=True)
    sys.exit(1 if FAILS else 0)
