#!/workspace/pwenv/bin/python3
"""GGD-218 level pacing probe on Nails' route (run_fac 'arc': Masa -> Goda -> Jin). TREE=<tree> PORT=<port> python3 tools/ggd218/pace.py [out.json]
Per arc state (0/1/2/3 rival boss arcs cleared) it seeds the route's quest state, enters each takeover street that is live in that state
(Masa's ms:*, Goda's gs:*, Jin's js:*; Wagashi Row before Masa), and logs every street man's world level (foeLv: what the ambush / koGap rule reads)
and fight level (FFF_DIFF.lvls: what the card battle and XP use). It also checks the koGap instant-KO rule against a fresh Lv 5 party
(ambFx('back', foeLv - 5).ko must be false for every man), the helper values (c2Lvl / clearedBossArcs) for all six rival orders, and runs the real-build XP sim
(tools/ch2xp/ch2_sim.js) for the player level / XP on arrival at each boss."""
import asyncio, os, sys, json
from pathlib import Path
HERE = Path(__file__).resolve().parent
TREE = os.environ.setdefault('TREE', str(HERE.parent.parent))
sys.path.insert(0, str(HERE.parent / 'cheapshot' / 'alleyfix'))
OUTF = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ggd218_pace.json'
import t_streets as T
m = T.m; m.PORT = int(os.environ.get('PORT', '8961'))
ev, boot_ch2, skipall, HUSH, ok = m.ev, m.boot_ch2, m.skipall, m.HUSH, m.ok
ARCS = [(0, 'before Masa (1st rival)', ['waga:w', 'ms:bridge', 'ms:minato', 'ms:quay', 'ms:approach']),
        (1, 'Masa down, Goda (2nd rival)', ['gs:ud', 'gs:wc', 'gs:hr', 'gs:ww', 'gs:bt']),
        (2, 'Goda down, Jin (3rd rival)', ['js:ch', 'js:es', 'js:ne', 'js:st']),
        (3, 'Jin down (all three rivals)', [])]
LV = r"""(function(NS){var N=NS?eval(NS):null,M=N?(N.MEN||[]):[],o=[];var q0=(typeof ambList==='function'?ambList():[]);
  var L=M.length?M:q0;L.forEach(function(f){if(!f||!f.s||f.gone||f.down)return;var wl=foeLv(f),d=wl-5,fx=ambFx('back',d),fl=null;
   try{fl=FFF_DIFF.lvls({foes:['x'],ctx:{dg:'c2',dgk:f.key,dgks:[f.key]}},1).L[0]}catch(e){}
   o.push({k:f.key||f.id,id:f.id,w:wl,f:fl,ko5:!!fx.ko})});
  return JSON.stringify({room:c2Room(),men:o,cl:(typeof clearedBossArcs==='function'?clearedBossArcs():null),arc:FFF_C2XP.arc({}),arcLv:FFF_C2XP.arcLv({})})})"""
SEALS = ["", "e.seal_depot=1;", "e.seal_depot=1;e.seal_sento=1;", "e.seal_depot=1;e.seal_sento=1;e.seal_game=1;"]
# seed fixes over tools/cheapshot/alleyfix (whose waga / minato states stop one step short): Wagashi Row needs the S2 stage at 'wst'
# (the gate step), Minato-so needs Masa's chain on 'mi' (the bridge taken). Udon Corner (gs:ud) is Nails' own SW ground while C2QUAD is on
# (FFF_GS active('ud') is false on his run), so it is not a takeover street on this route.
FIX = {'waga:w': "FFF_S2.setStg('wst');save();1", 'ms:minato': "(function(){var e=c2S().e;e.tk.w_br=1;e.tk.dep='mi';e.ms_bridge={st:'done'};save();try{c2QSync()}catch(x){};return 1})()"}
async def street(p, tag, k, errs):
    kind, sid = tag.split(':'); A = T.area(kind, sid); ns = 'FFF_WST' if kind == 'waga' else A['NS']
    if tag in FIX: A = dict(A, st=A['st'] + ';' + FIX[tag])
    b, pg = await boot_ch2(p, errs, 'balanced')
    try:
        await ev(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, A['st']); await pg.wait_for_timeout(2500); await skipall(pg, 5); await ev(pg, HUSH)
        gate = await ev(pg, "(function(){var N=%s;var g=N.STREET?N.STREET.gate:(window.FFF_WST&&FFF_WST.STREET.gate);return g?g.at:null})()" % ns)
        spot = await ev(pg, "(function(){var N=%s;var g=(N.STREET||{}).gate;var s=(INT.c2_town.spots||[]).filter(function(s){return /gate/.test(s.id)&&g&&s.at&&s.at[0]===g.at[0]&&s.at[1]===g.at[1]})[0];return s?s.id:null})()" % ns)
        if not spot: return {'err': 'no gate'}
        await ev(pg, T.PUT + "(%d,%d)" % (gate[0], gate[1] + 30)); await pg.wait_for_timeout(600); await ev(pg, HUSH)
        await ev(pg, "String(c2ActC('town','%s'))" % spot)
        live = "(function(){var M=(%s).MEN||[];return c2Room()!=='town'&&M.filter(function(f){return f&&f.s&&!f.gone&&!f.down}).length>0})()" % ns
        if not await T.until(pg, live, 45000): return {'err': 'street not entered', 'room': await ev(pg, "c2Room()")}
        await pg.wait_for_timeout(1500)
        cl = await ev(pg, "(function(){var e=c2S().e;return [!!e.seal_depot,!!e.seal_sento,!!e.seal_game]})()")
        d = json.loads(await ev(pg, LV + "('%s')" % ns.replace("'", "\\'"))); d['seals'] = cl; return d
    finally:
        try: await b.close()
        except Exception: pass
async def town(p, k, errs):
    b, pg = await boot_ch2(p, errs, 'balanced')
    try:
        await ev(pg, "(function(){var S=c2S(),e=S.e;" + T.BASE + SEALS[k] + "save();try{c2QSync()}catch(x){};return 1})()")
        out = []
        for (x, y) in [(2560, 3300), (3495, 3416), (4352, 3346), (1908, 2535), (1605, 852), (825, 1976)]:
            await ev(pg, "c2Go('town',[%d,%d,0]);1" % (x, y)); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
            d = json.loads(await ev(pg, LV + "('')")); out += d['men']
        # the street engines all build their men as { key, lv: null, ... } and the level is read through foeLv; a fresh man of each engine's key shape
        syn = json.loads(await ev(pg, r"""(function(){var o={};['ws_w_z1_0','ms_br_z1_0','gs_ud_z1_0','js_ch_z1_0','jr_crew_0','c2alley_0'].forEach(function(k){var q={key:k,id:'c2_boso',lv:null,s:{x:0,y:0}};var w=foeLv(q);o[k]={w:w,ko5:!!ambFx('back',w-5).ko}});return JSON.stringify(o)})()"""))
        helper = json.loads(await ev(pg, r"""(function(){if(typeof c2Lvl!=='function')return JSON.stringify(null);var e=c2S().e,R={},K={masa:'depot',goda:'sento',jin:'game'};
          [['masa','goda','jin'],['masa','jin','goda'],['goda','masa','jin'],['goda','jin','masa'],['jin','masa','goda'],['jin','goda','masa']].forEach(function(o){
            ['depot','sento','game','arcade'].forEach(function(s){delete e['seal_'+s]});delete e.arcOrd;var row=[];
            o.forEach(function(b,i){row.push({arc:i,man:c2Lvl('man'),boss:c2Lvl('boss',b),lt:c2Lvl('lt'),bossLvFight:FFF_DIFF.lvls({mini:{masa:'mb2_depot',goda:'mb2_sento',jin:'mb2_game'}[b],foes:['x'],ctx:{dg:'c2'}},1).L[0]});e['seal_'+K[b]]=1;});
            row.push({arc:3,man:c2Lvl('man')});R[o.join('>')]=row});
          ['depot','sento','game','arcade'].forEach(function(s){delete e['seal_'+s]});delete e.arcOrd;return JSON.stringify(R)})()"""))
        return {'men': out, 'helper': helper, 'syn': syn}
    finally:
        try: await b.close()
        except Exception: pass
async def xp(p, errs):
    b, pg = await boot_ch2(p, errs, 'balanced')
    try:
        js = open(HERE.parent / 'ch2xp' / 'ch2_sim.js').read()
        hook = r"""(function(){var w0=xpWin2,R=window.__bossLog=[];xpWin2=function(st,res){if(st&&st.mini&&res&&res.firstMini&&/^mb2_(depot|sento|game)$/.test(st.mini)){var b=STORY.bondBar(SAVE);R.push({boss:st.mini,lv:+(b.lv+b.frac).toFixed(2),px:STORY.bond(SAVE).px,bossLv:FFF_DIFF.lvls(st,1).L[0],arcs:(typeof clearedBossArcs==='function'?clearedBossArcs():null)})}var r=w0.apply(this,arguments);if(st&&st.mini&&R.length&&R[R.length-1].boss===st.mini&&R[R.length-1].after==null){var b2=STORY.bondBar(SAVE);R[R.length-1].after=+(b2.lv+b2.frac).toFixed(2);R[R.length-1].xp=r.n}return r};return 1})()"""
        await ev(pg, hook)
        res = {}
        for prof, o in (('main_path', {}), ('completionist', {'sq': 1, 'scenes': 1})):
            await ev(pg, "window.__bossLog.length=0;1")
            r = json.loads(await ev(pg, '(' + js + ')(' + json.dumps(dict(o, grade='A')) + ')'))
            res[prof] = {'arcs': {k: r.get(k) for k in ('open', 'masa', 'goda', 'jin', 'tetsu', 'nails', 'tower', 'roof', 'end')}, 'boss': json.loads(await ev(pg, "JSON.stringify(window.__bossLog)"))}
        return res
    finally:
        try: await b.close()
        except Exception: pass
async def main():
    srv = T.serve(m.PORT, TREE); errs = []; R = {'arcs': {}}
    async with T.async_playwright() as p:
        for k, name, tags in ARCS:
            A = R['arcs'][k] = {'name': name, 'streets': {}}
            for t in ([] if os.environ.get('ONLY_TOWN') else [x for x in tags if not os.environ.get('STREETS') or x in os.environ['STREETS'].split(',')]):
                try: A['streets'][t] = await street(p, t, k, errs)
                except Exception as ex: A['streets'][t] = {'err': repr(ex)[:200]}
                s = A['streets'][t]; print('ARC', k, t, json.dumps({x: s.get(x) for x in ('seals', 'cl', 'arc', 'arcLv', 'err')}), 'men w/f:', sorted(set((mm['w'], mm['f']) for mm in s.get('men', []))), 'koGap@Lv5:', sum(mm['ko5'] for mm in s.get('men', [])), flush=True)
            tw = await town(p, k, errs); A['town'] = tw['men']; A['syn'] = tw['syn']; print('SYN', k, json.dumps(tw['syn']), flush=True)
            print('TOWN', k, 'men w/f:', sorted(set((mm['w'], mm['f']) for mm in tw['men'])), 'koGap@Lv5:', sum(mm['ko5'] for mm in tw['men']), flush=True)
            if k == 0: R['helper'] = tw['helper']; print('HELPER', json.dumps(tw['helper']), flush=True)
        R['xp'] = {} if os.environ.get('ONLY_TOWN') else await xp(p, errs); print('XP', json.dumps(R['xp']), flush=True)
    R['errs'] = errs[:5]; print('PAGE_ERRORS', len(errs), errs[:3])
    json.dump(R, open(OUTF, 'w'), indent=1)
if __name__ == '__main__': asyncio.run(main())
