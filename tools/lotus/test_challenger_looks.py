"""sun1-lotus (Erik t992u): every Ch1 handheld challenger fights as the SAME fighter the player can pick.
Before: Sota's Blue Lotus (and all five others) drew bald in a generic body, because their own looks named outfit / hair styles
the hhsp fighter redraw no longer has. usage: test_challenger_looks.py <port>"""
import sys, json, re
from pathlib import Path
sys.path.insert(0, "/workspace/pwenv/lib/python3.13/site-packages")
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[2]
port = sys.argv[1] if len(sys.argv) > 1 else '8000'
R = []
def ok(name, cond, info=''):
    R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:400]))
SRC = (ROOT / 'index.html').read_text(encoding='utf8')
line = [l for l in SRC.split('\n') if 'var CHAL = [{"id":"sota"' in l][0]
CHAL, _ = json.JSONDecoder().raw_decode(line[line.index('[{"id"'):])
ok('static: no Ch1 challenger carries its own fighter look', all('look' not in c or not c['look'] for c in CHAL if c['ch'] == 1))
ok('static: no challenger deck / bio names a retired fighter (Razor Rei, Iron Daimyo, Black Comet)', not re.search(r'Razor Rei|Iron Daimyo|Black Comet', json.dumps(CHAL)))
ok('static: tools/challengers/chal.json matches the game data', json.loads((ROOT / 'tools/challengers/chal.json').read_text(encoding='utf8')) == CHAL)
ok('static: hhPlay still feeds FFF_CHAL.look into the match', "look: o.ch && root.FFF_CHAL ? root.FFF_CHAL.look(o.ch) : null" in SRC)
ok('static: setupMatch only recolours (style / hd never taken from HH.look)', "typeof E.c[ck] === 'string' && E.c[ck].charAt(0) === '#'" in SRC)
NAMES = {'ryo': 'Kaze Tenma', 'aoi': 'Blue Lotus', 'goda': 'Ironclad', 'nails': 'Masque', 'masa': 'The Ronin', 'jin': 'Long Fang'}
JS = """(a)=>{var A=window.FFF_S2ARC,K=A.K;
  function foeC(me,foe,look){var C=Object.create(A.CABS.fighter);
    C.hh={me:me,foe:foe,lv:0,pk:1,ph:1,ps:1,ek:1,eh:1,es:1,dbl:'',title:'VS',look:look,foeName:'x'};
    var G=A.GAMES.fighter(K,C);G.in=G.in||{};G.start();var pe=G._pe(),o={};for(var k in pe[1].c){var v=pe[1].c[k];if(typeof v!=='object'||v===null)o[k]=v;}
    var pl={};for(var k2 in pe[0].c){var v2=pe[0].c[k2];if(typeof v2!=='object'||v2===null)pl[k2]=v2;}
    if(G.dispose)G.dispose();return {e:o,p:pl,id:pe[1].id};}
  var out={};var CH=window.FFF_HH.CH;
  ['sota','rin','kaito','haru','yuto','glitch'].forEach(function(id){var f=CH[id].f,lk=window.FFF_CHAL.look(id),other=f==='goda'?'ryo':'goda';
    out[id]={f:f,look:lk,ref:foeC(other,f,null).e,got:foeC(other,f,lk).e,mirror:foeC(f,f,lk),deck:window.FFF_CHAL.BY[id].deck};});
  out.bad=foeC('ryo','aoi',{style:'gakuran',hd:'',hair:'#ffffff',top:'#123456',bogus:'x',w:3});
  out.ref_aoi=foeC('ryo','aoi',null).e;
  return out;}"""
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.goto('http://127.0.0.1:%s/index.html' % port, wait_until='load', timeout=180000)
    pg.wait_for_function("()=>window.FFF_S2ARC&&window.FFF_S2ARC.GAMES&&window.FFF_S2ARC.GAMES.fighter&&window.FFF_CHAL&&window.FFF_HH", timeout=120000)
    o = pg.evaluate(JS)
    b.close()
for cid in ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']:
    d = o[cid]; ref, got, mir = d['ref'], d['got'], d['mirror']
    missing = [k for k in ref if k not in got or got[k] in ('', None)]
    ok(f'{cid} ({NAMES[d["f"]]}): has every field the selectable fighter has, none empty', not missing, missing)
    diff = {k: (ref[k], got.get(k)) for k in ref if got.get(k) != ref[k]}
    ok(f'{cid}: looks exactly like the selectable {NAMES[d["f"]]} (all fields equal)', not diff and set(got) == set(ref), diff)
    ok(f'{cid}: has hair + outfit (hd / style set, not bald)', got.get('hd') and got.get('style'), (got.get('hd'), got.get('style')))
    me = mir['e']; md = sorted(k for k in ref if me.get(k) != ref[k])
    ok(f'{cid}: mirror match keeps outfit / hair / body, only accent colours swap', mir['id'] == d['f'] and md and set(md) <= {'trim', 'top2'} and not [k for k in ref if k not in me], md)
    ok(f'{cid}: Codex deck label names the fighter they really use', d['deck'].startswith(NAMES[d['f']]), d['deck'])
bad, ra = o['bad']['e'], o['ref_aoi']
ok('a stray look cannot change style / hd / shape or add fields', bad['style'] == ra['style'] and bad['hd'] == ra['hd'] and bad['w'] == ra['w'] and 'bogus' not in bad, {k: bad.get(k) for k in ('style', 'hd', 'w', 'bogus')})
ok('a stray look can still recolour an existing colour field', bad['top'] == '#123456' and bad['hair'] == '#ffffff')
print('%d/%d' % (sum(R), len(R)))
sys.exit(0 if all(R) else 1)
