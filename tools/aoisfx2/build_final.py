"""Final in-game files for Erik's picks (t1277u): set B double/triple re-spaced to the close-up's real cut times
(double/triple shots hit at 270 / 530 / 820 ms -> onsets 0.01 / 0.27 / 0.56 s; first cut still 0.01 s in, so COMBO_LEAD_AOI = 0.02 holds),
and power E (same render as the audition). Mono 44.1 kHz, 96 kbps."""
import sys, subprocess; sys.path.insert(0, '/workspace/aoi-sfx/tools')
src = open('/workspace/aoi-sfx/tools/build.py').read()
src = src.replace("ONS = [0.01, 0.21, 0.41]", "ONS = [0.01, 0.27, 0.56]")
src = src.replace("OUT = '/workspace/aoi-sfx'", "")
import render; render.OUT = '/workspace/aoi-sfx/final'; render.W = '/workspace/aoi-sfx/work'
# only what we need: run the definitions, then render B and E
head = src.split("# ---------- double / triple options ----------")[0]
head = head.replace("save('00_current_first', first)", "").replace("save('01_current_double', S['combo2_aoi'] * .97)", "").replace("save('02_current_triple', S['combo3_aoi'] * 1.13)", "").replace("save('03_current_power', cur_pow)", "")
g = {}; exec(head, g)
body = src.split("# ---------- double / triple options ----------")[1].split("DT = {")[0]
exec(body, g)
pw = src.split("# ---------- power options")[1].split("PW = {")[0]; exec("IMP = 0.35\n" + pw.split('\n', 1)[1], g)
from render import level, fade_tail, SR
import numpy as np, wave
def enc(name, x):
    x = fade_tail(x); p = f'/workspace/aoi-sfx/work/final_{name}.wav'
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', '44100', '-b:a', '96k', f'/workspace/aoi-sfx/final/{name}.mp3'], check=True)
enc('combo2_aoi_B', level(g['combo'](2, g['hB']), g['REFL']))
enc('combo3_aoi_B', level(g['combo'](3, g['hB']), g['REFL']))
enc('pow_aoi_E', level(g['pE'](), g['REFL'] + 1.5))
print('ok')
