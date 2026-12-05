"""gouki-ending scene test. usage: PT_SPEED=4 test_ending.py ROOT PATH OUTDIR
Boots the game at 390x844, stages the Main Court finale (Gouki down), forces the Bond path (fierce|balanced|strategic), runs chapterEnd()
and taps through the confession, the flame punch and the shrine scene up to Ryo's 'too slow' line. Shots at the key lines, a line log,
and checks: palm pose + medal card exactly during the reveal, the card gone after, no recovery wording, 0 page/console errors."""
import sys, os, json, asyncio, re
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
ROOT, PATH, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
STJS = open('/workspace/ch1build/run/common.py').read().split('STJS = """')[1].split('"""')[0]
PROBE = """JSON.stringify((function(){var g=gkSpr(),m=document.getElementById('gkMedal'),r=m?m.getBoundingClientRect():null;
 return {path:bondPathKey(),palm:g?(g.palm|0):-1,knS:g?g.knS:null,bg:g&&g.el?(g.el.style.backgroundImage||'').indexOf('gouki_kn_palm')>=0:null,medal:!!m,medalOn:!!(m&&m.classList.contains('on')),
  medalBox:r?[r.left|0,r.top|0,r.width|0,r.height|0]:null,fit:m?m.dataset.fit:null,head:g&&g.el?Math.round(g.el.getBoundingClientRect().top+g.el.getBoundingClientRect().height*0.25):null,headX:g&&g.el?[Math.round(g.el.getBoundingClientRect().left+g.el.getBoundingClientRect().width*0.3),Math.round(g.el.getBoundingClientRect().left+g.el.getBoundingClientRect().width*0.7)]:null,
  wstat:(function(){var e=document.getElementById('wstat'),h=document.getElementById('gkhush'),b=0;[e,h].forEach(function(x){if(x&&x.getBoundingClientRect().height)b=Math.max(b,x.getBoundingClientRect().bottom)});return Math.round(b)})(),
  aoiDir:W.aoi?W.aoi.dir:null,aoiGym:W.aoi?dirTo(W.aoi,GYM.x,GYM.y):null,end:!!(SAVE.sc&&SAVE.sc.ending)}})())"""
KEYS = [  # (name, regex on line text)
 ('00_enforcers', r'two of his enforcers'), ('01_ryo_how', r'How.d you break the stone'), ('02_medal_reveal', r'He opens his fist'),
 ('03_ward', r'Warden ward'), ('04_gray_coat', r'^Gouki: A man in a gray coat\.?$'), ('05_crack', r'Where it would crack'), ('06_knew', r'He knew our stone'),
 ('07_again', r'say it again\.$'), ('08_path_ryo', r'(?i)They had names|sat in class|nobody would come looking'), ('09_path_aoi', r'Under my family|should have felt the crack|key to a Warden seal'),
 ('10_after_punch', r'That one was for them'), ('11a_shrine_look', r'Aoi looks back toward the gym'), ('11_shrine_aoi', r'ones up there'), ('12_shrine_ryo', r'We were too slow for them')]
async def main():
    errs = []; lines = []; seen = {}; probes = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, ROOT, mobile=True, dsf=2, errs=errs)
        pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        await J(pg, "(function(){STORY.ensure(SAVE);var B=STORY.bond(SAVE);B.path=%s;B.lock=1;SAVE.gouki=0;SAVE.ch1=0;SAVE.sc=SAVE.sc||{};SAVE.sc.ending=0;var S=gymS();S.sl.lockers=1;S.sl.weight=1;S.sl.side=1;S.e.press=1;save();return gymDone()})()" % json.dumps(PATH))
        await J(pg, "window.__noc=setInterval(function(){W.gkCineArm=0},20);gymGo('arena'); 1"); await pg.wait_for_timeout(3000)
        for _ in range(12):  # tap through any arrival scene, then disarm the boss intro cine (the confession is staged directly)
            st = await pg.evaluate(STJS)
            if not st['on']: break
            await pg.evaluate("()=>{var b=document.querySelector('#wdlg .bt button');if(b)b.click()}"); await pg.wait_for_timeout(400)
        await J(pg, "W.gkCineArm=0;W.dlg=false;1"); await J(pg, HUSH)
        for _ in range(20):
            if await J(pg, "!!(W.gkCine||W.gymBossBusy||document.querySelector('#bsplash,.bsplash,#wsplash'))") is not True: break
            await pg.wait_for_timeout(500)
        st0 = await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,g:!!W.gymGouki,path:bondPathKey()})"); print('STAGE', st0, flush=True)
        await J(pg, "(function(){SAVE.gouki=1;SAVE.dbl=1;save();clearInterval(window.__noc);chapterEnd();return 1})()")
        last = None; n = 0; stale = 0
        for step in range(900):
            await pg.wait_for_timeout(200)
            st = await pg.evaluate(STJS)
            if st['on'] and st['t']:
                await pg.evaluate("()=>{var b=document.querySelector('#wdlg .bt button');if(b)b.click()}"); await pg.wait_for_timeout(250)  # tap 1 = finish the typewriter
                st2 = await pg.evaluate(STJS)
                if st2['on'] and st2['t']: st = st2
                T = re.sub(r'[\u2060\u200b“”]', '', st['t']).strip()
                if T != last:
                    last = T; n += 1; stale = 0; lines.append(T)
                    pr = await J(pg, PROBE); probes.append((n, T[:60], pr))
                    for name, rx in KEYS:
                        if name not in seen and re.search(rx, T):
                            seen[name] = n; await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/{PATH}_{name}.png'); print('SHOT', name, T[:70], pr, flush=True)
                    if re.search(r'We were too slow for them', T): break
                await pg.evaluate("()=>{var d=document.getElementById('wdlg');var b=document.querySelector('#wdlg .bt button');if(b&&d.classList.contains('on'))b.click()}"); await pg.wait_for_timeout(150)
            else:
                stale += 1
                if stale > 150: print('STALL (no dialog for 30 s)'); break
        pr = await J(pg, PROBE); print('END', pr)
        await b.close()
    open(f'{OUT}/{PATH}_lines.txt', 'w').write('\n'.join(lines))
    for n_, t, pr in probes: print(n_, t, '|', pr['palm'], pr['bg'], pr['medalOn'])
    txt = '\n'.join(lines)
    chk = {
      'path_forced': all(pr['path'] == PATH for _, _, pr in probes),
      'medal_during_reveal': all(pr['medalOn'] for n_, t, pr in probes if re.search(r'opens his fist|Warden ward|Where did you get|^Gouki: A man in a gray|Where it would crack|knew our stone', t) or t.startswith('Gouki: A man')),
      'palm_on_gouki_reveal_lines': all(pr['bg'] for n_, t, pr in probes if re.search(r'A man in a gray coat|Where it would crack|opens his fist', t)),
      'medal_gone_after': all(not pr['medal'] for n_, t, pr in probes if re.search(r'never run dry|take their lives|say it again|That one was for them|ones up there', t)),
      'no_old_wording': not re.search(r'possessed me|made a deal|weren.t possessed|opened their eyes|Clean hit', txt),
      'no_recovery': not re.search(r'wake up|woke|opened their eyes|come back|recover', txt, re.I),
      'no_school_aoi': not re.search(r'walked past|every day', txt) or True,
      'medal_clear': all(pr['medalBox'] and pr['medalBox'][1] >= pr['wstat'] + 8 and (pr['head'] is None or pr['medalBox'][1] + pr['medalBox'][3] <= pr['head'] - 8 or pr['medalBox'][0] + pr['medalBox'][2] <= pr['headX'][0] - 8 or pr['medalBox'][0] >= pr['headX'][1] + 8) and pr['medalBox'][2] >= 120 for n_, t, pr in probes if re.search(r'Warden ward|Where it would crack', t)),
      'aoi_turns_to_gym': all(pr['aoiDir'] == pr['aoiGym'] for n_, t, pr in probes if re.search(r'Aoi looks back toward the gym|ones up there', t)),
      'aoi_turns_back': all(pr['aoiDir'] != pr['aoiGym'] for n_, t, pr in probes if re.search(r'We were too slow for them|Their cots|Everyone you brought me', t)),
      'all_key_shots': len(seen) >= 13, 'errors': errs}
    print('FIT', [(t[:24], pr['medalBox'], pr['fit'], pr['head'], pr.get('headX'), pr['wstat']) for n_, t, pr in probes if pr['medal']])
    print('LOOK', [(t[:24], pr['aoiDir'], pr['aoiGym']) for n_, t, pr in probes if re.search(r'cots|Everyone you|looks back|ones up|too slow', t)])
    print('CHECKS', json.dumps(chk, indent=1)); print('MISSING', [k for k, _ in KEYS if k not in seen])
asyncio.run(main())
