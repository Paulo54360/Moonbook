---
title: PRD Moonbook
status: final
created: 2026-12-16
updated: 2026-12-17
---

# PRD : Moonbook
> **Mobile retiré du MVP (2026-12-17, décision de Paulo).** Le MVP est une application web (navigateur) ; l'app mobile (iOS, Android), le widget et la dictée viennent après le MVP, avec une vraie valeur à définir. Le code mobile existant est conservé mais non livré. Les parcours UJ-1, UJ-2 et UJ-5 parlent encore de téléphone : à réécrire pour le web.

> **Révision du 2026-12-17 (pitch de Paulo, `pitch-moonbook.md`).** Positionnement : atelier d'univers + rédaction complète. IA optionnelle avec clé API de l'utilisateur (FR-30 réécrit, FR-44 ajouté). Collaboration (§4.10) et mode JDR repoussés après le MVP. Ajouts : arbre généalogique et schéma relationnel (FR-42), carte animée (FR-43). Priorités remontées : FR-17, FR-23, FR-24. Les priorités sont taguées `[HYPOTHÈSE]` tant que le contenu du MVP n'est pas défini. Les epics (`epics.md`) ne sont pas encore alignés.
*Titre de travail, à confirmer. Accroche à trouver (voir §11).*

## 0. Objet du document
Ce PRD s'adresse aux deux fondateurs et à tout workflow aval (UX, architecture, epics). Il part du brainstorming du 2026-12-16 (`_bmad-output/brainstorming/brainstorm-moonbook-outil-ecriture-2026-12-16/brainstorm-intent.md`) et ne le duplique pas. Le vocabulaire du Glossaire (§3) est contraignant. Les fonctions sont groupées, les FR numérotés globalement avec une priorité (Must / Should / Could), les hypothèses taguées `[HYPOTHÈSE]` et indexées en §9.

## 1. Vision
Moonbook est un atelier d'univers pour écrivain(e)s, dans le navigateur (application mobile après le MVP). Il réunit dans un seul espace calme ce qui est aujourd'hui éparpillé : la rédaction du livre avec un aperçu fidèle de la page, les fiches de personnage, la carte interactive, les intrigues et les notes jetées en vrac.

Il répond à deux problèmes : aider les auteurs à **construire leur univers** et à **poser toutes leurs idées** sans les perdre. Tout y est relié : une note se range dans une fiche, une fiche apparaît sur la carte, une intrigue suit ses personnages.

L'intérêt : un espace **immersif** de son univers, avec une vue totale sur tous ses aspects. Le monde se construit avec des personnages (arbre généalogique et schéma relationnel), des factions, pays et clans, une carte interactive et animée qui suit l'avancée du monde, le suivi des intrigues parallèles, et un espace de rédaction complet pour écrire l'histoire.

Il se distingue par quatre partis pris : une simplicité radicale (2-3 taps par action, design chaleureux et sobre, sombre « Veillée », style Art déco minimal), la confiance (tout fonctionne sans compte, export libre, IA totalement optionnelle et limitée au strict nécessaire), et un univers entièrement relié. Une application mobile à vraie valeur viendra après le MVP. La collaboration sur une même histoire et un mode JDR complet (MJ, fiches joueurs, présentation) viennent après le MVP sur les mêmes fondations.

## 2. Utilisateur cible

### 2.1 Besoins à satisfaire (Jobs To Be Done)
- Poser une idée en moins de 5 secondes, où que je sois, sans choisir où la ranger.
- Ne plus me perdre dans mes personnages, leurs liens et mes intrigues ouvertes.
- Voir mon livre prendre la forme d'un vrai livre pendant que j'écris.
- Garder la maîtrise de mes idées : l'IA ne s'active que si je le décide et ne reçoit que le strict nécessaire, pas de données prisonnières.
- Voir mon univers en entier : lignées, relations, carte, factions et intrigues parallèles au même endroit.
- Retrouver mon univers calmement, là où je l'ai laissé.

### 2.2 Non-utilisateurs (V1)
- Le MJ qui prépare une campagne et fait jouer des joueurs (V2).
- L'éditeur ou l'imprimeur qui veut une chaîne de production (impression directe en V2).
- Le lecteur final : pas de page publique ni de carte du lecteur en V1.

### 2.3 Parcours clés
- **UJ-1. Léa lance son premier livre.** Léa, 19 ans, a un monde plein la tête et n'a jamais utilisé d'outil d'écriture. Entrée : première ouverture, sans compte, sur téléphone. Parcours : un écran chaleureux lui demande « Raconte ton histoire en une phrase » ; elle répond, puis décrit le style du récit ; l'outil crée son premier Livre avec une structure de départ et affiche les modules. Climax : elle voit son titre et sa première fiche de personnage prêts, sans rien configurer. Résolution : elle est dans son Espace, prête à écrire. Cas limite : si elle quitte avant la fin, l'Espace est créé avec ce qu'elle a donné.
- **UJ-2. Hugo capture une idée dans le métro.** Hugo, auteur de fantasy (3 romans), a 20 minutes. Entrée : app fermée, widget « note rapide » sur l'écran d'accueil. Parcours : un tap sur le widget, le clavier s'ouvre, il tape ou dicte, il quitte. Plus tard, la Boîte de réception lui propose « Ranger dans… Elara » pour une note qui la cite ; il confirme d'un tap. Climax : la note apparaît dans la fiche d'Elara, sans qu'il ait cherché. Résolution : Boîte de réception vide. Cas limite : si l'outil devine mal, Hugo glisse la note vers un autre module.
- **UJ-3. Hugo reprend sa soirée.** Il ouvre l'app. Une carte lui dit « On reprend « La taverne » ? » avec la dernière phrase écrite et deux boutons : « Reprendre » et « Autre chose ». « Autre chose » affiche ses notes en attente et ses intrigues en suspens. Il choisit une intrigue oubliée et la relance. Résolution : sa Frise d'intrigue avance d'une étape.
- **UJ-4 (après le MVP). Léa et Camille écrivent à deux.** Léa invite Camille dans son Livre. Entrée : toutes deux connectées. Parcours : Camille rejoint l'Espace, voit les fiches et la carte, modifie un Chapitre pendant que Léa y ajoute une note. Climax : les deux changements apparaissent sans perte. Cas limite : modification simultanée du même passage (voir FR-37).
- **UJ-5. Hugo change d'appareil.** Il travaille sans compte sur son téléphone, exporte son Livre en archive, l'importe dans le navigateur de son ordinateur pour dessiner sa carte. Variante : il se connecte et la synchronisation fait la même chose automatiquement.

## 3. Glossaire
- **Bibliothèque** — Écran d'accueil visuel où chaque Livre est un volume qu'on ouvre ou ferme. Contient 0 à N Livres.
- **Livre** — Projet d'écriture ou, plus tard, de JDR. Un Livre a un seul Espace. Appartient à un ou plusieurs auteurs.
- **Espace** — Contenu et réglages d'un Livre : Chapitres, Fiches, Carte, Intrigues, Notes. Les Espaces sont étanches entre eux.
- **Chapitre** — Unité de texte du Livre, avec son Aperçu de page.
- **Aperçu de page** — Rendu de la page imprimée à côté du texte (format, marges, police, style).
- **Fiche** — Description d'un élément de l'univers : personnage, lieu ou faction. Une Fiche peut être créée ou importée.
- **Lien** — Relation entre deux Fiches de personnage, avec une valeur du rouge (ennemi) au vert (allié).
- **Carte** — Image interactive de l'univers, créée dans l'app ou importée, portant des Épingles.
- **Épingle** — Marqueur sur la Carte qui ouvre une Fiche de lieu.
- **Intrigue** — Fil narratif ouvert en une ligne, avec un statut (en suspens, relancée, révélée, résolue).
- **Frise d'intrigue** — Suite d'étapes d'une Intrigue.
- **Note rapide** — Texte brut capturé en un geste, sans titre ni catégorie.
- **Boîte de réception** — Liste des Notes rapides à ranger. « Ranger dans… » déplace une Note vers une Fiche, la Carte, une Intrigue ou un Chapitre.
- **Asset** — Fichier importé par l'auteur (image, carte, police, document).
- **Archive** — Fichier d'export complet d'un Livre, réimportable.
- **Collaborateur** — Autre auteur invité dans un Livre (après le MVP).
- **Arbre généalogique** — Vue des liens de filiation et de parenté entre Fiches de personnage.
- **Schéma relationnel** — Vue des Liens non familiaux (alliance, rivalité…) entre Fiches de personnage.
- **Clé IA** — Clé API personnelle d'un fournisseur d'IA, fournie par l'auteur, conservée sur son appareil.
- **Essai** — Période de 14 jours avec toutes les fonctions premium.

## 4. Fonctions

### 4.1 Bibliothèque et accueil
**Description :** Visuel de bibliothèque où l'auteur ouvre et ferme ses Livres. À l'ouverture, un message court propose de reprendre la tâche précédente ou d'en commencer une autre dans le même Livre. Réalise UJ-1, UJ-3.

#### FR-1 (Must) : Bibliothèque de Livres
L'auteur voit tous ses Livres, en crée, ouvre, ferme, renomme et supprime un Livre. Les Espaces restent étanches.
- Un élément d'un Espace n'apparaît jamais dans un autre Espace.
- La suppression demande une confirmation et indique que l'export reste possible avant.

#### FR-2 (Must) : Premier lancement guidé
Au premier Livre, l'app demande l'histoire en une phrase puis le style, avant d'afficher les modules. Réalise UJ-1.
- Chaque question peut être passée.
- Aucune création de compte n'est demandée.

#### FR-3 (Must) : Accueil « Reprendre / Autre chose »
À chaque ouverture, l'app affiche un message adapté à l'heure et deux boutons. « Autre chose » liste les Notes en attente et les Intrigues en suspens. Réalise UJ-3.
- « Reprendre » rouvre la dernière tâche à l'endroit exact.

#### FR-4 (Should) : Recherche unique
Un champ de recherche toujours visible trouve un nom dans les Fiches, Chapitres, Intrigues et Notes du Livre ouvert et regroupe les résultats par type.

### 4.2 Écriture et Aperçu de page
**Description :** Espace de rédaction complet : éditeur de Chapitres avec Aperçu de page en direct, choix de police, style et format. Mode concentration. Réalise UJ-1, UJ-3. `[À DÉFINIR : contenu exact de « complet », voir §11]`

#### FR-5 (Must) : Éditeur de Chapitres
L'auteur écrit, structure et réordonne des Chapitres. Sauvegarde automatique continue.
- Aucune perte de texte après fermeture brutale de l'app.

#### FR-6 (Must) : Aperçu de page
Une page de livre réelle s'affiche à côté du texte (en bascule sur mobile). Changer police, style, format ou marges recompose l'Aperçu immédiatement.

#### FR-7 (Must) : Export PDF
L'auteur exporte son Livre en PDF avec la mise en page de l'Aperçu. L'impression directe est hors V1.

#### FR-8 (Should) : Rappel de Fiche en écrivant
Quand l'auteur tape le nom d'une Fiche, une bulle rappelle sa Fiche sans quitter le texte.

#### FR-9 (Should) : Mode concentration
L'interface s'efface pendant la saisie et ne laisse que le texte.

### 4.3 Capture et Boîte de réception
**Description :** Capturer en moins de 5 secondes, trier plus tard. Réalise UJ-2.

#### FR-10 (Must) : Note rapide
Un bouton dédié, visible dès l'ouverture, ouvre le clavier directement. Aucun titre ni catégorie. Sauvegarde automatique.
- Entre l'ouverture de l'app et le texte enregistré : 5 secondes ou moins.

#### FR-11 (Must) : Boîte de réception et « Ranger dans… »
Chaque Note a un bouton unique « Ranger dans… ». L'app suggère une destination d'après les noms de Fiches cités. L'auteur confirme d'un tap ou glisse vers un autre module. Réalise UJ-2.
- La suggestion s'appuie sur le texte local, sans service externe `[HYPOTHÈSE : règles et correspondance de noms, aucune IA]`.

#### FR-12 (Après MVP) : Widget « note rapide » (iOS, Android)
Un widget sur l'écran d'accueil du téléphone ouvre directement la Note rapide.

#### FR-13 (Après MVP) : Dictée vocale
Un bouton micro dicte une Note rapide en utilisant la dictée du système.

### 4.4 Fiches et Liens
**Description :** Fiches de personnage, de lieu et de faction (pays, clans…), reliées entre elles, avec arbre généalogique et schéma relationnel. Réalise UJ-1, UJ-2.

#### FR-14 (Must) : Fiches de personnage
L'auteur crée, modifie et supprime une Fiche de personnage, avec un gabarit simple et des champs libres. Une Fiche affiche les Chapitres, Intrigues et Lieux qui la citent.

#### FR-15 (Should) : Import de Fiches
L'auteur importe une Fiche depuis un fichier (JSON, CSV, texte) ou une image.

#### FR-16 (Must) `[HYPOTHÈSE : priorité]` : Liens entre personnages
Sur une Fiche, l'auteur ajoute un Lien en deux gestes : choisir l'autre personnage, régler le curseur rouge ↔ vert. Une vue « toile » dessine les Liens sans dessin manuel.

#### FR-17 (Must) `[HYPOTHÈSE : priorité]` : Fiches de lieu et de faction
Mêmes principes que FR-14 pour les lieux et les factions, pays et clans. Une faction a des membres, des territoires et des relations avec d'autres factions.

#### FR-42 (Must) `[HYPOTHÈSE : priorité]` : Arbre généalogique et schéma relationnel
L'auteur relie des Fiches de personnage par filiation et parenté ; l'app dessine l'arbre généalogique sans dessin manuel. Une seconde vue, le schéma relationnel, montre les Liens non familiaux (FR-16).
- Un personnage relié par filiation apparaît dans l'arbre de sa famille.
- Modifier un lien dans une vue met à jour l'autre.

#### FR-45 (Should) `[HYPOTHÈSE : issue d'un sondage de 4 réponses]` : Tableaux d'images (moodboards)
L'auteur rattache des images à une Fiche de personnage ou de lieu et les retrouve sous forme de tableau ; un lieu peut être épinglé sur la Carte avec son tableau. Import d'images depuis l'appareil ; l'import de tableaux Pinterest est à vérifier (API limitée).
- Les images d'une fiche s'affichent en tableau sur cette fiche.
- Un lieu épinglé sur la Carte montre son tableau.

### 4.5 Carte interactive
**Description :** Carte créée dans l'app ou importée, avec Épingles et ambiance. Réalise UJ-5.

#### FR-18 (Should) : Carte importée
L'auteur importe une image comme Carte de son Livre.

#### FR-19 (Should) : Carte créée dans l'app
L'auteur dessine sa Carte (terres, étiquettes) avec des outils simples. Surtout utile sur navigateur `[HYPOTHÈSE : l'édition fine de la Carte est prévue d'abord pour le navigateur ; sur mobile, consultation et Épingles]`.

#### FR-20 (Should) : Épingles et fiche de lieu
Toucher une Épingle ouvre le lieu avec ses visuels, les personnages présents et ce qu'ils y font.
- Animation de zoom douce ; c'est la seule animation décorative autorisée du produit.

#### FR-21 (Could) : Brouillard de carte
Les zones non encore écrites sont grisées et se révèlent quand elles sont remplies.

#### FR-43 (Should) `[HYPOTHÈSE : priorité et définition]` : Carte animée et avancée du monde
La Carte est animée et montre l'avancée du monde dans le temps (déplacements, évolution des territoires, événements). `[À DÉFINIR : « temps réel », calendrier du monde ; l'animation décorative reste limitée par FR-20 tant que ce point n'est pas tranché.]`

#### FR-22 (Could) : Géopolitique
L'auteur marque des territoires et des relations entre factions (alliance, guerre) sur la Carte.

### 4.6 Intrigues
**Description :** Suivre les fils ouverts pour ne plus les oublier. Réalise UJ-3.

#### FR-23 (Must) `[HYPOTHÈSE : priorité]` : Fiche des Intrigues
L'auteur suit plusieurs Intrigues parallèles. Il ouvre une Intrigue en une ligne. La liste affiche toutes les Intrigues avec leur statut et un compteur d'Intrigues ouvertes sur l'accueil.

#### FR-24 (Must) `[HYPOTHÈSE : priorité]` : Frise d'intrigue
Chaque Intrigue a une Frise d'étapes (lancée, relancée, révélée, résolue). L'auteur peut cocher une étape lui-même ; l'app propose de la cocher quand un Chapitre cite un personnage ou un lieu lié `[HYPOTHÈSE : proposition, jamais cochée sans confirmation]`.

### 4.7 Import d'Assets
**Description :** L'auteur apporte ses propres fichiers. Formats courants.

#### FR-25 (Should) : Import d'Assets
Formats pris en charge :
- Texte et documents : DOCX, ODT, RTF, TXT, Markdown, EPUB (import d'un manuscrit).
- Images : PNG, JPEG, WebP, SVG, HEIC.
- Polices : TTF, OTF, WOFF2.
- Fiches : JSON, CSV.
- PDF en consultation (référence), non éditable.
- Un fichier non reconnu affiche un message clair et ne casse rien.

### 4.8 Données, Archive et confiance
**Description :** Tout fonctionne sans compte. L'auteur contrôle ses données. Réalise UJ-5.

#### FR-26 (Must) : Fonctionnement sans compte
Toutes les fonctions V1 (hors collaboration et synchronisation) fonctionnent sans compte, avec stockage local sur l'appareil.

#### FR-27 (Must) : Export et import d'Archive
L'auteur exporte son Livre en Archive (fichier unique, format ouvert documenté, avec les Assets) et la réimporte sur un autre appareil ou navigateur.
- Une Archive exportée puis importée redonne un Livre identique.

#### FR-28 (Must) : Export en formats courants
L'auteur exporte le texte en Markdown, DOCX et EPUB, en plus du PDF (FR-7).

#### FR-29 (Must) : Écran « Où sont mes données ? »
Un écran dit en une phrase où sont les données, qui peut les voir, et propose export et suppression réelle.

#### FR-30 (Must) : IA totalement optionnelle, strict nécessaire
L'IA est désactivée par défaut et Moonbook fonctionne entièrement sans elle. Tant que l'auteur ne l'active pas, rien n'est envoyé à une IA.
- Quand elle est activée, seule la demande de génération est envoyée, jamais le reste du Livre.
- Aucun contenu de l'auteur n'est utilisé par Moonbook pour entraîner un modèle.
- L'écran « Où sont mes données ? » (FR-29) indique que, une fois l'IA activée, le contenu envoyé est soumis aux conditions du fournisseur choisi.

#### FR-44 (Should) : Génération par IA avec sa propre clé
L'auteur renseigne sa Clé IA pour générer une Carte ou des Fiches de personnage. `[À DÉFINIR : génération de texte inclus ou non, voir §11]`
- La Clé IA reste sur l'appareil ; elle n'est jamais stockée sur les serveurs de Moonbook.
- Avant l'envoi, l'auteur voit exactement ce qui part et confirme.
- Le résultat est un brouillon que l'auteur accepte, modifie ou rejette.
- `[HYPOTHÈSE : appel direct du fournisseur depuis l'appareil ; certains fournisseurs bloquent les appels depuis un navigateur.]`

### 4.9 Compte et synchronisation
**Description :** Compte optionnel pour la synchronisation et la collaboration. Réalise UJ-4, UJ-5.

#### FR-31 (Must) : Connexion OAuth 2.0
L'auteur peut se connecter via des fournisseurs OAuth 2.0 `[HYPOTHÈSE : Google et Apple en V1 ; Apple est exigé par l'App Store si une autre connexion sociale existe]`.

#### FR-32 (Must) : Synchronisation automatique
Une fois connecté, les Livres se synchronisent entre téléphone et navigateur.
- Hors ligne, l'auteur continue d'écrire ; la synchronisation reprend au retour du réseau.
- Un conflit de modification ne perd jamais de texte (voir FR-37).

#### FR-33 (Must) : Suppression du compte
La suppression du compte efface les données du serveur et laisse les données locales intactes.

### 4.10 Collaboration
**Description :** **Après le MVP.** Plusieurs auteurs dans un même Livre. Réalise UJ-4.

#### FR-34 (Après MVP) : Inviter un Collaborateur
Un auteur connecté invite un Collaborateur par lien ou e-mail. Le Collaborateur doit être connecté `[HYPOTHÈSE : la collaboration impose un compte et la synchronisation]`.

#### FR-35 (Après MVP) : Édition partagée
Les Collaborateurs voient et modifient Chapitres, Fiches, Carte, Intrigues et Notes du Livre.

#### FR-36 (Après MVP) : Droits
Le propriétaire peut retirer un Collaborateur. Un Collaborateur ne peut pas supprimer le Livre.

#### FR-37 (Après MVP) : Résolution de conflits
Si deux auteurs modifient le même passage, les deux versions sont conservées et l'app propose de choisir ou fusionner. Aucun texte n'est perdu.

### 4.11 Abonnement et paliers
**Description :** Essai de 14 jours puis abonnement à paliers. Voir §10 Monétisation.

#### FR-38 (Must) : Essai de 14 jours
Au premier lancement, l'auteur accède à toutes les fonctions premium pendant 14 jours, sans carte bancaire demandée `[HYPOTHÈSE]`.

#### FR-39 (Must) : Paliers d'abonnement
Après l'Essai, l'auteur choisit un palier : **Jeunes écrivains** ou **Écrivains expérimentés**. Les limites exactes de chaque palier sont à définir (§11).

#### FR-40 (Must) : Aucune prise d'otage des données
Sans abonnement actif, l'auteur garde un accès en lecture et en export complet à tous ses Livres. Une fonction payante bloquée n'empêche jamais d'exporter.

### 4.12 Langues
#### FR-41 (Must) : Français et anglais
L'interface complète est disponible en français et en anglais, avec choix de la langue dans les réglages et détection de la langue de l'appareil au premier lancement.

## 5. Exigences non fonctionnelles transverses
- **NFR-1 Simplicité :** toute action courante se fait en 3 taps ou moins.
- **NFR-2 Performance :** ouverture de l'app à la saisie d'une Note rapide en 5 s ou moins ; Aperçu de page recomposé en moins de 1 s sur un Chapitre de 5 000 mots, sur un ordinateur d'entrée de gamme `[HYPOTHÈSE : seuils à valider]`.
- **NFR-3 Hors ligne :** l'écriture, les Notes et les Fiches fonctionnent sans réseau.
- **NFR-4 Confidentialité :** conformité RGPD ; aucune télémétrie qui contient du texte de l'auteur ; chiffrement des données en transit et au repos côté serveur.
- **NFR-5 Accessibilité :** WCAG 2.1 AA, tailles de texte réglables, contraste suffisant en tons chauds.
- **NFR-6 Fiabilité :** aucune perte de texte ; sauvegarde locale continue.
- **NFR-7 Ton et esthétique :** design chaleureux et sobre, thème sombre « Veillée » (surfaces brun nuit, texte crème, un seul accent ambre), style Art déco minimal, détaillé dans DESIGN.md ; pas de pop-up agressif ; seule animation décorative : navigation dans la Carte.

## 6. Plateformes
- **MVP :** application web (navigateur) uniquement. **Après le MVP :** applications iOS et Android (code existant, non livré). Le navigateur est la surface de la Carte (FR-19). `[NOTE PM : choix de stack à trancher dans l'architecture, par exemple codebase unique ou PWA.]`

## 7. Non-objectifs
- Pas d'IA active par défaut ni d'envoi de contenu à une IA sans activation explicite (FR-30).
- Pas de collaboration, de mode JDR ni d'application mobile dans le MVP.
- Pas de réseau social ni de publication publique en V1.
- Pas d'impression ni de commande en V1 (export PDF uniquement).
- Pas de mode JDR, de modélisation 3D, de barre temporelle ni de carte du lecteur en V1.
- Moonbook ne devient pas un outil de mise en page professionnelle ni une plateforme d'édition.

## 8. Périmètre V1

### 8.1 Inclus
Tout ce qui est marqué Must dans §4, plus les Should listés, sauf la collaboration (FR-34 à FR-37) et le mode JDR. Les Could sont à faire si le temps le permet. `[HYPOTHÈSE : le contenu exact du MVP reste à fixer.]`

### 8.2 Hors V1
Applications mobiles et widget/dictée (FR-12, FR-13), collaboration (FR-34 à FR-37), mode JDR complet (fiches joueurs, vue MJ, « Présenter »), impression et commande de livre, barre temporelle, 3D, page web d'univers, carte du lecteur, templates et profils partagés.

`[NOTE PM : le périmètre est plus large que le MoSCoW du brainstorming, car vous avez ajouté à la V1 la collaboration, la synchronisation, FR/EN, l'abonnement et deux surfaces. Pour un lancement public à deux, risque de dérive. Envisager un jalon « V1 bêta » limité aux Must avant d'ouvrir les Should.]`

## 9. Indicateurs de succès
**Primaires**
- **SM-1 :** l'auteur crée un Livre et écrit son premier Chapitre dans la même session. Cible : 60 % des nouveaux utilisateurs. Valide FR-2, FR-5.
- **SM-2 :** Notes rapides capturées par auteur actif et par semaine. Cible : 5 ou plus. Valide FR-10, FR-11.
- **SM-3 :** conversion de l'Essai vers un abonnement payant. Cible : à définir. Valide FR-38, FR-39.
- **SM-4 :** auteurs actifs à 30 jours. Cible : 30 %. Valide FR-3.

**Secondaires**
- **SM-5 :** part des Notes rangées via la suggestion sans correction. Cible : 70 %. Valide FR-11.

**Contre-indicateurs (à ne pas optimiser)**
- **SM-C1 :** temps passé dans l'app : à ne pas maximiser, la sobriété prime. Contrebalance SM-4.
- **SM-C2 :** nombre de pop-ups ou de relances : doit rester proche de zéro. Contrebalance SM-3.

## 10. Monétisation
- Essai de 14 jours avec tout inclus, puis abonnement à deux paliers : **Jeunes écrivains** et **Écrivains expérimentés**.
- Sans abonnement : lecture et export complets toujours possibles (FR-40).
- Prix et limites de chaque palier : à définir. Repères concurrents : Campfire environ 12,5 $/mois ; Scrivener environ 50-60 $ en achat unique ; Kanka gratuit avec options payantes (sources tierces, à vérifier).
- Facturation sur le web au MVP ; via les stores quand l'app mobile sortira `[HYPOTHÈSE : commission des stores à intégrer dans les prix à ce moment-là]`.

## 11. Questions ouvertes
1. Quelles fonctions et limites distinguent « Jeunes écrivains » et « Écrivains expérimentés » ? Qui y a droit, et comment (âge, justificatif, simple choix) ?
2. Que contient exactement l'offre sans abonnement après l'Essai (voir FR-40) ?
3. Accroche et nom de positionnement.
4. Stack technique : codebase unique ou natif ; stockage local et moteur de synchronisation.
5. Collaboration : la collaboration en temps réel simultané est-elle requise, ou le travail à tour de rôle suffit pour la V1 ?
6. Quels fournisseurs OAuth exactement ?
7. Quels seuils de performance sur quels appareils ?
8. Que contient exactement l'espace de rédaction « complet » (plan, objectifs, versions, compilation, export) ?
9. Que signifient « animée » et « temps réel » pour la Carte (calendrier du monde, frise temporelle) ?
10. L'IA génère-t-elle aussi du texte, ou seulement des cartes et des personnages ?
11. Contenu exact du MVP.
12. La mise en page professionnelle (§7) reste-t-elle hors périmètre malgré l'ambition « pro » ?
13. Import Pinterest réaliste (API limitée) ou import d'images seul pour FR-45 ?

## 12. Index des hypothèses
- FR-11 : suggestion de rangement sans IA (règles et noms).
- FR-19 : édition fine de la Carte d'abord sur navigateur.
- FR-24 : proposition d'étape de Frise, jamais automatique sans confirmation.
- FR-31 : Google et Apple comme fournisseurs OAuth en V1.
- FR-34 : la collaboration impose un compte.
- FR-38 : Essai sans carte bancaire.
- NFR-2 : seuils de performance à valider.
- §10 : commissions des stores incluses dans les prix.
- FR-16, FR-17, FR-23, FR-24, FR-42 : priorité Must tant que le MVP n'est pas défini.
- FR-43 : définition de la carte animée.
- FR-44 : appel direct du fournisseur d'IA depuis l'appareil.
