# Journal des versions d'ibis
## 0.31.1
- Recomps : nouveau style boutique (type Steam / Epic) — grille d'affiches, recherche, tri (populaires, mis à jour récemment, A→Z), filtres par console et « Installés / Officiels », badges « Installé » et « Mise à jour »
- Page détail par jeu (grande affiche, infos, Installer / Jouer / Mettre à jour, ton jeu, dossier, désinstaller)
- Affiches récupérées automatiquement via SteamGridDB (même clé que la bibliothèque : ⚙ dans la page)
## 0.27.0
- **Groupes** : bouton « Ajouter au chat » (avatars des participants) pour créer un groupe depuis une discussion, « Nouveau groupe » dans la liste, ajout de membres, quitter le groupe ; panneau de droite avec la liste des membres
- **Emojis et autocollants** : bouton 🏷 dans la barre d'envoi ; une trentaine d'emojis et 20 autocollants originaux (GG, WP, NICE, visages, cœur, étoile, manette…) envoyables seuls
- **Logos à la place des emoji** : tous les emoji de l'interface (boutons, titres, notifications…) sont remplacés par le jeu d'icônes d'ibis (une quarantaine de nouveaux logos) ; les messages, statuts et avatars gardent leurs vrais emoji
## 0.26.1
- Nouveau **Hub amis** (icône 💬 dans la barre Switch et dans le menu ⠿) : barre d'amis avec bulles de statut, « En ce moment » (à quoi joue chaque ami, avec la pochette si tu as le jeu), fil d'actualité
- **Profils d'amis** : bannière, statut, jeu en cours et publications ; ton propre profil permet de changer la bannière et le statut (partagés automatiquement avec tes amis)
- **Publications** façon tweet : texte, capture de jeu (fichier, collage Ctrl+V ou tes captures F12), jeu associé ; likes ❤, réponses et questions 💬
- Page **Messages** en grand format : discussion, recherche, zone de saisie, envoi d'images, rangée d'avatars en bas ; Échap / B revient au hub
- Tout passe par la messagerie du serveur existant (aucune mise à jour du serveur nécessaire)
- Correctif : ta bannière s'affiche dans le hub ; Messages refait façon Discord (liste des discussions à gauche, discussion au milieu avec petite barre d'envoi en bas, profil de l'ami à droite)


## 0.22.0
- Nouvel onglet **Multimédia** (icône ♪ dans la barre du haut, dans la barre d'icônes du mode Switch, et entre Bibliothèque et Réglages avec LB/RB) : grande pochette de ce que tu écoutes, fond flouté aux couleurs de la pochette, grosse horloge, liste « À l'écoute » des derniers titres, pochettes précédentes en éventail, barre de lecture (précédent / lecture / suivant, progression)
- Choix de la source : Automatique, Spotify, Apple Music, Amazon Music, Deezer, ou un site dans ton navigateur (YouTube Music, SoundCloud, Spotify Web Player, tous les sites) avec un bouton ↗ pour ouvrir le site ; le choix se règle aussi dans Réglages › Musique d'ambiance
- Le lecteur de la barre du haut suit la même source (filtre multi-applications dans media.ps1)

## 0.21.0
- Accueil : nouveau mode **Switch** (rangée horizontale de jeux carrés, le jeu sélectionné grossit avec un contour lumineux, son nom et « Jouer » en dessous, boutons ronds Bibliothèque / Statistiques / Profil / Amis / Vocal / Réglages) ; navigation aux flèches, à la manette et à la souris
- L'ancien accueil en tuiles (qui ressemblait à la Wii U) s'appelle maintenant **Wii U** ; ton choix est conservé
- Choix du style d'accueil (Switch / Wii U / Classique) en haut de l'accueil et dans Réglages › Accueil

## 0.20.1
- Vocal : les salons sont visibles tout de suite, en haut du panneau Amis (créateur et amis), avec « Rejoindre », « Quitter » et « Créer un salon » ; le panneau du salon est plus visible et la pastille 🎙 de la barre du haut affiche son nom
- Vocal : si le serveur ne répond pas à la création d'un salon (serveur pas à jour ou pas relancé), ibis le dit au bout de 8 s, coupe le micro et permet de réessayer, au lieu de rester bloqué sans salon visible
- Vocal : un message prévient quand la connexion au serveur est perdue et que le salon est quitté
- Musique : l'écran de code a sa propre musique (Réglages › Sécurité ou Musique d'ambiance), disponible dès qu'un code d'accès est défini ; sans fichier choisi, la musique habituelle continue

## 0.20.0
- Vocal : salons façon Discord (jusqu'à 8 personnes), voix de PC à PC en WebRTC ; liste des salons ouverts par tes amis, création/rejoindre, pastille 🎙 dans la barre du haut, indicateur « en vocal » dans la liste d'amis
- Panneau vocal flottant : qui parle (anneau vert), micro/casque coupés, quitter ; volume individuel de chaque personne (0–200 %)
- Réglages Vocal : micro, sortie vocale, volume du micro, suppression du bruit, annulation d'écho, gain automatique ; raccourcis globaux Ctrl+Alt+M (micro) et Ctrl+Alt+D (casque)
- Le serveur gère la liste des salons et relaie la signalisation (mettre à jour et relancer le serveur)

## 0.19.1
- Mises à jour automatiques : le dépôt GitHub est maintenant `ZanoxZ/ibis-repo`
- Bannière du profil : on peut coller un lien de page (Klipy, Tenor, Giphy…), ibis retrouve tout seul le GIF ou la vidéo ; un message clair s'affiche si le lien n'est pas reconnu
- Boutons aux couleurs du thème : plus de liseré blanc (reflet du verre et survol)
- Fond vidéo : relance immédiate quand la vidéo s'arrête et rebouclage juste avant la fin (plus de pause visible)

## 0.19.0
- Remote Play : manette à distance. L'invité envoie sa manette, l'hôte la reçoit en mode « Clavier + souris » (sans pilote) ou en manette virtuelle Xbox 360 via ViGEmBus
- Réglages : section « Manette à distance » avec installation guidée du composant ViGEm.Client

## 0.18.2
- Remise en place des fichiers manquants dans le dossier : `media.ps1` (lecteur multimédia), `build/inject.ps1` (contrôle à distance), `server/server.js` (serveur social)
- Sécurité : la fermeture forcée d'un jeu et sa surveillance passent toujours par `safeDir` (jamais un dossier trop large) ; le lecteur multimédia ne plante plus si son script manque
- Journal d'erreurs et bouton « Copier le diagnostic »
- `publish.owner` renseigné (ZanoxZ) pour les mises à jour automatiques
## 0.18.1
- Fond vidéo : détection des vidéos figées (le temps n'avance plus alors que la lecture n'est ni en pause ni terminée, cas typique des grosses vidéos 4K). La vidéo repart du début, puis est rechargée si elle reste bloquée
- Fond vidéo plus léger : plus de filtre CSS sur la vidéo quand le flou est à 0 (l'assombrissement passe par un simple calque), ce qui allège beaucoup le rendu en 4K
- Vidéo illisible : message clair au lieu de rester sur une image fixe
- Avertissement à l'import d'un fond vidéo plus grand que 1440p (une version 1080p est plus fluide)

## 0.18.0
- Optimisation automatique des jeux lancés (Réglages › Optimisation des performances) : priorité processeur élevée sur les vrais processus du jeu, y compris pour Steam, Epic, GOG, Xbox, EA, Ubisoft, Battle.net et les émulateurs (avant, seuls les .exe lancés directement en profitaient)
- Carte graphique haute performance pour le jeu (utile sur les portables avec deux GPU), Mode jeu de Windows activé pendant la partie, option pour couper l'enregistrement en arrière-plan de la Xbox Game Bar
- ibis se met en veille pendant la partie : fond vidéo/animé, flous et animations arrêtés, priorité réduite, pour ne rien consommer
- Tout est remis comme avant à la fin de la partie (sauf le choix du GPU, que Windows garde pour ce jeu) ; aucun droit administrateur nécessaire

## 0.17.0
- Animation de démarrage : le papillon ibis se dessine, bat des ailes et libère des particules aux couleurs de ton thème, puis le nom s'affiche avant que l'interface apparaisse en fondu (≈3 s ; clic ou touche pour passer)
- Réglable dans Réglages › Mode console › « Animation au démarrage » ; désactivée automatiquement si les animations sont coupées

## 0.16.1
- Fond d'écran en boucle infinie : la vidéo de fond repart toute seule quand elle se termine (ou si la lecture est interrompue, par exemple après avoir réduit la fenêtre)
- Les GIF et WebP animés qui ne tournent qu'un nombre limité de fois (ou une seule) sont relancés automatiquement en fond d'écran
- Les photos et bannières animées en vidéo sont aussi relancées si elles s'arrêtent

## 0.16.0
- Photo de profil animée (GIF, WebP animé, vidéo mp4/webm) : Profil › « 🎞 Photo animée… ». Elle s'anime partout où tu apparais dans ibis ; tes amis voient une image fixe tirée de l'animation
- Bannière animée (GIF, image, vidéo ou lien) : c'est le fond de ta carte de profil, dont l'aperçu reste fixé en haut de la page Profil pendant que tu règles le reste

## 0.15.0
- Carte de profil personnalisable (Profil › Carte de profil) : fond GIF animé, image ou vidéo (fichier ou lien), phrase sous le pseudo, disposition (ligne, grille, centré), couleur du texte, assombrissement du fond
- Stats au choix : heures de jeu, heures de la semaine, nombre de jeux, d'amis, amis en ligne, favoris, jeu n°1, sessions, dernier jeu
- La carte s'affiche aussi en version compacte en haut du panneau Amis

## 0.14.0
- Panneau Amis façon Epic Games : s'ouvre sur le côté (bouton 👥 ou touche Y), onglets Amis / Demandes / Ajouter, amis regroupés « En ligne » / « Hors ligne » avec ce à quoi ils jouent, recherche, messages non lus, discussion dans le panneau
- Notifications : bannière en haut de l'écran (clic pour agir) et historique dans la cloche 🔔 (messages, demandes d'ami, invitations, amis qui jouent, mises à jour prêtes)
- Listes déroulantes (ex. Auto / Toujours / Jamais) : texte noir, lisible sur le fond blanc de la liste

## 0.13.0
- Vrai installeur Windows (ibis-setup-X.exe) : double-clic, raccourci sur le bureau et dans le menu Démarrer, plus besoin de Node.js
- Mises à jour automatiques : ibis cherche une nouvelle version au démarrage puis toutes les 4 h, la télécharge en arrière-plan et l'installe en un clic (ou à la fermeture)
- Une seule fenêtre ibis à la fois dans la version installée

## 0.12.0
- Import de tes autres launchers : Epic Games, GOG, Xbox / Game Pass, EA, Ubisoft Connect et Battle.net (Réglages › Autres launchers), avec une fenêtre pour choisir les jeux à ajouter
- Les jeux se lancent par leur launcher, le temps de jeu est suivi, Ctrl+Alt+Q les ferme aussi
- Badge de plateforme sur les pochettes, pochettes manquantes via SteamGridDB, option « détecter les nouveaux jeux au démarrage »

## 0.11.3
- Remote Play : choix du son partagé (tout le PC, aucun, ou un périphérique audio comme un câble virtuel) pour éviter l'écho avec Discord

## 0.11.2
- Remote Play : écran d'attente et messages d'état visibles des deux côtés (attente, offre reçue, état du réseau, chemins trouvés), délais plus longs, l'hôte prévient l'ami si le partage n'est plus actif

## 0.11.1
- Remote Play à travers Internet : candidats réseau compatibles Tailscale/VPN, serveurs TURN fournis par le serveur ou configurables
- Serveur : code d'invitation optionnel pour créer un compte, dossier de données configurable, kit de déploiement (Docker + HTTPS + TURN)

## 0.11.0
- Remote Play : partage d'écran (écran entier ou fenêtre, avec le son) vers un ami, en WebRTC (qualité 720p/1080p, 30 ou 60 i/s)
- Contrôle à distance clavier/souris optionnel, activable/coupable par l'hôte (Ctrl+Alt+C), arrêt d'urgence global (Ctrl+Alt+R)
- Le serveur social relaie la signalisation (mettre à jour et relancer le serveur)

## 0.10.0
- Sauvegarde et restauration complètes (bibliothèque, collections, profil, réglages, pochettes, captures, fonds, musiques) dans un fichier .zip
- Sauvegarde automatique quotidienne (7 jours) et écriture sécurisée de la base de données
- Installation d'une mise à jour depuis un .zip, avec retour possible à la version précédente

## 0.9.0
- Logo papillon (icône de la fenêtre, de l'installeur et écran de verrouillage)
- Code d'accès à 4 chiffres (verrouillage au démarrage, manuel et automatique)
- Social avancé : comptes avec mot de passe, demandes d'amis, présence, chat hors-ligne, notifications, invitations à jouer
- Correctifs : musique d'ambiance (boucle de démarrage/arrêt causée par la détection de sa propre musique par le lecteur multimédia)

## 0.8.0
- Fiches de jeux enrichies : description, genres, année, bande-annonce, captures (Ctrl+Alt+S), journal de notes, statistiques
- Lecteur multimédia dans la barre du haut (Windows SMTC : Spotify, navigateur…)
- Page Statistiques
- Correctifs de mise en page (bouton Jouer, panneaux, pochette du lecteur)

## 0.7.0
- Lisibilité de la fiche d'un jeu, flou et assombrissement du fond réglables, barre d'aide masquée sous le clavier

## 0.6.0
- 6 thèmes, fonds d'écran (pochette, dégradé animé, image, vidéo), musique d'ambiance par menu, clavier à l'écran pour la manette

## 0.5.0
- Mode jeu (fermeture d'applications pour libérer la RAM, priorité élevée, plan d'alimentation)
- Mode console (plein écran, curseur masqué, démarrage avec Windows, raccourcis globaux Ctrl+Alt+I / Ctrl+Alt+Q)

## 0.4.0
- Recherche de pochettes validée (fin des mauvaises pochettes), sélecteur manuel, collage d'image

## 0.3.0
- Pochettes automatiques via SteamGridDB, collections personnalisées

## 0.2.0
- Animations fluides, photo de profil, sons personnalisables

## 0.1.0
- Première version : launcher glass, Steam, émulateurs, recomps, profil, amis et chat de base
