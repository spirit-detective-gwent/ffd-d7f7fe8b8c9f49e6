import sys, os
from PIL import Image
D = sys.argv[1]; tot = 0
def ink(f):
    h = Image.open(f).convert('L').histogram(); return sum(h[:60])
for k in sys.argv[2:]:
    d = os.path.join(D, k); b0 = ink(d + '/base.png'); fs = sorted(f for f in os.listdir(d) if f[0].isdigit())
    v = [ink(os.path.join(d, f)) for f in fs]; bl = [f for f, x in zip(fs, v) if x < 0.25 * b0]; tot += len(bl)
    print(k, 'frames', len(v), 'base ink', b0, 'min', min(v), 'blank', len(bl), bl[:4])
print('RESULT ofswap', 'PASS' if tot == 0 else 'FAIL', 'blank frames', tot)
