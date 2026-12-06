import sys,glob
from PIL import Image
d,n,out=sys.argv[1],sys.argv[2],sys.argv[3]
fs=sorted(glob.glob(f'{d}/{n}_*.png'));ims=[Image.open(f).resize((195,422)) for f in fs]
cols=min(8,len(ims));W=Image.new('RGB',(195*cols,422*((len(ims)+cols-1)//cols)))
for i,im in enumerate(ims): W.paste(im,((i%cols)*195,(i//cols)*422))
W.save(out);print(len(fs))
