#!/usr/bin/env bash
# Installs the APK on the emulator, opens the app, taps every bottom tab, opens a
# subject and ticks a lesson, and fails if the app closes or stops responding.
# Prints the app's log either way, so a crash can be read in the job log.
set -u
PKG=com.awasi99.tracker
OUT=smoke
mkdir -p "$OUT"
fail=0

APK=$(ls apk/*.apk | head -1)
adb install -r "$APK"
adb logcat -c

alive() { adb shell pidof "$PKG" >/dev/null 2>&1; }
shot() { adb exec-out screencap -p > "$OUT/$1.png"; }
# Taps the centre of the first element whose accessibility label or text matches $1.
tap() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb shell cat /sdcard/ui.xml > "$OUT/ui.xml"
  local b
  b=$(python3 - "$1" "$OUT/ui.xml" <<'PY'
import re, sys
want, path = sys.argv[1], sys.argv[2]
xml = open(path, encoding='utf-8').read()
for node in re.findall(r'<node [^>]*>', xml):
    desc = re.search(r'content-desc="([^"]*)"', node).group(1)
    text = re.search(r' text="([^"]*)"', node).group(1)
    if want in (desc, text) or (want.startswith('~') and (want[1:] in desc or want[1:] in text)):
        x1, y1, x2, y2 = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node).groups())
        print((x1 + x2) // 2, (y1 + y2) // 2)
        break
PY
)
  if [ -z "$b" ]; then
    if [ "${2:-}" = optional ]; then echo "Skipping, '$1' is not on screen"; else echo "::error::Could not find '$1' on screen"; fail=1; fi
    return 1
  fi
  echo "Tapping '$1' at $b"
  adb shell input tap $b
}
check() {
  sleep "${2:-4}"
  shot "$1"
  if ! alive; then echo "::error::The app closed after: $1"; fail=1; return 1; fi
  if adb logcat -d | grep -q "ANR in $PKG"; then echo "::error::The app stopped responding after: $1"; fail=1; return 1; fi
  echo "OK after: $1"
}

adb shell am start -W -n "$PKG/.MainActivity"
check "launch" 20 || true

if alive; then
  tap "المواد" && check "subjects tab"
  alive && tap "تقدّمي" && check "my progress tab"
  alive && tap "الرئيسية" && check "home tab"
  alive && tap "المواد" && check "subjects tab again"
  alive && tap "~الباثولوجي" && check "open pathology" 6
  alive && tap "~ما أنجزتها" optional && check "filter" 3
  alive && tap "~علّم" optional && check "tick a lesson" 3
  alive && adb shell input keyevent KEYCODE_BACK && check "back" 3
fi

echo "::group::App log (React Native, crashes, ANRs)"
adb logcat -d -v time | grep -E "ReactNativeJS|ReactNative|AndroidRuntime|FATAL|ANR|libc|DEBUG|$PKG|Hermes|Expo" | tail -400
echo "::endgroup::"
adb logcat -d -v time > "$OUT/logcat.txt"
exit $fail
