// Appli installable : ouverture sans réseau, puis annonce d'une nouvelle version
const {chromium}=require('playwright-core');const fs=require('fs');const assert=require('assert');
const U='http://localhost:8765',E='CleEssaiLocale000000000001',SW=require('path').join(__dirname,'../../sw.js');
const ok=(c,m)=>{assert(c,m);console.log('  ✓',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800}});const p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
 await fetch(U+'/__fs/pose',{method:'POST',body:JSON.stringify({vide:1})});
 await p.goto(U+'/codex/#k='+E);await p.waitForTimeout(500);await p.fill('#cd','7696');await p.waitForSelector('[data-a=close]');await p.click('[data-a=close]');
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const n=await p.evaluate(async()=>{const k=await caches.keys();const c=await caches.open(k[0]);return{k,n:(await c.keys()).length}});
 ok(n.k.length===1&&n.n===19,'le service worker a gardé les '+n.n+' fichiers de l’appli ('+n.k[0]+')');
 await p.evaluate(()=>put('pnj-kael','npcs',{notes:'Avant la coupure.'}));await p.waitForTimeout(1500);
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>S.me==='joris'&&get('pnj-kael').notes==='Avant la coupure.'&&!!document.querySelector('#navd nav')),'sans réseau, le codex se rouvre avec le perso et les notes');
 ok(await p.evaluate(()=>document.fonts.check('20px "Uncial Antiqua"')&&document.querySelector('#fond img').naturalWidth>0),'polices et carte s’affichent hors ligne');
 ok(['Hors connexion, gardé ici','Connexion…'].includes(await p.textContent('#stx')),'statut hors ligne : '+await p.textContent('#stx'));
 await p.waitForTimeout(10500);ok(await p.textContent('#stx')==='Hors connexion, gardé ici','après 10 s sans réponse : « Hors connexion, gardé ici »');
 await p.evaluate(()=>put('pnj-kael','npcs',{role:'Écrit hors ligne'}));await p.waitForTimeout(400);
 await ctx.setOffline(false);await p.reload();await p.waitForTimeout(2500);
 const s=await (await fetch(U+'/__fs/etat')).json();ok(s.base['g/'+E+'/codex']['pnj-kael'].f.role==='Écrit hors ligne','au retour du réseau, la note écrite hors ligne part');
 // Nouvelle version
 const avant=fs.readFileSync(SW,'utf8');fs.writeFileSync(SW,avant.replace(/const VERSION="[^"]*"/,'const VERSION="essai-suivante"'));
 try{await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await p.waitForSelector('[data-a=maj]',{timeout:15000});
  ok(true,'une nouvelle version est annoncée par un bandeau');await p.click('[data-a=maj]');await p.waitForTimeout(2500);
  const k=await p.evaluate(()=>caches.keys());ok(k.length===1&&k[0].includes('essai-suivante')&&!(await p.$('[data-a=maj]')),'« Recharger » passe à la nouvelle version et jette l’ancienne ('+k[0]+')');
  ok(await p.evaluate(()=>S.me==='joris'&&net==='live'),'après la mise à jour : toujours Joris, en direct');
 }finally{fs.writeFileSync(SW,avant)}
 console.log('Erreurs :',err.length?err:'aucune');await b.close()})().catch(e=>{console.error('ÉCHEC :',e.message);process.exit(1)});
