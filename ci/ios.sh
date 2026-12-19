#!/bin/bash
# Build bản iPhone cho máy ảo, mở app, chụp màn hình. Nhật ký ghi vào out/build.log
mkdir -p out
exec > >(tee -a out/build.log) 2>&1
set -x
XC=$(ls -d /Applications/Xcode_*.app 2>/dev/null | grep -v -i beta | sort -V | tail -1)
[ -n "$XC" ] && sudo xcode-select -s "$XC"
xcodebuild -version; node -v
npm ci || exit 1
npx cap sync ios || exit 1
cd ios/App
(ruby -e 'require "xcodeproj"' 2>/dev/null || sudo gem install xcodeproj --no-document) && ruby ../../ci/add_widget.rb && ruby ../../ci/add_wall.rb || exit 1
xcodebuild -project App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ../../dd \
  CODE_SIGNING_ALLOWED=NO build 2>&1 | tail -60
RC=${PIPESTATUS[0]}
cd ../..
echo "XCODEBUILD_EXIT=$RC"
[ "$RC" = 0 ] || exit 1
APP=$(find dd/Build/Products -name "App.app" -maxdepth 3 | head -1)
echo "APP=$APP"
DEV=$(xcrun simctl list devices available | grep -E "iPhone .*(Pro Max|Plus)" | tail -1 | grep -oE "[0-9A-F-]{36}")
[ -z "$DEV" ] && DEV=$(xcrun simctl list devices available | grep -E "iPhone" | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl list devices available | grep "$DEV"
xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b
xcrun simctl status_bar "$DEV" override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 || true
xcrun simctl install "$DEV" "$APP" || exit 1
xcrun simctl launch "$DEV" com.tolichvannien.app || exit 1
sleep 12
xcrun simctl io "$DEV" screenshot out/ios-1.png
sleep 3
xcrun simctl io "$DEV" screenshot out/ios-2.png
xcrun simctl spawn "$DEV" log show --last 1m --predicate 'process == "App"' --style compact 2>/dev/null | grep -i -E "error|exception|⚡️" | tail -40 > out/app.log
# Vẽ thử hình nền màn hình khoá rồi lấy ảnh ra để kiểm
xcrun simctl terminate "$DEV" com.tolichvannien.app || true
xcrun simctl launch "$DEV" com.tolichvannien.app -wallTest 2026-12-19,2026-12-18,2027-02-05,2027-02-06,2026-12-20,2028-06-30
sleep 15
DATA=$(xcrun simctl get_app_container "$DEV" com.tolichvannien.app data)
ls -la "$DATA/Documents" | tail -15
mkdir -p out/wall && cp "$DATA"/Documents/wall-* out/wall/ || echo WALL_KHONG_CO_ANH
echo DONE
