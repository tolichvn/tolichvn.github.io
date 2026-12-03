#!/bin/bash
# Build và đẩy web lên GitHub Pages (tên miền tolichvannien.com)
set -e
MSG="${1:-Cập nhật web}"
cd /home/claude/tolich-web && BASE=https://tolichvannien.com node build.js
cd /home/claude/tolichvn.github.io
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name README.md ! -name .nojekyll -exec rm -rf {} +
cp -r /home/claude/tolich-web/dist/. .
echo "tolichvannien.com" > CNAME
git add -A
git -c user.name="tolichvn" -c user.email="tolichvn@users.noreply.github.com" commit -q -m "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhaaF7QZR9zMVzc7Az2FRG"
timeout 90 git -c push.negotiate=true push origin main 2>&1 | tail -1
