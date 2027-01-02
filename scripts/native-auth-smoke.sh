#!/usr/bin/env bash
# This test uses only a disposable, synthetic customer, never a real customer,
# staff account, or payment. Delete the QA account via the normal account API.
set -euo pipefail
ORIGIN=https://spoteradeals.com
TMP=$(mktemp -d)
QA_EMAIL="native-qa-${GITHUB_RUN_ID:-local}-${GITHUB_RUN_ATTEMPT:-1}-$(openssl rand -hex 6)@example.test"
QA_PASSWORD="$(openssl rand -hex 24)"
export QA_EMAIL QA_PASSWORD
printf '::add-mask::%s\n::add-mask::%s\n' "$QA_PASSWORD" "$QA_EMAIL"
mkdir -p native-ui-results
cleanup() {
  local result=$?
  trap - EXIT
  if [ -s "$TMP/cookies" ] && grep -q spotera_account "$TMP/cookies"; then
    if python3 -c 'import json,os;print(json.dumps({"confirm":"DELETE","password":os.environ["QA_PASSWORD"]}))' > "$TMP/delete.json" &&
       curl --silent --show-error --fail --max-time 30 --cookie "$TMP/cookies" -H 'Content-Type: application/json' --data-binary @"$TMP/delete.json" "$ORIGIN/api/account/delete" > "$TMP/deleted.json" &&
       python3 -c 'import sys,json;assert json.load(sys.stdin).get("success") is True' < "$TMP/deleted.json"; then
      printf '%s\n' 'Disposable QA account removed.' >> native-ui-results/auth-status.txt
    else
      printf '%s\n' 'QA account cleanup did not confirm success; inspect privately before rerun.' >> native-ui-results/auth-status.txt
      result=1
    fi
  fi
  rm -rf "$TMP"
  exit "$result"
}
trap cleanup EXIT
python3 -c 'import json,os;print(json.dumps({"name":"Spotera Native QA","email":os.environ["QA_EMAIL"],"password":os.environ["QA_PASSWORD"],"role":"CUSTOMER"}))' > "$TMP/register.json"
curl --silent --show-error --fail --max-time 30 --cookie-jar "$TMP/cookies" -H 'Content-Type: application/json' --data-binary @"$TMP/register.json" "$ORIGIN/api/auth/register" > "$TMP/registered.json"
python3 -c 'import sys,json;assert json.load(sys.stdin).get("success") is True' < "$TMP/registered.json"
grep -q spotera_account "$TMP/cookies"
printf '%s\n' 'Disposable customer registered successfully.' > native-ui-results/auth-status.txt
# Do not publish credential-containing auth flow screenshots or debug reports.
device_args=()
if [ -n "${MAESTRO_DEVICE:-}" ]; then device_args=(--device "$MAESTRO_DEVICE"); fi
maestro "${device_args[@]}" test -e QA_EMAIL="$QA_EMAIL" -e QA_PASSWORD="$QA_PASSWORD" --debug-output "$TMP/auth-debug" tests/native-ui/auth.yaml
printf '%s\n' 'Native login, profile, sign out and relaunch passed.' >> native-ui-results/auth-status.txt
