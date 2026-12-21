
const EVO = {
 jab:  {n:'Street Jab', rar:'Common', rc:'common', dmg:'3', hits:'', art:'jab.jpg', pos:'50% 38%', fx:'Deal 3.', tier:'COMMON'},
 one:  {n:'One-Two', rar:'Uncommon', rc:'uncommon', dmg:'2', hits:'×2', art:'onetwo.jpg', pos:'50% 40%', fx:'Deal 2, 2 times.', tier:'UNCOMMON'},
 chain:{n:'Chain Jabs', rar:'Rare', rc:'rareA', dmg:'2', hits:'×3', art:'chain.jpg', pos:'50% 38%', fx:'Deal 2, three times.', tier:'RARE · BRANCH A'},
 rib:  {n:'Rib-Rattle Combo', rar:'Rare', rc:'rareB', dmg:'2', hits:'×2', art:'rib.jpg', pos:'50% 40%', fx:'Deal 2, 2 times.<br>Ignores Guard; +1 if it breaks one.', tier:'RARE · BRANCH B'},
};
function evoCard(k, w){
  const c=EVO[k], s=w/300;
  const rare = c.rc.startsWith('rare');
  return '<div class="cw" style="width:'+w+'px;height:'+Math.round(w*1.4)+'px"><div class="v2 evo '+c.rc+'" style="transform:scale('+s+')">'+
   (rare?'<div class="aura2"></div>':'')+
   '<div class="art" style="background-image:url(\'src/'+c.art+'\');background-position:'+c.pos+';background-size:cover"></div>'+
   (c.rc==='common'?'<div class="tone"></div>':'')+
   (c.rc==='uncommon'?'<div class="tintU"></div>':'')+
   (rare?'<div class="burst2"></div><div class="sparks"></div>':'')+
   (rare?'<i class="brk b1"></i><i class="brk b2"></i><i class="brk b3"></i>':'')+
   '<div class="badge'+(c.hits?' multi':'')+'"><b>'+c.dmg+(c.hits?'<em>'+c.hits+'</em>':'')+'</b><small>DMG</small></div>'+
   '<div class="plate"><div class="nm">'+c.n+'</div><div class="fx">'+c.fx+'</div><div class="rar"><i></i>'+c.tier+'<i></i></div></div>'+
   '</div></div>';
}
