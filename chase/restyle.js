// chase/restyle.js - code-painted overworld cel-art for the Ch1 scooter chase (replaces the old pixel atlas art). Painters adapted from the approved mockup.
(function(){
const OLD_META={"env/apartment":[3,127,31.75,69.0,142,131],"env/band_bike":[0,33,15.375,6.333,25,34],"env/barrel_0":[0,17,10.5,10.5,22,18],"env/barrel_1":[0,17,10.5,10.5,22,18],"env/barrel_2":[0,17,10.5,10.5,22,18],"env/barrel_3":[0,17,10.5,10.5,22,18],"env/bicycle":[1,24,18.125,20.5,34,26],"env/bikeshed":[1,61,60.625,60.5,122,63],"env/booth":[1,38,18.5,18.5,38,40],"env/crates":[1,14,8.5,8.5,18,16],"env/house_blue":[3,116,67.75,67.333,137,120],"env/lamp":[2,79,19.0,29.5,38,82],"env/lantern":[1,8,3.5,3.5,8,10],"env/lotsign":[1,46,29.5,30.0,60,48],"env/mshop_0":[1,86,46.5,46.5,94,88],"env/mshop_1":[1,86,46.5,46.5,94,88],"env/mshop_2":[1,86,46.5,46.5,94,88],"env/mshop_3":[1,86,46.5,46.5,94,88],"env/mshop_4":[1,86,46.5,46.5,94,88],"env/mshop_5":[1,86,46.5,46.5,94,88],"env/mshop_6":[1,86,46.5,46.5,94,88],"env/mshop_7":[1,86,46.5,46.5,94,88],"env/mshop_8":[1,86,46.5,46.5,94,88],"env/mshop_9":[1,86,46.5,46.5,94,88],"env/oldhouse":[3,112,81.062,79.25,158,116],"env/paylock":[1,6,5.0,5.0,11,8],"env/pbike_0":[1,30,7.0,6.917,15,32],"env/pbike_1":[1,30,7.0,7.0,15,32],"env/pbike_2":[1,30,7.0,7.0,15,32],"env/pbike_3":[1,30,7.0,6.917,15,32],"env/pbike_4":[1,30,7.0,7.0,15,32],"env/pbike_5":[1,30,7.0,7.0,15,32],"env/pbike_6":[1,30,7.0,6.917,15,32],"env/pbike_7":[1,30,7.0,7.0,15,32],"env/pbike_8":[1,30,7.0,7.0,15,32],"env/pbike_9":[1,30,7.0,6.917,15,32],"env/phonebooth":[1,30,7.5,7.5,16,32],"env/plants":[1,22,11.312,18.5,32,24],"env/pole":[2,101,21.625,22.167,46,104],"env/shop":[3,102,70.0,70.917,143,106],"env/signstand":[1,14,5.5,5.5,12,16],"env/station":[1,150,150.5,150.5,302,152],"env/tree":[2,75,28.562,29.0,58,78],"spr/aoi_diag_0":[4,30,13.75,11.167,30,35],"spr/aoi_diag_1":[4,30,13.875,10.833,30,35],"spr/aoi_diag_2":[4,30,13.75,10.833,30,35],"spr/aoi_diag_boost_0":[4,33,57.875,45.125,74,43],"spr/aoi_diag_boost_1":[4,33,58.0,42.625,74,43],"spr/aoi_diag_boost_2":[4,33,57.875,43.375,74,43],"spr/aoi_up_0":[4,33,11.625,11.167,24,37],"spr/aoi_up_1":[4,34,11.562,11.25,24,37],"spr/aoi_up_2":[4,34,11.625,11.0,24,37],"spr/aoi_up_boost_0":[4,72,11.562,11.3,24,77],"spr/aoi_up_boost_1":[4,73,11.562,11.6,24,77],"spr/aoi_up_boost_2":[4,73,11.562,11.2,24,77],"spr/aoi_up_leanL_0":[4,32,10.375,11.417,24,37],"spr/aoi_up_leanR_0":[4,32,12.875,11.417,24,37],"spr/ryo_diag_0":[5,33,17.375,13.667,37,38],"spr/ryo_diag_1":[5,33,17.25,13.25,37,38],"spr/ryo_diag_2":[5,33,17.375,13.25,37,38],"spr/ryo_diag_boost_0":[5,35,61.25,49.6,81,46],"spr/ryo_diag_boost_1":[5,35,61.125,47.6,81,46],"spr/ryo_diag_boost_2":[5,35,61.25,48.2,81,46],"spr/ryo_up_0":[6,35,15.0,14.833,31,39],"spr/ryo_up_1":[6,36,15.0,15.0,31,39],"spr/ryo_up_2":[6,36,15.0,14.833,31,39],"spr/ryo_up_boost_0":[6,74,15.0,15.3,31,79],"spr/ryo_up_boost_1":[6,75,15.0,14.6,31,79],"spr/ryo_up_boost_2":[6,75,15.0,15.2,31,79],"spr/ryo_up_leanL_0":[6,34,13.875,15.0,31,39],"spr/ryo_up_leanR_0":[6,34,16.125,15.0,31,39],"veh/bando_diagup":[1,30,16.0,13.417,35,32],"veh/bando_up":[1,37,9.0,9.083,19,39],"veh/car_kei_mint_0":[0,51,14.5,14.5,30,52],"veh/car_kei_mint_1":[0,50,14.5,14.5,30,51],"veh/car_kei_mint_2":[0,51,14.5,14.5,30,52],"veh/car_kei_silver_0":[0,51,14.5,14.5,30,52],"veh/car_kei_silver_1":[0,50,14.5,14.5,30,51],"veh/car_kei_silver_2":[0,51,14.5,14.5,30,52],"veh/car_kei_yellow_0":[0,51,14.5,14.5,30,52],"veh/car_kei_yellow_1":[0,50,14.5,14.5,30,51],"veh/car_kei_yellow_2":[0,51,14.5,14.5,30,52],"veh/car_sedan_blue_0":[0,63,16.5,16.5,34,64],"veh/car_sedan_blue_1":[0,65,16.5,16.5,34,66],"veh/car_sedan_blue_2":[0,66,16.5,16.5,34,67],"veh/car_sedan_red_0":[0,63,16.5,16.5,34,64],"veh/car_sedan_red_1":[0,65,16.5,16.5,34,66],"veh/car_sedan_red_2":[0,66,16.5,16.5,34,67],"veh/car_sedan_white_0":[0,63,16.5,16.5,34,64],"veh/car_sedan_white_1":[0,65,16.5,16.5,34,66],"veh/car_sedan_white_2":[0,66,16.5,16.5,34,67],"veh/car_truck_green_0":[0,59,14.688,14.5,31,60],"veh/car_truck_green_1":[0,58,14.688,14.5,31,59],"veh/car_truck_green_2":[0,57,14.688,14.5,31,58],"veh/car_truck_white_0":[0,59,14.688,14.5,31,60],"veh/car_truck_white_1":[0,58,14.688,14.5,31,59],"veh/car_truck_white_2":[0,57,14.688,14.5,31,58]};
const INK='#25212b';
const PAL={asph:'#747a83',asphD:'#6b717b',asphL:'#7f8690',curb:'#cbc9c2',curbD:'#a8a69f',walk:'#bbb9b3',walkSeam:'#a4a29c',pave:'#b4b2ab',paveSeam:'#9f9d97',
 grass:'#7a956c',grassD:'#587c54',grassP:'#516646',grassL:'#8aa57a',dash:'#dedbcf',petal:'#e7b6c4',petal2:'#d99bb0',
 cream:'#d2c7a9',creamD:'#b3a785',creamL:'#e3dac0',plaster:'#d6d3c8',plasterD:'#b4b1a6',conc:'#c3c2bc',concD:'#9f9e99',concL:'#d6d5cf',
 timber:'#6b5646',timberD:'#4f3f35',timberL:'#8a7260',glass:'#617891',glassD:'#4d6178',glint:'#9bb3c8',lit:'#e6b36a',litD:'#c58c4c',frame:'#e6e1d2',
 redR:'#a6524a',redRD:'#85403d',redRL:'#c46d5d',navR:'#4d5a6e',navRD:'#3b4658',navRL:'#6d86a2',brnR:'#93604f',brnRD:'#74483f',brnRL:'#b07a63',
 tree:'#587c54',treeD:'#3f5e3f',treeL:'#7fa070',stone:'#9a988f',stoneD:'#7c7a72'};
const hash=(x,y)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy}
const hexRGB=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- drawing helpers (logical px; the canvas is scaled by S) ----------
function path(g,pts,close=true){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath()}
function rrect(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function fillStroke(g,fill,lw=1,ink=INK){if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=ink;g.lineJoin='round';g.stroke()}}
function box(g,x,y,w,h,fill,lw=1,r=0){rrect(g,x,y,w,h,r);fillStroke(g,fill,lw)}
function ell(g,cx,cy,rx,ry,fill,lw=1,rot=0){g.beginPath();g.ellipse(cx,cy,rx,ry,rot,0,Math.PI*2);fillStroke(g,fill,lw)}
function band(g,x,y,w,h,col,a=1){g.save();g.globalAlpha=a;g.fillStyle=col;g.fillRect(x,y,w,h);g.restore()}
function line(g,x0,y0,x1,y1,col,lw=1,a=1){g.save();g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore()}
function flatShadow(g,x,y,w,h,a=0.2){g.save();g.fillStyle='rgba(20,18,32,'+a+')';g.fillRect(x,y,w,h);g.restore()}
// tile roof: trapezoid, 3 cel bands (ridge light, field, eave shadow), tile courses
function tileRoof(g,x,y,w,h,inset,c,cd,cl,hip=true){
 const P=[[x+inset,y],[x+w-inset,y],[x+w,y+h],[x,y+h]];path(g,P);fillStroke(g,c,1.1);
 g.save();path(g,P);g.clip();
 band(g,x,y,w,3,cl);                                   // ridge light band
 band(g,x,y+h-6,w,6,cd);                               // eave shadow band
 if(hip){g.fillStyle=cd;g.globalAlpha=0.55;path(g,[[x+w-inset-w*0.22,y],[x+w-inset,y],[x+w,y+h],[x+w-w*0.26,y+h]]);g.fill();g.globalAlpha=1}   // far hip face in shade
 for(let yy=y+6;yy<y+h-6;yy+=4){line(g,x,yy,x+w,yy,cd,0.8,0.55)}
 for(let r=0,yy=y+6;yy<y+h-6;yy+=4,r++){for(let xx=x+((r%2)?3:0);xx<x+w;xx+=6)line(g,xx,yy,xx,yy+4,cd,0.6,0.28)}
 g.restore();path(g,P);g.lineWidth=1.1;g.strokeStyle=INK;g.stroke();
 band(g,x+inset+1,y+0.5,w-2*inset-2,1,'#ffffff',0.25)}
function window_(g,x,y,w,h,lit=false){box(g,x-1,y-1,w+2,h+2,PAL.frame,0.9);
 g.save();rrect(g,x,y,w,h,0.5);g.clip();g.fillStyle=lit?PAL.lit:PAL.glass;g.fillRect(x,y,w,h);band(g,x,y+h*0.55,w,h*0.45,lit?PAL.litD:PAL.glassD,0.7);
 g.fillStyle=lit?'#f6d9a0':PAL.glint;g.globalAlpha=lit?0.7:0.85;path(g,[[x+w*0.15,y+h],[x+w*0.45,y],[x+w*0.62,y],[x+w*0.32,y+h]]);g.fill();g.globalAlpha=1;g.restore();
 line(g,x+w/2,y,x+w/2,y+h,INK,0.7,0.8);g.save();g.lineWidth=0.9;g.strokeStyle=INK;rrect(g,x,y,w,h,0.5);g.stroke();g.restore()}
function lightSpill(g,x,y,w,h,a=0.45){g.save();g.translate(x+w/2,y+h/2);g.scale(1,h/w);const gr=g.createRadialGradient(0,0,0,0,0,w/2);gr.addColorStop(0,'rgba(255,214,130,'+a+')');gr.addColorStop(1,'rgba(255,214,130,0)');g.fillStyle=gr;g.fillRect(-w/2,-w/2,w,w);g.restore()}
// ---------- assets (all take the sprite box: x,y = top-left, w,h = size of the original sprite) ----------
const A={};
A.shop=(g,x,y,w,h)=>{ // red-roof corner shop: roller shutter, shop window, striped awning, two vending machines
 flatShadow(g,x+6,y+h-9,w-8,9,0.2);
 box(g,x+2,y+h-12,w-4,11,PAL.stone,1);for(let xx=x+10;xx<x+w-6;xx+=14)line(g,xx,y+h-12,xx,y+h-2,PAL.stoneD,0.8,0.7);   // stone step
 box(g,x+6,y+42,w-12,h-52,PAL.creamD,1.1);band(g,x+7,y+43,w-14,3,PAL.creamL,0.5);
 // roller shutter
 box(g,x+10,y+52,32,h-64,'#a2a8b0',1);for(let yy=y+55;yy<y+h-14;yy+=3)line(g,x+11,yy,x+41,yy,'#7e848d',0.8,0.9);band(g,x+11,y+h-17,30,3,'#6d737c',0.6);
 // shop window (warm lit) + door
 box(g,x+47,y+54,13,h-66,PAL.timberD,1);line(g,x+53.5,y+56,x+53.5,y+h-14,PAL.timberL,0.8,0.6);
 window_(g,x+63,y+57,26,24,true);
 for(let i=0;i<4;i++)box(g,x+65+i*6,y+70,4,5,['#c9473f','#e8d9b0','#c9473f','#6f9a63'][i],0.6);
 // awning
 g.save();path(g,[[x+80,y+50],[x+135,y+50],[x+139,y+64],[x+78,y+64]]);g.clip();
 for(let i=0;i<10;i++){g.fillStyle=i%2?'#f1ece0':PAL.redR;g.fillRect(x+78+i*6.2,y+50,6.2,15)}band(g,x+76,y+61,66,3,'#000',0.18);g.restore();
 path(g,[[x+80,y+50],[x+135,y+50],[x+139,y+64],[x+78,y+64]]);g.lineWidth=1;g.strokeStyle=INK;g.stroke();
 // vending machines
 box(g,x+112,y+68,12,h-80,'#c9473f',1);band(g,x+114,y+72,8,8,'#9bb3c8');box(g,x+125,y+68,12,h-80,'#e4e2dc',1);band(g,x+127,y+72,8,8,'#9bb3c8');
 for(let i=0;i<3;i++){band(g,x+114+i*2.6,y+84,1.8,2,'#fff',0.8);band(g,x+127+i*2.6,y+84,1.8,2,'#c9473f',0.8)}
 // roof last so the eave overlaps the wall
 tileRoof(g,x+2,y+3,w-4,40,7,PAL.redR,PAL.redRD,PAL.redRL);
 band(g,x+3,y+39,w-6,2.5,'#000',0.12);
 // small side roof over the shutter
 lightSpill(g,x+46,y+h-26,45,22,0.35)};
A.house_blue=(g,x,y,w,h)=>{ // two-storey townhouse, slate roof, balcony with laundry
 flatShadow(g,x+6,y+h-8,w-6,8,0.2);
 box(g,x+4,y+h-9,w-8,8,PAL.stone,1);
 box(g,x+8,y+46,w-16,34,PAL.plaster,1.1);                                // upper wall
 box(g,x+8,y+80,w-16,31,PAL.creamD,1.1);                                 // ground wall
 band(g,x+9,y+81,w-18,3,PAL.creamL,0.5);
 // timber posts
 for(const px of[x+8,x+w/2-1,x+w-10])band(g,px,y+46,2.4,65,PAL.timber);
 window_(g,x+20,y+53,16,17,true);window_(g,x+w-40,y+53,16,17,false);
 // balcony rail + laundry
 box(g,x+46,y+60,44,10,'#7b8794',0.9);for(let xx=x+48;xx<x+88;xx+=4)line(g,xx,y+61,xx,y+69,INK,0.6,0.7);
 const lc=['#e8e4d8','#9bb3c8','#e8e4d8','#d98a8a'];lc.forEach((c,i)=>{box(g,x+49+i*10,y+53,8,8,c,0.7)});
 box(g,x+w-22,y+54,11,9,'#e4e2dc',0.9);ell(g,x+w-16.5,y+58.5,2.6,2.6,'#8a929c',0.7); // AC unit
 // lower eave roof
 tileRoof(g,x+2,y+72,w-4,12,2,PAL.navR,PAL.navRD,PAL.navRL,false);
 window_(g,x+18,y+89,18,14,true);window_(g,x+w-38,y+89,18,14,true);
 box(g,x+w/2-8,y+88,16,22,PAL.timberD,1);box(g,x+w/2-6,y+91,12,10,PAL.glassD,0.7);
 for(const px of[x+10,x+46,x+w-34,x+w-18]){ell(g,px+4,y+h-12,4,3,PAL.grassD,0.8);ell(g,px+4,y+h-14,2,1.6,'#b86a58',0.5)} // planters
 tileRoof(g,x+2,y+3,w-4,44,10,PAL.navR,PAL.navRD,PAL.navRL);
 lightSpill(g,x+w/2-14,y+h-20,28,18,0.3)};
A.oldhouse=(g,x,y,w,h)=>{ // low old house behind a stone wall with a pine
 flatShadow(g,x+8,y+h-6,w-8,6,0.18);
 g.save();g.beginPath();g.ellipse(x+w/2+4,y+h-18,w/2-6,24,0,0,Math.PI*2);g.fillStyle=PAL.grass;g.fill();g.lineWidth=1.1;g.strokeStyle=INK;g.stroke();g.restore();
 box(g,x+16,y+46,w-32,40,PAL.timber,1.1);band(g,x+17,y+47,w-34,4,PAL.timberL,0.6);
 for(let xx=x+20;xx<x+w-20;xx+=9)line(g,xx,y+53,xx,y+84,PAL.timberD,0.9,0.8);
 box(g,x+w/2-14,y+56,28,30,PAL.lit,1);band(g,x+w/2-13,y+57,26,14,'#f4d79a',0.6);for(let xx=x+w/2-9;xx<x+w/2+13;xx+=7)line(g,xx,y+57,xx,y+85,PAL.timberD,1,0.9);
 line(g,x+w/2-13,y+71,x+w/2+13,y+71,PAL.timberD,0.9);
 tileRoof(g,x+8,y+3,w-16,48,10,PAL.brnR,PAL.brnRD,PAL.brnRL);
 // stone wall with grass top
 box(g,x+8,y+h-22,50,14,PAL.stone,1);box(g,x+w-58,y+h-22,50,14,PAL.stone,1);
 for(let i=0;i<5;i++){line(g,x+10+i*10,y+h-21,x+10+i*10,y+h-9,PAL.stoneD,0.8,0.8);line(g,x+w-56+i*10,y+h-21,x+w-56+i*10,y+h-9,PAL.stoneD,0.8,0.8)}
 box(g,x+w/2-14,y+h-18,28,9,'#cfcbbc',0.9);line(g,x+w/2-14,y+h-14,x+w/2+14,y+h-14,PAL.stoneD,0.8,0.8);
 // pine (cel clumps)
 line(g,x+22,y+h-20,x+30,y+h-50,PAL.timberD,3,1);
 for(const [cx,cy,rx,ry] of[[x+16,y+h-52,14,6],[x+32,y+h-60,12,6],[x+26,y+h-70,11,5]]){ell(g,cx,cy,rx,ry,PAL.tree,1);band(g,cx-rx*0.6,cy-ry*0.7,rx*0.9,ry*0.5,PAL.treeL,0.8)}
 ell(g,x+w-22,y+h-24,8,5,PAL.tree,1);ell(g,x+w-40,y+h-20,6,4,PAL.treeD,1)};
A.apartment=(g,x,y,w,h)=>{ // concrete 3-floor apartment: water tank, balconies, lit windows, bicycles
 flatShadow(g,x+6,y+h-7,w-6,7,0.2);
 box(g,x+3,y+h-9,w-6,8,PAL.conc,1);
 box(g,x+6,y+22,w-12,h-32,PAL.conc,1.1);                                  // facade
 band(g,x+7,y+h-40,w-14,2,PAL.concD,0.5);
 // roof slab + tank
 box(g,x+2,y+14,w-4,12,PAL.concL,1.1);band(g,x+3,y+22,w-6,3,PAL.concD,0.6);
 box(g,x+8,y+17,w-16,6,'#bdbbb4',0.8);
 g.save();rrect(g,x+36,y+2,16,19,3);g.fillStyle='#b8b6ae';g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();band(g,x+37,y+4,5,16,'#fff',0.22);ell(g,x+44,y+3.5,8,2.4,'#d3d1c9',1);g.restore();
 for(let f=0;f<2;f++){const by=y+34+f*40;
  box(g,x+9,by+22,w-18,6,'#66707c',0.9);for(let xx=x+11;xx<x+w-11;xx+=3.6)line(g,xx,by+23,xx,by+27,INK,0.5,0.8);
  window_(g,x+14,by+4,17,15,true);window_(g,x+w/2-8,by+4,17,15,true);window_(g,x+w-31,by+4,17,15,f===0)}
 // laundry on the rail
 box(g,x+16,y+32,8,7,'#e8e4d8',0.6);box(g,x+25,y+32,8,7,'#9bb3c8',0.6);box(g,x+w-26,y+32,8,7,'#d98a52',0.6);
 // bicycles at the base
 for(let i=0;i<3;i++)A._bike(g,x+14+i*13,y+h-18,0.55);
 box(g,x+w-22,y+h-24,14,14,'#8a929c',0.9)};
A._bike=(g,x,y,k=1)=>{g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';
 for(const cx of[8,26]){ell(g,cx,16,6.5,6.5,null,1.3);ell(g,cx,16,6.5,6.5,null,0.0)}
 line(g,8,16,16,8,INK,1.3);line(g,16,8,26,16,INK,1.3);line(g,16,8,19,16,INK,1.3);line(g,13,7,19,7,INK,1.3);line(g,24,8,26,16,INK,1.3);line(g,22,7,27,7,INK,1.3);
 g.restore()};
A.bicycle=(g,x,y,w,h)=>{flatShadow(g,x+5,y+h-5,w-8,3,0.16);A._bike(g,x+0.5,y+2,1);
 ell(g,x+8.5,y+18,6.4,6.4,null,0);for(const cx of[8,26]){g.beginPath();g.arc(x+0.5+cx,y+18,6.5,0,7);g.lineWidth=1.8;g.strokeStyle='#8f949c';g.stroke()}
 g.beginPath();g.arc(x+8.5,y+18,6.5,0,7);g.lineWidth=0.7;g.strokeStyle=INK;g.stroke();g.beginPath();g.arc(x+26.5,y+18,6.5,0,7);g.stroke()};
A.tree=(g,x,y,w,h)=>{ // round cel tree in a square planter
 flatShadow(g,x+8,y+h-6,w-10,5,0.2);
 box(g,x+8,y+h-22,w-16,18,PAL.stone,1);box(g,x+11,y+h-19,w-22,11,PAL.grassD,0.8);
 box(g,x+w/2-2.5,y+h-34,5,16,PAL.timber,0.9);
 const blobs=[[w/2,28,24],[w/2-14,36,14],[w/2+14,36,14],[w/2,16,16],[w/2-10,22,14],[w/2+11,22,14]];
 blobs.forEach(([cx,cy,r])=>ell(g,x+cx,y+cy,r,r*0.92,PAL.tree,0));
 blobs.forEach(([cx,cy,r])=>{g.beginPath();g.ellipse(x+cx,y+cy,r,r*0.92,0,0,7);g.fillStyle=PAL.tree;g.fill()});
 // outline the union
 g.save();g.globalCompositeOperation='destination-over';g.restore();
 g.save();g.lineWidth=1.1;g.strokeStyle=INK;blobs.forEach(([cx,cy,r])=>{g.beginPath();g.ellipse(x+cx,y+cy,r,r*0.92,0,0,7);g.stroke()});
 blobs.forEach(([cx,cy,r])=>{g.beginPath();g.ellipse(x+cx,y+cy,r-0.6,r*0.92-0.6,0,0,7);g.fillStyle=PAL.tree;g.fill()});
 g.restore();
 g.save();g.beginPath();g.ellipse(x+w/2,y+26,22,21,0,0,7);g.clip();                               // cel bands inside the crown
 g.fillStyle=PAL.treeD;g.beginPath();g.ellipse(x+w/2+9,y+37,24,18,0,0,7);g.fill();             // shade lower-right
 g.fillStyle=PAL.treeL;g.beginPath();g.ellipse(x+w/2-8,y+17,15,10,-0.4,0,7);g.fill();          // light upper-left
 for(let i=0;i<14;i++){const a=hash(i,7)*6.28,rr=hash(i,3)*17;line(g,x+w/2+Math.cos(a)*rr-2,y+26+Math.sin(a)*rr,x+w/2+Math.cos(a)*rr+2,y+26+Math.sin(a)*rr,PAL.treeD,0.9,0.5)}
 g.restore();
 g.save();g.lineWidth=1.1;g.strokeStyle=INK;g.beginPath();g.ellipse(x+w/2,y+26,22,21,0,0,7);g.stroke();g.restore()};
A.lamp=(g,x,y,w,h)=>{ // street lamp: curved arm, warm shade
 flatShadow(g,x+24,y+h-5,12,3,0.2);
 g.save();g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(x+30,y+h-6);g.lineTo(x+30,y+14);g.quadraticCurveTo(x+30,y+6,x+19,y+7);g.lineWidth=4.2;g.strokeStyle=INK;g.stroke();
 g.lineWidth=2.4;g.strokeStyle='#4a4d58';g.stroke();
 g.beginPath();g.moveTo(x+29.2,y+h-8);g.lineTo(x+29.2,y+16);g.lineWidth=0.9;g.strokeStyle='#8b90a0';g.stroke();g.restore();
 box(g,x+26,y+h-9,9,7,'#4a4d58',1,1.5);
 path(g,[[x+7,y+7],[x+23,y+7],[x+21,y+13],[x+9,y+13]]);fillStroke(g,'#5b5f6c',1);band(g,x+9,y+11,12,1.6,'#2e303a');
 ell(g,x+15,y+14.5,6,2,'#ffd68a',0.8)};
A.pole=(g,x,y,w,h)=>{ // wooden utility pole + transformer
 flatShadow(g,x+14,y+h-5,16,3,0.2);
 box(g,x+19,y+4,8,h-6,PAL.timber,1);band(g,x+20,y+5,2.4,h-8,PAL.timberL,0.7);band(g,x+24,y+5,2,h-8,PAL.timberD,0.6);
 box(g,x+3,y+7,40,4.5,PAL.timber,1);band(g,x+4,y+8,38,1.3,PAL.timberL,0.7);box(g,x+8,y+14,30,3.5,PAL.timber,1);
 for(const ix of[5,11,35,41]){box(g,x+ix-1.2,y+3,2.4,4.5,'#d9d6cc',0.8)}
 box(g,x+28,y+40,12,24,'#aeb2b8',1,2.5);band(g,x+29.5,y+42,3,20,'#fff',0.28);band(g,x+28.5,y+56,11,7,'#000',0.12);box(g,x+30,y+37,8,4,'#7c828a',0.9);
 line(g,x+27,y+30,x+34,y+38,INK,1)};
A.plants=(g,x,y,w,h)=>{for(let i=0;i<3;i++){ell(g,x+8+i*8,y+h-8,6,5,PAL.grassD,1);band(g,x+4+i*8,y+h-13,5,2,PAL.grassL,0.8)}};
// cars from above: outlined body, one light band, bluish glass, tail/head lights
A.car=(g,x,y,w,h,col,colD,colL,roof)=>{
 g.save();g.fillStyle='rgba(20,18,32,0.24)';rrect(g,x+3,y+4,w-3,h-3,6);g.fill();g.restore();
 box(g,x+2,y+1,w-4,h-3,col,1.1,7);
 g.save();rrect(g,x+2,y+1,w-4,h-3,7);g.clip();band(g,x+w/2+4,y,w,h,colD,0.55);band(g,x+3,y+2,3,h-6,colL,0.6);g.restore();
 // windscreens + roof
 box(g,x+5,y+h*0.17,w-10,10,PAL.glass,0.9,2);band(g,x+7,y+h*0.17+2,6,6,PAL.glint,0.55);
 box(g,x+5,y+h*0.62,w-10,9,PAL.glass,0.9,2);
 box(g,x+6,y+h*0.17+11,w-12,h*0.45-11,roof||colL,0.9,3);
 line(g,x+w/2,y+h*0.17+13,x+w/2,y+h*0.62-2,colD,0.8,0.6);
 // mirrors
 for(const sx of[x+0.5,x+w-3.5])box(g,sx,y+h*0.30,3,4,colD,0.8);
 box(g,x+6,y+h-5,6,2.4,'#f0d38a',0.6);box(g,x+w-12,y+h-5,6,2.4,'#f0d38a',0.6);   // lights (oncoming: facing down)
 box(g,x+6,y+2,6,2,'#a8372f',0.6);box(g,x+w-12,y+2,6,2,'#a8372f',0.6)};
A.car_white=(g,x,y,w,h)=>A.car(g,x,y,w,h,'#e7e4dc','#bfbcb2','#f6f4ee','#efede6');
A.car_red=(g,x,y,w,h)=>A.car(g,x,y,w,h,'#b3524b','#8c3f3c','#cd6e63','#bf5d55');
A.car_kei=(g,x,y,w,h)=>A.car(g,x,y,w-4,h,'#b9bcc2','#8f939c','#d6d8dc','#c6c9ce');
function pixelSprite(w,h,parts){
 const lab=new Array(w*h).fill(null);const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const t=tmp.getContext('2d');
 for(const p of parts){t.clearRect(0,0,w,h);t.fillStyle='#000';t.strokeStyle='#000';t.save();t.translate(1,1);p.draw(t);t.restore();
  const d=t.getImageData(0,0,w,h).data,M=new Uint8Array(w*h);for(let i=0;i<w*h;i++)M[i]=d[i*4+3]>=(p.thr||112)?1:0;
  const at=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:M[y*w+x];let n=0;for(let i=0;i<w*h;i++)n+=M[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!M[y*w+x])continue;let c=p.c;
   if(n>=14&&!p.flat){if(p.l&&!at(x-1,y-1)&&!at(x,y-1)||p.l&&!at(x-1,y)&&!at(x-1,y-1))c=p.l;else if(p.d&&(!at(x+1,y)||!at(x,y+1)||!at(x+1,y+1)))c=p.d}
   lab[y*w+x]=c}
  if(p.sep){const L2=lab.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(M[y*w+x])continue;if(!L2[y*w+x])continue;if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))lab[y*w+x]=p.sep}}
  if(p.px)for(const [x,y,c] of p.px){const X=x+1,Y=y+1;if(X>=0&&Y>=0&&X<w&&Y<h)lab[Y*w+X]=c}}
 const out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d');
 const has=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&lab[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=lab[y*w+x];if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}else if(has(x-1,y)||has(x+1,y)||has(x,y-1)||has(x,y+1)){g.fillStyle=INK;g.fillRect(x,y,1,1)}}
 return out}
const P_=(f)=>f; const circ=(t,x,y,rx,ry,rot=0)=>{t.beginPath();t.ellipse(x,y,rx,ry,rot,0,7);t.fill()};
const poly=(t,pts)=>{t.beginPath();pts.forEach((p,i)=>i?t.lineTo(p[0],p[1]):t.moveTo(p[0],p[1]));t.closePath();t.fill()};
const limb=(t,pts,wd)=>{t.lineWidth=wd;t.lineCap='round';t.lineJoin='round';t.beginPath();pts.forEach((p,i)=>i?t.lineTo(p[0],p[1]):t.moveTo(p[0],p[1]));t.stroke()};
const TIRE='#2b2933',HUB='#b6b6c4',SKIN='#efc9a0',SKIND='#cf9f7a',HAIR='#1f1d28',HAIRL='#3b3d55',SHOE='#ebe7dc';
function spriteAoi(){ // Aoi: mint helmet, long dark hair flowing back, dark-green uniform, bare knees, black boots, mint scooter
 const GJ='#3a6e52',GJD='#274b38',GJL='#5a9877',MINT='#83dac0',MINTD='#58aa95',MINTL='#b4f0de';
 return pixelSprite(18,27,[
  {c:TIRE,flat:1,draw:t=>circ(t,14.8,18.2,1.6,2.2)},
  {c:MINT,d:MINTD,l:MINTL,draw:t=>{poly(t,[[3.6,18.4],[3.8,21.6],[7,22.4],[10.8,21],[12.6,19],[13,16.6],[10.6,16.2],[8.6,17.4],[5,17]]);poly(t,[[12.6,11.2],[14.6,10.6],[15.6,17],[13.4,17.8]])}},
  {c:'#4a4856',flat:1,draw:t=>limb(t,[[11.8,10],[16.4,8.8]],1.3)},
  {c:TIRE,flat:1,px:[[3,22,HUB],[3,23,HUB]],draw:t=>circ(t,3.4,22.2,2.2,3)},
  {c:HAIR,flat:1,draw:t=>{poly(t,[[7,3.2],[3.4,4.6],[1.4,8.6],[0.4,13.8],[0.8,18],[2.4,16.6],[3.2,12.6],[4.8,9],[7,6.4]])}},
  {c:HAIRL,flat:1,px:[[2,8,HAIRL],[1,12,HAIRL],[2,13,HAIRL],[1,16,HAIRL]],draw:t=>{}},
  {c:SKIN,flat:1,draw:t=>{limb(t,[[6.6,15],[10.8,16.2]],2.6);limb(t,[[10.8,16.2],[11.8,19.2]],2)}},
  {c:'#2a2630',flat:1,draw:t=>circ(t,12.2,20.4,1.9,1.3,0.3)},
  {c:GJD,flat:1,draw:t=>poly(t,[[4.6,13],[10.8,12.4],[11.8,15.6],[4.6,16.2]])},      // skirt
  {sep:'#1b2a22',c:GJ,l:GJL,draw:t=>poly(t,[[3.8,14],[4.4,9.6],[7,7.2],[11.8,6.6],[13,9.2],[10.8,12.8],[9.8,14.2]])},
  {c:'#efe9da',flat:1,draw:t=>poly(t,[[6.8,6.8],[10,6.4],[9.2,8.6],[7.6,8.6]])},     // white collar
  {c:'#6b4a2e',flat:1,draw:t=>limb(t,[[4.8,13.2],[10.6,12.4]],0.9)},               // belt
  {c:GJ,flat:1,draw:t=>limb(t,[[11.4,8.2],[13.4,10.6],[15.4,9.2]],2)},
  {c:SKIN,flat:1,draw:t=>circ(t,15.9,8.9,1,1)},
  {c:SKIN,flat:1,draw:t=>circ(t,8,5.8,1.3,1.1)},
  {c:HAIR,flat:1,draw:t=>poly(t,[[5.8,3.4],[7.8,2.4],[7,6.4],[5,7]])},
  {sep:'#2d6a58',c:MINT,d:MINTD,l:MINTL,draw:t=>circ(t,9.4,3.1,3,3)},
  {c:'#e2f7ee',flat:1,draw:t=>poly(t,[[7.6,1.2],[9.4,0.6],[9.6,1.8],[8,2.4]])},
  {c:'#2c3a4e',flat:1,draw:t=>poly(t,[[10.8,2.4],[12.2,2.8],[12,4.6],[10.6,4.4]])}
 ])}
function spriteRyo(){ // Ryo: red helmet with black spiky hair sticking out, black gakuran, red scooter
 const RB='#e24c3c',RBD='#a8332f',RBL='#fa7a62',BJ='#2a2b36',BJD='#1b1b23',BJL='#4a4b60';
 return pixelSprite(20,29,[
  {c:TIRE,flat:1,draw:t=>circ(t,16.6,20.6,1.8,2.4)},
  {c:RB,d:RBD,l:RBL,draw:t=>{poly(t,[[3.6,20.4],[3.8,24.6],[8,25.2],[12.6,23],[14.4,19.4],[11.2,18.2],[9,19.8],[5,19]]);poly(t,[[13,11.8],[16,11.2],[17.2,18.8],[14.2,19.6]])}},
  {c:'#4a4856',flat:1,draw:t=>limb(t,[[12.2,10.8],[17.6,9.8]],1.3)},
  {c:TIRE,flat:1,px:[[3,24,HUB],[3,25,HUB]],draw:t=>circ(t,3.4,24,2.4,3.2)},
  {c:BJD,flat:1,draw:t=>{limb(t,[[7,17.4],[12,17.8]],3.1);limb(t,[[12,17.8],[12.6,22]],2.4)}},
  {c:SHOE,flat:1,draw:t=>circ(t,13,23,2.1,1.2,0.2)},
  {sep:'#0f0f14',c:BJ,d:BJD,l:BJL,draw:t=>poly(t,[[4,18.2],[4.4,12.6],[7.2,8.6],[12.6,7.6],[14.2,10.8],[11.8,14],[10.6,18.4]])},
  {c:'#c9473f',flat:1,draw:t=>limb(t,[[7.8,8.8],[11.6,8.2]],0.9)},                   // red shirt at the collar
  {c:BJ,d:BJD,l:BJL,draw:t=>limb(t,[[12.4,9.8],[15.2,12.6],[17.6,10.4]],2.2)},
  {c:SKIN,flat:1,draw:t=>circ(t,17.9,10.2,1,1)},
  {c:HAIR,flat:1,draw:t=>{poly(t,[[6.4,2.4],[2,0.4],[6,4.8]]);poly(t,[[6,4.6],[1.2,5.4],[6.2,7.4]]);poly(t,[[6.8,6.8],[2.6,9.8],[7.6,8.8]]);poly(t,[[8.6,1.4],[8.2,-1.2],[11,0.8]])}},
  {sep:'#6e1f1d',c:RB,d:RBD,l:RBL,draw:t=>circ(t,10,4.6,4,4.2)},
  {c:'#ffc89a',flat:1,draw:t=>poly(t,[[7.6,2],[10,1.2],[10.4,2.6],[8.2,3.6]])},
  {c:'#262531',flat:1,draw:t=>poly(t,[[11.8,3.8],[13.8,4.2],[13.6,6.4],[11.6,6.2]])}
 ])}
function spriteBan(lean=0,W=15,H=37,ox=0,oy=0){ // Ban: slicked dark hair, light grey-lilac jacket, blue jeans, black bike with a red tail light, seen from behind
 const JK='#8e93ab',JKD='#6b7088',JKL='#b0b4c8',BK='#2b2933';
 const PARTS=[
  {c:BK,flat:1,draw:t=>{limb(t,[[6.5,28],[6.5,34.6]],3.2)}},                         // rear wheel
  {c:'#6a6878',flat:1,px:[[6,33,'#6a6878'],[6,31,'#6a6878']],draw:t=>{}},
  {c:'#3a3846',d:BK,l:'#55536a',draw:t=>{poly(t,[[3.2,24],[9.8,24],[10.6,29.4],[2.6,29.4]])}},  // tail fairing
  {c:'#e2483f',flat:1,draw:t=>poly(t,[[3.8,26],[9.2,26],[9.6,27.8],[3.4,27.8]])},   // tail light
  {c:'#ff9a86',flat:1,px:[[4,26,'#ff9a86'],[5,26,'#ff9a86']],draw:t=>{}},
  {c:'#3e5a8c',d:'#2d4468',l:'#5878ad',draw:t=>{limb(t,[[3.4,17],[2.8,23.6]],3.4);limb(t,[[9.6,17],[10.2,23.6]],3.4)}},   // jeans
  {c:'#2a2630',flat:1,draw:t=>{circ(t,2.6,24.6,1.5,1.2);circ(t,10.4,24.6,1.5,1.2)}},        // boots
  {c:JK,d:JKD,l:JKL,draw:t=>poly(t,[[1.4,8.6],[3.6,6.8],[9.4,6.8],[11.6,8.6],[11.4,16.4],[9.6,19.6],[3.4,19.6],[1.6,16.4]])},   // jacket back
  {c:JKD,flat:1,draw:t=>{limb(t,[[6.5,8],[6.5,17.6]],0.7)}},                        // centre vent
  {c:JKL,flat:1,draw:t=>{limb(t,[[2.6,18.4],[10.4,18.4]],0.7)}},                    // hem
  {c:JK,d:JKD,l:JKL,draw:t=>{limb(t,[[2,9.4],[0.6,6]],2.2);limb(t,[[11,9.4],[12.4,6]],2.2)}},    // arms out to the bars
  {c:BK,flat:1,draw:t=>{limb(t,[[0.2,4.8],[12.8,4.8]],1.2)}},                       // handlebar
  {c:SKIN,flat:1,draw:t=>{circ(t,0.7,5.2,0.9,0.9);circ(t,12.3,5.2,0.9,0.9)}},
  {c:SKIN,flat:1,draw:t=>{circ(t,3.4,3,0.9,1.1);circ(t,9.6,3,0.9,1.1)}},                // ears
  {c:HAIR,d:'#15141c',l:HAIRL,draw:t=>circ(t,6.5,2.6,3.4,3.1)},
  {c:HAIRL,flat:1,px:[[5,0,HAIRL],[7,0,HAIRL],[6,1,HAIRL],[4,2,HAIRL],[8,2,HAIRL]],draw:t=>{}}
 ];
 return pixelSprite(W,H,PARTS.map(p=>({...p,px:(lean||ox||oy)?undefined:p.px,draw:lean||ox||oy?(t=>{t.save();t.translate(ox+6.5,oy+28);t.rotate(lean);t.translate(-6.5,-28);p.draw(t);t.restore()}):p.draw})))}
// ======================= CHASE RESTYLE: everything below turns the old pixel atlas into code-painted overworld cel art =======================
const SS=3, mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// paint at 3x then box-filter down to 1x: soft anti-aliased edges, thin (1px) ink lines, no scaled-up pixel art
function boxDown(src,w,h){const sd=src.getContext('2d').getImageData(0,0,w*SS,h*SS).data,out=mk(w,h),og=out.getContext('2d'),od=og.createImageData(w,h),D=od.data,n=SS*SS;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0,a=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const o=(((y*SS+j)*w*SS)+x*SS+i)*4,al=sd[o+3];r+=sd[o]*al;g+=sd[o+1]*al;b+=sd[o+2]*al;a+=al}
  const o=(y*w+x)*4;if(a<255*n*0.06){D[o+3]=0;continue}D[o]=r/a;D[o+1]=g/a;D[o+2]=b/a;D[o+3]=Math.min(255,a/n)}
 og.putImageData(od,0,0);return out}
function paintBox(w,h,fn){const c=mk(w*SS,h*SS),g=c.getContext('2d');g.scale(SS,SS);g.imageSmoothingEnabled=true;fn(g,0,0,w,h);return boxDown(c,w,h)}
// the game's own meta() (top / foot / head x / foot x of the alpha box) so new art can be lined up on the old hit boxes
function metaOf(im){const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let top=1e9,foot=-1;const rows=[];
 for(let y=0;y<h;y++){let a=1e9,b=-1;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>0){a=Math.min(a,x);b=Math.max(b,x)}rows.push([a,b]);if(b>=0){top=Math.min(top,y);foot=Math.max(foot,y)}}
 const avg=(y0,y1)=>{let s=0,n=0;for(let y=y0;y<=y1;y++)if(rows[y]&&rows[y][1]>=0){s+=(rows[y][0]+rows[y][1])/2;n++}return n?s/n:w/2};
 return {top,foot,hx:avg(top,top+7),cx:avg(foot-5,foot)}}
// put a small sprite on a W x H canvas so its head lands on the old head (hx) and its top on the old top
function putOn(W,H,sp,old,dx=0,dy=0){const c=mk(W,H),m=metaOf(sp);const x=Math.round(old[2]-m.hx)+dx,y=Math.round(old[0]-m.top)+dy;c.getContext('2d').drawImage(sp,x,y);return {c,x,y,m}}

// ---------- more env painters ----------
const SHOPV=[ // [sign, signD, text, awning, wall, wallD, roof, shuttered, goods]
 ['#3f7f4a','#2e6038','八百屋','#4f78b8','#d2c7a9','#b3a785','#585a6a',0,['#d9892f','#e8e3cf','#d9892f','#6f9a63','#e8e3cf','#6f90c8']],
 ['#3a5ca0','#2b4478','本屋','#e0aa34','#c5c1b6','#a4a094','#4d5a6e',1,[]],
 ['#2f8f94','#226d72','薬局','#4f78b8','#d2c7a9','#b3a785','#4d5a6e',1,[]],
 ['#7a4636','#5a3226','喫茶','#4f78b8','#c9c2b0','#aaa38f','#6b5646',0,['#d9892f','#d9892f','#6f90c8','#d9892f','#e0aa34','#d9892f']],
 ['#a63a3a','#832a2c','酒店','#4f78b8','#d2c7a9','#b3a785','#585a6a',0,['#e8e3cf','#6f9a63','#e0aa34','#d9892f','#c9473f','#e0aa34']],
 ['#4e4a86','#383566','時計店','#c9473f','#d2c7a9','#b3a785','#4a4a5e',1,[]],
 ['#2f66a8','#224d82','電器','#e0aa34','#c5c1b6','#a4a094','#4d5a6e',0,['#e0aa34','#6f9a63','#e0aa34','#c9473f','#e8e3cf','#6f9a63']],
 ['#2a6f8c','#1f536a','魚屋','#e0aa34','#d2c7a9','#b3a785','#4d5a6e',1,[]],
 ['#b07a1e','#8a5e14','文具','#e0aa34','#c9c2b0','#aaa38f','#6b5646',0,['#d9892f','#6f9a63','#e8e3cf','#c9473f','#e0aa34','#6f9a63']],
 ['#7a6a40','#5a4d2e','米店','#c9473f','#c9c2b0','#aaa38f','#585a6a',0,['#e0aa34','#c9473f','#6f90c8','#e8e3cf','#6f9a63','#6f90c8']]];
const CJK="'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans CJK JP','Noto Sans JP','Yu Gothic','Meiryo','MS Gothic',sans-serif";
A.mshop=(g,x,y,w,h,v)=>{const [sg,sgD,tx,aw,wl,wlD,rf,shut,goods]=SHOPV[v];
 flatShadow(g,x+3,y+h-6,w-3,5,0.18);
 box(g,x+2,y+6,w-4,h-12,wl,1.1);band(g,x+3,y+7,w-6,2.5,PAL.creamL,0.5);band(g,x+w-22,y+7,19,h-14,wlD,0.25);
 tileRoof(g,x,y,w,8,3,rf,'#3d4150','#6d7487',false);
 window_(g,x+9,y+14,22,15,v%2===0);box(g,x+60,y+16,14,6,'#e4e1d4',0.8);for(let i=0;i<3;i++)line(g,x+62,y+17.5+i*1.6,x+72,y+17.5+i*1.6,'#9a988f',0.6,0.9);
 box(g,x+4,y+34,w-8,14,sg,1.1,1);band(g,x+5,y+35,w-10,2,'#ffffff',0.16);band(g,x+5,y+44,w-10,3,sgD,0.7);
 g.save();g.font='bold 11px '+CJK;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4f0e4';g.strokeStyle=sgD;g.lineWidth=0.5;g.fillText(tx,x+w/2,y+41.5);g.restore();
 // striped awning
 const ay=y+50;g.save();g.beginPath();g.rect(x+2,ay,w-4,8);g.clip();for(let i=0;i*7<w;i++){g.fillStyle=i%2?'#efe9da':aw;g.fillRect(x+2+i*7,ay,7,8)}band(g,x+2,ay+5.5,w-4,2.5,'#000',0.14);g.restore();box(g,x+2,ay,w-4,8,null,1,0);
 // shop front
 box(g,x+5,y+62,w-10,23,'#2a2630',1,0);
 if(shut){g.save();g.beginPath();g.rect(x+6,y+63,w-12,21);g.clip();g.fillStyle='#a2a8b0';g.fillRect(x+6,y+63,w-12,21);for(let yy=y+65;yy<y+85;yy+=3)line(g,x+6,yy,x+w-6,yy,'#7e848d',0.8,0.95);band(g,x+6,y+81,w-12,3,'#6d737c',0.55);g.restore()}
 else{band(g,x+6,y+63,w-12,9,'#e6b36a',0.9);band(g,x+6,y+63,w-12,2,'#f6dca0',0.8);band(g,x+6,y+72,w-12,2,'#8a5a30',0.8);
  goods.forEach((c,i)=>box(g,x+10+i*13.6,y+75,8,6,c,0.7,1))}
 band(g,x+2,y+h-7,w-4,5,'#b4b2ab',1);line(g,x+2,y+h-7,x+w-2,y+h-7,INK,0.9)};
A.station=(g,x,y,w,h)=>{flatShadow(g,x+4,y+h-8,w-4,8,0.2);
 box(g,x+1,y+22,w-2,h-30,PAL.plaster,1.1);band(g,x+2,y+23,w-4,3,PAL.conc,0.7);band(g,x+2,y+h-18,w-4,10,PAL.plasterD,0.35);
 for(let yy=y+32;yy<y+h-12;yy+=9)line(g,x+2,yy,x+w-2,yy,PAL.plasterD,0.7,0.55);
 tileRoof(g,x,y,w,22,4,'#454c5c','#343a48','#5f6880',false);
 // name board
 box(g,x+34,y+20,w-68,48,'#f2f0e8',1.2,1);band(g,x+35,y+57,w-70,10,'#2d8a5a',1);line(g,x+35,y+57,x+w-35,y+57,INK,0.8);
 g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#25212b';g.font='bold 22px '+CJK;g.fillText('狐ヶ丘駅',x+w/2,y+37);g.font='bold 7px sans-serif';g.fillStyle='#f2f0e8';g.fillText('KITSUNEGAOKA STATION',x+w/2,y+62.5);g.restore();
 for(const sx of[x+7,x+w-23])for(let i=0;i<3;i++)box(g,sx+i*5.4,y+32,4.4,8,'#e8c06a',0.7,0.5);
 // clock
 ell(g,x+w/2,y+81,7,7,'#f6f4ec',1);line(g,x+w/2,y+81,x+w/2,y+76,INK,0.9);line(g,x+w/2,y+81,x+w/2+3.4,y+82.4,INK,0.9);
 // left: ticket machines window, centre: glass doors, right: ticket counter
 box(g,x+16,y+82,60,52,'#5d7ea8',1.1,1);band(g,x+17,y+83,58,5,'#8ea8c6',0.5);for(let i=0;i<4;i++){box(g,x+22+i*13,y+94,9,22,'#e8ebe6',0.8,1);band(g,x+24+i*13,y+98,5,4,'#4cae7a',1)}
 box(g,x+w/2-45,y+86,90,58,'#2c3140',1.2,0);band(g,x+w/2-44,y+87,88,48,'#ecc47c',1);band(g,x+w/2-44,y+112,88,23,'#d8a458',0.9);
 for(const gx of[-45,-15,15,45])line(g,x+w/2+gx,y+87,x+w/2+gx,y+h-8,'#b8b3a6',2.2,1);band(g,x+w/2-44,y+h-16,88,8,'#2a2c3c',1);
 box(g,x+w-76,y+82,60,52,'#5d7ea8',1.1,1);box(g,x+w-76,y+82,60,12,'#3a62a8',1,0);g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='bold 9px '+CJK;g.fillText('きっぷ',x+w-46,y+88.5);g.restore();
 band(g,x+w-74,y+96,56,36,'#ecc47c',1);box(g,x+w-54,y+102,16,24,'#3a3a52',0.9,1);ell(g,x+w-46,y+108,3.4,3.6,'#efc9a0',0.8);
 lightSpill(g,x+w/2-60,y+h-12,120,20,0.5);band(g,x+1,y+h-8,w-2,8,'#b4b2ab',1);line(g,x+1,y+h-8,x+w-1,y+h-8,INK,1)};
A.bikeshed=(g,x,y,w,h)=>{flatShadow(g,x+8,y+h-6,w-8,6,0.2);
 box(g,x+4,y+34,w-8,h-38,'#b4b2ab',1,0);for(let xx=x+14;xx<x+w-8;xx+=14)line(g,xx,y+36,xx,y+h-6,'#9f9d97',0.7,0.8);
 for(let i=0;i<5;i++){A._bike(g,x+14+i*22,y+30,0.85)}
 for(const px of[x+6,x+w-8])box(g,px,y+18,3,h-26,'#6a6f78',0.9,0.5);
 tileRoof(g,x,y,w,26,6,'#4f6a58','#3a5144','#6b8a74',false)};
A.booth=(g,x,y,w,h)=>{flatShadow(g,x+3,y+h-5,w-3,4,0.2);
 box(g,x+3,y+12,w-6,h-16,PAL.plaster,1.1);box(g,x,y+4,w,9,'#4f6a58',1.1,1);band(g,x+1,y+5,w-2,2.5,'#6b8a74',1);
 window_(g,x+6,y+17,16,13,true);ell(g,x+13,y+24,3,3.4,'#3a3a52',0.7);box(g,x+24,y+17,8,19,PAL.timberD,1);
 box(g,x+22,y+30,13,6,'#3a62a8',0.8,0.5);band(g,x+24,y+31.5,9,3,'#fff',0.85);lightSpill(g,x+2,y+h-4,w-4,10,0.4)};
A.phonebooth=(g,x,y,w,h)=>{flatShadow(g,x+2,y+h-4,w,3,0.2);box(g,x+1,y+3,w-2,h-6,'#9fc6c8',1.1,1);band(g,x+2,y+4,w-4,3,'#cfe6e4',0.8);box(g,x+4,y+10,w-8,10,'#3f8f6a',0.8,0.5);box(g,x+1,y+1,w-2,4,'#3f8f6a',1,1)};
A.lotsign=(g,x,y,w,h)=>{for(const px of[x+14,x+w-16])box(g,px,y+30,2.4,h-30,'#5a5f6a',0.9);
 box(g,x+2,y+3,w-4,30,'#3a62a8',1.2,1.5);band(g,x+3,y+4,w-6,3,'#fff',0.18);
 g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4f0e4';g.font='bold 15px '+CJK;g.fillText('駐輪場',x+w/2,y+14);g.font='bold 8px sans-serif';g.fillStyle='#ffd65a';g.fillText('BIKES',x+w/2,y+26);g.restore()};
const PBIKE=['#b3524b','#e7e4dc','#4d6fa8','#34323e','#4f8f6a','#c7a64a','#8a5aa0','#a0a4ac','#d27a3a','#3f8f94'];
A.pbike=(g,x,y,w,h,v)=>{const c=PBIKE[v],cd=v===1?'#bfbcb2':'#00000030';flatShadow(g,x+3,y+h-5,w-3,3,0.18);
 box(g,x+5.5,y+h-12,4,10,TIRE,0.8,1.5);box(g,x+3,y+11,w-6,14,c,1,4);band(g,x+4,y+22,w-8,3,'#000',0.14);band(g,x+4.5,y+12,3,8,'#fff',0.28);
 box(g,x+4.5,y+13,w-9,6,'#34323e',0.8,2.5);box(g,x+4,y+6,w-8,5,'#4a4856',0.8,1.5);line(g,x+0.5,y+5.5,x+w-0.5,y+5.5,INK,1.6);line(g,x+0.8,y+5.5,x+w-0.8,y+5.5,'#8b90a0',0.8);
 box(g,x+5.5,y+h-9,4,1.8,'#d8463c',0.5,0.5)};
A.paylock=(g,x,y,w,h)=>{box(g,x+1,y+1,w-2,h-2,'#8b90a0',0.9,1);band(g,x+2,y+2,w-4,2,'#c0c4d0',0.9);ell(g,x+w/2,y+h-3.4,1,1,'#4cae7a',0.4)};
A.lantern=(g,x,y,w,h)=>{line(g,x+w/2,y,x+w/2,y+2,INK,0.8);ell(g,x+w/2,y+6,3.2,3.6,'#d9482f',0.9);band(g,x+w/2-1.6,y+3.4,1.2,4,'#ff9f78',0.9);line(g,x+w/2-2.4,y+4.2,x+w/2+2.4,y+4.2,'#6a2a22',0.5)};
A.signstand=(g,x,y,w,h)=>{flatShadow(g,x+1,y+h-3,w-1,2,0.2);g.save();g.lineCap='round';line(g,x+2,y+h-2,x+4,y+4,INK,2);line(g,x+w-2,y+h-2,x+w-4,y+4,INK,2);g.restore();box(g,x+1.5,y+1.5,w-3,h-6,'#34524a',1,1);for(let i=0;i<3;i++)line(g,x+3.4,y+5+i*2.6,x+w-3.4,y+5+i*2.6,'#e8e3cf',0.8,0.9)};
A.crates=(g,x,y,w,h)=>{flatShadow(g,x+1,y+h-3,w,3,0.2);box(g,x+1,y+6,w-3,h-8,PAL.timberL,1,0.8);band(g,x+2,y+7,w-5,2,'#fff',0.2);for(let yy=y+10;yy<y+h-3;yy+=4)line(g,x+1,yy,x+w-2,yy,PAL.timberD,0.7,0.8);box(g,x+4,y+1,w-8,6,'#c5a577',0.9,0.8);line(g,x+w/2-1,y+1.5,x+w/2-1,y+6.5,'#8a6a40',0.6)};
A.barrel=(g,x,y,w,h,f)=>{flatShadow(g,x+2,y+h-3,w-2,3,0.2);box(g,x+1,y+1,w-2,h-4,'#a8794f',1.1,5);g.save();rrect(g,x+1,y+1,w-2,h-4,5);g.clip();
 for(let i=0;i<5;i++){const yy=y+1+((i*3.4+f*0.85)%(h-4));line(g,x+1,yy,x+w-1,yy,'#7a5434',0.8,0.9)}band(g,x+1,y+1,w-2,3,'#d8a874',0.55);band(g,x+1,y+h-8,w-2,4,'#000',0.16);g.restore();
 for(const bx of[x+5,x+w-6.4])box(g,bx,y+0.6,1.8,h-3.4,'#5a6477',0.6,0.4);box(g,x+1,y+1,w-2,h-4,null,1.1,5)};
A.band_bike=(g,x,y,w,h)=>{g.save();flatShadow(g,x+4,y+h-6,w-5,5,0.2);g.translate(x+w/2,y+h/2);g.rotate(-0.62);
 box(g,-2,-14,4,10,TIRE,0.8,1.5);box(g,-2,6,4,10,TIRE,0.8,1.5);box(g,-4.4,-6,8.8,15,'#3a3846',1,3.5);band(g,-3,-5,2,11,'#6a6878',0.6);box(g,-3.4,2,6.8,6,'#2a2630',0.8,2);
 line(g,-9,-8,9,-8,INK,1.8);line(g,-8.6,-8,8.6,-8,'#8b90a0',0.8);box(g,-2,14,4,2,'#e2483f',0.5,0.5);g.restore()};
A.tree3=(g,x,y,w,h)=>{A.tree(g,x,y,58,76);A.tree(g,x+38,y,58,76);A.tree(g,x+76,y,58,76)};
A.sedan=(g,w,h,col,colD,colL,roof)=>{for(const sy of[0.20,0.70]){box(g,0.4,h*sy,2.8,9,TIRE,0.7,1);box(g,w-3.2,h*sy,2.8,9,TIRE,0.7,1)}A.car(g,0,0,w,h,col,colD,colL,roof)};
A.kei=(g,w,h,col,colD,colL,roof)=>{for(const sy of[0.18,0.70]){box(g,0.4,h*sy,2.8,9,TIRE,0.7,1);box(g,w-3.2,h*sy,2.8,9,TIRE,0.7,1)}A.car(g,1,0,w-2,h,col,colD,colL,roof)};
A.truck=(g,w,h,col,colD,colL)=>{for(const sy of[0.12,0.46,0.74]){box(g,0.4,h*sy,2.8,9,TIRE,0.7,1);box(g,w-3.2,h*sy,2.8,9,TIRE,0.7,1)}
 g.save();g.fillStyle='rgba(20,18,32,0.24)';rrect(g,4,4,w-4,h-3,4);g.fill();g.restore();
 const ch=h*0.36,cy=h-ch;   // cab at the bottom (oncoming: facing down), cargo box above it
 box(g,3,1,w-6,cy+2,'#cfd2d6',1.1,2);band(g,4,2,w-8,3,'#fff',0.35);band(g,w/2+3,2,w,cy,'#000',0.1);for(let yy=8;yy<cy-2;yy+=7)line(g,4,yy,w-4,yy,'#9a9ea6',0.8,0.9);
 box(g,3,cy,w-6,ch-1,col,1.1,4);g.save();rrect(g,3,cy,w-6,ch-1,4);g.clip();band(g,w/2+4,cy,w,ch,colD,0.55);band(g,4,cy+1,3,ch-4,colL,0.6);g.restore();
 box(g,6,cy+3,w-12,8,PAL.glass,0.9,2);band(g,8,cy+5,6,4,PAL.glint,0.55);box(g,7,cy+13,w-14,4,colL,0.8,1.5);
 for(const sx of[0.5,w-3.5])box(g,sx,cy+4,3,4,colD,0.8);box(g,6,h-5,5,2.4,'#f0d38a',0.6);box(g,w-11,h-5,5,2.4,'#f0d38a',0.6);box(g,w/2-4,h-4.4,8,2.2,'#e8e3cf',0.5)};
// ---------- riders (same pixel-snapped technique as the approved diagonal sprites): rear view for 'up', lean for wobble, boost flames ----------
function rearRider(ch,f,lean){const aoi=ch==='aoi';
 const SC=aoi?'#83dac0':'#e24c3c',SCD=aoi?'#58aa95':'#a8332f',SCL=aoi?'#b4f0de':'#fa7a62';
 const GJ='#3a6e52',GJD='#274b38',GJL='#5a9877',BJ='#2a2b36',BJD='#1b1b23',BJL='#4a4b60';
 const rot=(t,fn)=>{t.save();t.translate(7,27);t.rotate(lean);t.scale(0.86,1);t.translate(-7,-27);fn(t);t.restore()};
 const P=[
  {c:TIRE,flat:1,px:[[7,26+f,HUB]],draw:t=>rot(t,u=>limb(u,[[7,24],[7,30.4]],3))},
  {c:SC,d:SCD,l:SCL,draw:t=>rot(t,u=>poly(u,[[3,18.4],[11,18.4],[11.8,25],[2.2,25.4]]))},
  {c:'#d8463c',flat:1,draw:t=>rot(t,u=>poly(u,[[5,23.6],[9,23.6],[9.2,25.2],[4.8,25.2]]))},
  aoi?{c:SKIN,flat:1,draw:t=>rot(t,u=>{limb(u,[[3.6,15],[3,21.4]],2.2);limb(u,[[10.4,15],[11,21.4]],2.2)})}
     :{c:BJD,flat:1,draw:t=>rot(t,u=>{limb(u,[[3.6,15],[3,21.4]],2.8);limb(u,[[10.4,15],[11,21.4]],2.8)})},
  aoi?{c:'#2a2630',flat:1,draw:t=>rot(t,u=>{circ(u,2.8,22.4,1.5,1.3);circ(u,11.2,22.4,1.5,1.3)})}
     :{c:SHOE,flat:1,draw:t=>rot(t,u=>{circ(u,2.8,22.4,1.6,1.3);circ(u,11.2,22.4,1.6,1.3)})},
  aoi?{c:GJD,flat:1,draw:t=>rot(t,u=>poly(u,[[2.8,15],[11.2,15],[12,18.8],[2,18.8]]))}:{c:BJD,flat:1,draw:t=>{}},
  aoi?{sep:'#1b2a22',c:GJ,d:GJD,l:GJL,draw:t=>rot(t,u=>poly(u,[[1.8,8.8],[3.8,6.8],[10.2,6.8],[12.2,8.8],[11.8,15.4],[10,16.4],[4,16.4],[2.2,15.4]]))}
     :{sep:'#0f0f14',c:BJ,d:BJD,l:BJL,draw:t=>rot(t,u=>poly(u,[[1.8,8.8],[3.8,6.8],[10.2,6.8],[12.2,8.8],[11.8,16.6],[10,17.8],[4,17.8],[2.2,16.6]]))},
  {c:aoi?GJ:BJ,d:aoi?GJD:BJD,l:aoi?GJL:BJL,draw:t=>rot(t,u=>{limb(u,[[2.4,9.6],[0.8,6.2]],2.2);limb(u,[[11.6,9.6],[13.2,6.2]],2.2)})},
  {c:BK0,flat:1,draw:t=>rot(t,u=>limb(u,[[0.2,5],[13.8,5]],1.2))},
  {c:SKIN,flat:1,draw:t=>rot(t,u=>{circ(u,0.8,5.4,0.9,0.9);circ(u,13.2,5.4,0.9,0.9)})},
  aoi?{c:HAIR,d:'#15141c',l:HAIRL,draw:t=>rot(t,u=>poly(u,[[4.4,3.4],[9.6,3.4],[10.6,8],[9.4,13.6],[7,15.6],[4.6,13.6],[3.4,8]]))}
     :{c:HAIR,flat:1,draw:t=>rot(t,u=>{poly(u,[[3.6,1.6],[0.6,-0.4],[4,4.6]]);poly(u,[[3.4,4.2],[0,5.2],[4,6.8]]);poly(u,[[10.4,1.6],[13.4,-0.4],[10,4.6]]);poly(u,[[10.6,4.2],[14,5.2],[10,6.8]]);poly(u,[[7,0.6],[6.6,-1.6],[9,0]])})},
  {sep:aoi?'#2d6a58':'#6e1f1d',c:SC,d:SCD,l:SCL,draw:t=>rot(t,u=>circ(u,7,3.2,3.4,3.3))},
  {c:aoi?'#e2f7ee':'#ffc89a',flat:1,draw:t=>rot(t,u=>poly(u,[[5,1.2],[7,0.6],[7.2,1.8],[5.4,2.4]]))}];
 if(f===1)P.push({c:'#c9c5cf',flat:1,px:[[6,31,'#c9c5cf'],[9,32,'#c9c5cf']],draw:t=>{}});else if(f===2)P.push({c:'#c9c5cf',flat:1,px:[[7,31,'#c9c5cf']],draw:t=>{}});
 return pixelSprite(16,33,P)}
const BK0='#2b2933';
// flames: a cel-shaded teardrop (outer / inner / white core) with sparks and speed dashes
function flameSprite(w,h,col,pts,f){ // pts: spine from tail root to tip [[x,y],...]; width profile built from them
 const [C,CD,CL,IN,CORE]=col, L=pts.length;
 const ring=(wd)=>{const l=[],r=[];for(let i=0;i<L;i++){const p=pts[i],q=pts[Math.min(L-1,i+1)],o=pts[Math.max(0,i-1)];let dx=q[0]-o[0],dy=q[1]-o[1];const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;const k=wd*Math.sin(Math.PI*Math.pow((i+0.0)/(L-1),0.55)*0.5+Math.PI*0.5)*(1-Math.pow(i/(L-1),1.6)*0.96);l.push([p[0]-dy*k,p[1]+dx*k]);r.push([p[0]+dy*k,p[1]-dx*k])}return l.concat(r.reverse())};
 return pixelSprite(w,h,[{c:C,d:CD,l:CL,draw:t=>poly(t,ring(4.2))},{c:IN,flat:1,draw:t=>poly(t,ring(2.5))},{c:CORE,flat:1,draw:t=>poly(t,ring(1.1))}])}
const FLM={aoi:['#4aa0f0','#2f78c8','#86c6ff','#a8dcff','#f4fbff'],ryo:['#f0902e','#d1601f','#ffbe5c','#ffd070','#fff6d0']};
function drawFlameUp(c,hx,y0,len,ch,f){const L=len+(f===1?2:f===2?-2:0),pts=[];for(let i=0;i<=12;i++)pts.push([8,i*L/12]);
 const sp=flameSprite(18,L+3,FLM[ch],pts,f);c.getContext('2d').drawImage(sp,Math.round(hx-8),y0);
 const g=c.getContext('2d'),col=ch==='aoi'?'#9ad8ff':'#ffd070';g.fillStyle=col;for(const [dx,dy,h] of[[-8,10,6],[-7,14,4],[8,12,6],[9,17,3]])g.fillRect(Math.round(hx)+dx,y0+dy+(f%2),1,h)}
function drawFlameSide(c,x1,yc,len,ch,f){const L=len+(f===1?2:f===2?-2:0),pts=[];for(let i=0;i<=12;i++)pts.push([i*L/12,8]);
 const sp=flameSprite(L+3,18,FLM[ch],pts,f),t=mk(L+3,18),tg=t.getContext('2d');tg.translate(L+3,0);tg.scale(-1,1);tg.drawImage(sp,0,0);
 const g=c.getContext('2d');g.drawImage(t,Math.round(x1-L-3),Math.round(yc-8));const col=ch==='aoi'?'#9ad8ff':'#ffd070';g.fillStyle=col;for(const [dx,dy,w] of[[-10,-8,6],[-16,-6,4],[-9,8,6],[-14,10,3]])g.fillRect(Math.round(x1-L*0.4+dx),Math.round(yc+dy+(f%2)),w,1)}

// ---------- install ----------
const RESTYLE={PAL,INK,hash,vnoise,hexRGB,RGB:Object.fromEntries(Object.entries(PAL).map(([k,v])=>[k,typeof v==='string'&&v[0]==='#'?hexRGB(v):null])),inkRGB:hexRGB(INK)};
RESTYLE.OLD=OLD_META;
RESTYLE.install=function(IMG,OLD){OLD=OLD||OLD_META; // OLD: {key:[top,foot,hx,cx]} of the art that used to be here (kept so every hit box / placement stays identical)
 const E=(k,w,h,fn)=>{IMG[k]=paintBox(w,h,(g,x,y,W,H)=>fn(g,x,y,W,H))};
 const dim=k=>[OLD[k][4],OLD[k][5]];
 // environment
 for(const k of['apartment','house_blue','oldhouse','shop','tree','plants','bicycle','lamp','pole']){const [w,h]=dim('env/'+k);E('env/'+k,w,h,A[k])}
 for(let v=0;v<10;v++)E('env/mshop_'+v,94,88,(g,x,y,w,h)=>A.mshop(g,x,y,w,h,v));
 for(let v=0;v<10;v++)E('env/pbike_'+v,15,32,(g,x,y,w,h)=>A.pbike(g,x,y,w,h,v));
 for(let f=0;f<4;f++)E('env/barrel_'+f,22,18,(g,x,y,w,h)=>A.barrel(g,x,y,w,h,f));
 for(const k of['station','bikeshed','booth','phonebooth','lotsign','paylock','lantern','signstand','crates','band_bike']){const [w,h]=dim('env/'+k);E('env/'+k,w,h,A[k])}
 // cars (3 near/far frames, taller further down the screen: same sizes as before)
 const CARS={kei_mint:['#7fc3a7','#5f9e86','#a2dcc3','#93d2b8'],kei_silver:['#b9bcc2','#8f939c','#d6d8dc','#c6c9ce'],kei_yellow:['#e0c05a','#b99a3c','#f0d880','#e8cc6c'],
  sedan_blue:['#6f8fb8','#536f96','#93aed0','#7f9dc4'],sedan_red:['#b3524b','#8c3f3c','#cd6e63','#bf5d55'],sedan_white:['#e7e4dc','#bfbcb2','#f6f4ee','#efede6'],
  truck_green:['#5f8f64','#46704d','#86b28a'],truck_white:['#e7e4dc','#bfbcb2','#f6f4ee']};
 for(const name in CARS)for(let f=0;f<3;f++){const k='veh/car_'+name+'_'+f,[w,h]=dim(k),c=CARS[name];
  E(k,w,h,(g)=>name.startsWith('kei')?A.kei(g,w,h,...c):name.startsWith('sedan')?A.sedan(g,w,h,...c):A.truck(g,w,h,...c))}
 // riders
 const ch2={aoi:spriteAoi(),ryo:spriteRyo()};
 for(const ch of['aoi','ryo']){
  for(let f=0;f<3;f++){
   // up (rear view): 3 bob frames
   {const kk='spr/'+ch+'_up_'+f,[W,H]=dim(kk),r=putOn(W,H,rearRider(ch,f,0),OLD[kk]);IMG[kk]=r.c;
    const bk='spr/'+ch+'_up_boost_'+f,[bw,bh]=dim(bk),b=mk(bw,bh);b.getContext('2d').drawImage(r.c,Math.round(OLD[bk][2]-OLD[kk][2]),Math.round(OLD[bk][0]-OLD[kk][0]));
    {const ry=Math.round(OLD[bk][0]-OLD[kk][0])+OLD[kk][1]-3;drawFlameUp(b,OLD[bk][2],ry,bh-4-ry,ch,f)}IMG[bk]=b}
   // diagonal (heading up-right; the game mirrors it for up-left)
   {const kk='spr/'+ch+'_diag_'+f,[W,H]=dim(kk),r=putOn(W,H,ch2[ch],OLD[kk]);const g=r.c.getContext('2d');
    if(f){g.fillStyle='#c9c5cf';g.fillRect(r.x+(ch==='aoi'?1:1),r.y+(ch==='aoi'?25:27)+f,1,1);if(f===2)g.fillRect(r.x,r.y+(ch==='aoi'?26:28)+f,1,1)}IMG[kk]=r.c;
    const bk='spr/'+ch+'_diag_boost_'+f,[bw,bh]=dim(bk),b=mk(bw,bh);const dx=Math.round(OLD[bk][2]-OLD[kk][2]),dy=Math.round(OLD[bk][0]-OLD[kk][0]);b.getContext('2d').drawImage(r.c,dx,dy);
    drawFlameSide(b,r.x+dx+3,r.y+dy+(ch==='aoi'?21:23),r.x+dx+3-8,ch,f);IMG[bk]=b}
  }
  for(const s of['L','R']){const kk='spr/'+ch+'_up_lean'+s+'_0',[W,H]=dim(kk);IMG[kk]=putOn(W,H,rearRider(ch,0,s==='L'?-0.2:0.2),OLD[kk]).c}
 }
 // Ban
 {const [w,h]=dim('veh/bando_up'),sp=spriteBan();IMG['veh/bando_up']=putOn(w,h,sp,OLD['veh/bando_up']).c}
 {const [w,h]=dim('veh/bando_diagup');IMG['veh/bando_diagup']=putOn(w,h,spriteBan(0.62,40,46,14,6),OLD['veh/bando_diagup']).c}
 // the two HUD faces stay as they were in the atlas (IMG['face_*'] are not touched)
};
window.RESTYLE=RESTYLE;
})();
