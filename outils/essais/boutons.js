// Tout bouton (data-a) doit avoir son action, et inversement signale les actions sans bouton
const fs=require('fs');const dir=process.argv[2];const s=fs.readFileSync(dir+'/codex.js','utf8')+fs.readFileSync(dir+'/index.html','utf8');
const i=s.indexOf('const ACT={'),j=s.indexOf("document.addEventListener('click'",i),bloc=s.slice(i,j);
const acts=new Set([...bloc.matchAll(/(?:^|[,{\n])\s*(?:async\s+)?([a-zA-Z_]\w*)\(/g)].map(m=>m[1]));
const used=new Set([...s.matchAll(/data-a="([a-z0-9_]+)"/gi)].map(m=>m[1]));const dyn=[...s.matchAll(/data-a="\$\{/g)].length;
console.log('boutons sans action :',[...used].filter(a=>!acts.has(a)));console.log('data-a calculés :',dyn);
