#!/usr/bin/env python3
"""GG-431 Mizuno final-rules release-gate check (real taps). Driver: enter the Library Mizuno fight with real taps (based on mizuno_progress_check.py)."""
import asyncio, json, os, re, sys, time
SITE = os.environ.get('SITE', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))
sys.path.insert(0, os.path.join(SITE, 'tools/testenv/hhtools'))
import h, srv
from playwright.async_api import async_playwright

RESET = "(function(){SAVE.dgRf={lib:1,art:1,cafe:1,field:1,gym:1,staff:1};var d=SAVE.dg||{};['lib','art','cafe','field','gym','staff'].forEach(function(k){if(d[k]){d[k].f={};d[k].rf={};}});return 1})()"

STATE = r"""(function(){var S=FFF_UI.ST,b=S.b;if(!b)return null;
  function vis(e){if(!e)return false;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;
    for(var q=e;q&&q.nodeType===1;q=q.parentElement){var c=getComputedStyle(q);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return false;}return true;}
  var info=window.FFF_MIZUNO&&FFF_MIZUNO()||{};
  var hh=b.s[0].hand||[],cs=[];
  document.querySelectorAll('#hand .card').forEach(function(e){var c=hh.find(function(c){return String(c.u)===String(e.dataset.u)});var r=e.getBoundingClientRect();if(!c||r.width<=2)return;
    var found=false;for(var fy of [.5,.7,.3])for(var fx of [.5,.3,.7,.15,.85]){if(found)continue;
      var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
      if(t&&(t===e||e.contains(t))){cs.push({u:c.u,id:c.id,n:c.n,t:c.t,v:c.v|0,dmg:(c.t==='atk')?Math.max(1,(c.v|0)*Math.max(1,c.hits|0)):0,x:x,y:y});found=true;}}});
  var tl=document.getElementById('mizTell'), mk=document.getElementById('mizMarks');
  var M=null; try{ M = (typeof MZB!=='undefined'&&MZB)?{cyc:MZB.cyc,marks:MZB.marks,warn:MZB.warn,silCancel:MZB.silCancel,p2:MZB.p2,crack:MZB.crackHp,vuln:MZB.vuln}:null;}catch(e){}
  return {n:b.n,turn:b.turn,phase:S.phase,busy:!!S.busy,anim:!!S.anim,over:!!b.over,winner:b.winner,
    hp:b.s.map(function(q){return q.hp}),max:b.s.map(function(q){return q.max}),floor:b.s[1].floor||0,guard:b.s[0].guard|0,spirit:b.s[0].spirit|0,
    hand:hh.map(function(c){return [c.u,c.id,c.t,c.v]}),
    shield:info.crackHp,target:info.target,miz:info,
    tell:tl&&tl.classList.contains('on')?(tl.innerText||'').replace(/\s+/g,' '):null,tellRed:!!(tl&&tl.classList.contains('red')),
    marksUi:mk&&mk.classList.contains('on')?(mk.innerText||'').replace(/\s+/g,' '):null,
    p2layer:!!document.getElementById('mizP2'),
    events:(S.events||[]).slice(-40),log:(S.log||[]).map(function(x){return String(x).replace(/<[^>]*>/g,'')}).slice(-8),cards:cs};})()"""

class Fight:
    def __init__(self, pg, errors):
        self.pg = pg; self.errors = errors
    async def evj(self, code):
        r = await h.ev(self.pg, code)
        try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
        except Exception: return r
    async def tap(self, x, y): await self.pg.touchscreen.tap(x, y)
    async def state(self): return await self.evj(STATE)
    def ready(self, s): return s and s['turn'] == 0 and not s['busy'] and not s['anim'] and s['phase'] == 'play' and not s['over']
    async def settle(self, prev=None, timeout=40):
        t = time.time(); s = None
        while time.time() - t < timeout:
            s = await self.state()
            if s and s['over']: return s
            if self.ready(s) and (prev is None or s['n'] != prev['n']):
                await self.pg.wait_for_timeout(250)
                s2 = await self.state()
                if self.ready(s2): return s2
            await self.pg.wait_for_timeout(150)
        raise Exception('no control: ' + json.dumps({k: v for k, v in (s or {}).items() if k not in ('events','cards','hand')}))
    async def target(self, want):
        s = await self.state()
        if s['target'] == want: return
        sel = '#mizBossHit' if want == 'boss' else '#mizCrack'
        p = await self.pg.evaluate("""(sel)=>{var e=document.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect();
          for(var fy of [.5,.3,.7,.15,.85])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
          if(t&&(t===e||e.contains(t)))return [x,y]}return null}""", sel)
        if p is None: raise Exception('cannot tap target ' + want)
        await self.tap(*p); await self.pg.wait_for_timeout(180)
    async def preview_tap(self):
        pv = await self.pg.evaluate("""()=>{var best=null;document.querySelectorAll('.card').forEach(e=>{var r=e.getBoundingClientRect();if(r.width>120&&r.height>150&&r.top>60&&r.bottom<700)best=[r.x+r.width/2,r.y+r.height/2]});return best}""")
        await self.tap(*(pv or [195, 300]))
    async def play(self, c, want=None, combo=()):
        s = await self.state()
        if c['t'] == 'atk' and want: await self.target(want)
        await self.tap(c['x'], c['y']); await self.pg.wait_for_timeout(450)
        for m in combo:
            s2 = await self.state()
            mm = [x for x in s2['cards'] if x['u'] == m['u']]
            if not mm: raise Exception('combo mate not tappable')
            await self.tap(mm[0]['x'], mm[0]['y']); await self.pg.wait_for_timeout(400)
        await self.preview_tap()
        a = await self.settle(s)
        return s, a
    async def heal(self, below=30):
        s = await self.state()
        if s and s['hp'][0] < below:
            await self.evj("FFF_UI.ST.b.s[0].hp=FFF_UI.ST.b.s[0].max;1")

async def boot(p, video=None):
    save = json.load(open(os.path.join(SITE, 'tools/testenv/hhtools/save_c1.json')))
    save.update(ch1=0, gouki=0, ngp=0, ch2=0); save['mb'] = {}; save['hp'] = 46
    port = srv.serve(SITE)
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    if video: kw.update(record_video_dir=video, record_video_size={'width': 390, 'height': 844})
    ctx = await b.new_context(**kw)
    pg = await ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    html = h.body(os.path.join(SITE, 'index.html'))
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
    await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
    await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
    await pg.reload()
    await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
    await pg.wait_for_timeout(1500)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1800)
    await h.skipall(pg)
    await h.ev(pg, h.HUSH)
    F = Fight(pg, errors)
    await F.evj("SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=0;SAVE.mb.mb_art=0;root.FFF_SKIP_INTRO=1;1")
    await F.evj(RESET)
    await F.evj("SAVE.intro=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
    await F.evj("libGo('archive');1")
    await pg.wait_for_timeout(1200)
    info = await F.evj("""(function(){var r=W.dgRelay;return {relay:r?{x:r.x,y:r.y}:null}})()""")
    f = info['relay']
    opts = []
    for dx, dy in [(0,75),(0,100),(0,55),(-75,0),(75,0),(0,-75),(-55,40),(55,40),(0,130)]:
        x, y = f['x']+dx, f['y']+dy
        if await F.evj("okAt(%f,%f)" % (x, y)): opts.append((x, y))
    x, y = opts[0] if opts else (f['x'], f['y']+75)
    await F.evj("(function(){W.cool=0;W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);if(W.aoi){W.aoi.x=%f;W.aoi.y=%f;place(W.aoi,0);}W.path=[];camera(true);SAVE.hp=MAXHP;return 1})()" % (x, y, x, y))
    await pg.wait_for_timeout(900)
    await F.evj("(function(){if(W.dlg||W.libPend||W._libBossPend)return 'already';W.cool=0;libBoss();return 'libBoss'})()")
    t0 = time.time(); i = 0
    while time.time() - t0 < 100:
        st = await pg.evaluate("""()=>{function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;}
          function pos(e){var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}
          var bs=[...document.querySelectorAll('button,[role=button],#wdlg.on .hot')].filter(vis).map(function(e){return {t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,60),p:pos(e)}});
          var d=document.getElementById('wdlg');
          return {ingame:!!FFF_UI.ST.inGame,bs:bs,dlg:vis(d)?(d.innerText||'').replace(/\\s+/g,' ').slice(0,180):null,tags:[...document.querySelectorAll('#wtags .wtag')].filter(vis).map(function(e){return {t:e.innerText.trim(),p:pos(e)}})}}""")
        s = await F.state()
        if st.get('ingame') and s and s['cards'] and not s['busy']:
            break
        pick = None
        for xbtn in st.get('bs', []):
            if re.match(r'^(?:[▸►▶ ]+)?(?:Skip Scene|Fight|Next|OK|Got it|Continue|Start|Begin|Ready|Let.s go|Understood|Close)( |$)', xbtn['t'], re.I):
                pick = xbtn['p']; break
        if not pick and not st.get('ingame'):
            for tg in st.get('tags', []):
                if 'Challenge' in tg['t']: pick = tg['p']; break
        if pick: await pg.touchscreen.tap(*pick)
        elif st.get('dlg') or st.get('ingame'): await pg.touchscreen.tap(195, 420)
        elif i % 8 == 7 and not st.get('ingame'): await pg.touchscreen.tap(195, 670)
        else: await pg.wait_for_timeout(300)
        i += 1
        await pg.wait_for_timeout(800)
    else:
        raise Exception('battle did not start')
    await F.settle()
    return b, ctx, pg, F

from itertools import combinations
from itertools import combinations
FAILS = []
def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond: FAILS.append(msg)
def evs(s):
    return [e for e in (s.get('events') or []) if e.startswith('mizuno:')]
def pair(s, n=2):
    cs = [c for c in s['cards'] if c['t'] == 'atk']
    for g in combinations(cs, n):
        if len(set(x['id'] for x in g)) == 1: return list(g)
    return None
async def give(F, ids):
    await F.evj("""(function(){var me=FFF_UI.ST.b.s[0];var want=%s;var C=ENGINE.cards();
      while(me.hand.length<want.length && me.deck.length) me.hand.push(me.deck.pop());
      want.forEach(function(id,k){ var c=me.hand[k]; if(!c) return; var src=C[id]; Object.keys(c).forEach(function(q){ if(q!=='u') delete c[q]; }); Object.keys(src).forEach(function(q){ c[q]=src[q]; }); c.id=id; });
      me.spirit=40; try{ if(window.__bev) window.__bev('render(true)'); }catch(e){} return 1})()""" % json.dumps(ids))
    await F.pg.wait_for_timeout(300)
async def keep(F):
    s = await F.state()
    if s and s['hp'][0] < 30:
        await F.evj("FFF_UI.ST.b.s[0].hp=FFF_UI.ST.b.s[0].max;1")
async def charge(F):
    await keep(F)
    s = await F.settle()
    ne = [c for c in s['cards'] if c['t'] == 'charge']
    if not ne:
        await give(F, ['r_ouen']); s = await F.settle(); ne = [c for c in s['cards'] if c['t'] == 'charge']
    return await F.play(ne[0])
async def guard(F):
    await keep(F)
    await give(F, ['r_tape']); s = await F.settle()
    return await F.play([c for c in s['cards'] if c['t'] == 'guard'][0])
async def combo(F, n, want):
    await keep(F)
    await give(F, ['r_jab'] * n if want == 'boss' else ['r_hook'] * n)
    s = await F.settle(); pr = pair(s, n)
    if not pr: raise Exception('no combo available %d' % n)
    if want: await F.target(want)
    await F.tap(pr[0]['x'], pr[0]['y']); await F.pg.wait_for_timeout(450)
    for m in pr[1:]:
        s2 = await F.state(); mm = [x for x in s2['cards'] if x['u'] == m['u']]
        if not mm: raise Exception('combo mate not tappable')
        await F.tap(mm[0]['x'], mm[0]['y']); await F.pg.wait_for_timeout(400)
    r = await F.pg.evaluate("()=>{var p=document.getElementById('preview');var r=p.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    before = await F.state()
    await F.tap(*r)
    a = await F.settle(s)
    return before, a
async def single(F, want, cid='r_jab'):
    await keep(F)
    await give(F, [cid]); s = await F.settle()
    c = [c for c in s['cards'] if c['id'] == cid][0]
    return await F.play(c, want)
def ledger(s):
    t = s.get('marksUi') or ''
    return int(t.split()[-1].split('/')[0]) if '/' in t else 0
def last_turn_ev(s):
    te = [e for e in evs(s) if e.startswith('mizuno:turn:')]
    return te[-1] if te else ''
async def wait_p2(F):
    for i in range(25):
        await F.pg.wait_for_timeout(600)
        s = await F.state()
        if s and s['turn'] == 0 and not s['busy'] and not s['anim'] and s['shield']:
            return s
    return await F.state()

async def main():
    async with async_playwright() as p:
        b, ctx, pg, F = await boot(p)
        turn_seq = []
        try:
            # 1. Countdown, Slam banner, landed Slam -> Recovery -> Silence -> Recovery (no back-to-back big hits)
            tells = []; marks = []; acts = []
            for i in range(6):
                s, a = await charge(F)
                te = last_turn_ev(a)
                tells.append(a['tell'] or ''); marks.append(ledger(a)); acts.append(te); turn_seq.append(te)
            print('tells', json.dumps(tells))
            print('marks', marks, 'acts', json.dumps(acts))
            check('IN 3 TURNS' in tells[0], 'turn 1: Silence banner says IN 3 TURNS')
            check('IN 2 TURNS' in tells[1], 'turn 2: Silence banner says IN 2 TURNS')
            check('SLAM NEXT TURN!' in tells[1], 'turn 2 (2 marks): Slam banner says SLAM NEXT TURN!')
            check(':slam' in acts[2] and marks[2] == 0, 'turn 3: Detention Slam lands and marks clear')
            check('RECOVERING' in tells[2] and 'IN 2 TURNS' in tells[2] and 'NEXT TURN!' not in tells[2],
                  'after Slam: banner shows RECOVERING and shifts Silence to IN 2 TURNS (not NEXT TURN!)')
            check(':recover' in acts[3] and marks[3] == 0, 'turn 4: Recovery turn after Slam (no attack, no mark)')
            check('SILENCE IN THE STACKS' in tells[3] and 'NEXT TURN!' in tells[3],
                  'after Recovery: Silence banner now says NEXT TURN!')
            check(':silence' in acts[4], 'turn 5: Silence in the Stacks fires')
            check('RECOVERING' in tells[4], 'after Silence: banner shows RECOVERING')
            check(':recover' in acts[5] and marks[5] == 0, 'turn 6: Recovery turn after Silence (no attack, no mark)')

            # 2. Fresh Guard on chip blocks mark; leftover Guard does NOT; fresh Guard on Slam -> GUARD BREAK! (0 dmg, marks clear, free turn)
            s, a = await guard(F); turn_seq.append(last_turn_ev(a))
            check(any('marks:blocked:freshguard' in e for e in evs(a)) and ledger(a) == 0, 'fresh Guard on chip blocks Red Mark')
            g_left = a['guard']
            s, a = await charge(F); turn_seq.append(last_turn_ev(a))
            check(g_left > 0 and ledger(a) == 1, 'leftover Guard (%d) does not block Red Mark (marks %d)' % (g_left, ledger(a)))
            # Get to 2 marks with Slam due next turn (not Silence next turn)
            for _ in range(6):
                s = await F.settle()
                if ledger(s) >= 2 and 'SLAM NEXT TURN!' in (s['tell'] or ''): break
                _, a = await charge(F); turn_seq.append(last_turn_ev(a))
            s = await F.settle()
            check(ledger(s) == 2 and 'SLAM NEXT TURN!' in (s['tell'] or ''), 'reached 2 marks with truthful SLAM NEXT TURN! banner')
            hp_pre_gb = s['hp'][0]
            _, a = await guard(F); turn_seq.append(last_turn_ev(a))
            check('mizuno:guardbreak' in evs(a) and a['hp'][0] == hp_pre_gb and ledger(a) == 0,
                  'fresh Guard before Slam triggers GUARD BREAK (0 dmg: %d->%d, marks %d)' % (hp_pre_gb, a['hp'][0], ledger(a)))
            check('GUARD BREAK!' in (a['tell'] or '') and 'FREE TURN' in (a['tell'] or ''),
                  'after Guard Break: banner shows GUARD BREAK! / FREE TURN')
            hp_pre_free = a['hp'][0]
            _, a2 = await charge(F); turn_seq.append(last_turn_ev(a2))
            check(':guardbroken_skip' in last_turn_ev(a2) and a2['hp'][0] == hp_pre_free and ledger(a2) == 0,
                  'next enemy turn after Guard Break is skipped (free turn, 0 dmg, 0 marks)')

            # 3. Early Crack break (NOT on NEXT TURN!) -> normal 2-turn kneel, NO Punish bonus
            # Ensure Crack is up and banner is NOT NEXT TURN!
            for _ in range(6):
                s = await F.settle()
                if s['shield'] > 0 and 'SILENCE IN THE STACKS \u2014 NEXT TURN!' not in (s['tell'] or ''): break
                _, a = await charge(F); turn_seq.append(last_turn_ev(a))
            # Clear Ryo buff so damage math is exact
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            for _ in range(4):
                s = await F.settle()
                if not s['shield']: break
                if 'SILENCE IN THE STACKS \u2014 NEXT TURN!' in (s['tell'] or ''):
                    _, a = await charge(F); turn_seq.append(last_turn_ev(a)); continue
                _, a = await combo(F, 2, 'crack')
            s = await F.settle()
            check(s['shield'] == 0 and 'mizuno:crack:shatter:early' in evs(s) and not s['miz']['punish'],
                  'early Crack break kneels Mizuno with punish=False')
            check('KNEELING' in (s['tell'] or '') and 'PUNISH!' not in (s['tell'] or ''),
                  'early break shows normal KNEELING banner (not PUNISH)')
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            hp_before_norm = (await F.state())['hp'][1]
            _, a = await single(F, 'boss', 'r_jab')
            dmg_norm = hp_before_norm - a['hp'][1]
            check(1 <= dmg_norm <= 6 and 'mizuno:kneel:normal:hit' in evs(a) and 'mizuno:punish:hit' not in evs(a),
                  'early-break kneel hit deals normal damage without Punish bonus (dmg=%d)' % dmg_norm)
            # Spend 2nd kneel turn so Crack reforms
            for _ in range(3):
                s = await F.settle()
                if s['shield'] > 0: break
                await charge(F)

            # 4. Last-second (NEXT TURN!) Crack break -> VULNERABLE! PUNISH (+6 dmg)
            # Chip Crack down to 4 HP first, then wait for Silence NEXT TURN!
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            for _ in range(10):
                s = await F.settle()
                if s['shield'] > 0 and 'SILENCE IN THE STACKS \u2014 NEXT TURN!' in (s['tell'] or ''):
                    break
                if s['shield'] > 4:
                    await single(F, 'crack', 'r_jab')
                else:
                    _, a = await charge(F); turn_seq.append(last_turn_ev(a))
            s = await F.settle()
            check('SILENCE IN THE STACKS \u2014 NEXT TURN!' in (s['tell'] or ''),
                  'positioned on Silence NEXT TURN! with Crack up (hp=%d)' % s['shield'])
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            _, a = await combo(F, 2, 'crack')
            s = await F.settle()
            check(s['shield'] == 0 and 'mizuno:crack:shatter:punish' in evs(s) and s['miz']['punish'] is True,
                  'NEXT TURN! Crack break sets punish=True')
            check('PUNISH!' in (s['tell'] or ''), 'last-second break shows VULNERABLE — PUNISH! banner')
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            hp_before_pun = (await F.state())['hp'][1]
            _, a = await single(F, 'boss', 'r_jab')
            dmg_pun = hp_before_pun - a['hp'][1]
            check(dmg_pun >= dmg_norm + 6 and 'mizuno:punish:hit' in evs(a),
                  'last-second Punish hit deals +6 bonus damage (normal=%d, punish=%d)' % (dmg_norm, dmg_pun))

            # 5. No 34 HP floor: Phase 2 starts at actual remaining HP (< 34)
            # Set Mizuno HP to 36 while kneeling with Punish, hit with r_hook (5 + 6 = 11 -> 25 HP!)
            await F.evj("FFF_UI.ST.b.s[1].hp=36;FFF_UI.ST.b.s[0].buff=0;1")
            _, a = await single(F, 'boss', 'r_hook')
            s = await wait_p2(F)
            check(s['miz']['p2'] is True and 0 < s['hp'][1] <= 26,
                  'Phase 2 starts at actual HP below 34 (no 34 floor, got %d)' % s['hp'][1])
            check(s['p2layer'], 'Phase 2 visual layer active')

            # 6. Check never back-to-back big hits in turn_seq
            big = [t for t in turn_seq if t]
            b2b = any((':silence' in big[i] or ':slam' in big[i]) and (':silence' in big[i+1] or ':slam' in big[i+1]) for i in range(len(big)-1))
            check(not b2b, 'never back-to-back Silence/Slam turns in sequence (%s)' % big)

            # 7. Phase 1 kill skips Phase 2 cleanly (in a fresh battle)
            await b.close()
            b, ctx, pg, F = await boot(p)
            # Break Crack early, set Mizuno HP to 3, kill with r_jab
            for _ in range(4):
                s = await F.settle()
                if not s['shield']: break
                await combo(F, 2, 'crack')
            await F.evj("FFF_UI.ST.b.s[1].hp=3;FFF_UI.ST.b.s[0].buff=0;1")
            _, a = await single(F, 'boss', 'r_jab')
            check(a['over'] is True and a['hp'][1] == 0 and (not a['miz'] or not a['miz']['p2']),
                  'Phase 1 kill finishes fight at 0 HP without Phase 2 clamp (over=%s hp=%d)' % (a['over'], a['hp'][1]))
        except Exception as e:
            import traceback; traceback.print_exc(); FAILS.append('exception ' + repr(e))
        print('errors', F.errors)
        if F.errors: FAILS.append('page errors')
        await b.close()
    print(('PASS ' if not FAILS else 'FAIL ') + 'mizuno_phase2_rules_check: %d failures' % len(FAILS))
    sys.exit(0 if not FAILS else 1)
if __name__ == '__main__':
    import argparse
    _ap = argparse.ArgumentParser(); _ap.add_argument('--site', default=SITE); _a = _ap.parse_args(); SITE = os.path.abspath(_a.site)
    asyncio.run(main())
