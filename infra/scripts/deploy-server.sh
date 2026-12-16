#!/usr/bin/env bash
# Déploie une image de l'API et du serveur Yjs dans un environnement.
# Ordre : migration, nouvelle révision à 0 % de trafic, test de santé sur l'adresse propre à cette révision,
# bascule du trafic, puis désactivation des anciennes révisions. En cas d'échec, la nouvelle est désactivée
# et le trafic reste sur l'ancienne.
set -euo pipefail

ENVIRONMENT="${1:?environnement (dev, staging, prod)}"
TAG="${2:?etiquette de version}"
REGISTRY="${3:?serveur du registre partage}"
RUN_ID="${GITHUB_RUN_ID:-$(date +%s)}-${GITHUB_RUN_ATTEMPT:-1}"

RG="rg-moonbook-${ENVIRONMENT}"
MIGRATE_JOB="caj-moonbook-${ENVIRONMENT}-migrate"

log() { echo "::notice::$*"; }
fail() {
  echo "::error::$*"
  exit 1
}

wait_for_job() {
  local execution="$1" status=""
  for _ in $(seq 1 60); do
    status="$(az containerapp job execution show -g "$RG" -n "$MIGRATE_JOB" --job-execution-name "$execution" --query properties.status -o tsv)"
    case "$status" in
      Succeeded) return 0 ;;
      Failed | Stopped) fail "Migration en échec (${status})" ;;
    esac
    sleep 10
  done
  fail "Migration trop longue"
}

migrate() {
  log "Migration du schéma (${ENVIRONMENT})"
  az containerapp job update -g "$RG" -n "$MIGRATE_JOB" --image "${REGISTRY}/moonbook-migrate:${TAG}" -o none
  wait_for_job "$(az containerapp job start -g "$RG" -n "$MIGRATE_JOB" --query name -o tsv)"
}

healthy() {
  local url="$1"
  for _ in $(seq 1 30); do
    curl -fsS --max-time 5 "$url" > /dev/null && return 0
    sleep 10
  done
  return 1
}

deactivate_others() {
  local app="$1" keep="$2" revision
  for revision in $(az containerapp revision list -g "$RG" -n "$app" --query "[?properties.active && name!='${keep}'].name" -o tsv); do
    az containerapp revision deactivate -g "$RG" -n "$app" --revision "$revision" -o none
  done
}

deploy_app() {
  local service="$1" path="$2"
  local app="ca-moonbook-${ENVIRONMENT}-${service}"
  local current suffix revision fqdn
  current="$(az containerapp revision list -g "$RG" -n "$app" --query "[?properties.trafficWeight > \`0\`] | [0].name" -o tsv)"
  [[ -n "$current" ]] && az containerapp ingress traffic set -g "$RG" -n "$app" --revision-weight "${current}=100" -o none

  suffix="r${TAG:0:7}-${RUN_ID}"
  revision="${app}--${suffix}"
  log "Nouvelle révision ${revision} (sans trafic)"
  az containerapp update -g "$RG" -n "$app" --image "${REGISTRY}/moonbook-${service}:${TAG}" --revision-suffix "$suffix" -o none
  fqdn="$(az containerapp revision show -g "$RG" -n "$app" --revision "$revision" --query properties.fqdn -o tsv)"

  if ! healthy "https://${fqdn}${path}"; then
    az containerapp revision deactivate -g "$RG" -n "$app" --revision "$revision" -o none
    fail "${revision} ne répond pas : le trafic reste sur ${current:-aucune révision}"
  fi
  az containerapp ingress traffic set -g "$RG" -n "$app" --revision-weight "${revision}=100" -o none
  deactivate_others "$app" "$revision"
  log "${app} sert ${revision}"
}

migrate
deploy_app api /health
deploy_app collab /
