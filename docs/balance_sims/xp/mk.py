import json,sys
def mk(b1,sub,gk,pick,pays1,b3,boss,lt,chain,pays2,grep1=2.25,grep3=2.25,seeds=4):
    c={"_seeds":seeds}
    c["xp2"]={"BASE":b1,"SUB":sub,"GOUKI":gk,"G_REP":grep1}
    c["pick"]=pick
    c["pay"]=dict(pays1); c["pay"].update(pays2)
    c["xp3"]={"BASE":b3,"G_REP":grep3,"BOSS":{"mb2_depot":["masa",boss[0]],"mb2_sento":["goda",boss[1]],"mb2_game":["jin",boss[2]],"mb2_casino":["tetsu",boss[3]],"mb2_tetsu":["tetsu",boss[3]],"mb2_arcade":["nails",boss[4]],"mb2_nails":["nails",boss[4]],"c2_ban":["tower",boss[5]],"c2_boss":["kagero",boss[6]]},"LT":lt,"CHAIN":chain}
    return c
def pays(f1,f2):
    p1={"mini_mb_lib":f1[0],"mini_mb_art":f1[1],"mini_mb_cafe":f1[2],"mini_mb_field":f1[3],"dg_gouki":f1[4],"gk_stands":f1[4]}
    p2={"c2nq_door":f2[0],"c2_masa_after":f2[1],"c2_cheap":f2[1],"c2_goda":f2[2],"c2_jin_after":f2[3],"c2_ledger":f2[4],"c2_offer":f2[5],"c2_eve":f2[6],"c2_kagero":f2[7]}
    for k in ["arcade","game","sento","depot","market","pier","dock"]: p2["c2lm_"+k]=f2[8]
    return p1,p2
