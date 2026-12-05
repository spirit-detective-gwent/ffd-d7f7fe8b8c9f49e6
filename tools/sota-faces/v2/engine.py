"""Sota expressions by image-space warps of the ORIGINAL sota_neutral.webp (his own painted eyes, lids, brows, mouth).
All geometry is in original 360x480 px coordinates. Parameters live in specs.py so they are easy to tweak."""
import sys, math
import numpy as np
from PIL import Image, ImageFilter, ImageChops
from scipy import ndimage as ndi
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
WT='/workspace/sota-faces/wt/portraits/'
AX=186.0; SSF=2
NEU=np.asarray(Image.open(WT+'sota_neutral.webp').convert('RGB'),np.float32)
ANG=np.asarray(Image.open(WT+'sota_angry.webp').convert('RGB'),np.float32)
H,W=NEU.shape[:2]
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def gauss(X,Y,cx,cy,sx,sy=None):
    sy=sx if sy is None else sy
    return np.exp(-(((X-cx)/sx)**2+((Y-cy)/sy)**2)/2)
def ell_w(X,Y,cx,cy,rx,ry,d0=0.9,d1=2.0):
    d=np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2); return 1-sstep(d0,d1,d)
# ---------------------------------------------------------------- eye geometry (measured on the neutral)
def Ut(u):   # upper lash line y of the LEFT eye at x=u (u = x for the left eye, 372-x for the right)
    return np.interp(u,[121,124,128,133,139,145,151,157,161,164],[173.5,173,171,168.2,167,166,167,168,170.5,174.5])
def Lt(u):   # lower lid line
    return np.interp(u,[121,125,130,136,142,148,154,158,162,164],[174.5,175.6,178.5,181,181.8,181.5,180,177.5,174.5,173.5])
EYE_X0,EYE_X1=121.0,164.0     # outer, inner corner of the left eye
IRIS_C=(147.0,174.5); IRIS_R=8.4
def quad3(t,a,b,c):   # value a at t=0 (inner? no: outer=0), b at mid, c at t=1 (inner)
    return a*(1-t)*(1-2*t)+b*4*t*(1-t)+c*t*(2*t-1)
def eye_map(X,Y,side,p):
    """vertical per-column remap of one eye. side +1 = left eye (x<186), -1 = right (mirrored). returns new Y (input coords) and x-weight"""
    u=X if side==1 else 2*AX-X
    t=np.clip((u-EYE_X0)/(EYE_X1-EYE_X0),0,1)       # 0 outer .. 1 inner
    wx=sstep(EYE_X0-9,EYE_X0+2,u)*(1-sstep(EYE_X1-2,EYE_X1+9,u))
    ut=Ut(np.clip(u,121,164)); lt=Lt(np.clip(u,121,164))
    if 'Uabs' in p: Un=quad3(t,*p['Uabs'])
    else: Un=ut+quad3(t,*p.get('dU',(0,0,0)))
    if 'Labs' in p: Ln=quad3(t,*p['Labs'])
    else: Ln=lt+quad3(t,*p.get('dL',(0,0,0)))
    closed=p.get('closed',0)
    Yin=Y.copy()
    lash=3.4
    cols=np.where(wx.max(0)>0)[0] if wx.ndim>1 else None
    out=Y.copy()
    for j in cols:
        uu=ut[0,j]; ll=lt[0,j]; U=Un[0,j]; Lw=Ln[0,j]
        ys=Y[:,j]
        if closed:
            xp=[uu-16, U, U+lash, U+lash+0.8, ll+24]
            fp=[uu-16, uu, uu+lash, ll+2.5, ll+24+ (0)]
            # keep below-eye region from sliding: map output ll+24+shift back to identity gently
            shift=(U+lash+0.8)-(ll+2.5)
            xp[-1]=ll+24+shift*0.0
            # monotone fix
            xp=np.maximum.accumulate(np.array(xp,np.float64)+np.arange(5)*1e-3)
        else:
            Lw=max(Lw,U+1.5)
            yt=max(ll+14,Lw+8)
            xp=[uu-16, U, Lw, yt]
            fp=[uu-16, uu, ll, yt]
            xp=np.maximum.accumulate(np.array(xp,np.float64)+np.arange(len(xp))*1e-3)
        yin=np.interp(ys,xp,fp); yin=np.where(ys>xp[-1],ys-xp[-1]+fp[-1],yin); yin=np.where(ys<xp[0],ys-xp[0]+fp[0],yin)
        # beyond the last anchor: identity with the end offset removed
        wcol=wx[0,j]
        out[:,j]=ys+wcol*(yin-ys)
    return out
def iris_ops(X,Y,side,p):
    """shift / shrink / stretch the iris in neutral-eye coordinates; returns displacement to add to sample coords"""
    cx=IRIS_C[0] if side==1 else 2*AX-IRIS_C[0]; cy=IRIS_C[1]
    dX=np.zeros_like(X); dY=np.zeros_like(Y)
    lx,ly=p.get('look',(0,0)); sh=p.get('shrink',1.0); isx,isy=p.get('iscale',(1.0,1.0))
    if (isx,isy)!=(1.0,1.0):
        dx,dy=X-cx,Y-cy; d=np.sqrt(dx*dx+dy*dy); w=1-sstep(IRIS_R*1.0,IRIS_R*2.1,d)
        sx_=1+(isx-1)*w; sy_=1+(isy-1)*w
        dX+=dx/sx_-dx; dY+=dy/sy_-dy
    if sh!=1.0:
        dx,dy=X-cx,Y-cy; d=np.sqrt(dx*dx+dy*dy)
        w=1-sstep(IRIS_R*1.0,IRIS_R*2.0,d); s=1+(sh-1)*w
        dX+=dx/s-dx; dY+=dy/s-dy
    if lx or ly:
        w=gauss(X,Y,cx,cy,IRIS_R*0.95)*1.0
        dX+=-lx*(side if False else 1)*w; dY+=-ly*w
    return dX,dY
# ---------------------------------------------------------------- brows
BROW_C=(145.0,152.0)
def brow_disp(X,Y,side,p):
    """p = dict(dy=(in,mid,out), dx=(in,out)); positive dy = down, positive dx = toward the nose. Weight is kept off the eye."""
    u=X if side==1 else 2*AX-X
    t=np.clip((172.0-u)/(172.0-118.0),0,1)   # 0 inner .. 1 outer
    dyi,dym,dyo=p.get('dy',(0,0,0)); dxi,dxo=p.get('dx',(0,0))
    cyn=152.0+(dyi+dym+dyo)/3.0
    be=min(cyn+17.0,165.0); bs=max(be-12.0,cyn+3.0)
    wy=(1-sstep(bs,be,Y))*(1-sstep(cyn-9.0,cyn-25.0 if False else cyn-25.0,Y) if False else 1.0)
    wy=(1-sstep(bs,be,Y))*sstep(cyn-30.0,cyn-10.0,Y)+ (1-sstep(bs,be,Y))*0
    wy=np.where(Y<cyn-10.0,sstep(cyn-30.0,cyn-10.0,Y)*(-1)+1,0)*0+ (1-sstep(bs,be,Y))*np.where(Y<cyn,(1-sstep(cyn-26.0,cyn-9.0,Y)*0),1)
    wy=(1-sstep(bs,be,Y))*(1-0*Y)
    # upward fade: weight 1 near the brow, fading toward the hairline
    wy=(1-sstep(bs,be,Y))*np.where(Y<cyn-9.0,1-sstep(cyn-9.0,cyn-26.0,Y) if False else 1.0,1.0)
    up_fade=1-np.clip((cyn-9.0-Y)/17.0,0,1); up_fade=up_fade*up_fade*(3-2*up_fade)
    wy=(1-sstep(bs,be,Y))*up_fade
    cx=BROW_C[0] if side==1 else 2*AX-BROW_C[0]
    wx=1-sstep(0.9,1.5,np.abs(X-cx)/40.0)
    w=wy*wx
    mv_y=np.where(t<0.5,dyi+(dym-dyi)*t*2,dym+(dyo-dym)*(t-0.5)*2)
    mv_x=(dxi+(dxo-dxi)*t)*(1 if side==1 else -1)
    return -mv_x*w,-mv_y*w
# ---------------------------------------------------------------- mouth for closed shapes
def mouth_disp(X,Y,p):
    """closed-mouth reshaping: corners raised/lowered along a smooth parabola, outward/inward spread, lip belly, optional one-sided offset"""
    dX=np.zeros_like(X); dY=np.zeros_like(Y)
    up=p.get('up',0); out=p.get('out',0); tilt=p.get('tilt',0)
    dx=X-AX
    wxx=np.exp(-(np.abs(dx)/36.0)**4); wyy=np.exp(-((Y-246.0)/8.0)**2)
    par=np.clip(np.abs(dx)/26.0,0,1.4)**2
    mv_y=-(up*par)*wxx*wyy + tilt*np.clip(dx/26.0,-1.3,1.3)*wxx*wyy   # content moves up for up>0
    mv_x=out*np.clip(dx/26.0,-1.4,1.4)*wxx*wyy
    dY+=-mv_y; dX+=-mv_x
    dY+=-p.get('lowerlip',0)*gauss(X,Y,186,251,15,5.5)
    dY+=-p.get('upperlip',0)*gauss(X,Y,186,242.0,14,3.2)
    dY+=-p.get('chinup',0)*gauss(X,Y,186,262,18,9)
    return dX,dY
def cheek_lift(X,Y,amt):
    dY=np.zeros_like(Y)
    for sd in (1,-1):
        dY+=amt*gauss(X,Y,AX-sd*40,198,20,12)
    return np.zeros_like(X),dY
# ---------------------------------------------------------------- compose
def sample(img,Xin,Yin):
    big=np.zeros(Xin.shape+(3,),np.float32)
    cx=(Xin+0.5)*SSF-0.5; cy=(Yin+0.5)*SSF-0.5
    up=np.stack([ndi.zoom(img[...,c],SSF,order=3) for c in range(3)],-1)
    for c in range(3): big[...,c]=ndi.map_coordinates(up[...,c],[cy,cx],order=1,mode='nearest')
    return big
def downs(arr):
    return Image.fromarray(np.clip(arr,0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
def grid():
    Yo,Xo=np.mgrid[0:H*SSF,0:W*SSF].astype(np.float32)
    return (Xo+0.5)/SSF-0.5,(Yo+0.5)/SSF-0.5
def warp_base(spec,base=None):
    X,Y=grid(); base=NEU if base is None else base
    dX=np.zeros_like(X); dY=np.zeros_like(Y)
    for side,key in ((1,'browL'),(-1,'browR')):
        p=spec.get(key,spec.get('brow'))
        if p: a,b=brow_disp(X,Y,side,p); dX+=a; dY+=b
    if 'mouth' in spec: a,b=mouth_disp(X,Y,spec['mouth']); dX+=a; dY+=b
    if spec.get('cheek'): a,b=cheek_lift(X,Y,spec['cheek']); dX+=a; dY+=b
    X1,Y1=X+dX,Y+dY
    # eyes
    Y2=Y1.copy(); dXi=np.zeros_like(X); dYi=np.zeros_like(Y)
    for side,key in ((1,'eyeL'),(-1,'eyeR')):
        p=spec.get(key,spec.get('eye'))
        if not p: continue
        Yn=eye_map(X1,Y1,side,p)
        m=(np.abs((X1 if side==1 else 2*AX-X1)-142)<34)
        Y2=np.where(m,Yn,Y2)
    for side,key in ((1,'eyeL'),(-1,'eyeR')):
        p=spec.get(key,spec.get('eye'))
        if not p: continue
        a,b=iris_ops(X1,Y2,side,p); dXi+=a; dYi+=b
    return sample(base,X1+dXi,Y2+dYi)

# ---------------------------------------------------------------- mouth transplant from the angry portrait (his own painted open mouth)
from plate import build as _plate_build
_PLATE=None
def plate_arr():
    global _PLATE
    if _PLATE is None: _PLATE=np.asarray(_plate_build()[0],np.float32)
    return _PLATE
def neutral_nomouth():
    pl=plate_arr(); X,Y=np.meshgrid(np.arange(W),np.arange(H)); m=ell_w(X.astype(np.float32),Y.astype(np.float32),186,247,36,16,0.8,1.5)[...,None]
    return NEU*(1-m)+pl*m
def _angry_mouth_mask():
    a=ANG; L=a@np.array([.3,.59,.11],np.float32)
    box=np.zeros((H,W),bool); box[236:274,156:218]=True
    feat=((L<125)|(L>212))&box
    feat=ndi.binary_closing(feat,iterations=3); feat=ndi.binary_fill_holes(feat)
    lab,n=ndi.label(feat); sizes=ndi.sum(feat,lab,range(1,n+1)); k=1+int(np.argmax(sizes)); m=lab==k
    m=ndi.binary_fill_holes(m); m=ndi.binary_dilation(m,iterations=3)
    return m.astype(np.float32)
AMASK=_angry_mouth_mask(); ACEN=(187.0,254.0)
def mouth_transplant(img,t):
    """t: dict(c=(cx,cy) output centre, sx, sy scale (1 = angry size), bend (corners down +), tilt, a=alpha)"""
    X,Y=grid(); cx,cy=t['c']; sx,sy=t.get('sx',1.0),t.get('sy',1.0); hw=t.get('hw',24.0)
    u=(X-cx)/hw
    qx=ACEN[0]+(X-cx)/sx
    qy=ACEN[1]+(Y-cy-t.get('bend',0.0)*u*u-t.get('tilt',0.0)*u)/sy-0.0
    ca=(qx+0.5)*SSF-0.5; ra=(qy+0.5)*SSF-0.5
    up=np.stack([ndi.zoom(ANG[...,c],SSF,order=3) for c in range(3)],-1)
    col=np.stack([ndi.map_coordinates(up[...,c],[ra,ca],order=1,mode='nearest') for c in range(3)],-1)
    mk=ndi.map_coordinates(ndi.zoom(AMASK,SSF,order=1),[ra,ca],order=1,mode='constant')
    mk=ndi.gaussian_filter(mk,0.9*SSF/2)[...,None]*t.get('a',1.0)
    return col,mk
def region_transplant(Xr,Yr,rect,feather):
    """angry pixels (registered, dy=+1) feathered rounded-rect mask. rect=(x0,y0,x1,y1)"""
    X,Y=grid(); x0,y0,x1,y1=rect
    cx,cy=(x0+x1)/2,(y0+y1)/2; rx,ry=(x1-x0)/2,(y1-y0)/2
    d=np.maximum(np.abs(X-cx)/rx,np.abs(Y-cy)/ry)
    m=(1-sstep(1-feather,1.0,d))[...,None]
    ca=(X+0.5)*SSF-0.5; ra=(Y-1+0.5)*SSF-0.5
    up=np.stack([ndi.zoom(ANG[...,c],SSF,order=3) for c in range(3)],-1)
    col=np.stack([ndi.map_coordinates(up[...,c],[ra,ca],order=1,mode='nearest') for c in range(3)],-1)
    return col,m
