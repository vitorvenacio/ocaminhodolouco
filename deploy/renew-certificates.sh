#!/bin/sh
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
sh deploy/compose.sh run --rm certbot renew --quiet
sh deploy/compose.sh exec -T nginx nginx -t
sh deploy/compose.sh exec -T nginx nginx -s reload
