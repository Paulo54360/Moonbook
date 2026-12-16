# Moonbook

Atelier d'écriture calme pour construire un roman du premier jet au livre mis en page : hors ligne, sans compte imposé, sans IA sur les textes, avec archive ouverte et synchronisation multi-appareils facultative.

## Structure du monorepo

- `apps/web` — Application web React + TypeScript + Vite (PWA) emballée par Capacitor pour iOS et Android.
- `apps/api` — API Fastify sans état (synchronisation champ par champ, partage, historique, abonnements) et serveur de collaboration Yjs (Hocuspocus) persisté dans PostgreSQL.
- `packages/shared` — Modèles de données, règles de fusion CRDT/champ par champ et types partagés.
- `infra/` — Infrastructure Azure en Terraform (`bootstrap`, `identity`, `modules/platform`, `envs/{dev,staging,prod}`) et scripts de déploiement avec retour arrière automatique.
- `apps/web/fastlane/` — Chaînes de publication TestFlight / Google Play, fiches stores FR/EN, déclarations de confidentialité et checklist sur appareils réels.

## Versions principales

| Outil / dépendance | Version |
| --- | --- |
| Node.js | `>= 24` (`.nvmrc` : `26`) |
| pnpm | `12.29.0` |
| React | `19.3.1` |
| Vite | `8.4.3` |
| TypeScript | `~6.0.3` |
| Tiptap | `3.35.2` |
| Yjs / Hocuspocus | `13.6.33` / `4.10.0` (serveur), `4.11.0` (client) |
| Dexie | `4.4.7` |
| Capacitor | `9.2.0` |
| Fastify | `5.12.9` |
| Vitest | `5.1.2` |
| Playwright | `1.66.0` |

## Démarrage local

```bash
pnpm install
pnpm dev
```

L'application web fonctionne entièrement hors ligne et sans serveur. Pour lancer aussi PostgreSQL et le stockage objet émulé (Azurite) :

```bash
docker compose up -d postgres azurite
pnpm --filter @moonbook/api migrate
pnpm --filter @moonbook/api dev:api
pnpm --filter @moonbook/api dev:collab
```

## Vérifications et tests

```bash
pnpm lint        # ESLint sur tout le monorepo
pnpm typecheck   # TypeScript (shared, api, web)
pnpm build       # Build complet + génération PWA
pnpm test        # Tests unitaires (web + api hors base)
pnpm e2e         # Parcours Playwright desktop et mobile
```

Pour exécuter la suite complète des tests d'intégration serveur (synchronisation, collaboration Yjs, partage, abonnements) contre PostgreSQL local :

```bash
docker compose up -d --wait postgres
TEST_DATABASE_URL="postgres://moonbook:moonbook-local@127.0.0.1:5433/moonbook" pnpm --filter @moonbook/api test
docker compose stop postgres
```

## Mobile et infrastructure

- Builds mobiles : `pnpm --filter @moonbook/web cap:sync`, puis Fastlane (`apps/web/fastlane/Fastfile`).
- Infrastructure Azure : voir [infra/README.md](infra/README.md).
- Décisions en attente avant mise en production : voir [_bmad-output/implementation-artifacts/questions-ouvertes.md](_bmad-output/implementation-artifacts/questions-ouvertes.md).
