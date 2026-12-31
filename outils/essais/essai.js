// Séances d'essai du codex, contre la fausse base. Lancer d'abord : node serveur.js 8765 ../..  puis : node essai.js
const {chromium}=require('playwright-core');const assert=require('assert');
const U='http://localhost:8765',E='CleEssaiLocale000000000001',G='CleEssaiLocale000000000002',CODES={joris:'7696',kaya:'9438',griselle:'7307',maeve:'9743',guerrit:'8326',mj:'5542'};
const srv=async(o)=>o?(await fetch(U+'/__fs/pose',{method:'POST',body:JSON.stringify(o)})).json():(await fetch(U+'/__fs/etat')).json();
const att=ms=>new Promise(r=>setTimeout(r,ms));let b,err=[],n=0;
async function app(cle,code,opt={}){const ctx=await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',...opt});const p=await ctx.newPage();
 p.on('console',m=>{if(m.type()==='error'&&!/503|403|429|Failed to load resource/.test(m.text()))err.push(m.text())});p.on('pageerror',e=>err.push('PAGE '+e.message));
 await p.goto(U+'/codex/'+(cle?'#k='+cle:''));await p.waitForTimeout(500);if(code){await p.fill('#cd',code);await p.waitForSelector('[data-a=close]');await p.click('[data-a=close]');await p.waitForTimeout(300)}return p}
const ok=(c,m)=>{n++;assert(c,m);console.log('  ✓',m)};
const stat=p=>p.textContent('#stx');
(async()=>{b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
await srv({vide:1});
console.log('1. Deux joueurs, même groupe : notes en direct, fusion champ par champ');
const J=await app(E,CODES.joris),K=await app(E,CODES.kaya);
ok(await stat(J)==='En direct avec le groupe'&&await stat(K)==='En direct avec le groupe','les deux sont en direct');
ok(J.url().startsWith(U+'/codex/#k='),'la clé reste dans l’adresse');
const N=await (await b.newContext({serviceWorkers:'block'})).newPage();await N.goto(J.url());await N.waitForTimeout(600);ok(await N.locator('#cd').count()===1&&await N.locator('#ck').count()===0,'la même adresse dans un autre navigateur ne redemande pas le lien');await N.close();
await J.evaluate(()=>{put('pnj-kael','npcs',{notes:'Il ronfle.'});});
await K.evaluate(()=>{put('pnj-kael','npcs',{role:'Capitaine du sloop'});});
await att(2200);
let s=await srv();const kael=s.base['g/'+E+'/codex']['pnj-kael'];
ok(kael.f.notes==='Il ronfle.'&&kael.f.role==='Capitaine du sloop','sur la base, les deux champs de la fiche sont là (pas d’écrasement)');
ok(await J.evaluate(()=>get('pnj-kael').role)==='Capitaine du sloop'&&await K.evaluate(()=>get('pnj-kael').notes)==='Il ronfle.','chacun voit le champ de l’autre');
// Par l'écran : une note sur une fiche
await J.click('[data-a=tab][data-k=npcs]');await J.click('#l-pnj-kael');await J.fill('[data-dr="pnj-kael"]','Kael me doit une bière.');await J.click('[data-a=note][data-id="pnj-kael"]');await att(2200);
ok(await K.evaluate(()=>all().some(x=>x.t==='msg'&&x.ref==='pnj-kael'&&x.text==='Kael me doit une bière.'&&x.by==='Joris')),'la note écrite à l’écran par Joris arrive chez Kaïa, signée');
ok(!s.journal.some(j=>j[0]==='ecrire'&&j[2]!=='merge'),'toutes les écritures sont des fusions (jamais update)');

console.log('2. Perso, rappels et pages privées : en ligne, par perso');
await J.evaluate(()=>{setS({lvl:3,force:2});put('rem-test','rem',{who:sid(),name:'Serment',text:'d10+3',freq:'S',max:2,used:1,at:Date.now()},true);put('np-test','notes',{who:sid(),title:'Secret',content:'Je me méfie d’Orion.'},true)});
await att(2200);s=await srv();const pj=Object.keys(s.base).find(c=>c.includes('/p_joris_'));
ok(pj&&s.base[pj]['sheet-joris'].f.lvl===3&&s.base[pj]['np-test']&&s.base[pj]['rem-test'],'fiche, rappel et page privée de Joris sont dans son espace privé en ligne');
ok(!Object.keys(s.base['g/'+E+'/codex']).some(i=>['sheet-joris','np-test','rem-test'].includes(i)),'rien de privé dans les fiches du groupe');
ok(await K.evaluate(()=>!S.p['np-test']&&!S.p['sheet-joris']),'Kaïa ne reçoit rien du privé de Joris');
const J2=await app(E,CODES.joris);await att(600);
ok(await J2.evaluate(()=>sheet().lvl===3&&get('np-test')&&get('np-test').content==='Je me méfie d’Orion.'&&get('rem-test').name==='Serment'),'sur un appareil neuf, lien + code : Joris retrouve perso, rappel et page privée');
ok(await J2.evaluate(()=>all().some(x=>x.t==='msg'&&x.text==='Kael me doit une bière.')),'… et les notes du groupe');
await J2.context().close();
// Changer de perso sur le même appareil
await K.evaluate(()=>who());await K.fill('#cd',CODES.maeve);await K.waitForSelector('[data-a=close]');await K.click('[data-a=close]');await K.evaluate(()=>setS({lvl:4}));await att(2200);s=await srv();
const pm=Object.keys(s.base).find(c=>c.includes('/p_maeve_')),pk=Object.keys(s.base).find(c=>c.includes('/p_kaya_'));
ok(pm&&s.base[pm]['sheet-maeve'].f.lvl===4&&!(pk&&s.base[pk]['sheet-maeve']),'en changeant de perso, la fiche de Maeve va dans l’espace de Maeve, pas dans celui de Kaïa');

console.log('3. MJ : brouillons sur l’appareil, révélation à tous ou ciblée');
const M=await app(E,CODES.mj);
await M.evaluate(()=>{put('doc-brouillon','docs',{who:sid(),title:'Lettre de Ricardo',text:'Cher ami…'},true);put('np-mj','notes',{who:sid(),title:'Plan',content:'SECRET MJ'},true)});await att(2200);s=await srv();
ok(!Object.keys(s.base).some(c=>/p_mj/.test(c))&&!JSON.stringify(s.base).includes('SECRET MJ')&&!JSON.stringify(s.base).includes('Cher ami'),'rien du MJ (brouillon, page privée) ne part dans la base');
await M.click('[data-a=tab][data-k=docs]');await M.click('#l-doc-brouillon');await M.click('[data-a=reveal]');await M.click('[data-a=revealok]');await att(2200);
ok(await J.evaluate(()=>all().some(x=>x.t==='docs'&&x.title==='Lettre de Ricardo'&&x.text==='Cher ami…')),'révélé à tous : Joris lit la lettre');
await M.evaluate(()=>{put('doc-b2','docs',{who:sid(),title:'Billet pour Maeve',text:'Rien que pour toi.'},true);render()});await M.click('#l-doc-b2');await M.click('[data-a=reveal]');
await M.uncheck('#rv input[value="*"]');await M.check('#rv input[value="maeve"]');await M.click('[data-a=revealok]');await att(2200);
ok(await K.evaluate(()=>all().some(x=>x.t==='docs'&&x.title==='Billet pour Maeve'))&&await J.evaluate(()=>!all().some(x=>x.t==='docs'&&x.title==='Billet pour Maeve')),'révélation ciblée : Maeve le voit, Joris non');
ok(await M.evaluate(()=>!!codesMJ()&&codesMJ().find(c=>c[0]==='joris')[1]==='7696'),'le MJ voit toujours la liste des codes');

console.log('4. Hors connexion puis retour');
await J.evaluate(()=>__reseau(false));await att(300);ok(await stat(J)==='Hors connexion, gardé ici','statut « Hors connexion, gardé ici »');
await J.evaluate(()=>put('pnj-igna','npcs',{notes:'Écrit sans réseau.'}));await att(1500);s=await srv();
ok(!(s.base['g/'+E+'/codex']['pnj-igna']),'la note n’est pas encore sur la base');
ok(await J.evaluate(()=>JSON.parse(localStorage.getItem(K)).r['pnj-igna'].f.notes)==='Écrit sans réseau.','elle est gardée sur l’appareil');
await J.evaluate(()=>__reseau(true));await att(2500);s=await srv();
ok(s.base['g/'+E+'/codex']['pnj-igna'].f.notes==='Écrit sans réseau.'&&await stat(J)==='En direct avec le groupe','au retour du réseau, elle part et le statut repasse en direct');
// Fermé hors ligne, rouvert plus tard
await J.evaluate(()=>{__reseau(false);put('pnj-dian','npcs',{notes:'Avant de fermer.'});flushLS()});const st=await J.context().storageState();await J.context().close();
const J3=await app(null,null,{storageState:st});await att(2500);s=await srv();
ok(s.base['g/'+E+'/codex']['pnj-dian'].f.notes==='Avant de fermer.','une note écrite hors ligne puis page fermée part à la réouverture');
ok(await J3.evaluate(()=>S.me==='joris'&&!dlg.open),'à la réouverture : ni lien ni code redemandés');

console.log('5. Mauvaise clé, clé absente, changement de groupe');
const X=await app('CetteCleNestPasLaBonne12345');await att(700);
ok(await stat(X)==='Clé du groupe refusée'&&(await X.textContent('#cke')).includes('pas la bonne'),'mauvaise clé : refusée, et le codex redemande le lien');
s=await srv();ok(!Object.keys(s.base).some(c=>c.includes('CetteCle')),'rien n’est écrit sous une mauvaise clé');
await X.fill('#ck','n importe quoi');await X.click('[data-a=cleok]');ok((await X.textContent('#cke')).includes('pas un lien'),'texte qui n’est pas un lien : message clair');
await X.fill('#ck',E);await X.click('[data-a=cleok]');await att(700);ok(await stat(X)==='En direct avec le groupe','la clé seule (sans le lien autour) est acceptée');await X.context().close();
// Changement de groupe : les notes de l'essai ne doivent pas se déverser dans le vrai groupe
await J3.evaluate(k=>{cle('',k)},G);await J3.click('[data-a=cleok]');await att(2500);s=await srv();
ok(Object.keys(s.base['g/'+G+'/codex']||{}).length===0,'en changeant de groupe, aucune note de l’ancien n’est versée dans le nouveau');
ok(await J3.evaluate(()=>Object.keys(S.r).length===0&&S.me==='joris'),'l’appareil repart propre, le perso est gardé');
await J3.evaluate(k=>{cle('',k)},E);await J3.click('[data-a=cleok]');await att(1500);
ok(await J3.evaluate(()=>get('pnj-dian').notes==='Avant de fermer.'&&sheet().lvl===3),'retour dans le premier groupe : tout revient de la base');

console.log('6. Déménagement : sauvegarde de l’ancien codex apportée par un lien');
/* la sauvegarde est fabriquée dans un autre groupe : même format que celle de l'ancien codex */
const A=await app(G,CODES.griselle);
await A.evaluate(()=>{put('pnj-nessa','npcs',{notes:'Note de l’ancien codex.'});setS({lvl:2,force:1});put('np-old','notes',{who:sid(),title:'Vieux secret',content:'Eirwen.'},true);S.p.moi={id:'moi',t:'moi',f:{me:'griselle'},u:{me:1}}});
const sauve=await A.evaluate(()=>LZString.compressToEncodedURIComponent(pack(true)));await A.context().close();
const Gr=await (await b.newContext({serviceWorkers:'block',viewport:{width:390,height:800}})).newPage();Gr.on('pageerror',e=>err.push('PAGE '+e.message));
await Gr.goto(U+'/codex/#k='+E+'&s='+sauve);await Gr.waitForTimeout(600);
ok((await Gr.textContent('#d')).includes('Reprendre une sauvegarde')&&Gr.url()===U+'/codex/#k='+E,'le codex demande avant de reprendre la sauvegarde, et nettoie l’adresse');
await Gr.click('[data-a=arrok]');await Gr.waitForSelector('#cd');await Gr.fill('#cd',CODES.griselle);await Gr.waitForSelector('[data-a=close]');await Gr.click('[data-a=close]');await att(2500);s=await srv();
const pg=Object.keys(s.base).find(c=>c.includes('/p_griselle_'));
ok(s.base['g/'+E+'/codex']['pnj-nessa'].f.notes==='Note de l’ancien codex.'&&pg&&s.base[pg]['np-old'].f.content==='Eirwen.'&&s.base[pg]['sheet-griselle'].f.force===1,'notes du groupe, perso et page privée de l’ancien codex sont en ligne');
ok(!Object.values(s.base).some(c=>c.moi),'l’ancienne fiche « moi » n’est pas reprise');
const Gr2=await (await b.newContext({serviceWorkers:'block'})).newPage();await Gr2.goto(U+'/codex/#k='+E+'&s='+sauve);await Gr2.waitForTimeout(500);await Gr2.click('[data-a=arrno]');await Gr2.waitForTimeout(300);
ok(await Gr2.evaluate(()=>!S.p['np-old'])&&(await Gr2.textContent('#d')).includes('4 chiffres'),'« Ignorer » ne reprend rien et passe au code');await Gr2.context().close();
// Sauvegarde par fichier
const sv=await Gr.evaluate(()=>pack(true));const F=await app(E,CODES.guerrit);await F.evaluate(()=>share());await F.setInputFiles('#fi',{name:'s.json',mimeType:'application/json',buffer:Buffer.from(sv)});await att(200);await F.click('[data-a=import]');await att(300);
ok(await F.evaluate(()=>!dlg.open&&!S.p['moi']),'« Recevoir une sauvegarde » par fichier fonctionne');await F.context().close();

console.log('7. Document envoyé par le Grimoire dans l’adresse (étape 4, côté codex)');
const doc=await M.evaluate(()=>LZString.compressToEncodedURIComponent(JSON.stringify({src:'journal-de-bord',title:'Journal de bord',text:'Jour 12. La brume chante.',found:'Dans la cale'})));
const D=await (await b.newContext({serviceWorkers:'block'})).newPage();await D.goto(U+'/codex/#k='+E+'&d='+doc);await D.waitForTimeout(600);
ok((await D.textContent('#d')).includes('4 chiffres'),'sans perso : le codex demande d’abord le code');
await D.fill('#cd',CODES.joris);await D.waitForSelector('[data-a=close]');ok(await D.evaluate(()=>!!ASK&&!RV),'avec le code d’un joueur : rien n’est proposé à la révélation');
await D.evaluate(()=>{dlg.close();who()});await D.fill('#cd',CODES.mj);await D.waitForSelector('#rvt');
ok(await D.inputValue('#rvt')==='Journal de bord'&&(await D.textContent('#d')).includes('La brume chante'),'avec le code MJ : la fenêtre « Qui peut lire » s’ouvre avec le texte');
await D.click('[data-a=revealok]');await att(2200);
ok(await K.evaluate(()=>all().some(x=>x.t==='docs'&&x.src==='journal-de-bord'&&x.text==='Jour 12. La brume chante.')),'après confirmation, les joueurs le reçoivent');await D.context().close();

console.log('8. Base saturée, fiche refusée');
await srv({quota:true});await K.evaluate(()=>put('pnj-garenn','npcs',{notes:'quota'}));await att(2200);ok(await stat(K)==='Base pleine pour aujourd’hui','quota dépassé : statut clair, la note reste sur l’appareil');await srv({quota:false,journal:1});
await M.evaluate(()=>{S.r['mauvais']={id:'mauvais',t:'x'.repeat(90),f:{name:'a'},u:{name:Date.now()}};push('r','mauvais')});await att(3500);s=await srv();
ok(s.journal.filter(j=>j[0]==='refus').length===1,'une fiche refusée par les règles n’est tentée qu’une fois (pas de boucle)');

console.log('9. Lien d’invitation, sauvegarde, écrans');
await M.context().grantPermissions(['clipboard-read','clipboard-write']);await M.evaluate(()=>{S.tab='hero';render()});await M.click('[data-a=invite]');await att(300);
ok(await M.evaluate(()=>navigator.clipboard.readText())===U+'/codex/#k='+E,'« Copier le lien d’invitation » donne le bon lien');
const [dl]=await Promise.all([M.waitForEvent('download'),M.evaluate(()=>file())]);ok(/codex-astrea-mj\.json/.test(dl.suggestedFilename()),'« Télécharger la sauvegarde » produit le fichier');
for(const t of ['home','hero','quests','npcs','mysteres','docs','notes','places','factions','liens','cale','rules','guide'])await K.evaluate(t=>{S.tab=t;render()},t);
await K.evaluate(()=>{share()});ok(!(await K.textContent('#d')).match(/Messenger|compte Claude|Copier pour le groupe/),'plus de Messenger ni de compte Claude dans « Sauvegarde et réglages »');
ok(!(await K.evaluate(()=>{S.tab='guide';dlg.close();render();return m.innerText})).match(/Messenger|compte Claude|copier-coller/i),'… ni dans le guide');
console.log('10. Observateur : il regarde et essaie, rien ne part');
await srv({journal:1});const O=await app(E,'1345');await att(500);
ok(await O.evaluate(()=>S.me==='obs'&&me()==='Observateur')&&/En visite/.test(await stat(O)),'le code de l’observateur ouvre la visite');
ok(await O.evaluate(()=>all().some(x=>x.t==='msg'&&x.text==='Kael me doit une bière.')&&!all().some(x=>x.t==='docs'&&x.title==='Billet pour Maeve')&&!get('u-r1')),'il voit les notes du groupe, pas les pages réservées');
for(const t of ['home','hero','quests','npcs','mysteres','docs','notes','places','factions','liens','cale','rules','guide'])ok(!/undefined|NaN/.test(await O.evaluate(t=>{S.tab=t;render();return m.innerText},t)),'onglet '+t+' : rien de cassé');
await O.evaluate(()=>{put('pnj-kael','npcs',{notes:'ESSAI VISITE'});put('v-msg','msg',{ref:'pnj-kael',text:'ESSAI VISITE',by:me(),at:Date.now()});put('v-page','notes',{who:sid(),title:'ESSAI VISITE'},true);setS({lvl:7});render()});await att(2200);
ok(await O.evaluate(()=>get('pnj-kael').notes==='ESSAI VISITE'&&sheet().lvl===7),'ses essais s’affichent chez lui');
await M.evaluate(()=>put('pnj-kael','npcs',{role:'Capitaine, vu en visite'}));await att(2200);
ok(await O.evaluate(()=>get('pnj-kael').role)==='Capitaine, vu en visite','il suit le groupe en direct');
await O.reload();await O.waitForTimeout(1500);await att(1500);s=await srv();
ok(!JSON.stringify(s.base).includes('ESSAI VISITE')&&!Object.keys(s.base).some(c=>c.includes('p_obs')),'même après un rechargement, rien n’est parti en ligne');
await O.evaluate(()=>who());await O.fill('#cd',CODES.griselle);await O.waitForSelector('[data-a=close]');await O.click('[data-a=close]');await O.evaluate(()=>put('pnj-kael','npcs',{status:'Allié'}));await att(2500);s=await srv();
ok(!JSON.stringify(s.base).includes('ESSAI VISITE')&&await O.evaluate(()=>get('pnj-kael').notes!=='ESSAI VISITE'&&!S.r['v-msg']&&!S.p['v-page']&&!S.av),'s’il prend ensuite un vrai perso, ses essais ont disparu');
ok(s.base['g/'+E+'/codex']['pnj-kael'].f.status==='Allié','… et ce vrai perso écrit normalement');
await O.evaluate(()=>{__reseau(false);put('pnj-igna','npcs',{role:'AVANT VISITE'});become('obs','1345');dlg.close();__reseau(true)});await att(2500);await O.evaluate(c=>become('griselle',c),CODES.griselle);await att(2500);s=await srv();
ok(s.base['g/'+E+'/codex']['pnj-igna'].f.role==='AVANT VISITE','une note pas encore partie avant la visite n’est pas perdue');
await M.evaluate(()=>{if(dlg.open)dlg.close();rvOpen({title:'t',text:'t',_neuf:1})});ok(!/Observateur/.test(await M.textContent('#rv'))&&!/Observateur/.test(await M.evaluate(()=>{dlg.close();S.tab='home';render();return m.innerText})),'il n’apparaît ni dans les révélations ni dans le groupe');
await O.context().close();

console.log('\nErreurs dans la console :',err.length?err:'aucune');console.log(n,'vérifications passées');await b.close();process.exit(err.length?1:0)})().catch(e=>{console.error('ÉCHEC :',e.message);process.exit(1)});
