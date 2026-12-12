#!/usr/bin/env bash
# Installs the APK on the emulator, opens the app, taps every bottom tab, opens a
# subject and ticks a lesson, and fails if the app closes or stops responding.
# Then adds two home screen widgets, checks they draw, and checks the subjects
# board changes after lessons are ticked in the app.
# Prints the app's log either way, so a crash can be read in the job log.
set -u
PKG=com.awasi99.tracker
OUT=smoke
mkdir -p "$OUT"
fail=0

size=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1)
W=${size%x*}; H=${size#*x}
echo "Screen: ${W}x${H}"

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
    if [ "${2:-}" = quiet ]; then :; elif [ "${2:-}" = optional ]; then echo "Skipping, '$1' is not on screen"; else echo "::error::Could not find '$1' on screen"; fail=1; fi
    return 1
  fi
  echo "Tapping '$1' at $b"
  adb shell input tap $b
}
to_top() {
  for _ in 1 2 3 4; do adb shell input swipe $((W / 2)) $((H * 3 / 10)) $((W / 2)) $((H * 4 / 5)) 200; done
  sleep 1
}
# Like tap, but starts from the top of the screen and scrolls down to find the element.
tap_scroll() {
  to_top
  for _ in 1 2 3 4 5 6; do
    tap "$1" quiet && return 0
    adb shell input swipe $((W / 2)) $((H * 4 / 5)) $((W / 2)) $((H * 3 / 10)) 300
    sleep 1
  done
  echo "::error::Could not find '$1' on screen, even after scrolling"; fail=1; return 1
}
# The widgets are drawn as one picture each, so the launcher only exposes their
# accessibility labels; this prints texts and labels, one per line.
screen_texts() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb shell cat /sdcard/ui.xml > "$OUT/ui-$1.xml"
  python3 - "$OUT/ui-$1.xml" <<'PY'
import re, sys, html
xml = open(sys.argv[1], encoding='utf-8').read()
for t in re.findall(r' (?:text|content-desc)="([^"]*)"', xml):
    if t.strip():
        print(html.unescape(t))
PY
}
# Adds one widget with the button on the "my progress" tab and the launcher's prompt.
add_widget() {
  tap "تقدّمي" && sleep 3
  tap_scroll "أضف «$1»" || return 1
  sleep 3
  shot "pin prompt $1"
  screen_texts "prompt-$2" | head -20
  if tap "~Add" optional || tap "~ADD" optional; then
    sleep 3
    added=$((added + 1))
    adb shell dumpsys appwidget | grep -B2 -A6 "$PKG" | grep -iE "id=|provider|host" | head -12
  else
    echo "::warning::The launcher showed no add prompt for $1"
    adb shell input keyevent KEYCODE_BACK
  fi
  adb shell am start -W -n "$PKG/.MainActivity" >/dev/null
  sleep 2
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

echo "::group::Home screen widgets"
providers=$(adb shell dumpsys appwidget | grep -o "$PKG/[A-Za-z0-9.]*widget\.[A-Za-z]*" | sort -u)
echo "$providers"
for w in MyProgress BatchProgress SubjectsBoard; do
  echo "$providers" | grep -q "widget\.$w" || { echo "::error::Widget $w is not registered with Android"; fail=1; }
done

added=0
labels() { screen_texts "$1" > "$OUT/home-$1.txt"; cat "$OUT/home-$1.txt"; }
go_home() { adb shell input keyevent KEYCODE_HOME; sleep 6; }
if alive; then
  add_widget "تقدّمي" my
  if [ "$added" -gt 0 ]; then
    go_home
    shot "home screen my progress widget"
    labels my
    grep -q "^تقدّمي " "$OUT/home-my.txt" || { echo "::error::The my progress widget did not draw"; fail=1; }
    adb shell am start -W -n "$PKG/.MainActivity" >/dev/null; sleep 2
  fi
  before=$added
  add_widget "لوحة تقدّم المواد" board
fi
if [ "$added" -gt "${before:-0}" ]; then
  go_home
  # The board is large, so the launcher may put it on its own page; the most
  # recently added widget is the one on screen.
  shot "home screen subjects board"
  labels before
  grep -q "، الدفعة .*، أنا " "$OUT/home-before.txt" || { echo "::error::The subjects board widget did not draw"; fail=1; }
  rows_before=$(grep "، أنا " "$OUT/home-before.txt" | tr '\n' '|')

  # Tick every lesson the batch has been taught, then check the board changed.
  adb shell am start -W -n "$PKG/.MainActivity" >/dev/null
  sleep 3
  tap "تقدّمي" && sleep 3
  tap_scroll "~علّم كل ما تمّ تدريسه" && check "mark all taught" 3
  go_home
  shot "home screen subjects board after ticks"
  labels after
  rows_after=$(grep "، أنا " "$OUT/home-after.txt" | tr '\n' '|')
  echo "Board before: $rows_before"
  echo "Board after:  $rows_after"
  if [ -z "$rows_after" ] || [ "$rows_after" = "$rows_before" ]; then
    echo "::error::The subjects board did not update after ticking lessons"; fail=1
  fi
  crashes=$(adb logcat -d | grep -c "FATAL EXCEPTION" || true)
  if [ "$crashes" -gt 0 ]; then echo "::error::A crash was logged while the widgets drew"; fail=1; fi
elif [ "$added" -eq 0 ]; then
  echo "::warning::No widget could be added on this emulator, so only the registration was checked"
fi
echo "::endgroup::"

echo "::group::App log (React Native, crashes, ANRs)"
adb logcat -d -v time | grep -E "ReactNativeJS|ReactNative|AndroidRuntime|FATAL|ANR|libc|DEBUG|$PKG|Hermes|Expo|RNWidget|AndroidWidget|AppWidget|WM-|Headless" | tail -400
echo "::endgroup::"
adb logcat -d -v time > "$OUT/logcat.txt"
exit $fail
