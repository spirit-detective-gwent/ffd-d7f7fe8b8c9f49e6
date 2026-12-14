from mk import *
out={}
for name,(b3,boss,pk2) in {
 "C":({"5":12,"6":15,"7":18,"8":21,"9":24,"10":27,"11":30},[35,40,45,45,50,50,150],[14,100,100,105,110,110,115,250,6]),
}.items():
    p1,p2=pays([32,28,32,34,30],pk2)
    for g in ("A","S","B"):
        c=mk([1,3,3,5,7,9,9],{"mb_lib":6,"mb_art":8,"mb_cafe":10,"mb_field":12},60,8,p1,b3,boss,{"kaneda":20,"kanzaki":20,"ogata":20,"flip":25,"tsuge":30},24,p2,1.5,1.5,seeds=8)
        c["_grade"]=g
        if g!="A": c["_gr"]=[0]
        out[name+"_"+g]=c
json.dump(out,open('cfgC.json','w'))
