from mh import *
G='/workspace/gg292_card_mockups/'
MCSS=open(G+'cards.css').read()+open(G+'evo.css').read()
A=ART
# key: name, rc, dmg, hits, art path, pos, zoom, fx, tier, enh
M={
 'jab':  ('Street Jab','evo common','3','',G+'src/jab.jpg','50% 38%',None,'Deal 3.','COMMON',0),
 'jab1': ('Street Jab','evo common','4','',G+'src/jab.jpg','50% 38%',None,'Deal 4.','COMMON',1),
 'one':  ('One-Two','evo uncommon','2','×2',G+'src/onetwo.jpg','50% 40%',None,'Deal 2, 2 times.','UNCOMMON',0),
 'chain':('Chain Jabs','evo rareA','2','×3',G+'src/chain.jpg','50% 38%',None,'Deal 2, three times.','RARE · BRANCH A',0),
 'rib':  ('Rib-Rattle Combo','evo rareB','2','×2',G+'src/rib.jpg','50% 40%',None,'Deal 2, 2 times.<br>Ignores Guard; +1 if it breaks one.','RARE · BRANCH B',0),
 'head': ('Kazan Headbutt','rare','7','',G+'src/head.jpg','50% 30%',None,'Deal 7. You take 1.','RARE',0),
 'guard3':('Guard Breaker','epic','6','',G+'src/concept.webp','14% 24%',1.55,'Deal 6 · Ignores Guard · +2 on break','EPIC',3),
}
def live(n,rc,dmg,a,ax,ay,z,fx,tier,enh=0): return (n,rc,dmg,'',A[a],f'{ax}% {ay}%',z,fx,tier,enh)
M.update({
 'crack': live('Knuckle Crack','evo common','2','concept',70,38,2.8,'Deal 2.','COMMON'),
 'hook':  live('Wind-Up Hook','evo common','5','concept',50,75,1.2,'Deal 5.','COMMON'),
 'ouen':  live('Kazan Ouendan','evo common','+5','concept',78,40,3,'Charge +5.','COMMON'),
 'tape':  live('Tape Up','evo common','3','stand',50,30,2.2,'Guard 3.','COMMON'),
 'tape1': live('Tape Up','evo common','4','stand',50,30,2.2,'Guard 4.','COMMON',1),
 'firm':  live('Stand Firm','rare','5','stand',50,8,3,'Guard 5.','RARE'),
 'hold':  live('Hold the Line','evo uncommon','4','stand',50,18,2.6,'Guard 4.','UNCOMMON'),
 'shout': live('Back-Alley Shout','evo uncommon','+10','concept',52,8,3,'Charge +10.','UNCOMMON'),
 'call':  live("Gang Leader's Call",'epic','+15','concept',40,14,1.5,'Charge +15.','EPIC'),
})
def mcard(k,w):
    n,rc,dmg,hits,art,pos,zoom,fx,tier,enh=M[k]
    s=w/300; h=round(w*1.4)
    rare=rc in('rareA','rareB'); brk=rc in('epic','legend')
    bg=f"background-image:url('{art}');background-position:{pos};"+(f"background-size:{round(zoom*100)}% auto;" if zoom else "background-size:cover;")
    evo='evo ' if 'evo' in rc else ''
    inner=(('<div class="aura2"></div>' if rare else '')+
      f'<div class="art" style="{bg}"></div>'+
      ('<div class="tone"></div>' if 'common' in rc or rc=='basic' else '')+
      ('<div class="tintU"></div>' if rc=='evo uncommon' else '')+
      ('<div class="burst2"></div><div class="sparks"></div><i class="brk b1"></i><i class="brk b2"></i><i class="brk b3"></i>' if rare else '')+
      ('<div class="embers"></div><div class="burst"></div>' if enh else '')+
      ('<div class="trail"></div>' if rc=='rare' else '')+
      '<div class="ink"></div>'+
      f'<div class="badge{" multi" if hits else ""}"><b>{dmg}'+(f'<em>{hits}</em>' if hits else '')+'</b><small>DMG</small></div>'+
      (f'<div class="enhb">+{enh}</div>' if enh else '')+
      f'<div class="plate"><div class="nm">{n}</div><div class="fx">{fx}</div><div class="rar"><i></i>{tier}{" · +"+str(enh) if enh else ""}<i></i></div></div>')
    cls=rc.replace('evo ','evo ')
    return f'<div class="cw" style="width:{w}px;height:{h}px"><div class="v2 {cls}" style="transform:scale({s:.4f})">{inner}</div></div>'

SCSS='''
.grid{row-gap:4px;padding-top:9px}
.xfer{height:556px}
.ghint{margin:6px 10px 0;height:26px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid #6f5d38;background:#181a17;font:700 10.5px 'Archivo';color:#e8dcc4;white-space:nowrap}
.ghint b{color:#ffb3a8}.ghint i{font-style:normal;color:#8ff0a6}

.stk{position:relative;isolation:isolate;margin-top:6px}
.stk.s2:before,.stk.s3:before,.stk.s3:after{content:'';position:absolute;border-radius:4px;background:#2a2c30;border:1.5px solid #8d929b;box-shadow:0 2px 4px rgba(0,0,0,.6)}
.stk.s2:before,.stk.s3:before{left:4px;top:-4px;right:-4px;bottom:4px;background:#3a3d44;border-color:#c9ccd4}
.stk.s3:after{left:8px;top:-8px;right:-8px;bottom:8px;z-index:-1;background:#2e3137;border-color:#9aa0aa}
.stk .cw{position:relative;z-index:2}
.cnt{position:relative;z-index:3;margin-top:2px;min-width:34px;height:20px;padding:0 7px;border-radius:10px;display:flex;align-items:center;justify-content:center;font:900 13px 'Archivo';color:#fff;background:#0d0e10;border:1.5px solid #e9e6df;box-shadow:0 2px 4px rgba(0,0,0,.7)}
.cnt.one{color:#cfcfcf;border-color:#8d929b}
.tl{gap:2px}
.hint{margin-top:auto;padding:4px 3px 5px;text-align:center;font:700 9.5px/1.25 'Archivo';color:#e8dcc4;background:linear-gradient(transparent,rgba(0,0,0,.4))}
.hint b{color:#ffd9d2}.hint i{font-style:normal;color:#8ff0a6}
'''
def tile(k,n,kind,w=48):
    st=f's{min(n,3)}' if n>=2 else ''
    ar='<span class="ar bn">BENCH <b>→</b></span>' if kind=='bn' else '<span class="ar ad"><b>←</b> ADD</span>'
    return f'<div class="tl"><div class="stk {st}">{mcard(k,w)}</div><span class="cnt {"one" if n==1 else ""}">×{n}</span>{ar}</div>'
ACT=[('jab',3),('jab1',1),('crack',3),('hook',2),('ouen',3),('tape',2),('tape1',1),('firm',1)]
RES=[('one',2),('chain',2),('rib',1),('head',1),('guard3',1),('hold',1),('shout',1),('call',1)]
print('active sum',sum(n for _,n in ACT),'reserve sum',sum(n for _,n in RES))
L=''.join(tile(k,n,'bn') for k,n in ACT)
R=''.join(tile(k,n,'ad') for k,n in RES)
HINT='<div class="hint">Identical cards stack · tap <b>BENCH →</b> or <i>← ADD</i> to move 1 copy</div>'
body=TOP()+METER+BAL+f'''
<div class="xfer">
 <div class="pane dk"><div class="ph"><b>ACTIVE DECK</b><span>16 / 20 · → bench</span></div><div class="grid">{L}</div></div>
 <div class="dv"><div class="ln"></div><div class="sw">⇄</div><div class="ln"></div></div>
 <div class="pane"><div class="ph"><b>CARD BOX</b><span>RESERVE 10 · ← add</span></div><div class="grid">{R}</div></div>
</div>
<div class="ghint">Identical cards stack · tap <b>BENCH →</b> or <i>← ADD</i> to move 1 copy</div>'''+FOOT
page('v3_6_mh1_smart_stacked_final',body,MCSS+M1+SCSS+'.v2 .cw{}.cw>div{position:absolute;left:0;top:0;width:300px;height:420px;transform-origin:0 0}.cw{position:relative;flex:none}')
