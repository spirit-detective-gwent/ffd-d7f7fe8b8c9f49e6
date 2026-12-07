import numpy as np, wave, json, sys, subprocess, re
src = open('/workspace/crash-fix/wt/index.html', encoding='utf-8').read()
m = re.search(r'var LOOP = \{([^}]*)\}', src); LOOP = {k: json.loads(v) for k, v in re.findall(r'(\w+): (\[[^\]]*\]|1)', m.group(1))}
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32767, w.getframerate()
res = {}
for d in sys.argv[2:]:
  for n in sys.argv[1].split(','):
    y, sr = rd('%s/%s.wav' % (d, n))
    f = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', '/workspace/crash-fix/wt/music/%s.mp3' % n, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True).stdout, '<i2').astype(np.float32) / 32767
    lp = LOOP[n]; dur = len(f) / sr
    s0, e0 = (lp if isinstance(lp, list) else [0, dur - 0.03])
    def where(t1, t2, guess):
        Y = y[int(t1*sr):int(t2*sr)]; best = None
        for L in range(int((guess-0.4)*sr), int((guess+0.4)*sr), 4):
            if L < 0 or L + len(Y) > len(f): continue
            F = f[L:L+len(Y)]; c = float(np.dot(Y, F) / (np.linalg.norm(Y)*np.linalg.norm(F)+1e-9))
            if best is None or c > best[1]: best = (L, c)
        L, c = best; L2 = L
        for k in range(L-4, L+5):  # refine
            F = f[k:k+len(Y)]; cc = float(np.dot(Y, F) / (np.linalg.norm(Y)*np.linalg.norm(F)+1e-9))
            if cc > c: L2, c = k, cc
        return L2 / sr, c
    # recording: track starts 0.8 s after rec start at position e0-3 (sync)
    p1, c1 = where(2.0, 3.0, e0 - 3 + 1.2)
    p3, c3 = where(4.6, 5.6, s0 + (4.6 - 2.0) - (e0 - p1))
    exp = p1 + (4.6 - 2.0) - (e0 - s0)
    res['%s:%s' % (d, n)] = {'pre_pos': round(p1, 4), 'pre_c': round(c1, 3), 'post_c': round(c3, 3), 'seam_err_ms': round((p3 - exp) * 1000, 1)}
    print(d, n, res['%s:%s' % (d, n)])
json.dump(res, open(sys.argv[2]+'/seamself.json', 'w'), indent=1)
