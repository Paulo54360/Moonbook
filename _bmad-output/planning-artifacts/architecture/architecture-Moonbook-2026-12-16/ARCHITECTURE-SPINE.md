---
title: Architecture Moonbook
status: final
created: 2026-12-16
updated: 2026-12-16
---

# Architecture : Moonbook
Atelier d'univers pour écrivain(e)s, sur iOS, Android et navigateur. Ce document fixe les invariants qui gardent cohérentes les parties construites séparément. Tout le reste est du **seed** (vrai au départ, ensuite le code fait foi).

**Paradigme : local-first.** L'appareil est la source de vérité. Le serveur n'existe que pour la synchronisation et la collaboration des auteurs connectés. Sans compte, aucun appel réseau.

```mermaid
flowchart LR
  subgraph Appareil
    UI[React + Tiptap] --> Dexie[(Dexie / IndexedDB)]
    UI --> Y[Documents Yjs]
    Y --> Dexie
  end
  Y <-- WebSocket --> Hoc[Serveur Yjs]
  UI <-- HTTPS --> API[API TypeScript]
  API --> PG[(Postgres)]
  API --> Blob[(Stockage objet)]
  Hoc --> PG
  UI -. OIDC .-> IdP[Entra External ID]
  API -. valide jeton .-> IdP
```

```mermaid
flowchart LR
  Dev[Pull request] --> CI[GitHub Actions]
  CI -->|OIDC, sans secret| Az[Azure]
  Az --> D[dev] --> S[staging] --> P[prod]
  CI --> Stores[Fastlane : App Store / Play]
```

## Décisions

- **AD-1 Local-first** — Lie : client, API, synchro. Empêche : fonction qui exige le réseau ou un compte. Règle : toute fonction de la V1 marche hors ligne et sans compte ; la synchro est un ajout. [ADOPTÉ]
- **AD-2 Base unique** — Lie : client. Empêche : trois codes divergents. Règle : une seule application web React + TypeScript (Vite), emballée en apps iOS et Android par Capacitor. Pas de code natif métier. [ADOPTÉ]
- **AD-3 Stockage et texte** — Lie : modèle de données. Empêche : deux propriétaires pour une même donnée. Règle : le texte des chapitres est un document **Yjs** (édité par Tiptap) ; fiches, lieux, intrigues, liens et notes sont des tables **Dexie**. Un champ vit dans un seul des deux mondes. [ADOPTÉ]
- **AD-4 Identifiants stables** — Lie : toutes les entités. Empêche : liens cassés, conflits de synchro. Règle : identifiants générés côté client (UUID), jamais le nom ; les relations pointent vers l'identifiant.
- **AD-5 Étanchéité des livres** — Lie : modèle, API, droits. Empêche : fuite entre livres. Règle : chaque entité appartient à un seul Livre ; aucune référence entre Livres ; les droits se vérifient au niveau du Livre.
- **AD-6 Aucune IA sur les textes** — Lie : tout le code et les journaux. Empêche : fuite ou entraînement. Règle : aucun texte d'auteur n'est envoyé à un service d'IA ni écrit dans les journaux ou la télémétrie. [ADOPTÉ]
- **AD-7 Backend propre, conteneurisé** — Lie : serveur. Empêche : dépendance à un BaaS. Règle : une API TypeScript sans état, un serveur Yjs (Hocuspocus), Postgres managé, stockage objet, sur **Azure** (Container Apps), décrits en Terraform. [ADOPTÉ]
- **AD-8 Compte** — Lie : authentification. Empêche : mots de passe maison. Règle : OAuth 2.0 / OIDC via **Microsoft Entra External ID** (Google, Apple) ; l'API valide les jetons ; aucun mot de passe stocké par Moonbook. Repli : Keycloak ou Zitadel. [ADOPTÉ]
- **AD-9 Export libre** — Lie : données. Empêche : prise en otage. Règle : l'auteur peut toujours exporter un Livre en Archive documentée (format ouvert, assets inclus) et le réimporter, abonnement actif ou non.
- **AD-10 Aperçu et PDF côté client** — Lie : rendu du livre. Empêche : texte envoyé à un serveur. Règle : la mise en page (polices, formats, colonnes) et le PDF sont produits sur l'appareil avec CSS.
- **AD-11 Carte sans fond externe** — Lie : carte. Empêche : appels réseau tiers. Règle : la carte est une image importée ou dessinée (canvas/SVG) ; aucune tuile ni police externe.
- **AD-12 Monorepo et environnements** — Lie : dépôt, livraison. Empêche : dérive entre client, API et infra. Règle : monorepo pnpm sur GitHub (`apps/web`, `apps/api`, `packages/shared`, `infra/`) ; les types partagés vivent dans `packages/shared` ; environnements `dev`, `staging`, `prod` ; déploiement par GitHub Actions avec OIDC vers Azure, sans secret long durée.
- **AD-13 Secrets et exploitation** — Lie : infra. Empêche : secret dans le dépôt, panne silencieuse. Règle : secrets dans Azure Key Vault avec identités managées ; Terraform avec état distant verrouillé ; sauvegardes Postgres avec restauration testée ; OpenTelemetry vers Application Insights, alertes disponibilité/erreurs/latence.
- **AD-14 Interface** — Lie : client. Empêche : interface incohérente ou inaccessible. Règle : composants accessibles (Radix) et un design system défini avec `bmad-ux` ; i18n français/anglais dès le premier écran ; aucune chaîne en dur.
- **AD-15 Tests** — Lie : qualité. Règle : Vitest (unitaires), Playwright (parcours), et un test sur appareil réel pour Capacitor ; la CI bloque la fusion en cas d'échec.

## Données (seed)
Livre → Chapitres (Yjs), Fiches (avec Liens), Lieux (avec Présences), Intrigues, Notes, Carte (asset). Droits : propriétaire et Collaborateurs par Livre.

## Différé
Mode JDR et vue MJ ; impression et commande ; 3D ; page web publique ; abonnement et facturation (stores) ; recherche plein texte côté serveur ; chiffrement de bout en bout.

## Questions ouvertes
1. Vérifier avant de figer : versions de React, Vite, Tiptap, Yjs, Hocuspocus, Capacitor, Dexie.
2. Test à faire : Tiptap sur le WebView de Capacitor ; persistance Yjs + Dexie.
3. Azure : WebSocket sur Container Apps ; coût de Postgres Flexible Server.
4. Entra External ID : statut de Google (préversion ?).
5. Langage de développement : TypeScript supposé.
6. `infra/` dans le monorepo : supposé.
