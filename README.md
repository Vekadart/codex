# Codex des Aventuriers

Compagnon de partie des joueurs de la campagne de jeu de rôle **Astrea Records - Les registres des oubliés** (Daggerheart) : journal de quêtes, PNJ, carte du monde, cale du navire, documents trouvés, aide-mémoire de perso et carnet de notes partagé.

C'est une appli web installable. Elle s'ouvre avec le **lien d'invitation** donné par le MJ, puis avec le code à 4 chiffres de chaque perso. Sans ce lien, le site ne montre que les fiches de départ.

## Comment c'est fait

- `index.html`, `style.css`, `codex.js`, `icones.js` : l'appli, sans étape de fabrication. Ce qui est dans le dépôt est ce qui est servi.
- `classes.js`, `domaines.js` : les classes et les cartes de domaine de la fiche de perso, résumées.
- `persos.webp`, `gorgonzola.webp` : les sprites animés des persos.
- `sw.js` : garde l'appli sur l'appareil pour qu'elle s'ouvre sans réseau. **À chaque mise en ligne, changer `VERSION`** : c'est ce qui annonce la nouvelle version aux joueurs.
- `firebase-*-compat.js` : la bibliothèque Firebase, hébergée ici. Les notes vivent dans une base Firestore.
- `outils/essais/` : une fausse base et des séances d'essai automatiques (voir le fichier LISEZMOI du dossier).

Ce dépôt est public. Il ne contient **aucun secret** : ni la clé du groupe, ni les codes des joueurs (seulement leurs empreintes), ni rien que les personnages n'aient déjà vécu. La configuration Firebase visible dans `codex.js` n'est pas un mot de passe : ce sont les règles de la base qui protègent les données.

## Crédits et licences

- Icônes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et autres auteurs), licence CC BY 3.0.
- Polices Alegreya, Alegreya Sans et Uncial Antiqua : licence SIL Open Font 1.1.
- lz-string (pieroxy) : licence MIT.
- Firebase JavaScript SDK (Google) : licence Apache 2.0.
- Les rappels de règles s'appuient sur le SRD de Daggerheart (Darrington Press). Ce projet de fan n'est ni affilié à Darrington Press ni approuvé par eux.

Le code de l'appli, les textes et la carte de la campagne restent à leur auteur : sauf mention contraire, tous droits réservés.
