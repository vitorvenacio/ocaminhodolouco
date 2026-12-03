#!/bin/bash
# Install root-owned as /usr/local/sbin/cdl-receive; never execute from a
# checkout writable by the deployment SSH account. Linux, Bash, jq, curl,
# Python 3, Docker Compose and flock required.
set -euo pipefail
[[ $# == 1 && "$1" =~ ^deploy\ ([a-f0-9]{40})$ ]] || exit 64
new_sha="${BASH_REMATCH[1]}"
cd /opt/ocaminhodolouco
exec 9>/run/lock/cdl-deploy.lock
flock -n 9 || { echo "Another deployment is running" >&2; exit 75; }
# This file is provisioned by the owner after validating the initial baseline.
previous=$(cat deploy/validated-release)
[[ "$previous" =~ ^[a-f0-9]{40}$ ]]
[[ "$new_sha" != "$previous" ]] || { echo "Release already active" >&2; exit 64; }
docker image inspect "cdl-api:$previous" "cdl-frontend:$previous" >/dev/null
if docker image inspect "cdl-api:$new_sha" >/dev/null 2>&1 ||
   docker image inspect "cdl-frontend:$new_sha" >/dev/null 2>&1; then
  echo "Refusing to overwrite existing release tags; owner review required" >&2
  exit 64
fi
test -f deploy/.env.production
set -a
. deploy/.env.production
set +a
[[ "$DOMAIN" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]
archive=$(mktemp /var/tmp/cdl-images.XXXXXX.tar)
trap 'rm -f -- "$archive"' EXIT
# Limit the received archive to 2 GiB. No credentials are written here.
timeout 300 head -c 2147483649 > "$archive"
test "$(stat -c %s "$archive")" -le 2147483648
python3 - "$archive" "$new_sha" <<'PY'
import json, sys, tarfile
with tarfile.open(sys.argv[1]) as archive:
    member = archive.getmember("manifest.json")
    if not member.isfile() or member.size > 1048576:
        raise SystemExit("Invalid image manifest")
    entries = json.load(archive.extractfile(member))
    tags = [tag for entry in entries for tag in entry.get("RepoTags", [])]
    expected = [f"cdl-api:{sys.argv[2]}", f"cdl-frontend:{sys.argv[2]}"]
    if len(entries) != 2 or sorted(tags) != sorted(expected):
        raise SystemExit("Unexpected image tags; refusing archive")
PY
docker load -i "$archive"
compose_up() {
  RELEASE="$1" sh deploy/compose.sh up -d --no-build --force-recreate --wait --wait-timeout 120
}
verify() {
  sh deploy/compose.sh exec -T nginx nginx -t &&
  curl --fail --silent --show-error --max-time 20 "https://$DOMAIN/api/health" &&
  curl --fail --silent --show-error --max-time 20 "https://$DOMAIN/arcanos/21" >/dev/null
}
if compose_up "$new_sha" && verify; then
  printf '%s\n' "$previous" > deploy/previous-release
  printf '%s\n' "$new_sha" > deploy/validated-release
  echo "Validated release $new_sha"
else
  echo "Deployment failed; restoring $previous" >&2
  if compose_up "$previous" && verify; then
    echo "Rollback validated" >&2
  else
    echo "ROLLBACK FAILED: operator intervention required" >&2
  fi
  exit 1
fi
