#!/bin/bash
# Build bản phát hành iPhone và đẩy lên App Store Connect (TestFlight).
# Lưu trữ không ký (đội chưa có máy thật nào để tạo hồ sơ phát triển); bước xuất mới ký bằng chứng chỉ phân phối.
# Cần 4 secret: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APPLE_TEAM_ID. Nhật ký: out/release.log (không in khóa).
mkdir -p out
exec > >(tee -a out/release.log) 2>&1
set -eo pipefail
for v in ASC_KEY_ID ASC_ISSUER_ID ASC_KEY_P8 APPLE_TEAM_ID; do [ -n "${!v}" ] || { echo "THIEU_SECRET=$v"; exit 1; }; done
XC=$(ls -d /Applications/Xcode_*.app 2>/dev/null | grep -v -i beta | sort -V | tail -1)
[ -n "$XC" ] && sudo xcode-select -s "$XC"
xcodebuild -version
KEY="$RUNNER_TEMP/AuthKey_${ASC_KEY_ID}.p8"
printf '%s' "$ASC_KEY_P8" > "$KEY"; chmod 600 "$KEY"
npm ci
npx cap sync ios
cd ios/App
(ruby -e 'require "xcodeproj"' 2>/dev/null || sudo gem install xcodeproj --no-document) && ruby ../../ci/add_widget.rb && ruby ../../ci/add_wall.rb || exit 1
AUTH=(-allowProvisioningUpdates -authenticationKeyPath "$KEY" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER_ID")
xcodebuild -project App.xcodeproj -scheme App -configuration Release -sdk iphoneos \
  -destination 'generic/platform=iOS' -archivePath "$RUNNER_TEMP/App.xcarchive" \
  DEVELOPMENT_TEAM="$APPLE_TEAM_ID" CURRENT_PROJECT_VERSION="${GITHUB_RUN_NUMBER:-1}" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" archive | tail -40
cat > "$RUNNER_TEMP/export.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>method</key><string>app-store-connect</string>
<key>destination</key><string>upload</string>
<key>teamID</key><string>${APPLE_TEAM_ID}</string>
<key>signingStyle</key><string>automatic</string>
</dict></plist>
P
xcodebuild -exportArchive -archivePath "$RUNNER_TEMP/App.xcarchive" -exportOptionsPlist "$RUNNER_TEMP/export.plist" \
  -exportPath "$RUNNER_TEMP/export" "${AUTH[@]}" | tail -40
rm -f "$KEY"
echo "UPLOAD_DONE build=${GITHUB_RUN_NUMBER:-1}"
