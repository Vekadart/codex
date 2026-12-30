# Essais automatiques

Une fausse base (`serveur.js` et `faux-firebase.js`) remplace Firestore et applique les mêmes règles. Les clés qu'on y voit ne valent qu'ici.

Il faut Node, Chrome et `npm install playwright-core`. Si Chrome n'est pas dans `/usr/bin/google-chrome`, donner son chemin dans la variable `CHROME`.

```
node serveur.js 8765 ../..     # dans un terminal, depuis ce dossier
node essai.js                  # 44 vérifications : direct, privé, MJ, hors ligne, clés, sauvegarde, révélation
node sw-essai.js               # ouverture sans réseau, annonce d'une nouvelle version
node boutons.js ../..          # chaque bouton a son action
```

À relancer avant chaque mise en ligne.
