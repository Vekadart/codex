// Serveur d'essai : sert le site et l'ancien codex, et joue une fausse base Firestore qui applique les mêmes règles que firestore.rules.
// node serveur.js <port> <dossier du site> [dossier de l'ancien codex]
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,,PORT,SITE,ANCIEN]=process.argv;
/* Clés d'essai, valables seulement ici : les vraies clés ne sont jamais dans le dépôt */
const EMPREINTES=['CleEssaiLocale000000000001','CleEssaiLocale000000000002'].map(k=>crypto.createHash('sha256').update(k).digest('hex'));
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.json':'application/json'};
let base={},ecoutes=new Set(),journal=[],panne=false,quota=false;
// Règles (copie fidèle de firestore.rules)
const regle=(p,ecrit,apres)=>{const m=p.match(/^g\/([^/]+)\/([^/]+)(?:\/([^/]+))?$/);if(!m)return false;const[,cle,col,id]=m;
 if(!EMPREINTES.includes(crypto.createHash('sha256').update(cle).digest('hex')))return false;
 if(!(col==='codex'||/^p_[a-z0-9_-]{1,90}$/.test(col)))return false;if(!ecrit)return true;
 const d=apres,k=Object.keys(d);if(!k.every(x=>['id','t','f','u'].includes(x)))return false;
 const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
 return d.id===id&&typeof d.t==='string'&&d.t.length<=80&&map(d.f)&&Object.keys(d.f).length<=80&&map(d.u)};
// set(…,{merge:true}) de Firestore : les cartes se fondent en profondeur, le reste est remplacé
const fond=(a,b)=>{const o={...a};for(const k in b){const v=b[k];o[k]=v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?fond(o[k],v):v}return o};
const envoi=col=>{const docs=Object.entries(base[col]||{}).map(([id,data])=>({id,data}));for(const e of ecoutes)if(e.col===col)e.res.write('data: '+JSON.stringify({docs})+'\n\n')};
const corps=req=>new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>r(b?JSON.parse(b):{}))});
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');const J=(o,c=200)=>{res.writeHead(c,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify(o))};
 if(u.pathname==='/__fs/ecoute'){const col=u.searchParams.get('col');if(panne){res.writeHead(503);return res.end()}if(!regle(col,false))return J({code:'permission-denied'},403);
  res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache','access-control-allow-origin':'*'});const e={col,res};ecoutes.add(e);req.on('close',()=>ecoutes.delete(e));journal.push(['lire',col,Object.keys(base[col]||{}).length]);return envoi(col)}
 if(u.pathname==='/__fs/ecris'){const b=await corps(req);if(panne){res.writeHead(503);return res.end()}if(quota)return J({code:'resource-exhausted'},429);
  const col=b.col,p=col+'/'+b.id,avant=(base[col]||{})[b.id],apres=b.mode==='merge'?fond(avant||{},b.data):b.mode==='update'?{...avant,...b.data}:b.data;
  if(b.mode==='update'&&!avant)return J({code:'not-found'},404);
  if(!regle(p,true,apres)){journal.push(['refus',p]);return J({code:'permission-denied'},403)}
  (base[col]=base[col]||{})[b.id]=apres;journal.push(['ecrire',p,b.mode,Object.keys(b.data.f||{})]);envoi(col);return J({ok:1})}
 if(u.pathname==='/__fs/etat')return J({base,journal,ecoutes:[...ecoutes].map(e=>e.col)});
 if(u.pathname==='/__fs/pose'){const b=await corps(req);if(b.base)base=b.base;if('panne'in b){panne=b.panne;if(panne)for(const e of ecoutes)e.res.end()}if('quota'in b)quota=b.quota;if(b.vide){base={};journal=[]}if(b.journal)journal=[];for(const c in base)envoi(c);return J({ok:1})}
 // Le faux Firebase remplace les deux fichiers du vrai
 if(/\/firebase-app-compat\.js$/.test(u.pathname)){res.writeHead(200,{'content-type':MIME['.js']});return res.end('/* faux */')}
 if(/\/firebase-firestore-compat\.js$/.test(u.pathname)){res.writeHead(200,{'content-type':MIME['.js']});return res.end(fs.readFileSync(path.join(__dirname,'faux-firebase.js')))}
 let f=null;if(u.pathname.startsWith('/codex/'))f=path.join(SITE,u.pathname.slice(7)||'index.html');else if(ANCIEN&&u.pathname.startsWith('/ancien/'))f=path.join(ANCIEN,u.pathname.slice(8)||'index.html');
 if(f&&f.endsWith(path.sep))f+='index.html';
 if(!f||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('introuvable')}
 res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});res.end(fs.readFileSync(f))}).listen(+PORT,()=>console.log('prêt',PORT));
