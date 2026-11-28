"""head anchor for any frame of the borrowed bully sheets: the top of the old head (non-wisp ink) + a per-rig/facing offset
measured on the walk sheet's first frame, so crouching / kneeling / rising frames get the new head in the right place."""
import numpy as np
import body as B
def top_of_head(cell, band=18):
  a = cell; op = (a[..., 3] > 90) & ~B.purple(a)
  ys = np.nonzero(op.any(1))[0]
  if not len(ys): return None
  t = ys[0]; rows = op[t:t + band]; yy, xx = np.nonzero(rows)
  return t, float(xx.mean())
def calib(walk, ANCH, rig, cw=208, ch=272, faces=('front', 'left', 'right', 'back')):
  out = {}
  for r, f in enumerate(faces):
    cell = walk[r * ch:(r + 1) * ch, 0:cw]; t, x = top_of_head(cell); ax, ay = ANCH[rig][f][:2]
    out[f] = (ax - x, ay - t)
  return out
