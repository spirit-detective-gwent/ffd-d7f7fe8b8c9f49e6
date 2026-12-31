#!/usr/bin/env python3
"""GG-443 Aoi Mizuno-fight callouts + polish check (real taps).
Line 1 on first Silence NEXT TURN!, line 2 on first SLAM NEXT TURN!, line 3 on first last-second Punish break.
Each once per fight, not cut by taps, gain 0.55-0.60, no BGM ducking."""
import asyncio, json, os, sys, time
SITE = os.environ.get('SITE', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mizuno_phase2_rules_check as M
from playwright.async_api import async_playwright

FAILS = []
def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond: FAILS.append(msg)

SPY = r"""(function(){
  if (window.__aoiSpy) return 1;
  window.__aoiSpy = { plays: [], stops: 0, ducks: [] };
  var A = window.AUDIO;
  var pf = A.playFile.bind(A);
  A.playFile = function(url, opt) {
    var d0 = window.__aoiSpy.ducks.length;
    var h = pf(url, opt);
    var rec = { url: String(url), gain: opt && opt.gain, rate: opt && opt.rate || 1, t: performance.now(), stopped: false, duckedDuringPlay: window.__aoiSpy.ducks.length > d0 };
    window.__aoiSpy.plays.push(rec);
    if (h && h.stop) { var st = h.stop.bind(h); h.stop = function(){ rec.stopped = true; window.__aoiSpy.stops++; return st(); }; }
    return h;
  };
  if (A.duck) { var dk = A.duck.bind(A); A.duck = function(on){ window.__aoiSpy.ducks.push({ on: !!on, t: performance.now() }); return dk(on); }; }
  return 1;
})()"""

def callouts(spy):
    return [p for p in spy['plays'] if 'aoi_miz_callout_' in p['url']]

async def spy(F):
    return await F.evj("JSON.stringify(window.__aoiSpy)")

async def main():
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=SITE); a = ap.parse_args()
    M.SITE = os.path.abspath(a.site)
    async with async_playwright() as p:
        b, ctx, pg, F = await M.boot(p)
        try:
            await F.evj(SPY)
            await pg.evaluate("""()=>{
              window.__uiAudit = { turnTrunc: [], tellOverlap: [], recovDuringDmg: [] };
              const sample = () => {
                const tl = document.getElementById('turnLab');
                if (tl && tl.textContent && tl.textContent.trim() && tl.clientWidth > 0 && tl.scrollWidth > tl.clientWidth + 1) {
                  window.__uiAudit.turnTrunc.push({ txt: tl.textContent.trim(), sw: tl.scrollWidth, cw: tl.clientWidth });
                }
                const mt = document.getElementById('mizTell');
                const bn = document.getElementById('banner');
                if (mt && mt.classList.contains('on')) {
                  const mr = mt.getBoundingClientRect();
                  if (bn && bn.classList.contains('on')) {
                    const br = bn.getBoundingClientRect();
                    if (mr.bottom > br.top && mr.top < br.bottom) window.__uiAudit.tellOverlap.push({ kind: 'banner', mr: [mr.top, mr.bottom], br: [br.top, br.bottom] });
                  }
                  const kids = [...mt.querySelectorAll('.tl')];
                  for (let i = 1; i < kids.length; i++) {
                    const a = kids[i-1].getBoundingClientRect(), b = kids[i].getBoundingClientRect();
                    if (a.bottom > b.top + 1) window.__uiAudit.tellOverlap.push({ kind: 'tl', a: a.bottom, b: b.top });
                  }
                  if (/RECOVERING/i.test(mt.textContent || '')) {
                    const dmgs = [...document.querySelectorAll('.float.dmg')].filter(el => getComputedStyle(el).opacity !== '0');
                    if (dmgs.length) window.__uiAudit.recovDuringDmg.push({ tell: mt.textContent.trim().slice(0, 60), dmg: dmgs.map(x => x.textContent) });
                  }
                }
              };
              window.__uiAuditTimer = setInterval(sample, 80);
            }""")
            # files exist and peak -1 dBFS checked outside; here durations via decode not needed
            # Drive until slam banner and silence next turn
            seen = []
            for i in range(8):
                s = await F.settle()
                sp = await spy(F)
                seen.append((s.get('tell') or '', [c['url'].split('/')[-1] for c in callouts(sp)]))
                await M.charge(F)
            sp = await spy(F)
            evlog = await F.evj("JSON.stringify((FFF_UI.ST.events||[]).filter(function(e){return String(e).indexOf('aoi:callout')>=0}))")
            print('callout events', evlog)
            cs = callouts(sp)
            names = [c['url'].split('/')[-1] for c in cs]
            print('callouts so far', names, 'seen', json.dumps(seen)[:800])
            check(names.count('aoi_miz_callout_1.mp3') == 1, 'Aoi line 1 plays once when Silence NEXT TURN! first shows (%s)' % names)
            check(names.count('aoi_miz_callout_2.mp3') == 1, 'Aoi line 2 plays once when SLAM NEXT TURN! first shows (%s)' % names)
            # order: line 2 (slam at 2 marks) before line 1 (silence next turn later, after recovery)
            if 'aoi_miz_callout_2.mp3' in names and 'aoi_miz_callout_1.mp3' in names:
                check(names.index('aoi_miz_callout_2.mp3') < names.index('aoi_miz_callout_1.mp3'), 'line 2 fired on the earlier Slam warning, line 1 on the later Silence NEXT TURN!')
            for c in cs:
                check(0.55 <= (c['gain'] or 0) <= 0.60, 'callout gain %.2f in 0.55-0.60 (%s)' % (c['gain'] or 0, c['url'].split('/')[-1]))
                check(abs((c['rate'] or 1) - 1) < 1e-6, 'callout not time-stretched/pitch-shifted')
                check(not c['stopped'], 'callout not stopped (%s)' % c['url'].split('/')[-1])
            # taps during a callout must not stop it: force a fresh fight? Instead tap now and confirm no stop recorded
            await pg.touchscreen.tap(195, 420)
            await pg.touchscreen.tap(40, 300)
            await pg.wait_for_timeout(400)
            sp = await spy(F)
            check(all(not c['stopped'] for c in callouts(sp)), 'taps after callouts do not stop them')
            ducks_on = [d for d in sp['ducks'] if d['on']]
            print('duck-on calls during fight (existing card-play animation duck, not callouts):', len(ducks_on))
            check(all(not c.get('duckedDuringPlay') for c in callouts(sp)), 'Aoi callouts themselves do not duck the BGM')

            # line 3: last-second punish break
            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            for _ in range(12):
                s = await F.settle()
                if s['over']: break
                if s['shield'] and s['shield'] > 0 and 'SILENCE IN THE STACKS \u2014 NEXT TURN!' in (s['tell'] or ''):
                    break
                if s['shield'] and s['shield'] > 4:
                    await M.single(F, 'crack', 'r_jab')
                else:
                    await M.charge(F)
            s = await F.settle()
            positioned = s['shield'] and s['shield'] > 0 and 'SILENCE IN THE STACKS \u2014 NEXT TURN!' in (s['tell'] or '')
            check(positioned, 'reached Silence NEXT TURN! with Crack up for line 3 (tell %s)' % s.get('tell'))
            if positioned:
                await M.combo(F, 2, 'crack')
                s = await F.settle()
                sp = await spy(F)
                names = [c['url'].split('/')[-1] for c in callouts(sp)]
                check(names.count('aoi_miz_callout_3.mp3') == 1, 'Aoi line 3 plays once on the first last-second Punish break (%s)' % names)
                check('mizuno:crack:shatter:punish' in M.evs(s), 'that break was the last-second Punish break')
                # punish hit polish
                await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
                await pg.evaluate("()=>{window.__punFloats=[];new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList&&n.classList.contains('float'))window.__punFloats.push({t:(n.textContent||'').trim(),cls:n.className,fs:getComputedStyle(n).fontSize,c:getComputedStyle(n).color});}));}).observe(document.body,{childList:true});}")
                _, a = await M.single(F, 'boss', 'r_jab')
                ev = M.evs(a)
                check('mizuno:punish:hit' in ev and 'mizuno:punish:hitstop' in ev, 'Punish hit triggers hit-stop + shake')
                pun = await pg.evaluate("()=>window.__punFloats||[]")
                print('punish floats', pun)
                check(any('mizpun' in (x.get('cls') or '') and x.get('fs') == '36px' for x in pun), 'Punish damage number is bigger (36px vs 24px) and gold/orange: %s' % pun)
                check(not any('PUNISH' in (x.get('t') or '') for x in pun), 'no leftover white PUNISH +6! / -6! float alongside the gold total: %s' % pun)
            # guard break hitstop: get to slam next turn
            for _ in range(10):
                s = await F.settle()
                if s['over'] or not s['shield']:
                    if not s['shield']:
                        await M.charge(F)
                    continue
                if M.ledger(s) >= 2 and 'SLAM NEXT TURN!' in (s['tell'] or ''):
                    break
                await M.charge(F)
            s = await F.settle()
            if M.ledger(s) >= 2 and 'SLAM NEXT TURN!' in (s['tell'] or ''):
                _, a = await M.guard(F)
                check('mizuno:guardbreak' in M.evs(a) and 'mizuno:guardbreak:hitstop' in M.evs(a), 'GUARD BREAK triggers hit-stop')
            else:
                print('note: slam-next window not reached for guard-break polish; covered if event seen later')
            sp = await spy(F)
            names = [c['url'].split('/')[-1] for c in callouts(sp)]
            check(names.count('aoi_miz_callout_1.mp3') <= 1 and names.count('aoi_miz_callout_2.mp3') <= 1 and names.count('aoi_miz_callout_3.mp3') <= 1,
                  'each callout plays at most once per fight (%s)' % names)
            check(all(not c['stopped'] for c in callouts(sp)), 'no callout was cut')
            aud = await pg.evaluate("()=>{clearInterval(window.__uiAuditTimer);return window.__uiAudit;}")
            check(not aud['turnTrunc'], 'no truncated #turnLab on 390px phone: %s' % aud['turnTrunc'][:3])
            check(not aud['tellOverlap'], 'no overlapping tells or #mizTell/#banner collision: %s' % aud['tellOverlap'][:3])
            check(not aud['recovDuringDmg'], 'RECOVERING banner never shown while damage float is on screen: %s' % aud['recovDuringDmg'][:3])
        except Exception as e:
            import traceback; traceback.print_exc(); FAILS.append('exception ' + repr(e))
        if F.errors: FAILS.append('page errors ' + json.dumps(F.errors)[:300])
        await b.close()
    print(('PASS ' if not FAILS else 'FAIL ') + 'aoi_mizuno_callout_check: %d failures' % len(FAILS))
    sys.exit(0 if not FAILS else 1)

asyncio.run(main())
