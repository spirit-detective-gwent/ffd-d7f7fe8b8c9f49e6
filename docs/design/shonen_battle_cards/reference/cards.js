
// GG-292 card mockups: shared card data + renderers
const SRC='src/';
const FIST='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4.2" y="7.2" width="12.6" height="11" rx="3.2"/><rect x="4.6" y="4.6" width="3.1" height="5.2" rx="1.5"/><rect x="7.9" y="3.8" width="3.1" height="5.6" rx="1.5"/><rect x="11.2" y="3.9" width="3.1" height="5.5" rx="1.5"/><rect x="14.4" y="4.7" width="3" height="5" rx="1.5"/><path d="M14.6 11.2c2.2-.4 4.4.6 4.9 2.6.5 2-1 3.6-3.1 3.8l-2.2.2z"/><rect x="6.6" y="17.4" width="7.6" height="3.2" rx="1"/><g stroke="#d8bf86" stroke-width=".7" opacity=".9"><path d="M7.7 7.6v3M11 7.2v3M14.2 7.4v3"/></g></svg>';
const HEAD='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 12.5C4.5 7.6 8 4 12.4 4c4 0 7 2.8 7.3 6.6l1.6 2.1c.3.4 0 .9-.5.9h-1.4v2.2c0 .6-.5 1.1-1.1 1.1h-1.2v2.2c0 .6-.5 1-1 1H8.2c-2 0-3.7-1.6-3.7-3.7z"/><path d="M9.2 12.4h3.2" stroke="#d8bf86" stroke-width="1.3" stroke-linecap="round"/><g stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><path d="M20.8 4.2l1.6-1.4M22.2 7.4l1.6-.3M19.6 15.6l1.6 1.2"/></g></svg>';
const FLAME='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.4 2c.6 3.4-.9 4.8-2.2 6.3C8.8 9.9 7.4 11.3 7.4 14a4.6 4.6 0 0 0 9.2.3c0-1.6-.6-2.8-1.4-3.9-.2 1-.8 1.7-1.6 2 .6-2.6-.2-5.1-1.2-6.6-.4 1.3-1.1 2-1.8 2.6.6-2 .9-4.2-.2-6.4z"/><path d="M12 12.6c-.9 1.2-1.8 2-1.8 3.4a1.9 1.9 0 0 0 3.8 0c0-1.3-.9-2.2-2-3.4z" fill="#fff3c4" opacity=".85"/></svg>';
const CREST='<svg viewBox="0 0 48 30" fill="currentColor"><path d="M24 2c2 5 5 6 8 4-1 5-4 7-8 7s-7-2-8-7c3 2 6 1 8-4z"/><path d="M4 14c6 1 10 4 12 9-6-1-10-4-12-9zM44 14c-6 1-10 4-12 9 6-1 10-4 12-9z"/><circle cx="24" cy="20" r="4.5"/><path d="M14 27h20v2H14z"/></svg>';

const CARDS=[
 {id:'jab', n:'Street Jab', rar:'Basic', rc:'basic', dmg:'3', type:'Attack', crest:FIST, art:'jab.jpg', pos:'50% 38%',
  fx:'Deal 3.', short:'Deal 3.', enh:0},
 {id:'head', n:'Kazan Headbutt', rar:'Rare', rc:'rare', dmg:'7', type:'Attack', crest:HEAD, art:'head.jpg', pos:'50% 30%',
  fx:'Deal 7. You take 1.', short:'Deal 7. You take 1.', enh:0},
 {id:'guard', n:'Guard Breaker', rar:'Epic', rc:'epic', dmg:'6', type:'Attack', crest:FIST, art:'concept.webp', pos:'14% 24%', zoom:1.55,
  fx:'Deal 6. Ignores Guard; +2 if it breaks one.', short:'Deal 6 · Ignores Guard · +2 on break', enh:3},
 {id:'ember', n:'Ember Breaker', rar:'Legendary', rc:'legend', dmg:'15', type:'Signature', crest:FLAME, art:'ember.jpg', pos:'50% 30%',
  fx:'Signature: Deal 15. Ignores and breaks Guard.', short:'Deal 15 · Ignores & breaks Guard', enh:0},
];

function artStyle(c, extra){
  let s = "background-image:url('"+SRC+c.art+"');background-position:"+c.pos+";";
  s += c.zoom ? "background-size:"+Math.round(c.zoom*100)+"% auto;" : "background-size:cover;";
  return s+(extra||'');
}
function pips(n, cls){ if(!n) return ''; let s='<div class="pips '+(cls||'')+'">'; for(let i=0;i<n;i++) s+='<i></i>'; return s+'<b>+'+n+'</b></div>'; }

// ---------- Variation 1: Forged Shonen Obsidian ----------
function v1(c, w){
  const s=w/300;
  return '<div class="cw" style="width:'+w+'px;height:'+Math.round(w*1.4)+'px"><div class="v1 '+c.rc+(c.enh?' enh':'')+'" style="transform:scale('+s+')">'+
   (c.rc==='legend'?'<div class="aura"></div><div class="cresttop">'+CREST+'</div>':'')+
   '<div class="fr"><i class="rv a"></i><i class="rv b"></i><i class="rv c"></i><i class="rv d"></i>'+
   '<div class="hdr"><span class="nm">'+c.n+'</span>'+(c.enh?'<span class="enhb">+'+c.enh+'</span>':'')+'</div>'+
   '<div class="win"><div class="art" style="'+artStyle(c)+'"></div><div class="grade"></div>'+
     (c.enh?'<div class="embers"></div>':'')+(c.rc==='legend'?'<div class="spirit"></div>':'')+
     '<div class="dmg"><b>'+c.dmg+'</b><small>'+c.type+'</small></div>'+
     (c.enh?pips(c.enh,'v1p'):'')+
   '</div>'+
   '<div class="txt"><span>'+c.fx+'</span></div>'+
   '<div class="rar"><i></i>'+c.rar+(c.enh?' · Enhanced':'')+'<i></i></div>'+
   '</div></div></div>';
}

// ---------- Variation 2: Shonen Manga Impact ----------
function v2(c, w){
  const s=w/300;
  const brk = (c.rc==='epic'||c.rc==='legend');
  return '<div class="cw" style="width:'+w+'px;height:'+Math.round(w*1.4)+'px"><div class="v2 '+c.rc+(c.enh?' enh':'')+'" style="transform:scale('+s+')">'+
   (c.rc==='legend'?'<div class="aura"></div>':'')+
   '<div class="art" style="'+artStyle(c)+'"></div>'+
   '<div class="tone"></div>'+
   (c.rc==='rare'?'<div class="trail"></div>':'')+
   (c.enh?'<div class="embers"></div>':'')+
   (brk?'<div class="burst"></div>':'')+
   (c.rc==='legend'?'<div class="cresttop">'+CREST+'</div>':'')+
   '<div class="ink"></div>'+
   '<div class="badge"><b>'+c.dmg+'</b><small>'+(c.type==='Signature'?'SIG':'DMG')+'</small></div>'+
   (c.enh?'<div class="enhb">+'+c.enh+'</div>':'')+
   (c.enh?pips(c.enh,'v2p'):'')+
   '<div class="plate"><div class="nm">'+c.n+'</div><div class="fx">'+c.short+'</div><div class="rar"><i></i>'+c.rar+(c.enh?' · +3 Enhanced':'')+'<i></i></div></div>'+
   '</div></div>';
}

// ---------- Variation 3: Witcher 3 / Slay the Spire Slate-Bronze ----------
function v3(c, w){
  const s=w/300;
  return '<div class="cw" style="width:'+w+'px;height:'+Math.round(w*1.4)+'px"><div class="v3 '+c.rc+(c.enh?' enh':'')+'" style="transform:scale('+s+')">'+
   (c.rc==='legend'?'<div class="aura"></div>':'')+
   '<div class="fr">'+
   '<div class="win"><div class="art" style="'+artStyle(c)+'"></div><div class="vig"></div>'+
     (c.enh?'<div class="embers"></div>':'')+
     (c.rc==='legend'?'<div class="spirit"></div>':'')+
   '</div>'+
   '<div class="crest"><span>'+c.crest+'</span></div>'+
   '<div class="dmg"><b>'+c.dmg+'</b></div>'+
   (c.enh?pips(c.enh,'v3p'):'')+
   (c.rc==='legend'?'<div class="cresttop">'+CREST+'</div>':'')+
   '<div class="ribbon"><span>'+c.n+(c.enh?' <em>+'+c.enh+'</em>':'')+'</span></div>'+
   '<div class="fx"><b>'+c.type+'</b><span>'+c.short+'</span></div>'+
   '<div class="rar">'+c.rar+(c.enh?' · Enhanced':'')+'</div>'+
   '</div></div></div>';
}
