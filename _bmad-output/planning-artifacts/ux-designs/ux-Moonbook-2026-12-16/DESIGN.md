---
status: final
updated: 2026-12-16
name: Moonbook
description: Atelier d'univers pour écrivain(e)s. Art déco minimal sur fond brun chaud, un seul accent ambre, un signet pour signature.
colors:
  surface-base: '#171210'
  surface-raised: '#1f1915'
  surface-high: '#28211c'
  surface-top: '#342b25'
  text-primary: '#ece2d4'
  text-secondary: '#b7a893'
  text-subtle: '#a09280'
  line: '#ece2d41f'
  line-strong: '#ece2d44d'
  accent: '#d9975b'
  on-accent: '#1a120c'
  accent-wash: '#d9975b26'
typography:
  display: { fontFamily: 'Cormorant Garamond', fontSize: 30px, fontWeight: 400, lineHeight: 1.1 }
  title: { fontFamily: 'Cormorant Garamond', fontSize: 24px, fontWeight: 400, lineHeight: 1.2 }
  deco-label: { fontFamily: 'Poiret One', fontSize: 13px, fontWeight: 400, letterSpacing: 0.2em, note: 'capitales, jamais en dessous de 13px' }
  reading: { fontFamily: 'Literata', fontSize: 18px, fontWeight: 400, lineHeight: 1.75 }
  body: { fontFamily: 'Atkinson Hyperlegible Next', fontSize: 16px, fontWeight: 400, lineHeight: 1.5 }
  caption: { fontFamily: 'Atkinson Hyperlegible Next', fontSize: 13px, fontWeight: 400, lineHeight: 1.4 }
rounded:
  none: 0px
  sm: 4px
  md: 8px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '8': 32px
  '12': 48px
  margin-mobile: 20px
components:
  button-primary: { backgroundColor: '{colors.accent}', textColor: '{colors.on-accent}', typography: '{typography.deco-label}', rounded: '{rounded.none}', padding: 14px 26px }
  button-secondary: { backgroundColor: transparent, textColor: '{colors.text-secondary}', typography: '{typography.title}', rounded: '{rounded.none}' }
  card-resume: { backgroundColor: '{colors.surface-base}', textColor: '{colors.text-primary}', rounded: '{rounded.none}', padding: 24px 20px }
  list-row: { backgroundColor: transparent, textColor: '{colors.text-primary}', padding: 14px 0 }
  tab-bar: { backgroundColor: '{colors.surface-raised}', textColor: '{colors.text-subtle}', padding: 12px 6px 22px }
  input-text: { backgroundColor: '{colors.surface-raised}', textColor: '{colors.text-primary}', rounded: '{rounded.sm}', padding: 12px 16px }
---

## Marque et style
Un atelier calme, éclairé comme une pièce à la braise. Le ton est **minimaliste, feutré et lisible**. L'Art déco apparaît par petites touches : un double cadre pour la reprise, un éventail de lignes pour les états vides, des capitales fines pour les étiquettes. Tout le reste est nu. Moonbook ne ressemble ni à un outil de bureau ni à un modèle d'application générique.

Signature : le **signet**, un ruban ambre qui marque où l'auteur s'est arrêté. Il fait aussi le logo (voir Composants).

## Couleurs
Des neutres teintés chaud, jamais de noir pur. La profondeur vient de surfaces plus claires, pas d'ombres.
- `{colors.surface-base}` à `{colors.surface-top}` : quatre niveaux d'élévation, du fond aux éléments les plus hauts.
- `{colors.text-primary}` pour le texte principal ; `{colors.text-secondary}` pour le soutien ; `{colors.text-subtle}` pour les légendes. Contrastes mesurés : primary 10,8:1 à 14,5:1, secondary 5,95:1 à 7,99:1, subtle 4,56:1 à 6,12:1 sur toutes les surfaces (AA tenu).
- `{colors.accent}` est **le seul accent**, une ou deux fois par écran : bouton principal, signet, lieu courant sur la carte, curseur. Jamais pour décorer.
- Pas de dégradé, pas de lueur, pas de couleur sémantique vive : un état se dit par le texte et la forme, pas par une couleur seule.

## Typographie
Quatre familles, chacune avec un rôle. L'échelle suit un ratio de 1,25 : 13, 16, 20, 25, 31.
- **Cormorant Garamond** : titres et phrases de reprise.
- **Poiret One** : étiquettes déco en capitales espacées et libellé du bouton principal, jamais sous 13 px, jamais en texte courant.
- **Literata** : le texte que l'auteur écrit et lit, conçue pour le livre.
- **Atkinson Hyperlegible Next** : interface, légendes, compteurs.
Deux graisses au plus par écran. Pas de gras 800/900. L'emphase se fait par la couleur ou la taille, pas par l'italique, sauf pour les citations du manuscrit.

## Mise en page et espacements
Grille de 4 px : tous les espaces sont des multiples de 4. Marge de 20 px sur mobile. Les éléments d'un même groupe sont plus proches entre eux qu'avec leurs voisins. Un seul point focal par écran. Les listes alternent filets fins, pas de cartes empilées.

## Élévation et profondeur
Aucune ombre portée. Un élément « plus haut » prend une surface plus claire (`{colors.surface-high}` puis `{colors.surface-top}`) ou un filet `{colors.line-strong}`. Les feuilles basses (fiche d'un lieu) montent depuis le bas avec un filet ambre fin sur leur bord supérieur.

## Formes
Angles vifs (`{rounded.none}`) pour les boutons et cadres, c'est la marque du déco. Les champs de saisie ont `{rounded.sm}` pour rester accueillants. Pas de pilules, pas de coins très arrondis.

## Composants
- **Logo (signet)** : un ruban vertical à pointe en V, trait ambre de 1,4 px, deux lignes de texte stylisées à l'intérieur, suivi du mot « MOONBOOK » en `{typography.deco-label}`. En petit (barre du haut) : le signet seul avec le mot.
- **Reprise (`card-resume`)** : double cadre (un filet `{colors.accent}` et un filet `{colors.line-strong}`, 6 px d'écart), étiquette déco, titre, phrase du manuscrit en italique Cormorant, bouton principal, lien secondaire. **Un seul par écran.**
- **Bouton principal** : plein ambre, texte `{colors.on-accent}` (7,5:1), capitales Poiret One. **Bouton secondaire** : texte souligné, sans fond.
- **Ligne de liste** : titre Cormorant 20 px, sous-titre en italique `{colors.text-subtle}`, compteur à droite, filet `{colors.line}` dessous.
- **Barre d'onglets** : cinq entrées (Accueil, Écrire, Fiches, Carte, Fils), icônes au trait de 1,4 px, l'actif en `{colors.text-primary}` avec l'icône en ambre.
- **État vide** : éventail de lignes ambre à 70 % d'opacité, un titre, une phrase d'aide, un bouton.
- **Épingle de carte** : losange. L'actuelle est ambre avec un halo `{colors.accent-wash}` ; les autres sont `{colors.text-subtle}`.

## À faire et à éviter
- À faire : un point focal par écran ; l'accent rare ; des filets plutôt que des cartes ; des tailles de la grille ; du vrai contenu de l'auteur.
- À éviter : emoji, dégradés, halos, effets de verre, pilules, badges « Pro/New », titres qui saluent, points d'exclamation, trois cartes identiques côte à côte, animation de survol qui grossit, rebonds.
- Le déco ne gagne pas les écrans d'écriture : pas d'ornement autour du texte de l'auteur.
