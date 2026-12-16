"""crop.py: per-frame close-up boxes for an amrec.py capture. bbs[i] = [x, y, w, h, kind] in screen px: kind 2 = the painted pixels of the move canvas
(canvas.td3), 1 = the canvas box, 0 = the two sprites. The close-up is a fixed-size box (the biggest painted pair x 1.15, aspect 1.3:1) centred on the
painted pair (smoothed), held at the first / last painted centre before and after the move. boxes(L) -> [(x0,y0,x1,y1)]."""
def boxes(L, zoom=1.0):
    bbs = L.get('bbs') or []; n = L['frames']; bbs = [None] * (n - len(bbs)) + bbs
    pt = [b for b in bbs if b and b[4] == 2]
    if not pt: return [(60, 300, 330, 508)] * n
    ws = sorted(b[2] for b in pt); hs = sorted(b[3] for b in pt)
    w = max(ws[int(len(ws) * 0.9)] * 1.15, hs[int(len(hs) * 0.9)] * 1.15 * 1.3) / zoom; h = w / 1.3
    cen = []; cur = None
    for b in bbs:
        if b and b[4] == 2: cur = (b[0] + b[2] / 2, b[1] + b[3] - h * 0.5 + h * 0.06 if b[3] < h * 0.88 else b[1] + b[3] / 2)
        cen.append(cur)
    f0 = next(c for c in cen if c); cen = [c or None for c in cen]
    last = f0; out = []
    for c in cen:
        if c: last = c
        out.append(last)
    sm = []
    for i in range(n):
        a = out[max(0, i - 3):i + 4]; sm.append((sum(p[0] for p in a) / len(a), sum(p[1] for p in a) / len(a)))
    return [(int(cx - w / 2), int(cy - h / 2), int(cx + w / 2), int(cy + h / 2)) for cx, cy in sm]
def trim(L, tail=0.8):
    bbs = L.get('bbs') or []; off = L['frames'] - len(bbs); last = max([i for i, b in enumerate(bbs) if b and (b[0][4] if isinstance(b[0], (list, tuple)) else b[4])] or [len(bbs) - 1]) + off
    return min(L['frames'] - 1, last + int(tail * L['fps']))

def static_box(Ls, rng=None, margin=18, aspect=1.3):
    """one fixed close-up box for every frame (no zoom jumps, both figures always inside): per frame, the union of the painted move canvas
    pixels (kind 2) and the two sprites (kind 0); over the frames in rng (strike..settle), the 3rd..97th percentile edges (a full-screen flash
    frame cannot blow it up), plus a margin, widened to the aspect."""
    X0 = []; Y0 = []; X1 = []; Y1 = []
    for L in Ls:
        bbs = L.get('bbs') or []; off = L['frames'] - len(bbs)
        for i, b in enumerate(bbs):
            fi = i + off
            if rng and not (rng[0] <= fi <= rng[1]): continue
            bl = b if (b and isinstance(b[0], (list, tuple))) else [b]
            for q in bl:
                if q and q[4] in (0, 2) and 4 < q[2] < 600 and 4 < q[3] < 500: X0.append(q[0]); Y0.append(q[1]); X1.append(q[0] + q[2]); Y1.append(q[1] + q[3])
    if not X0: return (60, 300, 330, 508)
    pc = lambda a, p: sorted(a)[min(len(a) - 1, int(len(a) * p))]
    x0, y0, x1, y1 = pc(X0, 0.03) - margin, pc(Y0, 0.03) - margin, pc(X1, 0.97) + margin, pc(Y1, 0.97) + margin * 0.6
    w, h = x1 - x0, y1 - y0
    if w / h < aspect: d = (h * aspect - w) / 2; x0 -= d; x1 += d
    else: d = (w / aspect - h); y0 -= d * 0.8; y1 += d * 0.2
    return (int(x0), int(y0), int(x1), int(y1))

def follow_box(Ls, n, margin=16, aspect=1.3):
    """sheet tiles: one fixed SIZE (same scale in every tile) that follows the two figures per frame, so a camera pan or a long flight
    cannot shrink them to specks. per frame: union of kind 0/2 boxes over both clips; size = the widest union + margin."""
    U = []
    for i in range(n):
        xs = []
        for L in Ls:
            bbs = L.get('bbs') or []; off = L['frames'] - len(bbs); j = i - off
            if 0 <= j < len(bbs) and bbs[j]:
                b = bbs[j]; bl = b if isinstance(b[0], (list, tuple)) else [b]
                xs += [q for q in bl if q and q[4] in (0, 2) and 4 < q[2] < 600 and 4 < q[3] < 500]
        U.append((min(q[0] for q in xs), min(q[1] for q in xs), max(q[0] + q[2] for q in xs), max(q[1] + q[3] for q in xs)) if xs else None)
    V = [u for u in U if u]
    if not V: return [(60, 300, 330, 508)] * n
    ws = sorted(u[2] - u[0] for u in V); hs = sorted(u[3] - u[1] for u in V)
    w = ws[-1] + 2 * margin; h = hs[-1] + 1.6 * margin
    if w / h < aspect: w = h * aspect
    else: h = w / aspect
    out = []; last = V[0]
    for u in U:
        if u: last = u
        cx = (last[0] + last[2]) / 2; cy = (last[1] + last[3]) / 2 + 0.2 * margin
        out.append((int(cx - w / 2), int(cy - h / 2), int(cx + w / 2), int(cy + h / 2)))
    return out
