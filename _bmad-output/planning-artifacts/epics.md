---
status: final
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-epic-1', 'step-03-epic-2', 'step-03-epic-3', 'step-03-epic-4', 'step-03-epic-5', 'step-03-epic-6', 'step-03-epic-7', 'step-03-epic-8', 'step-03-epic-9', 'step-04-final-validation']
inputDocuments:
  - prds/prd-Moonbook-2026-12-16/prd.md
  - prds/prd-Moonbook-2026-12-16/addendum.md
  - architecture/architecture-Moonbook-2026-12-16/ARCHITECTURE-SPINE.md
  - ux-designs/ux-Moonbook-2026-12-16/DESIGN.md
  - ux-designs/ux-Moonbook-2026-12-16/EXPERIENCE.md
---

# Moonbook — Découpage en epics

## Vue d'ensemble

Découpage en epics et stories de Moonbook, à partir du PRD, de l'architecture et du contrat UX (DESIGN.md + EXPERIENCE.md). Priorités reprises du PRD : Must / Should / Could. L'addendum du PRD (hors périmètre PoC) n'est pas une source d'exigences.

> **Mobile retiré du MVP (2026-12-17).** L'Epic 6 (apps iOS/Android, widget, dictée) et la story 9.7 (publication stores) passent après le MVP ; le code existant est conservé.

> **Alignement du 2026-12-17 sur le PRD révisé (pitch de Paulo).** IA optionnelle avec clé personnelle (FR30 réécrit, FR44 : Epic 10), arbre généalogique (FR42 : story 3.6), carte animée (FR43 : story 4.13), priorités FR16/FR17/FR23/FR24 en Must, collaboration (Epic 8) après le MVP. Les stories déjà terminées ne sont pas modifiées ; les nouveautés sont des stories ou epics ajoutés.

## Inventaire des exigences

### Exigences fonctionnelles

FR1 (Must) : Bibliothèque de Livres (créer, ouvrir, fermer, renommer, supprimer ; Espaces étanches ; confirmation de suppression qui rappelle l'export).
FR2 (Must) : Premier lancement guidé (phrase d'histoire, style ; étapes passables ; aucun compte).
FR3 (Must) : Accueil « Reprendre / Autre chose » (message adapté à l'heure ; Reprendre rouvre l'endroit exact ; Autre chose liste notes et intrigues en suspens).
FR4 (Should) : Recherche unique dans Fiches, Chapitres, Intrigues, Notes du Livre ouvert.
FR5 (Must) : Éditeur de Chapitres (écrire, structurer, réordonner ; sauvegarde automatique ; aucune perte).
FR6 (Must) : Aperçu de page (page réelle à côté du texte ; police, style, format, marges recomposent l'aperçu).
FR7 (Must) : Export PDF fidèle à l'aperçu.
FR8 (Should) : Rappel de Fiche en tapant un nom (bulle).
FR9 (Should) : Mode concentration.
FR10 (Must) : Note rapide (bouton dédié, clavier direct, sans titre ni catégorie, ≤ 5 s).
FR11 (Must) : Boîte de réception et « Ranger dans… » (suggestion par noms de Fiches, sans IA).
FR12 (Après MVP) : Widget « note rapide » iOS/Android.
FR13 (Après MVP) : Dictée vocale.
FR14 (Must) : Fiches de personnage (créer, modifier, supprimer ; citations dans Chapitres, Intrigues, Lieux).
FR15 (Should) : Import de Fiches (JSON, CSV, texte, image).
FR16 (Must) : Liens entre personnages (curseur ennemi ↔ allié ; vue « toile »).
FR17 (Must) : Fiches de lieu et de faction (pays, clans ; membres, territoires, relations).
FR18 (Should) : Carte importée.
FR19 (Should) : Carte créée dans l'app (édition fine surtout navigateur).
FR20 (Should) : Épingles et fiche de lieu (visuels, personnages présents, ce qu'ils font ; zoom doux).
FR21 (Could) : Brouillard de carte.
FR22 (Could) : Géopolitique (territoires, relations entre factions).
FR23 (Must) : Fiche des Intrigues (ouverture en une ligne, statut, compteur).
FR24 (Must) : Frise d'intrigue (4 étapes ; proposition de coche, jamais automatique).
FR25 (Should) : Import d'Assets (DOCX, ODT, RTF, TXT, Markdown, EPUB ; PNG, JPEG, WebP, SVG, HEIC ; TTF, OTF, WOFF2 ; JSON, CSV ; PDF en consultation).
FR26 (Must) : Fonctionnement sans compte, stockage local.
FR27 (Must) : Export et import d'Archive (format ouvert, assets inclus, aller-retour identique).
FR28 (Must) : Export du texte en Markdown, DOCX, EPUB.
FR29 (Must) : Écran « Où sont mes données ? ».
FR30 (Must) : IA totalement optionnelle (désactivée par défaut) ; rien n'est envoyé à une IA sans activation ; seulement le strict nécessaire.
FR31 (Must) : Connexion OAuth 2.0 (Google, Apple).
FR32 (Must) : Synchronisation automatique (reprise hors ligne, jamais de perte).
FR33 (Must) : Suppression du compte (serveur effacé, local intact).
FR34 (Après MVP) : Inviter un Collaborateur (compte requis).
FR35 (Après MVP) : Édition partagée du Livre.
FR36 (Après MVP) : Droits (retirer un Collaborateur ; seul le propriétaire supprime).
FR37 (Après MVP) : Résolution de conflits (deux versions gardées, choix ou fusion).
FR38 (Must) : Essai de 14 jours, sans carte bancaire.
FR39 (Must) : Paliers d'abonnement « Jeunes écrivains » et « Écrivains expérimentés » (limites à définir).
FR40 (Must) : Aucune prise d'otage des données (lecture et export toujours possibles).
FR41 (Must) : Français et anglais, choix dans les réglages, langue de l'appareil par défaut.
FR42 (Must) : Arbre généalogique et schéma relationnel des personnages.
FR43 (Should) : Carte animée et avancée du monde (définition à préciser).
FR45 (Should) : Tableaux d'images (moodboards) par fiche de personnage et de lieu, épinglables sur la carte (issu du sondage, hypothèse).
FR44 (Should) : Génération de cartes et de personnages par IA avec la clé API de l'auteur (clé sur l'appareil, aperçu avant envoi, brouillon).

### Exigences non fonctionnelles

NFR1 : Toute action courante en 3 taps ou moins.
NFR2 : Note rapide en ≤ 5 s depuis l'ouverture ; aperçu recomposé en < 1 s sur 5 000 mots, téléphone d'entrée de gamme (à valider).
NFR3 : Écriture, Notes et Fiches fonctionnent hors ligne.
NFR4 : RGPD ; aucun texte d'auteur dans la télémétrie ni les journaux ; chiffrement en transit et au repos côté serveur.
NFR5 : Accessibilité WCAG 2.1 AA, texte réglable, contraste mesuré.
NFR6 : Aucune perte de texte ; sauvegarde locale continue.
NFR7 : Ton et esthétique sobres (le PRD disait « chalet clair » ; **remplacé par DESIGN.md : Veillée sombre, Art déco minimal**).

### Exigences complémentaires

- AD-2 : une seule application web React + TypeScript (Vite) emballée par Capacitor ; pas de code natif métier. **Point de départ du projet (Epic 1, story 1) : monorepo pnpm, `apps/web`, `apps/api`, `packages/shared`, `infra/`.**
- AD-3 : texte des chapitres en documents Yjs (Tiptap) ; fiches, lieux, intrigues, liens, notes en tables Dexie ; un champ vit dans un seul des deux mondes.
- AD-4 : identifiants UUID générés côté client ; relations par identifiant.
- AD-5 : étanchéité des Livres ; droits vérifiés au niveau du Livre.
- AD-6 : l'IA est optionnelle, désactivée par défaut ; aucun appel à une IA sans activation explicite ; seul le strict nécessaire est envoyé, directement du poste de l'auteur avec sa clé (jamais stockée côté serveur) ; aucun texte dans journaux ou télémétrie. Détail : Epic 10.
- AD-7 : backend conteneurisé sur Azure (Container Apps) : API TypeScript sans état, serveur Yjs (Hocuspocus), Postgres managé, stockage objet, en Terraform.
- AD-8 : OAuth 2.0 / OIDC via Microsoft Entra External ID (Google, Apple) ; l'API valide les jetons ; repli Keycloak/Zitadel.
- AD-9 : Archive documentée et réimportable, abonnement actif ou non.
- AD-10 : aperçu et PDF côté client (CSS).
- AD-11 : carte sans fond ni police externe.
- AD-12 : monorepo GitHub ; environnements dev, staging, prod ; GitHub Actions avec OIDC vers Azure, sans secret long durée.
- AD-13 : Azure Key Vault + identités managées ; Terraform à état distant verrouillé ; sauvegardes Postgres avec restauration testée ; OpenTelemetry vers Application Insights, alertes.
- AD-14 : composants accessibles (Radix) ; i18n FR/EN dès le premier écran, aucune chaîne en dur.
- AD-15 : Vitest, Playwright, test sur appareil réel Capacitor ; la CI bloque la fusion en cas d'échec.
- Builds mobiles : Fastlane vers App Store et Play ; comptes développeur Apple et Google nécessaires.
- À vérifier avant de figer : versions (React, Vite, Tiptap, Yjs, Hocuspocus, Capacitor, Dexie) ; Tiptap sur WebView Capacitor ; persistance Yjs + Dexie ; WebSocket sur Container Apps ; coût Postgres ; statut de Google sur Entra External ID.

### Exigences UX et design

UX-DR1 : jetons de couleur de DESIGN.md (4 surfaces, 3 textes, accent, filets, on-accent, accent-wash) implémentés comme variables ; aucune couleur en dur ; noir pur interdit.
UX-DR2 : contraste AA vérifié automatiquement sur les 4 surfaces (text-subtle #a09280 ≥ 4,5:1).
UX-DR3 : typographie : Cormorant Garamond (titres), Poiret One (étiquettes déco ≥ 13 px, capitales espacées), Literata (lecture/écriture), Atkinson Hyperlegible Next (interface) ; échelle 13/16/20/25/31 ; deux graisses max par écran.
UX-DR4 : grille de 4 px, marge mobile 20 px, un point focal par écran, filets plutôt que cartes empilées.
UX-DR5 : aucune ombre portée ; profondeur par surfaces plus claires et filets ; feuille basse avec filet ambre.
UX-DR6 : angles vifs (boutons, cadres) ; champs `rounded.sm` ; pas de pilules.
UX-DR7 : logo signet (ruban ambre à pointe en V, trait 1,4 px) + mot MOONBOOK en déco ; version réduite pour la barre du haut.
UX-DR8 : composant Reprise (double cadre, étiquette, titre, phrase du manuscrit, bouton principal, lien secondaire) ; un seul par écran.
UX-DR9 : boutons principal (plein ambre, Poiret One) et secondaire (texte souligné) ; états survol, focus (filet ambre), désactivé.
UX-DR10 : ligne de liste (titre, sous-titre italique, compteur, filet) ; barre d'onglets (Accueil, Écrire, Fiches, Carte, Fils) en bas sur mobile, rail à gauche sur navigateur large.
UX-DR11 : états vides avec éventail de lignes ambre, titre, phrase d'aide, bouton, pour Fils, Fiches, Carte, Notes.
UX-DR12 : épingle losange (actuelle ambre avec halo, autres text-subtle) ; fiche de lieu en feuille basse.
UX-DR13 : Note rapide : bouton flottant, clavier ouvert directement, enregistrement automatique à la fermeture.
UX-DR14 : mode concentration (interface effacée, paragraphe courant en pleine couleur, autres estompés ; retour par tap sur le bord).
UX-DR15 : un seul mouvement décoratif, le zoom doux vers un lieu (≈ 600 ms, une courbe) ; respecter « réduire les animations » ; pas de survol qui grossit.
UX-DR16 : accessibilité : cibles ≥ 44 px, navigation clavier complète avec focus visible, étiquettes et rôles pour lecteurs d'écran, carte avec liste textuelle des lieux, texte suit la taille système, aucune information par la couleur seule.
UX-DR17 : états hors ligne discrets (« Enregistré sur cet appareil »), conflit de synchro (deux versions proposées), chargement par un seul fondu court.
UX-DR18 : voix et ton : sans point d'exclamation, sans emoji, sans titre qui salue ; messages d'erreur disent quoi faire.
UX-DR19 : l'état de l'essai et du palier n'apparaît jamais en pop-up pendant l'écriture.

### Couverture des exigences fonctionnelles (FR)

FR1: Epic 1 - Bibliothèque de Livres
FR2: Epic 1 - Premier lancement guidé
FR3: Epic 2 - Accueil Reprendre / Autre chose
FR4: Epic 2 - Recherche unique
FR5: Epic 1 - Éditeur de Chapitres
FR6: Epic 1 - Aperçu de page
FR7: Epic 1 - Export PDF
FR8: Epic 2 - Rappel de Fiche en écrivant
FR9: Epic 2 - Mode concentration
FR10: Epic 2 - Note rapide
FR11: Epic 2 - Boîte de réception et Ranger dans
FR12: Epic 6 - Widget note rapide
FR13: Epic 6 - Dictée vocale
FR14: Epic 2 - Fiches de personnage
FR15: Epic 5 - Import de Fiches
FR16: Epic 3 - Liens entre personnages
FR17: Epic 2 - Fiches de lieu et de faction
FR18: Epic 4 - Carte importée
FR19: Epic 4 - Carte créée dans l'app
FR20: Epic 4 - Épingles et fiche de lieu
FR21: Epic 4 - Brouillard de carte
FR22: Epic 4 - Géopolitique
FR23: Epic 3 - Fiche des Intrigues
FR24: Epic 3 - Frise d'intrigue
FR25: Epic 5 - Import d'Assets
FR26: Epic 1 - Fonctionnement sans compte
FR27: Epic 5 - Export et import d'Archive
FR28: Epic 5 - Export Markdown, DOCX, EPUB
FR29: Epic 1 - Où sont mes données
FR30: Epic 1 et Epic 10 - IA optionnelle, strict nécessaire
FR31: Epic 7 - Connexion OAuth 2.0
FR32: Epic 7 - Synchronisation automatique
FR33: Epic 7 - Suppression du compte
FR34: Epic 8 - Inviter un Collaborateur
FR35: Epic 8 - Édition partagée
FR36: Epic 8 - Droits
FR37: Epic 8 - Résolution de conflits
FR38: Epic 9 - Essai de 14 jours
FR39: Epic 9 - Paliers d'abonnement
FR40: Epic 9 - Aucune prise d'otage des données
FR41: Epic 1 - Français et anglais
FR42: Epic 3 - Arbre généalogique et schéma relationnel
FR43: Epic 4 - Carte animée et avancée du monde
FR44: Epic 10 - Génération par IA avec sa propre clé
FR45: Epic 3 - Tableaux d'images par fiche

## Liste des epics

### Epic 1: Mon premier livre
L'auteur crée un livre à partir de sa phrase d'histoire, l'écrit avec l'aperçu de la page, l'exporte en PDF, en français ou en anglais, sans compte, avec la garantie de confiance. Contient la mise en place du monorepo et du design system.
**FR couvertes :** FR1, FR2, FR5, FR6, FR7, FR26, FR29, FR30, FR41

### Epic 2: Capturer et reprendre
L'auteur note une idée en 5 secondes, la range dans une fiche, crée ses personnages, reprend exactement où il s'était arrêté, cherche et écrit sans distraction.
**FR couvertes :** FR3, FR4, FR8, FR9, FR10, FR11, FR14, FR17

### Epic 3: Relations et intrigues
L'auteur relie ses personnages (ennemi ↔ allié) et suit ses intrigues avec leur frise.
**FR couvertes :** FR16, FR23, FR24, FR42, FR45

### Epic 4: Ma carte vivante
L'auteur importe ou dessine sa carte (fantasy ou réelle), pose des lieux, les relie à ses fiches et à d'autres cartes, et voit qui s'y trouve et ce qu'ils y font.
**FR couvertes :** FR18, FR19, FR20, FR21, FR22, FR43

### Epic 5: Mon univers m'appartient
L'auteur exporte et réimporte son livre (archive, formats courants) et importe ses propres fichiers et fiches.
**FR couvertes :** FR15, FR25, FR27, FR28

### Epic 6: Sur mon téléphone (après le MVP)
L'auteur installe l'app iOS et Android, utilise le widget note rapide et la dictée.
**FR couvertes :** FR12, FR13

### Epic 7: Mes appareils synchronisés
L'auteur se connecte (Google, Apple) et retrouve son livre sur tous ses appareils. Contient l'infra Azure, Terraform et CI/CD.
**FR couvertes :** FR31, FR32, FR33

### Epic 8: Écrire à plusieurs (après le MVP)
Stories déjà développées, à livrer après le MVP (désactivées ou masquées au lancement).
L'auteur invite un collaborateur et écrit avec lui sans perdre de texte.
**FR couvertes :** FR34, FR35, FR36, FR37

### Epic 9: Abonnement et lancement
L'auteur profite de l'essai de 14 jours puis choisit un palier ; lecture et export restent garantis ; l'app est publiée sur les stores.
**FR couvertes :** FR38, FR39, FR40


## Epic 1: Mon premier livre

L'auteur crée un livre à partir de sa phrase d'histoire, l'écrit avec l'aperçu de la page, l'exporte en PDF, en français ou en anglais, sans compte, avec la garantie de confiance. Contient la mise en place du monorepo et du design system.

### Story 1.1: Socle du projet (monorepo)

En tant que développeur,
Je veux un monorepo prêt à construire, tester et vérifier,
Afin que toutes les stories suivantes partent d'une base commune et vérifiée.

**Critères d'acceptation :**

**Étant donné** un dépôt GitHub vide
**Quand** le socle est en place
**Alors** il contient `apps/web` (React, TypeScript, Vite), `packages/shared` (types partagés), un dossier `infra/` vide et une configuration pnpm workspaces
**Et** `pnpm install`, `pnpm build`, `pnpm lint` et `pnpm test` réussissent depuis la racine

**Étant donné** une pull request ouverte
**Quand** la CI GitHub Actions s'exécute
**Alors** elle lance lint, tests unitaires (Vitest) et un test de fumée Playwright qui ouvre l'app
**Et** la fusion est bloquée si une étape échoue

**Étant donné** l'app démarrée en local
**Quand** on ouvre la page d'accueil
**Alors** une page vide se charge sans erreur dans la console
**Et** les versions des dépendances principales (React, Vite, Vitest, Playwright) sont notées dans le README après vérification sur leur documentation

### Story 1.2: Jetons de design et typographie

En tant qu'auteur,
Je veux une interface sombre et chaleureuse, lisible et cohérente,
Afin que je me sens bien dans l'espace dès la première seconde.

**Critères d'acceptation :**

**Étant donné** les jetons de DESIGN.md (UX-DR1)
**Quand** l'app est affichée
**Alors** quatre surfaces, trois niveaux de texte, l'accent, les filets, `on-accent` et `accent-wash` sont disponibles comme variables et aucune couleur n'est écrite en dur dans les composants
**Et** aucun élément n'utilise du noir pur

**Étant donné** les quatre surfaces et les trois niveaux de texte
**Quand** le test de contraste automatique s'exécute (UX-DR2)
**Alors** chaque combinaison texte/surface d'usage atteint 4,5:1 au minimum
**Et** le test échoue si une valeur de jeton est modifiée sous ce seuil

**Étant donné** les polices Cormorant Garamond, Poiret One, Literata et Atkinson Hyperlegible Next (UX-DR3)
**Quand** elles sont chargées
**Alors** elles sont servies depuis l'application (aucun appel à un service de polices externe)
**Et** une échelle 13/16/20/25/31 et la grille de 4 px sont disponibles (UX-DR4)

**Étant donné** un élément en relief
**Quand** il est rendu
**Alors** il utilise une surface plus claire ou un filet, jamais d'ombre portée (UX-DR5)
**Et** les boutons et cadres ont des angles vifs, les champs `rounded.sm` (UX-DR6)

### Story 1.3: Composants de base et logo

En tant qu'auteur,
Je veux des boutons, listes, onglets et un logo cohérents avec le design,
Afin que chaque écran se ressemble et reste simple à utiliser.

**Critères d'acceptation :**

**Étant donné** les composants bouton principal et secondaire (UX-DR9)
**Quand** on les affiche
**Alors** le principal est plein ambre avec capitales Poiret One et le secondaire est un texte souligné
**Et** ils ont des états survol, focus (filet ambre visible) et désactivé

**Étant donné** la barre d'onglets (UX-DR10)
**Quand** l'écran est étroit
**Alors** les cinq entrées Accueil, Écrire, Fiches, Carte, Fils s'affichent en bas avec icônes au trait
**Et** sur écran large elles forment un rail à gauche

**Étant donné** le logo signet (UX-DR7)
**Quand** il est affiché
**Alors** il montre le ruban ambre à pointe en V et le mot MOONBOOK en capitales déco, avec une version réduite pour la barre du haut

**Étant donné** un utilisateur qui demande de réduire les animations
**Quand** il utilise l'app
**Alors** aucun mouvement décoratif n'est joué (UX-DR15)
**Et** les cibles tactiles font au moins 44 × 44 px (UX-DR16)

### Story 1.4: Français et anglais

En tant qu'auteur,
Je veux utiliser Moonbook en français ou en anglais,
Afin que l'interface soit dans ma langue.

**Critères d'acceptation :**

**Étant donné** un premier lancement
**Quand** la langue de l'appareil est le français ou l'anglais
**Alors** l'interface s'affiche dans cette langue ; pour toute autre langue, en anglais
**Et** le choix est modifiable dans les réglages et retenu

**Étant donné** un texte de l'interface
**Quand** on cherche dans le code une chaîne visible écrite en dur
**Alors** aucune n'existe : tout passe par la couche de traduction (AD-14)
**Et** un test échoue si une clé existe dans une langue mais pas dans l'autre

**Étant donné** le contenu écrit par l'auteur
**Quand** il change de langue d'interface
**Alors** ses textes ne sont pas modifiés

### Story 1.5: Bibliothèque de Livres

En tant qu'auteur,
Je veux voir mes livres et en créer, ouvrir, renommer et supprimer,
Afin que je garde chaque projet dans son propre espace.

**Critères d'acceptation :**

**Étant donné** aucune donnée
**Quand** l'auteur ouvre l'app
**Alors** la Bibliothèque affiche un état vide avec une phrase d'aide et un bouton pour créer un Livre
**Et** aucun compte n'est demandé (FR26)

**Étant donné** un Livre créé
**Quand** l'auteur ferme puis rouvre l'app
**Alors** le Livre est toujours là, enregistré localement dans Dexie avec un identifiant UUID (AD-4)
**Et** les données fonctionnent hors ligne (NFR3)

**Étant donné** deux Livres
**Quand** l'auteur ouvre l'un
**Alors** aucun élément de l'autre n'apparaît (AD-5)

**Étant donné** un Livre à supprimer
**Quand** l'auteur confirme
**Alors** le message cite le titre et rappelle que l'export reste possible avant suppression
**Et** après confirmation, le Livre et son contenu sont effacés de l'appareil

### Story 1.6: Premier lancement guidé

En tant que nouvelle auteure,
Je veux raconter mon histoire en une phrase et son style,
Afin que mon livre démarre avec une structure sans que je configure rien.

**Critères d'acceptation :**

**Étant donné** un premier Livre à créer
**Quand** l'auteure ouvre l'app
**Alors** l'écran demande « Raconte ton histoire en une phrase » puis le style, avec un seul champ par écran
**Et** chaque étape peut être passée

**Étant donné** une phrase et un style saisis
**Quand** elle valide
**Alors** un Livre est créé avec trois chapitres vides (Acte 1, 2, 3) et elle arrive sur l'Accueil du Livre
**Et** la phrase et le style sont conservés dans le Livre

**Étant donné** l'auteure qui quitte en cours de route
**Quand** elle rouvre l'app
**Alors** le Livre existe avec ce qu'elle avait déjà donné, sans perte

### Story 1.7: Éditeur de Chapitres

En tant qu'auteur,
Je veux écrire, structurer et réordonner mes chapitres,
Afin que j'avance sans jamais craindre de perdre mon texte.

**Critères d'acceptation :**

**Étant donné** un Livre ouvert
**Quand** l'auteur écrit dans un chapitre
**Alors** le texte est un document Yjs édité par Tiptap et sauvegardé automatiquement et en continu sur l'appareil (AD-3, NFR6)
**Et** la mention « Enregistré sur cet appareil » apparaît en pied de l'éditeur

**Étant donné** une fermeture brutale de l'app pendant la saisie
**Quand** l'auteur rouvre l'app
**Alors** aucun texte n'est perdu

**Étant donné** la liste des chapitres
**Quand** l'auteur ajoute, renomme, supprime ou réordonne un chapitre
**Alors** l'ordre est retenu
**Et** la suppression demande confirmation

**Étant donné** le texte écrit
**Quand** il est affiché
**Alors** il utilise la police de lecture Literata à 18 px, interligne 1,75 (UX-DR3)
**Et** aucun ornement déco n'entoure le texte

### Story 1.8: Aperçu de page

En tant qu'auteur,
Je veux voir une vraie page de livre à côté de mon texte,
Afin que je vois mon livre prendre forme pendant que j'écris.

**Critères d'acceptation :**

**Étant donné** un chapitre ouvert sur écran large
**Quand** l'auteur écrit
**Alors** une page de livre est affichée à côté du texte et se met à jour à chaque saisie

**Étant donné** un écran de téléphone
**Quand** l'auteur touche « Aperçu »
**Alors** l'aperçu s'affiche en volet à bascule

**Étant donné** le choix de police, de style, de format (poche, A5, grand format) et de marges
**Quand** l'auteur en change un
**Alors** la page est recomposée immédiatement (AD-10)
**Et** sur un chapitre de 5 000 mots, le rendu prend moins d'une seconde sur un appareil d'entrée de gamme (NFR2, à valider)

**Étant donné** un chapitre vide
**Quand** l'aperçu s'affiche
**Alors** il montre une page vide avec le titre du chapitre, sans erreur

### Story 1.9: Export PDF

En tant qu'auteur,
Je veux exporter mon livre en PDF avec la mise en page de l'aperçu,
Afin que je puisse le relire ou le partager.

**Critères d'acceptation :**

**Étant donné** un Livre avec plusieurs chapitres
**Quand** l'auteur choisit « Exporter en PDF »
**Alors** un PDF est produit sur l'appareil avec la police, le format et les marges de l'aperçu (AD-10)
**Et** il contient une page de titre puis un chapitre par section

**Étant donné** un Livre sans texte
**Quand** l'auteur lance l'export
**Alors** un message clair indique qu'il n'y a rien à exporter

**Étant donné** l'export en cours
**Quand** il se termine
**Alors** aucun texte du Livre n'a été envoyé hors de l'appareil

### Story 1.10: Où sont mes données et garanties de confiance

En tant qu'auteur,
Je veux savoir où sont mes données et être sûr qu'aucune IA ne lit mes textes,
Afin que je garde la maîtrise de mes idées.

> Évolution du 2026-12-17 : l'IA devient optionnelle (Epic 10). Les critères « aucun appel à une IA » ci-dessous valent tant que l'IA n'est pas activée ; la story 10.1 les adapte.

**Critères d'acceptation :**

**Étant donné** les réglages
**Quand** l'auteur ouvre « Où sont mes données ? »
**Alors** une phrase dit que tout est sur l'appareil, que personne d'autre ne peut le lire, et propose export et suppression réelle (FR29)

**Étant donné** l'app utilisée sans compte
**Quand** l'auteur écrit, crée un Livre et exporte
**Alors** aucune requête réseau ne transporte de texte d'auteur (AD-6, FR30)
**Et** un test automatique le vérifie

**Étant donné** le code de l'app
**Quand** on cherche un appel à un service d'IA
**Alors** il n'en existe aucun
**Et** les journaux et la télémétrie ne contiennent aucun texte d'auteur (NFR4)

**Étant donné** l'app hors ligne
**Quand** l'auteur l'utilise
**Alors** toutes les fonctions de l'Epic 1 restent disponibles


## Epic 2: Capturer et reprendre

L'auteur note une idée en 5 secondes, la range dans une fiche, crée ses personnages, reprend exactement où il s'était arrêté, cherche et écrit sans distraction.

### Story 2.1: Fiches de personnage

En tant qu'auteur,
Je veux créer et modifier la fiche de mes personnages,
Afin que je garde tout ce que je sais d'eux au même endroit.

**Critères d'acceptation :**

**Étant donné** un Livre ouvert sans fiche
**Quand** l'auteur ouvre l'onglet Fiches
**Alors** un état vide affiche l'éventail de lignes ambre, une phrase d'aide et un bouton pour créer un personnage (UX-DR11)

**Étant donné** la création d'une fiche
**Quand** l'auteur saisit un nom
**Alors** la fiche est créée dans la table Dexie des fiches avec un UUID et rattachée au Livre (AD-3, AD-4)
**Et** elle a un rôle court, une description libre et des champs libres ajoutables

**Étant donné** une fiche existante
**Quand** l'auteur la modifie ou la supprime
**Alors** la modification est enregistrée automatiquement ; la suppression demande confirmation
**Et** les fiches d'un autre Livre ne sont jamais visibles (AD-5)

**Étant donné** un nouveau Livre créé au premier lancement (Story 1.6)
**Quand** l'auteur arrive sur l'Accueil
**Alors** une fiche « Personnage principal » existe déjà, vide, prête à être remplie

**Étant donné** une fiche
**Quand** son nom apparaît dans un chapitre
**Alors** la fiche liste les chapitres qui la citent

### Story 2.2: Note rapide

En tant qu'auteur,
Je veux noter une idée en quelques secondes,
Afin que je ne perde rien, même pressé.

**Critères d'acceptation :**

**Étant donné** n'importe quel écran d'un Livre
**Quand** l'auteur touche le bouton flottant de Note rapide
**Alors** le clavier s'ouvre directement, sans titre ni catégorie à remplir (UX-DR13)
**Et** entre l'ouverture de l'app et le texte saisi, il y a 5 secondes ou moins (NFR2)

**Étant donné** une note saisie
**Quand** l'auteur ferme la saisie
**Alors** la note est enregistrée automatiquement dans la Boîte de réception du Livre
**Et** une note vide n'est pas enregistrée

**Étant donné** l'app hors ligne
**Quand** l'auteur saisit une note
**Alors** elle est enregistrée sans erreur (NFR3)

### Story 2.3: Boîte de réception et « Ranger dans… »

En tant qu'auteur,
Je veux ranger mes notes brutes dans la bonne fiche en un geste,
Afin que mes idées se retrouvent là où elles servent.

**Critères d'acceptation :**

**Étant donné** des notes dans la Boîte de réception
**Quand** l'auteur l'ouvre
**Alors** chaque note affiche un seul bouton « Ranger dans… »
**Et** une boîte vide affiche un état vide avec une phrase calme

**Étant donné** une note qui cite le nom d'une fiche
**Quand** la note est affichée
**Alors** cette fiche est proposée comme destination, d'après une correspondance de noms locale, sans service externe (FR11, AD-6)
**Et** l'auteur confirme d'un tap

**Étant donné** une suggestion incorrecte
**Quand** l'auteur choisit une autre destination (fiche, lieu, chapitre) ou glisse la note ailleurs
**Alors** la note est rangée à cet endroit et disparaît de la Boîte

**Étant donné** une note rangée dans une fiche
**Quand** l'auteur ouvre la fiche
**Alors** le texte de la note y apparaît

### Story 2.4: Rappel de fiche en écrivant

En tant qu'auteur,
Je veux voir un rappel de la fiche quand je tape un nom de personnage,
Afin que je reste cohérent sans quitter mon texte.

**Critères d'acceptation :**

**Étant donné** l'éditeur ouvert et une fiche existante
**Quand** l'auteur tape le nom de ce personnage
**Alors** une bulle affiche rôle et description courte sans quitter le texte

**Étant donné** la bulle ouverte
**Quand** l'auteur continue d'écrire ou touche ailleurs
**Alors** la bulle se ferme et ne bloque pas la saisie

**Étant donné** un nom qui ne correspond à aucune fiche
**Quand** l'auteur le tape
**Alors** aucune bulle n'apparaît

### Story 2.5: Accueil « Reprendre »

En tant qu'auteur,
Je veux retrouver exactement l'endroit où je me suis arrêté,
Afin que je reprenne l'écriture sans effort.

**Critères d'acceptation :**

**Étant donné** un Livre avec du texte
**Quand** l'auteur ouvre l'app
**Alors** l'Accueil affiche la carte de Reprise : double cadre, étiquette, titre « On reprend « {chapitre} » ? », la dernière phrase écrite et le bouton Reprendre (UX-DR8)
**Et** il n'y a qu'une seule carte de Reprise par écran

**Étant donné** la carte de Reprise
**Quand** l'auteur touche « Reprendre »
**Alors** l'éditeur s'ouvre au chapitre et à la position exacte du curseur de la dernière séance

**Étant donné** la carte de Reprise
**Quand** l'auteur touche « Autre chose »
**Alors** la Boîte de réception et le nombre de notes à ranger s'affichent
**Et** aucun point d'exclamation, emoji ou titre qui salue n'est utilisé (UX-DR18)

**Étant donné** un Livre sans texte écrit
**Quand** l'Accueil s'affiche
**Alors** la Reprise propose d'écrire le premier chapitre

### Story 2.6: Recherche unique

En tant qu'auteur,
Je veux un champ de recherche toujours disponible,
Afin que je retrouve un nom ou un passage tout de suite.

**Critères d'acceptation :**

**Étant donné** un Livre ouvert
**Quand** l'auteur tape au moins deux lettres dans la recherche
**Alors** les résultats sont regroupés par type (chapitres, fiches, notes) et mis à jour à chaque lettre

**Étant donné** un résultat
**Quand** l'auteur le touche
**Alors** l'app ouvre l'élément correspondant, à l'endroit trouvé pour un chapitre

**Étant donné** une recherche sans résultat
**Quand** elle est affichée
**Alors** un message dit qu'aucun résultat n'existe, sans point d'exclamation
**Et** la recherche ne couvre que le Livre ouvert (AD-5)

### Story 2.7: Mode concentration

En tant qu'auteur,
Je veux écrire sans que l'interface me distraie,
Afin que je reste dans mon texte.

**Critères d'acceptation :**

**Étant donné** l'éditeur ouvert
**Quand** l'auteur active le mode concentration
**Alors** l'interface s'efface et le paragraphe courant reste en pleine couleur, les autres sont estompés (UX-DR14)
**Et** aucun contrôle ne reste visible

**Étant donné** le mode concentration actif
**Quand** l'auteur touche le bord de l'écran
**Alors** l'interface revient

**Étant donné** le mode concentration
**Quand** l'auteur écrit
**Alors** le texte reste lisible : le contraste des paragraphes estompés atteint 4,5:1 (NFR5)

### Story 2.8: Fiches de lieu et de faction

En tant qu'auteur,
Je veux décrire mes lieux et mes factions comme mes personnages,
Afin que tout mon univers soit au même endroit.

**Critères d'acceptation :**

**Étant donné** l'onglet Fiches
**Quand** l'auteur choisit le type de fiche
**Alors** il peut créer une fiche de personnage, de lieu ou de faction avec les mêmes gestes

**Étant donné** une fiche de lieu ou de faction
**Quand** l'auteur la modifie ou la supprime
**Alors** les mêmes règles que pour un personnage s'appliquent (enregistrement automatique, confirmation de suppression, étanchéité du Livre)

**Étant donné** la Recherche unique et la Boîte de réception
**Quand** une fiche de lieu ou de faction existe
**Alors** elle est trouvée par la recherche et proposée comme destination de rangement


## Epic 3: Relations et intrigues

L'auteur relie ses personnages (ennemi ↔ allié) et suit ses intrigues avec leur frise.

### Story 3.1: Liens entre personnages

En tant qu'auteur,
Je veux relier deux personnages et dire s'ils sont ennemis ou alliés,
Afin que je ne perde plus le fil de leurs relations.

**Critères d'acceptation :**

**Étant donné** la fiche d'un personnage et au moins un autre personnage
**Quand** l'auteur ajoute un Lien
**Alors** il choisit l'autre personnage puis règle un curseur d'ennemi à allié, en deux gestes
**Et** le Lien est enregistré avec l'identifiant de l'autre fiche, jamais son nom (AD-4)

**Étant donné** un Lien affiché
**Quand** il est lu
**Alors** la relation est dite par un libellé (« ennemi », « allié » ou une valeur intermédiaire) et par la couleur
**Et** aucune information ne repose sur la couleur seule (UX-DR16)

**Étant donné** un personnage renommé ou supprimé
**Quand** l'auteur ouvre la fiche liée
**Alors** le Lien suit le nouveau nom, ou disparaît proprement si le personnage est supprimé

**Étant donné** deux fiches déjà liées
**Quand** l'auteur ajoute un nouveau Lien entre elles
**Alors** le Lien existant est remplacé, pas dupliqué

### Story 3.2: Vue « toile » des liens

En tant qu'auteur,
Je veux voir tous les liens de mes personnages d'un coup d'œil,
Afin que je comprenne qui est lié à qui.

**Critères d'acceptation :**

**Étant donné** plusieurs fiches avec des Liens
**Quand** l'auteur ouvre la vue « toile »
**Alors** les personnages sont placés automatiquement et les Liens dessinés avec leur valeur, sans que l'auteur dessine rien

**Étant donné** la vue « toile »
**Quand** l'auteur touche un personnage
**Alors** sa fiche s'ouvre

**Étant donné** aucun Lien
**Quand** la vue s'affiche
**Alors** un état vide invite à créer un premier Lien

**Étant donné** l'accessibilité (UX-DR16)
**Quand** un lecteur d'écran lit la vue
**Alors** une liste textuelle des Liens (« Elara, allié de Kael ») est disponible en alternative

### Story 3.3: Fiche des intrigues

En tant qu'auteur,
Je veux ouvrir une intrigue en une ligne et voir toutes celles en cours,
Afin que je ne me perde plus dans mes fils narratifs.

**Critères d'acceptation :**

**Étant donné** l'onglet Fils
**Quand** l'auteur ouvre une intrigue
**Alors** il saisit un titre d'une ligne et l'intrigue est créée avec un statut « en suspens » et un UUID (AD-4)
**Et** sans intrigue, un état vide affiche l'éventail ambre, un titre et un bouton (UX-DR11)

**Étant donné** plusieurs intrigues
**Quand** l'auteur ouvre la liste
**Alors** chaque intrigue affiche titre, statut en texte et avancement
**Et** l'Accueil affiche le nombre d'intrigues en suspens

**Étant donné** l'Accueil « Autre chose » (Story 2.5)
**Quand** l'auteur le touche
**Alors** les intrigues en suspens s'affichent avec les notes à ranger

**Étant donné** la Recherche unique (Story 2.6)
**Quand** l'auteur cherche un mot du titre d'une intrigue
**Alors** l'intrigue est trouvée

**Étant donné** un nouveau Livre créé au premier lancement avec une phrase d'histoire (Story 1.6)
**Quand** il est créé
**Alors** une première intrigue est créée à partir de cette phrase

### Story 3.4: Frise d'intrigue

En tant qu'auteur,
Je veux suivre chaque intrigue sur une frise d'étapes,
Afin que je sache où elle en est.

**Critères d'acceptation :**

**Étant donné** une intrigue
**Quand** l'auteur ouvre sa Frise
**Alors** quatre étapes sont proposées : lancée, relancée, révélée, résolue, cochables à la main

**Étant donné** l'étape « résolue » cochée
**Quand** la liste est affichée
**Alors** l'intrigue n'est plus comptée comme en suspens et son statut est « résolue »
**Et** l'auteur peut décocher pour la rouvrir

**Étant donné** une intrigue
**Quand** l'auteur lui associe des fiches de personnage ou de lieu
**Alors** l'association est enregistrée par identifiant (AD-4) et visible sur l'intrigue et sur chaque fiche liée

### Story 3.5: Proposition d'étape

En tant qu'auteur,
Je veux que l'app me propose de cocher une étape quand j'écris sur une intrigue,
Afin que je pense à la faire avancer sans qu'elle bouge toute seule.

**Critères d'acceptation :**

**Étant donné** une intrigue associée à une fiche
**Quand** l'auteur cite cette fiche dans un chapitre
**Alors** l'app propose discrètement la prochaine étape de la Frise
**Et** elle ne coche jamais d'étape sans confirmation

**Étant donné** la proposition affichée
**Quand** l'auteur l'ignore ou la refuse
**Alors** elle disparaît et n'est pas reproposée pour la même mention dans la séance

**Étant donné** une intrigue sans fiche associée
**Quand** l'auteur écrit
**Alors** aucune proposition n'apparaît

**Étant donné** le moteur de proposition
**Quand** il s'exécute
**Alors** il fonctionne localement, sans service externe ni IA (AD-6)

### Story 3.6: Arbre généalogique et schéma relationnel

En tant qu'auteur,
Je veux relier mes personnages par filiation et voir leur arbre généalogique,
Afin que je suive les lignées de mon univers sans dessiner à la main.

**Critères d'acceptation :**

**Étant donné** deux fiches de personnage
**Quand** l'auteur ajoute un lien de filiation ou de parenté (parent, enfant, conjoint, fratrie)
**Alors** le lien est enregistré et l'arbre généalogique de la famille se met à jour (FR42)

**Étant donné** plusieurs générations
**Quand** l'auteur ouvre la vue « arbre »
**Alors** les personnages sont placés automatiquement par génération, sans dessin manuel
**Et** toucher un personnage ouvre sa fiche

**Étant donné** la vue « arbre » et la vue « toile » (story 3.2)
**Quand** l'auteur modifie un lien dans l'une
**Alors** l'autre est mise à jour, et le schéma relationnel garde les liens non familiaux

**Étant donné** des liens de filiation incohérents (un personnage son propre ancêtre)
**Quand** l'auteur essaie de les créer
**Alors** l'app le refuse avec un message clair

**Étant donné** l'accessibilité (UX-DR16)
**Quand** un lecteur d'écran lit l'arbre
**Alors** une liste textuelle des liens (« Elara, mère de Kael ») est disponible


### Story 3.7: Tableaux d'images par fiche `[HYPOTHÈSE]`

En tant qu'auteur,
Je veux rattacher des images à mes personnages et à mes lieux,
Afin de retrouver mon inspiration au même endroit que mon histoire.

**Critères d'acceptation :**

**Étant donné** une fiche de personnage ou de lieu
**Quand** l'auteur y ajoute des images depuis son appareil
**Alors** elles s'affichent en tableau sur la fiche (FR45)

**Étant donné** un lieu épinglé sur la carte
**Quand** l'auteur l'ouvre
**Alors** son tableau d'images est visible

**Étant donné** l'import de tableaux Pinterest (PRD §11, question 13)
**Quand** il n'est pas réalisable
**Alors** l'import d'images seul suffit pour ce critère

## Epic 4: Ma carte vivante

L'auteur importe ou dessine sa carte (fantasy ou réelle), pose des lieux, les relie à ses fiches et à d'autres cartes, et voit qui s'y trouve et ce qu'ils y font.

> Inspiré de LegendKeeper et World Anvil (épingles reliées aux fiches, cartes imbriquées, calques, brouillard), d'Inkarnate et Wonderdraft (pinceaux de terrain, tampons, chemins, étiquettes courbes, export), et de Felt (carte du monde réel hors ligne). Sources vendeurs, à revérifier avant de figer.

### Story 4.1: Carte importée

En tant qu'auteur,
Je veux importer l'image de ma carte,
Afin que mon monde apparaisse tel que je l'ai imaginé.

**Critères d'acceptation :**

**Étant donné** l'onglet Carte d'un Livre sans carte
**Quand** l'auteur l'ouvre
**Alors** un état vide avec l'éventail ambre propose d'importer une carte (UX-DR11)
**Et** les choix « Dessiner » et « Monde réel » s'ajoutent à cet écran quand les Stories 4.6 et 4.12 sont livrées

**Étant donné** un fichier PNG, JPEG, WebP ou SVG
**Quand** l'auteur l'importe
**Alors** la carte est stockée sur l'appareil dans le Livre et affichée sans aucun appel réseau (AD-11)
**Et** un SVG importé est nettoyé de tout script avant affichage

**Étant donné** une image très grande (jusqu'à 14 000 px ou 100 Mo, comme LegendKeeper)
**Quand** elle est importée
**Alors** elle est découpée en tuiles pour un zoom fluide et une mémoire maîtrisée sur téléphone
**Et** une image au-delà de la limite est refusée avec un message qui dit quoi faire (UX-DR17)

**Étant donné** une carte affichée
**Quand** l'auteur zoome et déplace l'image
**Alors** le geste fonctionne au toucher (pincement) et à la souris (molette, glisser)

### Story 4.2: Épingles et lieux

En tant qu'auteur,
Je veux poser des lieux sur ma carte,
Afin que je retrouve où se passe chaque chose.

**Critères d'acceptation :**

**Étant donné** une carte affichée
**Quand** l'auteur active « Poser un lieu » puis touche la carte
**Alors** il nomme le lieu et une épingle en losange apparaît (UX-DR12)
**Et** une fiche de lieu est créée (Story 2.8) avec un UUID, la position étant enregistrée en pourcentage de l'image

**Étant donné** une épingle
**Quand** l'auteur choisit son icône (parmi un jeu d'icônes au trait : ville, fort, port, ruine, forêt…) et sa catégorie
**Alors** l'épingle affiche cette icône et la catégorie sert de filtre
**Et** la catégorie est dite en texte, jamais par la couleur seule (UX-DR16)

**Étant donné** plusieurs épingles dont l'une est le lieu courant
**Quand** la carte est affichée
**Alors** le lieu courant est ambre avec halo et les autres sont discrets (UX-DR12)

**Étant donné** un lieu déplacé ou supprimé
**Quand** l'auteur confirme
**Alors** la fiche suit ; la suppression de l'épingle demande de garder ou non la fiche

**Étant donné** un lecteur d'écran (UX-DR16)
**Quand** il lit la carte
**Alors** une liste textuelle de tous les lieux est disponible

### Story 4.3: Fiche de lieu depuis l'épingle

En tant qu'auteur,
Je veux voir, en touchant un lieu, qui s'y trouve et ce qu'il y fait,
Afin que je ressente l'endroit au lieu d'ouvrir un formulaire.

**Critères d'acceptation :**

**Étant donné** une épingle
**Quand** l'auteur la touche
**Alors** une feuille basse monte avec un filet ambre fin : nom, description et personnages présents avec ce qu'ils y font (FR20, UX-DR5)
**Et** la carte zoome doucement sur le lieu (UX-DR15)

**Étant donné** « réduire les animations » activé
**Quand** l'auteur touche une épingle
**Alors** le zoom est remplacé par un simple changement d'état (UX-DR15)

**Étant donné** la feuille d'un lieu
**Quand** l'auteur ajoute un personnage présent et ce qu'il y fait
**Alors** la présence est enregistrée par identifiant de fiche (AD-4)
**Et** elle apparaît aussi sur la fiche du personnage

**Étant donné** la feuille ouverte
**Quand** l'auteur touche la carte ailleurs
**Alors** la feuille se ferme et le zoom revient

### Story 4.4: Cartes imbriquées

En tant qu'auteur,
Je veux qu'une épingle ouvre une carte plus détaillée,
Afin que je passe du continent à la ville puis à la taverne.

**Critères d'acceptation :**

**Étant donné** une épingle
**Quand** l'auteur lui associe une autre carte du Livre (importée ou dessinée)
**Alors** toucher l'épingle propose « Ouvrir la carte » en plus de la fiche
**Et** l'association est enregistrée par identifiant (AD-4)

**Étant donné** une carte ouverte depuis une épingle
**Quand** l'auteur veut revenir
**Alors** un fil d'Ariane (« Aurelys › Port-Cendre ») permet de remonter à chaque niveau
**Et** le nombre de niveaux n'est pas limité

**Étant donné** une carte supprimée
**Quand** des épingles y pointaient
**Alors** ces épingles perdent leur lien proprement, sans erreur

**Étant donné** une carte qui s'ouvre dans elle-même (boucle)
**Quand** l'auteur tente l'association
**Alors** elle est refusée avec un message clair

### Story 4.5: Calques et affichage par groupe

En tant qu'auteur,
Je veux afficher ou masquer des familles d'éléments sur ma carte,
Afin que je lise la politique, les routes ou mes secrets séparément.

**Critères d'acceptation :**

**Étant donné** une carte avec des épingles et des tracés
**Quand** l'auteur ouvre le panneau Calques
**Alors** il voit les groupes (lieux, routes, territoires, étiquettes) et peut afficher, masquer, renommer et réordonner chacun

**Étant donné** un groupe ou une épingle marqué « secret »
**Quand** l'auteur exporte l'image ou passe en mode présentation
**Alors** les éléments secrets sont exclus
**Et** un indicateur textuel les signale dans l'éditeur

**Étant donné** les choix d'affichage
**Quand** l'auteur ferme puis rouvre la carte
**Alors** ils sont conservés par carte

### Story 4.6: Pinceaux de terrain et annulation

En tant qu'auteur,
Je veux peindre mes terres, mers et forêts au pinceau,
Afin que je crée ma carte sans compétence de dessin.

**Critères d'acceptation :**

**Étant donné** une carte à dessiner sur navigateur
**Quand** l'auteur choisit un pinceau (mer, terre, montagne, forêt, désert, neige…)
**Alors** il peint avec une taille et une opacité réglables, avec des bords adoucis
**Et** une gomme retire la matière peinte

**Étant donné** un tracé
**Quand** l'auteur annule ou rétablit
**Alors** chaque geste est annulable et rétablissable, avec au moins 50 niveaux

**Étant donné** un dessin en cours
**Quand** l'app est fermée brutalement
**Alors** le dessin est conservé jusqu'au dernier tracé

**Étant donné** un téléphone
**Quand** l'auteur ouvre une carte dessinée
**Alors** il peut la consulter, zoomer et poser des épingles ; l'édition fine y est limitée au navigateur `[HYPOTHÈSE]`

**Étant donné** les pinceaux et textures
**Quand** ils sont rendus
**Alors** ils sont embarqués dans l'app, sans fond ni police externes (AD-11)

### Story 4.7: Tampons et symboles

En tant qu'auteur,
Je veux poser des montagnes, arbres, villes et bâtiments en tampons,
Afin que ma carte ait du relief et de la vie.

**Critères d'acceptation :**

**Étant donné** la bibliothèque de tampons
**Quand** l'auteur l'ouvre
**Alors** les tampons sont rangés par catégorie (relief, végétation, bâtiments, marques) avec une recherche
**Et** chaque tampon peut être placé, déplacé, redimensionné, pivoté et supprimé

**Étant donné** un tampon posé
**Quand** l'auteur le place « devant » ou « derrière » une autre couche
**Alors** l'ordre est respecté et conservé

**Étant donné** un pinceau de relief ou de forêt
**Quand** l'auteur peint
**Alors** des tampons sont semés automatiquement le long du tracé, avec variation légère de taille

**Étant donné** le jeu de tampons
**Quand** il est livré
**Alors** il est d'une licence qui permet l'usage commercial et l'export de la carte par l'auteur `[HYPOTHÈSE : jeu à créer ou acquérir, voir questions ouvertes]`

### Story 4.8: Chemins et étiquettes courbes

En tant qu'auteur,
Je veux tracer fleuves, routes et frontières et nommer les lieux le long d'une courbe,
Afin que ma carte se lise comme une vraie carte.

**Critères d'acceptation :**

**Étant donné** l'outil Chemin
**Quand** l'auteur pose des points
**Alors** un tracé lissé avec de légères irrégularités naturelles est créé, avec style (fleuve, route, sentier, frontière) et épaisseur réglables

**Étant donné** un chemin existant
**Quand** l'auteur l'édite
**Alors** il peut déplacer, ajouter ou supprimer des points, ou le supprimer entièrement

**Étant donné** l'outil Étiquette
**Quand** l'auteur nomme une côte, un fleuve ou une région
**Alors** le texte suit la courbe choisie, avec police et taille réglables parmi les polices embarquées

**Étant donné** un texte long sur une courbe courte
**Quand** il déborde
**Alors** la taille est réduite automatiquement jusqu'à un minimum lisible, avec un avertissement si elle reste trop petite

### Story 4.9: Brouillard de carte

En tant qu'auteur,
Je veux voiler des zones et les révéler quand l'histoire les atteint,
Afin que mon lecteur ou mes joueurs découvrent le monde à mon rythme.

**Critères d'acceptation :**

**Étant donné** une carte avec le brouillard activé
**Quand** elle est affichée
**Alors** toute la carte est voilée sauf les zones révélées ; les épingles et tracés sous le voile sont cachés

**Étant donné** le brouillard actif
**Quand** l'auteur révèle une zone au pinceau ou en polygone
**Alors** la zone devient visible et la révélation est enregistrée
**Et** il peut aussi re-voiler

**Étant donné** un style de brouillard (nuage, parchemin, noir)
**Quand** l'auteur en choisit un
**Alors** il est appliqué à la carte

**Étant donné** le brouillard désactivé
**Quand** l'auteur affiche la carte
**Alors** tout est visible, et le choix est enregistré par Livre

### Story 4.10: Territoires et relations entre factions

En tant qu'auteur,
Je veux dessiner des régions et dire qui contrôle quoi,
Afin que je comprenne la géopolitique de mon monde.

**Critères d'acceptation :**

**Étant donné** des fiches de faction (Story 2.8) et une carte
**Quand** l'auteur trace une région en polygone et l'assigne à une faction
**Alors** la région est affichée, nommée en texte, et reliée à la faction par identifiant (AD-4)

**Étant donné** deux factions
**Quand** l'auteur définit leur relation (alliance, neutre, guerre)
**Alors** elle est enregistrée et montrée en texte et en couleur, jamais en couleur seule (UX-DR16)

**Étant donné** une faction supprimée
**Quand** l'auteur confirme
**Alors** ses régions et relations sont retirées proprement

### Story 4.11: Export de la carte en image

En tant qu'auteur,
Je veux exporter ma carte en image,
Afin que je l'utilise dans mon livre, mon site ou ma table de jeu.

**Critères d'acceptation :**

**Étant donné** une carte
**Quand** l'auteur choisit « Exporter l'image »
**Alors** il choisit PNG, une résolution parmi plusieurs, et peut exclure les étiquettes, la grille ou les éléments secrets
**Et** l'export s'effectue entièrement sur l'appareil

**Étant donné** un export avec fond transparent
**Quand** il est produit
**Alors** le fond est bien transparent

**Étant donné** une carte dépassant la mémoire disponible à la résolution demandée
**Quand** l'auteur lance l'export
**Alors** un message propose une résolution plus basse, sans planter

### Story 4.12: Carte du monde réel hors ligne `[HYPOTHÈSE]`

En tant qu'auteur d'un récit situé dans le monde réel,
Je veux m'appuyer sur une vraie carte pour y poser mes lieux,
Afin que mes personnages évoluent dans un cadre géographique exact.

**Critères d'acceptation :**

**Étant donné** l'état vide de l'onglet Carte
**Quand** l'auteur choisit « Monde réel » puis une région (pays, ville)
**Alors** un fond vectoriel (PMTiles) de cette région est téléchargé une fois puis stocké sur l'appareil, et la carte fonctionne ensuite hors ligne
**Et** le téléchargement est annoncé avec sa taille avant de commencer

**Étant donné** une carte du monde réel
**Quand** l'auteur pose des épingles
**Alors** elles se comportent comme sur une carte imaginaire (fiche de lieu, personnages présents, calques), avec en plus des coordonnées enregistrées

**Étant donné** la recherche d'un lieu réel
**Quand** l'auteur tape un nom
**Alors** la recherche s'effectue sur les données locales, sans envoyer le texte à un service externe (AD-6, AD-11)

**Étant donné** le fond de carte
**Quand** il est affiché
**Alors** la mention de la source des données (OpenStreetMap) est visible, selon sa licence

### Story 4.13: Carte animée et avancée du monde `[HYPOTHÈSE]`

En tant qu'auteur,
Je veux voir ma carte évoluer dans le temps de mon histoire,
Afin que je suive l'avancée de mon monde (déplacements, territoires, événements).

**Critères d'acceptation :**

**Étant donné** une carte avec des lieux et des factions
**Quand** l'auteur avance ou recule dans le temps du monde
**Alors** les éléments datés (déplacements, territoires, événements) apparaissent, changent ou disparaissent (FR43)

**Étant donné** l'animation
**Quand** elle se joue
**Alors** elle est douce et peut être désactivée ou réduite (accessibilité, UX-DR16)

**Étant donné** la définition de « temps réel » encore ouverte (PRD §11, question 9)
**Quand** cette story est préparée
**Alors** la définition (calendrier du monde ou frise temporelle) est tranchée avant tout développement

## Epic 5: Mon univers m'appartient

L'auteur exporte et réimporte son livre (archive, formats courants) et importe ses propres fichiers et fiches.

### Story 5.1: Export d'archive

En tant qu'auteur,
Je veux exporter tout mon Livre dans un seul fichier,
Afin que je le sauvegarde ou le déplace quand je veux.

**Critères d'acceptation :**

**Étant donné** un Livre
**Quand** l'auteur choisit « Exporter l'archive »
**Alors** un fichier unique est produit sur l'appareil, au format ouvert et documenté (AD-9), contenant chapitres, fiches, lieux, intrigues, liens, notes, cartes et assets
**Et** aucune donnée n'est envoyée hors de l'appareil

**Étant donné** l'export terminé
**Quand** l'auteur ouvre l'archive avec un outil standard (décompression)
**Alors** la structure est lisible : métadonnées JSON, textes en Markdown, assets en fichiers d'origine

**Étant donné** un abonnement expiré ou jamais souscrit
**Quand** l'auteur exporte
**Alors** l'export fonctionne (FR40, AD-9)

### Story 5.2: Import d'archive

En tant qu'auteur,
Je veux réimporter une archive Moonbook,
Afin que je retrouve un Livre sur un nouvel appareil ou après une perte.

**Critères d'acceptation :**

**Étant donné** une archive produite par la Story 5.1
**Quand** l'auteur l'importe
**Alors** le Livre est recréé à l'identique (textes, fiches, liens, carte, assets, identifiants)
**Et** un test automatique vérifie l'aller-retour export → import sans différence

**Étant donné** un Livre portant déjà le même identifiant
**Quand** l'auteur importe
**Alors** il choisit entre remplacer, garder les deux (nouvel identifiant) ou annuler

**Étant donné** une archive corrompue ou d'une version plus récente
**Quand** l'import échoue
**Alors** un message dit pourquoi et rien n'est modifié

### Story 5.3: Export Markdown, DOCX et EPUB

En tant qu'auteur,
Je veux exporter mon texte dans des formats courants,
Afin que je le lise ou le publie ailleurs.

**Critères d'acceptation :**

**Étant donné** un Livre avec plusieurs chapitres
**Quand** l'auteur choisit Markdown, DOCX ou EPUB
**Alors** un fichier est produit sur l'appareil avec les chapitres dans l'ordre et leurs titres
**Et** le DOCX s'ouvre sans erreur dans Word et LibreOffice, l'EPUB passe un contrôle EPUB standard

**Étant donné** un chapitre avec mise en forme (gras, italique, titres, listes)
**Quand** il est exporté
**Alors** la mise en forme est conservée dans les trois formats

**Étant donné** un Livre sans texte
**Quand** l'auteur lance l'export
**Alors** un message clair indique qu'il n'y a rien à exporter

### Story 5.4: Import de documents de texte

En tant qu'auteur,
Je veux importer mes anciens textes,
Afin que je continue dans Moonbook sans tout recopier.

**Critères d'acceptation :**

**Étant donné** un fichier DOCX, ODT, RTF, TXT, Markdown ou EPUB
**Quand** l'auteur l'importe
**Alors** un ou plusieurs chapitres sont créés, découpés sur les titres quand il y en a, avec gras, italique et titres conservés
**Et** l'import s'effectue sur l'appareil

**Étant donné** un fichier non pris en charge ou illisible
**Quand** l'auteur l'importe
**Alors** un message dit ce qui n'a pas marché ; le Livre n'est pas modifié

**Étant donné** un PDF
**Quand** l'auteur l'ajoute
**Alors** il est stocké comme document de consultation, non modifiable

### Story 5.5: Import d'images, polices et assets

En tant qu'auteur,
Je veux ajouter mes images et polices au Livre,
Afin que mes fiches, cartes et aperçus soient les miens.

**Critères d'acceptation :**

**Étant donné** un fichier PNG, JPEG, WebP, SVG ou HEIC
**Quand** l'auteur l'ajoute à une fiche ou au Livre
**Alors** l'image est stockée dans le Livre et affichée ; un SVG est nettoyé de tout script

**Étant donné** une police TTF, OTF ou WOFF2
**Quand** l'auteur l'ajoute
**Alors** elle devient disponible pour l'aperçu de page et l'export PDF de ce Livre

**Étant donné** une image très grande
**Quand** elle est ajoutée
**Alors** une version réduite sert à l'affichage et l'original est conservé

### Story 5.6: Import de fiches

En tant qu'auteur,
Je veux importer mes fiches de personnage existantes,
Afin que je ne les recrée pas à la main.

**Critères d'acceptation :**

**Étant donné** un fichier JSON, CSV ou texte
**Quand** l'auteur l'importe
**Alors** un écran lui permet d'associer chaque colonne ou clé à un champ de fiche, avant de valider
**Et** un aperçu des fiches à créer est affiché

**Étant donné** une fiche importée
**Quand** un nom existe déjà
**Alors** l'auteur choisit de fusionner, de garder les deux ou d'ignorer

**Étant donné** une image comme fiche
**Quand** l'auteur l'importe
**Alors** elle est attachée à une fiche existante ou nouvelle, sans lecture automatique du contenu (AD-6)

**Étant donné** un fichier invalide
**Quand** l'import échoue
**Alors** un message dit à quelle ligne et rien n'est créé

## Epic 6: Sur mon téléphone (après le MVP)

> Après le MVP (décision du 2026-12-17). Stories déjà terminées, non livrées au lancement.

L'auteur installe l'app iOS et Android, utilise le widget note rapide et la dictée.

### Story 6.1: Application iOS et Android

En tant qu'auteur,
Je veux installer Moonbook sur mon téléphone,
Afin que j'écrive partout, hors ligne.

**Critères d'acceptation :**

**Étant donné** l'app web des Epics 1 à 5
**Quand** elle est emballée avec Capacitor (AD-2)
**Alors** elle se construit pour iOS et Android depuis le monorepo et s'installe sur un appareil réel
**Et** le stockage local (Dexie, Yjs) persiste après fermeture et redémarrage de l'appareil

**Étant donné** l'éditeur Tiptap dans la WebView de Capacitor
**Quand** l'auteur écrit avec le clavier du téléphone, la dictée système et la correction automatique
**Alors** aucun texte n'est perdu ni dupliqué
**Et** ce test est exécuté sur un appareil iOS et un appareil Android réels avant de valider la story

**Étant donné** un téléphone avec encoche et barre de gestes
**Quand** l'app s'affiche
**Alors** les zones sûres sont respectées et le clavier ne masque jamais la ligne en cours

**Étant donné** les fichiers générés (PDF, archive, image)
**Quand** l'auteur exporte
**Alors** la feuille de partage du système s'ouvre pour enregistrer ou envoyer le fichier

**Étant donné** la CI
**Quand** une version est taguée
**Alors** un build iOS (TestFlight) et un build Android (piste interne) sont produits par Fastlane, sans secret en clair (AD-12, AD-13)

### Story 6.2: Ouverture directe en note rapide

En tant qu'auteur,
Je veux ouvrir l'app directement sur une note,
Afin que je capture une idée en moins de 5 secondes.

**Critères d'acceptation :**

**Étant donné** un appareil réel
**Quand** l'auteur lance l'app à froid avec l'option « Ouvrir sur une note »
**Alors** le clavier est ouvert dans une note vide en 5 secondes ou moins, mesuré sur un appareil d'entrée de gamme (NFR2)

**Étant donné** plusieurs Livres
**Quand** la note est enregistrée
**Alors** elle va dans la Boîte de réception du dernier Livre ouvert

**Étant donné** l'option désactivée
**Quand** l'auteur lance l'app
**Alors** l'Accueil s'affiche comme d'habitude

### Story 6.3: Widget « note rapide »

En tant qu'auteur,
Je veux un widget sur mon écran d'accueil,
Afin que je note une idée sans ouvrir Moonbook.

**Critères d'acceptation :**

**Étant donné** iOS ou Android
**Quand** l'auteur ajoute le widget Moonbook
**Alors** il affiche un seul bouton « Note rapide » au style de l'app (surface sombre, accent ambre) (UX-DR1)

**Étant donné** le widget
**Quand** l'auteur le touche
**Alors** l'app s'ouvre sur une note vide, clavier ouvert (Story 6.2)

**Étant donné** un widget qui accepte la saisie directe (Android)
**Quand** l'auteur saisit un texte dans le widget
**Alors** la note est stockée localement puis ajoutée à la Boîte de réception à la prochaine ouverture, sans perte
**Et** sur iOS, où la saisie directe n'est pas possible dans un widget, le bouton ouvre l'app `[HYPOTHÈSE]`

**Étant donné** le code natif du widget
**Quand** il est écrit
**Alors** il se limite à l'affichage et au transfert d'une note, sans logique métier (AD-2)

### Story 6.4: Dictée vocale

En tant qu'auteur,
Je veux dicter une note ou un passage,
Afin que je capture une idée quand mes mains sont occupées.

**Critères d'acceptation :**

**Étant donné** la Note rapide ou l'éditeur
**Quand** l'auteur touche le micro
**Alors** la reconnaissance vocale du système démarre et le texte apparaît à l'endroit du curseur

**Étant donné** un appareil qui permet la reconnaissance sur l'appareil
**Quand** la dictée est lancée
**Alors** elle utilise ce mode ; sinon un message prévient que le service du système peut envoyer l'audio à son fournisseur, avec le choix d'annuler (AD-6, NFR4)
**Et** Moonbook n'envoie ni audio ni texte à un service qui lui appartient

**Étant donné** la permission du micro refusée
**Quand** l'auteur touche le micro
**Alors** un message explique comment l'autoriser, sans bloquer l'écriture au clavier

**Étant donné** la langue de l'interface (Story 1.4)
**Quand** la dictée démarre
**Alors** elle utilise cette langue, modifiable dans les réglages

## Epic 7: Mes appareils synchronisés

L'auteur se connecte (Google, Apple) et retrouve son livre sur tous ses appareils. Contient l'infra Azure, Terraform et CI/CD.

### Story 7.1: Infrastructure de base sur Azure (dev)

En tant que DevOps,
Je veux une infrastructure décrite en code et déployée par la CI,
Afin que chaque environnement soit reproductible et sans secret en clair.

**Critères d'acceptation :**

**Étant donné** le dossier `infra/` (Terraform)
**Quand** `terraform apply` s'exécute pour l'environnement dev
**Alors** il crée un groupe de ressources, un Azure Container Apps Environment, un registre de conteneurs, un Key Vault, Application Insights et un compte de stockage pour l'état distant (AD-7, AD-13)
**Et** l'état Terraform est distant et verrouillé

**Étant donné** la CI GitHub Actions
**Quand** elle se connecte à Azure
**Alors** elle utilise OIDC avec une identité fédérée, sans secret de longue durée (AD-12)

**Étant donné** les environnements dev, staging et prod
**Quand** on les définit
**Alors** ils partagent les mêmes modules Terraform avec des variables propres, et la prod exige une approbation manuelle
**Et** `terraform plan` s'exécute sur chaque pull request et le résultat est visible

**Étant donné** une revue de l'infrastructure
**Quand** l'agent `infra-reviewer` examine le code Terraform
**Alors** aucun secret en dur, aucune ressource publique inutile et des étiquettes de coût sont constatés

### Story 7.2: Base de données et sauvegardes

En tant que DevOps,
Je veux une base Postgres sauvegardée et restaurable,
Afin qu'aucune donnée d'auteur ne soit perdue.

**Critères d'acceptation :**

**Étant donné** l'environnement dev
**Quand** la base est créée
**Alors** Postgres Flexible Server est déployé en réseau privé, chiffré au repos, accessible uniquement par identité managée (AD-13)
**Et** le coût mensuel estimé est noté dans le README d'infra avant de passer à staging

**Étant donné** les sauvegardes automatiques
**Quand** une restauration à un instant donné est lancée
**Alors** une base de test est recréée, et un script de vérification confirme que les données y sont
**Et** cette restauration est documentée et testée avant la mise en production

**Étant donné** une migration de schéma
**Quand** la CI la lance
**Alors** elle s'applique à dev puis staging avant prod, et peut être annulée

### Story 7.3: API et connexion OAuth

En tant qu'auteur,
Je veux me connecter avec Google ou Apple,
Afin que je retrouve mon compte sur tous mes appareils.

**Critères d'acceptation :**

**Étant donné** Microsoft Entra External ID configuré en Terraform (AD-8)
**Quand** l'auteur touche « Se connecter » dans les réglages
**Alors** il choisit Google ou Apple et revient dans l'app connecté, via OAuth 2.0 / OIDC avec PKCE
**Et** l'app reste entièrement utilisable sans connexion (FR26)

**Étant donné** l'API TypeScript sans état dans Container Apps
**Quand** une requête arrive avec un jeton
**Alors** elle valide signature, audience et expiration, et refuse sinon avec un code 401
**Et** les jetons ne sont jamais écrits dans les journaux

**Étant donné** Google non pris en charge par Entra External ID
**Quand** le test d'intégration échoue
**Alors** le repli (Keycloak ou Zitadel) est évalué et la décision est consignée avant de poursuivre `[HYPOTHÈSE : à vérifier]`

**Étant donné** un jeton expiré
**Quand** l'app est ouverte hors ligne
**Alors** l'écriture locale continue et la reconnexion se fait au retour du réseau, sans perte

### Story 7.4: Synchronisation des fiches, notes et intrigues

En tant qu'auteur,
Je veux retrouver mes fiches et notes sur mes autres appareils,
Afin que je continue où que je sois.

**Critères d'acceptation :**

**Étant donné** un auteur connecté sur deux appareils
**Quand** il crée ou modifie une fiche, une note ou une intrigue sur le premier
**Alors** le second la reçoit au retour du réseau, avec les identifiants UUID conservés (AD-4)

**Étant donné** des modifications faites hors ligne
**Quand** le réseau revient
**Alors** elles sont envoyées dans l'ordre sans perte, et les enregistrements restent intacts

**Étant donné** une même fiche modifiée sur deux appareils
**Quand** la synchro la reçoit
**Alors** la dernière modification gagne champ par champ, et aucune fiche n'est supprimée à tort

**Étant donné** les données stockées
**Quand** elles transitent
**Alors** elles sont chiffrées en transit et au repos (NFR4)
**Et** aucun contenu d'auteur n'apparaît dans les journaux ni la télémétrie

### Story 7.5: Synchronisation du texte des chapitres (Yjs)

En tant qu'auteur,
Je veux que mes chapitres soient identiques sur tous mes appareils,
Afin que je ne perde jamais une phrase.

**Critères d'acceptation :**

**Étant donné** le serveur Yjs (Hocuspocus) déployé dans Container Apps (AD-7)
**Quand** l'auteur écrit sur un appareil
**Alors** le document est synchronisé par WebSocket vers le second appareil en quelques secondes
**Et** le serveur persiste les documents dans Postgres

**Étant donné** un appareil hors ligne pendant l'écriture
**Quand** le réseau revient
**Alors** les modifications se fusionnent sans perte ni doublon

**Étant donné** une connexion WebSocket coupée
**Quand** l'app est active
**Alors** elle se reconnecte avec attente progressive et affiche « Enregistré sur cet appareil » entre-temps (UX-DR17)

**Étant donné** le test de charge
**Quand** 50 documents sont ouverts simultanément
**Alors** le serveur reste sous un seuil de latence défini avant mise en production `[HYPOTHÈSE : seuil à fixer]`

### Story 7.6: Synchronisation des assets et des cartes

En tant qu'auteur,
Je veux que mes images, polices et cartes me suivent sur mes appareils,
Afin que mon univers soit complet partout.

**Critères d'acceptation :**

**Étant donné** des assets stockés sur l'appareil
**Quand** l'auteur est connecté
**Alors** ils sont envoyés vers un stockage objet privé, chiffré, accessible par liens courts signés

**Étant donné** un second appareil
**Quand** il se synchronise
**Alors** les assets sont récupérés à la demande, les plus récents d'abord

**Étant donné** une carte tuilée (Story 4.1)
**Quand** elle est synchronisée
**Alors** les tuiles sont transférées sans régénération côté serveur

**Étant donné** les quotas du palier de l'auteur (Epic 9)
**Quand** ils ne sont pas encore définis
**Alors** aucune limite n'est appliquée par cette story

### Story 7.7: Suppression du compte

En tant qu'auteur,
Je veux supprimer mon compte et mes données serveur,
Afin que je garde le contrôle de ma vie privée.

**Critères d'acceptation :**

**Étant donné** les réglages
**Quand** l'auteur choisit « Supprimer mon compte » et confirme en saisissant son adresse
**Alors** tout ce qui le concerne est effacé du serveur (base, documents, stockage objet, identité) en 30 jours maximum (RGPD)
**Et** ses données locales restent intactes sur ses appareils

**Étant donné** la suppression demandée
**Quand** elle est en cours
**Alors** l'app propose d'abord d'exporter une archive (Story 5.1)

**Étant donné** un auteur supprimé
**Quand** il se reconnecte avec la même identité
**Alors** il repart d'un compte vide

### Story 7.8: Supervision et alertes

En tant que DevOps,
Je veux voir l'état du service et être alerté,
Afin que je corrige avant que les auteurs le remarquent.

**Critères d'acceptation :**

**Étant donné** l'API et le serveur Yjs
**Quand** ils tournent
**Alors** OpenTelemetry envoie traces et métriques à Application Insights, sans aucun texte d'auteur (AD-13, NFR4)

**Étant donné** des alertes
**Quand** le taux d'erreur, la latence ou l'espace de la base dépassent un seuil
**Alors** une alerte est envoyée à une adresse définie en variable

**Étant donné** un déploiement raté
**Quand** la vérification de santé échoue
**Alors** la CI annule et revient à la révision précédente

## Epic 8: Écrire à plusieurs (après le MVP)

> Après le MVP (pitch du 2026-12-17). Les stories sont déjà terminées ; la décision porte sur le moment de les exposer aux utilisateurs.

L'auteur invite un collaborateur et écrit avec lui sans perdre de texte.

### Story 8.1: Inviter un collaborateur

En tant qu'auteur propriétaire d'un Livre,
Je veux inviter une personne par lien ou adresse,
Afin que nous écrivions ensemble.

**Critères d'acceptation :**

**Étant donné** un Livre synchronisé et un auteur connecté (Epic 7)
**Quand** il choisit « Inviter » et saisit une adresse ou génère un lien
**Alors** une invitation à usage unique, valable 7 jours, est créée
**Et** un Livre non synchronisé propose d'abord d'activer la synchro

**Étant donné** une invitation reçue
**Quand** l'invité l'ouvre sans compte
**Alors** il est invité à se connecter (Google ou Apple) avant d'accéder au Livre (FR34)

**Étant donné** une invitation expirée ou déjà utilisée
**Quand** elle est ouverte
**Alors** un message l'indique et propose de demander un nouveau lien

**Étant donné** une invitation
**Quand** elle est créée
**Alors** seul le propriétaire peut l'annuler, et l'API vérifie le droit au niveau du Livre (AD-5)

### Story 8.2: Droits et retrait d'un collaborateur

En tant que propriétaire,
Je veux choisir ce que chaque personne peut faire et retirer quelqu'un,
Afin que je garde la maîtrise de mon Livre.

**Critères d'acceptation :**

**Étant donné** un collaborateur
**Quand** le propriétaire règle son rôle
**Alors** il choisit entre « Lecture » et « Écriture » ; seul le propriétaire peut supprimer le Livre (FR36)

**Étant donné** un collaborateur retiré
**Quand** il ouvre l'app
**Alors** le Livre disparaît de sa Bibliothèque et ses accès serveur sont révoqués immédiatement
**Et** son texte déjà écrit reste dans le Livre

**Étant donné** un collaborateur en lecture
**Quand** il tente d'écrire
**Alors** l'éditeur est en lecture seule, avec la raison en texte

**Étant donné** chaque requête
**Quand** elle arrive à l'API ou au serveur Yjs
**Alors** le rôle est revérifié côté serveur, jamais seulement dans l'app

### Story 8.3: Édition partagée avec présence

En tant que collaborateur,
Je veux écrire dans le même chapitre qu'un autre sans écraser son texte,
Afin que nous avancions en même temps.

**Critères d'acceptation :**

**Étant donné** deux personnes dans le même chapitre
**Quand** elles écrivent
**Alors** les deux textes sont fusionnés par Yjs, sans perte ni doublon (FR35)
**Et** le curseur et le nom de l'autre sont visibles en couleur et en étiquette

**Étant donné** une des deux personnes hors ligne
**Quand** elle revient en ligne
**Alors** ses modifications se fusionnent avec celles de l'autre

**Étant donné** la présence
**Quand** l'auteur ouvre le mode concentration
**Alors** les curseurs des autres sont masqués

**Étant donné** les indicateurs de présence
**Quand** ils sont affichés
**Alors** ils ne reposent pas sur la couleur seule (UX-DR16)

### Story 8.4: Partage des fiches, notes et cartes

En tant que collaborateur,
Je veux voir et modifier les fiches et cartes du Livre,
Afin que nous gardions le même univers.

**Critères d'acceptation :**

**Étant donné** un Livre partagé
**Quand** un collaborateur en écriture modifie une fiche, une intrigue, un lien ou une épingle
**Alors** les autres le voient au retour du réseau

**Étant donné** la Boîte de réception
**Quand** un collaborateur y écrit une note
**Alors** la note est marquée de son nom et rangeable par tous

**Étant donné** un élément marqué « secret » (Story 4.5)
**Quand** un collaborateur en lecture ouvre la carte
**Alors** il ne le voit pas, et il n'est même pas transmis à son appareil

### Story 8.5: Résolution de conflits

En tant qu'auteur,
Je veux être prévenu si deux versions s'opposent,
Afin que je choisisse laquelle garder.

**Critères d'acceptation :**

**Étant donné** une même fiche, un même champ ou une même intrigue modifiés sur deux appareils ou par deux personnes
**Quand** la synchro détecte le conflit
**Alors** les deux versions sont gardées et un message discret propose de choisir l'une, l'autre ou de les fusionner (FR37, UX-DR17)
**Et** aucune version n'est supprimée avant le choix

**Étant donné** le choix de l'auteur
**Quand** il valide
**Alors** la version retenue s'applique partout et l'autre reste dans l'historique du champ pendant 30 jours

**Étant donné** le texte d'un chapitre
**Quand** deux personnes écrivent en même temps
**Alors** aucun conflit n'est affiché (fusion automatique, Story 8.3)

### Story 8.6: Historique des versions d'un chapitre

En tant qu'auteur,
Je veux revenir à une version précédente d'un chapitre,
Afin qu'une erreur à plusieurs ne détruise rien.

**Critères d'acceptation :**

**Étant donné** un chapitre partagé
**Quand** l'auteur ouvre l'historique
**Alors** il voit des instantanés datés avec le nom de l'auteur de la dernière modification

**Étant donné** un instantané
**Quand** l'auteur le restaure
**Alors** il devient une nouvelle version, sans effacer l'historique existant

**Étant donné** l'historique
**Quand** il est stocké
**Alors** il suit les mêmes règles de confidentialité que le texte (aucune copie dans les journaux)

## Epic 9: Abonnement et lancement

L'auteur profite de l'essai de 14 jours puis choisit un palier ; lecture et export restent garantis ; l'app est publiée sur les stores.

### Story 9.1: Définition des paliers et des droits

En tant que propriétaire du produit,
Je veux fixer ce que contient chaque palier,
Afin que le code applique des règles claires.

**Critères d'acceptation :**

**Étant donné** les paliers « Jeunes écrivains » et « Écrivains expérimentés » (FR39)
**Quand** les limites sont décidées avec Paulo
**Alors** un tableau écrit fixe pour chaque palier : prix, nombre de Livres, stockage, collaborateurs, cartes, et ce que permet l'offre après l'essai
**Et** ce tableau est ajouté au PRD, les valeurs étant sinon marquées `[HYPOTHÈSE]`

**Étant donné** le tableau validé
**Quand** il est implémenté
**Alors** les droits sont lus depuis une configuration unique côté serveur, pas dispersés dans l'app

**Étant donné** une limite atteinte
**Quand** l'auteur essaie de la dépasser
**Alors** un message calme dit ce qui est possible, sans fenêtre pendant l'écriture (UX-DR19)

### Story 9.2: Essai de 14 jours

En tant que nouvel auteur,
Je veux essayer toutes les fonctions pendant 14 jours sans carte bancaire,
Afin que je décide en connaissance de cause.

**Critères d'acceptation :**

**Étant donné** un auteur connecté pour la première fois
**Quand** son compte est créé
**Alors** un essai de 14 jours démarre automatiquement, sans moyen de paiement demandé (FR38)
**Et** l'état de l'essai n'apparaît que dans les réglages et sur l'Accueil sous forme d'une ligne discrète (UX-DR19)

**Étant donné** l'essai
**Quand** il reste 3 jours
**Alors** une ligne sur l'Accueil le dit, une seule fois par jour, sans bloquer l'écriture

**Étant donné** un auteur qui se reconnecte avec la même identité
**Quand** il a déjà consommé son essai
**Alors** un second essai n'est pas accordé

**Étant donné** l'app utilisée sans compte
**Quand** l'auteur écrit
**Alors** aucune limite de temps ne s'applique aux fonctions locales (FR26)

### Story 9.3: Souscription par abonnement

En tant qu'auteur,
Je veux m'abonner à un palier depuis mon téléphone ou mon navigateur,
Afin que je continue à synchroniser et collaborer.

**Critères d'acceptation :**

**Étant donné** un auteur connecté
**Quand** il choisit un palier
**Alors** le paiement passe par l'achat intégré d'Apple ou de Google sur mobile, et par un prestataire de paiement sur navigateur (carte, aucune donnée bancaire stockée chez Moonbook) `[HYPOTHÈSE : prestataire à choisir]`

**Étant donné** un paiement réussi
**Quand** le serveur le confirme (webhook vérifié par signature)
**Alors** le palier est actif sur tous les appareils de l'auteur en moins d'une minute
**Et** l'événement est traité une seule fois, même reçu deux fois

**Étant donné** un paiement échoué ou annulé
**Quand** l'auteur revient dans l'app
**Alors** un message l'explique et l'état du palier est inchangé

**Étant donné** les clés du prestataire
**Quand** elles sont utilisées
**Alors** elles sont lues depuis Key Vault, jamais dans le code (AD-13)

### Story 9.4: Gérer, changer ou arrêter son abonnement

En tant qu'auteur,
Je veux changer de palier ou arrêter mon abonnement sans obstacle,
Afin que je ne me sente jamais piégé.

**Critères d'acceptation :**

**Étant donné** les réglages
**Quand** l'auteur ouvre « Mon abonnement »
**Alors** il voit palier, prix, date de renouvellement, et peut changer ou résilier en deux taps, ou via la page du store concerné

**Étant donné** une résiliation
**Quand** elle est confirmée
**Alors** l'accès payant reste actif jusqu'à la fin de la période payée

**Étant donné** les factures
**Quand** l'auteur les demande
**Alors** il peut les télécharger

### Story 9.5: Aucune prise d'otage des données

En tant qu'auteur dont l'abonnement a pris fin,
Je veux continuer à lire et exporter tout mon travail,
Afin que mes histoires m'appartiennent toujours.

**Critères d'acceptation :**

**Étant donné** un abonnement expiré ou un essai terminé
**Quand** l'auteur ouvre l'app
**Alors** tout son contenu reste lisible et exportable (archive, PDF, Markdown, DOCX, EPUB) (FR40, AD-9)
**Et** l'écriture locale sur l'appareil reste possible dans les limites de l'offre gratuite `[HYPOTHÈSE : à définir en 9.1]`

**Étant donné** les fonctions payantes (synchro, collaboration)
**Quand** elles ne sont plus disponibles
**Alors** l'app le dit en texte clair sans fenêtre bloquante, et la synchro s'arrête sans rien supprimer

**Étant donné** un test automatique
**Quand** le palier d'un compte est forcé à « expiré »
**Alors** la lecture et chaque export réussissent

**Étant donné** un auteur qui se réabonne
**Quand** il se synchronise
**Alors** ses données locales et serveur sont rapprochées sans perte

### Story 9.6: Conformité, confidentialité et pages légales

En tant qu'auteur,
Je veux comprendre ce que Moonbook fait de mes données,
Afin que je lui fasse confiance.

**Critères d'acceptation :**

**Étant donné** les réglages
**Quand** l'auteur ouvre « Confidentialité »
**Alors** une page en langage simple décrit les données collectées, leur lieu (région Azure choisie en Europe), leur durée et ses droits RGPD

**Étant donné** les stores
**Quand** l'app est soumise
**Alors** la politique de confidentialité, les étiquettes de données (Apple « Privacy Nutrition Labels », Google « Data safety ») et les conditions d'utilisation sont publiées et cohérentes avec le code
**Et** la suppression du compte est accessible dans l'app (exigence des stores, Story 7.7)

**Étant donné** la télémétrie
**Quand** elle est inspectée
**Alors** elle ne contient aucun texte d'auteur, et un consentement est demandé si elle n'est pas strictement nécessaire (NFR4)

### Story 9.7: Publication sur l'App Store et Google Play (après le MVP)

> Reportée après le MVP : pas d'application mobile au lancement.

En tant que propriétaire du produit,
Je veux publier l'app sur les stores,
Afin que le public puisse l'installer.

**Critères d'acceptation :**

**Étant donné** les comptes développeur Apple et Google
**Quand** ils sont ouverts
**Alors** les identifiants, icônes, captures d'écran FR et EN et descriptions sont préparés dans le dépôt, sans secret en clair

**Étant donné** une version candidate
**Quand** elle est testée sur TestFlight et la piste interne Google
**Alors** les parcours de 1.5 à 7.7 sont exécutés sur au moins un appareil iOS et un Android réels, avec leur résultat consigné

**Étant donné** la soumission
**Quand** Apple ou Google la refuse
**Alors** le motif est consigné et corrigé avant une nouvelle soumission

**Étant donné** la version de lancement
**Quand** elle est publiée
**Alors** elle l'est de façon progressive (pourcentage croissant) avec possibilité de l'arrêter

### Story 9.8: Lancement du site et de l'application web

En tant qu'auteur,
Je veux ouvrir Moonbook dans mon navigateur,
Afin que j'écrive sans rien installer.

**Critères d'acceptation :**

**Étant donné** l'application web
**Quand** elle est déployée en production
**Alors** elle est servie en HTTPS avec en-têtes de sécurité (CSP, HSTS), sur un domaine défini en variable, et s'installe comme PWA

**Étant donné** le domaine et la CI
**Quand** une version est publiée
**Alors** elle passe dev, staging puis prod avec approbation manuelle pour la prod (Story 7.1)
**Et** un contrôle de santé et un retour arrière automatique sont actifs

**Étant donné** une page d'accueil publique
**Quand** un visiteur l'ouvre
**Alors** elle présente le produit en une phrase, le design Art déco retenu, et mène à l'app ; aucun script de suivi tiers n'est chargé

## Epic 10: IA optionnelle avec sa propre clé

L'auteur qui le souhaite active l'IA avec sa clé API pour générer une carte ou des personnages. Elle est désactivée par défaut, n'envoie que le strict nécessaire et ne change rien pour ceux qui ne l'activent pas.
**FR couvertes :** FR30, FR44

### Story 10.1: Réglage d'activation et garde-fous

En tant qu'auteur,
Je veux décider si l'IA est active et savoir ce qui part,
Afin que rien ne soit envoyé sans mon accord.

**Critères d'acceptation :**

**Étant donné** une installation neuve
**Quand** l'auteur utilise l'app
**Alors** l'IA est désactivée et aucune requête vers un fournisseur d'IA n'est émise (FR30)
**Et** un test automatique le vérifie (adapte le test de la story 1.10)

**Étant donné** l'écran « Où sont mes données ? » (FR29)
**Quand** l'IA est activée
**Alors** il précise que le contenu envoyé est soumis aux conditions du fournisseur choisi

**Étant donné** les journaux et la télémétrie
**Quand** l'IA est utilisée
**Alors** ils ne contiennent ni texte d'auteur ni clé (NFR4)

### Story 10.2: Clé API personnelle sur l'appareil

En tant qu'auteur,
Je veux saisir ma clé API et la garder sur mon appareil,
Afin que Moonbook ne la voie jamais côté serveur.

**Critères d'acceptation :**

**Étant donné** la saisie d'une clé
**Quand** l'auteur l'enregistre
**Alors** elle est stockée de façon sécurisée sur l'appareil et jamais envoyée aux serveurs de Moonbook (AD-6)

**Étant donné** une clé enregistrée
**Quand** l'auteur la supprime
**Alors** elle est effacée de l'appareil

**Étant donné** la synchronisation (Epic 7)
**Quand** les données se synchronisent
**Alors** la clé n'en fait pas partie

**Étant donné** le choix du fournisseur (décision du 2026-12-18)
**Quand** l'auteur configure l'IA
**Alors** il saisit l'adresse d'un service compatible et sa clé, sans fournisseur imposé (un modèle local est possible)
**Et** l'app utilise un seul adaptateur au format « chat completions », compatible avec les services testés (Anthropic, OpenAI, OpenRouter, Mistral, Groq) et avec un modèle local
**Et** si le service refuse l'appel direct depuis le navigateur (cas de Google à la pré-vérification), l'app l'explique clairement

**Étant donné** un auteur sans clé
**Quand** il ouvre le réglage de l'IA
**Alors** un guide explique comment en obtenir une (grand fournisseur pour la qualité, modèle local pour zéro coût)

### Story 10.3: Générer une fiche de personnage

En tant qu'auteur,
Je veux générer un brouillon de personnage à partir de ma demande,
Afin que je gagne du temps sans céder le contrôle.

**Critères d'acceptation :**

**Étant donné** l'IA activée et une clé valide
**Quand** l'auteur demande un personnage, en joignant au besoin des fiches qu'il choisit comme contexte
**Alors** l'app montre exactement ce qui va partir (la demande et les fiches cochées, jamais les chapitres) et attend sa confirmation (FR44)

**Étant donné** le résultat
**Quand** il arrive
**Alors** c'est un brouillon que l'auteur accepte, modifie ou rejette ; rien n'est enregistré sans accord

**Étant donné** une erreur réseau ou de clé
**Quand** l'envoi échoue
**Alors** un message clair s'affiche et rien n'est perdu

### Story 10.4: Générer une carte

En tant qu'auteur,
Je veux générer une carte à partir de ma description,
Afin que je parte d'une base pour mon monde.

**Critères d'acceptation :**

**Étant donné** l'IA activée et une clé valide
**Quand** l'auteur décrit son monde
**Alors** l'app montre ce qui part, attend sa confirmation, puis propose des lieux, régions et relations comme brouillon, posés sur une carte vide ou importée (FR44, décision du 2026-12-18 : texte vers lieux, pas d'image)

**Étant donné** la carte acceptée
**Quand** l'auteur l'enregistre
**Alors** elle devient une carte normale du livre (Epic 4) avec ses lieux et calques

**Étant donné** un fournisseur qui ne renvoie pas de données exploitables
**Quand** l'auteur demande une carte
**Alors** l'app l'indique clairement et ne change rien à la carte
