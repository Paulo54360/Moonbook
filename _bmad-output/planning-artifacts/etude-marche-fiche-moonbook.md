---
type: fiche-projet
projet: Moonbook
date: 2026-12-17
revision: recalculée après le pitch de Paulo, le PRD révisé et l'alignement des epics
ambition: produit "pro" commercialisable, face aux outils d'écriture et de worldbuilding
sources: PRD révisé ([PRD]), epics et sprint-status ([Epics]), recherche web du 2026-12-17 ([Web]), analyse de l'assistant ([Analyse])
---
# Moonbook : fiche complète

## 1. Le produit en une phrase
Aide à la création d'univers et d'histoire : un espace immersif avec personnages (arbre généalogique, schéma relationnel), factions/pays/clans, carte interactive et animée, suivi des intrigues parallèles et un espace de rédaction complet. IA optionnelle avec la clé de l'utilisateur. Après le MVP : collaboration, mode JDR complet. [Pitch, PRD]

## 2. Positionnement (décidé)
- **Atelier d'univers + rédaction complète.** Cela place Moonbook entre les outils d'écriture et ceux de worldbuilding.
- Concurrent le plus proche : **Campfire** (manuscrit + monde dans une app, ~12 $/mois). Puis World Anvil, LegendKeeper et Kanka côté univers ; Scrivener, Atticus, Dabble, Novelcrafter côté écriture. Voir [[Worldbuilding - Campfire, World Anvil, LegendKeeper, Kanka]] et [[00 - Vue d'ensemble]].
- Reste ouvert : la mise en page « livre pro » (exclue du PRD §7) concerne surtout Atticus et Vellum ; elle n'est plus au centre du pitch.

## 3. Avantages
- **Univers entièrement relié :** personnages, lignées, factions, carte, intrigues et rédaction dans un seul espace [PRD §1].
- **Arbre généalogique + schéma relationnel :** prévu en Must (FR-42). Je n'ai pas vérifié si les concurrents l'ont.
- **Mobile :** retiré du MVP le 2026-12-17 (apps, widget, dictée après le MVP). Ce n'est plus un avantage au lancement.
- **Sans compte et hors ligne :** tout fonctionne sans compte, avec export libre [PRD FR-26, FR-27, FR-40].
- **IA optionnelle et maîtrisée :** désactivée par défaut, strict nécessaire envoyé, clé sur l'appareil, aperçu avant envoi [PRD FR-30, FR-44].
- **Note rapide en 5 secondes** et rangement sans IA [PRD FR-10, FR-11].
- **Design calme** (thème « Veillée ») : réponse directe à l'interface lourde de World Anvil (Trustpilot, forums) [PRD NFR-7, Web].
- **MVP plus léger :** la collaboration passe après le MVP, ce que la note PM du PRD recommandait.
- **Avancement réel :** 66 stories sur 73 sont `done` dans le sprint-status (1 en revue, 6 en backlog), dont synchronisation, collaboration et abonnement [Epics]. À confirmer par des tests sur appareils réels.

## 4. Inconvénients et risques
- **MVP non défini :** les priorités Must du pitch sont des hypothèses [PRD §11, question 11].
- **« Rédaction complète » non défini :** plan, objectifs, versions, compilation, export ? Aucune comparaison fonction par fonction avec Scrivener ou Campfire n'a été faite [PRD §11, question 8].
- **Carte « animée » et « temps réel » floue :** risque de coût élevé pour une promesse mal cadrée [Epics, story 4.13].
- **IA :** la promesse « sans IA » est abandonnée ; le message devient « IA optionnelle, strict nécessaire ». Ce que le fournisseur fait des données reste hors de notre contrôle. L'appel direct depuis l'appareil n'est pas garanti (certains fournisseurs bloquent le navigateur) [Epics, story 10.2].
- **Fonctions déjà construites mais masquées :** la collaboration (Epic 8) est terminée mais repoussée, donc du code à maintenir sans usage immédiat [Analyse].
- **Pas de desktop natif :** web/PWA et mobile seulement [Analyse].
- **Marque inconnue** face à des outils installés depuis des années, et plusieurs gros acteurs gratuits ou peu chers (Kanka, Scrivener à ~60 $).

## 5. Ce qui nous différencie
| Concurrent | Eux | Nous |
|---|---|---|
| [[Worldbuilding - Campfire, World Anvil, LegendKeeper, Kanka]] : Campfire | Manuscrit + monde, tarification par modules, ~12 $/mois | Hors ligne, sans compte, mobile, tout inclus, arbre généalogique prévu |
| World Anvil | Très profond, interface jugée lourde | Simplicité, calme, écriture intégrée |
| LegendKeeper | Wiki rapide, cartes, pas d'écriture | Rédaction complète dans le même outil |
| Kanka | Gratuit, orienté JDR | Écriture, mobile ; JDR en V2 |
| [[Scrivener]] | Puissance, achat unique, synchro iOS manuelle | Univers relié, synchro automatique, mobile soigné |
| [[Atticus]] | Écrire + formater, 147 $, hors ligne | Fiches, carte, intrigues ; il est meilleur sur la mise en page |
| [[Dabble]] | Cloud, 180 € à 468 €/an, promesse « pas d'IA » | Hors ligne, sans compte, IA optionnelle |
| [[Novelcrafter]] | IA au centre, clé personnelle (BYOK), 4 à 20 $/mois | IA secondaire et optionnelle ; univers visuel (carte, arbre) |
| [[Vellum]], [[Ulysses]], [[Plottr]] | Mise en page Mac, écriture Apple, planification seule | Multi-plateforme, écriture + univers |

## 6. Ce qui fait défaut pour être « pro » (état au 2026-12-17)
**Produit**
- Contenu exact du MVP, définition de « rédaction complète », de la carte animée et de « temps réel ».
- Prix et paliers non définis ; « Jeunes écrivains » / « Écrivains expérimentés » flous [PRD §11].
- Nom « Moonbook » en titre de travail, accroche absente [PRD §11].
- Offre sans abonnement après l'essai non définie.
- Ni objectifs de mots/statistiques ni correcteur dans le PRD ; Dabble les propose [Web, Analyse].
- Fonctions des concurrents non comparées une à une (généalogie, carte animée, IA).

**Technique et lancement** (d'après `questions-ouvertes.md` du 2026-12-16, à revérifier)
- Comptes développeur Apple et Google Play à créer ; story 9.7 (publication stores) en revue.
- Builds iOS et Android non vérifiés sur appareil ; infrastructure Azure non appliquée ; Entra External ID non testé.
- Redirection OIDC native non faite ; impression PDF dans Capacitor iOS à valider ; seuil du test de charge non fixé.
- Epic 10 (IA) entièrement en backlog.

**Marché**
- Aucun retour utilisateur fiable trouvé sur X ; un seul fil Reddit [Web].
- Aucun test avec de vrais auteurs ; indicateurs SM-1 à SM-5 non mesurés [PRD §9].
- Prix de Scrivener, Plottr et World Anvil non confirmés sur leurs sites ; slogan de Campfire non relevé.

## 7. Repères de prix (sites officiels, 2026-12-17)
- Achat unique : Scrivener ~60 $ (tiers), Atticus 147 $, Vellum 199,99 à 249,99 $.
- Abonnements : Ulysses 39,99 $/an, Dabble 180 à 468 €/an, Novelcrafter 4 à 20 $/mois, LegendKeeper 9 $/mois, Campfire ~12 $/mois (tiers, promo), World Anvil 54 à 99 $/an (tiers), Kanka dès ~5 $/mois (tiers).

## 8. Questions à trancher
1. Contenu du MVP (liste exacte des fonctions).
2. Que contient la rédaction « complète » ?
3. « Carte animée » et « temps réel » : calendrier du monde, frise temporelle, autre ?
4. L'IA génère-t-elle aussi du texte, ou seulement cartes et personnages ?
5. Tarification : achat unique, abonnement, ou les deux ? Qui est « Jeunes écrivains » ?
6. La mise en page pro (EPUB/PDF prêts pour KDP) reste-t-elle hors périmètre ?
7. Quand exposer la collaboration, déjà développée ?

## 9. Prochaines étapes proposées
- Trancher les questions 1 à 4, puis écrire l'accroche.
- Comparer fonction par fonction Moonbook / Campfire / Scrivener (généalogie, carte, intrigues, IA).
- Vérifier le build sur appareils réels et créer les comptes stores.
- Seconde passe de recherche : Reddit, X, avis App Store, puis tests avec de vrais auteurs avant de fixer les prix.
