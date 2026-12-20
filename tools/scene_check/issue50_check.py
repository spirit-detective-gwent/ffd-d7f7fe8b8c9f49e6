#!/workspace/pwenv/bin/python3
"""Issue #50 guardrail (GG-269/270/271/272/277): Masa's Base & Ch2 HQ catches.
Covers all 8 items:
  1. Adult enemy scale in Alley Cat ambush (GG-269 #1): c2_bosoD depH = SPH * 1.08 + TD3/SPV adult scale floor.
  2. Table-stuck ambush fix inside Masa's Base & Ch2 boss HQs (GG-269 #3): ambSafeSpot in TD3/AMB2/dgAfter.
  3. Multi-enemy chase linking inside Masa's Base & all Ch2 boss HQs (GG-269 #5): noticeHot + hcPost/skPost/dp356_.
  4. Explicit 4-key pickup dialogue in Masa's Base (GG-269 #6): Cold Key, Loft Key, Lift Key, Shutter Override.
  5. Ch2 boss-HQ object interaction sound (GG-270): AUDIO.interactSfx across Masa, Nails, Jin, Goda; Ch1 untouched.
  6. Lift Anteroom shutter chain (210, 128) & Ch2 sparkle tiers (GG-271): quest vs look tiers + hotspot alignment.
  7. Time Clock (dclock) safe room catches (GG-272): Ch1 wall lplaq, no medallion stub, gray sittable couch, solid desk.
  8. Reload 'ALARM CUT — NO REINFORCEMENTS' banner bug (GG-277): breakerTick guards !mbCut + inDep + !sealed.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/issue50_check.py [--site DIR] [--static-only] [--self-test] [--capture-sheet PATH]
"""
import argparse, asyncio, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import serve, newpage, boot_ch2, J  # noqa: E402


def check_static(src):
    f = []

    def need(sub, label, regex=False):
        ok = bool(re.search(sub, src, re.S)) if regex else (sub in src)
        if not ok:
            f.append(f"static ({label}): missing expected pattern")

    def forbid(sub, label, regex=False):
        bad = bool(re.search(sub, src, re.S)) if regex else (sub in src)
        if bad:
            f.append(f"static ({label}): forbidden pattern still present")

    # 1. Adult enemy scale (GG-269 #1)
    need("function depH(fid) { if (fid === 'c2_boso') return SPH * 1.08; return SPH; }", "depH c2_boso 1.08 adult scale")
    need("_adFloor = (_adB && _adB.build !== 'Student') ? Math.max(_vk0, _rk0) : _vk0", "TD3 adult scale floor")
    need("if (_spB && _spB.build !== 'Student' && _spK < _spRk) _spK = _spRk;", "FFF_SPV adult scale floor")

    # 2. Table-stuck ambush fix (GG-269 #3)
    need("function ambSafeSpot(x, y, fx, fy)", "ambSafeSpot helper")
    need("ambSafeSpot(wx, s.y, r.x, r.y)", "TD3.finish uses ambSafeSpot")
    need("ambSafeSpot(wx, _ty, r.x, r.y)", "AMB2.finish uses ambSafeSpot")
    need("ambSafeSpot(W.ryo.x, W.ryo.y, W.ryo.x, W.ryo.y)", "dgAfter interior clearance")

    # 3. Multi-enemy chase linking (GG-269 #5)
    need("o.skSpot || o.qm || (o.sus || 0) >= AW.susQ || (o.st === 'search' && o.chaseT", "noticeHot includes skSpot and recent chase")
    need("f.chaseT = performance.now();", "dgFrame stamps chaseT")
    need("var keep = g.filter(function (o) { return o === q || o.st === 'chase' || o.st === 'alert' || o.skSpot; });", "hcPost noticedPack keeps chasing guards")
    need("var inHq = typeof c2Room === 'function' && c2Room() && c2Room() !== 'town';", "skPost noticedPack keeps chasing guards in Ch2 HQs")
    need("_ks.some(function (k) { return /^(dp356_|dpw2_)/.test(String(k || '')); })", "dp356 fight wrapper checks dgks")
    need("grp = noticedPack(f, mates).filter(function (o) { return o === f || live(o); });", "posted-guard goFront fight includes linked noticed guards")
    forbid("fight([f.id], false, { dg: 'c2', dgk: f.key, dgks: [f.key], dgm: I && I.id, c2pos: [[f.id, f.s.x, f.s.y]], hpcPost: 1 });", "posted-guard goFront no longer forces a 1-enemy fight")
    need("var linked = inHq ? L.filter(function (o) { return o === c || o.st === 'chase' || o.st === 'alert' || o.skSpot; }) : [];", "c2v2Men keeps linked posted guards in Ch2 HQs")

    # 4. Explicit 4-key pickup dialogue (GG-269 #6)
    need("DP.KEY_LINES = KEY_LINES;", "DP.KEY_LINES exposed")
    for kname in ["Cold Key", "Loft Key", "Lift Key", "Shutter Override"]:
        need(kname, f"4-key pickup dialogue mentions {kname}")
    need("function awardKey(k, why) { if (!giveKey(k, why)) return; if (KEY_LINES[k]) talk(KEY_LINES[k]); }", "awardKey plays dialogue")

    # 5. Ch2 boss-HQ object interaction sound (GG-270)
    need("root.FFF_C2HQ_SFX = { HQ_ROOMS: HQ_ROOMS, isCh2HqObj: isCh2HqObj };", "FFF_C2HQ_SFX helper registered")
    need("if (typeof chN === 'function' && chN() !== 2) return false;", "Ch1 interaction sounds untouched")
    need("if (isCh2HqObj(a)) { try { if (root.AUDIO && root.AUDIO.interactSfx) root.AUDIO.interactSfx({ gain: 0.8 });", "c2ActC plays AUDIO.interactSfx in Ch2 boss HQs")

    # 6. Lift Anteroom shutter chain & Ch2 sparkle tiers (GG-271)
    need("{ id: 'md_i_dant_hooks', r: [170, 90, 250, 260], at: [210, 286], face: 3, lab: 'Pull chain' }", "md_i_dant_hooks moved to north-wall chain (210, 128)")
    forbid("{ t: 'pallet', x: 110, y: 520, w: 200, d: 100, load: 1, ins: { id: 'hooks'", "md_i_dant_hooks no longer on pallet at y=520")
    need("glintAt(tall ? (r[0] + r[2]) / 2 : r[2] - 10, tall ? r[1] + 30 : r[1] + 14, 'look', 'md:' + it.sid);", "mdep optional lore uses light look sparkle")
    need("var _gk = q.id === 'dp_breaker' ? 'quest' : q.id === 'dp_bond' ? 'bond' : 'look';", "dpGlints uses quest only on dp_breaker")

    # 7. Time Clock (dclock) safe room catches (GG-272)
    forbid("Closed until the medallion is done. The sheet stays on that side.", "stale Aoi medallion stub removed")
    need("Window\\u2019s shuttered until Masa\\u2019s emblem is ours.", "Aoi line uses emblem")
    need("{ t: 'couch', x: 700, y: 600, w: 210, d: 86, col: '#6d7278' }", "dclock uses gray couch prop")
    forbid("{ t: 'futon', x: 700, y: 600, w: 230, d: 100 }", "dclock futon removed")
    need("c2_nq_dclock: {\n    go: function (at) { c2Go('dclock', at); },", "SITR c2_nq_dclock registered")
    need("pq.className = 'lplaq dpsafe dclockwall'; pq.textContent = 'SAFE ROOM';", "dclock keeps the Ch1-style SAFE ROOM lplaq mounted on its north wall")
    need(".wsafe.dpsafe b{display:none}", "duplicate SAFE ROOM label low on dclock's south exit door hidden")
    need("pq.style.cssText = 'left:690px;top:206px;z-index:45'; h.appendChild(pq);", "dclock SAFE ROOM plaque mounted up on the north wall (bottom y 206 < wall foot 230)")
    forbid("pq.style.cssText = 'left:544px;top:246px;z-index:45'", "dclock SAFE ROOM plaque not down on the floor below the wall seam")
    _gw = re.findall(r"hb\(g, 380, T - (\d+), 240, 26, '#1e6a3a'", src)
    if len(_gw) < 2 or any(int(v) < 34 for v in _gw):
        f.append(f"static (Ch2 tower safe-room plaques on the upper north wall at T - 34): offsets from T = {_gw}")
    need("[380, 412, 580, 488]", "dclock counter/desk solid in VD.block")
    forbid("Rest on the futon for a quiet breather", "Codex tip_dpsafe updated from futon to couch")

    # 8. Reload ALARM CUT banner bug (GG-277)
    need("if (done) { BRK_SEEN = true; return; }", "breakerTick skips when mbCut already set")
    need("if (!inDep || sealed) { BRK_SEEN = cut; return; }", "breakerTick requires Masa Base active & Masa unbeaten")

    return f


def node_check(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    blocks = re.findall(r"<script(?![^>]*\bsrc=)([^>]*)>(.*?)<\/script>", src, re.S)
    n = 0
    bad = []
    for attrs, body in blocks:
        if re.search(r'type\s*=\s*["\'](?!text/javascript|module)', attrs):
            continue
        n += 1
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as t:
            t.write(body)
            name = t.name
        r = subprocess.run(["node", "--check", name], capture_output=True, text=True)
        os.unlink(name)
        if r.returncode:
            bad.append(r.stderr.strip().splitlines()[-1][:200] if r.stderr.strip() else "node --check failed")
    return n, bad


def self_test():
    src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    base = check_static(src)
    cases = [
        ("item1_depH_shrink", "function depH(fid) { if (fid === 'c2_boso') return SPH * 1.08; return SPH; }", "function depH(fid) { if (fid === 'c2_boso') return SPH * 0.86; return SPH; }"),
        ("item2_td3_unsafe_y", "ambSafeSpot(wx, s.y, r.x, r.y)", "okAt(wx, s.y) ? [wx, s.y] : [r.x, s.y]"),
        ("item3_gofront_solo", "grp = noticedPack(f, mates).filter(function (o) { return o === f || live(o); });", "grp = [f];"),
        ("item3_hcpost_strip", "var keep = g.filter(function (o) { return o === q || o.st === 'chase' || o.st === 'alert' || o.skSpot; });", "g = [q];"),
        ("item4_missing_key_dlg", "DP.KEY_LINES = KEY_LINES;", "DP.KEY_LINES = null;"),
        ("item5_no_c2hq_sfx", "root.FFF_C2HQ_SFX = { HQ_ROOMS: HQ_ROOMS, isCh2HqObj: isCh2HqObj };", "root.FFF_C2HQ_SFX = null;"),
        ("item6_dant_chain_moved", "{ id: 'md_i_dant_hooks', r: [170, 90, 250, 260], at: [210, 286], face: 3, lab: 'Pull chain' }", "{ id: 'md_i_dant_hooks', r: [110, 400, 310, 620], at: [210, 520], face: 3, lab: 'Look' }"),
        ("item7_dclock_futon_back", "{ t: 'couch', x: 700, y: 600, w: 210, d: 86, col: '#6d7278' }", "{ t: 'futon', x: 700, y: 600, w: 230, d: 100 }"),
        ("item7_dclock_plaque_on_floor", "pq.style.cssText = 'left:690px;top:206px;z-index:45'; h.appendChild(pq);", "pq.style.cssText = 'left:544px;top:246px;z-index:45'; h.appendChild(pq);"),
        ("item7_tower_plaque_below_seam", "hb(g, 380, T - 34, 240, 26, '#1e6a3a'", "hb(g, 380, T + 8, 240, 26, '#1e6a3a'"),
        ("item7_dclock_desk_walkable", "[380, 412, 580, 488]", "[0, 0, 0, 0]"),
        ("item8_breaker_reload_bug", "if (done) { BRK_SEEN = true; return; }", "if (false) { BRK_SEEN = true; return; }"),
    ]
    fails = []
    if base:
        fails.append(f"baseline failed: {base}")
    for name, a, b in cases:
        if a not in src:
            fails.append(f"{name}: anchor not found")
            continue
        mut = src.replace(a, b, 1)
        got = check_static(mut)
        if not got:
            fails.append(f"{name}: mutation NOT caught")
        else:
            print(f"  PASS self-test [{name}] -> caught ({got[0]})")
    if fails:
        for x in fails:
            print(f"  FAIL self-test: {x}")
        return 1
    print(f"SELF-TEST: {len(cases)}/{len(cases)} PASS (0 FAIL)")
    return 0


async def run_live(site, capture_sheet=None):
    from playwright.async_api import async_playwright
    from sclib import drain, HUSH, SETUP_TAPS as NEXT
    fails, passes, shots = [], [], {}

    def ok(cond, label, detail=None):
        if cond:
            passes.append(label if detail is None else f"{label} ({detail})")
        else:
            fails.append(f"{label}: {detail}")

    SETUP = "(function(){var S=c2S();S.e.run_fac='arc';S.e.seal_depot=0;S.e.dp=S.e.dp||{};S.e.dp.briefed=1;S.e.dp.safeTip=1;save();return 1})()"
    DLG = "(function(){var d=document.getElementById('wdlg');return d&&/\\bon\\b/.test(d.className)?d.innerText.replace(/[\\u2060\\s]+/g,' '):''})()"
    HIDE_BANNER = "(function(){var q=document.getElementById('wquest');if(q)q.style.display='none';return 1})()"

    async def go(pg, room, at):
        await J(pg, f"c2Go('{room}', {json.dumps(at)})")
        await pg.wait_for_timeout(1200)
        await drain(pg, 6)
        await J(pg, HUSH)
        await pg.wait_for_timeout(500)
        return await J(pg, "c2Room()")

    async def close_overlays(pg):
        """leave any arcade cabinet / minigame screen opened by the interaction-sound probes"""
        for _ in range(6):
            left = await pg.evaluate(r"""() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 };
              const b = [...document.querySelectorAll('button,a,[role=button]')].filter(e => /^\W*(Leave|Quit|Exit)\b/i.test((e.textContent || '').trim()) && vis(e));
              if (b.length) { b[0].click(); return true } return false }""")
            if not left:
                break
            await pg.wait_for_timeout(700)
        await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(500)
        for _ in range(4):
            await drain(pg, 8)
            await pg.wait_for_timeout(1400)
            if not await pg.evaluate("!!document.getElementById('nqlore') || !!document.querySelector('#wdlg.on')"):
                break
        await drain(pg, 8)
        await J(pg, HUSH)
        await pg.evaluate("document.querySelectorAll('#nqlore').forEach(e => e.remove())")

    async def dlg_text(pg, tries=10):
        seen = ""
        for _ in range(tries):
            t = await J(pg, DLG)
            if isinstance(t, str) and len(t) > len(seen):
                seen = t
            await pg.wait_for_timeout(450)
        return seen

    errs = []
    async with async_playwright() as pw:
        srv, br, ctx, pg = await boot_ch2(pw, site, errs)
        try:
            await J(pg, SETUP)

            # ---------- LIVE 1: adult enemy scale (map sprite + TD3 cinematic) ----------
            room = await go(pg, "dyard", [672, 700])
            r1 = await J(pg, """(function(){var f=(W.dgF||[]).find(function(f){return f&&f.id==='c2_boso'});
              function rc(s){var r=s.el.getBoundingClientRect();return [Math.round(r.height*10)/10,(s.el.style.backgroundImage||'')]}
              return {room:c2Room(),foe:f&&f.s.k,ryo:W.ryo.k||1,aoi:(W.aoi&&W.aoi.k)||1,fr:f&&rc(f.s),rr:rc(W.ryo),who:f&&f.s.el.dataset.who}})()""")
            ok(room == "dyard" and r1.get("foe") is not None and r1["foe"] >= r1["ryo"] and r1["fr"][0] >= r1["rr"][0],
               "live.item1.c2_bosoD_map_scale", f"k={r1.get('foe')} box={r1.get('fr')} vs Ryo k={r1.get('ryo')} box={r1.get('rr')}")

            # Dock Hand sprite check: every standing c2_bosoK2 sheet keeps the same figure fill (no drifted redraw)
            from PIL import Image as _Im
            fills = {}
            for nm in ["walk", "idle", "run", "hurt"]:
                fp = os.path.join(site, "world", f"c2_bosoK2_{nm}.webp")
                im = _Im.open(fp).convert("RGBA"); a = im.getchannel("A"); Wd, Hd = im.size
                cw, ch = 208, 272; hs = []
                for rr_ in range(Hd // ch):
                    for cc in range(Wd // cw):
                        bb = a.crop((cc * cw, rr_ * ch, (cc + 1) * cw, (rr_ + 1) * ch)).point(lambda v: 255 if v > 40 else 0).getbbox()
                        if bb: hs.append(bb[3] - bb[1])
                fills[nm] = max(hs) if hs else 0
            ra = _Im.open(os.path.join(site, "world", "ryo_walk.webp")).convert("RGBA").getchannel("A")
            ryo_fill = max((ra.crop((c * 208, r * 272, (c + 1) * 208, (r + 1) * 272)).point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, 0, 0))[3]
                           - (ra.crop((c * 208, r * 272, (c + 1) * 208, (r + 1) * 272)).point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, 0, 0))[1]
                           for r in range(4) for c in range(8))
            spread = max(fills.values()) - min(fills.values())
            rendered = {k: round(v / 272 * r1["fr"][0], 1) for k, v in fills.items()} if r1.get("fr") else {}
            ryo_rendered = round(ryo_fill / 272 * r1["rr"][0], 1)
            ok(spread <= 6 and rendered and min(rendered.values()) >= ryo_rendered * 0.95,
               "live.item1.dock_hand_sprites_consistent", f"fills={fills} spread={spread}px rendered={rendered} vs Ryo {ryo_rendered}px")

            td3 = await J(pg, """(function(){var f0=(W.dgF||[]).find(function(f){return f&&f.id==='c2_boso'});if(!f0)return {ok:false};
              (W.dgF||[]).forEach(function(f){f.st='look';f.sus=0});
              W.ryo.x=f0.s.x+95;W.ryo.y=f0.s.y;place(W.ryo,1);
              if(W.aoi){W.aoi.x=f0.s.x+150;W.aoi.y=f0.s.y+24;place(W.aoi,1)}
              if(typeof camera==='function')camera(true);
              root.FFF_TD3.play(W.ryo,{q:f0,x0:W.ryo.x,cine:1},'ryo',false,function(){},function(){});
              var sp=root.FFF_SPV&&FFF_SPV.cur?FFF_SPV.cur():null;return {ok:true,b:sp&&sp.b,k:sp&&sp.k,ryo:W.ryo.k||1}})()""")
            await pg.wait_for_timeout(120)
            await J(pg, HIDE_BANNER)
            shots["td3"] = await pg.screenshot()
            ok(td3.get("ok") and td3.get("b") == "c2_bosoD" and (td3.get("k") or 0) >= (td3.get("ryo") or 1),
               "live.item1.td3_spv_scale", f"base={td3.get('b')} k={td3.get('k')} ryo={td3.get('ryo')}")
            await pg.wait_for_timeout(2500)
            await drain(pg, 12)
            await J(pg, HUSH)

            # ---------- LIVE 2: table-safe ambush landing in dyard ----------
            room = await go(pg, "dyard", [672, 700])
            r2 = await J(pg, """(function(){var D=INT[W.inside.id],bl=(D.block||[]);var bad=[],tested=0;
              bl.forEach(function(b){var cx=(b[0]+b[2])/2, cy=(b[1]+b[3])/2; if(okAt(cx,cy))return; tested++;
                [[cx,cy],[b[0]+4,b[1]+4],[b[2]-4,b[3]-4]].forEach(function(p){var s=ambSafeSpot(p[0],p[1],W.ryo.x,W.ryo.y);
                  var good=okAt(s[0],s[1])&&okAt(s[0]-10,s[1])&&okAt(s[0]+10,s[1])&&okAt(s[0],s[1]-6)&&okAt(s[0],s[1]+6);
                  if(!good)bad.push([p,s]);});});
              var desk=!okAt(880,740), sp=ambSafeSpot(880,740,672,700);
              return {tested:tested,bad:bad,desk:desk,sp:sp,spok:okAt(sp[0],sp[1])}})()""")
            ok(room == "dyard" and r2["tested"] > 0 and not r2["bad"] and r2["desk"] and r2["spok"],
               "live.item2.dyard_ambush_landing_clear", f"blocks={r2['tested']} bad={r2['bad']} deskBlocked={r2['desk']} safe={r2['sp']}")

            # ---------- LIVE 3: 2 chasing guards link into one pack ----------
            room = await go(pg, "dbay", [300, 760])
            r3 = await J(pg, """(function(){var fs=(W.dgF||[]).filter(function(f){return f&&/^dp356_dbay_/.test(f.key)});if(fs.length<2)return {ok:false,n:fs.length};
              fs.forEach(function(f){f.st='patrol';f.chaseT=0;f.noteT=0;f.sus=0});
              var calm=noticedPack(fs[0],W.dgF).length;
              fs[0].st='chase';fs[0].chaseT=performance.now();fs[1].st='chase';fs[1].chaseT=performance.now();
              var p=noticedPack(fs[0],W.dgF);return {ok:true,n:fs.length,calm:calm,pack:p.map(function(o){return o.key})}})()""")
            ok(r3.get("ok") and len(r3["pack"]) >= 2 and r3["pack"][0] == "dp356_dbay_0" and "dp356_dbay_1" in r3["pack"],
               "live.item3.two_chasing_guards_link", f"room={room} pack={r3.get('pack')} calmPack={r3.get('calm')}")
            room = await go(pg, "sento", [600, 700])
            r3b = await J(pg, """(function(){var fs=(W.dgF||[]).filter(function(f){return f&&/^lm_sento_/.test(f.key)});if(fs.length<2)return {ok:false,n:fs.length};
              fs[0].st='chase';fs[0].chaseT=performance.now();fs[1].st='chase';fs[1].chaseT=performance.now();
              var p=noticedPack(fs[0],W.dgF);return {ok:true,pack:p.map(function(o){return o.key})}})()""")
            ok(r3b.get("ok") and len(r3b["pack"]) >= 2, "live.item3.hq_post_guards_link", f"room={room} pack={r3b.get('pack')}")

            # Battle group size: the fight that starts must actually spawn every linked chasing guard
            HOOK = "(function(){root.__fights=[];if(!root.__fightHooked){root.__fightHooked=1;var f0=fight;fight=function(grp,boss,ctx){try{root.__fights.push({grp:(grp||[]).slice(),dgks:ctx&&(ctx.dgks||[ctx.dgk])})}catch(e){}return f0.apply(this,arguments)}}return 1})()"
            BATTLE = "(function(){var b=ST.b,on=/(^| )on( |$)/.test(document.getElementById('game').className);return {fights:root.__fights,on:on,enemies:on&&b&&b.grp?b.grp.length:null,foeRow:document.querySelectorAll('#foeRow [data-i]').length}})()"

            async def battle_after(pg):
                """wait for the battle started AFTER the hook: a recorded fight() call plus the live battle screen"""
                st = None
                for _ in range(24):
                    await pg.wait_for_timeout(500)
                    st = await J(pg, BATTLE)
                    if st and st.get("enemies") and st.get("fights"):
                        break
                return st or {}

            WORLD_FREE = "(function(){var on=/(^| )on( |$)/.test(document.getElementById('game').className);var inb=!!(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.inGame);return {free:!on&&!inb&&!document.querySelector('#result.on')&&!document.querySelector('#smRes.on'),on:on,inb:inb,room:c2Room()}})()"

            async def leave_battle(pg):
                """finish the battle and wait until the battle screen is really gone (#game not .on, not in battle)"""
                for _ in range(30):
                    await drain(pg, 14)
                    await J(pg, HUSH)
                    st = await J(pg, WORLD_FREE)
                    if isinstance(st, dict) and st.get("free"):
                        return True
                    await pg.wait_for_timeout(400)
                return False

            async def enter_clear(pg, room, at, park):
                """leave any battle, enter the room and park Ryo away from the posted guards straight away, so no guard
                spots him and starts its own (solo) goFront fight from the room tick before the test sets up the linked chase"""
                await leave_battle(pg)
                await J(pg, f"c2Go('{room}', {json.dumps(at)})")
                await J(pg, f"(function(){{W.ryo.x={park[0]};W.ryo.y={park[1]};place(W.ryo,0);W.path=[];return 1}})()")
                await pg.wait_for_timeout(1200)
                await drain(pg, 6)
                await J(pg, HUSH)
                await pg.wait_for_timeout(500)
                pre = await J(pg, "(function(){var on=/(^| )on( |$)/.test(document.getElementById('game').className);var inb=!!(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.inGame);return {room:c2Room(),on:on,inb:inb,started:on||inb||!!W.dgFight,posts:(W.dgF||[]).filter(function(f){return f&&f.hcPost}).map(function(f){return [f.key,f.st,f.skSpot?1:0]})}})()")
                return pre

            # dbay: two chasing depot guards touch Ryo -> one battle with both
            pre_d = await enter_clear(pg, "dbay", [700, 640], [100, 300])
            room = pre_d.get("room") if isinstance(pre_d, dict) else pre_d
            await J(pg, HOOK)
            await J(pg, """(function(){var fs=(W.dgF||[]).filter(function(f){return f&&/^dp356_dbay_/.test(f.key)});
              fs[0].st='chase';fs[0].chaseT=performance.now();fs[2].st='chase';fs[2].chaseT=performance.now();
              W.ryo.x=fs[0].s.x+10;W.ryo.y=fs[0].s.y+6;place(W.ryo,0);return 1})()""")
            bd = await battle_after(pg)
            fd = (bd.get("fights") or [{}])[0]
            ok((bd.get("enemies") or 0) >= 2 and len(fd.get("dgks") or []) >= 2 and len(fd.get("grp") or []) >= 2,
               "live.item3.dbay_battle_spawns_linked_guards", f"room={room} enemies={bd.get('enemies')} fight={fd}")
            await leave_battle(pg)

            # posted-guard HQs: Gōda's sento / sentoU / cacage and Nails's game (+ arcade) spotted-guard fight
            for rm, at, park, rx in [("sento", [900, 1000], [600, 300], "^lm_sento_"), ("sentoU", [1400, 1000], [600, 300], "^(hcp_u_|nq_u_)"),
                               ("cacage", [500, 600], [100, 250], "^hs_c_"), ("game", [600, 500], [100, 525], "^lm_game_[2-5]")]:
                pre_h = await enter_clear(pg, rm, at, park)
                room = pre_h.get("room") if isinstance(pre_h, dict) else pre_h
                clean = isinstance(pre_h, dict) and not pre_h.get("started")
                await J(pg, HOOK)
                st3 = await J(pg, f"""(function(){{var fs=(W.dgF||[]).filter(function(f){{return f&&/{rx}/.test(f.key)&&f.hcPost}});if(fs.length<2)return {{ok:false,n:fs.length}};
                  fs[0].st='chase';fs[0].chaseT=performance.now();fs[1].st='chase';fs[1].chaseT=performance.now();fs[0].skSpot=1;
                  var p=noticedPack(fs[0],W.dgF);FFF_HPC.goFront(fs[0]);return {{ok:true,n:fs.length,pack:p.map(function(o){{return o.key}})}}}})()""")
                bs = await battle_after(pg)
                fs_ = (bs.get("fights") or [{}])[0]
                ok(clean and isinstance(st3, dict) and st3.get("ok") and (bs.get("enemies") or 0) >= 2 and len(fs_.get("dgks") or []) >= 2 and len(fs_.get("grp") or []) >= 2,
                   f"live.item3.{rm}_battle_spawns_linked_guards", f"room={room} pre={pre_h} pack={st3.get('pack') if isinstance(st3, dict) else st3} enemies={bs.get('enemies')} fight={fs_}")
                await leave_battle(pg)

            # a lone spotted posted guard still fights alone
            pre_l = await enter_clear(pg, "sento", [900, 1000], [600, 300])
            await J(pg, HOOK)
            await J(pg, """(function(){var fs=(W.dgF||[]).filter(function(f){return f&&/^lm_sento_/.test(f.key)});fs.forEach(function(f){f.st='hcp';f.skSpot=0;f.chaseT=0;f.noteT=0});
              fs[1].skSpot=1;FFF_HPC.goFront(fs[1]);return 1})()""")
            bo = await battle_after(pg)
            fo = (bo.get("fights") or [{}])[0]
            ok(isinstance(pre_l, dict) and not pre_l.get("started") and bo.get("enemies") == 1 and len(fo.get("dgks") or []) == 1,
               "live.item3.lone_spotted_guard_fights_alone", f"pre={pre_l} enemies={bo.get('enemies')} fight={fo}")
            await leave_battle(pg)

            # PR #51 review blocker 2: spot-timer edge case. Guard A spots Ryo (HPC.spot arms the ~420 ms skGoT timer) while buddy B is
            # chase / alert but not skSpot; B relaxes back to hcp during the wait, then the real timer fires goFront. The battle must still spawn both.
            for rm, at, park, rx, relax in [("sento", [900, 1000], [600, 300], "^lm_sento_", "hcp"), ("game", [600, 500], [100, 525], "^lm_game_[2-5]", "scan")]:
                pre_t = await enter_clear(pg, rm, at, park)
                room = pre_t.get("room") if isinstance(pre_t, dict) else pre_t
                clean_t = isinstance(pre_t, dict) and not pre_t.get("started")
                await J(pg, HOOK)
                st_t = await J(pg, f"""(function(){{var fs=(W.dgF||[]).filter(function(f){{return f&&/{rx}/.test(f.key)&&f.hcPost}});if(fs.length<2)return {{ok:false,n:fs.length}};
                  fs.forEach(function(f){{f.st='hcp';f.skSpot=0;f.skGoT=0;f.chaseT=0;f.noteT=0;f.skPack=null}});
                  var A=fs[0],B=fs[1];B.st='chase';B.chaseT=performance.now();
                  FFF_HPC.spot(A,'sight');var snap=(A.skPack||[]).map(function(o){{return o.key}});
                  B.st='{relax}';B.chaseT=0;B.noteT=0;B.skSpot=0;
                  return {{ok:true,A:A.key,B:B.key,snap:snap,goT:Math.round(A.skGoT-(typeof now==='function'?now():performance.now())),packNow:noticedPack(A,W.dgF).map(function(o){{return o.key}})}}}})()""")
                bt = await battle_after(pg)
                ft = (bt.get("fights") or [{}])[0]
                ok(clean_t and isinstance(st_t, dict) and st_t.get("ok") and len(st_t.get("snap") or []) >= 2 and (bt.get("enemies") or 0) >= 2 and len(ft.get("dgks") or []) >= 2 and len(ft.get("grp") or []) >= 2,
                   f"live.item3.{rm}_spot_timer_keeps_linked_buddy", f"room={room} setup={st_t} enemies={bt.get('enemies')} fight={ft}")
                await leave_battle(pg)

            # ---------- LIVE 4: explicit 4-key pickup dialogue (clear one room at a time, read the dialogue before anything taps it) ----------
            keymap = [("dbay", "cold", "Cold Key"), ("dcold", "loft", "Loft Key"), ("dbike", "lift", "Lift Key"), ("dloft", "shut", "Shutter Override")]
            await J(pg, """(function(){var d=FFF_DEP356.ST();d.down=d.down||{};['cold','loft','lift','shut'].forEach(function(k){delete d['key_'+k]});
              try{var NS=root.FFF_NS;if(NS&&NS.CL){var c=NS.CL();['cold','loft','lift','shut'].forEach(function(k){delete c['key_'+k]})}}catch(e){}
              ['dbay','dcold','dbike','dloft'].forEach(function(k){for(var i=0;i<6;i++){delete d.down['dp356_'+k+'_'+i];delete c2S().f['dp356_'+k+'_'+i];delete c2S().f['dpw2_'+k+'_'+i]}});return 1})()""")
            for rm, kk, nm in keymap:
                await drain(pg, 6); await J(pg, HUSH)
                await J(pg, f"c2Go('{rm}', [600, 680])")
                await pg.wait_for_timeout(1200)
                await J(pg, f"""(function(){{var d=FFF_DEP356.ST();d.down=d.down||{{}};var S=c2S();for(var i=0;i<6;i++){{d.down['dp356_{rm}_'+i]=1;S.f['dpw2_{rm}_'+i]=1}}return 1}})()""")
                txt, aoi = "", ""
                for _ in range(25):
                    await pg.wait_for_timeout(300)
                    t = await J(pg, DLG)
                    if isinstance(t, str) and nm in t:
                        txt = t
                        break
                for _ in range(4):
                    c = await pg.evaluate(NEXT)
                    if c: await pg.touchscreen.tap(c[0], c[1])
                    await pg.wait_for_timeout(1800)
                    t = await J(pg, DLG)
                    if isinstance(t, str) and "Aoi" in t:
                        aoi = t; break
                got = await J(pg, f"!!FFF_DEP356.ST()['key_{kk}']")
                keys_now = await J(pg, "['cold','loft','lift','shut'].filter(function(k){return !!FFF_DEP356.ST()['key_'+k]})")
                await drain(pg, 8); await J(pg, HUSH)
                ok(bool(txt) and bool(aoi) and got, f"live.item4.key_dialogue_{kk}", f"{rm}: got={got} keys={keys_now} ryo={txt[:80]!r} aoi={aoi[:80]!r}")

            # ---------- LIVE 5: Ch2 boss-HQ object interaction sound ----------
            await J(pg, "(function(){root.__sfxN=0;var o=AUDIO.interactSfx;AUDIO.interactSfx=function(){root.__sfxN++;return o.apply(this,arguments)};return 1})()")
            sfx_res = {}
            for rm, at, objs, doors in [
                ("dant", [260, 420], ["md_i_dant_graycrate", "md_i_dant_hooks"], ["s2_d_shut", "exit"]),
                ("dclock", [560, 660], ["md_i_dclock_cooler", "md_i_dclock_kettle"], ["s2_d_cbay", "exit"]),
                ("arcade", [600, 640], ["ah_board"], ["exit"]),
                ("gc", [600, 640], ["j6_cab_shooter", "j6_gc_prize"], ["exit"]),
                ("sento", [600, 700], ["nq_lore_price", "nq_lore_photo"], ["exit", "nq_bandai"]),
                ("dyard", [672, 700], ["md_i_dyard_truck", "md_i_dyard_masadesk"], ["s2_d_clock", "exit"]),
            ]:
                await drain(pg, 6); await J(pg, HUSH)
                await go(pg, rm, at)
                res = {"obj": {}, "door": {}}
                for sid in objs:
                    await drain(pg, 4); await J(pg, HUSH); await pg.wait_for_timeout(200)
                    n0 = int(await J(pg, "root.__sfxN")); await J(pg, f"c2ActC(c2Room(), {json.dumps(sid)})"); await pg.wait_for_timeout(250)
                    res["obj"][sid] = int(await J(pg, "root.__sfxN")) - n0
                for sid in doors:
                    await drain(pg, 4); await J(pg, HUSH); await pg.wait_for_timeout(200)
                    n0 = int(await J(pg, "root.__sfxN")); await J(pg, f"c2ActC(c2Room(), {json.dumps(sid)})"); await pg.wait_for_timeout(250)
                    res["door"][sid] = int(await J(pg, "root.__sfxN")) - n0
                sfx_res[rm] = res
            await drain(pg, 6); await J(pg, HUSH)
            objs_ok = all(v >= 1 for r in sfx_res.values() for v in r["obj"].values())
            doors_ok = all(v == 0 for r in sfx_res.values() for v in r["door"].values())
            cue = int(await J(pg, "root.FFF_INTERACT_SFX"))
            ok(objs_ok and doors_ok and cue == 1, "live.item5.c2hq_interact_sfx", f"cue={cue} {json.dumps(sfx_res)}")

            # ---------- LIVE 7: dclock safe room ----------
            await close_overlays(pg)
            room = await go(pg, "dclock", [560, 660])
            await pg.wait_for_timeout(1500)
            r7 = await J(pg, """(function(){var wall=[].slice.call(document.querySelectorAll('.lplaq.dclockwall')).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(e).visibility!=='hidden'});
              var wb=wall[0]&&wall[0].getBoundingClientRect();
              var dup=[].slice.call(document.querySelectorAll('.wsafe.dpsafe b')).filter(function(b){return getComputedStyle(b).display!=='none'&&b.getBoundingClientRect().width>0});
              var all=[].slice.call(document.querySelectorAll('.lplaq')).filter(function(e){return /SAFE ROOM/.test(e.textContent)});
              var m=document.getElementById('wimap'), mr=m.getBoundingClientRect(), sc=mr.width/m.offsetWidth;
              var rb=wb&&[(wb.left-mr.left)/sc,(wb.top-mr.top)/sc,(wb.right-mr.left)/sc,(wb.bottom-mr.top)/sc].map(function(v){return Math.round(v*10)/10});
              var seam=230, sign=[420,140,540,174], clock=[526,46,594,114], lamp=[784,112,818,150];
              var hit=function(a,b){return a&&a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]};
              var overlap=[sign,clock,lamp].filter(function(b){return hit(rb,b)}).length;
              return {room:c2Room(),wall:wall.length,wallBox:wb&&[Math.round(wb.left),Math.round(wb.top),Math.round(wb.bottom)],roomBox:rb,seam:seam,onNorthWall:!!(rb&&rb[3]<seam&&rb[1]>0),overlap:overlap,dup:dup.length,plaques:all.length,
                desk:!okAt(480,440)&&!okAt(420,460)&&!okAt(540,460),front:okAt(480,520),sitr:!!SITR.c2_nq_dclock}})()""")
            await J(pg, HIDE_BANNER)
            shots["dclock"] = await pg.screenshot()
            ok(room == "dclock" and r7["wall"] == 1 and r7["dup"] == 0 and r7["plaques"] == 1 and r7["desk"] and r7["front"] and r7["sitr"]
               and r7["onNorthWall"] and r7["overlap"] == 0,
               "live.item7.dclock_safe_room", json.dumps(r7))
            await J(pg, "c2Act('dp_rest')")
            seated = None
            for _ in range(10):
                await pg.wait_for_timeout(500)
                seated = await J(pg, "[W.sit&&W.sit.phase, W.sit&&W.sit.room, Math.round(W.ryo.x), Math.round(W.ryo.y)]")
                if seated and seated[0] == "seated": break
            ok(seated and seated[0] == "seated" and seated[1] == "c2_nq_dclock", "live.item7.dclock_couch_sittable", f"{seated}")
            await drain(pg, 6); await J(pg, HUSH)

            # ---------- LIVE 6: dant shutter chain hotspot + sparkle ----------
            room = await go(pg, "dant", [260, 420])
            r6 = await J(pg, """(function(){var D=INT[C2R.dant];var hooks=(D.spots||[]).find(function(s){return s.id==='md_i_dant_hooks'});
              var inRect=!!(hooks&&hooks.r&&210>=hooks.r[0]&&210<=hooks.r[2]&&128>=hooks.r[1]&&128<=hooks.r[3]);
              if(typeof GL==='object')GL.force=3; if(typeof glintSync==='function')glintSync();
              var gl=[];if(typeof GL==='object'){for(var i=0;i<GL.n;i++)gl.push({key:GL.key[i],x:GL.x[i],y:GL.y[i],k:GL.k[i]})}
              var chain=gl.find(function(g){return g.key==='md:md_i_dant_hooks'});
              var mis=gl.filter(function(g){var sid=String(g.key||'').replace(/^(md:|dp:)/,'');var sp=(D.spots||[]).find(function(s){return s.id===sid});if(!sp||!sp.r)return false;
                return g.x<sp.r[0]-20||g.x>sp.r[2]+20||g.y<sp.r[1]-20||g.y>sp.r[3]+20});
              var lore=gl.filter(function(g){return g.key!=='md:md_i_dant_hooks'}).map(function(g){return [g.key,g.k]});
              return {hooksR:hooks&&hooks.r,inRect:inRect,chain:chain,mis:mis,lore:lore}})()""")
            await pg.wait_for_timeout(300)
            await J(pg, HIDE_BANNER)
            shots["dant"] = await pg.screenshot()
            ok(room == "dant" and r6["inRect"] and r6["chain"] and r6["chain"]["k"] == 4 and [r6["chain"]["x"], r6["chain"]["y"]] == [210, 128]
               and not r6["mis"] and all(k != 4 for _, k in r6["lore"]),
               "live.item6.dant_chain_and_sparkles", json.dumps(r6))

            # ---------- LIVE 8: title -> Continue -> save load, no ALARM CUT banner ----------
            await drain(pg, 6); await J(pg, HUSH)
            await go(pg, "town", [1100, 1200])
            saved = await J(pg, """(function(){var S=c2S();S.e.dp=S.e.dp||{};S.e.dp.brkCut=1;S.e.dp.mbCut=1;S.e.seal_depot=0;save();
              var w=JSON.parse(localStorage.getItem('fff_world')||'null');var d=w&&w.dg&&w.dg.c2&&w.dg.c2.e&&w.dg.c2.e.dp;return d?[d.brkCut,d.mbCut]:null})()""")
            port = srv.server_address[1]
            await pg.goto(f"http://127.0.0.1:{port}/index.html")
            await pg.wait_for_function("()=>!!(window.WORLD_API)", timeout=120000)
            await pg.wait_for_timeout(1500)
            title_on = await pg.evaluate("document.getElementById('title').classList.contains('on')")
            await pg.evaluate("document.getElementById('btnStory').click()")
            seen, trail = False, []
            for i in range(20):
                await pg.wait_for_timeout(500)
                b = await pg.evaluate("!!document.getElementById('mbCall')")
                if b: seen = True
            await drain(pg, 6)
            for i in range(6):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("!!document.getElementById('mbCall')"): seen = True
            loaded = await J(pg, "[chN(), c2Room(), c2S().e.dp.brkCut||0, c2S().e.dp.mbCut||0]")
            ok(saved == [1, 1] and title_on and loaded[0] == 2 and loaded[2] == 1 and loaded[3] == 1 and not seen,
               "live.item8.title_continue_load_no_alarm_banner", f"saved={saved} title={title_on} loaded={loaded} bannerSeen={seen}")

            # positive control: a fresh breaker cut inside Masa's Base still shows the banner (guard is not just dead code)
            await J(pg, HUSH)
            await go(pg, "dbike", [600, 640])
            await J(pg, "(function(){var S=c2S();S.e.dp.brkCut=0;S.e.dp.mbCut=0;save();return 1})()")
            await pg.wait_for_timeout(1500)
            await J(pg, "(function(){c2S().e.dp.brkCut=1;return 1})()")
            fresh = False
            for _ in range(8):
                await pg.wait_for_timeout(400)
                if await pg.evaluate("!!document.getElementById('mbCall')"): fresh = True; break
            ok(fresh, "live.item8.fresh_breaker_cut_still_announces", f"room={await J(pg, 'c2Room()')} banner={fresh}")

            if errs:
                fails.append(f"live.console_errors: {errs[:3]}")
            else:
                passes.append("live.zero_page_errors")
        finally:
            await br.close()
    try:
        srv.shutdown()
    except Exception:
        pass

    if capture_sheet and len(shots) == 3:
        from io import BytesIO
        from PIL import Image, ImageDraw, ImageFont
        os.makedirs(os.path.dirname(os.path.abspath(capture_sheet)), exist_ok=True)
        panels = [
            ("1. TD3: adult Dock Hand vs Ryo / Aoi", Image.open(BytesIO(shots["td3"])).convert("RGB")),
            ("2. Time Clock: wall plaque, couch, counter", Image.open(BytesIO(shots["dclock"])).convert("RGB")),
            ("3. Lift Anteroom: chain (210,128) + sparkle", Image.open(BytesIO(shots["dant"])).convert("RGB")),
        ]
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
        except Exception:
            font = ImageFont.load_default()
        pad, hdr = 16, 40
        pw0, ph0 = panels[0][1].size
        Wd = pad + len(panels) * (pw0 + pad)
        Ht = hdr + ph0 + pad * 2
        out = Image.new("RGB", (Wd, Ht), (22, 24, 30))
        dr = ImageDraw.Draw(out)
        for i, (title, im) in enumerate(panels):
            x0 = pad + i * (pw0 + pad)
            dr.rectangle([x0, pad, x0 + pw0, pad + hdr - 6], fill=(38, 42, 54))
            dr.text((x0 + 10, pad + 9), title, fill=(245, 240, 220), font=font)
            out.paste(im, (x0, pad + hdr))
        out.save(capture_sheet)
        print(f"SAVED review sheet -> {capture_sheet} ({Wd}x{Ht})")

    return passes, fails

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--capture-sheet", default=None)
    args = ap.parse_args()

    if args.self_test:
        sys.exit(self_test())

    src = open(os.path.join(args.site, "index.html"), encoding="utf-8").read()
    sf = check_static(src)
    n_js, js_bad = node_check(args.site)
    fails = list(sf) + [f"node --check: {x}" for x in js_bad]
    passes = [f"static.all_8_items ({0 if sf else 'OK'})", f"node_check ({n_js} inline scripts)"]

    if not args.static_only:
        lp, lf = asyncio.run(run_live(args.site, capture_sheet=args.capture_sheet))
        passes.extend(lp)
        fails.extend(lf)

    for p in passes:
        print(f"  PASS {p}")
    for x in fails:
        print(f"  FAIL {x}")
    print(f"SUMMARY: {len(passes)} PASS / {len(fails)} FAIL")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
