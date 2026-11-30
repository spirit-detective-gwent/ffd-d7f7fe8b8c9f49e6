"""sun1-faculty: old 6-room annex saves load into the 4-room build.
hall/lock -> ent, office/meet -> staff, vp -> prin, copy -> print: the restore point, visited rooms, cleared rooms, the kit, and the handheld.
Usage: test_sr_migrate.py [ROOT]   (playwright: /workspace/pwenv/bin/python3)"""
import asyncio, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fh import *
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
R = []
def ok(n, c, info=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('  ' + str(info)[:260] if info != '' else ''), flush=True)
OLDSET = """(function(id, hh, dg){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; SAVE.chapter=1; SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_lib=1; SAVE.hh=hh; SAVE.dg=SAVE.dg||{}; SAVE.dg.staff=dg;
  SAVE.dgRf=null; save(); sessionStorage.setItem('mig_int', JSON.stringify(id?{id:id,x:573,y:600,d:0}:null)); /* applied by INIT at the start of the next load: the game saves on its way out */ return 1; })(%s,%s,%s)"""
INIT = """(function(){try{var m=sessionStorage.getItem('mig_int');if(m==null)return;sessionStorage.removeItem('mig_int');var w=JSON.parse(localStorage.getItem('fff_world'));w.int=JSON.parse(m);localStorage.setItem('fff_world',JSON.stringify(w));}catch(e){}})()"""
async def reload(pg):
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH); await pg.wait_for_timeout(700)
ST = "JSON.stringify({in:W.inside&&W.inside.id, ok:okAt(W.ryo.x,W.ryo.y), foes:(W.dgF||[]).map(function(f){return f.key}), S:dgS('staff'), hhboy:!!document.querySelector('.hhboy'), tags:(W.tagL||[]).map(function(t){return t.key+'|'+t.lab})})"
HH_KEY = "{tip:1,key:1,ann:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
HH_OWN = "{tip:1,key:1,ann:1,own:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
async def main():
    port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.add_init_script(INIT)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        # 1. a save parked in each cut / renamed room resumes in the right new room, on the floor
        for old, new in (('office', 'staff'), ('hall', 'ent'), ('vp', 'prin'), ('copy', 'print'), ('meet', 'staff'), ('lock', 'ent')):
            await J(pg, OLDSET % (json.dumps('sr_' + old), HH_KEY, "{f:{},v:{},kit:{}}")); await reload(pg)
            st = await J(pg, ST)
            ok('save in old sr_%s resumes in sr_%s on a walkable spot' % (old, new), st['in'] == 'sr_' + new and st['ok'], st)
            si = await J(pg, "JSON.stringify(SAVE.int)")
            ok('  ...and the save now points at sr_%s' % new, isinstance(si, dict) and si.get('id') == 'sr_' + new, si)
            await J(pg, "intExit(true);1"); await pg.wait_for_timeout(400)
        # 2. cleared rooms / visits / kit carry over
        dg = "{f:{soffice0:1,soffice1:1,shall0:1,svp0:1},v:{office:1,hall:1,lock:1},kit:{sr_kitS:[]}}"
        await J(pg, OLDSET % ('null', HH_KEY, dg)); await reload(pg)
        await sr_room(pg, 'staff'); st = await J(pg, ST)
        ok('old faculty office cleared -> Staff Room patrols down', st['foes'] == [] and st['S']['f'].get('sstaff0') == 1 and st['S']['f'].get('sstaff1') == 1, st)
        ok('visited rooms remapped (office -> staff, hall/lock -> ent)', st['S']['v'].get('staff') and st['S']['v'].get('ent'), st['S']['v'])
        await sr_room(pg, 'prin'); st = await J(pg, ST)
        ok('old VP office cleared -> no chair kid', st['foes'] == [], st)
        await sr_room(pg, 'ent'); st = await J(pg, ST)
        ok('old entry hall half-cleared -> the rummager is still there', st['foes'] == ['sent0'], st)
        ok('old kit taken -> no kit tag in the Staff Entrance', not any('kitS' in t for t in st['tags']), st['tags'])
        await sr_room(pg, 'print'); st = await J(pg, ST)
        ok('old copy room never cleared -> copier guy there', st['foes'] == ['sprint0'], st)
        mig = await J(pg, "dgS('staff').m4")
        await J(pg, "dgS('staff').f.sstaff0=0;save();1"); await reload(pg); await sr_room(pg, 'staff'); st = await J(pg, ST)
        ok('migration runs once (m4 flag), later state is not overwritten', mig == 1 and 'sstaff0' in st['foes'], st)
        # 3. players who already have the handheld
        await J(pg, "intExit(true);1"); await J(pg, OLDSET % (json.dumps('sr_office'), HH_OWN, "{f:{},v:{office:1},kit:{}}")); await reload(pg)
        st = await J(pg, ST)
        ok('own=1 save in old office -> Staff Room, box is a Look (no note needed)', st['in'] == 'sr_staff' and 'sr_staff:sr_cbox|Look' in st['tags'], st['tags'])
        await sr_room(pg, 'print'); st = await J(pg, ST)
        ok('own=1: Print Room cabinet is a Look and no handheld prop', 'sr_print:sr_pcab|Look' in st['tags'] and not st['hhboy'], st)
        det = await J(pg, "JSON.stringify(questDetail('hh_q'))")
        ok('own=1: Journal has steps 1-4 done, at "Bring the handheld back"', [x[1] for x in det['steps']] == [True, True, True, True, False], det.get('steps'))
        # 4. old room ids still work as aliases (perf / tools)
        g = await J(pg, "intExit(true);FFF_SR.go('office');W.inside&&W.inside.id")
        ok("FFF_SR.go('office') alias -> sr_staff", g == 'sr_staff', g)
        ok('no page errors', not errs, errs[:3])
        await b.close()
    c = sum(1 for _, x in R if x); print('\n%d/%d passed' % (c, len(R))); sys.exit(0 if c == len(R) else 1)
if __name__ == "__main__": asyncio.run(main())
