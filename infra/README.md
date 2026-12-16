# Infrastructure Moonbook (Azure, Terraform)

Tout est décrit en code. Aucun secret dans le dépôt : GitHub Actions se connecte à Azure par OIDC (identité fédérée), les applications utilisent des identités managées, et les rares secrets vivent dans Key Vault.

## Structure

| Dossier | Rôle |
|---|---|
| `bootstrap/` | Appliqué une fois à la main par un administrateur : état Terraform (versionné, sans clé partagée), registre d'images partagé avec purge hebdomadaire, groupes de ressources des environnements, identités GitHub OIDC. |
| `identity/` | Applications Entra External ID (API avec permission `sync`, app SPA avec PKCE). Appliqué à la main par un administrateur du locataire externe, un espace de travail Terraform par environnement. La CI n'a aucun droit sur ce locataire. |
| `modules/platform/` | Un environnement complet dans son groupe de ressources : réseau privé, Postgres Flexible Server, stockage des assets, Key Vault, Container Apps (API, serveur Yjs, tâche de migration), Static Web App, Application Insights et alertes. |
| `envs/{dev,staging,prod}/` | Mêmes modules, variables propres (`TFVARS_DEV|STAGING|PROD` en JSON dans GitHub). |
| `scripts/deploy-server.sh` | Migration, nouvelle révision sans trafic, santé vérifiée sur l'adresse de la révision, bascule, désactivation des anciennes ; en cas d'échec, le trafic ne bouge pas. |
| `scripts/restore-check.sh` | Restauration à un instant donné sur un serveur temporaire du même réseau privé, vérification, suppression. |

## Identités et droits (moindre privilège)

| Identité | Déclenchée par | Droits |
|---|---|---|
| `moonbook-github-plan` | pull requests | Lecture des groupes `rg-moonbook-*`, lecture de l'état. Plan sans verrou. |
| `moonbook-github-build` | environnement GitHub `build` | `AcrPush` sur le registre partagé. |
| `moonbook-github-deploy-<env>` | environnement GitHub `<env>` | Contributor sur son seul groupe ; attribution de rôles limitée par condition ABAC à AcrPull, Key Vault Secrets User/Officer, Storage Blob Data Contributor/Delegator. |
| `id-moonbook-<env>-app` | API et serveur Yjs | Lecture/écriture du conteneur `assets`, délégation SAS, lecture du secret App Insights, `AcrPull`, rôle Postgres limité aux données. |
| `id-moonbook-<env>-migrate` | tâche de migration | Administrateur Entra de Postgres (risque accepté : tâche lancée seulement par la CI), `AcrPull`. |

## Mise en route

1. `cd infra/bootstrap && terraform init && terraform apply -var github_repository=<propriétaire>/<dépôt>`, puis migrer son état vers le compte créé (`terraform init -migrate-state` avec le backend azurerm).
2. Reporter la sortie `github_variables` : variables de dépôt, et `AZURE_CLIENT_ID` dans chacun des environnements GitHub `build`, `dev`, `staging`, `prod`. Mettre des relecteurs obligatoires sur `prod`.
3. Créer le locataire Entra External ID dans le portail, y ajouter Google et Apple comme fournisseurs, puis `cd infra/identity && terraform workspace select -or-create dev && terraform apply -var environment=dev -var tenant_id=… -var 'redirect_uris=[…]'` (et de même pour staging et prod).
4. Lancer le job `build` de `deploy-server.yml` une première fois (workflow_dispatch) pour pousser une image ; renseigner `TFVARS_<ENV>` avec `registry_name`, `initial_image_tag` (ce SHA), `alert_email`, `web_origins`, `oidc_issuer`, `oidc_audience`.
5. Pousser sur `main` : `infra.yml` applique dev → staging → prod ; `deploy-server.yml` construit une fois et promeut la même image.

## Local

`docker compose up -d postgres azurite` puis `TEST_DATABASE_URL=postgres://moonbook:moonbook-local@127.0.0.1:5433/moonbook pnpm --filter @moonbook/api test`.
`docker compose --profile full up -d` lance aussi l'API (8080) et le serveur Yjs (8081).

## Coût mensuel estimé (avant staging)

Ordre de grandeur en euros, région France Centre, trafic faible. Prix publics à vérifier au moment du déploiement.

| Ressource | dev | prod |
|---|---|---|
| Postgres Flexible (B1ms / D2ds_v5 + HA zone) | ~15 € | ~280 € |
| Container Apps (consommation, mise en veille en dev) | ~0–5 € | ~40 € |
| Stockage objet + état | ~1 € | ~5 € |
| Log Analytics / App Insights (rétention 30 j) | ~5 € | ~25 € |
| Registre partagé (Standard, pour les trois environnements) | ~18 € | — |
| Key Vault, Static Web App (Free / Standard) | ~0 € | ~9 € |
| **Total** | **~45 €** | **~360 €** |

Le poste principal en prod est la haute disponibilité de Postgres. Sans elle, compter environ 140 €.

## Sauvegardes

Sauvegardes automatiques : 7 jours en dev et staging, 35 jours géo-redondants en prod.
`scripts/restore-check.sh <env>` doit passer en staging avant la première mise en production, puis chaque trimestre.
