# ibis — launcher glass pour Windows 11

## Installer (pour toi et tes amis)
Double-clique sur `ibis-setup-X.exe` : c'est tout (aucun Node.js requis). Windows peut afficher « Windows a protégé votre PC » car l'installeur n'est pas signé :
clique sur *Informations complémentaires* puis *Exécuter quand même*. Ensuite, ibis se met à jour tout seul.

## Publier une version (pour toi)
1. Une seule fois : dans `package.json`, remplace `TON_PSEUDO_GITHUB` par ton pseudo GitHub, crée le dépôt `ibis-repo` **public** (les mises à jour sont lues sur ses « releases ») et pousse le projet.
2. À chaque version : augmente `version` dans `package.json` et note les changements dans `CHANGELOG.md`, puis `git commit`, `git tag v0.13.1` et `git push --tags`.
   GitHub construit l'installeur et publie la release ; les amis reçoivent la mise à jour dans les 4 heures (ou au prochain démarrage).
   Sans GitHub : `npm run build` crée `dist/ibis-setup-X.exe` et `dist/latest.yml`.

## Lancer (développement)
1. Installer Node.js 20+ (https://nodejs.org)
2. Dans ce dossier : `npm install` puis `npm start`
3. Créer un installeur .exe : `npm run build`

## Premiers pas
- Réglages › Bibliothèque : **Scanner Steam** (détecte toutes les bibliothèques Steam), **+ Jeu (.exe)** ou **+ Recomp (.exe)** (Zelda64Recomp, Mario 64 port, etc.).
- Réglages › Émulateurs : choisir l'exécutable de chaque émulateur puis **Scanner ROMs** sur ton dossier de jeux. Les arguments de lancement sont modifiables (`{rom}` = chemin du jeu).
- Pochettes : Steam automatique ; pour le reste, bouton « Pochette » sur la fiche du jeu.

## Autres launchers
Réglages › **Autres launchers** › *Détecter mes jeux* : ibis trouve les jeux installés d'Epic Games, GOG, Xbox / Game Pass, EA, Ubisoft Connect et Battle.net,
te laisse choisir ceux à ajouter, puis les lance via leur launcher. Epic, GOG et Ubisoft sont lus dans leurs manifestes ou le registre ; EA et Battle.net sont de la détection « au mieux ».
Un jeu manque ? Lance son launcher une fois, ou ajoute son `.exe` à la main. Le dossier `build/` contient maintenant `launchers.js` (à garder avec `main.js`).

## Amis et chat
`npm run server` lance le serveur de présence/chat (port 8787). Dans Réglages › Social, mets `ws://localhost:8787`
(ou l'adresse de ton serveur hébergé). Le panneau Amis s'ouvre avec le bouton 👥 (ou Y) : onglets Amis / Demandes / Ajouter, discussion dans le panneau. Ajoute un ami par pseudo : tu vois s'il est en ligne et à quoi il joue. La cloche 🔔 garde l'historique des notifications.
Attention : pas d'authentification dans cette version (pseudo libre), à réserver à un cercle d'amis.

## Carte de profil
Profil › *Carte de profil* : choisis un GIF (ou une image / vidéo, ou colle un lien), puis coche les stats à afficher (heures de jeu, nombre d'amis, jeu n°1…). La carte apparaît sur ta page Profil et en haut du panneau Amis.

## Photo et bannière animées
Profil › **🎞 Photo animée…** (GIF, WebP animé ou vidéo) et **Bannière** (fond de la carte, fichier ou lien). Tes amis voient pour l'instant une image fixe de ta photo.

## Optimisation des performances
Réglages › **Optimisation des performances** : à chaque lancement de jeu, ibis met la priorité processeur du jeu sur « Élevée » (Steam, Epic, GOG, Xbox, émulateurs… via leur dossier d'installation), demande la carte graphique haute performance, active le Mode jeu de Windows et se met lui-même en veille (fond animé, flous et animations coupés, priorité réduite). Tout est annulé à la fin de la partie, sauf le choix du GPU que Windows garde pour ce jeu. Aucun droit administrateur requis. Chaque option se désactive séparément.

## Multimédia
Onglet **♪ Multimédia** (barre du haut) : ce que tu écoutes (Spotify, Apple Music, YouTube Music dans le navigateur…) avec sa pochette en grand, l'historique de la session et les commandes. Le bouton **Source** choisit l'application ou le site ; pour un site, ouvre-le avec ↗ puis lance ta musique. ibis lit le lecteur multimédia de Windows : un site n'est reconnu que par son navigateur.

## Raccourcis
Flèches / D-pad : naviguer · Entrée / A : ouvrir · Échap / B : retour · `/` : recherche · F11 : plein écran · Y : panneau amis
