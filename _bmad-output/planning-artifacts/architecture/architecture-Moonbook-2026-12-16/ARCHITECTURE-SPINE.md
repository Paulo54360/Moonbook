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

- **AD-1 Local-first** — Binds : client, API, synchro. Prevents : fonction qui exige le réseau ou un compte. Rule : toute fonction de la V1 marche hors ligne et sans compte ; la synchro est un ajout. [ADOPTED]
- **AD-2 Base unique** — Binds : client. Prevents : trois codes divergents. Rule : une seule application web React + TypeScript (Vite), emballée en apps iOS et Android par Capacitor. Pas de code natif métier. [ADOPTED]
- **AD-3 Stockage et texte** — Binds : modèle de données. Prevents : deux propriétaires pour une même donnée. Rule : le texte des chapitres est un document **Yjs** (édité par Tiptap) ; fiches, lieux, intrigues, liens et notes sont des tables **Dexie**. Un champ vit dans un seul des deux mondes. [ADOPTED]
- **AD-4 Identifiants stables** — Binds : toutes les entités. Prevents : liens cassés, conflits de synchro. Rule : identifiants générés côté client (UUID), jamais le nom ; les relations pointent vers l'identifiant.
- **AD-5 Étanchéité des livres** — Binds : modèle, API, droits. Prevents : fuite entre livres. Rule : chaque entité appartient à un seul Livre ; aucune référence entre Livres ; les droits se vérifient au niveau du Livre.
- **AD-6 Aucune IA sur les textes** — Binds : tout le code et les journaux. Prevents : fuite ou entraînement. Rule : aucun texte d'auteur n'est envoyé à un service d'IA ni écrit dans les journaux ou la télémétrie. [ADOPTED]
- **AD-7 Backend propre, conteneurisé** — Binds : serveur. Prevents : dépendance à un BaaS. Rule : une API TypeScript sans état, un serveur Yjs (Hocuspocus), Postgres managé, stockage objet, sur **Azure** (Container Apps), décrits en Terraform. [ADOPTED]
- **AD-8 Compte** — Binds : authentification. Prevents : mots de passe maison. Rule : OAuth 2.0 / OIDC via **Microsoft Entra External ID** (Google, Apple) ; l'API valide les jetons ; aucun mot de passe stocké par Moonbook. Repli : Keycloak ou Zitadel. [ADOPTED]
- **AD-9 Export libre** — Binds : données. Prevents : prise en otage. Rule : l'auteur peut toujours exporter un Livre en Archive documentée (format ouvert, assets inclus) et le réimporter, abonnement actif ou non.
- **AD-10 Aperçu et PDF côté client** — Binds : rendu du livre. Prevents : texte envoyé à un serveur. Rule : la mise en page (polices, formats, colonnes) et le PDF sont produits sur l'appareil avec CSS.
- **AD-11 Carte sans fond externe** — Binds : carte. Prevents : appels réseau tiers. Rule : la carte est une image importée ou dessinée (canvas/SVG) ; aucune tuile ni police externe.
- **AD-12 Monorepo et environnements** — Binds : dépôt, livraison. Prevents : dérive entre client, API et infra. Rule : monorepo pnpm sur GitHub (`apps/web`, `apps/api`, `packages/shared`, `infra/`) ; les types partagés vivent dans `packages/shared` ; environnements `dev`, `staging`, `prod` ; déploiement par GitHub Actions avec OIDC vers Azure, sans secret long durée.
- **AD-13 Secrets et exploitation** — Binds : infra. Prevents : secret dans le dépôt, panne silencieuse. Rule : secrets dans Azure Key Vault avec identités managées ; Terraform avec état distant verrouillé ; sauvegardes Postgres avec restauration testée ; OpenTelemetry vers Application Insights, alertes disponibilité/erreurs/latence.
- **AD-14 Interface** — Binds : client. Prevents : interface incohérente ou inaccessible. Rule : composants accessibles (Radix) et un design system défini avec `bmad-ux` ; i18n français/anglais dès le premier écran ; aucune chaîne en dur.
- **AD-15 Tests** — Binds : qualité. Rule : Vitest (unitaires), Playwright (parcours), et un test sur appareil réel pour Capacitor ; la CI bloque la fusion en cas d'échec.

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
