import numpy as np, wave, sys, subprocess
d, n, p0 = sys.argv[1], sys.argv[2], float(sys.argv[3])
w = wave.open('%s/%s.wav' % (d, n)); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)/32767
f = np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i','/workspace/crash-fix/wt/music/%s.mp3'%n,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,'<i2').astype(np.float32)/32767
guess = None
for t in np.arange(1.0, 7.2, 0.3):
    Y = y[int(t*sr):int((t+0.25)*sr)]; g = guess if guess is not None else p0 + t
    best=(0,-1)
    for L in range(int((g-0.5)*sr), int((g+0.5)*sr), 4):
        if L<0 or L+len(Y)>len(f): continue
        F=f[L:L+len(Y)]; c=float(np.dot(Y,F)/(np.linalg.norm(Y)*np.linalg.norm(F)+1e-9))
        if c>best[1]: best=(L,c)
    pos = best[0]/sr; print('%.1f pos=%.3f off=%.3f c=%.2f' % (t, pos, pos - t, best[1]))
    guess = pos + 0.3 if best[1] > 0.5 else None
