---
status: final
updated: 2026-12-16
sources:
  - ../../prds/prd-Moonbook-2026-12-16/prd.md
  - ../../architecture/architecture-Moonbook-2026-12-16/ARCHITECTURE-SPINE.md
  - ../../../brainstorming/brainstorm-moonbook-outil-ecriture-2026-12-16/brainstorm-intent.md
---

## Fondations
Application web emballée en apps iOS et Android (Capacitor), un seul parcours sur les trois surfaces. Le mobile sert à capturer et à écrire, le navigateur à dessiner la carte. L'identité visuelle est dans DESIGN.md ; ce document donne le comportement. Composants accessibles de Radix, habillés avec les jetons de DESIGN.md. Les deux documents l'emportent sur toute maquette en cas de conflit.

## Architecture de l'information
Niveau 1 : **Bibliothèque** (les Livres). Niveau 2, à l'intérieur d'un Livre, cinq entrées en barre d'onglets : **Accueil**, **Écrire**, **Fiches** (personnages, lieux, factions), **Carte**, **Fils** (intrigues). Transversaux : **Note rapide** (bouton toujours accessible), **Notes à ranger** (depuis Accueil), **Recherche unique**, **Réglages** (langue, polices, « Où sont mes données ? », compte). Sur navigateur large, la barre d'onglets devient un rail à gauche.

Fermeture : chaque besoin du PRD a une surface (écrire = Écrire ; capturer = Note rapide ; relations = Fiches ; intrigues = Fils ; lieux = Carte ; export = Réglages et menu du Livre ; compte et synchro = Réglages) et chaque surface est atteinte par un parcours ci-dessous.

## Voix et ton
Calme, direct, chaleureux sans familiarité. Pas de point d'exclamation, pas d'emoji, pas de « Bienvenue ! ». On dit ce que fait la chose.
- Reprise : « On reprend « Port-Brume » ? »
- Vide : « Aucun fil ouvert. Ouvre une intrigue en une ligne. »
- Erreur : dit ce qui s'est passé et quoi faire : « Archive illisible. Vérifie que le fichier vient d'un export Moonbook. »
- Confirmation de suppression : cite l'objet et rappelle l'export possible.

## Modèles de composants
- **Reprise** : toujours en tête de l'Accueil ; le bouton principal rouvre la dernière tâche à l'endroit exact (chapitre, position du curseur, lieu).
- **Note rapide** : bouton flottant ; ouvre le clavier directement, sans titre ni catégorie ; l'enregistrement est automatique à la fermeture.
- **« Ranger dans… »** : un bouton par note ; destination proposée d'après les noms de Fiches cités ; confirmer d'un tap ou changer de destination par un sélecteur.
- **Lien de personnage** : choisir l'autre personnage, puis un curseur ennemi ↔ allié ; la vue « toile » les dessine.
- **Frise d'intrigue** : quatre étapes (lancée, relancée, révélée, résolue) cochables ; l'app peut **proposer** une coche, jamais la poser seule.
- **Fiche de lieu (feuille basse)** : s'ouvre depuis l'épingle ; montre description, personnages présents et ce qu'ils y font.

## Modèles d'états
- **Vide** : éventail + phrase + un bouton (Fils, Fiches, Carte, Notes).
- **Hors ligne** : aucune bannière alarmante ; la mention « Enregistré sur cet appareil » reste en pied de l'éditeur. La synchro attend le réseau en silence.
- **Synchro en cours ou en conflit** : mention discrète ; en conflit, les deux versions sont conservées et l'auteur choisit ou fusionne. Aucun texte perdu.
- **Chargement** : un seul fondu court du contenu principal ; pas de squelette clignotant.
- **Erreur d'import** : message clair, rien n'est modifié.
- **Essai et abonnement** : l'état de l'essai s'affiche dans Réglages et une fois à l'ouverture de l'écran de choix du palier, jamais en pop-up pendant l'écriture. Sans abonnement actif, lecture et export restent disponibles.

## Primitives d'interaction
- Toute action courante en 3 taps ou moins.
- **Un seul mouvement décoratif** : le zoom doux vers un lieu sur la carte (une courbe d'accélération, environ 600 ms). Respecter « réduire les animations » : le zoom devient un simple changement d'état.
- Glisser une note vers un autre module pour la ranger ailleurs que dans la suggestion.
- Mode concentration : l'interface s'efface pendant la saisie, un tap sur le bord la fait revenir ; le paragraphe courant reste en pleine couleur, les autres s'estompent.
- Pas de survol qui grossit ; l'état survolé change la couleur de fond d'un cran.

## Socle d'accessibilité
- Contraste AA au minimum, mesuré sur les quatre surfaces (voir DESIGN.md).
- Cibles tactiles d'au moins 44 × 44 px.
- Navigation complète au clavier sur navigateur, avec un focus visible (filet ambre).
- Étiquettes et rôles pour les lecteurs d'écran, y compris la carte (liste textuelle des lieux en alternative).
- Taille du texte réglable ; l'interface suit la taille système.
- Aucune information portée par la couleur seule (lien ennemi/allié : couleur **et** libellé).
- Respect de « réduire les animations ».

## Adaptatif et plateformes
Mobile d'abord (barre d'onglets en bas), tablette et navigateur large (rail à gauche, aperçu de la page à côté du texte). Sur mobile, l'aperçu de page est un volet à bascule. iOS et Android : widget « note rapide », dictée du système. L'édition fine de la carte est surtout prévue pour le navigateur `[HYPOTHÈSE]`.

## Parcours clés
- **UJ-1. Léa lance son premier livre.** Léa, 19 ans, ouvre l'app sans compte. L'écran demande « Raconte ton histoire en une phrase », puis le style. Climax : son Livre apparaît avec trois actes, une fiche de personnage principal et une première intrigue tirée de sa phrase. Elle atterrit sur l'Accueil du Livre.
- **UJ-2. Hugo capture une idée dans le métro.** Il touche le widget, le clavier s'ouvre, il dicte ou tape, il quitte. Plus tard, « Ranger dans… Elara » : un tap. Climax : la note apparaît dans la fiche d'Elara. Cas limite : il se trompe de destination et glisse la note ailleurs.
- **UJ-3. Hugo reprend sa soirée.** Il ouvre l'app : la carte de reprise cite la dernière phrase. Il touche « Reprendre », ou « Autre chose » pour voir notes et intrigues en suspens. Climax : le curseur est exactement où il s'était arrêté.
- **UJ-4. Léa et Camille écrivent à deux.** Léa invite Camille ; Camille rejoint le Livre ; les deux modifient sans rien perdre. Cas limite : même passage modifié en même temps, les deux versions sont gardées.
- **UJ-5. Hugo change d'appareil.** Il exporte une Archive depuis le téléphone, l'importe dans le navigateur pour dessiner la carte. Variante : connecté, la synchro fait la même chose.
