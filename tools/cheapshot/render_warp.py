#!/workspace/pwenv/bin/python3
"""render_warp.py OUT.wav LEN_S REL_S: the game's steady phaser (csc_warp.js: CueEngine2 + the steady05 spec) rendered offline in Chromium, started at 0 for a window of LEN_S seconds and
released (0.3 s roll-off + tap tail) at REL_S. Used by enc.py to mux the Cheap Shot 'available' cue into the preview clips."""
import sys, os, wave, struct
from playwright.sync_api import sync_playwright
out, ln, rel = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'csc_warp.js')).read()
i = src.index('(function (root) {'); j = src.index('})(typeof window'); j = src.index('\n', j) + 1; k = src.index('var WARPS = '); k2 = src.index('\n', k)
js = src[i:j] + src[k:k2]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto('about:blank'); pg.add_script_tag(content=js)
    a = pg.evaluate("""async ([rel, len]) => { const sr = 44100, ctx = new OfflineAudioContext(1, Math.round(sr * (Math.max(len, rel) + 1.2)), sr), bus = ctx.createGain(); bus.connect(ctx.destination);
      const h = CueEngine2.play(ctx, bus, WARPS[0], 0.005, 1, { len: len }); h.release(rel); const r = await ctx.startRendering(); return Array.from(r.getChannelData(0)); }""", [rel, ln]); b.close()
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32767)) for x in a)); w.close(); print('warp', out, len(a) / 44100)
