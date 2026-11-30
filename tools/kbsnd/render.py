#!/usr/bin/env python3
"""sun1-kbsnd: offline-render each Kitsune BOY sound with the old (sun1-int) and new s2arc.js, same bus model as the game
(fx/ui 0.85 -> Hi-Fi comp -6 dB 2.5:1 -> master 0.9; the old fighter tone()/drum() went straight to the destination at 0.55).
Usage: render.py OLD_JS NEW_JS OUTDIR  -> OUTDIR/<id>_before.wav, <id>_after.wav, levels.json"""
import asyncio, json, sys, os, wave, struct
import numpy as np
from playwright.async_api import async_playwright
OLD, NEW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT, exist_ok=True)
SR = 44100
# id, label, before-js, after-js  (T(f,t,d,type,g) / D(kind,t,g) = the fighter engine's tone / drum; C(kind,t) = A.cue('hh'))
ITEMS = [
 ('ping', 'Boot ping (logo lands)', "C('ping',0)", "C('ping',0)"),
 ('select', 'Fighter select blip', "T(660,0,0.04,'square',0.04);T(660,0.18,0.04,'square',0.04)", None),
 ('fight', '"FIGHT!" call', "T(880,0,0.2,'square',0.07)", None),
 ('jump', 'Jump', "T(300,0,0.05,'triangle',0.03)", None),
 ('swing', 'Punch / kick / heavy swing (whiff)', "T(520,0,0.06,'square',0.035);T(330,0.22,0.06,'square',0.035);T(260,0.44,0.06,'square',0.035)", None),
 ('hit', 'Light hit', "D('s',0,0.3);T(230,0,0.06,'square',0.04)", None),
 ('heavy', 'Heavy hit', "D('k',0,0.5);T(280,0,0.06,'square',0.04)", None),
 ('combo', '3-hit combo', "D('s',0,0.3);T(260,0,0.05,'square',0.04);D('s',0.13,0.3);T(284,0.13,0.05,'square',0.04);D('k',0.26,0.6);T(320,0.26,0.05,'square',0.04)", None),
 ('block', 'Block', "D('s',0,0.3);T(900,0,0.04,'square',0.04)", None),
 ('special', 'Special shot / rising special', "T(400,0,0.15,'sawtooth',0.05);T(330,0.35,0.12,'sawtooth',0.05)", None),
 ('grab', 'Grab + throw landing', "T(160,0,0.2,'sawtooth',0.06);T(700,0.3,0.06,'square',0.04);D('k',0.45,0.6)", None),
 ('counter', 'Counter (HONOR! / IAI!) + armor', "T(1200,0,0.08,'square',0.05);T(1400,0.22,0.06,'square',0.05);T(140,0.44,0.06,'square',0.04)", None),
 ('super', 'SUPER', "D('k',0,0.6);T(220,0,0.5,'sawtooth',0.08);T(440,0.2,0.5,'square',0.07)", None),
 ('ko', 'K.O.', "D('k',0,0.5);T(300,0,0.06,'square',0.04);D('k',0,0.7);D('k',0.2,0.6)", None),
 ('win', 'Win jingle', "C('win',0)", "C('win',0)"),
 ('lose', 'Lose jingle', "C('lose',0)", "C('lose',0)"),
 ('done', 'Done button', "", "C('done',0)"),
 ('again', 'Again button', "", "C('again',0)"),
 ('off', 'Shut off (Leave)', "", "C('off',0)"),
 ('forfeit', 'Shut off with a bet (Forfeit)', "", "C('forfeit',0)"),
]
PAGE = """<!doctype html><html><body><script>
window.render = async function(src, code, newv, dur){
  const c = new OfflineAudioContext(2, Math.round(%d*dur), %d);
  const comp = c.createDynamicsCompressor(); comp.threshold.value=-6; comp.knee.value=10; comp.ratio.value=2.5; comp.attack.value=0.008; comp.release.value=0.14;
  const master = c.createGain(); master.gain.value = 0.9; comp.connect(master); master.connect(c.destination);
  const fx = c.createGain(); fx.gain.value = 0.85; fx.connect(comp); const ui = c.createGain(); ui.gain.value = 0.85; ui.connect(comp);
  window.AUDIO = { st: { ctx: c, fx: fx, ui: ui, master: master, sfxOn: true, sfxVol: 1 } };
  window.FFF_S2ARC = undefined; (0, eval)(src); const A = window.FFF_S2ARC;
  const o = 0.05; const T = (f,t,d,ty,g)=> (newv? A.hhTone : A.tone)(f,o+t,d,ty,g); const D=(k,t,g)=>(newv? A.hhDrum : A.drum)(k,o+t,g);
  const C=(k,t)=>A.cue('hh',k,o+t-0.02);
  eval(code);
  const b = await c.startRendering(); return [Array.from(b.getChannelData(0)), Array.from(b.getChannelData(1))];
};
</script></body></html>""" % (SR, SR)
def wav(path, L):
    a = np.clip(np.array(L), -1, 1); d = (a * 32767).astype('<i2').tobytes()
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d)
def lv(a):
    a = np.array(a); pk = float(np.max(np.abs(a))) if len(a) else 0
    # loudness proxy: RMS over the loudest 100 ms window
    win = int(SR * 0.1); sq = np.convolve(a * a, np.ones(win) / win, 'valid') if len(a) > win else a * a
    rm = float(np.sqrt(np.max(sq))) if len(sq) else 0
    db = lambda x: round(20 * np.log10(x), 1) if x > 1e-6 else None
    return {'peak_db': db(pk), 'rms100_db': db(rm)}
async def main():
    srcO, srcN = open(OLD).read(), open(NEW).read(); res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(); await pg.set_content(PAGE)
        for iid, lab, bj, aj in ITEMS:
            aj = bj if aj is None else aj; dur = 1.9
            for tag, src, code, nv in (('before', srcO, bj, False), ('after', srcN, aj, True)):
                ch = await pg.evaluate("([s,c,n,d])=>render(s,c,n,d)", [src, code, nv, dur]); m = ch[0]
                wav(f'{OUT}/{iid}_{tag}.wav', m); res.setdefault(iid, {'label': lab})[tag] = lv(m)
            print(iid, res[iid], flush=True)
        await b.close()
    # reference: the game's own ui_sel / hit samples at gain 1 through the same fx model (0.85*0.9, comp mostly idle)
    json.dump(res, open(f'{OUT}/levels.json', 'w'), indent=1)
asyncio.run(main())
