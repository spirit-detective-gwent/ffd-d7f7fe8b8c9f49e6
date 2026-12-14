"""v6568-hhplace: every Ch1 handheld challenger sits in their intended room
in a fresh Chapter One, after the Library, and in NG+. Also: no leftover
Talk tag after you leave, names/portraits/markers, and a cut-on-entry still spawns.

Usage: test_hhplace.py [ROOT] [SHOTS]
"""
import asyncio, json, sys
from pathlib import Path
_HHT = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'testenv') + '/hhtools'  # tools/testenv/hhtools (was /workspace/fff-testenv/ext/handheld/hhtools)
sys.path.insert(0, _HHT)
from h import *
from srv import serve
from adv import adv
from playwright.async_api import async_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_hhplace')
SHOTS.mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open(_HHT + '/save_c1.json'))

# intended rooms (id, go_fn, go_arg)
# v6568-staffroom (GGD-107, Erik t914u): Sota in the On-Call Room, the others each in a side room off the Nurse's Hallway
HOME = {
    'sota':   ('hstaff',    'intGo', 'hstaff'),
    'rin':    ('c1a',       'intGo', 'c1a'),
    'kaito':  ('cmus',      'intGo', 'cmus'),
    'haru':   ('c1b',       'intGo', 'c1b'),
    'yuto':   ('train',     'intGo', 'train'),
    'glitch': ('sf_showers','fldGo', 'showers'),
}
ORDER = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']
ROOMS = [
    ('libGo', 'ante'), ('libGo', 'foyer'),
    ('artGo', 'print'), ('artGo', 'hall'),
    ('cafGo', 'staff'),
    ('fldGo', 'coach'), ('fldGo', 'showers'), ('fldGo', 'trainer'),
    ('fldGo', 'lockers'), ('fldGo', 'bay'),
    ('intGo', 'hall'), ('intGo', 'hstaff'),
    ('intGo', 'c1a'), ('intGo', 'c1b'), ('intGo', 'cmus'), ('intGo', 'train'),
]
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:280] if info != '' else ''), flush=True)

async def J(pg, c):
    r = await ev(pg, c)
    try:
        return json.loads(r) if isinstance(r, str) and (r[:1] in '[{') else r
    except Exception:
        return r

SNAP = r"""JSON.stringify((function(){
  var I=W.inside;
  return {
    inside:I&&I.id, loc:W.loc, cut:!!W.cut, intBul:!!W.intBul,
    hhS:(W.hhS||[]).map(function(q){return {id:q.id,x:q.s&&q.s.x,y:q.s&&q.s.y,parent:!!(q.s&&q.s.el&&q.s.el.parentNode),hh:q.s&&q.s.el&&q.s.el.dataset.hh,cls:q.s&&q.s.el&&q.s.el.className};}),
    tags:(W.tagL||[]).filter(function(t){return /:hh:/.test(t.key);}).map(function(t){return {key:t.key,cls:t.cls||'',hhIcon:!!t.hhIcon};}),
    leftover:[].map.call((layer||document).querySelectorAll? (layer||document.getElementById('wisp')||document).querySelectorAll('.hhstu'):[], function(e){return e.dataset.hh;})
  };
})())"""

async def setup(pg):
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();W.spawnT=1e12;1"); await pg.wait_for_timeout(400); await ev(pg, HUSH)

async def go(pg, fn, arg):
    if fn == 'intGo':
        cmd = "if(W.inside)intExit(true);intGo('%s');1" % arg
    else:
        cmd = "%s('%s');1" % (fn, arg)
    await ev(pg, cmd)
    await pg.wait_for_timeout(1400)
    await ev(pg, HUSH)
    await ev(pg, "(function(){ try{ if(window.FFF_HH&&typeof FFF_HH.rebuild==='function') FFF_HH.rebuild(); else W.tagSig='force'; }catch(e){} return 1; })()")
    await pg.wait_for_timeout(200)
    return await J(pg, SNAP)

async def apply(pg, body):
    return await J(pg, "(function(){ %s; if(typeof save==='function')save(); return 1; })()" % body)

async def set_state(pg, kind):
    # kind: fresh | after_lib | after_lib_own | all_own | all_five | ngp_own
    mb = {
        'fresh': [],
        'after_lib': ['mb_lib'],
        'after_lib_own': ['mb_lib'],
        'all_own': ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field'],
        'all_five': ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field'],
        'ngp_own': ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field'],
    }[kind]
    own = kind not in ('fresh', 'after_lib')
    five = kind == 'all_five'
    ngp = 1 if kind == 'ngp_own' else 0
    beat = "{sota:1,rin:1,kaito:1,haru:1,yuto:1}" if five else "{}"
    hint = "'yuto'" if five else "''"
    hh = "null" if kind in ('fresh', 'after_lib') else (
        "{own:%s,tip:1,unl:{ryo:1},qs:{},beat:%s,bn:[],cheats:{},bp:{},named:{},gl:{},hint:%s}" % (1 if own else 0, beat, hint)
    )
    rf = "null" if kind == 'fresh' else "{lib:1" + (",art:1,cafe:1,field:1" if 'mb_field' in mb else "") + "}"
    js = """
      SAVE.mb = SAVE.mb || {};
      ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){ delete SAVE.mb[k]; });
      (%s).forEach(function(k){ SAVE.mb[k]=1; });
      SAVE.hh = %s;
      SAVE.dgRf = %s;
      SAVE.ngp = %d;
    """ % (json.dumps(mb), hh, rf, ngp)
    await apply(pg, js)

def expected(kind):
    """id -> list of rooms they should appear in (usually one)."""
    if kind == 'fresh':
        return {k: [] for k in ORDER}
    if kind in ('after_lib', 'after_lib_own'):
        return {k: ([HOME[k][0]] if k in ('sota', 'rin', 'haru') else []) for k in ORDER}
    # all_own / all_five / ngp_own
    return {k: [HOME[k][0]] for k in ORDER}

async def check_state(pg, kind, shots=False):
    await set_state(pg, kind)
    found = {k: [] for k in ORDER}
    tags_by_room = {}
    for fn, arg in ROOMS:
        snap = await go(pg, fn, arg)
        room = snap.get('inside')
        tags_by_room[room] = snap.get('tags') or []
        ids = [q['id'] for q in (snap.get('hhS') or []) if q.get('parent')]
        for i in ids:
            found[i].append(room)
        # leftover tags from another room
        leaks = [t['key'] for t in (snap.get('tags') or []) if t['key'] and not t['key'].startswith((room or '') + ':')]
        ok('%s %s: no leftover hh tag from another room' % (kind, snap.get('go') if False else room),
           not leaks, leaks)
        if shots and room in ('hstaff', 'c1a', 'c1b', 'cmus', 'train', 'sf_showers'):
            # frame the first challenger in this room if any
            if ids:
                await ev(pg, """(function(){ var q=(W.hhS||[]).filter(function(r){return r.s&&r.s.el;})[0];
                  if(!q)return 1; W.ryo.x=q.talk[0]; W.ryo.y=q.talk[1]; place(W.ryo,0); camera(true); W.tagSig='force'; return 1; })()""")
                await pg.wait_for_timeout(400)
            await ev(pg, HUSH)
            await pg.screenshot(path=str(SHOTS / ('place_%s_%s.png' % (kind, room))))
    exp = expected(kind)
    for k in ORDER:
        ok('%s: %s is in %s' % (kind, k, exp[k] or 'nowhere'),
           found[k] == exp[k], {'found': found[k], 'want': exp[k]})
    return found

async def check_identity(pg):
    """names, portraits, gold markers, bets in the all_five state (everyone marked)."""
    await set_state(pg, 'all_five')
    info = await J(pg, """JSON.stringify((function(){
      var o={CH:FFF_HH.CH, ORDER:FFF_HH.ORDER, purse:{}, cap:{}, pt:{}};
      FFF_HH.ORDER.forEach(function(id){
        var C=FFF_HH.CH[id];
        o.purse[id]=FFF_HH.purse.max(id);
        o.cap[id]=FFF_HH.purse.CAP[id];
        o.pt[id]=(typeof dlgPtUrl==='function')?dlgPtUrl(C.npc,'neutral'):'';
      });
      return o;
    })())""")
    names = {k: info['CH'][k]['n'] for k in ORDER}
    ok('names: Arai Sota, Ueda Rin, Fujii Kaito, Taniguchi Haru, Sakai Yuto, Glitch Kōno',
       names['sota']=='Arai Sota' and names['rin']=='Ueda Rin' and names['kaito']=='Fujii Kaito'
       and names['haru']=='Taniguchi Haru' and names['yuto']=='Sakai Yuto' and 'Glitch' in names['glitch'],
       names)
    want_pt = {
        'sota': 'sota_neutral', 'rin': 'rin_neutral', 'kaito': 'kaito_neutral',
        'haru': 'cafestu_neutral', # cafe_stu still paints the cafe-student bust unless later remapped
        'yuto': 'yuto_neutral', 'glitch': 'glitch_neutral'
    }
    for k, frag in want_pt.items():
        u = info['pt'].get(k) or ''
        # Haru has his own files; accept haru_neutral if wired, else the current cafe-student bust
        if k == 'haru':
            ok('Haru has a talk portrait', ('haru_neutral' in u) or ('taniguchi' in u) or ('cafestu' in u) or ('cafe' in u), u)
        else:
            ok('%s portrait is their own (%s)' % (k, frag), frag in u, u)
    ok('purses: Sota 12, Rin 18, Kaito 20, Haru 22, Yuto 22, Glitch 30',
       [info['purse'][k] for k in ORDER] == [12, 18, 20, 22, 22, 30], info['purse'])
    ok('caps: 3, 3, 3, 3, 3, 5',
       [info['cap'][k] for k in ORDER] == [3, 3, 3, 3, 3, 5], info['cap'])

    # gold markers in home rooms
    for k in ORDER:
        room, fn, arg = HOME[k]
        snap = await go(pg, fn, arg)
        tags = [t for t in (snap.get('tags') or []) if t['key'].endswith(':hh:' + k)]
        ok('%s gold marker (vs + icon) in %s' % (k, room),
           tags and tags[0].get('hhIcon') and 'vs' in (tags[0].get('cls') or ''), tags)

async def check_cut_retry(pg):
    """intGo during a cut must still spawn Sota once the cut ends and tags rebuild."""
    await set_state(pg, 'after_lib')
    await ev(pg, "W.cut=true; if(W.inside)intExit(true); intGo('hstaff');1")  # v6568-staffroom: Sota's room is the On-Call Room
    await pg.wait_for_timeout(1200)
    mid = await J(pg, SNAP)
    # during cut, spawn may be skipped
    await ev(pg, "W.cut=false; W.dlg=false; W.busy=false; W.tagSig='force';1")
    await pg.wait_for_timeout(800)
    after = await J(pg, SNAP)
    ids = [q['id'] for q in (after.get('hhS') or []) if q.get('parent')]
    ok('cut-on-entry: Sota still appears in the On-Call Room after the cut ends',
       after.get('inside')=='hstaff' and 'sota' in ids,
       {'mid': mid.get('hhS'), 'after': after.get('hhS'), 'inside': after.get('inside')})


async def check_haru_library(pg, kind):
    """Erik t742u: not the cafeteria Staff / break room. v6568-staffroom (t914u): Haru's room is Class 1-B off the Nurse's Hallway."""
    await set_state(pg, kind)
    staff = await go(pg, 'cafGo', 'staff')
    ids = [q['id'] for q in (staff.get('hhS') or [])]
    ok('%s: Haru is not in the cafeteria Staff / break room' % kind, 'haru' not in ids, {'cf_staff': ids, 'room': staff.get('inside')})
    ante = await go(pg, 'intGo', 'c1b')
    ids = [q['id'] for q in (ante.get('hhS') or []) if q.get('parent')]
    if kind == 'fresh':
        ok('fresh: Haru has not spawned in Class 1-B yet', 'haru' not in ids and ante.get('inside') == 'c1b', ids)
        return
    ok('%s: Haru is in Class 1-B' % kind,
       'haru' in ids and ante.get('inside') == 'c1b', {'ids': ids, 'room': ante.get('inside')})
    w = await J(pg, "JSON.stringify((function(){var q=(W.hhS||[]).filter(function(r){return r.id==='haru'})[0]; if(!q)return null; return {w:walkableAt(q.talk[0],q.talk[1]),ws:walkableAt(q.s.x,q.s.y),x:q.s.x,y:q.s.y};})())")
    ok('%s: Haru\'s talk spot in Class 1-B is walkable' % kind, isinstance(w, dict) and w.get('w'), w)
    await ev(pg, "var q=(W.hhS||[]).filter(function(r){return r.id==='haru'})[0]; if(q){W.ryo.x=q.talk[0];W.ryo.y=q.talk[1];place(W.ryo,0);camera(true);} W.tagSig='force';1")
    await pg.wait_for_timeout(400)
    await ev(pg, HUSH)
    await pg.screenshot(path=str(SHOTS / ('place_haru_%s.png' % kind)))

async def check_hint_whoever(pg):
    """Erik t743u: the 5th of the five you beat, whoever it is, names Glitch in the Showers."""
    five = ['sota', 'rin', 'kaito', 'haru', 'yuto']
    for fifth in ('haru', 'sota'):
        beaten = [k for k in five if k != fifth]
        await set_state(pg, 'all_own')
        n = await J(pg, "(function(){ var h=FFF_HH.S(); h.beat={}; %s.forEach(function(k){h.beat[k]=1}); h.hint=''; save(); return FFF_HH.five(); })()" % json.dumps(beaten))
        ok('before 5th win (%s): four beaten, no hint yet' % fifth, n == 4 and not (await J(pg, "SAVE.hh.hint")), n)
        # game order: beat flag is set, then after-lines run with hhFive() === 5
        await ev(pg, "(function(){ FFF_HH.S().beat['%s']=1; save(); FFF_HH.afterWin('%s', true, true); return 1; })()" % (fifth, fifth))
        await pg.wait_for_timeout(400)
        hint = await J(pg, "SAVE.hh.hint")
        ok('5th win by %s sets hint to that student' % fifth, hint == fifth, hint)
        txt = ''
        WJ = '\u2060\u200b\u200c\u200d\ufeff'
        def clean(t):
            return ''.join(ch for ch in (t or '') if ch not in WJ)
        for _ in range(16):
            txt = clean(await J(pg, "(document.querySelector('#wdlg')||{}).textContent||''"))
            if 'Kōno' in txt and 'Showers' in txt:
                break
            await ev(pg, "(function(){ var d=document.getElementById('wdlg'); var b=d&&([...d.querySelectorAll('button')].find(function(e){return /Next/i.test(e.textContent);})||d.querySelector('.bt button, button.hot, .d2-list button')); if(b) b.click(); return 1; })()")
            await pg.wait_for_timeout(220)
        # HH_HINT names the Showers and a cheat, and (Erik) must not say "plays dirty"
        ok('5th win by %s says Kōno is hiding in the Storehouse Showers' % fifth,
           'Kōno' in txt and 'Showers' in txt and 'dirty' not in txt.lower(),
           {'hint': hint, 'txt': txt})
        await ev(pg, HUSH)
    # a 4th first-win must not give the hint
    await set_state(pg, 'all_own')
    await ev(pg, "(function(){ var h=FFF_HH.S(); h.beat={sota:1,rin:1,kaito:1,haru:1}; h.hint=''; save(); FFF_HH.afterWin('haru', true, true); return 1; })()")
    await pg.wait_for_timeout(700)
    hint = await J(pg, "SAVE.hh.hint||''")
    txt = await J(pg, "(document.querySelector('#wdlg')||{}).textContent||''")
    ok('4th win does not name Glitch', hint == '' and 'Kōno' not in txt,
       {'hint': hint, 'txt': txt[:240]})
    await ev(pg, HUSH)
    # already-hinted 5th does not get overwritten
    await ev(pg, "(function(){ var h=FFF_HH.S(); h.beat={sota:1,rin:1,kaito:1,haru:1,yuto:1}; h.hint='haru'; save(); FFF_HH.afterWin('yuto', true, true); return 1; })()")
    await pg.wait_for_timeout(500)
    ok('a later first-win does not overwrite who told you about Glitch',
       (await J(pg, "SAVE.hh.hint")) == 'haru')
    await ev(pg, HUSH)

async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await setup(pg)
        # static rooms exist (showers is a real Ch1 room)
        st = await J(pg, """JSON.stringify(['hstaff','c1a','c1b','cmus','train','sf_showers'].map(function(id){var D=INT[id];return {id:id,ok:!!D,n:D&&D.n,dg:D&&D.dg};}))""")
        ok('all six intended rooms exist, including Storehouse Showers',
           all(x['ok'] for x in st) and any(x['id']=='sf_showers' and 'Showers' in (x['n'] or '') for x in st), st)
        ch = await J(pg, "JSON.stringify(Object.keys(FFF_HH.CH).map(function(k){var C=FFF_HH.CH[k];return {k:k,id:C.id};}))")
        want = {k: HOME[k][0] for k in ORDER}
        got = {x['k']: x['id'] for x in ch if x['k'] in ORDER}
        ok('HH_CH room ids match the intended table', got == want, got)

        await check_state(pg, 'fresh')
        await check_state(pg, 'after_lib', shots=True)
        await check_state(pg, 'after_lib_own', shots=True)
        await check_state(pg, 'all_own', shots=True)
        await check_state(pg, 'all_five', shots=True)
        await check_state(pg, 'ngp_own', shots=True)
        await check_haru_library(pg, 'fresh')
        await check_haru_library(pg, 'after_lib')
        await check_haru_library(pg, 'ngp_own')
        await check_identity(pg)
        await check_cut_retry(pg)
        await check_hint_whoever(pg)
        await b.close()
    failed = [n for n, c in R if not c]
    print('RESULT %d/%d' % (len(R) - len(failed), len(R)), flush=True)
    if failed:
        print('FAILED:', *failed, sep='\n  ', flush=True)
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
