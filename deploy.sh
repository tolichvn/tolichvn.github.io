#!/bin/bash
# Build và đẩy web lên GitHub Pages (tên miền tolichvannien.com)
set -e
MSG="${1:-Cập nhật web}"
cd /home/claude/tolich-web && BASE=https://tolichvannien.com node build.js
cd /home/claude/tolichvn.github.io
git pull -q --ff-only
# Chặn: web đang chạy có trang mà bản build này không có (mã nguồn ở đây cũ hơn) thì dừng, không xóa
MISSING=$(for f in *.html; do [ -e "/home/claude/tolich-web/dist/$f" ] || echo "$f"; done)
if [ -n "$MISSING" ]; then
  echo "DỪNG: bản build thiếu $(echo "$MISSING" | wc -l) trang đang có trên web, ví dụ: $(echo "$MISSING" | head -3 | tr '\n' ' ')"
  exit 1
fi
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name .github ! -name README.md ! -name .nojekyll -exec rm -rf {} +
cp -r /home/claude/tolich-web/dist/. .
echo "tolichvannien.com" > CNAME
# Bản dùng thử của app (không cho Google lập chỉ mục)
mkdir -p demo && cp -r /home/claude/demo-tolich/. demo/
git add -A
git -c user.name="tolichvn" -c user.email="tolichvn@users.noreply.github.com" commit -q -m "$MSG

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhaaF7QZR9zMVzc7Az2FRG"
timeout 90 git -c push.negotiate=true push origin main 2>&1 | tail -1
# Sao lưu mã nguồn sang nhánh "nguon"
B=/home/claude/src-backup
if [ -d "$B/.git" ]; then
  cp -r /home/claude/tolich-web/build.js /home/claude/tolich-web/deploy.sh "$B/" && rm -rf "$B/src" && cp -r /home/claude/tolich-web/src "$B/"
  cp /home/claude/tolich-web/art-plan/{RULES.txt,all.json,scenes.txt,save.py,clean.py} "$B/art-plan/" 2>/dev/null
  cd "$B" && git add -A && (git diff --cached --quiet || (git -c user.name="tolichvn" -c user.email="tolichvn@users.noreply.github.com" commit -q -m "Sao lưu mã nguồn: $MSG

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhaaF7QZR9zMVzc7Az2FRG" && timeout 90 git -c push.negotiate=true push -q origin nguon 2>&1 | tail -1))
fi
