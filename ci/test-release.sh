#!/bin/bash
# Isolated orchestration test: no Docker socket, SSH, network or real deployment.
set -euo pipefail
source_root=$(cd "$(dirname "$0")/.." && pwd)
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
mkdir -p "$fixture/deploy" "$fixture/bin"
cp "$source_root/deploy/compose.sh" "$fixture/deploy/compose.sh"
printf '#!/bin/sh\nprintf "%%s\\n" cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc\n' > "$fixture/deploy/config-digest.sh"
export DIGEST=cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
sed -e "s|/opt/ocaminhodolouco|$fixture|" \
    -e "s|/run/lock/cdl-deploy.lock|$fixture/deploy.lock|" \
    "$source_root/deploy/receive-release.sh" > "$fixture/receiver.sh"
export OLD=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
export NEW=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
export FIXTURE="$fixture"
export PATH="$fixture/bin:$PATH"
printf 'DOMAIN=example.invalid\nRELEASE=bootstrap\n' > "$fixture/deploy/.env.production"
cat > "$fixture/bin/docker" <<'SH'
#!/bin/bash
set -eu
if [[ "$1 $2" == 'image inspect' ]]; then
  [[ "$*" != *"$NEW"* || -f "$FIXTURE/loaded" ]]
elif [[ "$1" == load ]]; then
  touch "$FIXTURE/loaded"
elif [[ "$1" == compose ]]; then
  if [[ "$*" == *' up '* ]]; then
    printf '%s\n' "${RELEASE:-unset}" >> "$FIXTURE/attempts"
    [[ "${FAIL_ALL:-0}" != 1 && "${RELEASE:-}" != "${FAIL_SHA:-none}" ]]
  else
    printf '%s\n' "${RELEASE:-unset}" > "$FIXTURE/selected"
  fi
else
  exit 99
fi
SH
cat > "$fixture/bin/curl" <<'SH'
#!/bin/sh
if [ "${FAIL_HEALTH_ONCE:-0}" = 1 ] && [ ! -f "$FIXTURE/health-failed" ]; then
  touch "$FIXTURE/health-failed"
  exit 22
fi
exit 0
SH
# Stub archive parsing here; this suite tests orchestration only.
cat > "$fixture/bin/python3" <<'SH'
#!/bin/sh
cat >/dev/null
SH
chmod +x "$fixture/bin/"*
reset_state() {
  printf '%s\n' "$OLD" > "$fixture/deploy/validated-release"
  rm -f "$fixture/loaded" "$fixture/attempts" "$fixture/deploy/previous-release"
  unset FAIL_SHA FAIL_ALL RELEASE FAIL_HEALTH_ONCE
}
reset_state
bash "$fixture/receiver.sh" "deploy $NEW $DIGEST" </dev/null
test "$(cat "$fixture/deploy/validated-release")" = "$NEW"
test "$(cat "$fixture/deploy/previous-release")" = "$OLD"
sh "$fixture/deploy/compose.sh" config
test "$(cat "$fixture/selected")" = "$NEW"
bash "$fixture/receiver.sh" "rollback $OLD"
test "$(cat "$fixture/deploy/validated-release")" = "$OLD"
reset_state
export FAIL_SHA="$NEW"
if bash "$fixture/receiver.sh" "deploy $NEW $DIGEST" </dev/null; then exit 1; fi
test "$(cat "$fixture/deploy/validated-release")" = "$OLD"
test "$(tail -1 "$fixture/attempts")" = "$OLD"
reset_state
export FAIL_HEALTH_ONCE=1
if bash "$fixture/receiver.sh" "deploy $NEW $DIGEST" </dev/null; then exit 1; fi
test "$(cat "$fixture/deploy/validated-release")" = "$OLD"
test "$(tail -1 "$fixture/attempts")" = "$OLD"
reset_state
export FAIL_ALL=1
if bash "$fixture/receiver.sh" "deploy $NEW $DIGEST" </dev/null 2>"$fixture/error"; then exit 1; fi
grep -q 'ROLLBACK FAILED' "$fixture/error"
test "$(cat "$fixture/deploy/validated-release")" = "$OLD"
reset_state
if bash "$fixture/receiver.sh" 'deploy invalid'; then exit 1; fi
if bash "$fixture/receiver.sh" "deploy $NEW"; then exit 1; fi
if bash "$fixture/receiver.sh" "rollback $NEW"; then exit 1; fi
test ! -f "$fixture/attempts"
echo 'PASS: activation, persisted selection, manual rollback, startup/health rollback, rollback failure, invalid requests/configuration'
