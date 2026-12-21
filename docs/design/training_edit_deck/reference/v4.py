import sys
sys.path.insert(0,'/workspace/gg291_training_mockups_v3')
import os; os.chdir('/workspace/gg291_training_mockups_v3')
src=open('stack.py').read()
# reuse definitions only (stop before page call)
defs=src.split("page('v3_6")[0]
exec(defs)
os.chdir('/workspace/gg291_training_mockups_v4')
D4='/workspace/gg291_training_mockups_v4/'
def page4(name, body, css):
    open(D4+name+'.html','w').write(f'<!doctype html><html><head><meta charset=utf-8><style>{css}</style></head><body>{SB}{body}</body></html>')
BASECSS=MCSS+M1+SCSS+'.cw>div{position:absolute;left:0;top:0;width:300px;height:420px;transform-origin:0 0}.cw{position:relative;flex:none}'

FILT='''
.bal.fp{margin-left:8px;margin-right:8px;padding:5px 6px 5px;display:flex;align-items:center;gap:4px}
.fpl{flex:none;white-space:nowrap;font:700 9px 'Cinzel',serif;letter-spacing:1.2px;color:#d8bf86;text-transform:uppercase;line-height:1.1;width:40px}
.fpill{flex:1;height:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:15px;border:1.5px solid #6f5d38;background:linear-gradient(#2a2c30,#1a1c1f);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 #0b0c0d;font:800 11px 'Archivo';color:#e8dcc4;white-space:nowrap;line-height:1}
.fpill small{font:700 8px 'Archivo';letter-spacing:.6px;opacity:.85;margin-top:1px}
.fpill.all{flex:none;width:40px;color:#2c2214;background:linear-gradient(#f1e4c2,#cdb98f);border-color:#fff3d2;box-shadow:0 0 0 2px rgba(241,227,189,.35),0 2px 0 #0b0c0d}
.fpill.atk{border-color:#c9432f;background:linear-gradient(#b8331f,#7a140c);color:#fff}
.fpill.grd{border-color:#5f83a8;background:linear-gradient(#4d6f92,#283e57);color:#fff}
.fpill.chg{border-color:#d8ad2a;background:linear-gradient(#d9ae28,#946f00);color:#2a1600}
.srt{flex:none;height:30px;padding:0 6px;display:flex;align-items:center;gap:3px;border-radius:4px;border:1.5px solid #c9a45c;background:linear-gradient(#3a3122,#221d15);font:800 9.5px 'Archivo';color:#f1e3bd;white-space:nowrap;box-shadow:0 2px 0 #0b0c0d}
.srt b{color:#d8bf86;font-weight:700}
.sel .stk:after{content:'';position:absolute;inset:-5px;border-radius:7px;border:2.5px solid #3df08a;box-shadow:0 0 12px rgba(61,240,138,.85),inset 0 0 6px rgba(61,240,138,.5);z-index:4;pointer-events:none}
.sel .cnt{border-color:#3df08a;color:#d8ffe6}
'''
FILTER='<div class="bal fp"><div class="fpl">Filter</div><div class="fpill all">All</div><div class="fpill atk">⚔ Attack 9</div><div class="fpill grd">🛡 Guard 4</div><div class="fpill chg">⚡ Charge 3</div><div class="srt"><b>Sort:</b> Type ▾</div></div>'

def tile2(k,n,kind,w=46,sel=False):
    return tile(k,n,kind,w).replace('<div class="tl">','<div class="tl sel">' if sel else '<div class="tl">',1)
L=''.join(tile2(k,n,'bn') for k,n in ACT)
R=''.join(tile2(k,n,'ad',sel=(k=='one')) for k,n in RES)
LG=''.join(tile2(k,n,'bn',43) for k,n in ACT)
RG=''.join(tile2(k,n,'ad',43,sel=(k=='one')) for k,n in RES)
def xfer(hint=True):
    return f'''
<div class="xfer">
 <div class="pane dk"><div class="ph"><b>ACTIVE DECK</b><span>16 / 20 · → bench</span></div><div class="grid">{L}</div></div>
 <div class="dv"><div class="ln"></div><div class="sw">⇄</div><div class="ln"></div></div>
 <div class="pane"><div class="ph"><b>CARD BOX</b><span>RESERVE 10 · ← add</span></div><div class="grid">{R}</div></div>
</div>
<div class="ghint">Identical cards stack · tap <b>BENCH →</b> or <i>← ADD</i> to move 1 copy</div>'''
body=TOP()+METER+FILTER+xfer()+FOOT
page4('v4_1_aoi_edit_deck_final',body,BASECSS+FILT)

# ---------- Genji ----------
GCSS=open('/workspace/gg291_training_mockups_v2/genji.py').read().split("GCSS=CSS+BIGCSS+'''")[1].split("'''")[0]
GJ='''
.ttl.two{font-size:17px;line-height:1.05;letter-spacing:1.5px}
.wal{display:flex;flex-direction:column;gap:3px;align-items:stretch}
.wal span{height:19px;display:flex;align-items:center;justify-content:flex-end;gap:4px;padding:0 7px;border:1px solid #8a7448;background:#17191c;font:700 11.5px 'Archivo';color:#f3e7c8;white-space:nowrap}
.wal .yen{color:#f1e3bd}
.gbanner{margin:4px 12px 0;overflow:hidden;height:54px;display:flex;border:1px solid #8a7448;background:linear-gradient(180deg,#2b2a27,#1b1a18);box-shadow:inset 0 0 0 3px #1a1b1e, inset 0 0 0 4px rgba(200,170,110,.25)}
.gbanner .por{position:relative;width:56px;flex:none;overflow:hidden;border-right:1px solid #8a7448}
.gbanner .por img{width:100%;height:100%;object-fit:cover;object-position:50% 8%}
.gbanner .tx{flex:1;min-width:0;padding:5px 10px;display:flex;flex-direction:column;justify-content:center;gap:3px}
.gbanner .k{font:700 9.5px 'Archivo';letter-spacing:2px;color:#c9a45c;text-transform:uppercase}
.gbanner .q{padding:3px 8px;background:linear-gradient(#e9dcbe,#d6c49e);color:#2c2214;font:italic 600 11.5px/1.2 'Archivo';border:1px solid #a88c55;white-space:nowrap}
.tabs3{margin:7px 12px 0;height:36px;display:flex;border:1.5px solid #8a7448;background:#141517;box-shadow:inset 0 0 0 2px #1a1b1e}
.tabs3 div{flex:1;display:flex;align-items:center;justify-content:center;font:700 12.5px 'Cinzel',serif;letter-spacing:1px;color:#bfb39a;border-right:1px solid #5a4e34;text-transform:uppercase}
.tabs3 div:last-child{border-right:0}
.tabs3 div.on{color:#181512;background:#E6D3AD;box-shadow:inset 0 0 0 1px #f3e6c6}
.tabs3 div.on.amber{color:#2a1a04;background:linear-gradient(#f6c85a,#d08a1e);box-shadow:inset 0 0 0 1px #ffe3a0,0 0 10px rgba(240,170,50,.45)}
'''
GTOP='<div class="top"><div class="back">‹ Back</div><div class="ttl two">Switch Up<br>Your Style</div><div class="wal"><span class="yen">¥ 4,200</span><span>✦ 85</span></div></div>'
GBAN='<div class="gbanner"><div class="por"><img src="/workspace/pub/portraits/genji_neutral.webp"></div><div class="tx"><div class="k">Kurogane Gym · Genji Kurogane</div><div class="q">“Want a different rhythm? Let’s set your deck.”</div></div></div>'
def tabs(active):
    names=['Edit Deck','Buy Cards','Break Down']
    return '<div class="tabs3">'+''.join(f'<div class="{"on" if i==active else ""}">{n}</div>' for i,n in enumerate(names))+'</div>'
GCOMPACT='''.tl{gap:1px}.cnt{height:18px;margin-top:1px}.ar{height:19px}
.stk{margin-top:5px}
.meter{margin-top:6px}.xfer{height:482px;margin-top:7px}.grid{row-gap:3px;padding-top:8px}
.ghint{margin-top:5px;height:22px}
'''
def xferg():
    return f'''
<div class="xfer">
 <div class="pane dk"><div class="ph"><b>ACTIVE DECK</b><span>16 / 20 · → bench</span></div><div class="grid">{LG}</div></div>
 <div class="dv"><div class="ln"></div><div class="sw">⇄</div><div class="ln"></div></div>
 <div class="pane"><div class="ph"><b>CARD BOX</b><span>RESERVE 10 · ← add</span></div><div class="grid">{RG}</div></div>
</div>
<div class="ghint">Identical cards stack · tap <b>BENCH →</b> or <i>← ADD</i> to move 1 copy</div>'''
body=GTOP+GBAN+tabs(0)+METER+FILTER+xferg()+FOOT
page4('v4_2_genji_switch_style_edit_deck',body,BASECSS+FILT+GCSS+GJ+GCOMPACT)

# ---------- Genji Break Down ----------
M['one1']=('One-Two','evo uncommon','3','×2',G+'src/onetwo.jpg','50% 40%',None,'Deal 3, 2 times.','UNCOMMON',1)
M['sig']=('Ember Breaker','legend','15','',G+'src/ember.jpg','50% 30%',None,'Signature: Deal 15.<br>Ignores &amp; breaks Guard.','LEGENDARY',0)
BD='''
.safe{margin:7px 12px 0;height:36px;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #8a7448;background:linear-gradient(#2b2a27,#1b1a18);box-shadow:inset 0 0 0 2px #1a1b1e;font:700 10.5px/1.3 'Archivo';color:#e8dcc4;text-align:center}
.safe span{display:block}
.safe b{color:#E6D3AD}
.bdbox{margin:7px 12px 0;height:430px;position:relative;border:1px solid #8a7448;background:linear-gradient(180deg,#23241f,#181917);box-shadow:inset 0 0 0 3px #1a1b1e, inset 0 0 0 4px rgba(200,170,110,.2);overflow:hidden}
.bdh{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;background:linear-gradient(#e9dcbe,#d6c49e);border-bottom:1px solid #a88c55;font:700 13px 'Cinzel',serif;letter-spacing:1.5px;color:#2c2214}
.bdh span{font:700 10px 'Archivo';letter-spacing:.4px;color:#5a4a2c}
.bdgrid{display:grid;grid-template-columns:repeat(3,1fr);justify-items:center;row-gap:10px;padding:12px 6px 14px}
.bdgrid .tl{display:flex;flex-direction:column;align-items:center;gap:3px}
.bdgrid .stk{margin-top:7px}
.nm2{font:800 10.5px 'Archivo';color:#f1e3bd;white-space:nowrap}
.nm2 small{color:#c9a45c;font-weight:800}
.bsel .stk:after{content:'';position:absolute;inset:-5px;border-radius:7px;border:2.5px solid #ffb13a;box-shadow:0 0 14px rgba(255,150,40,.95),0 0 26px rgba(220,60,30,.6),inset 0 0 6px rgba(255,190,90,.6);z-index:4;pointer-events:none}
.bsel .cnt{border-color:#ffb13a;color:#ffe7bf}
.bsel .nm2{color:#ffcf7a}
.lk .stk .cw{filter:grayscale(.75) brightness(.5)}
.lk .stk:before,.lk .stk:after{filter:brightness(.6)}
.lock{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-55%);width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;background:rgba(10,10,12,.85);border:1.5px solid #c9a45c;box-shadow:0 0 8px rgba(0,0,0,.8)}
.lk .cnt{opacity:.7}
.lktag{font:800 9px 'Archivo';letter-spacing:.6px;color:#c9a45c;padding:1px 6px;border:1px solid #8a7448;border-radius:8px;white-space:nowrap}
.scr{position:absolute;right:3px;top:36px;bottom:8px;width:3px;border-radius:2px;background:rgba(255,255,255,.06)}
.scr i{display:block;height:62%;border-radius:2px;background:#a88c55}
.math{position:absolute;left:12px;right:12px;bottom:8px;border:1.5px solid #c9a45c;background:linear-gradient(180deg,#2a2823,#171614);box-shadow:inset 0 0 0 2px #1a1b1e, 0 -6px 18px rgba(0,0,0,.6);padding:8px 10px 9px}
.mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
.mh b{font:700 12px 'Cinzel',serif;letter-spacing:1.2px;color:#f1e3bd;text-transform:uppercase}
.mh span{font:700 10.5px 'Archivo';color:#E6D3AD}
.frow{display:flex;align-items:stretch;gap:5px}
.fitem{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;height:40px;border:1px solid #6f5d38;background:#141517;line-height:1.1}
.fitem small{font:700 9px 'Archivo';color:#bfb39a;letter-spacing:.3px;white-space:nowrap}
.fitem b{font:900 15px 'Archivo';color:#f1e3bd;margin-top:2px}
.fop{display:flex;align-items:center;font:900 15px 'Archivo';color:#c9a45c}
.ftot{flex:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;height:40px;border:1.5px solid #E6D3AD;background:#1d1a16;line-height:1.1}
.ftot small{font:700 9px 'Archivo';color:#cdbb95;letter-spacing:1px}
.ftot b{font:900 15px 'Archivo';color:#E6D3AD;margin-top:2px;white-space:nowrap}
.cta2{margin-top:8px;height:44px;display:flex;align-items:center;justify-content:center;border:1.5px solid #f3e6c6;background:linear-gradient(#ecdcba,#d9c49b);color:#181512;font:900 15px 'Cinzel',serif;letter-spacing:1.2px;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 3px 0 #5e4c30}
.cnote{margin-top:5px;text-align:center;font:700 9.5px 'Archivo';color:#bfb39a;letter-spacing:.3px}
'''
def bdtile(k,n,label,sel=False,lock=False):
    st=f's{min(n,3)}' if n>=2 else ''
    cls='tl'+(' bsel' if sel else '')+(' lk' if lock else '')
    extra='<div class="lock">🔒</div>' if lock else ''
    tail='<span class="lktag">SIGNATURE · PROTECTED</span>' if lock else f'<span class="nm2">{label}</span>'
    return f'<div class="{cls}"><div class="stk {st}">{mcard(k,84)}{extra}</div><span class="cnt {"one" if n==1 else ""}">×{n}</span>{tail}</div>'
grid=''.join([
 bdtile('one1',1,'One-Two <small>+1</small>',sel=True),
 bdtile('jab',2,'Street Jab'),
 bdtile('chain',2,'Chain Jabs'),
 bdtile('rib',1,'Rib-Rattle Combo'),
 bdtile('head',1,'Kazan Headbutt'),
 bdtile('sig',1,'',lock=True),
])
body3=GTOP+GBAN.replace("Want a different rhythm? Let’s set your deck.","Spare copies? I’ll turn them into essence.")+tabs(2)+'''
<div class="safe">🔒 <span>Spare Card Box copies only<br><b>Active deck (16/15 min)</b> &amp; Signature cards protected</span></div>
<div class="bdbox"><div class="bdh">Card Box · Spares<span>6 stacks · tap a stack to select</span></div>
<div class="bdgrid">'''+grid+'''</div><div class="scr"><i></i></div></div>
<div class="math"><div class="mh"><b>Break Down</b><span>One-Two +1 · ×1</span></div>
<div class="frow"><div class="fitem"><small>Base (Uncommon)</small><b>+8</b></div><div class="fop">+</div><div class="fitem"><small>Spent Refund (100%)</small><b>+18</b></div><div class="fop">=</div><div class="ftot"><small>TOTAL</small><b>✦ +26 Essence</b></div></div>
<div class="cta2">✦ BREAK DOWN FOR +26 ESSENCE</div>
<div class="cnote">Tap once to confirm · 1 copy</div></div>'''
page4('v4_3_genji_switch_style_breakdown',body3,BASECSS+FILT+GCSS+GJ+BD)
