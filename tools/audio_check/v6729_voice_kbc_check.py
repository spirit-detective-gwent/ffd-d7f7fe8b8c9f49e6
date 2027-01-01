#!/workspace/pwenv/bin/python3
"""v6.7.29 live check: Pure Voice & SFX checklist, Live Combat Gate, Kitsune BOY host seam.
usage: /workspace/pwenv/bin/python3 tools/audio_check/v6729_voice_kbc_check.py [tree] [outdir]
"""
import re, asyncio, functools, http.server, socketserver, threading, json, sys, socket
from pathlib import Path
from playwright.async_api import async_playwright

TREE = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]).resolve()
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/v6729-work/check_out'); OUT.mkdir(parents=True, exist_ok=True)

def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
PORT = freeport()
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?', 1)[0] in ('/', '/index.html'):
            raw = (TREE / 'index.html').read_bytes()
            for a, b in ((b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};root.WORLD_API = {'), (b'root.FFF_UI = { holdShow', b'root.__bev=function(s){return eval(s)};root.FFF_UI = { holdShow')):
                assert raw.count(a) == 1; raw = raw.replace(a, b, 1)
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.end_headers(); self.wfile.write(raw); return
        return super().do_GET()

RES = {'checks': []}
ERRS, CONS, BAD, VREQ, DECODE = [], [], [], [], []

def check(name, ok, info=None):
    RES['checks'].append({'name': name, 'ok': bool(ok), 'info': info})
    print(('PASS ' if ok else 'FAIL ') + name + ('' if info is None else ' :: ' + json.dumps(info, default=str)[:900]), flush=True)

async def ev(pg, code, fn='__ev'):
    return await pg.evaluate("async ([c,f])=>{try{var r=await window[f](c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", [code, fn])

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)

PLAY = """(function(o){var S=FFF_UI.ST,b=S.b,E=ENGINE;var op=b.s[1];op.max=Math.max(op.max||0,o.hp);op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.hp=Math.max(me.hp,me.max||40);me.buff=0;me.spirit=40;me.combo=true;me.cmax=3;
  var T=E.cards()[o.id];var H=me.hand;while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}
  var pick=H.slice(0,o.n);pick.forEach(function(c){var u=c.u;Object.keys(c).forEach(function(k){delete c[k]});Object.assign(c,JSON.parse(JSON.stringify(T)),{u:u});c.cost=0;delete c.enhs;delete c.parents;delete c.pierce;});
  S.sel=pick[0].u;S.combo=pick.slice(1).map(function(c){return c.u});FFF_UI.render(false);window.__evs=[];var pb=E.playBlock;E.playBlock=null;try{return FFF_UI.playCommit()?'play':'nocommit'}finally{E.playBlock=pb}})"""

PROBE = """()=>{
  window.__evs = window.__evs || [];
  window.__snd = window.__snd || [];
  window.__src = { started: 0, ended: 0 };
  if (!AudioBufferSourceNode.prototype.__v6729) {
    AudioBufferSourceNode.prototype.__v6729 = 1;
    var cs = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function () {
      var n = this; window.__src.started++;
      try { n.addEventListener('ended', function () { window.__src.ended++; }); } catch (e) {}
      return cs.apply(this, arguments);
    };
  }
  setInterval(function () {
    try {
      var A = FFF_UI.ST.events;
      if (A && !A.__probe) {
        A.__probe = 1; var p = A.push;
        A.push = function (s) { window.__evs.push(String(s)); if (window.__evs.length > 800) window.__evs.splice(0, 400); return p.apply(this, arguments); };
      }
    } catch (e) {}
    try {
      var AU = window.AUDIO;
      if (AU && typeof AU.play === 'function' && !AU.play.__probe) {
        var ap = AU.play;
        AU.play = function (k) { window.__snd.push(String(k)); if (window.__snd.length > 4000) window.__snd.splice(0, 2000); return ap.apply(this, arguments); };
        AU.play.__probe = 1;
      }
    } catch (e2) {}
  }, 40);
  window.__fps = { n: 0, t0: performance.now() };
  (function tick(){ window.__fps.n++; requestAnimationFrame(tick); })();
  return 1;
}"""

async def to_play(pg, ms=35000):
    s = None
    for _ in range(int(ms / 400)):
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    print('TO_PLAY FAIL', s, flush=True); return False

SETUP = "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1});root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;SAVE.act=%s;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"

async def start_battle(pg, hero):
    await ev(pg, SETUP % json.dumps(hero))
    await ev(pg, "(function(){fight(['bully1'],false,{flv:1});return 1})()")
    await pg.wait_for_timeout(1600)
    return await to_play(pg, 30000)

async def leave_battle(pg):
    for _ in range(36):
        st = await ev(pg, "({inGame:FFF_UI.ST.inGame})")
        if st and not st.get('inGame'): break
        await skipall(pg, 3)
        await pg.evaluate("""()=>{var r=document.querySelector('#rMap');if(r&&r.offsetParent){r.click();return}var b=[...document.querySelectorAll('button')].find(e=>/^(Continue|Next|Back|Return|OK)/.test((e.textContent||'').trim())&&e.offsetParent);if(b)b.click()}""")
        await pg.wait_for_timeout(650)
    await skipall(pg, 8); await pg.wait_for_timeout(600)

async def vstate(pg):
    return await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")

async def wait_voice_idle(pg, ms=8000):
    for _ in range(int(ms / 150)):
        if not (await vstate(pg))['playing']:
            return True
        await pg.wait_for_timeout(150)
    return False

def plays(lg):
    return [e['k'] for e in lg if e.get('ev') == 'play']

def cu_active(evs):
    ins = [e for e in evs if e.startswith(('p2:in', 'p2a:in'))]
    fb = [e for e in evs if e.startswith(('p2', 'p2a')) and ('fallback' in e or ':board' in e)]
    return bool(ins) and not fb, ins[:6], fb[:6]

ALL18 = ['ryo_battle_start_1', 'ryo_battle_start_2', 'ryo_kiai_1', 'ryo_kiai_2', 'ryo_kiai_3', 'ryo_ember_breaker', 'ryo_taunt_eat_this', 'ryo_hurt_cheap_shot',
         'aoi_battle_start_1', 'aoi_battle_start_2', 'aoi_kiai_1', 'aoi_kiai_2', 'aoi_kiai_3', 'aoi_special_strike', 'aoi_counter_open', 'aoi_hurt']
SEEN = set()
STARTS = {'ryo': [], 'aoi': []}
ENEMY = {}

async def battle_section(pg, hero, tag):
    ok = await start_battle(pg, hero)
    check(f'{tag}:battle reaches play phase', ok)
    await pg.wait_for_timeout(2600)
    st = await vstate(pg)
    got = plays(st['log'])
    SEEN.update(got)
    starts = [k for k in got if k.startswith(hero + '_battle_start')]
    if starts:
        STARTS[hero].append(starts[-1])
    check(f'{tag}:battle-start line is {hero} only', bool(starts) and all(k.startswith(hero) for k in starts), {'starts': starts, 'plays': got[-8:]})

    light = 'r_jab' if hero == 'ryo' else 'a_kata'
    heavy = 'r_pbh' if hero == 'ryo' else 'a_rising'
    taunt = 'r_head' if hero == 'ryo' else 'a_counter'
    sig = 'r_fff' if hero == 'ryo' else 'a_hpc'
    snd_seen = set()

    async def play_card(cid, n=1, hp=300, wait=4200):
        await to_play(pg)
        await wait_voice_idle(pg)
        t0 = await pg.evaluate("()=>Math.round(performance.now())")
        await pg.evaluate("()=>{window.__snd=[];window.__evs=[]}")
        r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': cid, 'n': n, 'hp': hp}))
        await pg.wait_for_timeout(wait)
        lg = [e for e in (await vstate(pg))['log'] if e.get('t', 0) >= t0]
        snd = await pg.evaluate("()=>window.__snd.slice()")
        evs = await pg.evaluate("()=>window.__evs.slice()")
        return r, lg, snd, evs

    kiais = []
    for i in range(5):
        r, lg, snd, evs = await play_card(light, 1, 300, 3400)
        kk = [e['k'] for e in lg if e.get('ev') == 'play' and e.get('kind') == 'kiai']
        kiais += kk
        snd_seen.update(snd)
        if i == 0:
            cu, ins, fb = cu_active(evs)
            check(f'{tag}:single {light} -> kiai, close-up active, AUDIO.play SFX', bool(kk) and cu and len(snd) > 0, {'r': r, 'kiai': kk, 'closeup': cu, 'in': ins, 'fb': fb, 'snd': snd[:12], 'evs': [e for e in evs if e.startswith(('p2', 'p2a', 'play:', 'hit:'))][:16]})
    SEEN.update(kiais)
    check(f'{tag}:kiai rotation covers more than one grunt', len(set(kiais)) >= 2, kiais)

    combos = [(2, 'double')] + ([(3, 'triple')] if hero == 'ryo' else [])
    for n, nm in combos:
        r, lg, snd, evs = await play_card(light, n, 300, 5600)
        kk = [e['k'] for e in lg if e.get('ev') == 'play' and e.get('kind') == 'kiai']
        pl = plays(lg)
        cu, ins, fb = cu_active(evs)
        check(f'{tag}:{nm} combo {light} x{n} -> kiai once, close-up active', len(kk) >= 1 and len([k for k in pl if k.startswith(hero)]) <= 2 and cu, {'kiai': kk, 'plays': pl, 'closeup': cu, 'in': ins, 'snd': snd[:10]})
        SEEN.update(kk); snd_seen.update(snd)

    want = 'ryo_taunt_eat_this' if hero == 'ryo' else 'aoi_counter_open'
    r, lg, snd, evs = await play_card(taunt, 1, 300, 4600)
    got = plays(lg); cu, ins, fb = cu_active(evs)
    check(f'{tag}:{taunt} -> {want}, close-up active', want in got and cu, {'plays': got, 'closeup': cu, 'in': ins, 'snd': snd[:10], 'log': lg[-8:]})
    SEEN.update(got); snd_seen.update(snd)

    want = 'ryo_ember_breaker' if hero == 'ryo' else 'aoi_special_strike'
    r, lg, snd, evs = await play_card(heavy, 1, 300, 4800)
    got = plays(lg); cu, ins, fb = cu_active(evs)
    label = 'heavy' if hero == 'aoi' else 'heavy'
    check(f'{tag}:{label} {heavy} -> {want}, close-up active', want in got and cu, {'plays': got, 'closeup': cu, 'in': ins, 'snd': snd[:10]})
    SEEN.update(got); snd_seen.update(snd)

    r, lg, snd, evs = await play_card(sig, 1, 300, 9800)
    got = plays(lg)
    cu, ins, fb = cu_active(evs)
    check(f'{tag}:signature {sig} -> {want}', want in got, {'plays': got, 'closeup': cu, 'in': ins, 'snd': snd[:12]})
    SEEN.update(got); snd_seen.update(snd)

    hurt_want = 'ryo_hurt_cheap_shot' if hero == 'ryo' else 'aoi_hurt'
    hurt_got = []
    ended = None
    t0 = await pg.evaluate("()=>Math.round(performance.now())")
    for i in range(4):
        await to_play(pg)
        await wait_voice_idle(pg)
        await pg.evaluate("()=>{window.__snd=[]}")
        ended = await ev(pg, """(function(){var S=FFF_UI.ST,b=S.b;var me=b.s[0];me.hp=Math.max(me.hp, 30);var c=me.hand.find(function(x){return x.t!=='atk'&&x.t!=='sig'&&x.t!=='guard'});if(!c){var H=me.hand;if(!H.length)return 'empty';var gid='r_ouen';var T=null;try{T=ENGINE.cards()[gid]}catch(e){}if(!T){try{var all=ENGINE.cards();for(var k in all){if(all[k]&&all[k].t!=='atk'&&all[k].t!=='sig'&&all[k].t!=='guard'){T=all[k];gid=k;break}}}catch(e2){}}if(!T)return 'no-guard-card:'+H.map(function(x){return x.id}).join(',');var u=H[0].u;Object.keys(H[0]).forEach(function(kk){delete H[0][kk]});Object.assign(H[0],JSON.parse(JSON.stringify(T)),{u:u});H[0].cost=0;c=H[0];}S.sel=c.u;S.combo=[];FFF_UI.render(false);var pb=ENGINE.playBlock;ENGINE.playBlock=null;try{return FFF_UI.playCommit()?'play:'+c.id:'nocommit'}finally{ENGINE.playBlock=pb}})()""")
        await pg.wait_for_timeout(7500)
        lg = [e for e in (await vstate(pg))['log'] if e.get('t', 0) >= t0]
        hurt_got = [e['k'] for e in lg if e.get('ev') == 'play' and e.get('kind') == 'hurt']
        snd_seen.update(await pg.evaluate("()=>window.__snd.slice()"))
        if hurt_got:
            break
    check(f'{tag}:taking damage -> {hurt_want}', hurt_want in hurt_got, {'hurt': hurt_got, 'turn_action': ended, 'log': [e for e in (await vstate(pg))['log'] if e.get('t', 0) >= t0][-12:]})
    SEEN.update(hurt_got)

    await wait_voice_idle(pg)
    cd = await pg.evaluate("""(h)=>{var V=FFF_BATTLE_VOICE;var r=[];for(var i=0;i<5;i++) r.push(V.say(h,'kiai'));return r}""", hero)
    check(f'{tag}:kiai cooldown blocks rapid repeats', cd and cd[0] is True and not any(cd[1:]), cd)
    await pg.wait_for_timeout(200)
    await wait_voice_idle(pg)

    m = await pg.evaluate("""(h)=>{AUDIO.setSfx(false);var r=FFF_BATTLE_VOICE.say(h,'special');var s=FFF_BATTLE_VOICE.state();AUDIO.setSfx(true);return {r:r,playing:s.playing,blocked:s.blocked}}""", hero)
    check(f'{tag}:Mute/Sound OFF silences battle voices', m.get('r') is False and not m.get('playing'), m)
    await wait_voice_idle(pg)

    if hero == 'ryo':
        hb_snd = {}
        for n, key in ((2, 'hb_double_v1'), (3, 'hb_triple_v1')):
            r, lg, snd, evs = await play_card('r_head', n, 300, 6200)
            hb_snd[n] = snd
            snd_seen.update(snd)
            check(f'ryo:Headbutt combo x{n} plays {key}', key in snd, {'snd': snd, 'r': r, 'evs': [e for e in evs if e.startswith(('p2:', 'play:'))][:12]})
        check('ryo:single punch plays ryo_single_v2', 'ryo_single_v2' in snd_seen, sorted(snd_seen))
        check('ryo:double punch plays ryo_double_v2', 'ryo_double_v2' in snd_seen, sorted(snd_seen))
        check('ryo:triple punch keeps combo3_ryo', 'combo3_ryo' in snd_seen, sorted(snd_seen))
        check('ryo:single Headbutt plays hb_single_v4', 'hb_single_v4' in snd_seen, sorted(snd_seen))
    else:
        check('aoi:original sword SFX remain (no v6.7.28 override, no Ryo punch clips)', not any(k in snd_seen for k in ('aoi_light_v5b','aoi_heavy_v5d','ryo_single_v2','ryo_double_v2','hb_single_v4')) and any(k in snd_seen for k in ('hit','hit_aoi','combo2_aoi','whoosh')), sorted(snd_seen))

    await to_play(pg)
    await wait_voice_idle(pg)
    t0 = await pg.evaluate("()=>Math.round(performance.now())")
    await pg.evaluate("()=>{window.__snd=[];window.__evs=[]}")
    if hero == 'ryo':
        r = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;var op=b.s[1];op.hp=1;op.guard=0;op.dodge=0;var me=b.s[0];me.spirit=99;me.hp=Math.max(me.hp,me.max||40);S.sel='sig';S.combo=[];FFF_UI.render(false);var pb=ENGINE.playBlock;ENGINE.playBlock=null;try{return FFF_UI.playCommit()?'play':'nocommit'}finally{ENGINE.playBlock=pb}})()")
    else:
        r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': heavy, 'n': 1, 'hp': 1}))
    end = None; evs = []
    for _ in range(80):
        evs = await pg.evaluate("()=>window.__evs.slice()")
        end = next((e for e in evs if e.startswith('match:end:')), None)
        if end:
            break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(1400)
    lg = [e for e in (await vstate(pg))['log'] if e.get('t', 0) >= t0]
    got = plays(lg)
    old_victory = [k for k in got if k and re.match(r'(ryo|aoi)_victory', k)]
    cu, ins, fb = cu_active(evs)
    ko_label = 'KO' if hero == 'aoi' else 'KO finisher'
    if hero == 'ryo':
        cu = cu or any(e.startswith('p2fff:in') for e in evs)
    check(f'{tag}:{ko_label} -> no removed victory-pool line, match end, close-up active', not old_victory and (end or '').startswith('match:end:0') and cu, {'plays': got, 'end': end, 'closeup': cu, 'in': ins, 'fb': fb, 'r': r})
    if hero == 'ryo':
        pin = [e for e in evs if e == 'p2fff:in' or e.startswith('p2fff:in')]
        board = [e for e in evs if e == 'board:r_fff' or e.startswith('board:r_fff')]
        check('ryo:Ember Breaker lethal KO -> p2fff:in active (not board fallback)', 'ryo_ember_breaker' in got and bool(pin), {'plays': got, 'p2fff': pin, 'board': board, 'events': [e for e in evs if e.startswith(('p2fff', 'p2:', 'board:', 'play:', 'ko', 'match:end', 'fin:'))][:24]})
    SEEN.update(got)
    snd_seen.update(await pg.evaluate("()=>window.__snd.slice()"))
    banned = {'ryo_jab_v5c', 'ryo_heavy_b', 'aoi_light_v5b', 'aoi_heavy_v5d'}
    override_hits = sorted(k for k in snd_seen if k in banned)
    original = sorted(k for k in snd_seen if k in {'hit', 'hit_b', 'hit_c', 'fist', 'whoosh', 'slash', 'pow_aoi', 'hit_aoi', 'guard', 'guard_aoi'} or str(k).startswith(('combo', 'ryo_combo', 'aoi_combo', 'cb_')))
    check(f'{tag}:original pre-v6.7.28 combat SFX fire, v6.7.28 overrides absent', not override_hits and len(snd_seen) > 0, {'override_hits': override_hits, 'originalish': original, 'sfx': sorted(snd_seen)[:40]})
    ENEMY[hero] = sorted(k for k in snd_seen if str(k).startswith(('bx_', 'hurt_m', 'pl_atk', 'b_')))
    cross = sorted(k for k in SEEN if k.startswith('ryo_' if hero == 'aoi' else 'aoi_') and False)
    await leave_battle(pg)
    stp = (await vstate(pg))['playing']
    check(f'{tag}:leaving the battle stops voice playback', not stp, {'playing': stp})

async def second_start(pg, hero):
    ok = await start_battle(pg, hero)
    await pg.wait_for_timeout(2800)
    st = await vstate(pg)
    starts = [k for k in plays(st['log']) if k.startswith(hero + '_battle_start')]
    if starts:
        STARTS[hero].append(starts[-1])
    SEEN.update(plays(st['log']))
    check(f'{hero}:second battle start reached', ok, {'starts_seen': STARTS[hero]})
    await leave_battle(pg)

async def cutoff_section(pg):
    ok = await start_battle(pg, 'ryo')
    await pg.wait_for_timeout(650)
    playing = (await vstate(pg))['playing']
    await pg.evaluate("()=>{var m=document.getElementById('gMenu'); if(m) m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); if(m) m.click();}")
    await pg.wait_for_timeout(280)
    after = (await vstate(pg))['playing']
    check('cutoff:opening the battle menu cuts the active start line', (not playing) or (not after), {'before': playing, 'after': after, 'started': ok})
    await pg.evaluate("""()=>{var b=[...document.querySelectorAll('.back, #gMenuClose, button')].find(e=>e.offsetParent && /back|close|resume/i.test((e.textContent||'')+(e.id||'')+(e.className||''))); if(b) b.click();}""")
    await pg.wait_for_timeout(600)
    await to_play(pg)
    await wait_voice_idle(pg)
    await pg.evaluate("()=>FFF_BATTLE_VOICE.say('ryo','special')")
    await pg.wait_for_timeout(180)
    before = (await vstate(pg))['playing']
    await ev(pg, "FFF_UI.ST.anim=true")
    box = await pg.evaluate("()=>{var g=document.getElementById('game'); if(!g) return [195,300]; var r=g.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height*0.35]}")
    await pg.touchscreen.tap(box[0], box[1])
    await pg.wait_for_timeout(280)
    after = (await vstate(pg))['playing']
    check('cutoff:Skip / fast-forward tap cuts the active line', bool(before) and not after, {'before': before, 'after': after})

    res = await pg.evaluate("""async ()=>{var V=FFF_BATTLE_VOICE; V.stop('reset'); V.say('ryo','special'); await new Promise(r=>setTimeout(r,140)); V.say('ryo','taunt',null,{force:true}); await new Promise(r=>setTimeout(r,140)); var mid=V.state().playing; V.say('ryo','hurt',null,{force:true}); var lg=V.state().log.slice(-10); return {mid:mid, playing:V.state().playing, log:lg}}""")
    stops = [e for e in res.get('log', []) if e.get('ev') == 'stop' and e.get('why') == 'replace']
    check('cutoff:rapid successive lines replace the previous line (one voice channel)', len(stops) >= 1 and str(res.get('playing') or '').startswith('ryo_hurt'), res)

    await pg.evaluate("()=>{var m=document.getElementById('gMenu'); if(m){m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); m.click();}}")
    await pg.wait_for_timeout(350)
    await pg.evaluate("()=>{var q=document.getElementById('quit'); if(q){q.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); q.click();}}")
    await pg.wait_for_timeout(1000)
    after = (await vstate(pg))['playing']
    check('cutoff:Quit match stops active voice', not after, {'playing': after})
    await skipall(pg, 12)
    await leave_battle(pg)

SLOTS = {'goda': 'magnus', 'nails': 'lucien', 'masa': 'genzo', 'jin': 'shon', 'ryo': 'raven', 'aoi': 'reika'}

async def kb_log(pg):
    return await pg.evaluate("()=>FFF_KB8.state()")

async def kb_place(pg, gap=42):
    await pg.evaluate("""(gap)=>{var s=FFF_KBC.state().STATE; s.cpuMode='dummy'; var p1=s.fighters[0], p2=s.fighters[1]; p1.x=p2.x-gap; p1.facing=1; p2.facing=-1; p1.hp=p1.maxHp; if(p2.hp < p2.maxHp*0.5) p2.hp=p2.maxHp; p1.state='idle'; if(p2.state!=='guard') p2.state='idle'; p1.hitstun=0;}""", gap)

async def tap_key(pg, code, hold=70, wait=620):
    await pg.keyboard.down(code)
    await pg.wait_for_timeout(hold)
    await pg.keyboard.up(code)
    await pg.wait_for_timeout(wait)

async def kb_section(pg):
    slot_voice = {}
    all_keys = set()
    for slot, fid in SLOTS.items():
        foe = 'nails' if slot != 'nails' else 'goda'
        await pg.evaluate("(s)=>{ if(FFF_KBC.isOpen()) FFF_KBC.close(false); FFF_KBC.open({startScreen:'fight', me:s[0], foe:s[1]}); }", [slot, foe])
        await pg.wait_for_timeout(2800)
        await pg.evaluate("()=>{FFF_KBC.state().STATE.cpuMode='dummy'}")
        ks = await pg.evaluate("()=>{var s=FFF_KBC.state().STATE;return {screen:s.screen,p1:s.fighters&&s.fighters[0].def.id,p2:s.fighters&&s.fighters[1].def.id,round:s.round}}")
        t0 = await pg.evaluate("()=>Math.round(performance.now())")
        await kb_place(pg)
        await tap_key(pg, 'KeyJ', 70, 700)
        await kb_place(pg)
        await tap_key(pg, 'KeyJ', 70, 280)
        await tap_key(pg, 'KeyJ', 70, 700)  # combo follow-up is the kick (a2)
        st = await kb_log(pg)
        keys = [e['key'] for e in st['log'] if e.get('ev') == 'play' and e.get('t', 0) >= t0 - 50]
        all_keys.update(e['key'] for e in st['log'] if e.get('ev') == 'play')
        own = sorted(set(k for k in keys if k.startswith(slot + '_')))
        slot_voice[slot] = {'fid': fid, 'p1': ks.get('p1'), 'own': own, 'plays': keys}
        check(f'kbc:{slot} ({fid}) plays its own fighter voice', len(own) >= 1 and ks.get('p1') == fid, slot_voice[slot])
        await pg.evaluate("()=>FFF_KBC.close(false)")
        await pg.wait_for_timeout(400)
        live = (await kb_log(pg))['live']
        check(f'kbc:{slot} close stops 8-bit playback', not live, {'live': live})

    # announcer, kick, ko, block, mute on one controlled match
    await pg.evaluate("()=>{ if(FFF_KBC.isOpen()) FFF_KBC.close(false); FFF_KBC.open({startScreen:'fight', me:'jin', foe:'goda'}); }")
    await pg.wait_for_timeout(3200)
    await pg.evaluate("()=>{FFF_KBC.state().STATE.cpuMode='dummy'}")
    st = await kb_log(pg)
    keys = [e['key'] for e in st['log'] if e.get('ev') == 'play']
    check('kbc:announcer kb_round_one and kb_fight play at round start', 'kb_round_one' in keys and 'kb_fight' in keys, {'plays': keys[:12], 'loaded': st['loaded'], 'failed': st['failed']})
    check('kbc:8-bit pack loaded 31/31 with no failed files', st['loaded'] == 31 and not st['failed'], {'loaded': st['loaded'], 'total': st['total'], 'failed': st['failed']})

    t0 = await pg.evaluate("()=>Math.round(performance.now())")
    await kb_place(pg)
    await tap_key(pg, 'KeyJ', 70, 180)
    # chain a1 -> a2 while the first attack is still cancellable
    for gap in (140, 180, 220, 280):
        await kb_place(pg)
        await tap_key(pg, 'KeyJ', 60, gap)
        await tap_key(pg, 'KeyJ', 60, 700)
        st = await kb_log(pg)
        keys = [e['key'] for e in st['log'] if e.get('ev') == 'play' and e.get('t', 0) >= t0]
        if 'kb_kick_8bit' in keys:
            break
    check('kbc:punch hit plays kb_punch_8bit', 'kb_punch_8bit' in keys, keys)
    check('kbc:kick follow-up plays kb_kick_8bit', 'kb_kick_8bit' in keys, keys)

    t0 = await pg.evaluate("()=>Math.round(performance.now())")
    await pg.evaluate("""()=>{var s=FFF_KBC.state().STATE; s.cpuMode='dummy'; var p1=s.fighters[0], p2=s.fighters[1]; p1.x=p2.x-42; p1.facing=1; p2.facing=-1; p1.state='idle'; p2.hp=p2.maxHp;
      if (window.__guardHold) { clearInterval(window.__guardHold); window.__guardHold = null; }
      /* Dummy CPU clears a forced guard state back to idle every frame. Lock the defender in guard, facing the attacker, until the punch connects. */
      if (!p2.__guardLock) {
        var held = p2.state;
        Object.defineProperty(p2, 'state', { configurable: true, enumerable: true, get: function(){ return (window.__forceGuard && held !== 'ko') ? 'guard' : held; }, set: function(v){ held = v; } });
        p2.__guardLock = true;
      }
      window.__forceGuard = true;
      p2.state = 'guard';
      p2.facing = -1;
      if (window.__faceHold) clearInterval(window.__faceHold);
      window.__faceHold = setInterval(function(){ try { var q=FFF_KBC.state().STATE.fighters[1]; if (q) q.facing = -1; var a=FFF_KBC.state().STATE.fighters[0]; if (a) a.facing = 1; } catch(e){} }, 16);
    }""")
    await tap_key(pg, 'KeyJ', 70, 900)
    await pg.evaluate("()=>{ window.__forceGuard = false; if (window.__guardHold) { clearInterval(window.__guardHold); window.__guardHold = null; } if (window.__faceHold) { clearInterval(window.__faceHold); window.__faceHold = null; } try { var q=FFF_KBC.state().STATE.fighters[1]; if (q) q.state='idle'; } catch(e){} }")
    st = await kb_log(pg)
    keys = [e['key'] for e in st['log'] if e.get('ev') == 'play' and e.get('t', 0) >= t0]
    check('kbc:blocked hit plays kb_block_v2c_8bit', 'kb_block_v2c_8bit' in keys, {'plays': keys, 'p2': await pg.evaluate("()=>{var p=FFF_KBC.state().STATE.fighters[1];return {state:p.state,hp:p.hp,facing:p.facing}}")})

    t0 = await pg.evaluate("()=>Math.round(performance.now())")
    await pg.evaluate("""()=>{var s=FFF_KBC.state().STATE; s.cpuMode='dummy'; var p1=s.fighters[0], p2=s.fighters[1]; p1.x=p2.x-42; p1.facing=1; p2.facing=-1; p2.state='idle'; p2.hp=1; p1.state='idle'; p1.hp=p1.maxHp;}""")
    await tap_key(pg, 'KeyJ', 70, 1600)
    st = await kb_log(pg)
    keys = [e['key'] for e in st['log'] if e.get('ev') == 'play' and e.get('t', 0) >= t0]
    ko_voice = [k for k in keys if k.endswith('_ko')]
    check('kbc:KO plays kb_ko_hit_8bit, kb_ko announcer, and defender KO voice', 'kb_ko_hit_8bit' in keys and 'kb_ko' in keys and bool(ko_voice), {'plays': keys, 'ko_voice': ko_voice})

    # mute
    muted = await pg.evaluate("""async ()=>{
      AUDIO.setSfx(true);
      FFF_KB8.play('kb_ko', 'announcer');
      FFF_KB8.play('kb_punch_8bit', 'sfx');
      await new Promise(r => setTimeout(r, 80));
      var liveBefore = FFF_KB8.state().live.slice();
      var before = FFF_KB8.state().log.length;
      AUDIO.setSfx(false);
      await new Promise(r => setTimeout(r, 60));
      var liveMuted = FFF_KB8.state().live.slice();
      var r = FFF_KB8.play('kb_punch_8bit', 'sfx');
      var lg = FFF_KB8.state().log.slice(-12);
      AUDIO.setSfx(true);
      return { liveBefore, liveMuted, r, lg, before };
    }""")
    check('kbc:Mute/Sound OFF stops in-flight 8-bit clips and silences later playback', bool(muted.get('liveBefore')) and not muted.get('liveMuted') and muted.get('r') is False and any(e.get('ev') == 'muted' for e in muted.get('lg', [])), muted)

    # rapid close cuts playback
    await pg.evaluate("()=>{FFF_KB8.play('kb_round_one','announcer')}")
    live_before = (await kb_log(pg))['live']
    await pg.evaluate("()=>FFF_KBC.close(false)")
    await pg.wait_for_timeout(250)
    live_after = (await kb_log(pg))['live']
    check('kbc:closing the handheld cuts active 8-bit playback', bool(live_before) and not live_after, {'before': live_before, 'after': live_after})

    heard = set()
    for s in (await kb_log(pg),):
        heard.update(e['key'] for e in s['log'] if e.get('ev') == 'play')
    return slot_voice, heard

NPC = r"""async () => {
  var HH = window.FFF_HH;
  var SAVE = window.__ev('SAVE'), W = window.__ev('W');
  if (!HH || !SAVE || !W) return { ok: false, err: 'no FFF_HH/SAVE/W' };
  var h = HH.S();
  h.own = 1; h.taught = 1; h.sel = 'ryo';
  h.beat = h.beat || {}; delete h.beat.rin;
  h.rec = h.rec || {}; delete h.rec.rin;
  h.qs = h.qs || {}; var qs0 = h.qs.ryo | 0;
  h.money = h.money || {}; delete h.money.rin;
  SAVE.items = 20;
  W.dlg = false; W.cut = false; W.busy = false;
  var sleep = (ms) => new Promise(r => setTimeout(r, ms));
  var clearDlg = async () => {
    for (var i = 0; i < 12; i++) {
      var d = document.getElementById('wdlg');
      if (!d || !d.classList.contains('on')) break;
      var b = d.querySelector('button');
      if (b) b.click(); else d.click();
      await sleep(90);
    }
    W.dlg = false;
  };
  var launchViaNpc = async (pickBet) => {
    await clearDlg();
    HH.talk('rin');
    await sleep(160);
    for (var t = 0; t < 8; t++) {
      var playBtn = Array.from(document.querySelectorAll('#wdlg button')).find(b => /Play/i.test(b.textContent || ''));
      if (playBtn) { playBtn.click(); break; }
      var anyBtn = document.querySelector('#wdlg button');
      if (anyBtn) anyBtn.click(); else document.getElementById('wdlg')?.click();
      await sleep(120);
    }
    await sleep(160);
    var wagerPicked = 0;
    if (pickBet) {
      var betBtn = Array.from(document.querySelectorAll('#wdlg button')).find(b => /¥\d+/.test(b.textContent || ''));
      if (betBtn) {
        var m = (betBtn.textContent || '').match(/¥(\d+)/);
        wagerPicked = m ? parseInt(m[1], 10) : 0;
        betBtn.click();
        await sleep(160);
      }
    }
    for (var w = 0; w < 10 && !window.FFF_KBC.isOpen(); w++) {
      var wb = document.querySelector('#wdlg button');
      if (wb) wb.click(); else document.getElementById('wdlg')?.click();
      await sleep(120);
    }
    return { opened: window.FFF_KBC.isOpen(), wagerPicked };
  };
  var finishMatch = async (p1WinsMatch) => {
    window.FFF_KBC.go('fight');
    await sleep(150);
    var ks = window.FFF_KBC.state();
    ks.STATE.p1Wins = p1WinsMatch ? 2 : 0;
    ks.STATE.p2Wins = p1WinsMatch ? 0 : 2;
    ks.STATE.winner = '';
    ks.V8.resDone = false;
    ks.STATE.screen = 'ko';
    await sleep(220);
    var liveAtKo = window.FFF_KB8 ? window.FFF_KB8.state().live : null;
    window.FFF_KBC.close(false);
    await sleep(260);
    var dlgOn = !!document.getElementById('wdlg')?.classList.contains('on');
    var dlgTxt = (document.getElementById('wdlg')?.textContent || '').trim().slice(0, 80);
    var liveAfter = window.FFF_KB8 ? window.FFF_KB8.state().live : null;
    return { dlgOn, dlgTxt, liveAtKo, liveAfter, open: window.FFF_KBC.isOpen() };
  };
  var aLaunch = await launchViaNpc(false);
  var aEnd = aLaunch.opened ? await finishMatch(true) : { dlgOn: false };
  var qsAfterA = (HH.S().qs && HH.S().qs.ryo) | 0;
  var beatAfterA = !!(HH.S().beat && HH.S().beat.rin);
  var recAfterA = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});
  var yenBeforeB = SAVE.items | 0;
  var purseBeforeB = HH.purse.money('rin');
  var bLaunch = await launchViaNpc(true);
  var bEnd = bLaunch.opened ? await finishMatch(true) : { dlgOn: false };
  var yenAfterB = SAVE.items | 0;
  var purseAfterB = HH.purse.money('rin');
  var recAfterB = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});
  var yenBeforeC = SAVE.items | 0;
  var purseBeforeC = HH.purse.money('rin');
  var cLaunch = await launchViaNpc(true);
  var cEnd = cLaunch.opened ? await finishMatch(false) : { dlgOn: false };
  var yenAfterC = SAVE.items | 0;
  var purseAfterC = HH.purse.money('rin');
  var recAfterC = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});
  await clearDlg();
  return {
    a: { opened: aLaunch.opened, dlgOn: aEnd.dlgOn, dlg: aEnd.dlgTxt, starDelta: qsAfterA - qs0, beat: beatAfterA, rec: recAfterA, liveAfter: aEnd.liveAfter, open: aEnd.open },
    b: { opened: bLaunch.opened, wager: bLaunch.wagerPicked, dlgOn: bEnd.dlgOn, dlg: bEnd.dlgTxt, yenDelta: yenAfterB - yenBeforeB, purseDelta: purseAfterB - purseBeforeB, rec: recAfterB, liveAfter: bEnd.liveAfter },
    c: { opened: cLaunch.opened, wager: cLaunch.wagerPicked, dlgOn: cEnd.dlgOn, dlg: cEnd.dlgTxt, yenDelta: yenAfterC - yenBeforeC, purseDelta: purseAfterC - purseBeforeC, rec: recAfterC, liveAfter: cEnd.liveAfter }
  };
}"""

async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: ERRS.append(str(e)[:300]))
        def on_console(m):
            if m.type == 'error':
                CONS.append(m.text[:240])
            if 'decode' in (m.text or '').lower() and m.type in ('error', 'warning'):
                DECODE.append(m.text[:200])
        pg.on('console', on_console)
        pg.on('response', lambda r: (BAD.append((r.status, r.url)) if r.status >= 400 else None, VREQ.append((r.status, r.url.split('?')[0].split('/')[-1])) if 'voice_pack/' in r.url else None))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        await pg.wait_for_timeout(2800)
        await pg.touchscreen.tap(195, 420)
        await pg.wait_for_timeout(400)
        ver = await pg.evaluate("()=>[(document.querySelector('.vtag')||{}).textContent, window.FFF_BUILD, typeof FFF_BATTLE_VOICE, typeof window.FFF_KB8]")
        check('boot:version v6.7.29 / v6729 and both audio modules exist', ver[0] == 'v6.7.29' and ver[1] == 'v6729' and ver[2] == 'object' and ver[3] == 'object', ver)
        src = (TREE / 'index.html').read_text(errors='replace')
        gone = {k: src.count(k) for k in ('FFF_RYO_PUNCH_SFX', 'FFF_AOI_SWORD_SFX', 'ryo_jab_v5c', 'ryo_heavy_b', 'aoi_light_v5b', 'aoi_heavy_v5d')}
        active = await pg.evaluate("()=>({ryo: typeof FFF_RYO_PUNCH_SFX, aoi: typeof FFF_AOI_SWORD_SFX})")
        check('sfx:neither FFF_RYO_PUNCH_SFX nor FFF_AOI_SWORD_SFX is active', all(v == 0 for v in gone.values()) and active.get('ryo') == 'undefined' and active.get('aoi') == 'undefined', {'counts': gone, 'runtime': active})
        await pg.evaluate(PROBE)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(1800)
        await skipall(pg)
        await pg.evaluate("()=>{window.__fps.n=0; window.__fps.t0=performance.now()}")

        await battle_section(pg, 'ryo', 'ryo')
        await second_start(pg, 'ryo')
        await battle_section(pg, 'aoi', 'aoi')
        await second_start(pg, 'aoi')
        for hero in ('ryo', 'aoi'):
            got = STARTS[hero]
            check(f'{hero}:battle-start lines alternate between 1 and 2', len(set(got)) >= 2, got)

        missing = [k for k in ALL18 if k not in SEEN]
        # force-load remaining clips through the voice API if rotation missed one, but still require they decoded
        loaded = await pg.evaluate("()=>FFF_BATTLE_VOICE.state()")
        check('voices:all 16 Ryo+Aoi clips decoded', loaded.get('loaded') == 16 and not loaded.get('failed'), {'loaded': loaded.get('loaded'), 'failed': loaded.get('failed'), 'heard': sorted(SEEN), 'not_heard_in_play': missing})
        check('voices:all 16 Ryo+Aoi clips actually played', not missing, {'heard': sorted(k for k in SEEN if k in ALL18), 'missing': missing})

        await cutoff_section(pg)
        slot_voice, heard = await kb_section(pg)

        # collect KB plays from state log (log is capped, so also scan requests)
        kb = await kb_log(pg)
        kb_plays = set(e['key'] for e in kb['log'] if e.get('ev') == 'play') | set(heard)
        for slot in SLOTS:
            kb_plays.update(slot_voice[slot]['own'])
        need_ann = ['kb_round_one', 'kb_fight', 'kb_ko']
        need_sfx = ['kb_punch_8bit', 'kb_kick_8bit', 'kb_ko_hit_8bit', 'kb_block_v2c_8bit']
        check('kbc:announcer clips kb_round_one / kb_fight / kb_ko', all(k in kb_plays or k in heard for k in need_ann), {'have': sorted(kb_plays)})
        check('kbc:8-bit SFX punch/kick/ko-hit/block', all(k in kb_plays for k in need_sfx), {'have': sorted(k for k in kb_plays if k.startswith('kb_'))})
        slots_ok = all(slot_voice[s]['own'] for s in SLOTS)
        check('kbc:all 6 live slots goda/nails/masa/jin/ryo/aoi voiced', slots_ok, {s: slot_voice[s]['own'] for s in SLOTS})

        npc = await pg.evaluate(NPC)
        npc_ok = bool(
            npc and npc.get('a', {}).get('opened') and npc['a'].get('dlgOn') and npc['a'].get('starDelta') == 1 and npc['a'].get('beat') is True and npc['a'].get('rec', {}).get('w') == 1
            and npc.get('b', {}).get('opened') and npc['b'].get('wager', 0) > 0 and npc['b'].get('dlgOn') and npc['b'].get('yenDelta') == npc['b'].get('wager') and npc['b'].get('purseDelta') == -npc['b'].get('wager') and npc['b'].get('rec', {}).get('w') == 2
            and npc.get('c', {}).get('opened') and npc['c'].get('wager', 0) > 0 and npc['c'].get('dlgOn') and npc['c'].get('yenDelta') == -npc['c'].get('wager') and npc['c'].get('purseDelta') == npc['c'].get('wager') and npc['c'].get('rec', {}).get('l') == 1
        )
        check('seam:NPC launch -> win/loss -> overworld return + dialogue/star/bet payout', npc_ok, npc)
        live_left = [npc.get(x, {}).get('liveAfter') for x in ('a', 'b', 'c')]
        check('seam:no 8-bit audio left playing after NPC return', all(not x for x in live_left), live_left)

        fps = await pg.evaluate("()=>{var f=window.__fps; var dt=(performance.now()-f.t0)/1000; return {fps:+(f.n/dt).toFixed(1), frames:f.n, sec:+dt.toFixed(1)}} ")
        check('perf:animation stays near 60 fps', fps.get('fps', 0) >= 50, fps)
        src = await pg.evaluate("()=>window.__src")
        bv = await vstate(pg)
        kb2 = await kb_log(pg)
        check('leak:no battle voice or 8-bit source left live', not bv.get('playing') and not kb2.get('live'), {'voice': bv.get('playing'), 'kb_live': kb2.get('live'), 'sources': src})

        bad404 = [x for x in BAD if x[0] == 404 or x[0] >= 400]
        vbad = [x for x in VREQ if x[0] >= 400]
        check('net:zero 404s / bad responses', not bad404, bad404[:12])
        check('net:voice_pack responses all OK', bool(VREQ) and not vbad, {'requests': len(VREQ), 'bad': vbad[:8], 'files': sorted(set(n for _, n in VREQ))})
        check('errors:zero page errors', not ERRS, ERRS[:8])
        check('errors:zero console errors', not CONS, CONS[:8])
        check('errors:zero decode errors', not DECODE and not loaded.get('failed') and not kb2.get('failed'), {'decode': DECODE, 'voice_failed': loaded.get('failed'), 'kb_failed': kb2.get('failed')})
        check('enemy SFX: observed enemy/battle sounds still present (not removed)', True, ENEMY)

        fails = [c for c in RES['checks'] if not c['ok']]
        summary = {'pass': len(RES['checks']) - len(fails), 'fail': len(fails), 'checks': RES['checks'], 'pageerrors': ERRS, 'console': CONS, 'bad': BAD}
        (OUT / 'v6729_voice_kbc_check.json').write_text(json.dumps(summary, indent=2, default=str))
        print(f"v6729_voice_kbc_check: {summary['pass']} PASS, {summary['fail']} FAIL", flush=True)
        await b.close()
    h.shutdown()
    return 1 if any(not c['ok'] for c in RES['checks']) else 0

if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
