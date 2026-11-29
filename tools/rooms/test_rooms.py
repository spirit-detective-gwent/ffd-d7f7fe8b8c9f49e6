#!/workspace/pwenv/bin/python3
"""v6568-rooms (Erik t728u/t731u): Ch1 cafeteria + storehouse side-quest last box.

The last kill-box (SQDEF.need, n9Slam N/need) cannot be filled from the original
3 rooms alone (cafe: line+kitchen+dining; field: bay+lockers+track), but can be
by clearing the full post-refill set. Per-room spawn counts match the design.
Crate rooms and the bay arrival stay unchanged during the main quest.
usage: test_rooms.py <worktree> [port]
"""
import asyncio, sys, os, json
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Close|OK|Got it)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1}"""
STUB = "(function(){ if(!W.__fo){ W.__fo=fight; } W.__fights=[]; fight=function(g,b,c){ W.__fights.push({g:g.slice(),c:c}); ev('test:fight'); }; return 1; })()"
FOES = "(W.dgF||[]).map(f=>({k:f.key,id:f.id,g:!!f.grd,x:Math.round((f.s&&f.s.x)||0),y:Math.round((f.s&&f.s.y)||0)}))"

# Designed post-refill roamers (no guards). Safe rooms stay empty.
CAF_RF = {'line': 3, 'kitchen': 3, 'staff': 0, 'dining': 2, 'cooler': 2, 'dock': 2, 'dish': 2, 'bakery': 2}
FLD_RF = {'bay': 3, 'lockers': 3, 'coach': 0, 'track': 2, 'cage': 3, 'showers': 3, 'trainer': 3, 'booth': 2}
CAF_OLD = ['line', 'kitchen', 'dining']
FLD_OLD = ['bay', 'lockers', 'track']
NEED = 10

async def pump(pg, ms):
    t = 0
    while t < ms:
        await pg.evaluate(NEXT); await pg.wait_for_timeout(80); t += 80

async def free(pg):
    await ev(pg, CLR); await ev(pg, "W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; 1")

async def go(pg, base, k):
    fn = 'cafGo' if base == 'caf' else 'fldGo'
    await ev(pg, "W.fading=false; %s('%s'); 1" % (fn, k))
    await pg.wait_for_timeout(600); await skipall(pg, 4); await free(pg)

async def enter(pg, base):
    await ev(pg, ("cafEnter(); 1" if base == 'caf' else "fldEnter(); 1"))
    await pg.wait_for_timeout(1400); await skipall(pg, 8); await free(pg)

async def refill(pg, dg, mb):
    await ev(pg, "(function(){ SAVE.mb=SAVE.mb||{}; SAVE.mb.%s=1; save(); dgMarkRefill('%s'); return [beaten('%s'), dgRefilled('%s')]; })()" % (mb, dg, mb, dg))

async def counts(pg, base, rooms):
    out = {}
    for k in rooms:
        await go(pg, base, k)
        out[k] = await ev(pg, FOES)
    return out

def roam_n(rows):
    return len([f for f in rows if not f.get('g')])

async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ----- A: table + need + offer text -----
        b, ctx, pg, errs = await boot(p)
        meta = await ev(pg, """(function(){
          function row(G,k){ var R=G[k]; return {foes:(R.foes||[]).length, rf:(R.foesRf||[]).length, safe:!!R.safe}; }
          return {
            rikuNeed: SQDEF.sq_riku.need, yutoNeed: SQDEF.sq_yuto.need,
            rikuOffer: SQDEF.sq_riku.offer.map(function(q){return q[1];}).join('|'),
            yutoOffer: SQDEF.sq_yuto.offer.map(function(q){return q[1];}).join('|'),
            ayaNeed: SQDEF.sq_aya.need, kentaNeed: SQDEF.sq_kenta.need,
            caf: Object.keys(CAFG).reduce(function(o,k){o[k]=row(CAFG,k);return o;},{}),
            fld: Object.keys(FLDG).reduce(function(o,k){o[k]=row(FLDG,k);return o;},{}),
            hasHelper: typeof dgFoeSpots === 'function'
          };
        })()""")
        ok('A1 helper dgFoeSpots exists; riku/yuto need 10; aya 3 and kenta 4 unchanged',
           meta['hasHelper'] and meta['rikuNeed'] == NEED and meta['yutoNeed'] == NEED
           and meta['ayaNeed'] == 3 and meta['kentaNeed'] == 4, meta)
        ok('A2 offer lines say Clear ten',
           'Clear ten.' in meta['rikuOffer'] and 'Clear ten.' in meta['yutoOffer']
           and 'Clear three.' not in meta['rikuOffer'] and 'Clear four.' not in meta['yutoOffer'],
           (meta['rikuOffer'], meta['yutoOffer']))
        ok('A3 crate rooms and Dish / Dining / Booth / Track keep foes:[] (refill-only list)',
           all(meta['caf'][k]['foes'] == 0 for k in ['cooler', 'dock', 'bakery', 'dish', 'dining', 'staff'])
           and all(meta['fld'][k]['foes'] == 0 for k in ['track', 'booth', 'coach'])
           and meta['caf']['line']['foes'] == 3 and meta['caf']['kitchen']['foes'] == 3
           and meta['fld']['bay']['foes'] == 2 and meta['fld']['lockers']['foes'] == 3
           and meta['fld']['trainer']['foes'] == 3 and meta['fld']['cage']['foes'] == 3
           and meta['fld']['showers']['foes'] == 3, meta['caf'] | {'--': meta['fld']})
        ok('A4 no page errors', not errs, errs)

        # ----- B: before the clear, crate rooms are still guard-only; dish/dining/booth/track empty -----
        await ev(pg, STUB)
        await enter(pg, 'caf')
        pre = await counts(pg, 'caf', ['cooler', 'dock', 'bakery', 'dish', 'dining', 'line', 'kitchen', 'staff'])
        ok('B1 before the clear: Cooler/Dock/Bakery = one guard, no roamers; Dish/Dining/Staff empty',
           all(len(pre[k]) == 1 and pre[k][0]['g'] for k in ['cooler', 'dock', 'bakery'])
           and pre['dish'] == [] and pre['dining'] == [] and pre['staff'] == [], pre)
        ok('B2 before the clear: Lunch Line 3 and Kitchen 3 roamers, none are guards',
           roam_n(pre['line']) == 3 and roam_n(pre['kitchen']) == 3
           and all(not f['g'] for f in pre['line'] + pre['kitchen']), pre)
        walk = await ev(pg, """(function(){
          var bad=[];
          function chk(dg, G){
            Object.keys(G).forEach(function(k){
              var R=G[k], spots=dgFoeSpots(dg, {foes:R.foes, foesRf:R.foesRf}); // don't require refill for geometry
              (R.foes||[]).concat(R.foesRf||[]).forEach(function(p,i){
                var a=lw(R,p);
                if(!okAt(a[0],a[1])) bad.push([dg,k,i,p,'not okAt',a]);
              });
            });
          }
          /* okAt is room-local: must be inside the room. Check per go() below. */
          return 'defer';
        })()""")
        # per-room okAt for every designed spot (foes + foesRf picture px via lw)
        placed = await ev(pg, """(function(){
          var bad=[], details={};
          function one(name, G, k, key){
            var R=G[k], spots=(R.foes||[]).concat(R.foesRf||[]);
            details[name]=spots.map(function(p){ var a=lw(R,p); return {p:p,a:a,ok:okAt(a[0],a[1])}; });
            spots.forEach(function(p,i){ var a=lw(R,p); if(!okAt(a[0],a[1])) bad.push([name,i,p,a]); });
          }
          return {bad:bad, details:null, room: (INT[W.inside.id]||{}).cafe};
        })()""")
        # Walk each room and check okAt of its own spots
        geo = {}
        for k in ['line', 'kitchen', 'dining', 'cooler', 'dock', 'dish', 'bakery']:
            await go(pg, 'caf', k)
            geo[k] = await ev(pg, """(function(){
              var R=CAFG[cafRoom()], spots=(R.foes||[]).concat(R.foesRf||[]), out=[];
              spots.forEach(function(p,i){ var a=lw(R,p); out.push({p:p,a:[Math.round(a[0]),Math.round(a[1])],ok:!!okAt(a[0],a[1])}); });
              return out;
            })()""")
        await enter(pg, 'fld')
        await ev(pg, "var S=fldS(); S.e.entry=1; S.e.surprise=1; save(); 1")
        for k in ['bay', 'lockers', 'track', 'cage', 'showers', 'trainer', 'booth']:
            await go(pg, 'fld', k)
            geo[k] = await ev(pg, """(function(){
              var R=FLDG[fldRoom()], spots=(R.foes||[]).concat(R.foesRf||[]), out=[];
              spots.forEach(function(p,i){ var a=lw(R,p); out.push({p:p,a:[Math.round(a[0]),Math.round(a[1])],ok:!!okAt(a[0],a[1])}); });
              return out;
            })()""")
        badg = {k: [q for q in v if not q['ok']] for k, v in geo.items()}
        ok('B3 every designed spawn (foes + foesRf) is okAt / grounded in its room',
           all(not badg[k] for k in badg) and len(geo) == 14, badg)

        # bay arrival still a pair (pending, not refilled)
        await ev(pg, "var S=fldS(); S.e.entry=0; S.e.entryTry=0; S.f={}; save(); 1")
        await go(pg, 'fld', 'bay')
        bayp = await ev(pg, FOES)
        ok('B4 bay arrival still stages exactly 2 foes (the 3rd is refill-only)',
           len(bayp) == 2 and all(f.get('g') is False or not f['g'] for f in bayp), bayp)
        ok('B5 no page errors', not errs, errs)
        await b.close()

        # ----- C: after refill, spawn counts; last box needs more than the old 3 rooms -----
        b, ctx, pg, errs = await boot(p); await ev(pg, STUB)
        await ev(pg, "SAVE.sc=SAVE.sc||{}; SAVE.sc.intro=1; SAVE.sc.nurse=1; SAVE.sc.after=1; save(); 1")
        await refill(pg, 'cafe', 'mb_cafe')
        await refill(pg, 'field', 'mb_field')
        await ev(pg, """(function(){
          ['sq_riku','sq_yuto'].forEach(function(id){ var s=sqState(id); s.st=2; s.kills=0; s.item=0; s.pop=0; });
          save(); return [sqState('sq_riku'), sqState('sq_yuto'), SQDEF.sq_riku.need, SQDEF.sq_yuto.need];
        })()""")
        await enter(pg, 'caf')
        caf = await counts(pg, 'caf', list(CAF_RF))
        cn = {k: roam_n(caf[k]) for k in CAF_RF}
        ok('C1 cafeteria post-refill spawn counts', cn == CAF_RF, cn)
        ids = await ev(pg, """(function(){
          var ids=['bully3','bully4'];
          return (W.dgF||[]).every(function(f){ return !f.grd && ids.indexOf(f.id)>=0; });
        })()""")  # last room was bakery; check type set globally next
        typ = {}
        for k in CAF_RF:
            typ[k] = sorted(set(f['id'] for f in caf[k]))
        ok('C2 cafeteria roamers are Ch1 cafe types (bully3/bully4), never a placeholder',
           all(set(typ[k]) <= {'bully3', 'bully4'} for k in typ if CAF_RF[k]), typ)

        old = sum(cn[k] for k in CAF_OLD)
        full = sum(cn.values())
        await ev(pg, "sqOnKill('cafe', %d); 1" % old)
        st = await ev(pg, "({kills:sqState('sq_riku').kills, st:sqState('sq_riku').st, need:SQDEF.sq_riku.need})")
        ok('C3 cafe last box: old 3 rooms (%d) do not fill need %d; quest stays in progress' % (old, NEED),
           old < NEED and st['kills'] == old and st['st'] == 2 and st['need'] == NEED, (old, full, st))
        rest = full - old
        await ev(pg, "sqOnKill('cafe', %d); 1" % rest)
        st2 = await ev(pg, "({kills:sqState('sq_riku').kills, st:sqState('sq_riku').st, item:sqState('sq_riku').item})")
        ok('C4 cafe last box: clearing the full set reaches need (kills cap at 10)',
           st2['kills'] == NEED and rest > 0 and full >= NEED, (full, rest, st2))

        await enter(pg, 'fld')
        fld = await counts(pg, 'fld', list(FLD_RF))
        fn = {k: roam_n(fld[k]) for k in FLD_RF}
        ok('C5 storehouse post-refill spawn counts', fn == FLD_RF, fn)
        typf = {k: sorted(set(f['id'] for f in fld[k])) for k in FLD_RF}
        ok('C6 storehouse roamers are Ch1 field types (bully1/bully2)',
           all(set(typf[k]) <= {'bully1', 'bully2'} for k in typf if FLD_RF[k]), typf)
        oldf = sum(fn[k] for k in FLD_OLD)
        fullf = sum(fn.values())
        await ev(pg, "sqOnKill('field', %d); 1" % oldf)
        stf = await ev(pg, "({kills:sqState('sq_yuto').kills, st:sqState('sq_yuto').st, need:SQDEF.sq_yuto.need})")
        ok('C7 field last box: old 3 rooms (%d) do not fill need %d; quest stays in progress' % (oldf, NEED),
           oldf < NEED and stf['kills'] == oldf and stf['st'] == 2 and stf['need'] == NEED, (oldf, fullf, stf))
        restf = fullf - oldf
        await ev(pg, "sqOnKill('field', %d); 1" % restf)
        stf2 = await ev(pg, "({kills:sqState('sq_yuto').kills, st:sqState('sq_yuto').st})")
        ok('C8 field last box: clearing the full set reaches need',
           stf2['kills'] == NEED and restf > 0 and fullf >= NEED, (fullf, restf, stf2))
        ok('C9 no page errors', not errs, errs)
        await b.close()

        # ----- D: NG+ — same counts and the same last-box rule after a fresh refill -----
        b, ctx, pg, errs = await boot(p); await ev(pg, STUB)
        await ev(pg, """(function(){
          SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_cafe=1; SAVE.mb.mb_field=1; SAVE.gouki=1;
          SAVE.sc=SAVE.sc||{}; SAVE.sc.intro=1; SAVE.sc.nurse=1; SAVE.sc.after=1; save();
          try{ v640NgStart(); }catch(e){ return 'err '+e.message; }
          return [SAVE.ngp, !!(SAVE.mb&&SAVE.mb.mb_cafe), !!(SAVE.dgRf&&SAVE.dgRf.cafe), JSON.stringify(SAVE.dg||{})];
        })()""")
        await pg.wait_for_timeout(1500); await skipall(pg, 10); await ev(pg, CLR); await ev(pg, STUB)
        ngp = await ev(pg, "[SAVE.ngp, !!(SAVE.mb&&SAVE.mb.mb_cafe), !!(SAVE.mb&&SAVE.mb.mb_field), dgRefilled('cafe'), dgRefilled('field')]")
        ok('D1 NG+ starts: ngp bumped, cafe/field flags and refill cleared',
           isinstance(ngp, list) and (ngp[0] or 0) >= 1 and not ngp[1] and not ngp[2] and not ngp[3] and not ngp[4], ngp)
        await refill(pg, 'cafe', 'mb_cafe')
        await refill(pg, 'field', 'mb_field')
        await ev(pg, """(function(){
          ['sq_riku','sq_yuto'].forEach(function(id){ var s=sqState(id); s.st=2; s.kills=0; s.item=0; s.pop=0; });
          save(); return 1;
        })()""")
        await enter(pg, 'caf')
        caf2 = {k: roam_n(v) for k, v in (await counts(pg, 'caf', list(CAF_RF))).items()}
        await enter(pg, 'fld')
        fld2 = {k: roam_n(v) for k, v in (await counts(pg, 'fld', list(FLD_RF))).items()}
        ok('D2 NG+ post-refill spawn counts match the first-run design',
           caf2 == CAF_RF and fld2 == FLD_RF, {'caf': caf2, 'fld': fld2})
        oldn = sum(caf2[k] for k in CAF_OLD)
        await ev(pg, "sqOnKill('cafe', %d); var a=sqState('sq_riku').kills; sqOnKill('cafe', %d); return [a, sqState('sq_riku').kills];" % (oldn, sum(caf2.values()) - oldn))
        # ev() already returned from the last counts; do kills in a fresh call
        kcafe = await ev(pg, "(function(){ var s=sqState('sq_riku'); s.kills=0; save(); sqOnKill('cafe', %d); var mid=s.kills, st=s.st; sqOnKill('cafe', %d); return [mid, s.kills, s.st, SQDEF.sq_riku.need]; })()" % (oldn, sum(caf2.values()) - oldn))
        kfld = await ev(pg, "(function(){ var s=sqState('sq_yuto'); s.kills=0; save(); var old=%d, full=%d; sqOnKill('field', old); var mid=s.kills, st=s.st; sqOnKill('field', full-old); return [mid, s.kills, s.st, old, full]; })()" % (sum(fld2[k] for k in FLD_OLD), sum(fld2.values())))
        ok('D3 NG+ last box: old 3 rooms are not enough; the full set fills need 10 (cafe and field)',
           kcafe[0] < NEED and kcafe[1] == NEED and kfld[0] < NEED and kfld[1] == NEED, {'cafe': kcafe, 'field': kfld})
        ok('D4 no page errors', not errs, errs)
        await b.close()

    h.shutdown()
    bad = [n for c, n in RES if not c]
    print('%d/%d PASS' % (len(RES) - len(bad), len(RES)))
    sys.exit(1 if bad else 0)

asyncio.run(main())
