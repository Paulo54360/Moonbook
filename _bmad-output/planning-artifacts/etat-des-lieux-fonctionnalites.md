# Moonbook : où en est chaque fonctionnalité

Mis à jour le 2026-12-18. On développe à partir de ce document. L'IA vient à la fin : l'app doit être 100 % utilisable et agréable sans elle.

**Légende** : ✅ fait · 🟡 fait mais pas vérifié à la main · ⬜ pas fait

**À savoir** : les statuts viennent du suivi de sprint et de la présence du code, pas d'un test écran par écran. Les tests automatiques de l'app passent (93 tests). Le lint n'a jamais tourné correctement.

---

## 1. Rédaction ✅

**Ce que ça fait** : on écrit son livre chapitre par chapitre, avec un aperçu en pages (poche, A5, grand format) et un mode concentration qui masque le reste.

**Comment** : éditeur Tiptap. Le texte de chaque chapitre est un document Yjs, sauvegardé dans le navigateur (IndexedDB) et prêt pour la synchronisation. Les réglages de page (police, taille, marges) sont enregistrés dans le livre.

**Reste** : rien de connu.

## 2. Rappel de fiche en écrivant ✅

**Ce que ça fait** : quand on tape le nom d'un personnage ou d'un lieu, une petite bulle montre sa fiche à côté du texte.

**Comment** : l'app repère les noms des fiches dans la phrase, sans tenir compte des accents ni des majuscules. Aucune IA.

## 3. Bibliothèque et accueil ✅

**Ce que ça fait** : liste des livres, création guidée du premier livre, et un accueil « Reprendre » qui montre le dernier chapitre ouvert, la dernière phrase écrite et les notes récentes.

**Comment** : tout est lu dans la base locale. La position de lecture est mémorisée à chaque ouverture.

## 4. Personnages, lieux et factions ✅

**Ce que ça fait** : une fiche par personnage, lieu ou faction, avec des champs libres et une description. Liste filtrable, fiche détaillée.

**Comment** : une seule table `sheets`, avec un type (personnage, lieu, faction). Les champs sont libres.

## 5. Liens entre personnages ✅

**Ce que ça fait** : relier deux fiches (allié, ennemi, avec un libellé) et voir la « toile » de toutes les relations.

**Comment** : table `links`. La toile est un schéma dessiné automatiquement, avec des traits colorés selon la relation.

## 6. Arbre généalogique 🟡

**Ce que ça fait** : un onglet « Arbre » dessine les familles par générations : parents, conjoints côte à côte, fratries. Les liens se créent depuis la fiche. L'app refuse un lien impossible (être son propre parent, boucle dans la famille).

**Comment** : un champ « parenté » ajouté aux liens existants, donc pas de nouvelle table. Le placement est calculé automatiquement ; les boîtes s'adaptent à la longueur du nom.

**Reste** : à revérifier visuellement après les dernières retouches, et avec un très grand arbre.

## 7. Tableaux d'images (moodboards) 🟡

**Ce que ça fait** : ajouter des images à une fiche de personnage ou de lieu pour garder l'ambiance. Elles s'affichent aussi dans le panneau d'une épingle sur la carte.

**Comment** : chaque fiche garde la liste de ses images (stockées en local).

**Reste** : vérification visuelle ; l'import depuis Pinterest n'est pas fait (question ouverte).

## 8. Intrigues ✅

**Ce que ça fait** : suivre une intrigue (ouverte ou résolue) sur une frise en quatre étapes : lancée, relancée, révélée, résolue. On y associe des personnages. Quand le texte mentionne une intrigue, l'app propose l'étape suivante.

**Comment** : table `plots`. La proposition est une règle simple, sans IA.

## 9. Notes rapides et boîte de réception ✅

**Ce que ça fait** : noter une idée en deux secondes, de n'importe où. Les notes arrivent dans une boîte de réception, puis on les range sur la bonne fiche.

**Comment** : table `notes`. Un bouton de dictée vocale existe sur mobile.

## 10. Recherche ✅

**Ce que ça fait** : une seule barre qui cherche dans les chapitres, les fiches et les notes.

**Comment** : recherche faite dans l'appareil, sans service externe.

## 11. La carte ✅ (avec deux exceptions)

**Ce que ça fait** :
- Importer une image de carte, ou dessiner la sienne (pinceaux de terrain, annulation, tampons, chemins, étiquettes courbes).
- Poser des épingles liées aux fiches de lieu, ouvrir une carte dans la carte (continent, ville, bâtiment).
- Afficher ou masquer des calques (terrain, tampons, routes, régions, étiquettes, lieux).
- Brouillard qui cache les zones non découvertes.
- Territoires de factions et relations entre elles (alliance, neutre, guerre).
- Exporter la carte en image.

**Comment** : dessin vectoriel (SVG) par calques. Tables `maps`, `pins`, `drawings`, `regions`. Le brouillard est une liste de zones révélées. Les tampons sont placés au hasard mais de façon reproductible.

**Ajouté le 2026-12-18 (étape 1 « plus d'outils ») 🟡** :
- **Sélectionner** : toucher un élément (tampon, chemin, étiquette, trait de pinceau, zone remplie) le sélectionne et affiche son cadre. On le glisse pour le déplacer.
- **Réglages de l'élément** : taille et rotation d'un tampon, style et épaisseur d'un chemin, taille d'une étiquette, terrain et opacité d'un pinceau ou d'une zone. Dupliquer et supprimer.
- **Remplir une zone** : on trace une boucle, elle se remplit du terrain choisi (île, lac, plaine).
- **Annulation** : tout est annulable ; les réglages par curseur comptent pour un seul pas.
- **Technique** : sélection par indice dans la liste du dessin (`selection.ts`), nouveau type d'élément « zone » (`fill`) rendu dans la couche de terrain, fusion des retouches dans l'historique (`useDrawing`). 6 tests ajoutés.
- **Limites connues** : le cadre de sélection d'un tampon est un peu plus large que le dessin ; le remplissage arrondit les angles ; la sélection n'est pas disponible sur téléphone (comme le dessin).

**Ajouté le 2026-12-18 (étape 2 « plus beau ») 🟡** :
- **Trois styles** au choix pour une carte dessinée (panneau Calques) : Nuit (par défaut), Parchemin (mer bleu-vert, terres crème, encre brune), Carte ancienne (papier vieilli, côtes à l'encre).
- **Rendu** : côtes arrondies, liseré le long du rivage, ombre portée du relief et grain de papier selon le style. Le style est enregistré avec la carte, il suit la synchronisation et il est repris par l'export en image.
- **Technique** : palettes par style dans `mapPalette.ts`, effets en filtres SVG (`MapEffects.tsx`) appliqués à la couche de terrain, palette fournie aux composants par un contexte React. 7 tests de contraste ajoutés.
- **Limites connues** : les effets ne s'appliquent qu'aux cartes dessinées, pas aux cartes importées ni au monde réel ; le liseré suit le contour extérieur des terres (pas les baies faites à la gomme) ; les traits à opacité réduite ne sont pas arrondis ; l'export garde un avertissement de console sans effet sur le fichier.

**Ajouté le 2026-12-18 (étape 3 « plus de contenu ») 🟡** :
- **Échelle** : dans Calques > Repères, on règle la largeur de la carte (km, miles ou lieues). Une barre d'échelle à valeur ronde s'affiche en bas à gauche, y compris à l'export.
- **Règle** : nouvel outil « Mesurer une distance » ; on pose des points, la distance totale s'affiche (demande l'échelle).
- **Grille** : quadrillage optionnel, mailles rondes en distance réelle si l'échelle est réglée.
- **Légende** : optionnelle, construite d'après ce qui est dessiné (terrains, chemins, symboles).
- **Symboles** : 8 nouveaux (phare, moulin, campement, ferme, palmier, cactus, mine, navire), 28 au total.
- **Corrigé** : les boutons +, − et Recentrer ne répondaient pas à la souris (la carte capturait le pointeur).
- **Fait depuis** : rose des vents. **À regarder** : l'export de la légende et de la grille n'a pas été regardé en grand format.

**Ajouté le 2026-12-18 (étape 4 « génération aléatoire », sans IA) 🟡** :
- Sur la page des cartes, trois boutons : **Une île**, **Un continent**, **Un archipel**. Chacun crée une carte dessinée déjà remplie : terre, forêts, montagnes et neige, fleuves, villes et ports, arbres et reliefs. Ensuite tout se modifie avec les outils habituels.
- **Technique** : `generateMap.ts`, bruit fractal en grille 80 × 53 avec décroissance vers les bords, seuils d'altitude pour les terrains, fleuves qui descendent vers la mer, villes en bord de côte. Une même graine redonne la même carte. 6 tests.
- **Corrigé au passage** : la vue ne se recentrait pas à l'ouverture d'une carte.
- **Fait depuis** : noms de lieux générés, régénérer une carte. Choix de la graine : fait (point 15).

**Ajouté ensuite, le 2026-12-18 (tout est commité et poussé)** :
- **Outils** : *Territoire* (entourer un pays ou un village crée ou lie une fiche faction ou lieu ; un clic sur la zone ouvre la fiche), *Relief* (monter ou creuser le terrain), outil *Lieu* dans la barre, libellés courts sous chaque outil, indication contextuelle en bas de carte, bouton *Régénérer*. Le contour fermé au pinceau se remplit tout seul.
- **Carte infinie** : plus de bord, on dessine où l'on veut, Recentrer et export portent sur tout le dessin.
- **Rendu** : contours irréguliers, fleuves effilés, montagnes hachurées, hachures de pente, rose des vents. Quatre styles : Nuit, Parchemin (par défaut), Carte ancienne, **Vieille toile** (mer tachée, terres ambrées, côtes à hachures d'encre, noms en onciale, massifs de montagnes en « M » serrés).
- **Génération** : noms de villes, **jusqu'à 36 hameaux nommés** (Port- près de la mer, Mont- près des cimes), nom de mer, de massif, de forêt et de lac, **lacs intérieurs et îlots**. Même graine, même carte.
- **Légende** : fixe à l'écran dans le coin bas-droit, discrète, où que l'on soit sur la carte (dans l'export elle reste au coin du dessin).
- **Fluidité** (mesure sans GPU) : 16 à 21 ms au repos, pics de 167 ms au zoom. À confirmer sur ta machine.
- **Technique** : `generateMap.ts`, `mapPalette.ts`, `MapEffects.tsx`, `MapScene.tsx`. 133 tests.

**Regard d'un jeune écrivain sur la carte, recette du 2026-12-18** :
Ce qui marche : état vide clair (générer en un clic), carte générée belle dès l'arrivée, outils lisibles, pose d'un lieu avec fiche, panneau « Présents ici », territoire vers fiche.
Ce qui gênait, tout traité le 2026-12-18 :
1. ✅ **Les noms générés ne sont pas des fiches** → chaque ville générée est maintenant un lieu avec sa fiche (visible dans Fiches > Lieux). « Régénérer » remplace les lieux : une fiche où tu as écrit est gardée, seulement détachée de la carte. Les hameaux restent du décor, mais chacun peut devenir un lieu avec fiche en un clic (point 14).
2. ✅ **Mobile** : le titre passe sur sa propre ligne, la légende fixe disparaît sous 900 px (elle reste dans l'export, et dans Calques).
3. ✅ **Noms qui se recouvrent** : le générateur réserve la place de chaque nom ; il le décale ou le retire s'il en gêne un autre (test ajouté).
4. ✅ **Lieu peu visible** : l'épingle est une pastille avec l'icône du lieu, plus un losange.
5. ✅ **Fenêtre Calques** : le style est en haut, les noms sont collés à leur case, « Largeur de la carte » donne un exemple.
6. ✅ **Options du Brouillard** : elles flottent sous la barre, la carte ne bouge plus.
7. ✅ **Panneau d'un lieu** : il s'ouvre en volet à droite sur écran large, la carte reste visible derrière ; la présence se saisit en colonne.
8. ✅ **Pose d'un lieu** : on peut choisir une fiche de lieu existante au lieu d'en créer une.
9. ✅ **Fleuves parallèles** : un fleuve qui en longe un autre est écarté (embouchure exceptée).
11. ✅ **Rose des vents, échelle et grille** suivent la zone dessinée sur la carte infinie (la grille couvre tout le dessin).
12. ✅ Vérifiés en recette : thème sombre de l'app avec les styles de carte, écran de 760 px, téléphone de 390 px (carte bien cadrée, légende masquée).
13. ✅ Sur écran étroit, le zoom remonte au-dessus du bouton rond des notes. **Reste** : un relief sculpté à la main n'a pas les hachures de côte (elles suivent les traits de terrain, pas le relief).
14. ✅ **Hameau en lieu** : avec l'outil Choisir, un hameau (point ou nom) propose « Faire un lieu avec fiche » : il devient une épingle avec sa fiche de lieu.
15. ✅ **Graine** : dans Calques, une carte générée affiche sa graine ; en taper une autre régénère la carte (même nombre, même carte).
10. ✅ **Style par défaut** : les cartes générées sont en Vieille toile ; les cartes dessinées à la main restent en Parchemin.

**Exceptions** :
- 🟡 **Carte du monde réel hors ligne** : le code existe (MapLibre + fichier de carte local), jamais testé avec un vrai fichier.
- ⬜ **Carte animée / avancée du monde** : pas faite. Il faut d'abord définir ce que veut dire « temps réel » pour toi.

## 12. Export et import ✅

**Ce que ça fait** :
- **Sortir** : archive complète du livre (ZIP), Markdown, Word, EPUB, PDF, carte en image.
- **Entrer** : archive Moonbook, documents (txt, md, html, docx, odt, rtf, epub), images et polices, fiches depuis un CSV, un JSON ou du texte.

**Comment** : l'archive contient un fichier `moonbook.json` plus les images. L'import de fiches propose la correspondance des colonnes et signale les doublons.

**Reste** : 🟡 le PDF passe par l'impression du navigateur ; à vérifier sur plusieurs navigateurs.

## 13. Données et confidentialité ✅

**Ce que ça fait** : une page explique où sont les données (sur l'appareil), permet de tout effacer, et l'export reste possible même après la fin d'un abonnement.

**Reste** : le texte « aucune IA ne lit tes textes » restera faux quand l'IA sera activée. À corriger avec l'IA.

## 14. Compte et synchronisation entre appareils 🟡

**Ce que ça fait** : se connecter, retrouver son univers sur plusieurs appareils, supprimer son compte. Optionnel : l'app marche sans compte.

**Comment** : chaque modification locale est mise en file, puis envoyée à un serveur (Fastify + PostgreSQL, hébergé sur Azure). La fusion se fait champ par champ. Les images vont dans un stockage Azure. La connexion utilise OIDC.

**Reste** : jamais testé avec un vrai compte, deux appareils et un vrai déploiement.

## 15. Écrire à plusieurs 🟡

**Ce que ça fait** : inviter quelqu'un, lui donner un rôle (propriétaire, éditeur, lecteur), voir qui écrit en direct, résoudre les conflits, revenir à une ancienne version d'un chapitre.

**Comment** : serveur de collaboration Hocuspocus pour le texte. Les conflits sur les fiches sont proposés à l'utilisateur, avec un historique conservé.

**Reste** : même réserve que la synchronisation, jamais testé à deux vraies personnes.

## 16. Abonnement 🟡

**Ce que ça fait** : essai de 14 jours, deux paliers payants, version gratuite limitée, gestion et arrêt de l'abonnement.

**Comment** : le serveur calcule le palier. Les paiements passent par une adresse configurable et un webhook signé.

**Reste** : **aucun prestataire de paiement n'est branché**. La souscription est simulée. Pages légales à faire relire.

## 17. Mobile 🟡

**Ce que ça fait** : application iPhone et Android, ouverture directe sur la note rapide, widget, dictée vocale.

**Comment** : Capacitor enveloppe l'app web. Widgets natifs en Swift et Java.

**Reste** : rien n'a été compilé ni lancé sur un appareil. Publication sur les stores reportée après le MVP.

## 18. Site et lancement 🟡

**Ce que ça fait** : page d'accueil publique et déploiement de l'app web.

**Comment** : configuration Vercel prête (repli SPA, en-têtes de sécurité).

**Reste** : déploiement non vérifié.

---

## 19. IA : à la fin ⬜

Rien dans l'app ne dépend de l'IA. Elle est désactivée par défaut.

**Déjà fait (en revue)** : interrupteur d'activation, réglage de la clé et du service (stockés sur l'appareil, jamais synchronisés ni exportés), génération d'un brouillon de personnage avec aperçu de ce qui part.

**Plus tard** : génération de carte (texte vers lieux), texte « aucune IA » à rendre conditionnel.

---

## Ce qui reste avant de dire « l'app est complète sans IA »

1. Recette à la main : arbre, moodboards, cartes.
2. Lint à faire passer.
3. Définir le « temps réel » pour la carte animée.
4. Choisir un prestataire de paiement.
5. Tester la synchronisation et la collaboration en vrai.
6. Commiter : rien n'est enregistré pour l'arbre, les moodboards et l'IA.

---

## Recette automatisée du 2026-12-18 (arbre, moodboards, carte)

Faite avec Playwright sur le jeu de données, captures relues à l'œil. Pas de pilotage manuel d'un vrai navigateur.

**Ce qui marche** : import du jeu de données, arbre (clair et sombre), refus d'une boucle de parenté avec un message clair, ajout d'un lien de parenté, moodboard (3 images, conservées après rechargement, fichier invalide refusé avec un message), carte dessinée (pinceau, tampons, chemin, étiquette courbe, lieu avec fiche et personnages présents), fenêtres Calques et Export.

**Défauts trouvés et corrigés le même jour**
1. Arbre : un trait commun trompeur → un trait par famille, enfants placés sous leurs parents.
2. Arbre sur téléphone : illisible → il défile horizontalement.
3. Moodboard : bouton brut du navigateur → vrai bouton « Ajouter des images ».
4. Fenêtre de parenté : « Aldric est… [parent] de [Corvin] ».
5. Carte : contraste insuffisant → palette revue (terres au moins 3:1 face à la mer, encre claire, halo sombre autour des textes, routes et fleuves plus clairs).

**Défauts restants**
6. Carte, mise en page : après avoir posé un lieu, la zone de la carte était décalée vers la droite sur une capture. À vérifier à la main.
7. Fiche : un trait vide s'affiche au-dessus de « Ajouter un lien » quand il n'y a aucun lien (détail).

**Non testé** : brouillard, territoires de faction, cartes imbriquées, téléchargement réel de l'export, conservation de la carte après rechargement, carte importée depuis une image, carte du monde réel.
