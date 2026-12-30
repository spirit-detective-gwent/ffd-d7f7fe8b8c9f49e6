#!/usr/bin/env python3
"""Permanent FFX-style voicing regression gate (Ernest, Dec 29 2026).

- The 52 removed optional-interaction voice clips are absent from files and lookup tables,
  are never requested, and their original text is still displayed silently.
- Auto advances those lines with normal text timing.
- Shared clips are silent only in optional interactions and still play in story scenes.
- Fight B tutorial coaching and all retained category-B lines still play.
"""
import argparse, asyncio, functools, glob, http.server, json, os, re, socketserver, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FX = json.load(open(os.path.join(HERE, 'ffx_silence_lines.json'), encoding='utf-8'))
DELETED = {x['id']: x for x in FX['deleted']}
SHARED = {x['id']: x for x in FX['shared']}
KEEP = {x['id']: x for x in FX['keep']}

passes, fails = [], []
def check(name, ok, detail=''):
    (passes if ok else fails).append(name)
    print(('PASS: ' if ok else 'FAIL: ') + name + ((' :: ' + str(detail)) if detail and not ok else ''), flush=True)
    return ok

def norm(s):
    s = re.sub(r'<[^>]+>', ' ', str(s or ''))
    s = re.sub(r'\{/?[a-z]+(?:=\d+)?\}', ' ', s, flags=re.I)
    s = s.replace('\u2060', '').replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    s = s.replace('…', '...').replace('—', '-')
    return re.sub(r'\s+', ' ', s).strip().lower()

def clips_in(text, rows):
    t = norm(text)
    q = re.sub(r'^[＂"\s]+|[＂"\s]+$', '', t)
    out = []
    for r in rows:
        n = norm(r['text'])
        if len(n) < 16:
            quoted = re.findall(r'"([^"]+)"', t)
            if q == n or (quoted and quoted[-1].strip() == n):
                out.append(r['id'])
        elif n in t:
            out.append(r['id'])
    return out

def static(site):
    base = os.path.join(site, 'voice_pack', 'ch1')
    master = json.load(open(os.path.join(base, 'master_manifest.json'), encoding='utf-8'))
    entries, files = {}, set()
    for block in master.values():
        if not isinstance(block, dict):
            continue
        for b in block.values():
            if isinstance(b, dict) and b.get('manifest'):
                p = os.path.join(base, b['manifest'])
                for l in json.load(open(p, encoding='utf-8')).get('lines', []):
                    entries[l.get('id')] = os.path.join(os.path.dirname(p), l.get('mp3', ''))
    check('fixture contains 52 removed, 3 shared, 6 tutorial and 26 retained lines',
          len(DELETED) == 52 and len(SHARED) == 3 and
          'aoi_line_334' in SHARED and
          sum(x['group'] == 'tutorial' for x in KEEP.values()) == 6 and
          sum(x['group'] == 'B' for x in KEEP.values()) == 26)
    present = [i for i, r in DELETED.items() if os.path.exists(os.path.join(site, r['file']))]
    for p in glob.glob(os.path.join(site, 'voice_pack', '**', '*'), recursive=True):
        st = os.path.splitext(os.path.basename(p))[0]
        if st in DELETED and os.path.isfile(p):
            present.append(os.path.relpath(p, site))
    check('removed audio files are gone', not present, sorted(set(present)))

    pat = re.compile(r'(?<![A-Za-z0-9_])(' + '|'.join(re.escape(i) for i in sorted(DELETED, key=len, reverse=True)) + r')(?![A-Za-z0-9_])')
    refs = []
    paths = [os.path.join(site, 'index.html'), os.path.join(site, 'ch1_voice.js')]
    paths += glob.glob(os.path.join(site, 'voice_pack', '**', '*.json'), recursive=True)
    for p in paths:
        with open(p, encoding='utf-8') as f:
            m = sorted(set(pat.findall(f.read())))
        if m:
            refs.append((os.path.relpath(p, site), m))
    check('removed ids are absent from manifests, aliases and game wiring', not refs, refs)

    missing = []
    for i, r in list(KEEP.items()) + list(SHARED.items()):
        if i not in entries or not os.path.isfile(entries[i]):
            missing.append(i)
    check('shared, tutorial and category-B clips retain their files and manifest entries', not missing, missing)

    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    decoded = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), html)
    # Ignore script tags' markup differences by checking the distinctive text fragments.
    flat = norm(decoded)
    lost = []
    for i, r in DELETED.items():
        words = [w for w in re.split(r'\s+', norm(r['text'])) if w]
        frag = ' '.join(words[:4]) if len(words) > 4 else ' '.join(words)
        if frag not in flat:
            lost.append(i)
    check('removed lines still exist as on-screen script text', not lost, lost)
    return decoded

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True

def serve(site):
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]

OBS = r"""
(() => {
 window.__ffx = {voice:[], shown:[], events:[]};
 document.addEventListener('DOMContentLoaded', () => {
   const d=document.getElementById('wdlg'), c=document.getElementById('wcomment');
   if(d) new MutationObserver(()=>{
     if(!d.classList.contains('on')) return;
     const q=d.querySelector('.q,.d2-q,.d3-q,.tw,.tx');
     const text=(q||d).textContent||'';
     const arr=window.__ffx.shown;
     if(!arr.length || arr[arr.length-1].box!=='dlg' || arr[arr.length-1].text!==text) arr.push({box:'dlg',text:text});
   }).observe(d,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
   if(c) new MutationObserver(()=>{
     const l=c.querySelector('.line');
     if(c.classList.contains('on')&&l) window.__ffx.shown.push({box:'comment',text:l.textContent||''});
   }).observe(c,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 });
})();
"""

# name, room, interaction tag, setup, expected removed ids, fallback game handler
PRE = "delete SAVE.mb.mb_lib;"
POST = "SAVE.mb.mb_lib=1;"
CASES = [
 ("library notice", "dl_foyer", "notice", PRE, ["ryo_line_222","aoi_line_237"], "libAct('notice')"),
 ("library easel", "dl_carrels", "easel", PRE, ["aoi_line_244","ryo_line_228"], "libAct('easel')"),
 ("library journal", "dl_office", "journal", PRE, ["aoi_line_245","ryo_line_229","aoi_line_246","aoi_line_247"], "libAct('journal')"),
 ("library key cabinet", "dl_office", "keybox", PRE+"libS().akey=0;", ["aoi_line_248","ryo_line_230","ryo_line_231"], "libAct('keybox')"),
 ("library copier", "dl_copy", "copier", PRE, ["ryo_line_233"], "libAct('copier')"),
 ("library ledger before boss", "dl_ante", "ledger", PRE, ["ryo_line_236","aoi_line_257"], "libAct('ledger')"),
 ("library ledger after boss", "dl_ante", "ledger", POST, ["ryo_line_237","aoi_line_258"], "libAct('ledger')"),
 ("library roster", "dl_safeB", "roster", PRE, ["aoi_line_262","ryo_line_241"], "libAct('roster')"),
 ("library pull-down screen", "dl_av", "screen", PRE, ["ryo_line_237"], "libAct('screen')"),
 ("Hina repeat", "dl_peri", "n:hina", PRE, ["hina_crank"], "libNpc('peri','hina')"),
 ("Hina after boss", "dl_peri", "n:hina", POST, ["hina_mio_ok"], "libNpc('peri','hina')"),
 ("Kenta repeat", "dl_stacks", "n:kenta", PRE+"delete libS().e.journal;", ["kenta_office"], "libNpc('stacks','kenta')"),
 ("Kenta after journal", "dl_stacks", "n:kenta", PRE+"libS().e.journal=1;", ["kenta_lamp"], "libNpc('stacks','kenta')"),
 ("Kenta after boss", "dl_stacks", "n:kenta", POST, ["kenta_after"], "libNpc('stacks','kenta')"),
 ("Yuto repeat", "dl_carrels", "n:yuto", PRE+"libS().hush=libS().hush||{};libS().hush.def=libS().hush.def||{};libS().hush.def.yuto='';", ["yuto_homework"], "libNpc('carrels','yuto')"),
 ("Yuto lost", "dl_carrels", "n:yuto", PRE+"libS().hush=libS().hush||{};libS().hush.def=libS().hush.def||{};libS().hush.def.yuto='obey';", ["yuto_repeat","aoi_line_235"], "libNpc('carrels','yuto')"),
 ("Yuto after boss", "dl_carrels", "n:yuto", POST, ["yuto_tuesday"], "libNpc('carrels','yuto')"),
 ("Mio repeat", "dl_safeB", "n:mio", PRE, ["mio_wait","mio_please"], "libNpc('safeB','mio')"),
 ("Mio after boss", "dl_safeB", "n:mio", POST, ["mio_glad"], "libNpc('safeB','mio')"),
 ("Mizuno knocked out, glint", "dl_archive", "n:mizuno", POST+"gearS().lampOk=1;delete gearS().own.phones;", ["nar_mz_cold_glint"], "libNpc('archive','mizuno')"),
 ("Mizuno knocked out", "dl_archive", "n:mizuno", POST+"gearS().lampOk=0;", ["nar_mz_cold"], "libNpc('archive','mizuno')"),
 ("Art tempo board", "am_lobby", "tboard", "artS().hush=0;", ["aoi_line_281"], "artAct('tboard')"),
 ("Art sketch", "am_kiln", "sketch", "delete artS().e.sketch;W.artSketchMem=0;", ["aoi_line_290","aoi_line_291","aoi_line_292","aoi_line_293"], "artAct('sketch')"),
 ("Cafeteria cooler", "cf_cooler", "look", "", ["aoi_line_319"], "cafAct('look')"),
 ("Cafeteria bakery", "cf_bakery", "look", "", ["aoi_line_320"], "cafAct('look')"),
 ("Cafeteria menu", "cf_line", "menu", "", ["aoi_line_323"], "cafAct('menu')"),
 ("Storehouse notes", "sf_coach", "notes", "", ["aoi_line_360","aoi_line_361"], "fldAct('notes')"),
 ("Gym board", "gy_foyer", "board", "", ["aoi_line_378"], "gymAct('board')"),
 ("Gym annex", "gy_annex", "board", "", ["aoi_line_380"], "gymAct('board')"),
 ("Gym file", "gy_trophy", "file", "", ["aoi_line_382"], "gymAct('file')"),
 ("Gym letter", "gy_annex", "letter", "", ["goki_line_56","aoi_line_387"], "gymAct('letter')"),
]

async def live(site):
    from playwright.async_api import async_playwright
    srv, port = serve(site)
    errors, bad, requests = [], [], []
    methods = {'keyboard': 0, 'touch': 0, 'handler': 0}
    try:
        async with async_playwright() as p:
            launch = dict(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
            try:
                b = await p.chromium.launch(**launch)
            except Exception:
                b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', **launch)
            ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, service_workers='block')
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('request', lambda r: requests.append(r.url))
            pg.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 and '/voice_pack/' in r.url else None)
            await ctx.add_init_script(OBS)

            with open(os.path.join(site,'index.html'),encoding='utf-8') as f:
                html=f.read()
            needle='var W = { guards: [], paused: false'
            assert needle in html, 'world anchor missing'
            html=html.replace(needle,'root.__ev=function(s){return eval(s)};'+needle,1)
            tip_anchor='function tipOff() {'
            assert tip_anchor in html, 'tutorial anchor missing'
            tip_hook=r'''root.__ffxTip=function(id){
              var old=ST.story, saved=old;
              if(!ST.story)ST.story={};
              var oldT=ST.story.tut;
              try{
                var need=id.indexOf('double')>=0?'double':(/sig|ember/.test(id)?'sig':'jab');
                ST.story.tut={need:need,did:0,solo:0};
                if(id.indexOf('nudge')>=0){tutNudge();return true;}
                var fi=window.__ev("OGM_FT");
                var q=fi[1].seq.find(function(x){return x.need===need;});
                tip(q.tip0);return true;
              } finally {ST.story.tut=oldT;if(!saved)ST.story=saved;}
            };
'''
            html=html.replace(tip_anchor,tip_hook+tip_anchor,1)
            await pg.route('**/index.html**',lambda r:r.fulfill(body=html,content_type='text/html'))

            with open(os.path.join(site,'ch1_voice.js'),encoding='utf-8') as f:
                voice=f.read()
            anchor='function record(ev, d) {'
            assert anchor in voice, 'voice history anchor missing'
            voice=voice.replace(anchor,anchor+' try { window.__ffx.voice.push({ev:ev,d:d||null}); } catch(e) {}',1)
            await pg.route('**/ch1_voice.js**',lambda r:r.fulfill(body=voice,content_type='application/javascript'))

            async def ev(code):
                return await pg.evaluate("""c=>{try{let r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r));}
                  catch(e){return {__err:String(e&&e.stack||e)}}}""", code)

            async def run(code):
                r=await ev('(function(){'+code+';return 1;})()')
                if isinstance(r,dict) and '__err' in r:
                    raise RuntimeError(r['__err'])
                return r

            RESET = r"""
              if(typeof autoSet==='function') autoSet(false);
              try{close();}catch(e){}
              try{commentHide();}catch(e){}
              try{CH1_VOICE.stop('test:reset');}catch(e){}
              W.scGen=(W.scGen|0)+1; W.scr=0;
              W.dlg=false; W.busy=false; W.cut=false; W.paused=false; W.fading=0; W.path=[];
              W.pan=null; W.forced=false; W.runUp=false; W.lying=false;
              var d0=document.getElementById('wdlg'); if(d0){d0.className='';d0.innerHTML='';}
            """
            async def reset():
                await run(RESET)
                await asyncio.sleep(.06)
                await run('W.dlg=false;')

            async def clearlog():
                await pg.evaluate('()=>{window.__ffx.voice=[];window.__ffx.shown=[];window.__ffx.events=[];}')

            async def state():
                return await ev("""(function(){
                  var d=document.getElementById('wdlg'), c=document.getElementById('wcomment');
                  var on=!!(d&&d.classList.contains('on'));
                  var q=on?(d.querySelector('.q,.d2-q,.d3-q,.tw,.tx')||d):null;
                  var l=c&&c.classList.contains('on')?c.querySelector('.line'):null;
                  return {on:on,text:q?q.textContent:'',comment:l?l.textContent:'',
                    voice:window.__ffx.voice.slice(),shown:window.__ffx.shown.slice(),events:window.__ffx.events.slice(),
                    status:CH1_VOICE.storyVoiceStatus()};
                })()""")

            async def enter(room, setup=''):
                await reset()
                if room:
                    cur=await ev('W.inside&&W.inside.id')
                    # Set the boss state before entry, because entering the Archive otherwise starts the boss.
                    await run(setup)
                    if cur != room:
                        await run('W.fading=0;W.dgF=[];intGo('+json.dumps(room)+',{});W.dgF=[];W.libPend=null;')
                    await asyncio.sleep(.22)
                await reset()
                await run(setup+'W.libPend=null;W.dgF=[];')
                await clearlog()

            async def press_next():
                # Tap inside the dialogue text box, as a player does.
                await run('W.dlgArm=0;')
                loc=pg.locator('#wdlg.on .bt button').first
                try:
                    if await loc.count() and await loc.is_visible():
                        await loc.tap(timeout=1500,force=True)
                    else:
                        await pg.locator('#wdlg.on').tap(timeout=1500,force=True)
                except Exception:
                    await run("var nb=document.querySelector('#wdlg.on .bt button'); if(nb){nb.click();} ")
                await asyncio.sleep(.08)

            async def collect(expected, limit=18, settle=.25):
                """Advance through the current dialogue until all expected lines appeared."""
                await asyncio.sleep(settle)
                seen=set(); played_at={}; silent_bad=[]
                last=None; same=0
                for step in range(limit*2):
                    st=await state()
                    await asyncio.sleep(.08)
                    st=await state()
                    cur=st['comment'] if (st['comment'] and not st['on']) else st['text']
                    rows=[DELETED[i] if i in DELETED else SHARED.get(i) or KEEP[i] for i in expected]
                    ids=clips_in(cur,rows) if cur else []
                    for i in ids:
                        if i not in seen:
                            seen.add(i)
                            # Give asynchronous playback time to start before judging silence.
                            await asyncio.sleep(.18)
                            st=await state()
                    if set(expected).issubset(seen):
                        break
                    if st['on']:
                        key=norm(st['text'])
                        if key==last: same+=1
                        else: same=0
                        last=key
                        if same>=8:
                            break
                        if same:
                            # Long notes may still be finishing at startup on a busy machine.
                            await asyncio.sleep(.2)
                        await press_next()
                    elif st['comment']:
                        return await wait_comment(expected, seen)
                    else:
                        await asyncio.sleep(.15)
                        st=await state()
                        if not st['on'] and not st['comment']:
                            break
                return seen, await state()

            async def wait_comment(expected, seen):
                # Default comment timing; shortened by the game's own FFF_COMMENT_MS hook below.
                for _ in range(40):
                    await asyncio.sleep(.1)
                    st=await state()
                    rows=[DELETED[i] if i in DELETED else SHARED.get(i) or KEEP[i] for i in expected]
                    for s in st['shown']:
                        seen.update(clips_in(s['text'],rows))
                    if set(expected).issubset(seen):
                        await asyncio.sleep(.2)
                        break
                return seen,await state()

            async def interact(room, tag, fallback):
                info=await ev("""(function(){
                  tagsBuild();
                  var key=__ROOM__+':'+__TAG__;
                  var t=(W.tagL||[]).find(function(q){return q.key===key;});
                  if(!t)return {missing:true,keys:(W.tagL||[]).map(function(q){return q.key;})};
                  W.ryo.x=t.ax;W.ryo.y=t.ay;
                  try{resetTrail(W.ryo.x,W.ryo.y,3);camera(true);}catch(e){}
                  W.dlg=false;
                  return {near:!!(tagNear()&&tagNear().key===key),live:tagsLive()};
                })()""".replace('__ROOM__',json.dumps(room)).replace('__TAG__',json.dumps(tag)))
                if isinstance(info,dict) and info.get('near') and info.get('live'):
                    dr=await ev("""(function(){var d=doorNear();return !!(d&&rectDist(d.r,W.ryo.x,W.ryo.y)<78);})()""")
                    if not dr:
                        await pg.keyboard.press('e')
                        await asyncio.sleep(.15)
                        st=await state()
                        if st['on'] or st['comment']:
                            methods['keyboard']+=1
                            return 'keyboard'
                # NPC bubbles are real buttons and can be tapped.
                if isinstance(info,dict) and not info.get('missing'):
                    sel='#wtags button.wtag[data-k='+json.dumps(room+':'+tag)+']'
                    loc=pg.locator(sel)
                    try:
                        if await loc.count() and await loc.is_visible():
                            await loc.tap(timeout=1000,force=True)
                            await asyncio.sleep(.7)
                            st=await state()
                            if st['on'] or st['comment']:
                                methods['touch']+=1
                                return 'touch'
                    except Exception:
                        pass
                st=await state()
                if st['on'] or st['comment']:
                    methods['keyboard']+=1
                    return 'keyboard'
                await run(fallback)
                methods['handler']+=1
                return 'handler'

            await pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='load',timeout=120000)
            await pg.wait_for_function('()=>!!(window.WORLD_API&&window.__ev&&window.CH1_VOICE)',timeout=120000)
            await pg.touchscreen.tap(195,420)
            await pg.evaluate('()=>window.WORLD_API.enter(true)')
            await asyncio.sleep(1.2)
            await pg.evaluate('()=>window.CH1_VOICE.ready()')
            await run("""
              try{if(window.FFF_SILINTRO_STOP)window.FFF_SILINTRO_STOP();}catch(e){}
              try{unstage();}catch(e){}
              root.FFF_NO_TUT=1;root.FFF_TW_MS=0;root.FFF_COMMENT_MS=700;
              SAVE.intro=1;SAVE.chapter=1;SAVE.ch=1;SAVE.sc=SAVE.sc||{};SAVE.mb=SAVE.mb||{};
              ['nurse','nurse2','after','why'].forEach(function(k){SAVE.sc[k]=1;});
              libS().f.peri_ev=1;libS().f.car_ev=1;libS().kenta=1;
              ['foyer','hall','peri','av','stacks','carrels','office','copy','gallery','ante','archive','safeA','safeB'].forEach(function(k){libS().e[k]=1;});
              var ev0=ev;ev=function(s){try{window.__ffx.events.push(String(s));}catch(e){}return ev0.apply(this,arguments);};
              if(AUDIO&&AUDIO.st){AUDIO.st.sfxOn=true;}
            """)
            # Ensure the audio context is awake.
            await pg.evaluate("async()=>{try{if(window.AUDIO&&AUDIO.st&&AUDIO.st.ctx)await AUDIO.st.ctx.resume();}catch(e){}}")

            covered=set()
            def voice_ids(st):
                return [v['d'].get('id') for v in st['voice'] if v['ev']=='play' and isinstance(v.get('d'),dict)]

            async def verify_silent(name, expected, fallback_delay=.25):
                seen,st=await collect(expected,settle=fallback_delay)
                for s in st['shown']:
                    pass
                played=voice_ids(st)
                forbidden=[i for i in played if i in expected or i in DELETED]
                allshown=' | '.join(s['text'] for s in st['shown'][-8:])
                ok=set(expected).issubset(seen) and not forbidden and not (
                    st['status'] and st['status'].get('clip') in (set(expected)|set(DELETED)))
                check(name,ok,{'seen':sorted(seen),'expected':expected,'played':played,'shown':allshown[:700]})
                if ok: covered.update(expected)

            for name,room,tag,setup,expected,fallback in CASES:
                try:
                    await enter(room,setup)
                    await interact(room,tag,fallback)
                    await verify_silent('optional: '+name,expected)
                except Exception as e:
                    check('optional: '+name,False,repr(e))

            # GG-419: Ota no longer appears alive in Class 1-A after the raid, so his three optional lines are retired.
            # Verify that he does not spawn, that no one still says those lines, and that the deleted clips stay deleted.
            try:
                await enter('c1a',"SAVE.sc.raid=1;otaNpcSpawn();")
                retired=['ota_line_05','ota_line_06','ota_line_07']
                info=await ev("(function(){return {inside:W.inside&&W.inside.id,spawn:otaNpcSpawn()?1:0,otas:(W.intStu||[]).filter(function(s){return s&&s.el&&s.el.dataset.npc==='ota';}).length};})()")
                await asyncio.sleep(.3)
                st=await state()
                played=[i for i in voice_ids(st) if i in DELETED]
                files=[i for i in retired if os.path.exists(os.path.join(site,DELETED[i]['file']))]
                others=[i for i in retired if any(norm(DELETED[i]['text'])==norm(x.get('text','')) for x in st['shown'])]
                ok=isinstance(info,dict) and info.get('inside')=='c1a' and not info.get('spawn') and not info.get('otas') and not played and not files and not others
                check('optional: Ota retired from Class 1-A',ok,{'info':info,'played':played,'files':files,'shown':others})
                if ok: covered.update(retired)
            except Exception as e:
                check('optional: Ota',False,repr(e))

            try:
                await enter('dl_carrels',PRE+'libS().jam=0;')
                await run("libDoor('gE');")
                methods['handler']+=1
                await verify_silent('optional: library cart shortcut',['nar_cart_unjam','ryo_cart_shortcut'])
            except Exception as e:
                check('optional: library cart shortcut',False,repr(e))

            check('all 52 removed lines were displayed as silent text',set(DELETED).issubset(covered),sorted(set(DELETED)-covered))

            async def play_row(row, code=None):
                await reset()
                await clearlog()
                if code is None:
                    code='scene(null,['+json.dumps([row['who'],row['text']])+']);'
                await run(code)
                target=row.get('id')
                for _ in range(30):
                    await asyncio.sleep(.1)
                    st=await state()
                    if target in voice_ids(st):
                        break
                return st

            # Shared clips: optional uses are silent; original story rows remain voiced.
            for spot in ['a0','a']:
                try:
                    await enter('dl_foyer')
                    await run("sotaVisit("+json.dumps(spot)+",SOTA_SPOTS["+json.dumps(spot)+"],true,function(){});")
                    await verify_silent('shared optional: Sota hallway '+spot,['sota_line_06'])
                except Exception as e:
                    check('shared optional: Sota hallway '+spot,False,repr(e))

            try:
                depot=await ev("""(function(){
                  for(var id in INT){var ss=(INT[id].spots||[]);for(var j=0;j<ss.length;j++)if(/^md_i_.*_fork$/.test(ss[j].id))return [id,ss[j].id];}
                  return null;})()""")
                if depot:
                    await enter(depot[0])
                    await run('SAVE.chapter=2;SAVE.ch=2;')
                    await clearlog()
                    await run('c2ActC('+json.dumps(depot[0])+','+json.dumps(depot[1])+');')
                    await verify_silent('shared optional: Chapter 2 forklift',['aoi_line_259'],fallback_delay=.6)
                else:
                    check('shared optional: Chapter 2 forklift',False,'forklift spot not found')
            except Exception as e:
                check('shared optional: Chapter 2 forklift',False,repr(e))
            finally:
                await run('SAVE.chapter=1;SAVE.ch=1;')

            await enter('dl_foyer')
            for name,i,expr in [
                ('Sota Chapter 1 ending','sota_line_06',"sotaShrineLines().filter(function(l){return l[0]==='s_boy'&&CH1_VOICE.normText(l[1])==='Deal.';})"),
                ('Aoi Library collection','aoi_line_259',"LIB_SC.collect.filter(function(l){return l[0]==='aoi'&&l[1]==='Kazan.';})")
            ]:
                try:
                    st=await play_row(SHARED[i],'scene(null,'+expr+');')
                    check('shared story: '+name,i in voice_ids(st),st)
                except Exception as e:
                    check('shared story: '+name,False,repr(e))

            # Storehouse heat sheet: voiced automatic intro, silent optional looks.
            async def storehouse_advance(stop_when_intro=False):
                for step in range(16):
                    await asyncio.sleep(.25)
                    st=await state()
                    if stop_when_intro and 'world:race:sheet:intro' in st['events']:
                        return st
                    if clips_in(st['text'],[SHARED['aoi_line_334']]):
                        # Allow any asynchronous playback to begin before judging the result.
                        for _ in range(10):
                            await asyncio.sleep(.1)
                            st=await state()
                            if 'aoi_line_334' in voice_ids(st) or any(
                                v['ev']=='ffx_silent' and isinstance(v.get('d'),dict) and v['d'].get('id')=='aoi_line_334'
                                for v in st['voice']):
                                break
                        return await state()
                    if st['on']:
                        await press_next()
                return await state()

            try:
                await enter('sf_bay',"delete SAVE.mb.mb_field;raceH().seen=0;")
                # Use the automatic post-fight queue, as the game does.
                await run("raceStakeBack(true,{ctx:{fldEnt:1}});var pending=W.libPend;W.libPend=null;if(pending)pending();")
                st=await storehouse_advance()
                print("Storehouse intro live:",json.dumps({"status":st["status"],"played":voice_ids(st),"text":st["text"]}),flush=True)
                check('shared story: automatic Storehouse heat-sheet intro','world:race:sheet:intro' in st['events'] and
                      voice_ids(st).count('aoi_line_334')==1 and bool(clips_in(st['text'],[SHARED['aoi_line_334']])),
                      {'played':voice_ids(st),'text':st['text'],'events':st['events'],'voice':st['voice']})
            except Exception as e:
                check('shared story: automatic Storehouse heat-sheet intro',False,repr(e))

            try:
                await enter('sf_bay',"delete SAVE.mb.mb_field;raceH().seen=0;")
                before=len(requests)
                await interact('sf_bay','board',"fldAct('board')")
                st=await storehouse_advance(stop_when_intro=True)
                # If the optional board already ended, still require the optional text to have appeared.
                await verify_silent('shared optional: Storehouse heat sheet before intro',['aoi_line_334'],fallback_delay=.05)
                optional=await state()
                premature=[u for u in requests[before:] if 'aoi_line_334.mp3' in u]
                check('shared optional: Storehouse heat sheet before intro does not fetch 334',
                      'world:race:sheet:intro' not in optional['events'] and not premature,
                      {'requests':premature,'events':optional['events']})
                await clearlog()
                for step in range(16):
                    st=await state()
                    if 'world:race:sheet:intro' in st['events'] and 'aoi_line_334' in voice_ids(st):
                        break
                    if st['on'] and not ('world:race:sheet:intro' in st['events'] and clips_in(st['text'],[SHARED['aoi_line_334']])):
                        await press_next()
                    else:
                        await asyncio.sleep(.2)
                st=await state()
                check('shared story: Storehouse intro after optional look','world:race:sheet:intro' in st['events'] and
                      voice_ids(st).count('aoi_line_334')==1,
                      {'played':voice_ids(st),'text':st['text'],'events':st['events'],'voice':st['voice']})
            except Exception as e:
                check('shared: Storehouse optional look before intro',False,repr(e))

            try:
                await enter('sf_bay',"delete SAVE.mb.mb_field;raceH().seen=1;")
                await interact('sf_bay','board',"fldAct('board')")
                await storehouse_advance()
                await verify_silent('shared optional: Storehouse heat sheet after intro',['aoi_line_334'],fallback_delay=.05)
            except Exception as e:
                check('shared optional: Storehouse heat sheet after intro',False,repr(e))

            # Category B: use real Library interactions where practical.
            b_done=set()
            b_live=[
              ('dl_av','tapes',PRE+'libS().akey=0;',"libAct('tapes')",['aoi_line_249','aoi_line_250']),
              ('dl_copy','crank',PRE+'libS().roll=0;',"libAct('crank')",['nar_crank','aoi_line_252']),
            ]
            for room,tag,setup,fallback,expected in b_live:
                try:
                    await enter(room,setup)
                    await interact(room,tag,fallback)
                    heard=set()
                    for step in range(16):
                        await asyncio.sleep(.25)
                        st=await state()
                        heard.update(voice_ids(st))
                        if set(expected).issubset(heard): break
                        if st['on']:
                            # Finish typing on first tap, advance on the second if needed.
                            current=clips_in(st['text'],[KEEP[i] for i in expected])
                            if current and not set(current).issubset(heard):
                                continue
                            await press_next()
                        else:
                            await asyncio.sleep(.1)
                    for i in expected:
                        check('retained B: '+i,i in heard,await state())
                        b_done.add(i)
                except Exception as e:
                    check('retained B interaction: '+tag,False,repr(e))

            # First entry into safe rooms and gallery.
            for room,k,expected in [
                ('dl_safeA','safeA',['nar_safe_lounge']),
                ('dl_safeB','safeB',['nar_safe_committee']),
                ('dl_gallery','gallery',['nar_gallery_arrive','aoi_gallery_crank'])]:
                try:
                    await enter(room,PRE)
                    await run('delete libS().e['+json.dumps(k)+'];libS().roll=0;libArrive('+json.dumps(k)+');')
                    await run('var pending=W.libPend;W.libPend=null;if(pending)pending();')
                    heard=set()
                    for step in range(12):
                        await asyncio.sleep(.25)
                        st=await state()
                        heard.update(voice_ids(st))
                        if set(expected).issubset(heard): break
                        if st['on']:
                            current=clips_in(st['text'],[KEEP[i] for i in expected])
                            if current and not set(current).issubset(heard): continue
                            await press_next()
                    for i in expected:
                        check('retained B: '+i,i in heard,await state())
                        b_done.add(i)
                except Exception as e:
                    check('retained B arrival: '+k,False,repr(e))

            # Remaining B scene rows are read from the game's own scene tables.
            sources={
              'aoi_line_324':"pathLines(CAF_SC.lift)",
              'aoi_line_355':"pathLines(FLD_SC.lever)",
              'aoi_line_359':"pathLines(FLD_SC.lift)",
              'aoi_line_384':"pathLines(GYM_SC.seal1)",
              'aoi_line_385':"pathLines(GYM_SC.seals3)",
              'aoi_line_386':"pathLines(GYM_SC.press3)",
              'ch1_tr_reward_1':"CH1_TR_REWARD_OUT",
              'ch1_tr_reward_2':"CH1_TR_REWARD_IN",
              'ch1_tr_reward_3':"CH1_TR_REWARD_IN",
              'ch1_tr_reward_4':"CH1_TR_REWARD_IN",
              'ch1_tr_reward_5':"CH1_TR_REWARD_IN",
            }
            await enter('dl_foyer')
            for i,row in KEEP.items():
                if row['group']!='B' or i in b_done: continue
                try:
                    if i in sources:
                        code="var src="+sources[i]+";var want="+json.dumps(row['text'])+";var rows=src.filter(function(l){return Array.isArray(l)&&typeof l[1]==='string'&&CH1_VOICE.normText(l[1])===CH1_VOICE.normText(want);});if(!rows.length)throw new Error('retained row missing');scene(null,rows);"
                    elif i.startswith('saeki_line_'):
                        code="actSay({who:'hall_mon',el:W.ryo.el,nm:NM.hall_mon||'Hall Monitor'},"+json.dumps(row['text'])+",2000);"
                    else:
                        # Kitsune Boy lines are local to their closure; verify the source and play that exact line.
                        code="scene(null,["+json.dumps([row['who'],row['text']])+"]);"
                        source=html_text=open(os.path.join(site,'index.html'),encoding='utf-8').read()
                        dec=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m.group(1),16)),source)
                        if row['text'] not in dec and row['text'].replace('’', "\\u2019") not in source:
                            raise RuntimeError('retained Kitsune Boy text missing from game')
                    st=await play_row(row,code)
                    check('retained B: '+i,i in voice_ids(st),{'played':voice_ids(st),'text':st['text'],'voice':st['voice'][-8:]})
                except Exception as e:
                    check('retained B: '+i,False,repr(e))

            # Tutorial: inject access to the battle's own tip function into nothing; instead
            # use the public tutorial entry points when available.
            for n,i in enumerate([x for x in KEEP if KEEP[x]['group']=='tutorial']):
                row=KEEP[i]
                try:
                    await reset();await clearlog()
                    used=await pg.evaluate("""([id])=>{
                       if(window.__ffxTip){return window.__ffxTip(id);}
                       return false;
                    }""",[i])
                    if not used:
                        raise RuntimeError('tutorial function unavailable')
                    for _ in range(30):
                        await asyncio.sleep(.1)
                        st=await state()
                        if i in voice_ids(st):break
                    check('retained tutorial: '+i,i in voice_ids(st),{'played':voice_ids(st),'voice':st['voice'][-8:]})
                except Exception as e:
                    check('retained tutorial: '+i,False,repr(e))

            # Auto timing: compare a removed line with an ordinary unvoiced line of similar behavior.
            for name,rows in [
                ('removed line',[['ryo',DELETED['ryo_line_237']['text']]]),
                ('removed long line',[['aoi',DELETED['aoi_line_237']['text']]]),
                ('shared optional line',None),
            ]:
                try:
                    await reset();await clearlog()
                    if rows is None:
                        lines="SOTA_SPOTS.a.first.filter(function(l){return l[1]==='Deal.';})"
                        start="scene(null,window.CH1_VOICE.ffxSilence("+lines+").concat([['', '<p>AUTO TEST END</p>']]),function(){});"
                    else:
                        start="scene(null,"+json.dumps(rows+[['', '<p>AUTO TEST END</p>']])+",function(){});"
                    await run('autoSet(true);'+start)
                    t0=time.time()
                    while time.time()-t0<10:
                        await asyncio.sleep(.1)
                        st=await state()
                        if any(e.startswith('world:auto:next:') for e in st['events']):break
                    elapsed=time.time()-t0
                    es=st['events']
                    advanced=any(e.startswith('world:auto:next:') for e in es)
                    waited=any(e.startswith('world:auto:voice-wait') for e in es)
                    check('Auto: '+name+' uses text timing',advanced and not waited and not voice_ids(st) and elapsed >= 0.9,
                          {'elapsed':round(elapsed,2),'events':es[-20:],'voice':st['voice']})
                except Exception as e:
                    check('Auto: '+name,False,repr(e))
            await run('autoSet(false);')

            removed_req=[u for u in requests if any(re.search(r'/'+re.escape(i)+r'\.(?:mp3|wav)(?:\?|$)',u) for i in DELETED)]
            check('removed clips were never requested',not removed_req,removed_req)
            check('no failed voice requests (404 or other errors)',not bad,bad)
            unresolved=await ev("CH1_VOICE.state().absent")
            check('no absent voice assets reported by the game',not unresolved,unresolved)
            await pg.evaluate("()=>new Promise(r=>setTimeout(r,100))")
            check('zero page errors',not errors,errors)
            print('Interaction methods:',json.dumps(methods),flush=True)
            await b.close()
    finally:
        srv.shutdown()

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--site',default=ROOT)
    ap.add_argument('--static',action='store_true')
    a=ap.parse_args()
    site=os.path.abspath(a.site)
    try:
        static(site)
        if not a.static:
            asyncio.run(live(site))
    except Exception as e:
        import traceback
        traceback.print_exc()
        check('test completed',False,repr(e))
    print(f'ffx_silence_check: {len(passes)} PASS, {len(fails)} FAIL')
    return 1 if fails else 0

if __name__=='__main__':
    sys.exit(main())
