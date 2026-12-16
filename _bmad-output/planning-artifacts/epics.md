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

# Moonbook - Epic Breakdown

## Overview

Découpage en epics et stories de Moonbook, à partir du PRD, de l'architecture et du contrat UX (DESIGN.md + EXPERIENCE.md). Priorités reprises du PRD : Must / Should / Could. L'addendum du PRD (hors périmètre PoC) n'est pas une source d'exigences.

## Requirements Inventory

### Functional Requirements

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
FR12 (Should) : Widget « note rapide » iOS/Android.
FR13 (Could) : Dictée vocale.
FR14 (Must) : Fiches de personnage (créer, modifier, supprimer ; citations dans Chapitres, Intrigues, Lieux).
FR15 (Should) : Import de Fiches (JSON, CSV, texte, image).
FR16 (Should) : Liens entre personnages (curseur ennemi ↔ allié ; vue « toile »).
FR17 (Could) : Fiches de lieu et de faction.
FR18 (Should) : Carte importée.
FR19 (Should) : Carte créée dans l'app (édition fine surtout navigateur).
FR20 (Should) : Épingles et fiche de lieu (visuels, personnages présents, ce qu'ils font ; zoom doux).
FR21 (Could) : Brouillard de carte.
FR22 (Could) : Géopolitique (territoires, relations entre factions).
FR23 (Should) : Fiche des Intrigues (ouverture en une ligne, statut, compteur).
FR24 (Should) : Frise d'intrigue (4 étapes ; proposition de coche, jamais automatique).
FR25 (Should) : Import d'Assets (DOCX, ODT, RTF, TXT, Markdown, EPUB ; PNG, JPEG, WebP, SVG, HEIC ; TTF, OTF, WOFF2 ; JSON, CSV ; PDF en consultation).
FR26 (Must) : Fonctionnement sans compte, stockage local.
FR27 (Must) : Export et import d'Archive (format ouvert, assets inclus, aller-retour identique).
FR28 (Must) : Export du texte en Markdown, DOCX, EPUB.
FR29 (Must) : Écran « Où sont mes données ? ».
FR30 (Must) : Aucune IA sur les textes.
FR31 (Must) : Connexion OAuth 2.0 (Google, Apple).
FR32 (Must) : Synchronisation automatique (reprise hors ligne, jamais de perte).
FR33 (Must) : Suppression du compte (serveur effacé, local intact).
FR34 (Should) : Inviter un Collaborateur (compte requis).
FR35 (Should) : Édition partagée du Livre.
FR36 (Should) : Droits (retirer un Collaborateur ; seul le propriétaire supprime).
FR37 (Should) : Résolution de conflits (deux versions gardées, choix ou fusion).
FR38 (Must) : Essai de 14 jours, sans carte bancaire.
FR39 (Must) : Paliers d'abonnement « Jeunes écrivains » et « Écrivains expérimentés » (limites à définir).
FR40 (Must) : Aucune prise d'otage des données (lecture et export toujours possibles).
FR41 (Must) : Français et anglais, choix dans les réglages, langue de l'appareil par défaut.

### NonFunctional Requirements

NFR1 : Toute action courante en 3 taps ou moins.
NFR2 : Note rapide en ≤ 5 s depuis l'ouverture ; aperçu recomposé en < 1 s sur 5 000 mots, téléphone d'entrée de gamme (à valider).
NFR3 : Écriture, Notes et Fiches fonctionnent hors ligne.
NFR4 : RGPD ; aucun texte d'auteur dans la télémétrie ni les journaux ; chiffrement en transit et au repos côté serveur.
NFR5 : Accessibilité WCAG 2.1 AA, texte réglable, contraste mesuré.
NFR6 : Aucune perte de texte ; sauvegarde locale continue.
NFR7 : Ton et esthétique sobres (le PRD disait « chalet clair » ; **remplacé par DESIGN.md : Veillée sombre, Art déco minimal**).

### Additional Requirements

- AD-2 : une seule application web React + TypeScript (Vite) emballée par Capacitor ; pas de code natif métier. **Point de départ du projet (Epic 1, story 1) : monorepo pnpm, `apps/web`, `apps/api`, `packages/shared`, `infra/`.**
- AD-3 : texte des chapitres en documents Yjs (Tiptap) ; fiches, lieux, intrigues, liens, notes en tables Dexie ; un champ vit dans un seul des deux mondes.
- AD-4 : identifiants UUID générés côté client ; relations par identifiant.
- AD-5 : étanchéité des Livres ; droits vérifiés au niveau du Livre.
- AD-6 : aucune IA ; aucun texte dans journaux ou télémétrie.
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

### UX Design Requirements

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

### FR Coverage Map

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
FR30: Epic 1 - Aucune IA sur les textes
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

## Epic List

### Epic 1: Mon premier livre
L'auteur crée un livre à partir de sa phrase d'histoire, l'écrit avec l'aperçu de la page, l'exporte en PDF, en français ou en anglais, sans compte, avec la garantie de confiance. Contient la mise en place du monorepo et du design system.
**FRs covered:** FR1, FR2, FR5, FR6, FR7, FR26, FR29, FR30, FR41

### Epic 2: Capturer et reprendre
L'auteur note une idée en 5 secondes, la range dans une fiche, crée ses personnages, reprend exactement où il s'était arrêté, cherche et écrit sans distraction.
**FRs covered:** FR3, FR4, FR8, FR9, FR10, FR11, FR14, FR17

### Epic 3: Relations et intrigues
L'auteur relie ses personnages (ennemi ↔ allié) et suit ses intrigues avec leur frise.
**FRs covered:** FR16, FR23, FR24

### Epic 4: Ma carte vivante
L'auteur importe ou dessine sa carte (fantasy ou réelle), pose des lieux, les relie à ses fiches et à d'autres cartes, et voit qui s'y trouve et ce qu'ils y font.
**FRs covered:** FR18, FR19, FR20, FR21, FR22

### Epic 5: Mon univers m'appartient
L'auteur exporte et réimporte son livre (archive, formats courants) et importe ses propres fichiers et fiches.
**FRs covered:** FR15, FR25, FR27, FR28

### Epic 6: Sur mon téléphone
L'auteur installe l'app iOS et Android, utilise le widget note rapide et la dictée.
**FRs covered:** FR12, FR13

### Epic 7: Mes appareils synchronisés
L'auteur se connecte (Google, Apple) et retrouve son livre sur tous ses appareils. Contient l'infra Azure, Terraform et CI/CD.
**FRs covered:** FR31, FR32, FR33

### Epic 8: Écrire à plusieurs
L'auteur invite un collaborateur et écrit avec lui sans perdre de texte.
**FRs covered:** FR34, FR35, FR36, FR37

### Epic 9: Abonnement et lancement
L'auteur profite de l'essai de 14 jours puis choisit un palier ; lecture et export restent garantis ; l'app est publiée sur les stores.
**FRs covered:** FR38, FR39, FR40


## Epic 1: Mon premier livre

L'auteur crée un livre à partir de sa phrase d'histoire, l'écrit avec l'aperçu de la page, l'exporte en PDF, en français ou en anglais, sans compte, avec la garantie de confiance. Contient la mise en place du monorepo et du design system.

### Story 1.1: Socle du projet (monorepo)

As a développeur,
I want un monorepo prêt à construire, tester et vérifier,
So that toutes les stories suivantes partent d'une base commune et vérifiée.

**Acceptance Criteria:**

**Given** un dépôt GitHub vide
**When** le socle est en place
**Then** il contient `apps/web` (React, TypeScript, Vite), `packages/shared` (types partagés), un dossier `infra/` vide et une configuration pnpm workspaces
**And** `pnpm install`, `pnpm build`, `pnpm lint` et `pnpm test` réussissent depuis la racine

**Given** une pull request ouverte
**When** la CI GitHub Actions s'exécute
**Then** elle lance lint, tests unitaires (Vitest) et un test de fumée Playwright qui ouvre l'app
**And** la fusion est bloquée si une étape échoue

**Given** l'app démarrée en local
**When** on ouvre la page d'accueil
**Then** une page vide se charge sans erreur dans la console
**And** les versions des dépendances principales (React, Vite, Vitest, Playwright) sont notées dans le README après vérification sur leur documentation

### Story 1.2: Jetons de design et typographie

As a auteur,
I want une interface sombre et chaleureuse, lisible et cohérente,
So that je me sens bien dans l'espace dès la première seconde.

**Acceptance Criteria:**

**Given** les jetons de DESIGN.md (UX-DR1)
**When** l'app est affichée
**Then** quatre surfaces, trois niveaux de texte, l'accent, les filets, `on-accent` et `accent-wash` sont disponibles comme variables et aucune couleur n'est écrite en dur dans les composants
**And** aucun élément n'utilise du noir pur

**Given** les quatre surfaces et les trois niveaux de texte
**When** le test de contraste automatique s'exécute (UX-DR2)
**Then** chaque combinaison texte/surface d'usage atteint 4,5:1 au minimum
**And** le test échoue si une valeur de jeton est modifiée sous ce seuil

**Given** les polices Cormorant Garamond, Poiret One, Literata et Atkinson Hyperlegible Next (UX-DR3)
**When** elles sont chargées
**Then** elles sont servies depuis l'application (aucun appel à un service de polices externe)
**And** une échelle 13/16/20/25/31 et la grille de 4 px sont disponibles (UX-DR4)

**Given** un élément en relief
**When** il est rendu
**Then** il utilise une surface plus claire ou un filet, jamais d'ombre portée (UX-DR5)
**And** les boutons et cadres ont des angles vifs, les champs `rounded.sm` (UX-DR6)

### Story 1.3: Composants de base et logo

As a auteur,
I want des boutons, listes, onglets et un logo cohérents avec le design,
So that chaque écran se ressemble et reste simple à utiliser.

**Acceptance Criteria:**

**Given** les composants bouton principal et secondaire (UX-DR9)
**When** on les affiche
**Then** le principal est plein ambre avec capitales Poiret One et le secondaire est un texte souligné
**And** ils ont des états survol, focus (filet ambre visible) et désactivé

**Given** la barre d'onglets (UX-DR10)
**When** l'écran est étroit
**Then** les cinq entrées Accueil, Écrire, Fiches, Carte, Fils s'affichent en bas avec icônes au trait
**And** sur écran large elles forment un rail à gauche

**Given** le logo signet (UX-DR7)
**When** il est affiché
**Then** il montre le ruban ambre à pointe en V et le mot MOONBOOK en capitales déco, avec une version réduite pour la barre du haut

**Given** un utilisateur qui demande de réduire les animations
**When** il utilise l'app
**Then** aucun mouvement décoratif n'est joué (UX-DR15)
**And** les cibles tactiles font au moins 44 × 44 px (UX-DR16)

### Story 1.4: Français et anglais

As a auteur,
I want utiliser Moonbook en français ou en anglais,
So that l'interface soit dans ma langue.

**Acceptance Criteria:**

**Given** un premier lancement
**When** la langue de l'appareil est le français ou l'anglais
**Then** l'interface s'affiche dans cette langue ; pour toute autre langue, en anglais
**And** le choix est modifiable dans les réglages et retenu

**Given** un texte de l'interface
**When** on cherche dans le code une chaîne visible écrite en dur
**Then** aucune n'existe : tout passe par la couche de traduction (AD-14)
**And** un test échoue si une clé existe dans une langue mais pas dans l'autre

**Given** le contenu écrit par l'auteur
**When** il change de langue d'interface
**Then** ses textes ne sont pas modifiés

### Story 1.5: Bibliothèque de Livres

As a auteur,
I want voir mes livres et en créer, ouvrir, renommer et supprimer,
So that je garde chaque projet dans son propre espace.

**Acceptance Criteria:**

**Given** aucune donnée
**When** l'auteur ouvre l'app
**Then** la Bibliothèque affiche un état vide avec une phrase d'aide et un bouton pour créer un Livre
**And** aucun compte n'est demandé (FR26)

**Given** un Livre créé
**When** l'auteur ferme puis rouvre l'app
**Then** le Livre est toujours là, enregistré localement dans Dexie avec un identifiant UUID (AD-4)
**And** les données fonctionnent hors ligne (NFR3)

**Given** deux Livres
**When** l'auteur ouvre l'un
**Then** aucun élément de l'autre n'apparaît (AD-5)

**Given** un Livre à supprimer
**When** l'auteur confirme
**Then** le message cite le titre et rappelle que l'export reste possible avant suppression
**And** après confirmation, le Livre et son contenu sont effacés de l'appareil

### Story 1.6: Premier lancement guidé

As a nouvelle auteure,
I want raconter mon histoire en une phrase et son style,
So that mon livre démarre avec une structure sans que je configure rien.

**Acceptance Criteria:**

**Given** un premier Livre à créer
**When** l'auteure ouvre l'app
**Then** l'écran demande « Raconte ton histoire en une phrase » puis le style, avec un seul champ par écran
**And** chaque étape peut être passée

**Given** une phrase et un style saisis
**When** elle valide
**Then** un Livre est créé avec trois chapitres vides (Acte 1, 2, 3) et elle arrive sur l'Accueil du Livre
**And** la phrase et le style sont conservés dans le Livre

**Given** l'auteure qui quitte en cours de route
**When** elle rouvre l'app
**Then** le Livre existe avec ce qu'elle avait déjà donné, sans perte

### Story 1.7: Éditeur de Chapitres

As a auteur,
I want écrire, structurer et réordonner mes chapitres,
So that j'avance sans jamais craindre de perdre mon texte.

**Acceptance Criteria:**

**Given** un Livre ouvert
**When** l'auteur écrit dans un chapitre
**Then** le texte est un document Yjs édité par Tiptap et sauvegardé automatiquement et en continu sur l'appareil (AD-3, NFR6)
**And** la mention « Enregistré sur cet appareil » apparaît en pied de l'éditeur

**Given** une fermeture brutale de l'app pendant la saisie
**When** l'auteur rouvre l'app
**Then** aucun texte n'est perdu

**Given** la liste des chapitres
**When** l'auteur ajoute, renomme, supprime ou réordonne un chapitre
**Then** l'ordre est retenu
**And** la suppression demande confirmation

**Given** le texte écrit
**When** il est affiché
**Then** il utilise la police de lecture Literata à 18 px, interligne 1,75 (UX-DR3)
**And** aucun ornement déco n'entoure le texte

### Story 1.8: Aperçu de page

As a auteur,
I want voir une vraie page de livre à côté de mon texte,
So that je vois mon livre prendre forme pendant que j'écris.

**Acceptance Criteria:**

**Given** un chapitre ouvert sur écran large
**When** l'auteur écrit
**Then** une page de livre est affichée à côté du texte et se met à jour à chaque saisie

**Given** un écran de téléphone
**When** l'auteur touche « Aperçu »
**Then** l'aperçu s'affiche en volet à bascule

**Given** le choix de police, de style, de format (poche, A5, grand format) et de marges
**When** l'auteur en change un
**Then** la page est recomposée immédiatement (AD-10)
**And** sur un chapitre de 5 000 mots, le rendu prend moins d'une seconde sur un appareil d'entrée de gamme (NFR2, à valider)

**Given** un chapitre vide
**When** l'aperçu s'affiche
**Then** il montre une page vide avec le titre du chapitre, sans erreur

### Story 1.9: Export PDF

As a auteur,
I want exporter mon livre en PDF avec la mise en page de l'aperçu,
So that je puisse le relire ou le partager.

**Acceptance Criteria:**

**Given** un Livre avec plusieurs chapitres
**When** l'auteur choisit « Exporter en PDF »
**Then** un PDF est produit sur l'appareil avec la police, le format et les marges de l'aperçu (AD-10)
**And** il contient une page de titre puis un chapitre par section

**Given** un Livre sans texte
**When** l'auteur lance l'export
**Then** un message clair indique qu'il n'y a rien à exporter

**Given** l'export en cours
**When** il se termine
**Then** aucun texte du Livre n'a été envoyé hors de l'appareil

### Story 1.10: Où sont mes données et garanties de confiance

As a auteur,
I want savoir où sont mes données et être sûr qu'aucune IA ne lit mes textes,
So that je garde la maîtrise de mes idées.

**Acceptance Criteria:**

**Given** les réglages
**When** l'auteur ouvre « Où sont mes données ? »
**Then** une phrase dit que tout est sur l'appareil, que personne d'autre ne peut le lire, et propose export et suppression réelle (FR29)

**Given** l'app utilisée sans compte
**When** l'auteur écrit, crée un Livre et exporte
**Then** aucune requête réseau ne transporte de texte d'auteur (AD-6, FR30)
**And** un test automatique le vérifie

**Given** le code de l'app
**When** on cherche un appel à un service d'IA
**Then** il n'en existe aucun
**And** les journaux et la télémétrie ne contiennent aucun texte d'auteur (NFR4)

**Given** l'app hors ligne
**When** l'auteur l'utilise
**Then** toutes les fonctions de l'Epic 1 restent disponibles


## Epic 2: Capturer et reprendre

L'auteur note une idée en 5 secondes, la range dans une fiche, crée ses personnages, reprend exactement où il s'était arrêté, cherche et écrit sans distraction.

### Story 2.1: Fiches de personnage

As a auteur,
I want créer et modifier la fiche de mes personnages,
So that je garde tout ce que je sais d'eux au même endroit.

**Acceptance Criteria:**

**Given** un Livre ouvert sans fiche
**When** l'auteur ouvre l'onglet Fiches
**Then** un état vide affiche l'éventail de lignes ambre, une phrase d'aide et un bouton pour créer un personnage (UX-DR11)

**Given** la création d'une fiche
**When** l'auteur saisit un nom
**Then** la fiche est créée dans la table Dexie des fiches avec un UUID et rattachée au Livre (AD-3, AD-4)
**And** elle a un rôle court, une description libre et des champs libres ajoutables

**Given** une fiche existante
**When** l'auteur la modifie ou la supprime
**Then** la modification est enregistrée automatiquement ; la suppression demande confirmation
**And** les fiches d'un autre Livre ne sont jamais visibles (AD-5)

**Given** un nouveau Livre créé au premier lancement (Story 1.6)
**When** l'auteur arrive sur l'Accueil
**Then** une fiche « Personnage principal » existe déjà, vide, prête à être remplie

**Given** une fiche
**When** son nom apparaît dans un chapitre
**Then** la fiche liste les chapitres qui la citent

### Story 2.2: Note rapide

As a auteur,
I want noter une idée en quelques secondes,
So that je ne perde rien, même pressé.

**Acceptance Criteria:**

**Given** n'importe quel écran d'un Livre
**When** l'auteur touche le bouton flottant de Note rapide
**Then** le clavier s'ouvre directement, sans titre ni catégorie à remplir (UX-DR13)
**And** entre l'ouverture de l'app et le texte saisi, il y a 5 secondes ou moins (NFR2)

**Given** une note saisie
**When** l'auteur ferme la saisie
**Then** la note est enregistrée automatiquement dans la Boîte de réception du Livre
**And** une note vide n'est pas enregistrée

**Given** l'app hors ligne
**When** l'auteur saisit une note
**Then** elle est enregistrée sans erreur (NFR3)

### Story 2.3: Boîte de réception et « Ranger dans… »

As a auteur,
I want ranger mes notes brutes dans la bonne fiche en un geste,
So that mes idées se retrouvent là où elles servent.

**Acceptance Criteria:**

**Given** des notes dans la Boîte de réception
**When** l'auteur l'ouvre
**Then** chaque note affiche un seul bouton « Ranger dans… »
**And** une boîte vide affiche un état vide avec une phrase calme

**Given** une note qui cite le nom d'une fiche
**When** la note est affichée
**Then** cette fiche est proposée comme destination, d'après une correspondance de noms locale, sans service externe (FR11, AD-6)
**And** l'auteur confirme d'un tap

**Given** une suggestion incorrecte
**When** l'auteur choisit une autre destination (fiche, lieu, chapitre) ou glisse la note ailleurs
**Then** la note est rangée à cet endroit et disparaît de la Boîte

**Given** une note rangée dans une fiche
**When** l'auteur ouvre la fiche
**Then** le texte de la note y apparaît

### Story 2.4: Rappel de fiche en écrivant

As a auteur,
I want voir un rappel de la fiche quand je tape un nom de personnage,
So that je reste cohérent sans quitter mon texte.

**Acceptance Criteria:**

**Given** l'éditeur ouvert et une fiche existante
**When** l'auteur tape le nom de ce personnage
**Then** une bulle affiche rôle et description courte sans quitter le texte

**Given** la bulle ouverte
**When** l'auteur continue d'écrire ou touche ailleurs
**Then** la bulle se ferme et ne bloque pas la saisie

**Given** un nom qui ne correspond à aucune fiche
**When** l'auteur le tape
**Then** aucune bulle n'apparaît

### Story 2.5: Accueil « Reprendre »

As a auteur,
I want retrouver exactement l'endroit où je me suis arrêté,
So that je reprenne l'écriture sans effort.

**Acceptance Criteria:**

**Given** un Livre avec du texte
**When** l'auteur ouvre l'app
**Then** l'Accueil affiche la carte de Reprise : double cadre, étiquette, titre « On reprend « {chapitre} » ? », la dernière phrase écrite et le bouton Reprendre (UX-DR8)
**And** il n'y a qu'une seule carte de Reprise par écran

**Given** la carte de Reprise
**When** l'auteur touche « Reprendre »
**Then** l'éditeur s'ouvre au chapitre et à la position exacte du curseur de la dernière séance

**Given** la carte de Reprise
**When** l'auteur touche « Autre chose »
**Then** la Boîte de réception et le nombre de notes à ranger s'affichent
**And** aucun point d'exclamation, emoji ou titre qui salue n'est utilisé (UX-DR18)

**Given** un Livre sans texte écrit
**When** l'Accueil s'affiche
**Then** la Reprise propose d'écrire le premier chapitre

### Story 2.6: Recherche unique

As a auteur,
I want un champ de recherche toujours disponible,
So that je retrouve un nom ou un passage tout de suite.

**Acceptance Criteria:**

**Given** un Livre ouvert
**When** l'auteur tape au moins deux lettres dans la recherche
**Then** les résultats sont regroupés par type (chapitres, fiches, notes) et mis à jour à chaque lettre

**Given** un résultat
**When** l'auteur le touche
**Then** l'app ouvre l'élément correspondant, à l'endroit trouvé pour un chapitre

**Given** une recherche sans résultat
**When** elle est affichée
**Then** un message dit qu'aucun résultat n'existe, sans point d'exclamation
**And** la recherche ne couvre que le Livre ouvert (AD-5)

### Story 2.7: Mode concentration

As a auteur,
I want écrire sans que l'interface me distraie,
So that je reste dans mon texte.

**Acceptance Criteria:**

**Given** l'éditeur ouvert
**When** l'auteur active le mode concentration
**Then** l'interface s'efface et le paragraphe courant reste en pleine couleur, les autres sont estompés (UX-DR14)
**And** aucun contrôle ne reste visible

**Given** le mode concentration actif
**When** l'auteur touche le bord de l'écran
**Then** l'interface revient

**Given** le mode concentration
**When** l'auteur écrit
**Then** le texte reste lisible : le contraste des paragraphes estompés atteint 4,5:1 (NFR5)

### Story 2.8: Fiches de lieu et de faction

As a auteur,
I want décrire mes lieux et mes factions comme mes personnages,
So that tout mon univers soit au même endroit.

**Acceptance Criteria:**

**Given** l'onglet Fiches
**When** l'auteur choisit le type de fiche
**Then** il peut créer une fiche de personnage, de lieu ou de faction avec les mêmes gestes

**Given** une fiche de lieu ou de faction
**When** l'auteur la modifie ou la supprime
**Then** les mêmes règles que pour un personnage s'appliquent (enregistrement automatique, confirmation de suppression, étanchéité du Livre)

**Given** la Recherche unique et la Boîte de réception
**When** une fiche de lieu ou de faction existe
**Then** elle est trouvée par la recherche et proposée comme destination de rangement


## Epic 3: Relations et intrigues

L'auteur relie ses personnages (ennemi ↔ allié) et suit ses intrigues avec leur frise.

### Story 3.1: Liens entre personnages

As a auteur,
I want relier deux personnages et dire s'ils sont ennemis ou alliés,
So that je ne perde plus le fil de leurs relations.

**Acceptance Criteria:**

**Given** la fiche d'un personnage et au moins un autre personnage
**When** l'auteur ajoute un Lien
**Then** il choisit l'autre personnage puis règle un curseur d'ennemi à allié, en deux gestes
**And** le Lien est enregistré avec l'identifiant de l'autre fiche, jamais son nom (AD-4)

**Given** un Lien affiché
**When** il est lu
**Then** la relation est dite par un libellé (« ennemi », « allié » ou une valeur intermédiaire) et par la couleur
**And** aucune information ne repose sur la couleur seule (UX-DR16)

**Given** un personnage renommé ou supprimé
**When** l'auteur ouvre la fiche liée
**Then** le Lien suit le nouveau nom, ou disparaît proprement si le personnage est supprimé

**Given** deux fiches déjà liées
**When** l'auteur ajoute un nouveau Lien entre elles
**Then** le Lien existant est remplacé, pas dupliqué

### Story 3.2: Vue « toile » des liens

As a auteur,
I want voir tous les liens de mes personnages d'un coup d'œil,
So that je comprenne qui est lié à qui.

**Acceptance Criteria:**

**Given** plusieurs fiches avec des Liens
**When** l'auteur ouvre la vue « toile »
**Then** les personnages sont placés automatiquement et les Liens dessinés avec leur valeur, sans que l'auteur dessine rien

**Given** la vue « toile »
**When** l'auteur touche un personnage
**Then** sa fiche s'ouvre

**Given** aucun Lien
**When** la vue s'affiche
**Then** un état vide invite à créer un premier Lien

**Given** l'accessibilité (UX-DR16)
**When** un lecteur d'écran lit la vue
**Then** une liste textuelle des Liens (« Elara, allié de Kael ») est disponible en alternative

### Story 3.3: Fiche des intrigues

As a auteur,
I want ouvrir une intrigue en une ligne et voir toutes celles en cours,
So that je ne me perde plus dans mes fils narratifs.

**Acceptance Criteria:**

**Given** l'onglet Fils
**When** l'auteur ouvre une intrigue
**Then** il saisit un titre d'une ligne et l'intrigue est créée avec un statut « en suspens » et un UUID (AD-4)
**And** sans intrigue, un état vide affiche l'éventail ambre, un titre et un bouton (UX-DR11)

**Given** plusieurs intrigues
**When** l'auteur ouvre la liste
**Then** chaque intrigue affiche titre, statut en texte et avancement
**And** l'Accueil affiche le nombre d'intrigues en suspens

**Given** l'Accueil « Autre chose » (Story 2.5)
**When** l'auteur le touche
**Then** les intrigues en suspens s'affichent avec les notes à ranger

**Given** la Recherche unique (Story 2.6)
**When** l'auteur cherche un mot du titre d'une intrigue
**Then** l'intrigue est trouvée

**Given** un nouveau Livre créé au premier lancement avec une phrase d'histoire (Story 1.6)
**When** il est créé
**Then** une première intrigue est créée à partir de cette phrase

### Story 3.4: Frise d'intrigue

As a auteur,
I want suivre chaque intrigue sur une frise d'étapes,
So that je sache où elle en est.

**Acceptance Criteria:**

**Given** une intrigue
**When** l'auteur ouvre sa Frise
**Then** quatre étapes sont proposées : lancée, relancée, révélée, résolue, cochables à la main

**Given** l'étape « résolue » cochée
**When** la liste est affichée
**Then** l'intrigue n'est plus comptée comme en suspens et son statut est « résolue »
**And** l'auteur peut décocher pour la rouvrir

**Given** une intrigue
**When** l'auteur lui associe des fiches de personnage ou de lieu
**Then** l'association est enregistrée par identifiant (AD-4) et visible sur l'intrigue et sur chaque fiche liée

### Story 3.5: Proposition d'étape

As a auteur,
I want que l'app me propose de cocher une étape quand j'écris sur une intrigue,
So that je pense à la faire avancer sans qu'elle bouge toute seule.

**Acceptance Criteria:**

**Given** une intrigue associée à une fiche
**When** l'auteur cite cette fiche dans un chapitre
**Then** l'app propose discrètement la prochaine étape de la Frise
**And** elle ne coche jamais d'étape sans confirmation

**Given** la proposition affichée
**When** l'auteur l'ignore ou la refuse
**Then** elle disparaît et n'est pas reproposée pour la même mention dans la séance

**Given** une intrigue sans fiche associée
**When** l'auteur écrit
**Then** aucune proposition n'apparaît

**Given** le moteur de proposition
**When** il s'exécute
**Then** il fonctionne localement, sans service externe ni IA (AD-6)

## Epic 4: Ma carte vivante

L'auteur importe ou dessine sa carte (fantasy ou réelle), pose des lieux, les relie à ses fiches et à d'autres cartes, et voit qui s'y trouve et ce qu'ils y font.

> Inspiré de LegendKeeper et World Anvil (épingles reliées aux fiches, cartes imbriquées, calques, brouillard), d'Inkarnate et Wonderdraft (pinceaux de terrain, tampons, chemins, étiquettes courbes, export), et de Felt (carte du monde réel hors ligne). Sources vendeurs, à revérifier avant de figer.

### Story 4.1: Carte importée

As a auteur,
I want importer l'image de ma carte,
So that mon monde apparaisse tel que je l'ai imaginé.

**Acceptance Criteria:**

**Given** l'onglet Carte d'un Livre sans carte
**When** l'auteur l'ouvre
**Then** un état vide avec l'éventail ambre propose d'importer une carte (UX-DR11)
**And** les choix « Dessiner » et « Monde réel » s'ajoutent à cet écran quand les Stories 4.6 et 4.12 sont livrées

**Given** un fichier PNG, JPEG, WebP ou SVG
**When** l'auteur l'importe
**Then** la carte est stockée sur l'appareil dans le Livre et affichée sans aucun appel réseau (AD-11)
**And** un SVG importé est nettoyé de tout script avant affichage

**Given** une image très grande (jusqu'à 14 000 px ou 100 Mo, comme LegendKeeper)
**When** elle est importée
**Then** elle est découpée en tuiles pour un zoom fluide et une mémoire maîtrisée sur téléphone
**And** une image au-delà de la limite est refusée avec un message qui dit quoi faire (UX-DR17)

**Given** une carte affichée
**When** l'auteur zoome et déplace l'image
**Then** le geste fonctionne au toucher (pincement) et à la souris (molette, glisser)

### Story 4.2: Épingles et lieux

As a auteur,
I want poser des lieux sur ma carte,
So that je retrouve où se passe chaque chose.

**Acceptance Criteria:**

**Given** une carte affichée
**When** l'auteur active « Poser un lieu » puis touche la carte
**Then** il nomme le lieu et une épingle en losange apparaît (UX-DR12)
**And** une fiche de lieu est créée (Story 2.8) avec un UUID, la position étant enregistrée en pourcentage de l'image

**Given** une épingle
**When** l'auteur choisit son icône (parmi un jeu d'icônes au trait : ville, fort, port, ruine, forêt…) et sa catégorie
**Then** l'épingle affiche cette icône et la catégorie sert de filtre
**And** la catégorie est dite en texte, jamais par la couleur seule (UX-DR16)

**Given** plusieurs épingles dont l'une est le lieu courant
**When** la carte est affichée
**Then** le lieu courant est ambre avec halo et les autres sont discrets (UX-DR12)

**Given** un lieu déplacé ou supprimé
**When** l'auteur confirme
**Then** la fiche suit ; la suppression de l'épingle demande de garder ou non la fiche

**Given** un lecteur d'écran (UX-DR16)
**When** il lit la carte
**Then** une liste textuelle de tous les lieux est disponible

### Story 4.3: Fiche de lieu depuis l'épingle

As a auteur,
I want voir, en touchant un lieu, qui s'y trouve et ce qu'il y fait,
So that je ressente l'endroit au lieu d'ouvrir un formulaire.

**Acceptance Criteria:**

**Given** une épingle
**When** l'auteur la touche
**Then** une feuille basse monte avec un filet ambre fin : nom, description et personnages présents avec ce qu'ils y font (FR20, UX-DR5)
**And** la carte zoome doucement sur le lieu (UX-DR15)

**Given** « réduire les animations » activé
**When** l'auteur touche une épingle
**Then** le zoom est remplacé par un simple changement d'état (UX-DR15)

**Given** la feuille d'un lieu
**When** l'auteur ajoute un personnage présent et ce qu'il y fait
**Then** la présence est enregistrée par identifiant de fiche (AD-4)
**And** elle apparaît aussi sur la fiche du personnage

**Given** la feuille ouverte
**When** l'auteur touche la carte ailleurs
**Then** la feuille se ferme et le zoom revient

### Story 4.4: Cartes imbriquées

As a auteur,
I want qu'une épingle ouvre une carte plus détaillée,
So that je passe du continent à la ville puis à la taverne.

**Acceptance Criteria:**

**Given** une épingle
**When** l'auteur lui associe une autre carte du Livre (importée ou dessinée)
**Then** toucher l'épingle propose « Ouvrir la carte » en plus de la fiche
**And** l'association est enregistrée par identifiant (AD-4)

**Given** une carte ouverte depuis une épingle
**When** l'auteur veut revenir
**Then** un fil d'Ariane (« Aurelys › Port-Cendre ») permet de remonter à chaque niveau
**And** le nombre de niveaux n'est pas limité

**Given** une carte supprimée
**When** des épingles y pointaient
**Then** ces épingles perdent leur lien proprement, sans erreur

**Given** une carte qui s'ouvre dans elle-même (boucle)
**When** l'auteur tente l'association
**Then** elle est refusée avec un message clair

### Story 4.5: Calques et affichage par groupe

As a auteur,
I want afficher ou masquer des familles d'éléments sur ma carte,
So that je lise la politique, les routes ou mes secrets séparément.

**Acceptance Criteria:**

**Given** une carte avec des épingles et des tracés
**When** l'auteur ouvre le panneau Calques
**Then** il voit les groupes (lieux, routes, territoires, étiquettes) et peut afficher, masquer, renommer et réordonner chacun

**Given** un groupe ou une épingle marqué « secret »
**When** l'auteur exporte l'image ou passe en mode présentation
**Then** les éléments secrets sont exclus
**And** un indicateur textuel les signale dans l'éditeur

**Given** les choix d'affichage
**When** l'auteur ferme puis rouvre la carte
**Then** ils sont conservés par carte

### Story 4.6: Pinceaux de terrain et annulation

As a auteur,
I want peindre mes terres, mers et forêts au pinceau,
So that je crée ma carte sans compétence de dessin.

**Acceptance Criteria:**

**Given** une carte à dessiner sur navigateur
**When** l'auteur choisit un pinceau (mer, terre, montagne, forêt, désert, neige…)
**Then** il peint avec une taille et une opacité réglables, avec des bords adoucis
**And** une gomme retire la matière peinte

**Given** un tracé
**When** l'auteur annule ou rétablit
**Then** chaque geste est annulable et rétablissable, avec au moins 50 niveaux

**Given** un dessin en cours
**When** l'app est fermée brutalement
**Then** le dessin est conservé jusqu'au dernier tracé

**Given** un téléphone
**When** l'auteur ouvre une carte dessinée
**Then** il peut la consulter, zoomer et poser des épingles ; l'édition fine y est limitée au navigateur `[ASSUMPTION]`

**Given** les pinceaux et textures
**When** ils sont rendus
**Then** ils sont embarqués dans l'app, sans fond ni police externes (AD-11)

### Story 4.7: Tampons et symboles

As a auteur,
I want poser des montagnes, arbres, villes et bâtiments en tampons,
So that ma carte ait du relief et de la vie.

**Acceptance Criteria:**

**Given** la bibliothèque de tampons
**When** l'auteur l'ouvre
**Then** les tampons sont rangés par catégorie (relief, végétation, bâtiments, marques) avec une recherche
**And** chaque tampon peut être placé, déplacé, redimensionné, pivoté et supprimé

**Given** un tampon posé
**When** l'auteur le place « devant » ou « derrière » une autre couche
**Then** l'ordre est respecté et conservé

**Given** un pinceau de relief ou de forêt
**When** l'auteur peint
**Then** des tampons sont semés automatiquement le long du tracé, avec variation légère de taille

**Given** le jeu de tampons
**When** il est livré
**Then** il est d'une licence qui permet l'usage commercial et l'export de la carte par l'auteur `[ASSUMPTION : jeu à créer ou acquérir, voir questions ouvertes]`

### Story 4.8: Chemins et étiquettes courbes

As a auteur,
I want tracer fleuves, routes et frontières et nommer les lieux le long d'une courbe,
So that ma carte se lise comme une vraie carte.

**Acceptance Criteria:**

**Given** l'outil Chemin
**When** l'auteur pose des points
**Then** un tracé lissé avec de légères irrégularités naturelles est créé, avec style (fleuve, route, sentier, frontière) et épaisseur réglables

**Given** un chemin existant
**When** l'auteur l'édite
**Then** il peut déplacer, ajouter ou supprimer des points, ou le supprimer entièrement

**Given** l'outil Étiquette
**When** l'auteur nomme une côte, un fleuve ou une région
**Then** le texte suit la courbe choisie, avec police et taille réglables parmi les polices embarquées

**Given** un texte long sur une courbe courte
**When** il déborde
**Then** la taille est réduite automatiquement jusqu'à un minimum lisible, avec un avertissement si elle reste trop petite

### Story 4.9: Brouillard de carte

As a auteur,
I want voiler des zones et les révéler quand l'histoire les atteint,
So that mon lecteur ou mes joueurs découvrent le monde à mon rythme.

**Acceptance Criteria:**

**Given** une carte avec le brouillard activé
**When** elle est affichée
**Then** toute la carte est voilée sauf les zones révélées ; les épingles et tracés sous le voile sont cachés

**Given** le brouillard actif
**When** l'auteur révèle une zone au pinceau ou en polygone
**Then** la zone devient visible et la révélation est enregistrée
**And** il peut aussi re-voiler

**Given** un style de brouillard (nuage, parchemin, noir)
**When** l'auteur en choisit un
**Then** il est appliqué à la carte

**Given** le brouillard désactivé
**When** l'auteur affiche la carte
**Then** tout est visible, et le choix est enregistré par Livre

### Story 4.10: Territoires et relations entre factions

As a auteur,
I want dessiner des régions et dire qui contrôle quoi,
So that je comprenne la géopolitique de mon monde.

**Acceptance Criteria:**

**Given** des fiches de faction (Story 2.8) et une carte
**When** l'auteur trace une région en polygone et l'assigne à une faction
**Then** la région est affichée, nommée en texte, et reliée à la faction par identifiant (AD-4)

**Given** deux factions
**When** l'auteur définit leur relation (alliance, neutre, guerre)
**Then** elle est enregistrée et montrée en texte et en couleur, jamais en couleur seule (UX-DR16)

**Given** une faction supprimée
**When** l'auteur confirme
**Then** ses régions et relations sont retirées proprement

### Story 4.11: Export de la carte en image

As a auteur,
I want exporter ma carte en image,
So that je l'utilise dans mon livre, mon site ou ma table de jeu.

**Acceptance Criteria:**

**Given** une carte
**When** l'auteur choisit « Exporter l'image »
**Then** il choisit PNG, une résolution parmi plusieurs, et peut exclure les étiquettes, la grille ou les éléments secrets
**And** l'export s'effectue entièrement sur l'appareil

**Given** un export avec fond transparent
**When** il est produit
**Then** le fond est bien transparent

**Given** une carte dépassant la mémoire disponible à la résolution demandée
**When** l'auteur lance l'export
**Then** un message propose une résolution plus basse, sans planter

### Story 4.12: Carte du monde réel hors ligne `[ASSUMPTION]`

As a auteur d'un récit situé dans le monde réel,
I want m'appuyer sur une vraie carte pour y poser mes lieux,
So that mes personnages évoluent dans un cadre géographique exact.

**Acceptance Criteria:**

**Given** l'état vide de l'onglet Carte
**When** l'auteur choisit « Monde réel » puis une région (pays, ville)
**Then** un fond vectoriel (PMTiles) de cette région est téléchargé une fois puis stocké sur l'appareil, et la carte fonctionne ensuite hors ligne
**And** le téléchargement est annoncé avec sa taille avant de commencer

**Given** une carte du monde réel
**When** l'auteur pose des épingles
**Then** elles se comportent comme sur une carte imaginaire (fiche de lieu, personnages présents, calques), avec en plus des coordonnées enregistrées

**Given** la recherche d'un lieu réel
**When** l'auteur tape un nom
**Then** la recherche s'effectue sur les données locales, sans envoyer le texte à un service externe (AD-6, AD-11)

**Given** le fond de carte
**When** il est affiché
**Then** la mention de la source des données (OpenStreetMap) est visible, selon sa licence

## Epic 5: Mon univers m'appartient

L'auteur exporte et réimporte son livre (archive, formats courants) et importe ses propres fichiers et fiches.

### Story 5.1: Export d'archive

As a auteur,
I want exporter tout mon Livre dans un seul fichier,
So that je le sauvegarde ou le déplace quand je veux.

**Acceptance Criteria:**

**Given** un Livre
**When** l'auteur choisit « Exporter l'archive »
**Then** un fichier unique est produit sur l'appareil, au format ouvert et documenté (AD-9), contenant chapitres, fiches, lieux, intrigues, liens, notes, cartes et assets
**And** aucune donnée n'est envoyée hors de l'appareil

**Given** l'export terminé
**When** l'auteur ouvre l'archive avec un outil standard (décompression)
**Then** la structure est lisible : métadonnées JSON, textes en Markdown, assets en fichiers d'origine

**Given** un abonnement expiré ou jamais souscrit
**When** l'auteur exporte
**Then** l'export fonctionne (FR40, AD-9)

### Story 5.2: Import d'archive

As a auteur,
I want réimporter une archive Moonbook,
So that je retrouve un Livre sur un nouvel appareil ou après une perte.

**Acceptance Criteria:**

**Given** une archive produite par la Story 5.1
**When** l'auteur l'importe
**Then** le Livre est recréé à l'identique (textes, fiches, liens, carte, assets, identifiants)
**And** un test automatique vérifie l'aller-retour export → import sans différence

**Given** un Livre portant déjà le même identifiant
**When** l'auteur importe
**Then** il choisit entre remplacer, garder les deux (nouvel identifiant) ou annuler

**Given** une archive corrompue ou d'une version plus récente
**When** l'import échoue
**Then** un message dit pourquoi et rien n'est modifié

### Story 5.3: Export Markdown, DOCX et EPUB

As a auteur,
I want exporter mon texte dans des formats courants,
So that je le lise ou le publie ailleurs.

**Acceptance Criteria:**

**Given** un Livre avec plusieurs chapitres
**When** l'auteur choisit Markdown, DOCX ou EPUB
**Then** un fichier est produit sur l'appareil avec les chapitres dans l'ordre et leurs titres
**And** le DOCX s'ouvre sans erreur dans Word et LibreOffice, l'EPUB passe un contrôle EPUB standard

**Given** un chapitre avec mise en forme (gras, italique, titres, listes)
**When** il est exporté
**Then** la mise en forme est conservée dans les trois formats

**Given** un Livre sans texte
**When** l'auteur lance l'export
**Then** un message clair indique qu'il n'y a rien à exporter

### Story 5.4: Import de documents de texte

As a auteur,
I want importer mes anciens textes,
So that je continue dans Moonbook sans tout recopier.

**Acceptance Criteria:**

**Given** un fichier DOCX, ODT, RTF, TXT, Markdown ou EPUB
**When** l'auteur l'importe
**Then** un ou plusieurs chapitres sont créés, découpés sur les titres quand il y en a, avec gras, italique et titres conservés
**And** l'import s'effectue sur l'appareil

**Given** un fichier non pris en charge ou illisible
**When** l'auteur l'importe
**Then** un message dit ce qui n'a pas marché ; le Livre n'est pas modifié

**Given** un PDF
**When** l'auteur l'ajoute
**Then** il est stocké comme document de consultation, non modifiable

### Story 5.5: Import d'images, polices et assets

As a auteur,
I want ajouter mes images et polices au Livre,
So that mes fiches, cartes et aperçus soient les miens.

**Acceptance Criteria:**

**Given** un fichier PNG, JPEG, WebP, SVG ou HEIC
**When** l'auteur l'ajoute à une fiche ou au Livre
**Then** l'image est stockée dans le Livre et affichée ; un SVG est nettoyé de tout script

**Given** une police TTF, OTF ou WOFF2
**When** l'auteur l'ajoute
**Then** elle devient disponible pour l'aperçu de page et l'export PDF de ce Livre

**Given** une image très grande
**When** elle est ajoutée
**Then** une version réduite sert à l'affichage et l'original est conservé

### Story 5.6: Import de fiches

As a auteur,
I want importer mes fiches de personnage existantes,
So that je ne les recrée pas à la main.

**Acceptance Criteria:**

**Given** un fichier JSON, CSV ou texte
**When** l'auteur l'importe
**Then** un écran lui permet d'associer chaque colonne ou clé à un champ de fiche, avant de valider
**And** un aperçu des fiches à créer est affiché

**Given** une fiche importée
**When** un nom existe déjà
**Then** l'auteur choisit de fusionner, de garder les deux ou d'ignorer

**Given** une image comme fiche
**When** l'auteur l'importe
**Then** elle est attachée à une fiche existante ou nouvelle, sans lecture automatique du contenu (AD-6)

**Given** un fichier invalide
**When** l'import échoue
**Then** un message dit à quelle ligne et rien n'est créé

## Epic 6: Sur mon téléphone

L'auteur installe l'app iOS et Android, utilise le widget note rapide et la dictée.

### Story 6.1: Application iOS et Android

As a auteur,
I want installer Moonbook sur mon téléphone,
So that j'écrive partout, hors ligne.

**Acceptance Criteria:**

**Given** l'app web des Epics 1 à 5
**When** elle est emballée avec Capacitor (AD-2)
**Then** elle se construit pour iOS et Android depuis le monorepo et s'installe sur un appareil réel
**And** le stockage local (Dexie, Yjs) persiste après fermeture et redémarrage de l'appareil

**Given** l'éditeur Tiptap dans la WebView de Capacitor
**When** l'auteur écrit avec le clavier du téléphone, la dictée système et la correction automatique
**Then** aucun texte n'est perdu ni dupliqué
**And** ce test est exécuté sur un appareil iOS et un appareil Android réels avant de valider la story

**Given** un téléphone avec encoche et barre de gestes
**When** l'app s'affiche
**Then** les zones sûres sont respectées et le clavier ne masque jamais la ligne en cours

**Given** les fichiers générés (PDF, archive, image)
**When** l'auteur exporte
**Then** la feuille de partage du système s'ouvre pour enregistrer ou envoyer le fichier

**Given** la CI
**When** une version est taguée
**Then** un build iOS (TestFlight) et un build Android (piste interne) sont produits par Fastlane, sans secret en clair (AD-12, AD-13)

### Story 6.2: Ouverture directe en note rapide

As a auteur,
I want ouvrir l'app directement sur une note,
So that je capture une idée en moins de 5 secondes.

**Acceptance Criteria:**

**Given** un appareil réel
**When** l'auteur lance l'app à froid avec l'option « Ouvrir sur une note »
**Then** le clavier est ouvert dans une note vide en 5 secondes ou moins, mesuré sur un appareil d'entrée de gamme (NFR2)

**Given** plusieurs Livres
**When** la note est enregistrée
**Then** elle va dans la Boîte de réception du dernier Livre ouvert

**Given** l'option désactivée
**When** l'auteur lance l'app
**Then** l'Accueil s'affiche comme d'habitude

### Story 6.3: Widget « note rapide »

As a auteur,
I want un widget sur mon écran d'accueil,
So that je note une idée sans ouvrir Moonbook.

**Acceptance Criteria:**

**Given** iOS ou Android
**When** l'auteur ajoute le widget Moonbook
**Then** il affiche un seul bouton « Note rapide » au style de l'app (surface sombre, accent ambre) (UX-DR1)

**Given** le widget
**When** l'auteur le touche
**Then** l'app s'ouvre sur une note vide, clavier ouvert (Story 6.2)

**Given** un widget qui accepte la saisie directe (Android)
**When** l'auteur saisit un texte dans le widget
**Then** la note est stockée localement puis ajoutée à la Boîte de réception à la prochaine ouverture, sans perte
**And** sur iOS, où la saisie directe n'est pas possible dans un widget, le bouton ouvre l'app `[ASSUMPTION]`

**Given** le code natif du widget
**When** il est écrit
**Then** il se limite à l'affichage et au transfert d'une note, sans logique métier (AD-2)

### Story 6.4: Dictée vocale

As a auteur,
I want dicter une note ou un passage,
So that je capture une idée quand mes mains sont occupées.

**Acceptance Criteria:**

**Given** la Note rapide ou l'éditeur
**When** l'auteur touche le micro
**Then** la reconnaissance vocale du système démarre et le texte apparaît à l'endroit du curseur

**Given** un appareil qui permet la reconnaissance sur l'appareil
**When** la dictée est lancée
**Then** elle utilise ce mode ; sinon un message prévient que le service du système peut envoyer l'audio à son fournisseur, avec le choix d'annuler (AD-6, NFR4)
**And** Moonbook n'envoie ni audio ni texte à un service qui lui appartient

**Given** la permission du micro refusée
**When** l'auteur touche le micro
**Then** un message explique comment l'autoriser, sans bloquer l'écriture au clavier

**Given** la langue de l'interface (Story 1.4)
**When** la dictée démarre
**Then** elle utilise cette langue, modifiable dans les réglages

## Epic 7: Mes appareils synchronisés

L'auteur se connecte (Google, Apple) et retrouve son livre sur tous ses appareils. Contient l'infra Azure, Terraform et CI/CD.

### Story 7.1: Infrastructure de base sur Azure (dev)

As a DevOps,
I want une infrastructure décrite en code et déployée par la CI,
So that chaque environnement soit reproductible et sans secret en clair.

**Acceptance Criteria:**

**Given** le dossier `infra/` (Terraform)
**When** `terraform apply` s'exécute pour l'environnement dev
**Then** il crée un groupe de ressources, un Azure Container Apps Environment, un registre de conteneurs, un Key Vault, Application Insights et un compte de stockage pour l'état distant (AD-7, AD-13)
**And** l'état Terraform est distant et verrouillé

**Given** la CI GitHub Actions
**When** elle se connecte à Azure
**Then** elle utilise OIDC avec une identité fédérée, sans secret de longue durée (AD-12)

**Given** les environnements dev, staging et prod
**When** on les définit
**Then** ils partagent les mêmes modules Terraform avec des variables propres, et la prod exige une approbation manuelle
**And** `terraform plan` s'exécute sur chaque pull request et le résultat est visible

**Given** une revue de l'infrastructure
**When** l'agent `infra-reviewer` examine le code Terraform
**Then** aucun secret en dur, aucune ressource publique inutile et des étiquettes de coût sont constatés

### Story 7.2: Base de données et sauvegardes

As a DevOps,
I want une base Postgres sauvegardée et restaurable,
So that aucune donnée d'auteur ne soit perdue.

**Acceptance Criteria:**

**Given** l'environnement dev
**When** la base est créée
**Then** Postgres Flexible Server est déployé en réseau privé, chiffré au repos, accessible uniquement par identité managée (AD-13)
**And** le coût mensuel estimé est noté dans le README d'infra avant de passer à staging

**Given** les sauvegardes automatiques
**When** une restauration à un instant donné est lancée
**Then** une base de test est recréée, et un script de vérification confirme que les données y sont
**And** cette restauration est documentée et testée avant la mise en production

**Given** une migration de schéma
**When** la CI la lance
**Then** elle s'applique à dev puis staging avant prod, et peut être annulée

### Story 7.3: API et connexion OAuth

As a auteur,
I want me connecter avec Google ou Apple,
So that je retrouve mon compte sur tous mes appareils.

**Acceptance Criteria:**

**Given** Microsoft Entra External ID configuré en Terraform (AD-8)
**When** l'auteur touche « Se connecter » dans les réglages
**Then** il choisit Google ou Apple et revient dans l'app connecté, via OAuth 2.0 / OIDC avec PKCE
**And** l'app reste entièrement utilisable sans connexion (FR26)

**Given** l'API TypeScript sans état dans Container Apps
**When** une requête arrive avec un jeton
**Then** elle valide signature, audience et expiration, et refuse sinon avec un code 401
**And** les jetons ne sont jamais écrits dans les journaux

**Given** Google non pris en charge par Entra External ID
**When** le test d'intégration échoue
**Then** le repli (Keycloak ou Zitadel) est évalué et la décision est consignée avant de poursuivre `[ASSUMPTION : à vérifier]`

**Given** un jeton expiré
**When** l'app est ouverte hors ligne
**Then** l'écriture locale continue et la reconnexion se fait au retour du réseau, sans perte

### Story 7.4: Synchronisation des fiches, notes et intrigues

As a auteur,
I want retrouver mes fiches et notes sur mes autres appareils,
So that je continue où que je sois.

**Acceptance Criteria:**

**Given** un auteur connecté sur deux appareils
**When** il crée ou modifie une fiche, une note ou une intrigue sur le premier
**Then** le second la reçoit au retour du réseau, avec les identifiants UUID conservés (AD-4)

**Given** des modifications faites hors ligne
**When** le réseau revient
**Then** elles sont envoyées dans l'ordre sans perte, et les enregistrements restent intacts

**Given** une même fiche modifiée sur deux appareils
**When** la synchro la reçoit
**Then** la dernière modification gagne champ par champ, et aucune fiche n'est supprimée à tort

**Given** les données stockées
**When** elles transitent
**Then** elles sont chiffrées en transit et au repos (NFR4)
**And** aucun contenu d'auteur n'apparaît dans les journaux ni la télémétrie

### Story 7.5: Synchronisation du texte des chapitres (Yjs)

As a auteur,
I want que mes chapitres soient identiques sur tous mes appareils,
So that je ne perde jamais une phrase.

**Acceptance Criteria:**

**Given** le serveur Yjs (Hocuspocus) déployé dans Container Apps (AD-7)
**When** l'auteur écrit sur un appareil
**Then** le document est synchronisé par WebSocket vers le second appareil en quelques secondes
**And** le serveur persiste les documents dans Postgres

**Given** un appareil hors ligne pendant l'écriture
**When** le réseau revient
**Then** les modifications se fusionnent sans perte ni doublon

**Given** une connexion WebSocket coupée
**When** l'app est active
**Then** elle se reconnecte avec attente progressive et affiche « Enregistré sur cet appareil » entre-temps (UX-DR17)

**Given** le test de charge
**When** 50 documents sont ouverts simultanément
**Then** le serveur reste sous un seuil de latence défini avant mise en production `[ASSUMPTION : seuil à fixer]`

### Story 7.6: Synchronisation des assets et des cartes

As a auteur,
I want que mes images, polices et cartes me suivent sur mes appareils,
So that mon univers soit complet partout.

**Acceptance Criteria:**

**Given** des assets stockés sur l'appareil
**When** l'auteur est connecté
**Then** ils sont envoyés vers un stockage objet privé, chiffré, accessible par liens courts signés

**Given** un second appareil
**When** il se synchronise
**Then** les assets sont récupérés à la demande, les plus récents d'abord

**Given** une carte tuilée (Story 4.1)
**When** elle est synchronisée
**Then** les tuiles sont transférées sans régénération côté serveur

**Given** les quotas du palier de l'auteur (Epic 9)
**When** ils ne sont pas encore définis
**Then** aucune limite n'est appliquée par cette story

### Story 7.7: Suppression du compte

As a auteur,
I want supprimer mon compte et mes données serveur,
So that je garde le contrôle de ma vie privée.

**Acceptance Criteria:**

**Given** les réglages
**When** l'auteur choisit « Supprimer mon compte » et confirme en saisissant son adresse
**Then** tout ce qui le concerne est effacé du serveur (base, documents, stockage objet, identité) en 30 jours maximum (RGPD)
**And** ses données locales restent intactes sur ses appareils

**Given** la suppression demandée
**When** elle est en cours
**Then** l'app propose d'abord d'exporter une archive (Story 5.1)

**Given** un auteur supprimé
**When** il se reconnecte avec la même identité
**Then** il repart d'un compte vide

### Story 7.8: Supervision et alertes

As a DevOps,
I want voir l'état du service et être alerté,
So that je corrige avant que les auteurs le remarquent.

**Acceptance Criteria:**

**Given** l'API et le serveur Yjs
**When** ils tournent
**Then** OpenTelemetry envoie traces et métriques à Application Insights, sans aucun texte d'auteur (AD-13, NFR4)

**Given** des alertes
**When** le taux d'erreur, la latence ou l'espace de la base dépassent un seuil
**Then** une alerte est envoyée à une adresse définie en variable

**Given** un déploiement raté
**When** la vérification de santé échoue
**Then** la CI annule et revient à la révision précédente

## Epic 8: Écrire à plusieurs

L'auteur invite un collaborateur et écrit avec lui sans perdre de texte.

### Story 8.1: Inviter un collaborateur

As a auteur propriétaire d'un Livre,
I want inviter une personne par lien ou adresse,
So that nous écrivions ensemble.

**Acceptance Criteria:**

**Given** un Livre synchronisé et un auteur connecté (Epic 7)
**When** il choisit « Inviter » et saisit une adresse ou génère un lien
**Then** une invitation à usage unique, valable 7 jours, est créée
**And** un Livre non synchronisé propose d'abord d'activer la synchro

**Given** une invitation reçue
**When** l'invité l'ouvre sans compte
**Then** il est invité à se connecter (Google ou Apple) avant d'accéder au Livre (FR34)

**Given** une invitation expirée ou déjà utilisée
**When** elle est ouverte
**Then** un message l'indique et propose de demander un nouveau lien

**Given** une invitation
**When** elle est créée
**Then** seul le propriétaire peut l'annuler, et l'API vérifie le droit au niveau du Livre (AD-5)

### Story 8.2: Droits et retrait d'un collaborateur

As a propriétaire,
I want choisir ce que chaque personne peut faire et retirer quelqu'un,
So that je garde la maîtrise de mon Livre.

**Acceptance Criteria:**

**Given** un collaborateur
**When** le propriétaire règle son rôle
**Then** il choisit entre « Lecture » et « Écriture » ; seul le propriétaire peut supprimer le Livre (FR36)

**Given** un collaborateur retiré
**When** il ouvre l'app
**Then** le Livre disparaît de sa Bibliothèque et ses accès serveur sont révoqués immédiatement
**And** son texte déjà écrit reste dans le Livre

**Given** un collaborateur en lecture
**When** il tente d'écrire
**Then** l'éditeur est en lecture seule, avec la raison en texte

**Given** chaque requête
**When** elle arrive à l'API ou au serveur Yjs
**Then** le rôle est revérifié côté serveur, jamais seulement dans l'app

### Story 8.3: Édition partagée avec présence

As a collaborateur,
I want écrire dans le même chapitre qu'un autre sans écraser son texte,
So that nous avancions en même temps.

**Acceptance Criteria:**

**Given** deux personnes dans le même chapitre
**When** elles écrivent
**Then** les deux textes sont fusionnés par Yjs, sans perte ni doublon (FR35)
**And** le curseur et le nom de l'autre sont visibles en couleur et en étiquette

**Given** une des deux personnes hors ligne
**When** elle revient en ligne
**Then** ses modifications se fusionnent avec celles de l'autre

**Given** la présence
**When** l'auteur ouvre le mode concentration
**Then** les curseurs des autres sont masqués

**Given** les indicateurs de présence
**When** ils sont affichés
**Then** ils ne reposent pas sur la couleur seule (UX-DR16)

### Story 8.4: Partage des fiches, notes et cartes

As a collaborateur,
I want voir et modifier les fiches et cartes du Livre,
So that nous gardions le même univers.

**Acceptance Criteria:**

**Given** un Livre partagé
**When** un collaborateur en écriture modifie une fiche, une intrigue, un lien ou une épingle
**Then** les autres le voient au retour du réseau

**Given** la Boîte de réception
**When** un collaborateur y écrit une note
**Then** la note est marquée de son nom et rangeable par tous

**Given** un élément marqué « secret » (Story 4.5)
**When** un collaborateur en lecture ouvre la carte
**Then** il ne le voit pas, et il n'est même pas transmis à son appareil

### Story 8.5: Résolution de conflits

As a auteur,
I want être prévenu si deux versions s'opposent,
So that je choisisse laquelle garder.

**Acceptance Criteria:**

**Given** une même fiche, un même champ ou une même intrigue modifiés sur deux appareils ou par deux personnes
**When** la synchro détecte le conflit
**Then** les deux versions sont gardées et un message discret propose de choisir l'une, l'autre ou de les fusionner (FR37, UX-DR17)
**And** aucune version n'est supprimée avant le choix

**Given** le choix de l'auteur
**When** il valide
**Then** la version retenue s'applique partout et l'autre reste dans l'historique du champ pendant 30 jours

**Given** le texte d'un chapitre
**When** deux personnes écrivent en même temps
**Then** aucun conflit n'est affiché (fusion automatique, Story 8.3)

### Story 8.6: Historique des versions d'un chapitre

As a auteur,
I want revenir à une version précédente d'un chapitre,
So that une erreur à plusieurs ne détruise rien.

**Acceptance Criteria:**

**Given** un chapitre partagé
**When** l'auteur ouvre l'historique
**Then** il voit des instantanés datés avec le nom de l'auteur de la dernière modification

**Given** un instantané
**When** l'auteur le restaure
**Then** il devient une nouvelle version, sans effacer l'historique existant

**Given** l'historique
**When** il est stocké
**Then** il suit les mêmes règles de confidentialité que le texte (aucune copie dans les journaux)

## Epic 9: Abonnement et lancement

L'auteur profite de l'essai de 14 jours puis choisit un palier ; lecture et export restent garantis ; l'app est publiée sur les stores.

### Story 9.1: Définition des paliers et des droits

As a propriétaire du produit,
I want fixer ce que contient chaque palier,
So that le code applique des règles claires.

**Acceptance Criteria:**

**Given** les paliers « Jeunes écrivains » et « Écrivains expérimentés » (FR39)
**When** les limites sont décidées avec Paulo
**Then** un tableau écrit fixe pour chaque palier : prix, nombre de Livres, stockage, collaborateurs, cartes, et ce que permet l'offre après l'essai
**And** ce tableau est ajouté au PRD, les valeurs étant sinon marquées `[ASSUMPTION]`

**Given** le tableau validé
**When** il est implémenté
**Then** les droits sont lus depuis une configuration unique côté serveur, pas dispersés dans l'app

**Given** une limite atteinte
**When** l'auteur essaie de la dépasser
**Then** un message calme dit ce qui est possible, sans fenêtre pendant l'écriture (UX-DR19)

### Story 9.2: Essai de 14 jours

As a nouvel auteur,
I want essayer toutes les fonctions pendant 14 jours sans carte bancaire,
So that je décide en connaissance de cause.

**Acceptance Criteria:**

**Given** un auteur connecté pour la première fois
**When** son compte est créé
**Then** un essai de 14 jours démarre automatiquement, sans moyen de paiement demandé (FR38)
**And** l'état de l'essai n'apparaît que dans les réglages et sur l'Accueil sous forme d'une ligne discrète (UX-DR19)

**Given** l'essai
**When** il reste 3 jours
**Then** une ligne sur l'Accueil le dit, une seule fois par jour, sans bloquer l'écriture

**Given** un auteur qui se reconnecte avec la même identité
**When** il a déjà consommé son essai
**Then** un second essai n'est pas accordé

**Given** l'app utilisée sans compte
**When** l'auteur écrit
**Then** aucune limite de temps ne s'applique aux fonctions locales (FR26)

### Story 9.3: Souscription par abonnement

As a auteur,
I want m'abonner à un palier depuis mon téléphone ou mon navigateur,
So that je continue à synchroniser et collaborer.

**Acceptance Criteria:**

**Given** un auteur connecté
**When** il choisit un palier
**Then** le paiement passe par l'achat intégré d'Apple ou de Google sur mobile, et par un prestataire de paiement sur navigateur (carte, aucune donnée bancaire stockée chez Moonbook) `[ASSUMPTION : prestataire à choisir]`

**Given** un paiement réussi
**When** le serveur le confirme (webhook vérifié par signature)
**Then** le palier est actif sur tous les appareils de l'auteur en moins d'une minute
**And** l'événement est traité une seule fois, même reçu deux fois

**Given** un paiement échoué ou annulé
**When** l'auteur revient dans l'app
**Then** un message l'explique et l'état du palier est inchangé

**Given** les clés du prestataire
**When** elles sont utilisées
**Then** elles sont lues depuis Key Vault, jamais dans le code (AD-13)

### Story 9.4: Gérer, changer ou arrêter son abonnement

As a auteur,
I want changer de palier ou arrêter mon abonnement sans obstacle,
So that je ne me sente jamais piégé.

**Acceptance Criteria:**

**Given** les réglages
**When** l'auteur ouvre « Mon abonnement »
**Then** il voit palier, prix, date de renouvellement, et peut changer ou résilier en deux taps, ou via la page du store concerné

**Given** une résiliation
**When** elle est confirmée
**Then** l'accès payant reste actif jusqu'à la fin de la période payée

**Given** les factures
**When** l'auteur les demande
**Then** il peut les télécharger

### Story 9.5: Aucune prise d'otage des données

As a auteur dont l'abonnement a pris fin,
I want continuer à lire et exporter tout mon travail,
So that mes histoires m'appartiennent toujours.

**Acceptance Criteria:**

**Given** un abonnement expiré ou un essai terminé
**When** l'auteur ouvre l'app
**Then** tout son contenu reste lisible et exportable (archive, PDF, Markdown, DOCX, EPUB) (FR40, AD-9)
**And** l'écriture locale sur l'appareil reste possible dans les limites de l'offre gratuite `[ASSUMPTION : à définir en 9.1]`

**Given** les fonctions payantes (synchro, collaboration)
**When** elles ne sont plus disponibles
**Then** l'app le dit en texte clair sans fenêtre bloquante, et la synchro s'arrête sans rien supprimer

**Given** un test automatique
**When** le palier d'un compte est forcé à « expiré »
**Then** la lecture et chaque export réussissent

**Given** un auteur qui se réabonne
**When** il se synchronise
**Then** ses données locales et serveur sont rapprochées sans perte

### Story 9.6: Conformité, confidentialité et pages légales

As a auteur,
I want comprendre ce que Moonbook fait de mes données,
So that je lui fasse confiance.

**Acceptance Criteria:**

**Given** les réglages
**When** l'auteur ouvre « Confidentialité »
**Then** une page en langage simple décrit les données collectées, leur lieu (région Azure choisie en Europe), leur durée et ses droits RGPD

**Given** les stores
**When** l'app est soumise
**Then** la politique de confidentialité, les étiquettes de données (Apple « Privacy Nutrition Labels », Google « Data safety ») et les conditions d'utilisation sont publiées et cohérentes avec le code
**And** la suppression du compte est accessible dans l'app (exigence des stores, Story 7.7)

**Given** la télémétrie
**When** elle est inspectée
**Then** elle ne contient aucun texte d'auteur, et un consentement est demandé si elle n'est pas strictement nécessaire (NFR4)

### Story 9.7: Publication sur l'App Store et Google Play

As a propriétaire du produit,
I want publier l'app sur les stores,
So that le public puisse l'installer.

**Acceptance Criteria:**

**Given** les comptes développeur Apple et Google
**When** ils sont ouverts
**Then** les identifiants, icônes, captures d'écran FR et EN et descriptions sont préparés dans le dépôt, sans secret en clair

**Given** une version candidate
**When** elle est testée sur TestFlight et la piste interne Google
**Then** les parcours de 1.5 à 7.7 sont exécutés sur au moins un appareil iOS et un Android réels, avec leur résultat consigné

**Given** la soumission
**When** Apple ou Google la refuse
**Then** le motif est consigné et corrigé avant une nouvelle soumission

**Given** la version de lancement
**When** elle est publiée
**Then** elle l'est de façon progressive (pourcentage croissant) avec possibilité de l'arrêter

### Story 9.8: Lancement du site et de l'application web

As a auteur,
I want ouvrir Moonbook dans mon navigateur,
So that j'écrive sans rien installer.

**Acceptance Criteria:**

**Given** l'application web
**When** elle est déployée en production
**Then** elle est servie en HTTPS avec en-têtes de sécurité (CSP, HSTS), sur un domaine défini en variable, et s'installe comme PWA

**Given** le domaine et la CI
**When** une version est publiée
**Then** elle passe dev, staging puis prod avec approbation manuelle pour la prod (Story 7.1)
**And** un contrôle de santé et un retour arrière automatique sont actifs

**Given** une page d'accueil publique
**When** un visiteur l'ouvre
**Then** elle présente le produit en une phrase, le design Art déco retenu, et mène à l'app ; aucun script de suivi tiers n'est chargé
