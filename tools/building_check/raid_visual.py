"""t4582u (Erik, Dec 17 2026): Masa's depot raid visual rules, run inside building_check.py for masa_depot.
  raid/no_orphan_talk_bubbles   every visible '...' Talk bubble belongs to a visible character (off-duty men removed with their spots)
  raid/no_enemy_on_furniture    every depot enemy (Wave 1 + Wave 2, incl. Wave 2 landing spots) stands on open walkable floor with margin
  raid/no_enemy_facing_wall     a depot enemy whose drawn facing points into a solid cell (a wall). Walking north (dir 3) along an open aisle is allowed.
  raid/standard_crew            depot fighters are the orange Rider (c2_bosoD), the Rider Loader or the Rider Mechanic. Purple K1 is rejected.
  raid/real_boss_sprite         t4604u: Masa in the depot uses the official drawn sheet world/mb2_depotK_* (origin/main); the duplicate bearded mb2_masab_* copy and any procedural Masa are rejected
Report-only."""
import json

ROOMS = ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut']
COMBAT = ['dbay', 'dcold', 'dbike', 'dloft']

JS = r"""(function(){var k=c2Room(),D=INT[C2R[k]];if(!D)return JSON.stringify({err:'no room'});if(!D.G||!D.G.g){try{D.G=intGrid(D)}catch(e){}}
var G=D.G,c=D.cell||15;
function solid(x,y){if(!G||!G.g)return true;var gx=Math.floor(x/c),gy=Math.floor(y/c);if(gx<0||gy<0||gx>=G.gw||gy>=G.gh)return true;return !!G.g[gy*G.gw+gx]}
function margin(x,y,m){var p=[[0,0],[0,-m],[0,m],[-m,0],[m,0]];for(var i=0;i<p.length;i++)if(solid(x+p[i][0],y+p[i][1]))return false;return true}
function vis(e){if(!e||!e.isConnected)return false;var n=e;while(n&&n.nodeType===1){var st=getComputedStyle(n);if(st.display==='none'||st.visibility==='hidden'||+st.opacity===0)return false;n=n.parentNode}var r=e.getBoundingClientRect();return r.width>0&&r.height>0}
function bg(e){return ((e&&(e.style.backgroundImage||getComputedStyle(e).backgroundImage))||'').replace(/^url\(["']?/,'').replace(/.*\//,'').replace(/\.webp.*$/,'')}
var tags=[].slice.call(document.querySelectorAll('.wtag.talk')).filter(vis).map(function(b){var r=b.getBoundingClientRect();return {k:b.dataset.k,x:Math.round(r.left+r.width/2),y:Math.round(r.bottom)}});
var chars=[].slice.call(document.querySelectorAll('#world .wsp, #wv .wsp')).filter(function(e){return vis(e)&&!e.classList.contains('wlie')}).map(function(e){var r=e.getBoundingClientRect();return {who:e.dataset.who||'',x:Math.round(r.left+r.width/2),top:Math.round(r.top),bot:Math.round(r.bottom),w:Math.round(r.width)}});
var orphan=tags.filter(function(t){return !chars.some(function(ch){return Math.abs(ch.x-t.x)<Math.max(60,ch.w*0.9)&&t.y>ch.top-70&&t.y<ch.bot+30})});
var DV=[[0,1],[-1,0],[1,0],[0,-1]];
var foes=(W.dgF||[]).filter(function(f){return f&&!f.dead&&f.s&&f.s.el&&vis(f.s.el)}).map(function(f){var s=f.s,d=+s.el.getAttribute('data-dir'),v=DV[d],into=!!(v&&solid(s.x+v[0]*34,s.y+v[1]*34));return {key:f.key,id:f.id,gv:s.gv||'',bg:bg(s.el),x:Math.round(s.x),y:Math.round(s.y),open:margin(s.x,s.y,12),solid:solid(s.x,s.y),dir:s.el.getAttribute('data-dir'),into:into,st:f.st||'',land:(/^dpw2_/.test(f.key)&&f.hx!=null)?{x:Math.round(f.hx),y:Math.round(f.hy),open:margin(f.hx,f.hy,12)}:null}});
var crew=[].slice.call(document.querySelectorAll('#world .mdcrew, #wv .mdcrew')).filter(vis).map(function(e){return bg(e)});
var lies=[].slice.call(document.querySelectorAll('.c2lie')).filter(vis).map(function(e){return bg(e)});
var masa=[].slice.call(document.querySelectorAll('#world .wsp, #wv .wsp, .c2lie')).filter(vis).map(function(e){return {who:e.dataset.who||e.dataset.npc||e.dataset.lie||'',bg:bg(e)}}).filter(function(m){return /masa|mb2_depot|mb2_masab/.test(m.who+' '+m.bg)});
return JSON.stringify({room:k,tags:tags,orphan:orphan,foes:foes,crew:crew,lies:lies,masa:masa,battle:!!(document.getElementById('game')&&document.getElementById('game').classList.contains('on'))})})()"""

async def go(pg, J, k):
    await J(pg, "(function(){var D=INT[C2R['%s']];if(D)c2Go('%s',D['in']);return 1})()" % (k, k))
    for _ in range(40):
        await pg.wait_for_timeout(120)
        if await J(pg, "c2Room()") == k and await J(pg, "!W.fading") is True: break
    await pg.wait_for_timeout(700)

CREW_OK = ('c2_boso', 'c2_bosoD', 'c2_rider_loader', 'c2_rider_mechanic')

def standard(f):
    """Orange Rider (look B), Rider Loader or Rider Mechanic. Purple K1 is not this crew."""
    if f.get('id') not in CREW_OK: return False
    bg = f.get('bg') or ''
    if 'K1' in bg or 'bosoK1' in bg: return False
    if f.get('id') in ('c2_boso', 'c2_bosoD'):
        return f.get('gv') in ('c2_bosoD', '') and ('K2' in bg or 'bosoD' in bg or f.get('gv') == 'c2_bosoD' or 'boso' in bg)
    return True

async def check(pg, J, add):
    samples = []
    await J(pg, "(function(){var s=c2S();s.q=s.q||{};s.q.cq2_s2_depot=1;try{var st=FFF_DEP356.ST();st.briefed=1}catch(e){}return 1})()")
    async def snap(tag):
        for _ in range(3):
            r = await J(pg, JS); r = json.loads(r) if isinstance(r, str) else r
            r['tag'] = tag; samples.append(r); await pg.wait_for_timeout(900)
    for k in ROOMS:
        await go(pg, J, k); await snap('w1:' + k)
    await J(pg, "try{FFF_NS.setHeat(3,'bc')}catch(e){}")
    for k in COMBAT:
        await go(pg, J, k)
        await J(pg, "(function(){var k=c2Room();var S=c2S();S.f=S.f||{};for(var i=0;i<3;i++)S.f['dp356_'+k+'_'+i]=1;(W.dgF||[]).forEach(function(f){if(/^dp356_/.test(f.key)&&f.s&&f.s.el)f.s.el.remove()});W.dgF=(W.dgF||[]).filter(function(f){return !/^dp356_/.test(f.key)});return 1})()")
        await J(pg, "try{FFF_S2P5.waveCheck('%s')}catch(e){}" % k)
        await snap('w2:' + k)
    orph = [(s['tag'], s['orphan']) for s in samples if s.get('orphan')]
    add('no_orphan_talk_bubbles', 'FAIL' if orph else 'PASS', {'rooms_checked': len(samples), 'orphans': orph[:8], 'talk_bubbles_seen': sum(len(s.get('tags') or []) for s in samples)})
    onf = [(s['tag'], f['key'], f['x'], f['y']) for s in samples for f in s.get('foes') or [] if not f['open']]
    onf += [(s['tag'], f['key'] + ':landing', f['land']['x'], f['land']['y']) for s in samples for f in s.get('foes') or [] if f.get('land') and not f['land']['open']]
    nf = sum(len(s.get('foes') or []) for s in samples)
    add('no_enemy_on_furniture', 'FAIL' if onf or nf == 0 else 'PASS', {'enemy_samples': nf, 'on_solid_or_no_margin': onf[:12]})
    face = [(s['tag'], f['key'], f['dir'], f.get('st')) for s in samples for f in s.get('foes') or [] if f.get('into')]
    add('no_enemy_facing_wall', 'FAIL' if face else 'PASS', {'enemy_samples': nf, 'facing_into_solid': face[:12], 'rule': 'drawn facing must not point into a wall. Walking north (dir 3) on open floor is fine.'})
    mix = [(s['tag'], f['key'], f['id'], f['gv'], f['bg']) for s in samples for f in s.get('foes') or [] if not standard(f)]
    mix += [(s['tag'], 'crew', c) for s in samples for c in s.get('crew') or [] if 'K1' in c or c.startswith('mdc_' + 'R')]
    mix += [(s['tag'], 'downed', c) for s in samples for c in s.get('lies') or [] if 'bosoK1' in c]
    add('standard_crew', 'FAIL' if mix or nf == 0 else 'PASS', {'enemy_samples': nf, 'not_depot_crew': mix[:12], 'allowed': list(CREW_OK)})
    old = [(s['tag'], m) for s in samples for m in s.get('masa') or [] if 'mb2_masab' in (m.get('bg') or '') or m.get('who') == 'mb2_masab' or 's2/sprites/masa' in (m.get('bg') or '') or not (m.get('bg') or '')]
    seen = [(s['tag'], m) for s in samples if s.get('room') == 'dshut' for m in s.get('masa') or []]
    real = [m for _, m in seen if 'mb2_depotK' in (m.get('bg') or '')]
    add('real_boss_sprite', 'FAIL' if old or not real else 'PASS', {'old_procedural_masa': old[:6], 'dshut_masa': seen[:4]})
    return samples
