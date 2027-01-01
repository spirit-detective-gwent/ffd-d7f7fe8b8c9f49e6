#!/usr/bin/env python3
import sys
import argparse
import math
import tempfile
import json, http.server, os, socketserver, subprocess, threading, time
from playwright.sync_api import sync_playwright

from pathlib import Path
ROOT = str(Path(__file__).resolve().parents[1])
OUT_DIR = os.environ.get('WIN_GAP_OUT', os.path.join(tempfile.gettempdir(), 'fff-win-gap'))
os.makedirs(OUT_DIR, exist_ok=True)

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)
    def log_message(self, format, *args):
        pass

def start_server():
    httpd = socketserver.TCPServer(('127.0.0.1', 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port

def capture(page, port, branch, side, extra=False):
    hero = 'ryo'
    grade = 'A'
    page.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
    page.wait_for_function('() => !!(window.WORLD_API && window.FFF_U1_WIN && window.FFF_U1_WBRIDGE && window.FFF_U1_BBRIDGE && window.AUDIO)', timeout=25000)
    page.mouse.click(195, 420)
    time.sleep(0.35)
    setup = page.evaluate('''([branch, hero, grade, side, extra]) => {
        window.FFF_U1_WIN_FORCE_BRANCH = branch;
        window.FFF_GRADE = grade;
        window.FFF_U1_WIN_PAIR = (hero === 'aoi') ? 14 : 1;
        if (window.AUDIO && AUDIO.st && AUDIO.st.ctx && AUDIO.st.ctx.state === 'suspended') AUDIO.st.ctx.resume();
        if (window.FFF_U1_GRADE && FFF_U1_GRADE.preload) FFF_U1_GRADE.preload();
        var SV = WORLD_API.saveX();
        SV.intro = 1; SV.chapter = 1; SV.act = hero;
        SV.hp = 30; SV.sp = 10; SV.items = 18; SV.ess = 6; SV.fights = 3;
        SV.sc = SV.sc || {}; SV.sc.why = 1; SV.sc.intro = 1;
        WORLD_API.enter(true);
        document.querySelectorAll('.fff-silintro, #wcrawl').forEach(e => e.remove());
        SV.hp = 30; SV.sp = 10; SV.items = 18; SV.ess = 6; SV.fights = 3;
        SV.sc = SV.sc || {}; SV.sc.why = 1; SV.sc.intro = 1;
        var WB = window.FFF_U1_WBRIDGE, W = WB.W;
        W.ryo.x = 1440; W.ryo.y = 3880;
        if (W.aoi) { W.aoi.x = 1396; W.aoi.y = 3886; }
        if (extra) {
            W.ryo.y -= 690;
            if (W.aoi) W.aoi.y -= 690;
            WB.camera(true);
        }
        WB.place(W.ryo, 0); if (W.aoi) WB.place(W.aoi, 0);
        WB.camera(true); WB.hud();
        W.foes = [{ id: 'bully1', s: { x: side === 'left' ? 1335 : 1500, y: W.ryo.y - 8, flip: true, el: { remove: function(){} } }, tx: 716, ty: 524, fa: 0 }];
        WORLD_API.fightX(['bully1'], { flv: 1, place: extra ? 'Front Gate Road' : 'Front Gate' });
        return { ok: true, act: SV.act };
    }''', [branch, hero, grade, side, extra])
    print('Setup:', setup)
    # Wait for opening mulligan/focus if any, then wait for attack card in hand
    time.sleep(2.5)
    # Dismiss any opening swap/focus prompt if present
    page.evaluate('''() => {
        var btns = document.querySelectorAll('#mull button, .mull button, #opnHr button, #swpDone');
        btns.forEach(b => { if (b.offsetParent !== null) b.click(); });
    }''')
    page.locator('#hand .card.t-atk').first.wait_for(state='visible', timeout=20000)
    time.sleep(0.6)
    # Near-win setup: set enemy HP to 1 and guard to 0
    pre = page.evaluate('''() => {
        var st = FFF_U1_BBRIDGE.ST, b = st.b;
        b.s[1].hp = 1; b.s[1].guard = 0;
        if (b.grp) b.grp.forEach(g => { g.hp = 1; g.guard = 0; });
        if (window.FFF_UI && FFF_UI.render) FFF_UI.render(false);
        return { hero: b.s[0].ch, foe: b.s[1].ch, hp: b.s[1].hp };
    }''')
    print('Pre-blow:', pre)

    page.locator('#hand .card.t-atk').first.tap(timeout=8000)
    time.sleep(0.45)
    page.locator('#preview.live').tap(timeout=8000)
    info_js = r'''() => {
      var WB=FFF_U1_WBRIDGE, W=WB.W;
      function rect(e){if(!e)return null;var r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(v=>Math.round(v*10)/10);}
      var a=WB.actorSp('ryo'), b=WB.actorSp('aoi');
      var le=document.querySelector('.wlie');
      var bub=document.querySelector('#wcomment.u1winbub');
      var shadows=Array.from(document.querySelectorAll('.wliesh'));
      var actual=null;
          if(le){
            var am=/translate3d\(([\-\d.]+)px,\s*([\-\d.]+)px/.exec(le.style.transform);
            if(am){
              var aw=parseFloat(le.style.width),ah=parseFloat(le.style.height);
              actual=[parseFloat(am[1])+aw/2,parseFloat(am[2])+ah*(109/112)];
            }
          }
          var samples=[];
      if(le){
        var m=/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(le.style.transform);
        if(m){
          var lx=parseFloat(m[1]),ly=parseFloat(m[2]),lw=parseFloat(le.style.width),lh=parseFloat(le.style.height);
          for(var i=-2;i<=2;i++)for(var j=0;j<=2;j++)samples.push(WB.floorFree(lx+lw/2+i*lw*.21,ly+lh+1-lh*j*.35));
        }
      }
      return {active:!!(window.FFF_U1_WIN&&FFF_U1_WIN.state().active),
        ryo:a?{xy:[a.x,a.y],rect:rect(a.el),bg:(a.el.style.backgroundImage||'').split('/').pop(),pos:a.el.style.backgroundPosition}:null,
        aoi:b?{xy:[b.x,b.y],rect:rect(b.el),bg:(b.el.style.backgroundImage||'').split('/').pop()}:null,
        lie:le?{rect:rect(le),transform:le.style.transform,z:le.style.zIndex,attached:le.isConnected,data:Object.assign({},le.dataset)}:null,
        shadows:shadows.map(e=>({rect:rect(e),transform:e.style.transform})),
        bubble:bub?{rect:rect(bub),name:bub.querySelector('.name')?.textContent,text:bub.querySelector('.line')?.textContent}:null,
        actual:actual,floor:samples,cam:[W.cam.x,W.cam.y,W.S,W.vw,W.vh]};
    }'''
    t_start=time.time()
    first=None
    grabbed={}
    name=f'{branch}_{side}' + ('_north' if extra else '')
    while time.time()-t_start<45:
        d=page.evaluate(info_js)
        if d['active'] and d['lie']:
            if first is None: first=time.time()
            elapsed=time.time()-first
            key=None
            if branch=='voiced':
                if d['bubble'] and d['bubble']['name'] not in ('RYO','AOI') and 'enemy' not in grabbed:
                    time.sleep(.35)
                    key='enemy'
                elif 'enemy' in grabbed and 'hero' not in grabbed and d['bubble'] and d['bubble']['name'] in ('RYO','AOI'):
                    time.sleep(.2)
                    key='hero'
                elif elapsed>8.0 and 'late' not in grabbed and not grabbed:
                    key='late'
            else:
                if elapsed>.25 and 'silent' not in grabbed:
                    key='silent'
            if key:
                d=page.evaluate(info_js)
                path=os.path.join(OUT_DIR, f'{name}_{key}.png')
                page.screenshot(path=path)
                d['path']=path
                d['branch']=branch
                grabbed[key]=d
                print(name,key,'captured',flush=True)
                if branch=='silent' or key in ('hero','late'):
                    break
        elif first is not None:
            break
        time.sleep(.08)
    if not grabbed:
        page.screenshot(path=os.path.join(OUT_DIR, f'{name}_failed.png'))
        print('FAILED',name,json.dumps(page.evaluate(info_js)),flush=True)
    with open(os.path.join(OUT_DIR, f'{name}.json'),'w') as f: json.dump(grabbed,f,indent=2)
    return grabbed


MIN_GAP = 360.0  # world units

def check_win(name, d):
    problems = []
    if not d.get('lie') or not d.get('ryo') or not d.get('actual'):
        raise AssertionError(f'{name}: no defeated enemy or Ryo captured')
    ryo = d['ryo']['xy']
    enemy = d['actual']
    vertical = ryo[1] - enemy[1]
    distance = math.hypot(ryo[0] - enemy[0], vertical)
    if vertical < MIN_GAP - 0.2 or distance < MIN_GAP - 0.2:
        problems.append(f'enemy is too close or not ahead: vertical {vertical:.1f}, distance {distance:.1f}, minimum {MIN_GAP:.0f} world units')
    if not d.get('floor') or not all(d['floor']):
        problems.append('enemy is not entirely on walkable floor')
    if d['lie'].get('data', {}).get('winOpen') != '1':
        problems.append('placement did not find an open floor spot')
    if len(d.get('shadows', [])) < 2:
        problems.append('enemy shadows are missing')
    for key in ('ryo', 'aoi', 'lie', 'bubble'):
        item = d.get(key)
        if key == 'bubble' and not item and d.get('branch') != 'silent':
            problems.append('speech bubble is missing')
        if item:
            x, y, w, h = item['rect']
            if x < -1 or y < -1 or x+w > 391 or y+h > 845:
                problems.append(f'{key} is outside the screen: {item["rect"]}')
    for sh in d.get('shadows', []):
        x, y, w, h = sh['rect']
        if x < -1 or y < -1 or x+w > 391 or y+h > 845:
            problems.append(f'enemy shadow is outside the screen: {sh["rect"]}')
        lx, ly = d['lie']['rect'][:2]
        if abs(x-lx) > 4 or abs(y-ly) > 20:
            problems.append('enemy shadow does not follow the enemy')
    if d.get('branch') == 'silent' and d.get('bubble'):
        problems.append('silent win displayed a speech bubble')
    if d.get('bubble'):
        bx, by, bw, bh = d['bubble']['rect']
        speaker = {'RYO': 'ryo', 'AOI': 'aoi'}.get(d['bubble'].get('name'), 'lie')
        target = d.get(speaker)
        if not target:
            problems.append('speech bubble speaker is missing')
        else:
            lx, ly, lw, lh = target['rect']
            if not (bx <= lx+lw and bx+bw >= lx and 0 <= ly-(by+bh) <= 50 and (speaker != 'lie' or ly-(by+bh) <= 40)):
                problems.append('speech bubble is not directly above its speaker')
    if problems:
        raise AssertionError(name + ': ' + '; '.join(problems))
    return vertical, distance


def self_test():
    base = {
        'ryo': {'xy': [100, 800], 'rect': [150, 600, 50, 80]},
        'aoi': None,
        'actual': [100, 440],
        'lie': {'rect': [140, 280, 100, 35], 'data': {'winOpen': '1'}},
        'floor': [True],
        'shadows': [
            {'rect': [140, 281, 100, 28]},
            {'rect': [140, 282, 100, 22]}],
        'bubble': {'rect': [80, 210, 230, 55]},
    }
    check_win('valid fixture', base)
    bad = json.loads(json.dumps(base))
    bad['actual'][1] = 441
    try:
        check_win('short gap fixture', bad)
    except AssertionError:
        print('Self-test passed: a gap below 360 world units fails.')
        return
    raise AssertionError('Self-test failed: short gap was accepted')


def main():
    ap = argparse.ArgumentParser(description='Check enemy distance in real Chapter 1 wins.')
    ap.add_argument('--self-test', action='store_true')
    ap.add_argument('--case', choices=['silent-left', 'silent-right', 'voiced-left', 'voiced-right', 'north'])
    args = ap.parse_args()
    self_test()
    if args.self_test:
        return
    cases = {
        'silent-left': ('silent', 'left', False),
        'silent-right': ('silent', 'right', False),
        'voiced-left': ('voiced', 'left', False),
        'voiced-right': ('voiced', 'right', False),
        'north': ('voiced', 'right', True),
    }
    selected = [args.case] if args.case else list(cases)
    httpd, port = start_server()
    failures = []
    executable = os.environ.get('CHROME_PATH')
    if not executable and os.path.exists('/opt/google/chrome-159/chrome'):
        executable = '/opt/google/chrome-159/chrome'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=executable,
                args=['--autoplay-policy=no-user-gesture-required', '--disable-gpu-sandbox', '--no-sandbox'])
            try:
                for case in selected:
                    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True)
                    page = ctx.new_page()
                    errors = []
                    page.on('pageerror', lambda e: errors.append(str(e)))
                    try:
                        grabbed = capture(page, port, *cases[case])
                        if not grabbed:
                            raise AssertionError('no win still captured')
                        if cases[case][0] == 'voiced' and not ('enemy' in grabbed and 'hero' in grabbed):
                            raise AssertionError('voiced win did not show both enemy and hero bubbles')
                        for d in grabbed.values():
                            vertical, distance = check_win(case, d)
                            print(f'PASS {case}: {vertical:.1f} world units ahead, distance {distance:.1f}', flush=True)
                        if errors:
                            raise AssertionError('page errors: ' + '; '.join(errors[:5]))
                    except Exception as e:
                        failures.append(f'{case}: {e}')
                        print(f'FAIL {case}: {e}', file=sys.stderr, flush=True)
                    finally:
                        ctx.close()
            finally:
                browser.close()
    finally:
        httpd.shutdown()
    if failures:
        print('\n'.join(failures), file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()
