---
type: pitch
date: 2026-12-17
auteur: Paulo
statut: pitch intégré au PRD le 2026-12-17
---
# Pitch Moonbook (version Paulo, 2026-12-17)

MoonBook est un projet d'aide à la création d'univers et d'histoire. Il permet de s'immerger totalement dans son univers, avec une vue totale sur tous les aspects du monde.

## Outils
- Création de personnage, avec vrai arbre généalogique et schéma relationnel.
- Carte interactive et animée pour suivre en temps réel l'avancée du monde.
- Création de factions, pays, clans.
- Suivi de toutes les intrigues parallèles.
- Espace de rédaction **complet** pour écrire l'histoire.

## Autre avantage
Possibilité d'utiliser l'IA pour générer une carte et/ou des personnages, quand l'utilisateur renseigne sa propre clé API.

## Intérêt
Un espace immersif de son univers.

## Après le MVP
- Collaboration sur une même histoire.
- Mode JDR complet.

---
## Écarts avec le PRD du 2026-12-16 (à trancher, rien n'a été modifié dans le PRD)
| Sujet | PRD | Pitch | Conséquence |
|---|---|---|---|
| IA | FR-30 : aucune IA, argument « sans IA » | IA optionnelle avec clé API de l'utilisateur, pour cartes et personnages | Le « sans IA » n'est plus un différenciateur simple. Il faut redéfinir la promesse (ex. « aucune IA sur tes textes par défaut ; IA seulement si tu la branches »). Novelcrafter utilise déjà la clé personnelle (BYOK). |
| Collaboration | V1 (FR-34 à FR-37) | Après le MVP | Allège la V1, ce que la note PM du PRD recommandait. |
| Mode JDR | V2 | Après le MVP | Cohérent. |
| Rédaction | Éditeur de chapitres + aperçu de page | Espace de rédaction « complet » | « Complet » n'est pas défini : à comparer à Scrivener. |
| Carte | Importée ou dessinée, épingles | Interactive **et animée**, avancée « en temps réel » | Le PRD (FR-20) n'autorise qu'une animation décorative ; « temps réel » est à définir. |
| Arbre généalogique | Absent (FR-16 : liens rouge↔vert) | Arbre généalogique + schéma relationnel | Nouvelle fonction, absente du PRD. |
| Factions, pays, clans | FR-17 (Could) | Outil central | Priorité à remonter. |
| Intrigues | FR-23, FR-24 (Should) | Suivi des intrigues parallèles | Priorité à remonter. |
| Mise en page pro | Exclue (§7) | Non mentionnée | Question 2 de la fiche projet à reposer. |
| Positionnement | Atelier d'univers | Création d'univers et d'histoire, immersion | Tranche l'ambiguïté : atelier d'univers + rédaction complète. |

## Décision de Paulo (2026-12-17) : règles de l'IA
- L'IA est **totalement optionnelle** : désactivée par défaut, Moonbook fonctionne entièrement sans.
- Moonbook n'envoie **que le strict nécessaire** au fournisseur (la demande de génération), jamais le reste du livre.
- La clé API de l'utilisateur reste sur son appareil.
- Promesse honnête à afficher : « Rien n'est envoyé à une IA tant que tu ne l'actives pas. Quand tu l'actives, seul ce que tu demandes part chez le fournisseur que tu as choisi. »
- Limite connue : ce que le fournisseur fait des données dépend de son contrat avec l'utilisateur, hors de notre contrôle.
- À vérifier : appel direct depuis l'appareil (certains fournisseurs bloquent les appels navigateur) ; aperçu du contenu avant envoi.
- Le PRD (FR-30) a été réécrit le 2026-12-17.

## Questions ouvertes issues du pitch
1. L'IA génère-t-elle seulement cartes et personnages, ou aussi du texte ? (La règle sur les données est décidée : voir ci-dessus.)
2. Qu'est-ce qu'« animée » et « temps réel » pour la carte ? (calendrier du monde ? frise temporelle ?)
3. Contenu minimal du MVP : quelles fonctions exactement ?
4. Qu'entend-on par rédaction « complète » (plan, objectifs, versions, compilation, export) ?
