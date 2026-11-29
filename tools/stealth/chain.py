#!/workspace/pwenv/bin/python3
"""shared helpers: sneak up behind a post and win; used by test_stealth.py"""
import asyncio, sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'hotelpull'))
import sk
from real import real_win
POSTS = "FFF_SK.posts.map(function(f){return {k:f.key, x:Math.round(f.s.x), y:Math.round(f.s.y), hx:f.skPost.x, hy:f.skPost.y, a:(f.skPost.walk?f.fa:f.skLook), pose:f.skPost.pose||'walk', spot:f.skSpot, vis:f.s.el.style.visibility}})"
async def posts(g): return await g.ev(POSTS)
async def sneak(g, key, dist=58):
    p = [q for q in await posts(g) if q['k'] == key][0]
    bx, by = p['x'] - math.cos(p['a']) * dist, p['y'] - math.sin(p['a']) * dist
    await g.ev("W.path=[];W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);camera(true);1" % (bx, by)); await g.wait(500)
    # the same handler a screen tap on his sprite runs (game coords, so no camera lag in the test)
    print('  tap', await g.ev("ambTap({x:%d, y:%d})" % (p['x'], p['y'] - 26)))
    for i in range(30):
        await g.wait(250)
        if await g.ev("document.getElementById('game').classList.contains('on')"): return True
    return False
async def front(g, key, dist=70):
    p = [q for q in await posts(g) if q['k'] == key][0]
    bx, by = p['x'] + math.cos(p['a']) * dist, p['y'] + math.sin(p['a']) * dist
    await g.ev("W.path=[];W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);camera(true);1" % (bx, by))
    for i in range(30):
        await g.wait(250)
        if await g.ev("document.getElementById('game').classList.contains('on')"): return True
    return False
FREEZE = "(function(){ FFF_SK.posts.forEach(function(f){ if(f.skPost.walk) return; f.skG.st=0; f.skG.t=1e12; f.skLook=f.skPost.fa }); return 1 })()"
async def freeze(g):
    """tests only: stop the glance-around so a scripted route is not caught by a lucky glance"""
    return await g.ev(FREEZE)
async def win(g):
    r = await real_win(g); await g.wait(1500); await g.adv(12); await g.skipall(); await g.hush(); await g.wait(2700); return r
