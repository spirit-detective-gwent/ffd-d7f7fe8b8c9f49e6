import sys, json
cur = None
for line in open(sys.argv[1]):
    line = line.rstrip()
    if line.startswith('=='): cur = line; print(line)
    elif line.startswith('RESULT'):
        r = json.loads(line[7:]); m = r.get('match', {})
        if 'busy' in m: print(f"  hh {m['fps']}/{m['busy']}  sf {r['superfull']['fps']}/{r['superfull']['busy']}  errs={r.get('errs')}")
        elif 'cpu_busy_pct' in m:
            s = r.get('match_superfull') or {}; print(f"  cab {m['fps']}/{m['cpu_busy_pct']}  sf {s.get('fps')}/{s.get('cpu_busy_pct')}  errs={r.get('errs')}")
