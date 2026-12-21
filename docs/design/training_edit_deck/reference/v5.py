import os
os.chdir('/workspace/gg291_training_mockups_v4')
exec(open('v4.py').read())
os.chdir('/workspace/gg291_training_mockups_v5')
D5='/workspace/gg291_training_mockups_v5/'
def page5(name, body, css):
    open(D5+name+'.html','w').write(f'<!doctype html><html><head><meta charset=utf-8><style>{css}</style></head><body>{SB}{body}</body></html>')

GBD=GBAN.replace("Want a different rhythm? Let’s set your deck.","Spare copies? I’ll turn them into essence.")
BASE5=GTOP+GBD+tabs(2)

V5='''
.safe5{margin:7px 12px 0;height:36px;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #8C7350;background:#1d1a16;box-shadow:inset 0 0 0 2px #151311;font:700 10.5px/1.3 'Archivo';color:#e8dcc4;text-align:center}
.mbox{margin:7px 12px 0;height:436px;position:relative;border:1px solid #8C7350;background:linear-gradient(180deg,#23211d,#181613);box-shadow:inset 0 0 0 3px #151311, inset 0 0 0 4px rgba(200,170,110,.2);overflow:hidden}
.mbox .bdh{height:28px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;background:linear-gradient(#e9dcbe,#d6c49e);border-bottom:1px solid #a88c55;font:700 13px 'Cinzel',serif;letter-spacing:1.5px;color:#2c2214}
.mbox .bdh span{font:700 10px 'Archivo';letter-spacing:.4px;color:#5a4a2c}
.mgrid{display:grid;grid-template-columns:repeat(3,1fr);justify-items:center;row-gap:10px;padding:12px 6px 10px}
.mc{display:flex;flex-direction:column;align-items:center;gap:3px}
.mc .cw0{position:relative;border-radius:6px}
.mc .nm3{font:800 10.5px 'Archivo';color:#e8dcc4;white-space:nowrap;margin-top:2px}
.mc .nm3 small{color:#E6D3AD;font-weight:800}
.mc .val{font:800 10px 'Archivo';color:#cdbb95;white-space:nowrap}
.mc .val b{color:#f1e3bd}
.mc.sel .cw0:after{content:'';position:absolute;inset:-4px;border-radius:8px;border:2.5px solid #E6D3AD;box-shadow:0 0 12px rgba(230,211,173,.85),0 0 24px rgba(230,211,173,.35);pointer-events:none;z-index:4}
.mc.sel .nm3{color:#E6D3AD}
.chk{position:absolute;z-index:6;right:-8px;top:-8px;width:24px;height:24px;border-radius:50%;background:#E6D3AD;color:#181512;border:2px solid #181512;display:flex;align-items:center;justify-content:center;font:900 14px 'Archivo';box-shadow:0 2px 5px rgba(0,0,0,.7)}
.unchk{position:absolute;z-index:6;right:-8px;top:-8px;width:22px;height:22px;border-radius:50%;background:rgba(21,19,17,.85);border:2px solid #8C7350}
.sum{position:absolute;left:12px;right:12px;bottom:8px;border:1.5px solid #8C7350;background:linear-gradient(180deg,#26231e,#171512);box-shadow:inset 0 0 0 2px #151311, 0 -6px 18px rgba(0,0,0,.6);padding:8px 10px 10px}
.sum .mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
.sum .mh b{font:700 12.5px 'Cinzel',serif;letter-spacing:1.2px;color:#E6D3AD}
.sum .mh span{font:700 11px 'Archivo';color:#bfb39a;text-decoration:underline;text-underline-offset:2px}
.srow{display:flex;align-items:stretch;gap:5px}
.sitem{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;height:40px;border:1px solid #6f5d38;background:#141210;line-height:1.1}
.sitem small{font:700 9px 'Archivo';color:#bfb39a;letter-spacing:.3px;white-space:nowrap}
.sitem b{font:900 15px 'Archivo';color:#f1e3bd;margin-top:2px}
.sop{display:flex;align-items:center;font:900 15px 'Archivo';color:#c9a45c}
.stot{flex:1.25;display:flex;flex-direction:column;align-items:center;justify-content:center;height:40px;border:1.5px solid #E6D3AD;background:#1d1a16;line-height:1.1}
.stot small{font:700 9px 'Archivo';color:#cdbb95;letter-spacing:1px}
.stot b{font:900 15px 'Archivo';color:#E6D3AD;margin-top:2px;white-space:nowrap}
.cta5{margin-top:8px;height:46px;display:flex;align-items:center;justify-content:center;border:1.5px solid #f3e6c6;background:#E6D3AD;color:#181512;font:900 14px 'Cinzel',serif;letter-spacing:.6px;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 3px 0 #5e4c30}

/* modal */
.dimwrap>*{filter:brightness(.6)}
.ov{position:absolute;inset:0;background:rgba(10,9,8,.92);z-index:50;display:flex;flex-direction:column;align-items:center}
.ov>*{flex:none}
.ov .big{position:relative;margin-top:96px;display:flex;justify-content:center}
.ov .aura{position:absolute;left:50%;top:50%;width:420px;height:420px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(230,211,173,.32),rgba(230,211,173,.10) 45%,transparent 70%);pointer-events:none}
.ov .big .cw0{flex:none;position:relative;z-index:2;filter:drop-shadow(0 10px 24px rgba(0,0,0,.8))}
.ov h2{margin:34px 20px 0;font:800 21px/1.25 'Archivo';color:#f3ead6;text-align:center;letter-spacing:.4px}
.ov .sub{margin-top:8px;font:700 13px 'Archivo';color:#cdbb95}
.mstrip{margin-top:16px;width:342px;display:flex;align-items:stretch;gap:5px}
.btns{position:absolute;left:16px;right:16px;bottom:26px;display:flex;gap:12px}
.btns div{flex:1;height:58px;display:flex;align-items:center;justify-content:center;font:900 16px 'Cinzel',serif;letter-spacing:1.2px;border-radius:4px}
.no{white-space:nowrap;background:linear-gradient(#a82c2c,#8f2323);color:#fff;border:1.5px solid #d9564f;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 3px 0 #4d1010}
.yes{white-space:nowrap;font-size:15px;background:#E6D3AD;color:#181512;border:1.5px solid #f3e6c6;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 3px 0 #5e4c30}
'''

def mcardw(k,w,sel=False):
    chk = '<div class="chk">✓</div>' if sel else '<div class="unchk"></div>'
    return f'<div class="cw0">{mcard(k,w)}{chk if sel is not None else ""}</div>'

def gcard(k,label,val,sel):
    return f'<div class="mc {"sel" if sel else ""}">{mcardw(k,92,sel)}<span class="nm3">{label}</span><span class="val">{val}</span></div>'

grid=''.join([
 gcard('one1','One-Two <small>+1</small>','Base +8 · Spent +18 · <b>✦ +26</b>',True),
 gcard('jab','Street Jab','<b>✦ +5</b>',True),
 gcard('jab','Street Jab','<b>✦ +5</b>',False),
 gcard('chain','Chain Jabs','<b>✦ +12</b>',True),
 gcard('chain','Chain Jabs','<b>✦ +12</b>',False),
 gcard('rib','Rib-Rattle Combo','<b>✦ +12</b>',True),
])
SUM='''<div class="sum"><div class="mh"><b>4 CARDS SELECTED</b><span>Clear</span></div>
<div class="srow"><div class="sitem"><small>Base total</small><b>+37</b></div><div class="sop">+</div><div class="sitem"><small>Spent Refund</small><b>+18</b></div><div class="sop">=</div><div class="stot"><small>TOTAL</small><b>✦ +55 Essence</b></div></div>
<div class="cta5">✦ BREAK DOWN 4 CARDS (+55 ESSENCE)</div></div>'''
GRID='''
<div class="safe5"><span>Showing breakable spare Card Box cards only<br>Active deck &amp; Signatures hidden</span></div>
<div class="mbox"><div class="bdh">Card Box · Spares<span>6 spare cards · tap cards to select</span></div>
<div class="mgrid">'''+grid+'</div></div>'+SUM
page5('v5_1_breakdown_multiselect_grid',BASE5+GRID,BASECSS+FILT+GCSS+GJ+BD+V5)

BTNS='<div class="btns"><div class="no">NO, CANCEL</div><div class="yes">YES, BREAK DOWN</div></div>'
def mathstrip(a,b,tot,la='Base',lb='Spent Refund (100%)'):
    return f'''<div class="mstrip"><div class="sitem"><small>{la}</small><b>{a}</b></div><div class="sop">+</div><div class="sitem"><small>{lb}</small><b>{b}</b></div><div class="sop">=</div><div class="stot"><small>TOTAL</small><b>{tot}</b></div></div>'''
single=f'''<div class="ov"><div class="big"><div class="aura"></div><div class="cw0">{mcard('one1',216)}</div></div>
<h2>Break down this card<br>for Spirit Essence?</h2>
<div class="sub">One-Two +1 (Uncommon) · 1 spare copy</div>
{mathstrip('+8','+18','✦ +26 Spirit Essence')}
{BTNS}</div>'''
page5('v5_2_breakdown_confirm_single','<div class="dimwrap">'+BASE5+GRID+'</div>'+single,BASECSS+FILT+GCSS+GJ+BD+V5+'.dim{position:relative}')

FAN='''
.tpill{margin-top:64px;padding:8px 22px;border-radius:20px;background:#E6D3AD;color:#181512;font:800 15px 'Cinzel',serif;letter-spacing:1.6px;border:1.5px solid #f3e6c6;box-shadow:0 3px 10px rgba(0,0,0,.6)}
.thelper{margin-top:8px;font:600 11.5px 'Archivo';color:#bfb39a;letter-spacing:.3px}
.wave{position:relative;width:390px;height:318px;overflow:hidden;margin-top:10px;flex:none}
.wave .aura2{position:absolute;left:50%;top:52%;width:380px;height:360px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(230,211,173,.26),rgba(230,211,173,.08) 45%,transparent 70%)}
.fc{position:absolute;left:50%;top:0;transform-origin:50% 100%;filter:drop-shadow(0 8px 16px rgba(0,0,0,.75))}
.fc.focus:after{content:'';position:absolute;inset:-5px;border-radius:9px;border:3px solid #E6D3AD;box-shadow:0 0 16px rgba(230,211,173,.9),0 0 30px rgba(230,211,173,.4);pointer-events:none;z-index:5}
.fc.focus{filter:drop-shadow(0 12px 22px rgba(0,0,0,.85))}
.nav{margin-top:6px;display:flex;align-items:center;justify-content:center;gap:14px}
.nav .arr{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid #8C7350;background:#1d1a16;color:#E6D3AD;font:900 18px 'Archivo';box-shadow:0 2px 6px rgba(0,0,0,.6)}
.nav .lbl{min-width:190px;text-align:center;font:800 14px 'Archivo';color:#f3ead6;white-space:nowrap}
.nav .lbl b{color:#E6D3AD}
.dots{margin-top:8px;display:flex;gap:7px;justify-content:center}
.dots i{width:7px;height:7px;border-radius:50%;background:#4a4034;border:1px solid #8C7350}
.dots i.on{background:#E6D3AD;border-color:#f3e6c6;box-shadow:0 0 6px rgba(230,211,173,.8)}
.ov h2.multi{margin-top:18px}
'''
def fcard(k,w,dx,dy,rot,z,focus=False):
    return f'<div class="fc {"focus" if focus else ""}" style="z-index:{z};transform:translate(calc(-50% + {dx}px),{dy}px) rotate({rot}deg)">{mcard(k,w)}</div>'
wave=('<div class="wave"><div class="aura2"></div>'
 + fcard('rib',112,92,86,18,1)
 + fcard('chain',128,50,48,10,2)
 + fcard('jab',128,-90,52,-11,2)
 + fcard('one1',156,-18,8,0,4,True)
 + '</div>')
multi=f"""<div class="ov"><div class="tpill">4 CARDS TO BREAK DOWN</div><div class="thelper">Swipe or tap arrows to fan through cards</div>
{wave}
<div class="nav"><div class="arr">&#9664;</div><div class="lbl">One-Two +1 · 2 / 4 · <b>+26 ✦</b></div><div class="arr">&#9654;</div></div>
<div class="dots"><i></i><i class="on"></i><i></i><i></i></div>
<h2 class="multi">Break down these 4 cards<br>for Spirit Essence?</h2>
{mathstrip('+37','+18','✦ +55 Spirit Essence','4 Cards · Base','Spent Refund')}
{BTNS}</div>"""
page5('v5_3_breakdown_confirm_multi_wave','<div class="dimwrap">'+BASE5+GRID+'</div>'+multi,BASECSS+FILT+GCSS+GJ+BD+V5+'.dimwrap>*{filter:brightness(.6)}'+FAN)
