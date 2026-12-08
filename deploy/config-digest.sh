#!/bin/sh
# Application-only releases must match the reviewed configuration on the VPS.
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
checksums=$(sha256sum compose.yaml compose.production.yaml deploy/compose.sh \
  deploy/receive-release.sh deploy/config-digest.sh deploy/nginx/*.conf \
  deploy/nginx/*.template)
printf '%s\n' "$checksums" | sha256sum | cut -d ' ' -f 1
