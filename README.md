# ibis — launcher glass pour Windows 11

## Lancer
1. Installer Node.js 20+ (https://nodejs.org)
2. Dans ce dossier : `npm install` puis `npm start`
3. Créer un installeur .exe : `npm run build`

## Premiers pas
- Réglages › Bibliothèque : **Scanner Steam** (détecte toutes les bibliothèques Steam), **+ Jeu (.exe)** ou **+ Recomp (.exe)** (Zelda64Recomp, Mario 64 port, etc.).
- Réglages › Émulateurs : choisir l'exécutable de chaque émulateur puis **Scanner ROMs** sur ton dossier de jeux. Les arguments de lancement sont modifiables (`{rom}` = chemin du jeu).
- Pochettes : Steam automatique ; pour le reste, bouton « Pochette » sur la fiche du jeu.

## Amis et chat
`npm run server` lance le serveur de présence/chat (port 8787). Dans Réglages › Social, mets `ws://localhost:8787`
(ou l'adresse de ton serveur hébergé). Ajoute un ami par pseudo : tu vois s'il est en ligne et à quoi il joue.
Attention : pas d'authentification dans cette version (pseudo libre), à réserver à un cercle d'amis.

## Raccourcis
Flèches / D-pad : naviguer · Entrée / A : ouvrir · Échap / B : retour · `/` : recherche · F11 : plein écran · Y : amis
