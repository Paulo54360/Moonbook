# Registre des idées et décisions (Moonbook)
*Chaque idée ou demande de Paulo est notée ici avec sa date et son statut, pour ne rien oublier ni confondre.*

| Date | Idée / demande | Statut | Où |
|---|---|---|---|
| 2026-12-17 | Étude de marché : concurrents directs, offres, retours utilisateurs (forums, X) | Fait en partie : peu de retours X/Reddit | Obsidian `MoonBook/Concurrents/` ; `etude-marche-worldbuilding.md` |
| 2026-12-17 | Espace « MoonBook » dans Obsidian avec une fiche par concurrent (forts, faibles, démarquage, marketing) | Fait | Obsidian `MoonBook/Concurrents/` |
| 2026-12-17 | Compléter slogans et prix depuis les sites officiels | Fait sauf Plottr (bloqué) et prix Scrivener | Fiches concurrents |
| 2026-12-17 | Toute idée est enregistrée dans la mémoire de l'assistant et dans BMAD | En place | Ce fichier + mémoire de l'assistant |
| 2026-12-17 | Fiche complète du projet dans Obsidian et BMAD (avantages, inconvénients, différences, défauts) | Fait | `etude-marche-fiche-moonbook.md` ; Obsidian `MoonBook/Fiche projet Moonbook.md` |
| 2026-12-17 | Ambition : produit « pro » pour concurrencer les autres sur le marché | Cadre de travail | Fiche §6 |
| 2026-12-17 | Clarifier les zones floues du produit | Ouvert : voir fiche §2 et §8 | Fiche |

## Écarts découverts à traiter
- Positionnement : « atelier d'univers » (PRD) contre « roman → livre mis en page » (README).
- Mise en page pro exclue du PRD (§7) alors que l'ambition est « pro ».
- Campfire, World Anvil, LegendKeeper, Kanka absents de la première étude.

## 2026-12-17 : pitch de Paulo
| Date | Idée / demande | Statut | Où |
|---|---|---|---|
| 2026-12-17 | Pitch : aide à la création d'univers et d'histoire, immersion totale | Reçu, PRD pas encore aligné | `pitch-moonbook.md` |
| 2026-12-17 | Arbre généalogique + schéma relationnel de personnages | Nouveau, absent du PRD | `pitch-moonbook.md` |
| 2026-12-17 | Carte interactive et animée, suivi « en temps réel » de l'avancée du monde | À définir | `pitch-moonbook.md` |
| 2026-12-17 | Factions / pays / clans et intrigues parallèles comme outils centraux | Priorité à remonter | `pitch-moonbook.md` |
| 2026-12-17 | Espace de rédaction complet | À définir | `pitch-moonbook.md` |
| 2026-12-17 | IA optionnelle (clé API de l'utilisateur) pour générer cartes et personnages | Contredit FR-30 du PRD | `pitch-moonbook.md` |
| 2026-12-17 | Après MVP : collaboration sur une histoire | Planifié post-MVP | `pitch-moonbook.md` |
| 2026-12-17 | Après MVP : mode JDR complet | Planifié post-MVP | `pitch-moonbook.md` |
| 2026-12-17 | Règle IA : totalement optionnelle, strict nécessaire envoyé, clé sur l'appareil | **Décidé** (PRD FR-30 à réécrire) | `pitch-moonbook.md` |
| 2026-12-17 | PRD mis à jour avec le pitch (positionnement, FR-30 réécrit, FR-42/43/44 ajoutés, collaboration après MVP) | **Fait** (epics alignés ensuite) | `prds/prd-Moonbook-2026-12-16/prd.md` |
| 2026-12-17 | Epics alignés sur le PRD révisé (story 3.6, story 4.13, Epic 10 IA optionnelle, Epic 8 après MVP, sprint-status mis à jour) | **Fait** : stories nouvelles en backlog | `epics.md`, `sprint-status.yaml` |
| 2026-12-17 | Fiche projet recalculée avec le nouveau périmètre | **Fait** | `etude-marche-fiche-moonbook.md`, Obsidian `MoonBook/Fiche projet Moonbook.md` |
| 2026-12-17 | Phase développement : on met de côté le build final (stores, comptes, infra) | **Décidé** | Fiche §6 (partie technique et lancement) |
| 2026-12-17 | Comparaison fonction par fonction Moonbook / Campfire / Scrivener | **Fait** : 5 écarts relevés (arbre généalogique, frise temporelle, largeur des modules, collaboration, prix) | `comparaison-moonbook-campfire-scrivener.md` |

## 2026-12-17 : constats de Paulo après la comparaison (à instruire, pas encore des décisions)
| Date | Constat | Statut | Suite |
|---|---|---|---|
| 2026-12-17 | « Moonbook est comme Campfire en moins bien » | Constat partiellement confirmé par la comparaison | Trouver un axe de différenciation net |
| 2026-12-17 | « Pas d'intérêt de ne pas avoir de compte » | Aucune preuve trouvée que « sans compte » fasse choisir un outil ; sync, collaboration et IA exigent un compte | Décider si FR-26 reste un argument de vente ou seulement un détail technique |
| 2026-12-17 | « La carte actuelle est inutilisable » | À qualifier (quels défauts ?) ; contredit mon jugement « carte très avancée », basé sur les noms de stories et non sur l'usage | Revoir la carte avant d'en faire un argument |

## 2026-12-17 : décision mobile
| Date | Décision / idée | Statut | Où |
|---|---|---|---|
| 2026-12-17 | Mobile retiré du MVP : personne n'écrit sur téléphone ; la carte est inutilisable sur mobile | **Décidé** : MVP = web uniquement | PRD (§6, FR-12, FR-13), `epics.md` (Epic 6, story 9.7), sprint-status |
| 2026-12-17 | Idée : une application mobile après le MVP, avec une vraie valeur à définir | Idée (valeur à trouver) | PRD §8.2 |

## 2026-12-17 : vision de la carte
| Date | Idée | Statut | Suite |
|---|---|---|---|
| 2026-12-17 | Carte au rendu vraiment immersif, façon jeux de city building / stratégie (Civilization VII, Total War) | Idée, non cadrée | Définir les piliers d'immersion et faire un prototype avant de coder (story 4.13 et refonte de la carte) |
| 2026-12-17 | Carte 3D avec relief comme point fort ; générée par IA si l'utilisateur a mis sa clé ; le dessin à la main est réservé à la 2D | Orientation choisie par Paulo (prototype à valider) | À cadrer : génération du relief sans clé, moteur 3D, prototype |
| 2026-12-17 | Relief de la carte 3D : générateur procédural intégré (socle, sans IA) + IA avec clé en bonus | **Décidé** (PRD et epics pas encore mis à jour) | Prototype à spécifier |
| 2026-12-17 | Doute : une carte 3D ne sert pas l'écrivain ; chercher d'abord l'utilité réelle de la carte pour écrire | **En suspens** : prototype 3D gelé jusqu'à clarification | Définir le besoin de l'auteur, valider avec de vrais écrivains |
| 2026-12-17 | Option A : carte 3D + mode « lecteur » sur notre site (lecture du livre, carte 3D, fiches de personnages) | Option à arbitrer | Comparer avec l'option B |
| 2026-12-17 | Option B : carte 2D + création, import et export d'assets pour produire en vrai et faire du merch | Option à arbitrer | Comparer avec l'option A |
| 2026-12-17 | Pas de deadline : on peut viser fort dès le départ | Contexte | Permet de valider avant de construire |
| 2026-12-17 | Marché francophone : Campfire serait surtout anglophone ; Moonbook cible le français | Hypothèse à vérifier | Recherche des concurrents francophones |
| 2026-12-17 | Fait confirmé par Paulo : Campfire n'a aucune version française et tous ses ebooks sont en anglais | Fait (déclaré par Paulo) | `etude-marche-francophone.md` |
| 2026-12-17 | Étude de marché francophone confiée à Perplexity (prompt rédigé) | Prompt prêt, résultats attendus | `prompt-perplexity-etude-marche.md` |
| 2026-12-17 | Fiche produit de vision refaite pour la partager (public : la compagne de Paulo) | **Fait** : page privée https://claude.ai/artifact/UkaXc3RTehgUjEXjHJ1QB4 ; copie `fiche-produit-vision.html` | Partage à faire par Paulo |
| 2026-12-17 | Réponse Perplexity reçue (résumé) : H1 infirmée (outils français existants), recommandation : 2D en français d'abord, site lecteur léger, 3D et merch plus tard | Reçu, non vérifié (Vita Nuova et Plotiar introuvables) | `resultats-perplexity-marche-francophone.md` |
| 2026-12-17 | Étude Perplexity lue en entier (PDF copié dans BMAD) : créneau francophone plus encombré que prévu (Vita Nuova, Plotiar, ForgeTales, Novel France), base payante étroite, 3D sans demande documentée, mode lecteur à risque d'amorçage | Constats à instruire | `resultats-perplexity-marche-francophone.md` (remplace la version résumée) |
| 2026-12-17 | Sites officiels de Plotiar et Vita Nuova lus : Plotiar couvre presque tout le pitch (éditeur paginé, bible, arbres, cartes à routes, calendriers, collaboration, clé API, apps web/bureau/mobile, 5 $/mois, hors ligne) ; Vita Nuova joue l'accompagnement éditorial français | Constat majeur : il faut un angle étroit | `comparaison-vita-nuova-plotiar.md` |
| 2026-12-17 | Piste : passer au jeu de rôle (MJ + joueurs, carte interactive, tout le pitch) au lieu des écrivains | À instruire : premier tour d'horizon fait, aucun outil testé, pas de décision | `etude-marche-jdr.md` |
| 2026-12-17 | Fiche produit de vision mise à jour (marché occupé, piste jeu de rôle, hésitations) pour envoi par SMS à la compagne de Paulo | **Fait** ; page toujours privée : Paulo doit activer le partage par lien | https://claude.ai/artifact/UkaXc3RTehgUjEXjHJ1QB4 |
| 2026-12-17 | On abandonne la piste jeu de rôle et on retourne sur un produit côté écrivains | **Décidé** (le JDR reste prévu après le MVP) | `etude-marche-jdr.md` archivé comme piste écartée ; fiche de vision mise à jour |
| 2026-12-17 | Retour d'un ami écrivain (un seul avis, de seconde main : il ne construit pas de gros univers lui-même) : « oui, ça répond à un vrai besoin » d'après ce qu'il voit sur des serveurs d'écriture où beaucoup se demandent comment organiser un gros univers ; l'IA peut gêner, mais si elle est désactivable, ça devrait aller ; curieux de tester | Signal encourageant mais faible | Aucun test réel avec des auteurs d'univers |
| 2026-12-17 | Paulo a rejoint le Discord de cet ami et veut contacter le staff pour présenter le projet | Message rédigé | `message-discord-staff.md` |
| 2026-12-17 | Message au staff Discord reformulé : projet perso de Paulo et de sa copine | Fait | `message-discord-staff.md` |
| 2026-12-17 | Message au staff reformulé pour mettre la carte au premier plan (pari du projet) ; aucune promesse de 3D | Fait | `message-discord-staff.md` |
| 2026-12-17 | Maquette de la page carte demandée par Paulo (carte immersive, épingles liées aux fiches, calques, fiche du lieu, frise "avancée du monde", distances) | **Fait** : maquette d'intention, contenu inventé, pas l'état de l'application | https://claude.ai/artifact/VcGxVw52FYUynwvxfLUVuG ; copie `maquettes/page-carte.dc.html` |
| 2026-12-18 | Sondage écrivains : 4 réponses analysées | **Fait** : dispersion des outils confirmée ; besoin visuel (images/Pinterest par fiche et lieu) nouveau ; carte non demandée explicitement ; échantillon trop petit | `resultats-sondage-ecrivains.md` |
| 2026-12-18 | Moodboards par fiche et par lieu (issu du sondage) | **Fait** : FR-45 au PRD (Should, hypothèse), story 3.7 dans les epics et le sprint-status (backlog), question ouverte 13 (import Pinterest) | `prd.md`, `epics.md` |
| 2026-12-18 | Arbre généalogique (story 3.6) et moodboards (story 3.7) développés ; jeu de données d'import créé | **Fait**, en revue (tests et typecheck verts) | `sprint-status.yaml` ; `~/Downloads/moonbook-jeu-de-donnees.zip` |
| 2026-12-18 | IA : fournisseur au choix de l'auteur (adresse du service + clé, y compris modèle local), pas de fournisseur imposé | **Décidé** | Story 10.2 : vérifier la faisabilité des appels directs depuis le navigateur (CORS) |
| 2026-12-18 | IA : la carte générée est du texte vers lieux (lieux, régions, relations en données) posé sur une carte vide ou importée, pas une image | **Décidé** | Story 10.4 réécrite |
| 2026-12-18 | IA : l'auteur peut joindre des fiches choisies comme contexte, avec aperçu exact avant envoi ; jamais les chapitres sans choix explicite | **Décidé** | Story 10.3 complétée |
| 2026-12-18 | IA : direction retenue = clé de l'auteur avec un adaptateur unique au format « chat completions » (le plus maintenable) + guide dans l'app pour obtenir une clé (grand fournisseur pour la qualité, modèle local pour zéro coût) ; pas d'IA incluse payée par Paulo avant d'avoir des revenus | **Décidé** | Stories 10.2 et 10.3 |
| 2026-12-18 | Test CORS (requêtes de pré-vérification, sans clé) : Anthropic (avec l'en-tête `anthropic-dangerous-direct-browser-access`), OpenAI, OpenRouter, Mistral et Groq acceptent les appels depuis un navigateur ; Google (compatibilité OpenAI) a répondu 403 ; modèles locaux non testés (Ollama exige de configurer ses origines autorisées) | Fait ; vérifie la pré-vérification seulement, pas un vrai envoi | Un relais n'est pas nécessaire pour ces services |
| 2026-12-18 | Nouvelle approche de développement : (1) un état des lieux par fonctionnalité (statut développé ou non, ce qu'elle fait, comment elle est faite techniquement), (2) on développe les fonctionnalités à partir de ce document, (3) l'application est développée sans la couche IA, qui vient à la fin ; l'app doit être 100 % utilisable et tout aussi agréable sans IA | **Décidé** | Story 10.4 suspendue ; Epic 10 reporté en dernier ; document `etat-des-lieux-fonctionnalites.md` à créer |
| 2026-12-18 | Carte : pousser l'outil de création sans IA dans quatre directions : rendu plus beau (côtes lissées, relief, textures, styles), plus d'outils (sélection, déplacement, redimensionnement, remplissage, formes, copier-coller), génération aléatoire d'une région, plus de contenu (symboles, échelle, grille, légende). Recette du jour : palette revue pour le contraste | **Décidé** (direction), découpage à valider | À transformer en stories de l'epic 4 |
| 2026-12-18 | Carte : quand on dessine une frontière (pays, village…), l'app doit créer l'entité correspondante (fiche avec nom, lore, etc.). Existant : l'outil Territoire crée une région liée à une fiche faction ; à étendre. | **Décidé et fait** : l'outil Territoire et la frontière sont fusionnés ; tracer une zone crée (ou lie) une fiche faction ou lieu, un clic sur la zone ouvre la fiche. |
| 2026-12-18 | Carte : canevas illimité pour les cartes dessinées et générées (mer infinie, dessin hors cadre, recentrage et export sur tout le dessin). Revient sur l'abandon du même jour. | **Décidé et fait** (légende, rose des vents, échelle et grille restent sur le cadre de départ) |
