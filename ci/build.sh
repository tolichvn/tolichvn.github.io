#!/bin/bash
# Build toàn bộ, ghi nhật ký vào out/build.log để đọc được từ nhánh app-build
mkdir -p out
exec > >(tee -a out/build.log) 2>&1
set -x
node -v; npm -v; java -version
echo "ANDROID_HOME=$ANDROID_HOME"
npm ci || exit 1
npx cap sync android || exit 1
cd android
chmod +x gradlew
./gradlew --no-daemon --stacktrace bundleRelease assembleDebug || exit 1
