/* Garde le codex sur l'appareil pour qu'il s'ouvre vite et sans réseau.
   À CHAQUE mise en ligne, changer VERSION : c'est ce qui prévient les joueurs qu'une nouvelle version est prête. */
const VERSION="2027-01-02b",CACHE='codex-'+VERSION+'|'+self.registration.scope;
const FICHIERS=["carte.webp", "classes.js", "codex.js", "domaines.js", "firebase-app-compat.js", "firebase-firestore-compat.js", "fond.webp", "gorgonzola.webp", "icone-180.png", "icone-192.png", "icone-512.png", "icone-masque-512.png", "icones.js", "index.html", "manifest.webmanifest", "persos.webp", "polices/alegreya-latin-400-italic.woff2", "polices/alegreya-latin-400-normal.woff2", "polices/alegreya-sans-latin-400-normal.woff2", "polices/alegreya-sans-latin-700-normal.woff2", "polices/uncial-antiqua-latin-400-normal.woff2", "style.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./',...FICHIERS].map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('codex-')&&n.endsWith('|'+self.registration.scope)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='saute')self.skipWaiting()});
/* Seuls les fichiers de l'appli passent par ici : les échanges avec la base en ligne ne sont jamais interceptés */
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(h=>h||fetch(r)))});
