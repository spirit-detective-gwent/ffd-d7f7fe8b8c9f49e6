from mk import *
out={}
p1,p2=pays([32,28,32,34,30],[14,100,100,105,110,110,115,250,6])
b3={"5":12,"6":15,"7":18,"8":21,"9":24,"10":27,"11":30}
for name,g in {"D125":1.25,"D100":1.0,"D150":1.5}.items():
    out[name]=mk([1,3,3,5,7,9,9],{"mb_lib":6,"mb_art":8,"mb_cafe":10,"mb_field":12},60,8,p1,b3,[35,40,45,45,50,50,150],{"kaneda":20,"kanzaki":20,"ogata":20,"flip":25,"tsuge":30},24,p2,g,g,seeds=6)
out["BASE_heavy"]={"_seeds":6}
json.dump(out,open('cfgD.json','w'))
