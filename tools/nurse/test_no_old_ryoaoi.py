#!/workspace/pwenv/bin/python3
"""No-old-art regression for Ryo + Aoi outside the battle cels (nurse-fix, Erik t3897u). Fails when any embedded / old Ryo or Aoi sheet is drawn or even still shipped:
  STATIC   index.html has no wkitryo_* / wkitcraft_* / wkitcraft_pot_* data, no CK2_ART.ryoSit, no ASSETS aoi_act / ryo_kneel_still / aoi_kneel_still / v426_ryo_* / v426_aoi_*
  MAPPING  every outfit (13) + the uniform has ryo_kit / ryo_craft / ryo_csit as world/*.webp (HTTP 200), and every Ryo / Aoi overworld sheet key resolves to world/ (never data:)
  RUNTIME  samples W.ryo / W.aoi background every 50 ms while Ryo plays the cabinet / box poses, the bandage + potion frames, the club chair sit, and both characters play
           every cact action; fails on any data: / blob: / <who>_act / missing sheet, and checks the pose cell really comes from the worn outfit's sheet
usage: test_no_old_ryoaoi.py <worktree dir> [port] [outfit,outfit..]    (exit 1 on failure)"""
import asyncio, sys, json, re, os, http.server, socketserver, threading, functools, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright
root = Path(sys.argv[1]); PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 52410
OFK = ['hoodie', 'rider', 'suit', 'sukajan', 'peacoat', 'oilskin', 'mariner', 'yankii', 'yankiil', 'yankiis', 'kitsune', 'yuhappi', 'nightrun']
RUN = (sys.argv[3].split(',') if len(sys.argv) > 3 else ['', 'yankii', 'hoodie'])
FAIL = []
def bad(m): FAIL.append(m); print('FAIL', m)
# ---------------- static
t = (root / 'index.html').read_text(encoding='utf-8')
for pat, why in [(r"IMG\['wkit(ryo|craft)_[a-z0-9_]*'\]\s*=\s*'data:", 'embedded wkit art'), (r'"ryoSit":"data:', 'CK2_ART.ryoSit'),
                 (r'"(aoi_act|ryo_kneel_still|aoi_kneel_still|v426_ryo_[^"]*|v426_aoi_[^"]*)":"data:', 'embedded old ASSETS sheet')]:
    m = re.search(pat, t)
    if m: bad('static: %s still in index.html (%s)' % (why, m.group(0)[:60]))
if 'IMG.ryo_kit' not in t or 'wkitSpr' not in t: bad('static: new kit sheet wiring missing')
# ---------------- mapping (files)
need = ['ryo_%s' % s for s in ('kit', 'craft', 'csit')] + ['of_ryo_%s_%s' % (k, s) for k in OFK for s in ('kit', 'craft', 'csit')]
for n in need:
    if not (root / 'world' / (n + '.webp')).exists(): bad('missing world/%s.webp' % n)
class TS(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes(); n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(root))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def ev(pg, code): return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
SAMPLER = r"""(function(){ if(window.__S){clearInterval(window.__S.iv);} var S=window.__S={seen:{}};
 S.iv=setInterval(function(){ ['ryo','aoi'].forEach(function(w){ var s=window.__ev('W.'+w); if(!s||!s.el||s.el.style.visibility==='hidden')return; var bi=s.el.style.backgroundImage||'', st=s.el.style.backgroundPosition||'';
   var m=bi.match(/world\/([^?")]+)/); var u=m?m[1]:(bi.indexOf('data:')>=0?'DATA':(bi.indexOf('blob:')>=0?'BLOB':(bi?bi.slice(0,30):'NONE'))); S.seen[w+'|'+u]=(S.seen[w+'|'+u]||0)+1; }); },50); })()"""
async def main():
    srv = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text))
        pg.on('response', lambda r: r.status >= 400 and errs.append('http%d:%s' % (r.status, r.url)))
        await pg.goto('http://127.0.0.1:%d/index.html' % PORT, timeout=120000); await pg.wait_for_timeout(2500)
        save = json.load(open(str(root / 'tools/alleycat/save_c1.json')))
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save)); await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500)
        for i in range(8):
            c = await pg.evaluate(SK)
            if not c: break
            await pg.touchscreen.tap(*c); await pg.wait_for_timeout(250)
        await ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;W.dlg=false;W.paused=false;1")
        # sheet key mapping: nothing Ryo / Aoi may resolve to data:
        r = await ev(pg, """(function(){var o=[];Object.keys(IMG).forEach(function(k){ if(/^(of_)?(ryo|aoi)_/.test(k) && /(_walk|_jog|_rdy|_kn|_sparkn|_carry|_hcarry|_cap|_snk|_opn|_amb|_ambv|_gym|_cact|_pat|_gpick|_gplant|_ppick|_cin|_sit|_midsit|_lie|_kit|_craft|_csit|_sitwrap)$/.test(k) && !/^world\\//.test(IMG[k]||'')) o.push(k+'='+String(IMG[k]).slice(0,24)); }); return o;})()""")
        if r: bad('IMG keys not served from world/: %s' % r[:8])
        # Ryo's standing action clips are the longer-leg rebakes (?v=ns2, or rb1 after the release-b full rebake /* v6.5.84 */), base and every outfit key
        r = await ev(pg, """(function(){var o=[];Object.keys(IMG).forEach(function(k){ if(/^(of_)?ryo_(\\w+_)?(cact|pat|gpick|gplant|ppick|cin)$/.test(k) && !/\\?v=(ns2|rb1)$/.test(IMG[k]||'')) o.push(k+'='+String(IMG[k]).slice(-30)); }); return o;})()""")
        if r: bad('standing clips not the ns2 rebake: %s' % r[:8])
        for who in RUN:
            await ev(pg, "var g=gearS();g.of=g.of||{};%s;ofApply();1" % ("g.of['%s']=1;ofWear('ryo','%s')" % (who, who) if who else "ofWear('ryo',null)"))
            await ev(pg, "W.dlg=false;1"); await pg.wait_for_timeout(300)
            pref = ('of_ryo_%s_' % who) if who else 'ryo_'
            r = await ev(pg, "(function(){var o=[];['cact','pat','gpick','gplant','ppick','cin'].forEach(function(s){var u=String(IMG['ryo_'+s]||'');if(u.indexOf('%s'+s+'.webp?v=ns2')<0&&u.indexOf('%s'+s+'.webp?v=rb1')<0)o.push(s+'='+u.slice(-34));});return o;})()" % (pref, pref))
            if r: bad('[%s] standing clips not swapped to %s*: %s' % (who or 'uniform', pref, r))
            await pg.evaluate(SAMPLER)
            seq = await ev(pg, """(function(){var o=[];['left','right','back'].forEach(function(f,fi){['stand','open','reach','pocket','lift','pull'].forEach(function(p){ wkitSetReachPose(fi==0?1:fi==1?2:3,p); var e=W.ryo.el.style; o.push([e.backgroundImage,e.backgroundSize,e.backgroundPosition,e.height]); }); });
              for(var i=1;i<=8;i++){ wkitApplyPoseImg(W.ryo,'wkitcraft_'+i); o.push([W.ryo.el.style.backgroundImage,W.ryo.el.style.backgroundPosition]); wkitApplyPoseImg(W.ryo,'wkitcraft_pot_'+i); o.push([W.ryo.el.style.backgroundImage,W.ryo.el.style.backgroundPosition]); }
              wkitClearPose(); return o;})()""")
            for e in seq:
                if pref + 'kit.webp' in e[0] and len(e) > 3 and abs(float(e[3][:-2]) - 86 * 352 / 256) > 0.6: bad('[%s] kit pose not drawn at the walk scale: %s' % (who or 'uniform', e[3]))
                if pref + 'kit.webp' not in e[0] and pref + 'craft.webp' not in e[0]: bad('[%s] pose cell not from %s sheet: %s' % (who or 'uniform', pref, e[0][:80]))
            # club chair art follows the outfit
            ck = await ev(pg, "(function(){ck2Art('ck2_ryo_sit','ryoSit');return [IMG.ck2_ryo_sit,IMG.ryo_csit,ck2SitOk()]})()")
            if not ck or ck[0] != ck[1] or not ck[2] or pref + 'csit.webp' not in (ck[0] or ''): bad('[%s] club chair sit not %scsit: %s' % (who or 'uniform', pref, ck))
            # actions both characters
            for w in ('ryo', 'aoi'):
                for act in ('eat', 'drink', 'bandage'):
                    await ev(pg, "var s=W.%s; s.walker=1; actPlay('%s',s); 1" % (w, act)); await pg.wait_for_timeout(1900); await ev(pg, "actStop(W.%s,true);1" % w)
            S = await ev(pg, "(function(){clearInterval(window.__S.iv);return window.__S.seen})()")
            for k, n in S.items():
                w, u = k.split('|', 1)
                if u in ('DATA', 'BLOB', 'NONE') or re.search(r'(^|_)(ryo|aoi)_act\.webp$', u) or u.startswith('wkit'): bad('[%s] %s drew old/embedded sheet %s (%d samples)' % (who or 'uniform', w, u, n))
            print('ok outfit', who or 'uniform', sorted(S.keys())[:12])
        if errs: bad('console/page errors: %s' % errs[:6])
        await ctx.close(); await b.close()
    srv.shutdown()
asyncio.run(main())
print('PASS' if not FAIL else 'FAILED %d' % len(FAIL)); sys.exit(1 if FAIL else 0)
