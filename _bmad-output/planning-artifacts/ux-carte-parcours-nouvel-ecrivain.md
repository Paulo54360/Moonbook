# Carte — parcours d'un jeune écrivain qui découvre l'outil

Date : 2026-12-18. Méthode : parcours réel dans le navigateur (Playwright) sur un livre vierge, en se mettant à la place de quelqu'un qui n'a jamais vu l'outil.

## Points bloquants trouvés

| # | Blocage | Statut |
|---|---|---|
| 1 | L'écran vide mettait « Importer une carte » en bouton principal : un débutant n'a pas d'image. « Monde réel » ne veut rien dire. | **Corrigé** : générer (île, continent, archipel) en premier et en principal, puis dessiner, importer ; « Carte du monde réel ». |
| 2 | Carte vierge : grand rectangle sombre, aucune indication de quoi faire. | **Corrigé** : indication au-dessus de la carte pour chaque outil. |
| 3 | Style par défaut « Nuit », sombre et peu engageant. | **Corrigé** : les nouvelles cartes dessinées démarrent en Parchemin. |
| 4 | Le pinceau tracé en contour donne un anneau : l'intérieur reste de la mer. Il fallait deviner l'outil « Remplir ». | **Corrigé** : un contour fermé se remplit tout seul (testé). |
| 5 | Barre d'outils en icônes seules ; mots obscurs (Tampon, Territoire, Relief). | **Atténué** par les indications ; infobulles déjà présentes. À revoir : libellés visibles. |
| 6 | La rangée d'options pousse la carte de 60 px à chaque changement d'outil (saut de mise en page). | **Corrigé** : les options flottent sous la barre ; l'indication passe en bas de la carte. |
| 7 | « Poser un lieu » est sous la carte, hors de la barre d'outils : peu découvrable. | **À faire** |
| 8 | Une carte générée ne peut pas être « relancée » sans en recréer une. | **À faire** (bouton Régénérer avec confirmation) |
| 9 | Pas de noms de lieux proposés après génération. | **À faire** (noms générés) |
| 10 | Icônes Calques / Exporter / Supprimer sans texte, Supprimer voisin d'Exporter. | **À faire** |
