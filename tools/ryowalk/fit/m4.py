import sys, numpy as np
from PIL import Image
W,H=208,272
def load(p,row,n):
    a=np.array(Image.open(p).convert('RGBA'))[...,3]>100
    return [a[row*H:(row+1)*H,f*W:(f+1)*W] for f in range(n)]
def stats(fr):
    R=[]
    for a in fr:
        ys,xs=np.where(a); top=ys.min(); bot=ys.max()
        fl=a[bot-24:bot+1]; fx=np.where(fl.any(0))[0]; fmin,fmax=fx.min(),fx.max()
        mid=(fmin+fmax)//2
        # lowest alpha pixel per half of the foot region (swing/stance split); lift = difference
        def low(lo,hi):
            sub=a[:,lo:hi+1]; r=np.where(sub.any(1))[0]; return r.max()
        lf=low(fmin,mid); rf=low(mid+1,fmax)
        ys2=np.where(a[:,:].any(1))[0]
        # head top
        R.append(dict(top=top,bot=bot,reach_front=fmin,reach_back=fmax,span=fmax-fmin,lift=abs(lf-rf),height=bot-top))
    return R
def summ(name,R):
    k=lambda key:[r[key] for r in R]
    print(name,'| head-top range %d (min %d max %d)'%(max(k('top'))-min(k('top')),min(k('top')),max(k('top'))),'| height %s'%k('height'),'| front reach x %s'%k('reach_front'),'| back reach x %s'%k('reach_back'),'| foot span %s max %d min %d'%(k('span'),max(k('span')),min(k('span'))),'| lift(max) %d'%max(k('lift')), 'lifts',k('lift'))
if __name__=='__main__':
    old,new,job,n=sys.argv[1:5]; n=int(n)
    for row in (1,):
        summ('OLD '+job,stats(load(old,row,n))); summ('NEW '+job,stats(load(new,row,n)))
