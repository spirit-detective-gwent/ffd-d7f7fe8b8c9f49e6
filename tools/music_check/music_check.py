"""CH2-PLAYTEST-FIX #1 static music-level check (file side; the runtime side is music_runtime_check.py).
Runs ffmpeg ebur128 on every TRACKS file in index.html, applies the per-track runtime trim TRACK_GAIN (dB), and
 - FAILs a levelled track (LEVELLED below, plus every TRACK_GAIN key) whose true peak is above -9 dBFS; other tracks over -9 dBFS are WARN
   (pre-existing, not touched by this fix: "don't change the other tracks"),
 - WARNs a battle/ambush track (battle_*, amb_*, ac_amb, hr_front) more than --tol LU (whole-file integrated, after TRACK_GAIN) from that group's median.
   Whole-file LUFS ignores the phone bus limiter and the fact that a fight plays a song from its top, so the LEVEL gate is the runtime check
   (music_runtime_check.py, Ernest t4478u: measure what is heard in game).
  python3 tools/music_check/music_check.py [--site DIR] [--tol 1.5]"""
import re, os, sys, json, subprocess, statistics, argparse, math
LEVELLED = {'ac_amb'}   # CH2-PLAYTEST-FIX #1
HERE = os.path.dirname(os.path.abspath(__file__))
def meas(path):
    o = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', o); P = re.findall(r'Peak:\s+(-?[\d.inf]+) dBFS', o)
    return (float(I[-1]) if I else None, float(P[-1]) if P and P[-1] != '-inf' else None)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--tol', type=float, default=1.5); a = ap.parse_args()
    s = open(os.path.join(a.site, 'index.html'), encoding='utf-8').read()
    tr = re.search(r"TRACKS = \{([^}]*)\}", s).group(1); names = re.findall(r"(\w+): 1", tr)
    mf = dict(re.findall(r"(\w+): '([\w.-]+)'", re.search(r"var MFILE = \{([^}]*)\}", s).group(1)))
    tgm = re.search(r"var TRACK_GAIN = \{([^}]*)\}", s); tg = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", tgm.group(1))} if tgm else {}
    rows = {}
    for n in names:
        f = os.path.join(a.site, 'music', mf.get(n, n) + '.mp3')
        if not os.path.exists(f): rows[n] = {'missing': True}; continue
        I, P = meas(f); g = 20 * math.log10(tg.get(n, 1.0))
        rows[n] = {'file_lufs': I, 'peak_dbfs': P, 'trim_db': round(g, 2), 'lufs': None if I is None else round(I + g, 2), 'peak': None if P is None else round(P + g, 2)}
    fight = [n for n in rows if re.match(r'^(battle_|amb_|ac_amb$|hr_front$)', n) and rows[n].get('lufs') is not None]
    med = statistics.median([rows[n]['lufs'] for n in fight]); fails, warns = [], []
    for n in fight:
        d = rows[n]['lufs'] - med
        if abs(d) > a.tol: warns.append('%s: %.1f LUFS (%+.1f LU from the battle/ambush median %.1f)' % (n, rows[n]['lufs'], d, med))
    for n, r in rows.items():
        if r.get('missing'): warns.append('%s: file missing' % n); continue
        if r.get('peak') is not None and r['peak'] > -9: (fails if (n in tg or n in LEVELLED) else warns).append('%s: peak %.1f dBFS > -9' % (n, r['peak']))
    print(json.dumps({'median_battle_ambush': med, 'track_gain': tg, 'rows': rows}, indent=0)[:6000])
    for w in warns: print('WARN', w)
    for f in fails: print('FAIL', f)
    print('VERDICT', 'FAIL' if fails else 'PASS', 'tracks', len(rows), 'fails', len(fails), 'warns', len(warns))
    sys.exit(1 if fails else 0)
main()
