"""CH2-PLAYTEST-FIX #1 runtime music level check (Ernest t4478u).
Measures what the player actually HEARS, not the file: boots Chapter 2 on Nails' route with Alley Cat learned in headless Chromium
(390x844, phone audio profile, the game's real graph: track voice gain (TRACK_GAIN) -> A.mus (musLevel) -> master -> speaker limiter -> A.out),
taps A.out with a K-weighting filter (ITU-R BS.1770 shelf + high-pass) and computes gated integrated loudness over the first --secs seconds
of each track (songs always start from the top, MUSDROP, so the start is what a fight plays). SFX are muted so only music is measured.
Part B plays a REAL Alley Cat back ambush (ambTry) and records the music chain at battle start: A.mus gain vs musLevel, the cuMusic hush
(CFA), duckK and sceneK must all be released, so the ambush fight does not play under a leftover duck.
FAIL if a checked track's runtime loudness is more than --tol LU from the median of the regular area/battle tracks, or if any chain factor
is still ducked 2 s into the ambush fight. Report-only; never edits the game.
  /workspace/pwenv/bin/python3 tools/music_check/music_runtime_check.py [--site DIR] [--secs 24] [--tol 1.5]"""
import asyncio, json, os, sys, argparse, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
from sclib import *
from playwright.async_api import async_playwright
REG = ['c2complex', 'battle_ryo', 'battle_aoi', 'battle_nails', 'amb_ryo', 'amb_aoi', 'hr_front']   # regular area + battle music
CHECK = ['ac_amb']
REPL = ['amb_ryo', 'amb_aoi']   # the back-ambush tracks ac_amb replaces on Nails' route (Ernest compares the Alley Cat fight with these)
WINDOWS = {'intro_0_12s': (1.4, 12), 'first_24s': (1.4, 24)}   # songs start from the top (MUSDROP): a short ambush fight mostly plays the intro
KTAP = """(function(){var A=AUDIO.st,c=A.ctx;if(!c)return 'noctx';AUDIO.setVol(null,0);var hs=c.createBiquadFilter();hs.type='highshelf';hs.frequency.value=1681;hs.gain.value=4;var hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=38;hp.Q.value=0.5;var an=c.createAnalyser();an.fftSize=8192;(A.out||A.comp).connect(hs);hs.connect(hp);hp.connect(an);window.__mlog=[];var buf=new Float32Array(8192);clearInterval(window.__mt);window.__mt=setInterval(function(){an.getFloatTimeDomainData(buf);var s=0;for(var i=0;i<buf.length;i++)s+=buf[i]*buf[i];window.__mlog.push([A.track,s/buf.length]);},170);return c.state})()"""
LUFS = """(function(n,s0,s1){var a=window.__mlog.filter(function(r){return r[0]===n}).map(function(r){return r[1]});a=a.slice(Math.round(s0/0.17),Math.round(s1/0.17));var bl=[];for(var i=0;i+17<=a.length;i+=6){var m=0;for(var j=i;j<i+17;j++)m+=a[j];bl.push(m/17)}var ab=bl.filter(function(x){return -0.691+10*Math.log10(x)>-70});if(!ab.length)return null;var mean=ab.reduce(function(s,x){return s+x},0)/ab.length;var rel=ab.filter(function(x){return x>mean*0.1});return +(-0.691+10*Math.log10(rel.reduce(function(s,x){return s+x},0)/rel.length)).toFixed(2)})"""
SEED = """(function(){var S=c2S(),e=S.e;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;['arrive','gymIn','genji','c2sRep','roam','called','c2lMap'].forEach(function(k){e[k]=1});e.run_fac='arc';SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;save();c2Go('town',[2560,3300,0]);return 1})()"""
SPAWNB = """(function(){var id='c2_bosoD',r=W.ryo,x=r.x+80,y=r.y;var s=intSprite(id+'_map',SPH*(C2K[id]||1.15),'dgfoe');s.el.classList.add('foe','c2foe');s.el.dataset.cel=1;s.x=x;s.y=y;place(s,0);var q={key:'mc_'+Date.now(),id:id,s:s,hx:x,hy:y,tx0:x,ty0:y,tr:30,c2:1,grp:'mc',crew:'mc',tx:null,ty:null,wait:99,st:'walk',stun:0,lv:6,fa:0};W.dgF.push(q);waddle(s,0,0);W.ryo.x=x-40;W.ryo.y=y;place(W.ryo,0);try{camera(true)}catch(e){};return ambSide(q)+':'+ambTry('btn')})()"""
CHAIN = """(function(){var A=AUDIO.st,cf=(typeof CFA!=='undefined'&&CFA&&CFA.ag)?CFA.ag.gain.value:1,routed=(typeof CFA!=='undefined'&&CFA&&CFA.ag)?1:0;var nom=(AUDIO.profile().musOn)*(A.musVol==null?1:A.musVol);return JSON.stringify({track:A.track,mus:+A.mus.gain.value.toFixed(3),nominal:+nom.toFixed(3),voice:A.sg&&A.sg.gain?+A.sg.gain.value.toFixed(3):null,tg:(AUDIO.TRACK_GAIN||{})[A.track]||1,cfa:+cf.toFixed(3),sceneK:A.sceneK,duckK:A.duckK,ducked:!!A.ducked})})()"""
async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--secs', type=float, default=24); ap.add_argument('--tol', type=float, default=1.5); ap.add_argument('--out', default=os.path.join(HERE, 'out')); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); errs = []; res = {'tracks': {}, 'chain': [], 'fails': []}
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, a.site, errs)
        await ev(pg, SEED); await pg.wait_for_timeout(3000)
        L('tap', await ev(pg, KTAP))
        for n in REG + CHECK:
            await ev(pg, "AUDIO.music(%s);1" % json.dumps(n)); await pg.wait_for_timeout(int(a.secs * 1000) + 1400)
            for wn, (s0, s1) in WINDOWS.items():
                v_ = await J(pg, LUFS + "(%s,%s,%s)" % (json.dumps(n), s0, s1)); res['tracks'].setdefault(n, {})[wn] = float(v_) if v_ not in (None, "null") else None
            L(n, res['tracks'][n], 'LUFS (runtime, A.out)')
        await ev(pg, "AUDIO.music('c2complex');1"); await pg.wait_for_timeout(3000)
        L('ambush', await ev(pg, SPAWNB))
        for t in (2000, 4000, 8000):
            await pg.wait_for_timeout(t - (res['chain'][-1]['t'] if res['chain'] else 0)); c = await J(pg, CHAIN); c['t'] = t; res['chain'].append(c); L('chain', c)
        await b.close(); srv.shutdown()
    res['median_regular'] = {}
    for wn in WINDOWS:
        reg = [res['tracks'][n][wn] for n in REG if (res['tracks'].get(n) or {}).get(wn) is not None]; med = statistics.median(reg) if reg else None; res['median_regular'][wn] = med
        for n in CHECK:
            v = (res['tracks'].get(n) or {}).get(wn)
            if v is None or med is None: res['fails'].append('%s %s: no runtime signal' % (n, wn))
            elif abs(v - med) > a.tol: res['fails'].append('%s %s: runtime %.1f LUFS is %+.1f LU from the regular-music median %.1f (tol %.1f)' % (n, wn, v, v - med, med, a.tol))
            rp = [res['tracks'][m][wn] for m in REPL if (res['tracks'].get(m) or {}).get(wn) is not None]
            if v is not None and rp:
                rm = statistics.median(rp); res.setdefault('median_replaced', {})[wn] = rm
                if abs(v - rm) > a.tol: res['fails'].append('%s %s: runtime %.1f LUFS is %+.1f LU from the back-ambush tracks it replaces (%.1f, tol %.1f)' % (n, wn, v, v - rm, rm, a.tol))
    for c in res['chain']:
        if c['t'] < 2000: continue
        if c['track'] != 'ac_amb':
            if c['t'] <= 2000 and any(d['t'] > c['t'] and d['track'] == 'ac_amb' for d in res['chain']): res.setdefault('notes', []).append('at %d ms the takedown is still playing (world track %s); the fight track follows' % (c['t'], c['track'])); continue
            res['fails'].append('ambush fight at %d ms plays %s, not ac_amb' % (c['t'], c['track'])); continue
        if c['mus'] < 0.9 * c['nominal'] or c['cfa'] < 0.95 or c.get('sceneK') is not None or c.get('duckK') is not None or c.get('ducked') or (c['voice'] is not None and c['voice'] < 0.9 * c['tg']):
            res['fails'].append('ambush fight at %d ms: music chain still ducked %s' % (c['t'], json.dumps(c)))
    res['verdict'] = 'FAIL' if res['fails'] else 'PASS'; res['errors'] = errs[:10]
    json.dump(res, open(os.path.join(a.out, 'runtime.json'), 'w'), indent=1)
    print('VERDICT', res['verdict'], 'median_regular', json.dumps(res['median_regular']), 'tracks', json.dumps(res['tracks'])); [print('FAIL', f) for f in res['fails']]
    sys.exit(1 if res['fails'] else 0)
asyncio.run(main())
