from base import *
GCSS=CSS+BIGCSS+'''
.banner{margin:6px 14px 0;height:78px;display:flex;border:1px solid #8a7448;background:linear-gradient(180deg,#2b2a27,#1b1a18);box-shadow:inset 0 0 0 3px #1a1b1e, inset 0 0 0 4px rgba(200,170,110,.25)}
.banner .por{position:relative;width:78px;flex:none;overflow:hidden;border-right:1px solid #8a7448}
.banner .por img{width:100%;height:100%;object-fit:cover;object-position:50% 8%}
.banner .tx{flex:1;padding:9px 12px;display:flex;flex-direction:column;justify-content:center;gap:5px}
.banner .k{font:700 10px 'Archivo';letter-spacing:2px;color:#c9a45c;text-transform:uppercase}
.banner .q{padding:6px 9px;background:linear-gradient(#e9dcbe,#d6c49e);color:#2c2214;font:italic 600 13px/1.25 'Archivo';border:1px solid #a88c55}
.orn{margin-top:12px}
'''
BAN=lambda q: f'<div class="banner"><div class="por"><img src="{P}genji_neutral.webp"></div><div class="tx"><div class="k">Kurogane Gym · Genji Kurogane</div><div class="q">{q}</div></div></div>'
ORN=lambda t: f'<div class="orn"><hr><b>{t}</b><hr></div>'

# ---------- 1 Evolve Moves ----------
ECSS=GCSS+'''
.chips{margin:8px 12px 0;display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.chip{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 2px 6px;border:1px solid #5e5036;background:linear-gradient(180deg,#26282c,#1a1c1f)}
.chip.on{border-color:#e3c27a;background:linear-gradient(180deg,#3b3526,#26221a);box-shadow:0 0 0 1px #e3c27a,0 0 14px rgba(227,194,122,.45)}
.chip .nm{font:700 10.5px/1.1 'Archivo';color:#cfc3aa;text-align:center;min-height:23px;display:flex;align-items:center}
.chip.on .nm{color:#f6e7bf}
.chip .own{font:800 10px 'Archivo';color:#d8bf86}
.chip .tick{position:absolute;top:-7px;right:-5px;width:18px;height:18px;border-radius:50%;background:#e3c27a;color:#2c2214;font:900 11px/18px 'Archivo';text-align:center}
.spread{margin:14px 12px 0;display:flex;align-items:flex-start;justify-content:center;gap:6px;padding:12px 6px 12px;border:1px solid #6f5d38;background:radial-gradient(ellipse at 75% 40%,rgba(200,160,80,.16),transparent 60%),rgba(12,13,15,.5)}
.col{display:flex;flex-direction:column;align-items:center;gap:8px;width:150px}
.lab{font:700 12px 'Cinzel',serif;letter-spacing:2px;text-transform:uppercase;color:#d8bf86}
.lab.ev{color:#f6e2a8}
.col .meta{font:700 11px 'Archivo';color:#cfc3aa;text-align:center}
.col .meta b{color:#f1e3bd}
.arrow{align-self:center;margin-top:-10px;width:44px;display:flex;flex-direction:column;align-items:center;color:#e3c27a}
.arrow svg{width:40px;height:28px}
.arrow span{font:800 9px 'Archivo';letter-spacing:1px;color:#d8bf86}
.evo .bw{filter:drop-shadow(0 0 12px rgba(120,220,140,.35))}
.diffs{margin:10px 12px 0;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.d{padding:8px 10px;border:1px solid #6f5d38;background:linear-gradient(180deg,#2a2c30,#1d1f22)}
.d small{display:block;font:700 9.5px 'Cinzel',serif;letter-spacing:1.6px;color:#d8bf86;text-transform:uppercase}
.d b{display:block;margin-top:3px;font:800 15px 'Archivo';color:#f3e7c8}
.d b i{font-style:normal;color:#8fe0a0}
.kept{margin:9px 16px 0;font:italic 500 11.5px/1.35 'Archivo';color:#bfb39a;text-align:center}
.cta{position:absolute;left:14px;right:14px;bottom:12px;height:56px;display:flex;align-items:center;justify-content:center;gap:8px;font:700 17px 'Cinzel',serif;letter-spacing:1.5px;color:#2c2214;border:1px solid #f6e7bf;background:linear-gradient(#f1e4c2,#cdb98f);box-shadow:0 4px 12px rgba(0,0,0,.5), inset 0 1px 0 #fff6dc}
.cta em{font-style:normal;font-family:'Archivo';font-weight:800}
'''
chips=''
for k,n,own,on in [('jab','Street Jab',4,1),('crack','Knuckle Crack',3,0),('hook','Wind-Up Hook',2,0),('ouen','Kazan Ouendan',3,0),('tape','Tape Up',3,0)]:
    chips+=f'<div class="chip {"on" if on else ""}">{" <span class=tick>✓</span>" if on else ""}{face(k,52)}<div class="nm">{n}</div><div class="own">×{own} owned</div></div>'
AR='<div class="arrow"><svg viewBox="0 0 40 28"><path d="M2 14h30M24 5l9 9-9 9" fill="none" stroke="#e3c27a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>EVOLVE</span></div>'
body=TOP('Evolve Moves',22)+BAN('“Show me a basic move. I’ll make it hit harder.”')+ORN('Pick a basic move')+f'<div class="chips">{chips}</div>'+ORN('Evolution preview')+f'''
<div class="spread">
 <div class="col"><div class="lab">Your move</div>{big('jab',132)}<div class="meta"><b>Common</b> · Attack</div></div>
 {AR}
 <div class="col evo"><div class="lab ev">Evolved</div>{big('onetwo',132)}<div class="meta"><b>Uncommon</b> · Attack</div></div>
</div>
<div class="diffs">
 <div class="d"><small>Damage</small><b>3 → <i>2 × 2 hits</i></b></div>
 <div class="d"><small>Enhance Slots</small><b>1 → <i>2</i></b></div>
 <div class="d"><small>Rarity</small><b>Common → <i>Uncommon</i></b></div>
 <div class="d"><small>Copies you own</small><b>4 <span style="font-size:11px;color:#bfb39a">Street Jab</span></b></div>
</div>
<div class="cta">EVOLVE MOVE · <em>✦ 10 ESSENCE</em></div>'''
page('v2_1_genji_evolve_moves',body,ECSS)

# ---------- 2 Switch Up Your Style ----------
SCSS=GCSS+'''
.sub{margin:10px 18px 0;text-align:center;font:600 13px/1.35 'Archivo';color:#e8dcc4}
.sub b{color:#f1e3bd}
.list{margin:8px 12px 0;display:flex;flex-direction:column;gap:7px}
.row{display:flex;align-items:center;gap:11px;padding:7px 10px;border:1px solid #6f5d38;background:linear-gradient(180deg,#2a2c30,#1d1f22)}
.row.max{opacity:.92;border-style:solid;border-color:#5a4e34;background:linear-gradient(180deg,#232427,#18191b)}
.row .info{flex:1;min-width:0}
.row .info b{display:block;font:700 16px/1.1 'Cinzel',serif;color:#f1e3bd}
.row .info .ty{display:inline-block;margin-top:4px;padding:1px 6px;border-radius:3px;font:800 10px 'Archivo';letter-spacing:.4px;color:#fff}
.ty.atk{background:linear-gradient(#d8402f,#8e1810)}.ty.guard{background:linear-gradient(#5f83a8,#2c4560)}.ty.charge{background:linear-gradient(#e0b52a,#9a7400);color:#2a1600!important}
.row .info p{margin-top:4px;font:500 11.5px/1.3 'Archivo';color:#c3b79e}
.own{margin-top:6px;display:flex;align-items:center;gap:7px}
.own span{font:700 11px 'Archivo';color:#d8bf86;white-space:nowrap}
.pips{display:flex;gap:3px}
.pips i{width:11px;height:11px;border-radius:2px;border:1px solid #8a7448;background:#141517;transform:rotate(45deg) scale(.85)}
.pips i.has{background:linear-gradient(#f1e4c2,#b8985a);border-color:#f6e7bf}
.pips i.next{border-color:#8fe0a0;box-shadow:0 0 6px #8fe0a0}
.act{flex:none;width:92px;display:flex;flex-direction:column;gap:4px}
.buy{height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 13px 'Cinzel',serif;letter-spacing:.5px;color:#2c2214;border:1px solid #f6e7bf;background:linear-gradient(#f1e4c2,#cdb98f)}
.buy em{font:800 12px 'Archivo';font-style:normal}
.maxb{height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 13px 'Archivo';letter-spacing:1px;color:#d8bf86;border:1px dashed #8a7448;background:#141517}
.maxb small{font:600 10px 'Archivo';letter-spacing:0;color:#a99d84}
.note{margin:10px 14px 0;padding:9px 12px;border:1px dashed #8a7448;background:rgba(200,170,110,.05);font:500 12px/1.35 'Archivo';color:#cfc3aa;text-align:center}
'''
def pips(n,cap=6):
    return '<div class="pips">'+''.join(f'<i class="{"has" if i<n else ("next" if i==n else "")}"></i>' for i in range(cap))+'</div>'
rows=[('jab','atk','Attack 3','A short jab. It does one job.',3),
      ('crack','atk','Attack 2 · Pierce','Deal 2. Ignores Guard; +1 if it breaks one.',2),
      ('hook','atk','Attack 5','Deal 5. You take 1.',6),
      ('ouen','charge','Charge +5','+5 spirit. Next attack +1.',4),
      ('tape','guard','Guard 3','Wrap the hands. Hold the line.',3)]
lst=''
for k,t,ty,d,n in rows:
    mx=n>=6
    btn='<div class="maxb">MAX 6/6<small>Most you can carry</small></div>' if mx else '<div class="buy">+1 Copy<em>✦ 5</em></div>'
    lst+=f'<div class="row {"max" if mx else ""}">{face(k,58)}<div class="info"><b>{C[k]["n"]}</b><span class="ty {t}">{ty}</span><p>{d}</p><div class="own"><span>Owned: {n} / 6</span>{pips(n)}</div></div><div class="act">{btn}</div></div>'
body=TOP('Switch Up Your Style',17)+BAN('“Want a different rhythm in the ring? Pick a move and we’ll lean harder into it.”')+\
 '<div class="sub">Add an extra copy of any basic move to your collection <b>(max 6 per move)</b>.</div>'+ORN('Ryo’s basic moves')+f'<div class="list">{lst}</div>'+\
 '<div class="note">Each copy costs <b>✦ 5 Spirit Essence</b>. New copies go to your collection — use Edit Deck to put them in your deck.</div>'
page('v2_2_genji_switch_style',body,SCSS)
