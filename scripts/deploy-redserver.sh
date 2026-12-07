#!/usr/bin/env bash
set -euo pipefail

# Origin Lab — Zero-Downtime Atomic Release Deployer for OptiPlex 5060 RedServer (:8080)
# Usage:
#   bash scripts/deploy-redserver.sh --dry-run    # Safe offline preflight & plan print (never touches RedServer)
#   bash scripts/deploy-redserver.sh              # Live atomic release swap + healthcheck + automatic rollback

DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
fi

REDSERVER_HOST="${REDSERVER_HOST:-tsylop@192.168.178.109}"
REMOTE_BASE="${REMOTE_BASE:-/home/tsylop/server/origin-lab}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:8080/}"
RELEASE_TS="$(date -u +%Y%m%dT%H%M%SZ)"
RELEASE_DIR="${REMOTE_BASE}/releases/${RELEASE_TS}"
CURRENT_LINK="${REMOTE_BASE}/current"

echo "🚀 Origin Lab Atomic RedServer Deployer (dry_run=${DRY_RUN}, release=${RELEASE_TS})"

# 1. Local Outside-Judge Preflight Gates
npm run typecheck
node scripts/check-glb-licenses.mjs
node scripts/check-stoichiometry.mjs

if [[ ! -d "dist" ]]; then
  echo "📦 dist/ missing — building production bundle..."
  npm run build
fi
node scripts/check-bundle-budget.mjs

if [[ "${DRY_RUN}" == "true" ]]; then
  echo "🧪 [DRY-RUN] Verified local preflight gates. Would execute on ${REDSERVER_HOST}:"
  echo "   1) ssh ${REDSERVER_HOST} 'mkdir -p ${RELEASE_DIR}'"
  echo "   2) rsync -az --delete dist/ ${REDSERVER_HOST}:${RELEASE_DIR}/"
  echo "   3) Atomic symlink swap: ln -sfn ${RELEASE_DIR} ${CURRENT_LINK}"
  echo "   4) Healthcheck: curl -fsS --max-time 5 ${HEALTH_URL} (rollback to previous symlink on failure)"
  echo "✅ [DRY-RUN] Zero network calls made to RedServer."
  exit 0
fi

# 2. Live Atomic Release Upload & Swap with Automatic Rollback
PREV_TARGET="$(ssh "${REDSERVER_HOST}" "readlink -f ${CURRENT_LINK} 2>/dev/null || true")"
ssh "${REDSERVER_HOST}" "mkdir -p ${RELEASE_DIR}"
rsync -az --delete dist/ "${REDSERVER_HOST}:${RELEASE_DIR}/"
ssh "${REDSERVER_HOST}" "ln -sfn ${RELEASE_DIR} ${CURRENT_LINK}"

if ! ssh "${REDSERVER_HOST}" "curl -fsS --max-time 5 ${HEALTH_URL} >/dev/null"; then
  echo "❌ Healthcheck failed on ${HEALTH_URL} — rolling back to ${PREV_TARGET:-none}!"
  if [[ -n "${PREV_TARGET}" ]]; then
    ssh "${REDSERVER_HOST}" "ln -sfn ${PREV_TARGET} ${CURRENT_LINK}"
  fi
  exit 1
fi

echo "✅ Live atomic release ${RELEASE_TS} healthy on ${REDSERVER_HOST} (${HEALTH_URL})."
