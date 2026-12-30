import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import sys
exec(open('render_specials.py').read().split('if __name__')[0])
N = N1 + N2 + N3
os.makedirs(WD + 'frames', exist_ok=True)
for n in range(N):
    im, s = render_frame(n)
    im.convert('RGB').save(WD + f'frames/f{n:04d}.png')
print('done', N)
