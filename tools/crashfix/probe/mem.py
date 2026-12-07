import os, re, time, asyncio, json
ME = os.getpid()
def _ppid(p):
    try: return int(open(f'/proc/{p}/stat').read().rsplit(')',1)[1].split()[1])
    except Exception: return -1
def desc():
    ps = [int(d) for d in os.listdir('/proc') if d.isdigit()]
    par = {p: _ppid(p) for p in ps}; out = []
    for p in ps:
        q = p; n = 0
        while q > 1 and n < 12:
            q = par.get(q, -1); n += 1
            if q == ME: out.append(p); break
    return out
def pss(p):
    try:
        for l in open(f'/proc/{p}/smaps_rollup'):
            if l.startswith('Pss:'): return int(l.split()[1]) / 1024
    except Exception: return 0
    return 0
def kind(p):
    try: c = open(f'/proc/{p}/cmdline').read()
    except Exception: return '?'
    m = re.search(r'--type=([\w-]+)', c)
    if m: return m.group(1)
    a0 = os.path.basename(c.split('\0')[0])
    if 'WPE' in a0 or 'WebKit' in a0 or 'MiniBrowser' in a0 or 'pw_run' in a0: return a0
    return 'browser' if 'chrome' in c else 'other'
def sample():
    r = {}
    for p in desc():
        k = kind(p)
        if k == 'other': continue
        r[k] = r.get(k, 0) + pss(p)
    r['total'] = sum(v for k, v in r.items())
    return {k: round(v) for k, v in r.items()}
class Sampler:
    def __init__(s): s.label = 'boot'; s.rows = []; s.on = True
    async def run(s):
        while s.on:
            r = sample(); r['t'] = round(time.time(), 1); r['label'] = s.label; s.rows.append(r)
            await asyncio.sleep(0.4)
    def peaks(s):
        out = {}
        for r in s.rows:
            l = r['label']; o = out.setdefault(l, {})
            for k, v in r.items():
                if isinstance(v, (int, float)) and k != 't': o[k] = max(o.get(k, 0), v)
        return out
def smaps_summary(match='WPEWebProcess'):
    out = {}
    hdr = re.compile(r'^[0-9a-f]+-[0-9a-f]+ ')
    for p in desc():
        try: c = open(f'/proc/{p}/cmdline').read()
        except Exception: continue
        if match not in c: continue
        cur = None
        for l in open(f'/proc/{p}/smaps'):
            if hdr.match(l):
                parts = l.split(); name = ' '.join(parts[5:]) if len(parts) > 5 else '[anon]'
                if name.startswith('/memfd:'): name = '/memfd:' + name[7:][:30]
                elif name.startswith('/') and not name.startswith('/dev/'): name = 'file:' + os.path.basename(name)[:30]
                cur = name[:40]
            elif l.startswith('Pss:') and cur is not None:
                out[cur] = out.get(cur, 0) + int(l.split()[1]) / 1024
    return sorted(((round(v), k) for k, v in out.items() if v > 3), reverse=True)[:15]
