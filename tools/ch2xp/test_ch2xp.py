"""Ch2 XP (CH2XP v1) checks on the real build. python3 test_ch2xp.py <index.html> [out.json]
Milestones vs the GGD-362 approved spec (docs/GAME_BALANCE.md section 2, config D125) within +-0.15; a farming run (extra fights still climb); the arc levels; hooks
(chain XP via c2FacComplete, Kagero's bond via c2Final, held-street callers via c2Crews, garrison refill); 0 console errors.
Speed: PT_SPEED (default 4) sets window.__setSlow when the build has it; the checks are logic-level, so 4x and 1x run the same code."""
import asyncio, sys, json, os, statistics as stt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from h import Game
TARGET = {  # profile: (roof, after Kagero)
 'completionist': (9.66, 9.89), 'main_path': (9.23, 9.46), 'halfway': (9.06, 9.22)}  # GGD-362 (Dec 13, 2026): D125 sim values; halfway = measured on the build. Grinder mode is gone.
PROF = {'completionist': dict(sq=1, scenes=1), 'main_path': dict(), 'halfway': dict(half=1)}
TOL = 0.15
async def main():
    idx = sys.argv[1]; js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ch2_sim.js')).read()
    res = {'milestones': {}, 'checks': []}; ok = True
    def chk(name, cond, info=''):
        nonlocal ok; ok = ok and bool(cond); res['checks'].append([name, bool(cond), info]); print(('PASS ' if cond else 'FAIL ') + name, info)
    async with Game(idx, out='/tmp/ch2xp/t') as g:
        await g.boot()
        sp = float(os.environ.get('PT_SPEED', '4'))
        await g.ev(f"(function(){{try{{ if (typeof window.__setSlow==='function') window.__setSlow({1/sp}); }}catch(e){{}} return 1;}})()")
        for name, o in PROF.items():
            for grd in ('A', 'S', 'B'):
                r = json.loads(await g.ev('(' + js + ')(' + json.dumps(dict(o, grade=grd)) + ')'))
                res['milestones'][f'{name}|{grd}'] = r
            r = res['milestones'][f'{name}|A']; t = TARGET[name]
            chk(f'{name} roof {r["roof"]:.2f} vs {t[0]}', abs(r['roof'] - t[0]) <= TOL)
            chk(f'{name} after Kagero {r["end"]:.2f} vs {t[1]}', abs(r['end'] - t[1]) <= TOL)
        c = res['milestones']['completionist|A']; chk('Kageros bond still lifts the completionist after the fight', c['kagero_won'] < c['end'], f"{c['kagero_won']} -> {c['end']}")  # GGD-362: Lv 10 is no longer reached in Ch2 (9.89 approved)
        farm = {}
        for f in (0, 4, 8):
            r = json.loads(await g.ev('(' + js + ')(' + json.dumps(dict(farm=f)) + ')')); farm[f] = (r['roof'], r['end'])
        res['farm'] = farm; chk('farming climbs (0/4/8 groups per arc)', farm[0][0] < farm[4][0] < farm[8][0] and farm[8][0] >= 9.3, str(farm))
        lv = json.loads(await g.ev("""(function(){var E=c2S().e,o={};['seal_depot','seal_sento','seal_game','seal_arcade'].forEach(function(k){delete E[k]});SAVE.chapter=2;
          o.masa=c2ArcLv({});E.seal_depot=1;o.goda=c2ArcLv({});E.seal_sento=1;o.jin=c2ArcLv({});E.seal_game=1;o.nails=c2ArcLv({});o.tetsu=c2ArcLv({ckOffice:1});E.seal_arcade=1;o.tower=c2ArcLv({});o.kagero=c2ArcLv({c2boss:1});
          var n=0;for(var i=0;i<1000;i++)n+=c2ManLv(5,'k'+i)-5;o.roll=n/1000;o.stable=c2ManLv(5,'abc')===c2ManLv(5,'abc');return JSON.stringify(o)})()"""))
        res['arc_levels'] = lv
        chk('arc levels 5/6/7/8/9/9/10', [lv[k] for k in ('masa','goda','jin','tetsu','nails','tower','kagero')] == [5,6,7,8,9,9,10], str(lv))
        chk('grunt +1 roll ~40% and fixed per man', 0.35 <= lv['roll'] <= 0.45 and lv['stable'], str(lv['roll']))
        h = json.loads(await g.ev("""(function(){var o={},E=c2S().e;SAVE.chapter=2;SAVE.xpMode='normal';SAVE.bond={px:2000,picks:{first:'fierce'},path:'fierce',lock:1};
          /* chain XP through the real c2FacComplete wrapper */
          var id='sq_c2_dep_1';var had=C2SQ[id];if(!had)C2SQ[id]={fac:1,chain:'dep',ess:5,n:'Night Run',who:'npc_ramen',at:[2340,1650],next:'',steps:['x'],turn:[['','<p class="dim">(test)</p>']]};var sq0=c2Sq,M={};c2Sq=function(k){return M[k]||(M[k]={st:0,k:0,item:0})};/* the headless boot has no Ch2 quest save: a map stands in for c2S().sq */try{var s=c2Sq(id);s.st=3;var p0=STORY.bond(SAVE).px;var f0=XP3.fc0;XP3.fc0=function(k){c2Sq(k).st=9};/* the boot has no Ch2 quest tables loaded: stand in for the game's completion */c2FacComplete(id);c2FacComplete(id);XP3.fc0=f0;o.chain=STORY.bond(SAVE).px-p0;o.chainSt=c2Sq(id).st;}catch(e){o.chainErr=String(e).slice(0,160)}c2Sq=sq0;if(!had)delete C2SQ[id];
          W.dlg=false;
          /* ceiling: Normal pays 1 per 5 wins over 5035 */
          SAVE.bond.px=5100;SAVE.bond.cw2=0;delete SAVE.mb.c2_boss;var t=0;for(var i=0;i<10;i++)t+=xpWin2({foes:['x','x'],grade:{k:'S'},ctx:{dg:'c2',dgk:'ceil_'+i}},{}).n;o.ceil=t;
          SAVE.xpMode='grinder';var tg=xpWin2({foes:['x','x'],grade:{k:'S'},ctx:{dg:'c2',dgk:'ceilg_1'}},{}).n;o.ceilGrind=tg;SAVE.xpMode='normal'; /* GGD-362: a stale 'grinder' value must not lift the ceiling */
          /* boss first win flat, once; lieutenant once */
          SAVE.bond.px=800;var b1=xpWin2({mini:'mb2_depot',foes:['x'],grade:{k:'A'},ctx:{dg:'c2',mini:'mb2_depot'}},{firstMini:true});var b2=xpWin2({mini:'mb2_depot',foes:['x'],grade:{k:'A'},ctx:{dg:'c2',mini:'mb2_depot'}},{firstMini:false});o.boss=[b1.n,b1.kind,b2.n,b2.kind];
          SAVE.c2xp={};var l1=xpWin2({foes:['x'],grade:{k:'A'},ctx:{dg:'c2',c2lt:'kanzaki'}},{}).n,l2=xpWin2({foes:['x'],grade:{k:'A'},ctx:{dg:'c2',c2lt:'kanzaki'}},{});o.lt=[l1,l2.n,l2.kind];
          /* GGD-362: a stale 'grinder' save value no longer pays repeats more than a first clear */
          SAVE.xpMode='grinder';delete E.seal_depot;var f1=xpWin2({foes:['x'],grade:{k:'S'},ctx:{dg:'c2',dgk:'zz_first'}},{}).n,f2=xpWin2({foes:['x'],grade:{k:'S'},ctx:{dg:'c2',dgk:'cx_p_pnk_street_0',dgks:['cx_p_pnk_street_0']}},{}).n;o.grind=[f1,f2];SAVE.xpMode='normal';
          /* garrison refill */
          var F=c2S().f=c2S().f||{};F.zz_t0=1;c2xpS().rf.zz={k:['zz_t0'],on:{},arc:'masa'};o.refillBefore=c2xpRefill('zz');E.seal_depot=1;o.refill=c2xpRefill('zz');o.refillCleared=!F.zz_t0;
          /* held-street callers via c2Crews (generic: any stood-down gang) */
          E.down_dep=1;try{c2Crews()}catch(e){o.crewErr=String(e).slice(0,120)}
          var cx=C2CREW.filter(function(c){return c.k==='cx_dep'})[0];o.caller=cx?[cx.k,cx.ids.join('+'),c2v2Kind(cx.k)]:null;var n0=C2CREW.length;try{c2Crews()}catch(e){}o.callerOnce=C2CREW.length===n0;
          C2CREW=C2CREW.filter(function(c){return c.k!=='cx_dep'});delete E.down_dep;
          /* Kagero's bond via c2Final */
          var ba=bondAsk,asked=null;bondAsk=function(id,cb){asked=id};try{SAVE.bond.picks={first:'fierce'};c2Final();}catch(e){o.finErr=String(e).slice(0,120)}bondAsk=ba;o.kagero=asked;W.dlg=false;
          o.pay=['c2nq_door','c2_masa_after','c2_goda','c2_jin_after','c2_ledger','c2_offer','c2_eve','c2_kagero','c2lm_depot'].map(function(k){return STORY.BOND.PAY[k].best});
          return JSON.stringify(o)})()"""))
        res['hooks'] = h; print(json.dumps(h))
        chk('chain step pays 24 XP via c2FacComplete, once', h.get('chain') == 24 and h.get('chainSt') == 9, str(h.get('chain')))
        chk('Normal ceiling: 10 wins over 5035 pay 2', h.get('ceil') == 2, str(h.get('ceil')))
        chk('no Grinder bypass of the ceiling (stale xpMode)', h.get('ceilGrind', 9) <= 1, str(h.get('ceilGrind')))
        chk('boss first win flat 35, rematch is a fight', h['boss'][0] == 35 and h['boss'][1] == 'boss1' and h['boss'][3] == 'boss')
        chk('lieutenant pays 20 once', h['lt'][0] == 20 and h['lt'][2] != 'lt1')
        chk('no Grinder repeat bonus (stale xpMode)', h['grind'][1] <= h['grind'][0], str(h['grind']))
        chk('garrison refill only after the arc boss', h['refillBefore'] == 0 and h['refill'] == 1 and h['refillCleared'])
        chk('held-street callers appear for a stood-down gang', bool(h.get('caller')) and h['caller'][2] == 'street' and h.get('callerOnce'), str(h.get('caller')) + str(h.get('crewErr', '')))
        chk('Kageros bond asked by c2Final', h.get('kagero') == 'c2_kagero', str(h.get('kagero')) + str(h.get('finErr', '')))
        chk('bond values', h['pay'] == [14, 100, 100, 105, 110, 110, 115, 250, 6], str(h['pay']))
        await asyncio.sleep(1)
        res['errors'] = g.errs; chk('0 console errors', not g.errs, str(g.errs[:3]))
    res['ok'] = ok
    if len(sys.argv) > 2: open(sys.argv[2], 'w').write(json.dumps(res, indent=1))
    print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
asyncio.run(main())
