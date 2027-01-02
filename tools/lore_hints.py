#!/usr/bin/env python3
"""Draft walk-past lore hints for one base, then add the approved draft to the game.

  python3 tools/lore_hints.py library
  python3 tools/lore_hints.py library --apply
  python3 tools/lore_hints.py library --apply --only dl_foyer:notice dl_hall:sign

Drafting never changes the game. --apply writes the editable draft into LORE_HINTS.
"""
import argparse, contextlib, json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
sys.path[:0] = [str(ROOT/'tools'), str(ROOT/'tools'/'scene_check')]
BEGIN = '/* LORE_HINTS_DATA_BEGIN */'
END = '/* LORE_HINTS_DATA_END */'
DATA = re.compile(re.escape(BEGIN) + r'\s*var LORE_HINTS\s*=\s*(.*?);\s*' + re.escape(END), re.S)

def read_table(root=ROOT):
    m = DATA.search((Path(root)/'index.html').read_text())
    if not m:
        raise SystemExit('LORE_HINTS data table not found in index.html')
    return json.loads(m.group(1))

def write_table(table, root=ROOT):
    p = Path(root)/'index.html'
    s = p.read_text()
    m = DATA.search(s)
    if not m:
        raise SystemExit('LORE_HINTS data table not found in index.html')
    body = json.dumps(table, ensure_ascii=False, indent=2).replace('</', '<\\/')
    p.write_text(s[:m.start()] + BEGIN + '\nvar LORE_HINTS = ' + body + ';\n' + END + s[m.end():])

@contextlib.contextmanager
def browser_game():
    from playwright.sync_api import sync_playwright
    import check_u1_win_gap as g
    import sclib as S
    httpd, port = g.start_server()
    try:
        with sync_playwright() as p:
            chrome = os.environ.get('CHROME_PATH') or ('/opt/google/chrome-159/chrome' if Path('/opt/google/chrome-159/chrome').exists() else None)
            kw = {'headless': True, 'args': ['--autoplay-policy=no-user-gesture-required', '--disable-gpu-sandbox', '--no-sandbox']}
            if chrome:
                kw['executable_path'] = chrome
            b = p.chromium.launch(**kw)
            try:
                ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
                page = ctx.new_page()
                html = (ROOT/'index.html').read_text()
                html = html.replace('var W = { guards: [], paused: false', 'root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false', 1)
                page.route('**/index.html**', lambda route: route.fulfill(body=html, content_type='text/html'))
                page.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
                page.wait_for_function('()=>!!(window.WORLD_API&&window.__ev&&window.FFF_KBC)', timeout=25000)
                page.wait_for_timeout(1500)
                page.touchscreen.tap(195,420)
                def J(c):
                    return page.evaluate('(c)=>window.__ev(c)', c)
                J("""(function(){var S=SAVE;S.intro=1;S.chapter=1;S.act='ryo';S.sc=S.sc||{};S.sc.nurse=1;S.sc.after=1;S.sc.why=1;S.sc.intro=1;WORLD_API.enter(true);if(window.FFF_SILINTRO_STOP)FFF_SILINTRO_STOP();return 1})()""")
                page.wait_for_timeout(1200)
                for _ in range(6):
                    c = page.evaluate(S.SKIPBTN)
                    if not c:
                        break
                    page.touchscreen.tap(c[0], c[1])
                    page.wait_for_timeout(200)
                J(S.HUSH)
                J("""(function(){try{unstage&&unstage()}catch(e){};W.scGen=(W.scGen|0)+1;SAVE.intro=1;SAVE.chapter=1;SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;return 1})()""")
                page.wait_for_timeout(800)
                yield page, J
            finally:
                b.close()
    finally:
        httpd.shutdown()

SCAN = r"""(function(query){
 function val(n){try{return eval(n);}catch(e){return undefined;}}
 function norm(x){return String(x||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');}
 function baseOf(id){var D=INT[id];if(!D)return '';if(D.sroom)return 'staff';if(D.c2)return 'c2:'+D.c2;return D.dg?String(D.dg):id;}
 var dgs=val('DGS')||{}, groups={};
 Object.keys(INT).forEach(function(id){if(!INT[id])return;var k=baseOf(id);(groups[k]=groups[k]||[]).push(id);});
 function baseName(k){
   if(dgs[k]&&dgs[k].n)return dgs[k].n;
   if(k==='gym'&&typeof DGYM!=='undefined')return 'Gym';
   if(k==='staff')return 'Staff Room';
   var names=groups[k].map(function(id){return INT[id].n;}).filter(Boolean);
   return String(names[0]||k).split(' · ')[0];
 }
 var q=norm(query), aliases={arts:'art','artsandcraftsstudio':'art',artsstudio:'art',storehouse:'field',sportsstorehouse:'field',staffroom:'staff'};
 var keys=Object.keys(groups), base=keys.find(function(k){return norm(k)===q;})
   ||keys.find(function(k){return norm(baseName(k))===q;})
   ||keys.find(function(k){return k.indexOf('c2:')===0&&norm(k.slice(3))===q;});
 if(!base&&aliases[q]&&groups[aliases[q]])base=aliases[q];
 if(!base&&INT[query])base=baseOf(query);
 if(!base)return {error:'Unknown base: '+query+'. Bases: '+keys.filter(function(k){return groups[k].length>1||dgs[k];}).map(function(k){return k+' ('+baseName(k)+')';}).join(', ')};

 var html=document.documentElement.innerHTML;
 var tableNames=[], re=/\b(?:var|let|const)\s+([A-Z][A-Z0-9_]*)\s*=/g, m;
 while((m=re.exec(html)))if(/(LOOK|TXT|SC|TEXT|LORE|FLAVOR)/.test(m[1])&&tableNames.indexOf(m[1])<0)tableNames.push(m[1]);

 function plain(t){
   var d=document.createElement('div');
   d.innerHTML=String(t).replace(/<\/(p|div|b|h[1-6])>|<br\s*\/?>/gi,' ').replace(/\{(?:p|quiet|slow|\/quiet|\/slow|hype|\/hype)\}/g,' ');
   return (d.textContent||'').replace(/\s+/g,' ').trim();
 }
 function textOf(v,depth){
   depth=depth||0;if(v==null||depth>5)return '';
   if(typeof v==='string')return plain(v);
   if(Array.isArray(v)){
     if(v.length>=2&&typeof v[0]==='string'&&typeof v[1]==='string'&&/^(?:|[a-z][a-z0-9_]*)$/.test(v[0])){
       var t=plain(v[1]);var who=v[0]==='ryo'?'Ryo: ':v[0]==='aoi'?'Aoi: ':v[0]?v[0]+': ':'';
       return t?who+t:'';
     }
     var a=[];v.forEach(function(x){var t=textOf(x,depth+1);if(t)a.push(t);});return a.join(' / ');
   }
   if(typeof v==='object'){
     if(typeof v.text==='string')return plain(v.text);
     if(typeof v.t==='string')return plain(v.t);
     if(v.lines)return textOf(v.lines,depth+1);
   }
   return '';
 }
 function own(o,k){return o&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;}

 var dispatch='';
 function dispatchSource(){
   var out=[],seen={};
   function walk(name,depth){
     if(seen[name]||depth>3)return;seen[name]=1;
     var f=val(name);if(typeof f!=='function')return;
     var s=String(f);out.push(s);
     var r=/\b([a-zA-Z][A-Za-z0-9_]*Act0?)\s*\(\s*a\s*\)/g,mm;
     if(depth<1|| /function \(a\)|srAct0|dgAct/.test(s)&&s.length<1200){
       while((mm=r.exec(s)))if(mm[1]!==name&&/(dgAct0|srAct0|dgAct)/.test(mm[1]))walk(mm[1],depth+1);
     }
     r=/([A-Za-z0-9_]+)\.apply\(this, arguments\)/g;
     while((mm=r.exec(s)))walk(mm[1],depth+1);
   }
   walk('dgAct',0);
   return out.join('\n');
 }
 function original(name){
   var key='function '+name+'(';
   var start=html.indexOf(key);
   while(start>=0){
     if(start===0||html.charAt(start-1)==='\n'||!/[A-Za-z0-9_$]/.test(html.charAt(start-1)))break;
     start=html.indexOf(key,start+key.length);
   }
   if(start<0)return '';
   var open=html.indexOf('{',start+key.length);if(open<0)return '';
   var depth=0,quote='',esc=false,line=false,block=false;
   for(var i=open;i<html.length;i++){
     var c=html.charAt(i),n=html.charAt(i+1);
     if(line){if(c==='\n')line=false;continue;}
     if(block){if(c==='*'&&n==='/'){block=false;i++;}continue;}
     if(quote){
       if(esc){esc=false;continue;}
       if(c==='\\'){esc=true;continue;}
       if(c===quote)quote='';
       continue;
     }
     if(c==='/'&&n==='/'){line=true;i++;continue;}
     if(c==='/'&&n==='*'){block=true;i++;continue;}
     if(c==="'"||c==='"'||c.charCodeAt(0)===96){quote=c;continue;}
     if(c==='{')depth++;
     else if(c==='}'){depth--;if(depth===0)return html.slice(start,i+1);}
   }
   return '';
 }
 function sources(name){
   var f=val(name),out=[],o=original(name);
   if(typeof f==='function')out.push(String(f));
   if(o&&out.indexOf(o)<0)out.push(o);
   return out;
 }
 dispatch=dispatchSource();
 dispatch+='\n'+original('dgAct');

 function handlerFor(id,D){
   if(D.sroom)return 'srAct';
   if(!D.dg)return 'intAct';
   var r=/if\s*\(\s*D\.([A-Za-z0-9_]+)\s*\)\s*\{\s*([A-Za-z0-9_]+)\(a\)/g,mm;
   while((mm=r.exec(dispatch)))if(D[mm[1]])return mm[2];
   return 'dgAct';
 }

 var cache={};
 function collect(name,base){
   var ck=name+'|'+base;if(cache[ck])return cache[ck];
   var result=[],seen={},prefix=name.replace(/Act$/,'');
   function add(n,depth){
     if(seen[n])return;seen[n]=1;
     var all=sources(n);if(!all.length)return;
     result=result.concat(all);
     var s=all.join('\n');
     if(depth>=3)return;
     var r=/\b([a-z][A-Za-z0-9_]*)\s*\(/g,mm;
     while((mm=r.exec(s))){
       var child=mm[1];
       if(child===n||child.indexOf(prefix)!==0)continue;
       if(/(Look\w*|Act\w*|Read\w*|Search\w*)$/.test(child))add(child,depth+1);
     }
   }
   add(name,0);
   return cache[ck]=result;
 }

 var excluded=/^(?:exit\d*|door|deep|ndoor|odoor|tdoor|sdoor|g[NSEW]\d*|kit.*|v_.*|vsoda|vfood|ssc_.*|v630_.*|search)$/;
 var lookLabs={Look:1,Read:1,'Read letter':1,Search:1,Examine:1};
 var rows=[],oldInside=W.inside,oldBul=W.intBul;
 try{
  groups[base].forEach(function(room){
   var D=INT[room];W.inside={id:room};W.intBul=null;
   var tags=[];try{tags=tagDefs()||[];}catch(e){}
   var handler=handlerFor(room,D), funcs=collect(handler,base), joined=funcs.join('\n');
   var prefixes=[];
   var pr=/\b([A-Z][A-Z0-9]*?)_(?:G|LOOK|SC|TXT|TEXT)\b/g,mm;
   while((mm=pr.exec(joined)))if(prefixes.indexOf(mm[1])<0)prefixes.push(mm[1]);
   var prefix=handler.replace(/Act$/,'').toUpperCase();
   if(prefixes.indexOf(prefix)<0)prefixes.push(prefix);
   var sayGroups=[];
   var sr=/\b(?:SAY\.|sayKey\(\s*['"])([A-Za-z0-9_]+)/g;
   while((mm=sr.exec(joined)))if(sayGroups.indexOf(mm[1])<0)sayGroups.push(mm[1]);
   var short=base.replace(/^c2:/,'');
   if(sayGroups.indexOf(short)<0)sayGroups.push(short);
   var SAYV=val('SAY')||root.SAY||{};

   function table(n){return val(n);}
   function lookup(n,id){
     var T=table(n);if(!T)return '';
     var local=D.lib||D.art||D.cafe||D.field||D.gym||D.sroom||'';
     var candidates=[room,local].filter(Boolean);
     for(var i=0;i<candidates.length;i++){
       var nested=own(T,candidates[i]);
       if(nested&&typeof nested==='object'&&!Array.isArray(nested)){
         var nv=own(nested,id);if(nv!==undefined){var nt=textOf(nv);if(nt)return nt;}
       }
     }
     var keys=[id,room+'_'+id,local+'_'+id,id+'_on'];
     if(n.indexOf('SR_')===0)keys.push(id.replace(/^sr_/,''));
     for(var j=0;j<keys.length;j++){var v=own(T,keys[j]);if(v!==undefined){var t=textOf(v);if(t)return t;}}
     return '';
   }
   var done={};
   (D.spots||[]).forEach(function(sp){
     var id=String(sp.id);if(done[id])return;done[id]=1;
     if(excluded.test(id)||sp.v630||sp.vm||sp.dr)return;
     var tag=tags.find(function(t){return t.key===room+':'+id||(t.act&&t.act.int===id);});
     if(tag&&!lookLabs[tag.lab])return;
     var isDoor=false;
     prefixes.forEach(function(px){
       var G=table(px+'G');if(!G)return;
       Object.keys(G).forEach(function(k){
         var R=G[k];if(!R||typeof R!=='object'||!R.doors)return;
         var local=D.lib||D.art||D.cafe||D.field||D.gym;
         if(local&&k!==local&&k!==room)return;
         if(own(R.doors,id)||(Array.isArray(R.doors)&&R.doors.some(function(d){return d&&(d.id===id||d===id);})))isDoor=true;
       });
     });
     if(isDoor)return;

     var segments=[];
     funcs.forEach(function(src){
       var cond=/\b(?:a|id|sp\.id|s\.id)\s*===?\s*(['"])([^'"]+)\1/g, matches=[],mm;
       while((mm=cond.exec(src)))matches.push({id:mm[2],start:mm.index});
       matches.forEach(function(mt,i){
         if(mt.id!==id)return;
         var stop=i+1<matches.length?matches[i+1].start:Math.min(src.length,mt.start+2400);
         var seg=src.slice(mt.start,stop);
         // The generic fallback after the object-specific branches is not part of this object.
         var generic=seg.search(/\bSAY\.[A-Za-z0-9_]+\s*\[\s*a\s*\]/);
         if(generic>=0)seg=seg.slice(0,seg.lastIndexOf('if',generic)>=0?seg.lastIndexOf('if',generic):generic);
         segments.push(seg);
       });
     });
     var text='';
     // Prefer the data explicitly used by this object's interaction.
     for(var i=0;i<segments.length&&!text;i++){
       var seg=segments[i], refs=[], rr=/\b([A-Z][A-Z0-9_]*)\.([A-Za-z0-9_]+)\b|\b([A-Z][A-Z0-9_]*)\[['"]([^'"]+)['"]\]|\bsayKey\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/g;
       while((mm=rr.exec(seg))){
         if(mm[5])refs.push([mm[6],own(SAYY(),mm[5]),mm[3]]);
         else if(mm[1]&&/(LOOK|TXT|SC|TEXT|LORE|CLUE)/.test(mm[1]))refs.push([mm[2],table(mm[1])]);
         else if(mm[3]&&/(LOOK|TXT|SC|TEXT|LORE|CLUE)/.test(mm[3]))refs.push([mm[4],table(mm[3])]);
       }
       // SAY conflicts with the simple property scan only when SAY itself is not a text table.
       var sr2=/\bSAY\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)/g;
       while((mm=sr2.exec(seg)))refs.unshift([mm[2],own(SAYY(),mm[1])]);
       refs.sort(function(a,b){return Number(b[0]===id)-Number(a[0]===id);});
       for(var j=0;j<refs.length&&!text;j++){var rv=own(refs[j][1],refs[j][0]);if(rv!==undefined)text=textOf(rv);}
     }
     function SAYY(){return SAYV;}
     if(!text){
       for(var si=0;si<sayGroups.length&&!text;si++){
         var sg=own(SAYY(),sayGroups[si]);
         var keys2=[id,room+'_'+id,id+'_on'];
         for(var ki=0;ki<keys2.length&&!text;ki++){var sv=own(sg,keys2[ki]);if(sv!==undefined)text=textOf(sv);}
       }
     }
     for(var pi=0;pi<prefixes.length&&!text;pi++){
       ['LOOK','TXT','TEXT','LORE','SC'].some(function(suffix){text=lookup(prefixes[pi]+'_'+suffix,id);return !!text;});
     }
     if(!text&&handler==='intAct'){
       for(var ti=0;ti<tableNames.length&&!text;ti++){
         var T=table(tableNames[ti]), nested=own(T,room);
         if(nested!==undefined){
           if(typeof nested==='object'&&!Array.isArray(nested)&&own(nested,id)!==undefined)text=textOf(nested[id]);
           else if(id==='chalk'&&typeof nested==='string')text=plain(nested);
         }
       }
       if(!text&&SAYY().cls)text=textOf(own(SAYY().cls,room+'_'+id));
     }
     if(!text&&/^d[1-5]$/.test(id)&&dgs[D.dg])text=plain(dgs[D.dg].doors[+id.slice(1)-1]||'');
     if(!text){
       for(var ei=0;ei<segments.length&&!text;ei++){
         var literals=[],lr=/(['"])((?:\\.|(?!\1)[^\\])*)\1/g,lm;
         while((lm=lr.exec(segments[ei]))){if(lm[2].length>=18&&/\s/.test(lm[2])){try{literals.push(plain(JSON.parse('"'+lm[2].replace(/"/g,'\\"')+'"')));}catch(e){literals.push(plain(lm[2]));}}}
         text=literals.join(' / ');
       }
     }
     if(!text&&typeof sp.text==='string')text=plain(sp.text);
     if(!text&&!tag)return;
     // Hidden spots are included only when they have their own lore text.
     if(!text||/^Nothing(?: useful| else here)?\.?$/i.test(text))return;
     var name=sp.name||sp.n||sp.title||id.replace(/^(sr_|c2_)/,'').replace(/_/g,' ');
     name=String(name);name=name.charAt(0).toUpperCase()+name.slice(1);
     rows.push({room:room,room_name:D.n||room,id:id,name:name,examine:text});
   });
  });
 }finally{W.inside=oldInside;W.intBul=oldBul;}
 return {base:base,name:baseName(base),rooms:groups[base],items:rows};
})"""

# Handwritten initial suggestions for the Library. Other bases receive drafts
# derived from their own object names and existing dialogue.
LIBRARY = {
 'notice': ('Closure notice', 'Gouki’s putting up library notices now?', 'Someone wrote under that notice. Take a look.'),
 'sign': ('Open books', 'Every book’s wide open. Weird even for a library.', 'Those books were left open. Check the tables.'),
 'papers': ('Newspapers', 'Somebody really hates today’s headlines.', 'These newspapers have been altered. Look closer.'),
 'tapes': ('Tape shelf', 'Hope they’ve got something better than study tapes.', 'Check that tape shelf. Something could be hidden there.'),
 'screen': ('Projector screen', 'Projector’s still on. Hope it’s worth watching.', 'The projector is still running. See what it shows.'),
 'books': ('Fallen bookshelf', 'Remind me not to lean on any bookshelves.', 'That whole shelf came down. Take a look.'),
 'staff': ('Staff door', 'There’s a staff door over there.', 'Staff door. See if it leads anywhere.'),
 'easel': ('Petition', 'Somebody left a petition out. Let’s read it.', 'There’s a petition on that easel.'),
 'journal': ('Mizuno’s journal', 'Oh, someone’s diary. I’m reading that.', 'A journal was left here. We should read it.'),
 'keybox': ('Key cabinet', 'Key cabinet. Let’s see what they’ve got.', 'Check the key cabinet on the wall.'),
 'armbands': ('Council armbands', 'Council armbands. Not my style.', 'Student Council armbands. See what else is in the box.'),
 'shelf': ('Committee binders', 'Binders. Great. Let’s make this quick.', 'Those binders may tell us where the students went.'),
 'crank': ('Gallery crank', 'Big wheel. Bet that moves something heavy.', 'That crank must control something nearby.'),
 'copier': ('Copier', 'Copier’s been busy. Let’s see what it printed.', 'There’s a stack of pages by the copier.'),
 'cases': ('Rare book cases', 'Fancy books behind glass. One case is empty.', 'One of those display cases is empty. Read the label.'),
 'ledger': ('Silent Study ledger', 'Somebody kept records in here.', 'There’s a ledger here. Read it.'),
 'crack': ('Archive crack', 'Okay, the floor glowing purple is new.', 'There’s purple light coming from that crack.'),
 'roster': ('Committee roster', 'Committee list. Let’s see who’s on it.', 'The committee roster is here. Check the names.'),
}

def suggestions(base, item):
    if base == 'lib' and item['id'] in LIBRARY:
        item['name'], ryo, aoi = LIBRARY[item['id']]
        return ryo, aoi
    name = item['name'].lower()
    return f"Hey, what’s with that? Let’s check out the {name}.", f"Look at the {name}. We may find something."

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-') or 'base'

ALIASES = {'lib':'library','art':'art-and-music-wing','cafe':'cafeteria','field':'sports-storehouse',
           'gym':'gym','staff':'staff-room','arts':'art','artsstudio':'art','arts-and-crafts-studio':'art'}

def draft_dir():
    return ROOT/'tools'/'lore_hints'

def find_draft(base, explicit=None):
    if explicit:
        return Path(explicit)
    q = slug(base)
    directory = draft_dir()
    if directory.exists():
        for p in sorted(directory.glob('*.json')):
            try:
                d=json.loads(p.read_text())
            except (ValueError,OSError):
                continue
            names={slug(d.get('base','')),slug(d.get('name','')),slug(d.get('base','').split(':')[-1])}
            if q in names or ALIASES.get(q)==d.get('base') or ALIASES.get(q) in names:
                return p
    return directory/(q+'.json')

def apply(base, args):
    path=find_draft(base,args.out)
    if not path.exists():
        raise SystemExit(f'No draft for {base}: {path}. Run tools/lore_hints.py {base} first.')
    d=json.loads(path.read_text())
    table=read_table()
    items=d.get('items',[])
    selected=set(x for group in (args.only or []) for x in group.split(',') if x)
    chosen=[]
    matched=set()
    for item in items:
        key=item['room']+':'+item['id']
        hits={key,item['id']} & selected
        if not selected or hits:
            chosen.append(item);matched.update(hits)
    if selected-matched:
        raise SystemExit('Unknown selected items: '+', '.join(sorted(selected-matched)))
    if not chosen:
        raise SystemExit('No items selected; game unchanged.')
    new={}
    for item in chosen:
        room, ident=item['room'],item['id']
        entry={}
        for who in ('ryo','aoi'):
            line=item.get(who)
            if not isinstance(line,str) or not line.strip():
                raise SystemExit(f'{room}:{ident} needs a {who} line; game unchanged.')
            entry[who]=line.strip()
        new.setdefault(room,{})[ident]=entry
    # Applying a base replaces only that base's previous selections.
    rooms=set(d.get('rooms') or []) | {i['room'] for i in items}
    for room in rooms:
        table.pop(room,None)
    table.update(new)
    write_table(table)
    print(f"Added {len(chosen)} lore hints for {d.get('name',base)} to index.html.")

def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('base',help='Base id or name, for example library or lib')
    ap.add_argument('--out',help='Draft JSON path (default: tools/lore_hints/<base>.json)')
    ap.add_argument('--apply',action='store_true',help='Add the approved draft to the game')
    ap.add_argument('--only',nargs='+',metavar='ITEM',help='With --apply, add only these object ids or room:object ids')
    ap.add_argument('--force',action='store_true',help='Replace an existing draft, including its edits')
    args=ap.parse_args()
    if args.only and not args.apply:
        ap.error('--only requires --apply')
    if args.apply:
        apply(args.base,args)
        return
    with browser_game() as (_,J):
        d=J('('+SCAN+')('+json.dumps(args.base)+')')
    if d.get('error'):
        raise SystemExit(d['error'])
    path=Path(args.out) if args.out else draft_dir()/(slug(d['base'])+'.json')
    if path.exists() and not args.force:
        old=json.loads(path.read_text())
        print(f'Existing draft kept: {path} (use --force to regenerate)')
        d=old
    else:
        for item in d['items']:
            item['ryo'],item['aoi']=suggestions(d['base'],item)
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    for i in d['items']:
        print(f"{i['room_name']} ({i['room']}) | {i['name']} ({i['id']})")
        print(f"  Examine: {i['examine']}")
        print(f"  Ryo: {i['ryo']}")
        print(f"  Aoi: {i['aoi']}")
    print(f"{len(d['items'])} draft items: {path}")
    print(f"After approval: python3 tools/lore_hints.py {d['base']} --apply")

if __name__=='__main__':
    main()
