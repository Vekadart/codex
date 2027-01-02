/* Faux Firestore (interface « compat ») pour les essais : mêmes appels, mêmes codes d'erreur, même comportement hors ligne
   (l'écriture reste en attente, l'écran est mis à jour tout de suite, les écoutes passent en « fromCache »). */
(()=>{let hors=false;const cols=new Map(),attente=[];
const fond=(a,b)=>{const o={...a};for(const k in b){const v=b[k];o[k]=v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?fond(o[k],v):v}return o};
const C=col=>{if(!cols.has(col))cols.set(col,{srv:null,loc:{},subs:new Set(),es:null,cache:true});return cols.get(col)};
const vue=c=>{const d={...(c.srv||{})};for(const id in c.loc)d[id]=c.loc[id].reduce((a,w)=>w.mode==='merge'?fond(a||{},w.data):w.data,d[id]);return d};
const dit=c=>{const d=vue(c),sn={docs:Object.keys(d).map(id=>({id,data:()=>JSON.parse(JSON.stringify(d[id]))})),metadata:{fromCache:c.cache||hors,hasPendingWrites:Object.keys(c.loc).length>0}};c.subs.forEach(s=>s.cb(sn))};
const branche=(col,c)=>{if(c.es||hors)return;/* un nom d'hôte par collection : le navigateur limite à 6 connexions par hôte, la vraie base n'en ouvre qu'une */
 const es=c.es=new EventSource(location.protocol+'//c'+[...cols.keys()].indexOf(col)+'.localhost:'+location.port+'/__fs/ecoute?col='+encodeURIComponent(col));
 es.onmessage=e=>{c.srv=Object.fromEntries(JSON.parse(e.data).docs.map(d=>[d.id,d.data]));c.cache=false;dit(c)};
 es.onerror=async()=>{es.close();c.es=null;if(hors)return;let code='unavailable';try{const r=await fetch('/__fs/ecoute?col='+encodeURIComponent(col));if(r.status===403)code='permission-denied'}catch(e){}
  if(code==='permission-denied')c.subs.forEach(s=>s.err&&s.err({code}));else{c.cache=true;dit(c);setTimeout(()=>branche(col,c),700)}}};
const envoie=async w=>{const c=C(w.col);let r;try{r=await fetch('/__fs/ecris',{method:'POST',body:JSON.stringify({col:w.col,id:w.id,data:w.data,mode:w.mode})})}catch(e){r=null}
 if(!r||r.status===503){attente.push(w);return}
 c.loc[w.id]=(c.loc[w.id]||[]).filter(x=>x!==w);if(!c.loc[w.id].length)delete c.loc[w.id];
 if(r.ok){if(c.srv)c.srv[w.id]=w.mode==='merge'?fond(c.srv[w.id]||{},w.data):w.data;dit(c);w.ok()}else{const j=await r.json().catch(()=>({}));dit(c);w.ko({code:j.code||'unknown'})}};
const vide=()=>{const l=attente.splice(0);l.reduce((p,w)=>p.then(()=>envoie(w)),Promise.resolve())};
const db={collection:col=>({onSnapshot(o,cb,err){if(typeof o==='function'){err=cb;cb=o}const c=C(col),s={cb,err};c.subs.add(s);branche(col,c);if(hors||c.srv){setTimeout(()=>c.subs.has(s)&&dit(c),0)}return()=>{c.subs.delete(s);if(!c.subs.size&&c.es){c.es.close();c.es=null;c.srv=null;c.cache=true}}},
 doc:id=>({onSnapshot(cb,err){return db.collection(col).onSnapshot(sn=>{const d=sn.docs.find(x=>x.id===id);cb({exists:!!d,id,data:()=>d?d.data():undefined,metadata:sn.metadata})},err)},
  set(data,opt){const c=C(col);return new Promise((ok,ko)=>{const w={col,id,data:JSON.parse(JSON.stringify(data)),mode:opt&&opt.merge?'merge':'set',ok,ko};(c.loc[id]=c.loc[id]||[]).push(w);dit(c);if(hors)attente.push(w);else envoie(w)})},
  update(data){return fetch('/__fs/ecris',{method:'POST',body:JSON.stringify({col,id,data,mode:'update'})}).then(async r=>{if(!r.ok)throw{code:(await r.json()).code}})}})})};
window.firebase={initializeApp(){},firestore:()=>db};
/* Pour les essais : couper et rétablir le réseau de la base */
window.__reseau=on=>{hors=!on;cols.forEach((c,col)=>{if(hors){if(c.es){c.es.close();c.es=null}c.cache=true;dit(c)}else branche(col,c)});if(on)vide()};
})();
