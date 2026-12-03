#!/bin/bash
# Chạy trên máy ảo Android trong GitHub Actions
set -x
mkdir -p out
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant com.tolichvannien.app android.permission.POST_NOTIFICATIONS || true
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb logcat -c
adb shell am start -W -n com.tolichvannien.app/.MainActivity
sleep 15
timeout 300 node ci/smoke.mjs || echo "SMOKE FAILED" > out/smoke-failed.txt
adb shell am start -W -n com.tolichvannien.app/.WidgetPreviewActivity
sleep 5
adb exec-out screencap -p > out/08-widget.png
adb logcat -d > out/logcat-full.txt
grep -E "AndroidRuntime|Capacitor|chromium|FATAL|TolichWidget" out/logcat-full.txt | tail -400 > out/logcat.txt || true
