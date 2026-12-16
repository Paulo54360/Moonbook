#!/usr/bin/env bash
# Test de restauration (Story 7.2) : recrée la base à un instant donné sur un serveur temporaire du même réseau privé,
# vérifie que les données y sont, puis supprime le serveur temporaire.
set -euo pipefail

ENVIRONMENT="${1:?environnement}"
POINT_IN_TIME="${2:-$(date -u -d '-15 minutes' +%Y-%m-%dT%H:%M:%SZ 2> /dev/null || date -u -v-15M +%Y-%m-%dT%H:%M:%SZ)}"
RG="rg-moonbook-${ENVIRONMENT}"
SOURCE="$(az postgres flexible-server list -g "$RG" --query "[?!contains(name, '-restore-')] | [0].name" -o tsv)"
[[ -n "$SOURCE" ]] || { echo "Aucun serveur source dans ${RG}" >&2; exit 1; }
TARGET="${SOURCE}-restore-$(date +%s)"
JOB="caj-moonbook-${ENVIRONMENT}-migrate"
SUBNET="$(az network vnet subnet show -g "$RG" --vnet-name "vnet-moonbook-${ENVIRONMENT}" -n snet-postgres --query id -o tsv)"
DNS_ZONE="$(az network private-dns zone list -g "$RG" --query "[?contains(name, 'postgres')] | [0].id" -o tsv)"

cleanup() { az postgres flexible-server delete -g "$RG" -n "$TARGET" --yes -o none || true; }
trap cleanup EXIT

echo "Restauration de ${SOURCE} à ${POINT_IN_TIME} vers ${TARGET}"
az postgres flexible-server restore -g "$RG" -n "$TARGET" --source-server "$SOURCE" \
  --restore-time "$POINT_IN_TIME" --subnet "$SUBNET" --private-dns-zone "$DNS_ZONE" -o none

# La vérification tourne dans le réseau privé, via la tâche de migration pointée sur le serveur restauré.
HOST="$(az postgres flexible-server show -g "$RG" -n "$TARGET" --query fullyQualifiedDomainName -o tsv)"
IMAGE="$(az containerapp job show -g "$RG" -n "$JOB" --query 'properties.template.containers[0].image' -o tsv)"
EXECUTION="$(az containerapp job start -g "$RG" -n "$JOB" --image "$IMAGE" --container-name migrate \
  --env-vars "PGHOST=${HOST}" "EXPECT_DATA=true" \
  --command node --args "src/db/verify.ts" --query name -o tsv)"
for _ in $(seq 1 60); do
  STATUS="$(az containerapp job execution show -g "$RG" -n "$JOB" --job-execution-name "$EXECUTION" --query properties.status -o tsv)"
  [[ "$STATUS" == "Succeeded" ]] && { echo "Restauration vérifiée"; exit 0; }
  [[ "$STATUS" == "Failed" ]] && { echo "Vérification en échec" >&2; exit 1; }
  sleep 10
done
echo "Vérification trop longue" >&2
exit 1
