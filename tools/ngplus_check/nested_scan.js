// Nested saved-field scanner (static, scope-aware) for ngplus_coverage.py. Needs node + acorn. Usage: node nested_scan.js <index.html> json  (acorn is resolved from NESTED_SCAN_MODULES or the script folder)
const acorn=require('./vendor/acorn.js'); require('./vendor/acorn-walk.js');
const walk=require('./vendor/acorn-walk.js');
const fs=require('fs');
function load(path){
  const html=fs.readFileSync(path,'utf8');
  const re=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi; let m; const srcs=[];
  while((m=re.exec(html))){ if(/\bsrc\s*=/.test(m[1])) continue; if(/type\s*=\s*['"](?!text\/javascript|module)/i.test(m[1])) continue;
    const off=m.index+m[0].indexOf(m[2], m[0].indexOf('>')+1);
    srcs.push({off, src:m[2], ast:acorn.parse(m[2],{ecmaVersion:'latest',allowReturnOutsideFunction:true})}); }
  const lineAt=(off)=>{ let c=0; for(let i=0;i<off;i++) if(html.charCodeAt(i)===10) c++; return c+1; };
  return {html, srcs, lineAt};
}
const isFn=n=>n && (n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression');
const ITER=['forEach','map','filter','find','some','every','findIndex'];
const ACCESSORS={hhS:'hh', gearS:'gear', dgS:'dg.*', sotaS:'sota', sotaHH:'hh', bond:'bond'};

function scan(path){
  const {html,srcs,lineAt}=load(path);
  const units=[]; const byName=Object.create(null);
  for(const U of srcs){
    const parents=new Map();
    walk.fullAncestor(U.ast,(n,st,anc)=>{ if(anc.length>1) parents.set(n, anc[anc.length-2]); });
    U.parents=parents; units.push(U);
    walk.full(U.ast,(n)=>{ if(isFn(n)){ n._name=fname(n,parents); if(n._name) (byName[n._name]=byName[n._name]||[]).push(n);} });
    const scopeOf=new Map(); U.scopeOf=scopeOf;
    (function build(n, scope){
      if(!n||typeof n.type!=='string') return;
      let s=scope;
      if(isFn(n)){ s={parent:scope, vars:new Map(), fn:n}; n.params.forEach((p,i)=>{ if(p.type==='Identifier') s.vars.set(p.name,{name:p.name,param:[n,i],inits:[],assign:[]}); }); }
      else if(n.type==='CatchClause' && n.param && n.param.type==='Identifier'){ s={parent:scope, vars:new Map()}; s.vars.set(n.param.name,{name:n.param.name,inits:[],assign:[]}); }
      scopeOf.set(n,s);
      for(const k in n){ if(k==='start'||k==='end') continue; const v=n[k]; if(Array.isArray(v)) v.forEach(c=>c&&typeof c.type==='string'&&build(c,s)); else if(v&&typeof v.type==='string') build(v,s); }
    })(U.ast, {parent:null, vars:new Map()});
    walk.full(U.ast,(n)=>{
      if(n.type==='VariableDeclarator' && n.id.type==='Identifier'){ const s=scopeOf.get(n); if(!s.vars.has(n.id.name)) s.vars.set(n.id.name,{name:n.id.name,inits:[],assign:[]}); if(n.init) s.vars.get(n.id.name).inits.push(n.init); }
      if(n.type==='AssignmentExpression' && n.operator==='=' && n.left.type==='Identifier'){ const v=lookup(U,n.left.name,n.left); if(v) v.assign.push(n.right); }
    });
  }
  function fname(f, parents){ if(f.id) return f.id.name; const p=parents.get(f); if(!p) return null;
    if(p.type==='VariableDeclarator' && p.id.type==='Identifier') return p.id.name;
    if(p.type==='AssignmentExpression'){ const L=p.left; if(L.type==='Identifier') return L.name; if(L.type==='MemberExpression'&&!L.computed) return L.property.name; }
    if((p.type==='Property'||p.type==='MethodDefinition') && !p.computed) return String(p.key.name||p.key.value); return null; }
  function lookup(U,name,n){ let s=U.scopeOf.get(n); while(s){ if(s.vars.has(name)) return s.vars.get(name); s=s.parent; } return null; }

  const role=new Map(); const paramRole=new Map(); const retRole=Object.create(null);
  const R=(b,r)=>{ if(!b) return false; let s=role.get(b); if(!s){ s=new Set(); role.set(b,s);} if(s.has(r)) return false; s.add(r); return true; };
  const RP=(f,i,r)=>{ const k=f; let m=paramRole.get(k); if(!m){ m=new Map(); paramRole.set(k,m);} let s=m.get(i); if(!s){ s=new Set(); m.set(i,s);} if(s.has(r)) return false; s.add(r); return true; };
  const RR=(n,r)=>{ const s=retRole[n]=retRole[n]||new Set(); if(s.has(r)) return false; s.add(r); return true; };

  const cardEnsure=new Set();
  for(const f of (byName['ensure']||[])){ let hit=false; walk.full(f,n=>{ if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name==='mkRec') hit=true; }); if(hit) cardEnsure.add(f); }
  const recFns=new Set((byName['rec']||[]).filter(f=>{ let hit=false; walk.full(f,n=>{ if(n.type==='MemberExpression'&&!n.computed&&n.property.name==='cards') hit=true; }); return hit; }));
  const ownedFns=new Set((byName['owned']||[]).filter(f=>{ let hit=false; walk.full(f,n=>{ if(n.type==='MemberExpression'&&!n.computed&&n.property.name==='cards') hit=true; }); return hit; }));

  // returns of object literals with field names, for accessors
  function calleeName(c){ if(c.type==='Identifier') return c.name; if(c.type==='MemberExpression'&&!c.computed) return c.property.name; return null; }
  function isGlobalSave(b){ return b && !b.param && b.inits.length>0 && b.inits.every(x=>x.type==='CallExpression'&&x.callee.type==='Identifier'&&x.callee.name==='fresh'); }
  function isSave(e,U){ return e && ((e.type==='Identifier'&&e.name==='SAVE'&&(!lookup(U,'SAVE',e)||isGlobalSave(lookup(U,'SAVE',e)))) || (e.type==='MemberExpression'&&!e.computed&&e.property.name==='SAVE'&&e.object.type==='Identifier'&&['root','window','globalThis','self'].includes(e.object.name))); }
  let vsState=false;

  function roles(e,U,seen,d){ seen=seen||new Set(); d=d||0; const out=new Set(); if(!e||d>8) return out; const add=s=>{ if(s) s.forEach(x=>out.add(x)); };
    switch(e.type){
      case 'Identifier': {
        if(e.name==='SAVE'){ const sb=lookup(U,'SAVE',e); if(!sb || isGlobalSave(sb)){ out.add('SAVE'); break; } }
        const b=lookup(U,e.name,e); if(!b||seen.has(b)) break; seen.add(b);
        add(role.get(b));
        if(b.param){ const m=paramRole.get(b.param[0]); if(m) add(m.get(b.param[1])); }
        for(const x of b.inits.concat(b.assign)) add(roles(x,U,seen,d+1));
        seen.delete(b); break; }
      case 'MemberExpression': {
        if(!e.computed && e.property.name==='S' && e.object.type==='Identifier' && e.object.name==='V' && vsState) out.add('STATE');
        const prop=e.computed ? (e.property.type==='Literal'?String(e.property.value):null) : e.property.name;
        if(!e.computed && e.property.name==='SAVE' && e.object.type==='Identifier' && ['root','window','globalThis','self'].includes(e.object.name)){ out.add('SAVE'); break; }
        if(isSave(e.object,U)){ if(prop==='cards') out.add('CARDS'); else if(prop==='chars') out.add('CHARS'); else if(prop) out.add('O:'+prop); break; }
        for(const b of roles(e.object,U,seen,d+1)){
          if(b==='SAVE'||b==='STATE'||b==='CHAR'){
            if(prop==='cards') out.add('CARDS');
            else if(b!=='CHAR' && prop==='chars') out.add('CHARS');
            else if(prop && b!=='CHAR') out.add('O:'+prop);
          } else if(b==='CHARS') out.add('CHAR');
          else if(b==='CARDS'||b==='CARDL') out.add('CARD');
          else if(b.startsWith('O:') && b.split(':')[1].split('.').length<3) out.add(b+'.'+(prop===null?'*':prop));
        }
        break; }
      case 'CallExpression': {
        const nm=calleeName(e.callee);
        if(nm==='mkRec') out.add('CARD');
        if(nm==='rec' && (recFns.size===0 || e.callee.type==='MemberExpression' || true)) { if(e.arguments.length>=2) out.add('CARD'); }
        if(nm==='freshChar') out.add('CHAR');
        if(nm==='owned' && ownedFns.size) out.add('CARDL');
        if(nm==='ngChars') out.add('CHARL');
        if(nm && ACCESSORS[nm]) out.add('O:'+ACCESSORS[nm]);
        if(nm && retRole[nm]) add(retRole[nm]);
        const c=e.callee;
        if(c.type==='MemberExpression'&&!c.computed){
          const ob=roles(c.object,U,seen,d+1);
          if(c.property.name==='find') for(const b of ob) if(b==='CARDS'||b==='CARDL') out.add('CARD');
          if(['slice','concat','filter','sort','reverse'].includes(c.property.name)) add(ob);
          if(c.object.type==='Identifier'&&c.object.name==='Object'&&c.property.name==='values'&&e.arguments[0]) for(const b of roles(e.arguments[0],U,seen,d+1)) if(b==='CHARS') out.add('CHARL');
        }
        break; }
      case 'LogicalExpression': add(roles(e.left,U,seen,d+1)); add(roles(e.right,U,seen,d+1)); break;
      case 'AssignmentExpression': add(roles(e.right,U,seen,d+1)); if(e.operator!=='=') add(roles(e.left,U,seen,d+1)); break;
      case 'ConditionalExpression': add(roles(e.consequent,U,seen,d+1)); add(roles(e.alternate,U,seen,d+1)); break;
      case 'SequenceExpression': add(roles(e.expressions[e.expressions.length-1],U,seen,d+1)); break;
      case 'ChainExpression': add(roles(e.expression,U,seen,d+1)); break;
    }
    return out;
  }

  for(let it=0; it<6; it++){
    let ch=false;
    for(const U of units){
      const {ast,parents}=U;
      walk.full(ast,(n)=>{
        if(n.type==='CallExpression'){
          const c=n.callee; const nm=calleeName(c);
          if(nm==='ensure' && n.arguments[0]){
            let isCard = c.type==='Identifier' ? cardEnsure.size>0 : !!(c.object && ((c.object.type==='Identifier'&&c.object.name==='STORY')||(c.object.type==='MemberExpression'&&!c.object.computed&&c.object.property.name==='STORY')));
            if(isCard){ for(const f of cardEnsure) ch=RP(f,0,'STATE')||ch; }
          }
          if(c.type==='MemberExpression'&&!c.computed&&ITER.includes(c.property.name)&&n.arguments[0]&&isFn(n.arguments[0])){
            const ob=roles(c.object,U); const p=n.arguments[0].params[0];
            if(p&&p.type==='Identifier'){ const b=U.scopeOf.get(n.arguments[0]).vars.get(p.name); for(const k of ob){ if(k==='CARDS'||k==='CARDL') ch=R(b,'CARD')||ch; if(k==='CHARS'||k==='CHARL') ch=R(b,'CHAR')||ch; } }
          }
          // parameter passing only to uniquely named functions, only record roles
          if(nm && byName[nm] && byName[nm].length===1 && !ITER.includes(nm)){
            const t=byName[nm][0];
            n.arguments.forEach((a,i)=>{ for(const k of roles(a,U)) if(k==='CARD'||k==='CHAR'||k==='STATE') ch=RP(t,i,k)||ch; });
          }
        }
        if(n.type==='ReturnStatement' && n.argument){
          let f=parents.get(n); while(f && !isFn(f)) f=parents.get(f); if(!f||!f._name) return;
          for(const k of roles(n.argument,U)) if(k==='CARD'||k==='CHAR'||k==='STATE'||k==='CARDL') ch=RR(f._name,k)||ch;
        }
        if(n.type==='AssignmentExpression' && n.operator==='=' && n.left.type==='MemberExpression' && !n.left.computed && n.left.property.name==='S' && n.left.object.type==='Identifier' && n.left.object.name==='V'){
          for(const k of roles(n.right,U)) if(k==='SAVE'||k==='STATE'||k==='CHAR'){ if(!vsState){ vsState=true; ch=true; } }
        }
      });
    }
    if(!ch) break;
  }

  const found=Object.create(null);
  const put=(kind,f,line,how)=>{ if(!f||f==='*') { if(f==='*'){ kind=kind; } } if(!f) return; const A=found[kind]=found[kind]||{}; (A[f]=A[f]||new Set()).add(line+':'+how); };
  function containerOf(b){ // returns nested container label for an object role
    if(b==='CARD') return 'card'; if(b==='CHAR') return 'char';
    let m=/^O:([^.]+)$/.exec(b); if(m) return m[1];
    m=/^O:([^.]+)\.([^.]+)$/.exec(b); if(m) return m[1]+'.'+m[2];
    return null; }
  for(const U of units){
    const {ast,parents}=U; const L=n=>lineAt(U.off+n.start);
    const rec=(objNode, field, node, how, whole)=>{
      for(const b of roles(objNode,U)){
        if(!whole){ const c=containerOf(b); if(c) put(c, field, L(node), how); }
        else { let m=/^O:([^.]+)\.([^.]+)$/.exec(b); if(m) put(m[1], m[2], L(node), how);
               m=/^O:([^.]+)\.([^.]+)\.([^.]+)$/.exec(b); if(m) put(m[1]+'.'+m[2], m[3], L(node), how);
               m=/^O:([^.]+)\.\*\.([^.]+)$/.exec(b); if(m) put(m[1]+'.*', m[2], L(node), how); }
      }
    };
    walk.full(ast,(n)=>{
      if(n.type==='AssignmentExpression' && n.left.type==='MemberExpression'){
        const l=n.left; const f=l.computed?(l.property.type==='Literal'?String(l.property.value):'*'):l.property.name;
        rec(l.object, f, n, 'assign', false); rec(l, null, n, 'assign', true);
      }
      if(n.type==='UpdateExpression' && n.argument.type==='MemberExpression'){ const l=n.argument; const f=l.computed?(l.property.type==='Literal'?String(l.property.value):'*'):l.property.name; rec(l.object,f,n,'update',false); rec(l,null,n,'update',true); }
      if(n.type==='UnaryExpression' && n.operator==='delete' && n.argument.type==='MemberExpression'){ const l=n.argument; const f=l.computed?(l.property.type==='Literal'?String(l.property.value):'*'):l.property.name; rec(l.object,f,n,'delete',false); rec(l,null,n,'delete',true); }
      if(n.type==='CallExpression' && n.callee.type==='MemberExpression' && n.callee.object.type==='Identifier' && n.callee.object.name==='Object' && ['assign','defineProperty'].includes(n.callee.property.name) && n.arguments.length>1){
        if(n.callee.property.name==='assign') for(const a of n.arguments.slice(1)) if(a.type==='ObjectExpression') for(const p of a.properties) if(p.type==='Property') rec(n.arguments[0], p.computed?String(p.key.value):String(p.key.name||p.key.value), n, 'objassign', false);
        if(n.callee.property.name==='defineProperty' && n.arguments[1].type==='Literal') rec(n.arguments[0], String(n.arguments[1].value), n, 'defineProperty', false);
      }
      if((n.type==='ReturnStatement' && n.argument && n.argument.type==='ObjectExpression') || (n.type==='VariableDeclarator' && n.init && n.init.type==='ObjectExpression')){
        const obj = n.type==='ReturnStatement' ? n.argument : n.init;
        let nm;
        if(n.type==='ReturnStatement'){ let f=parents.get(n); while(f && !isFn(f)) f=parents.get(f); nm=f&&f._name; }
        else nm = n.id.type==='Identifier' ? n.id.name : null;
        const kind = nm==='mkRec' ? 'card' : nm==='freshChar' ? 'char' : null;
        if(kind) for(const p of obj.properties) if(p.type==='Property') put(kind, String(p.key.name||p.key.value), L(n), 'literal');
        // SAVE.x = { a: .. } literals
        if(n.type==='AssignmentExpression'){}
      }
      if(n.type==='AssignmentExpression' && n.operator==='=' && n.right.type==='ObjectExpression'){
        for(const b of roles(n.left,U)){ const c=containerOf(b); if(c && c!=='card' && c!=='char') for(const p of n.right.properties) if(p.type==='Property') put(c, String(p.key.name||p.key.value), L(n), 'literal'); }
      }
    });
  }
  const out={}; for(const [k,v] of Object.entries(found)){ out[k]={}; for(const [f,s] of Object.entries(v)) out[k][f]=[...s]; }
  return out;
}
module.exports={scan};
if(require.main===module){ const t=Date.now(); const o=scan(process.argv[2]); console.error('ms',Date.now()-t, 'heap', Math.round(process.memoryUsage().heapUsed/1e6)); if(process.argv[3]==='json'){ console.log(JSON.stringify(o)); process.exit(0);} for(const k of Object.keys(o).sort()){ console.log('==',k, Object.keys(o[k]).length); for(const f of Object.keys(o[k]).sort()) console.log('   ',f, o[k][f].length, o[k][f].slice(0,4).join(' ')); } }
