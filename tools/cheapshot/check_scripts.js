
const fs=require('fs'),cp=require('child_process');
const t=fs.readFileSync(process.argv[2]||(__dirname+'/../../index.html'),'utf8');
const re=/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g; let m,i=0,bad=0,skip=0;
while((m=re.exec(t))){ const attrs=m[1]||''; if(/src=/.test(attrs)) continue; if(/type=["'](?!text\/javascript|module)/.test(attrs)){skip++;continue;} const body=m[2]; if(body.trim().length<5){continue;} i++;
 const f='/tmp/chk_'+i+'.js'; fs.writeFileSync(f,body); const r=cp.spawnSync('node',['--check',f],{encoding:'utf8',maxBuffer:1e8}); if(r.status!==0){bad++;console.log('FAIL block',i,attrs.slice(0,60),r.stderr.slice(0,400));} }
console.log('blocks',i,'bad',bad,'skipped',skip);
