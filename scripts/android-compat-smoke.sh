#!/usr/bin/env bash
set -euo pipefail
api="$1"
mkdir -p compat-results
adb shell getprop ro.build.version.sdk | tee compat-results/api.txt
adb shell pm list packages com.google.android.gms | tee compat-results/gms.txt
if grep -q 'package:com.google.android.gms' compat-results/gms.txt; then echo 'Unexpected Google Mobile Services package'; exit 1; fi
adb shell dumpsys webviewupdate > compat-results/webview.txt
cat compat-results/webview.txt
adb install -r "$(find native-apk -name '*.apk' -type f | head -1)"
if [ "$api" = 27 ]; then
  adb shell am start -n com.spoteradeals.app/.MainActivity
  for i in $(seq 1 15); do
    adb shell uiautomator dump /sdcard/spotera-window.xml >/dev/null || true
    adb pull /sdcard/spotera-window.xml compat-results/window.xml >/dev/null 2>&1 || true
    if grep -Fq "Let's get your device ready" compat-results/window.xml; then
      echo 'Legacy WebView fallback visible.' | tee compat-results/result.txt
      adb exec-out screencap -p > compat-results/final.png
      exit 0
    fi
    sleep 2
  done
  adb exec-out screencap -p > compat-results/final.png
  echo 'Legacy fallback not verified; inspect version and screenshot.'
  exit 1
else
  result=0
  maestro test --format junit --output compat-results/guest-junit.xml --debug-output compat-results tests/native-ui/guest.yaml || result=$?
  adb logcat -d | grep -F '[Spotera Native API]' > compat-results/api-status.txt || true
  adb exec-out screencap -p > compat-results/final.png
  if [ "$result" -ne 0 ]; then exit "$result"; fi
  grep -F '/api/auth/me 200' compat-results/api-status.txt
  grep -F '/api/public-catalog 200' compat-results/api-status.txt
  echo 'No-GMS guest UI and native API responses verified.' | tee compat-results/result.txt
fi
