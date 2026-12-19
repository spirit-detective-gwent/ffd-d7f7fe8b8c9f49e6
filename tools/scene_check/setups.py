"""scene_check setups: how to put the game in the state where a declared scene can be played, and how to start it.
Each setup is  async def name(p, site, errs, cfg) -> (srv, browser, ctx, page, start)  where start() is an async callable that triggers the scene
(the recorder is already running when it is called). Setups only use the game's own functions and test hooks (WORLD_API, c2S, CH2BAN, FFF_TKQ, FFF_BOND, FFF_GKBC...),
never edit the game."""
import json, asyncio
from sclib import *

BASE = r'''var S=c2S(),e=S.e;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;['arrive','gymIn','genji','c2sRep','roam','called','c2lMap'].forEach(function(k){e[k]=1});e.run_fac='arc';
 ['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});S.q.cq2_locks=0;SAVE.qs=SAVE.qs||{};['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){SAVE.qs[q]=9});e.n13='done';e.n13corner=1;e.tk={b0:1};SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;
 ['cq2_s2_waga','cq2_s2_runs','cq2_s2_boat','cq2_s2_gar','cq2_tk_dep'].forEach(function(q){delete S.q[q];if(SAVE.qs)delete SAVE.qs[q]});['ms_bridge','ms_minato','ms_quay','ms_approach','baseOpen_dep','guardGone_depot','c2quad','seal_sento','seal_game','seal_arcade','guardGone_game','baseOpen_neo'].forEach(function(k){delete e[k]});['cq2_tk_syn','cq2_s2_jin','cq2_j_goda'].forEach(function(q){delete S.q[q];if(SAVE.qs)delete SAVE.qs[q]});e.nq=e.nq||{};'''
def seed(extra, at):
    return "(function(){" + BASE.strip() + extra + ";save();try{c2QSync()}catch(x){};c2Go('town'," + at + ");return 1})()"
FREE = "!(document.querySelector('#result.on')||W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn||document.getElementById('g352')||document.getElementById('nqsting'))"
async def settle(pg, ms=20000, quiet=6):
    """tap dialogue until the world has been free for a moment (setup only)"""
    q = 0; t = 0
    while t < ms:
        if await J(pg, FREE) is True:
            q += 1
            if q >= quiet: return True
        else:
            q = 0
            if await J(pg, INB) or await J(pg, "!!W.dlg"): await drain(pg, 4)
            c = await pg.evaluate("()=>{var e=document.getElementById('nqsting');return e?[195,420]:null}")
            if c: await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(300); t += 300
    return False
async def put(pg, x, y, ax=None, ay=None):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{resetTrail(W.ryo.x,W.ryo.y,0)}catch(e){};if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}try{camera(true)}catch(e){};var h=document.getElementById('wtoast');if(h)h.innerHTML='';return 1})()" % (x, y, ax if ax is not None else x - 30, ay if ay is not None else y + 14))

# ---- 2. the pole takeover (street lantern flip: boss-colour corruption of the street's residents) ------------------------------------
async def takeover(p, site, errs, cfg):
    """FFF_TURFMAP.paint(street): the lantern flips, the boss colour streams from the pole into the street's fixed residents (GGD-352 / GGD-368 / GGD-385)"""
    route = {'nails': 'arc', 'masa': 'dep', 'goda': 'bat', 'jin': 'neo'}[cfg.get('boss', 'nails')]; sid = cfg.get('street', {'nails': 'mi', 'masa': 'ap', 'goda': 'bt', 'jin': 'ch'}[cfg.get('boss', 'nails')])
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    # GG-263: lock the route in the same seed call, before c2Go drops Ryo at the unaligned clash spot.
    # Waiting/settling while run_fac is cleared opens the border-clash choice ("We could back them."), which drain() cannot dismiss.
    await J(pg, seed("delete e.run_fac; c2sLock('%s');" % route, '[2560,3300,0]')); await pg.wait_for_timeout(2000); await drain(pg, 6); await settle(pg)
    info = await J(pg, "(function(id){var R=FFF_ROSTER,d=FFF_TURFMAP.def(id),r=d.r,L=[];Object.keys(R.OUT).forEach(function(k){R.OUT[k].forEach(function(p){if(p.x>=r[0]-40&&p.x<=r[2]+40&&p.y>=r[1]-40&&p.y<=r[3]+60)L.push([p.x,p.y])})});return JSON.stringify(L)})('%s')" % sid)
    L = json.loads(info) if isinstance(info, str) else info
    cx = sum(q[0] for q in L) / len(L); cy = sum(q[1] for q in L) / len(L)
    await J(pg, "(function(){var x=%d,y=%d;for(var dy=110;dy<400;dy+=30){if(okAt(x,y+dy)){y=y+dy;break}}c2Go('town',[x,y,0]);W.cool=99999;return 1})()" % (cx, cy)); await pg.wait_for_timeout(2500); await settle(pg, quiet=8)
    if cfg.get('seen'): await J(pg, "(function(b){SAVE.g352=SAVE.g352||{};SAVE.g352[b]=1;return 1})('%s')" % cfg.get('boss', 'nails'))   # a second view: the skip control is offered (GGD-352)
    async def start(): await J(pg, "FFF_TURFMAP.paint('%s');1" % sid)
    return srv, b, ctx, pg, start

# ---- Hunting Ban beats (Clear the Block beatdown, the first Alley Enforcer loss) -------------------------------------------------------
SETUP_HUNT = """(function(step){var S=c2S(),e=S.e;Object.assign(e,{arrive:1,gymIn:1,genji:1,roam:1,called:1,sumire:1,chbGenji:1,huntOn:1,lossArc:1,hbV:1,hbL:1,hbE:2,hbB:2,c2loss:3,hbLoss:2});
 S.q=S.q||{};S.qa='cq2_hunt';S.q.cq2_hunt=0;c2QSync();for(var i=1;i<=step;i++)c2QStep('cq2_hunt',i);save();return 1})"""
async def hunt(p, site, errs, cfg):
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    await J(pg, "(function(){SAVE.bond=SAVE.bond||{};SAVE.bond.path='%s';SAVE.bond.lock=1;return 1})()" % cfg.get('path', 'balanced'))
    await J(pg, "(%s)(%d)" % (SETUP_HUNT, cfg.get('step', 2)))
    beat = cfg['beat']
    if beat == 'enf': await J(pg, "(function(){var e=c2S().e;e.hbE=0;save();return 1})()"); await J(pg, "CH2BAN.popHunt()"); await put(pg, 3170, 2700, 3110, 2714)
    else: await J(pg, "(function(){var e=c2S().e;e.hbB=0;save();return 1})()"); await J(pg, "CH2BAN.popHunt()"); await put(pg, 3370, 2700, 3310, 2714)
    await pg.wait_for_timeout(900); await J(pg, "CH2BAN.STG.marks()"); await J(pg, "window.__STG_DBG=1")
    if cfg.get('seen'): await J(pg, "(function(){var e=c2S().e;e.bdSeen={enf:1,blk:1};save();return 1})()")   # a second view: the Skip button is offered (P2)
    call = {'enf': "CH2BAN.after('enf',false)", 'blk_lost': "CH2BAN.after('blk2',false)", 'blk_won': "CH2BAN.after('blk2',true)"}[beat]
    async def start(): await J(pg, "(function(){" + call + ";return 1})()")
    return srv, b, ctx, pg, start

# ---- Ryo + Aoi double move, Fierce path = Burn the Line (card battle with the partner on the bench) -------------------------------------
async def double_move(p, site, errs, cfg):
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    path = cfg.get('path', 'fierce')
    await J(pg, "(function(){var B=STORY.bond(SAVE);B.path='%s';B.lock=1;var l=0;while(STORY.bondLv(SAVE)<5&&l<400){B.px=(B.px|0)+50;l++};SAVE.dbl=1;save();return 1})()" % path)
    await J(pg, "(function(){W.dlg=false;W.cut=false;fight(['%s'],false);return 1})()" % cfg.get('foe', 'c2_punk'))
    for i in range(40):
        if await J(pg, "!!(FFF_UI.ST.inGame&&FFF_UI.ST.b&&!FFF_UI.ST.b.over&&FFF_UI.ST.phase==='play')"): break
        c = await pg.evaluate(NEXT)
        if c: await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(1500)
    await J(pg, "(function(){var b=FFF_UI.ST.b;b.s[0].spirit=40;if(b.bench)b.bench.spirit=40;try{FFF_UI.render()}catch(e){};return !!b.bench})()")
    await pg.wait_for_timeout(800)
    async def start():
        c = await pg.evaluate("()=>{var e=document.getElementById('btnDbl');if(!e||!e.offsetParent)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        if not c: raise RuntimeError('double move button not offered')
        await pg.touchscreen.tap(*c)
    return srv, b, ctx, pg, start

# ---- Gouki lifting / draining the students (Chapter 1 gym finale, round two) ---------------------------------------------------------
GK_SET = """(function(a){var B=STORY.bond(SAVE);B.path=a.path;B.lock=1;B.picks=B.picks||{};delete B.picks.dg_gouki;delete B.picks.gk_stands;B.px=520;SAVE.gkBC=null;SAVE.gkSaved=null;
 var l=0;while(STORY.bondLv(SAVE)<5&&l<400){B.px=(B.px|0)+50;l++}
 SAVE.gouki=0;SAVE.ch1=0;SAVE.gkR2=0;SAVE.gkPh=0;SAVE.gkRevives=0;var S=gymS();GYM_SEALS.forEach(function(k){S.sl[k]=1});S.e.press=1;save();return 1})"""
async def gouki_students(p, site, errs, cfg):
    srv, b, ctx, pg = await boot_ch1(p, site, errs)
    path = cfg.get('path', 'fierce')
    await J(pg, "(%s)(%s)" % (GK_SET, json.dumps({'path': path})))
    await J(pg, "root.FFF_BOND='%s';1" % path); await J(pg, "root.FFF_GKBC={n:%d};1" % cfg.get('saved', 2))
    await J(pg, "gymGo('arena');1"); await pg.wait_for_timeout(2500)
    for i in range(20):
        c = await pg.evaluate(NEXT)
        if not c: break
        await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(800)
    # Let the real Main Court entrance play (gymBoss -> gkCine -> bossEnt -> gkFight). Calling gkFight() directly left the boss-entrance card
    # (bossEnt) pending; it fired after the round-one win and replaced the mid-fight scene, so the drain show never played (GGD-390, Dec 15).
    await J(pg, "root.FFF_NO_VC=1;1")
    for i in range(160):
        if await J(pg, "!!(FFF_UI.ST.inGame&&FFF_UI.ST.b&&!FFF_UI.ST.b.over&&FFF_UI.ST.phase==='play')"): break
        c = await pg.evaluate(NEXT)
        if c: await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1500)
    # start() wins round one; the recording is everything after: Gouki kneels, the drain show (gkR2Show), the pull of the three kids,
    # the gk_stands Bond card (answered by FFF_BOND), the outcome, up to the start of the loop fight.
    async def start():
        await J(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){s.hp=0});if(b.s[1])b.s[1].hp=0;b.over=true;b.winner=0;FFF_UI.endMatch();return 1})()")
    return srv, b, ctx, pg, start

# ---- Clinic hand-wrap + tonic cup (CH2B6), Sumire wraps Ryo's hands ---------------------------------------------------------------------
async def clinic(p, site, errs, cfg):
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    await J(pg, "(function(){var S=c2S(),e=S.e;e.chbGenji=1;e.sumire=0;e.cliIn=0;e.huntOn=0;save();return 1})()")
    await J(pg, "(function(){if(!window.__wrOn){window.__wrOn=1;var f=FFF_UI.ev;FFF_UI.ev=function(k){if(/chb:stg:b6:wrap/.test(String(k)))window.__WR=1;return f.apply(this,arguments)}};return 1})()")
    await J(pg, "(function(){c2Enter('clinic');return 1})()"); await pg.wait_for_timeout(2500)
    if not await J(pg, "!!document.querySelector('#wdlg.on')"): await J(pg, "(function(){c2Sumire();return 1})()")
    # pre-roll: read through the clinic talk until Sumire starts wrapping Ryo's hands; the recording starts at that moment
    for i in range(400):
        if await J(pg, "!!window.__WR"): break
        c = await pg.evaluate(NEXT)
        if c: await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(450)
    else: raise RuntimeError('hand-wrap never started')
    async def start(): pass
    return srv, b, ctx, pg, start


# ---- Minato-so Street bike scout (r6) mini-cinematic (GG-263 / Ernest t4891u) -----------------------------------------------------------
async def minato_scout(p, site, errs, cfg):
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    await J(pg, """(function(){
        var S=c2S(); S.e=S.e||{}; S.e.run_fac='arc'; S.e.c2sRep=1; S.e.nailsIn=1;
        S.f=S.f||{}; S.e.msminato={st:'open',rode:0,seen:0,took:{}};
        /* Clear zones 1 & 2 except keep r1 alive if testing mid-street, or keep r1 alive so finale doesn't obscure re-entry end_state */
        save(); return 1;
    })()""")
    await J(pg, "(function(){c2Go('msminato');return 1})()")
    await pg.wait_for_timeout(1600)
    # Dismiss intro lines if shown
    for _ in range(15):
        c = await pg.evaluate(NEXT)
        if not c: break
        await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(350)
    await pg.wait_for_timeout(400)
    # Place Ryo cleanly south-west of the bike scout r6 (420, 288) facing him, outside his sight until start()
    await J(pg, """(function(){
        W.cut=false; W.busy=false; W.wsSeen=0; W.dlg=false;
        W.ryo.x=300; W.ryo.y=460; place(W.ryo,0);
        if(W.aoi){W.aoi.x=270; W.aoi.y=490; place(W.aoi,0);}
        try{camera(true);}catch(e){}
        return 1;
    })()""")
    await pg.wait_for_timeout(400)
    async def start():
        await J(pg, """(function(){
            W.ryo.x=340; W.ryo.y=360; place(W.ryo,0);
            try{camera(true);}catch(e){}
            var M=root.FFF_MS&&FFF_MS.streets&&FFF_MS.streets.minato;
            var sc=M&&M.MEN&&M.MEN.filter(function(o){return o&&o.p&&o.p.scout;})[0];
            if(!sc) throw new Error('minato bike scout r6 not found');
            M.spotted(sc,'core');
            return 1;
        })()""")
    return srv, b, ctx, pg, start

SETUPS = {'clinic': clinic, 'takeover': takeover, 'hunt': hunt, 'double_move': double_move, 'gouki_students': gouki_students, 'minato_scout': minato_scout}
