#!/bin/sh
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
# Explicit RELEASE is used only while validating a candidate or rolling back.
# Otherwise the last validated image pair wins over the bootstrap .env value.
if [ -z "${RELEASE:-}" ] && [ -f deploy/validated-release ]; then
  RELEASE=$(cat deploy/validated-release)
  [ "${#RELEASE}" -eq 40 ] || exit 64
  case "$RELEASE" in *[!a-f0-9]*) exit 64 ;; esac
  export RELEASE
fi
exec docker compose --env-file deploy/.env.production -p cdl-prod \
  -f compose.yaml -f compose.production.yaml "$@"
