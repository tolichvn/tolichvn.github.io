"""Công bố app iPhone trên web: thay dòng "đang hoàn thiện" bằng link App Store.

- Thay dòng app-line cũ ở mọi trang bằng dòng mới có nút "Tải trên App Store".
- Thêm thẻ apple-itunes-app (Safari trên iPhone hiện dải gợi ý mở/tải app).
- Thêm kiểu cho nút vào assets/style.css, đổi ?v= của style.css ở mọi trang.

Chạy: python3 -I app_live.py <thư mục web>
"""
import glob
import hashlib
import os
import sys

ROOT = sys.argv[1]
APP_ID = "6844301737"
URL = f"https://apps.apple.com/vn/app/id{APP_ID}"

OLD = ('<p class="app-line">App Tờ Lịch cho điện thoại đang hoàn thiện. '
       '<a href="https://www.facebook.com/profile.php?id=61597022376738" rel="noopener" '
       'target="_blank">Theo dõi fanpage để biết khi có</a></p>')
NEW = ('<p class="app-line">App Tờ Lịch đã có trên iPhone. '
       f'<a class="app-store" href="{URL}" rel="noopener" target="_blank">Tải trên App Store</a></p>')

VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1">'
BANNER = f'<meta name="apple-itunes-app" content="app-id={APP_ID}">'

CSS = (".app-line a.app-store{display:inline-block;margin:4px 0 0 4px;padding:6px 14px;"
       "border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-weight:600}\n"
       ".app-line a.app-store:hover,.app-line a.app-store:focus-visible{background:#15306f}\n")

css_path = os.path.join(ROOT, "assets", "style.css")
with open(css_path, encoding="utf-8") as f:
    css = f.read()
old_ver = hashlib.md5(css.encode("utf-8")).hexdigest()[:8]
if "a.app-store" not in css:
    css = css.rstrip("\n") + "\n" + CSS
    with open(css_path, "w", encoding="utf-8") as f:
        f.write(css)
new_ver = hashlib.md5(css.encode("utf-8")).hexdigest()[:8]

lines = banners = vers = 0
for path in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
    with open(path, encoding="utf-8") as f:
        html = f.read()
    orig = html
    if OLD in html:
        html = html.replace(OLD, NEW)
        lines += 1
    if VIEWPORT in html and BANNER not in html:
        html = html.replace(VIEWPORT, VIEWPORT + "\n" + BANNER, 1)
        banners += 1
    tag = f"assets/style.css?v={old_ver}"
    if old_ver != new_ver and tag in html:
        html = html.replace(tag, f"assets/style.css?v={new_ver}")
        vers += 1
    if html != orig:
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)

print(f"dòng app: {lines} trang | thẻ iPhone: {banners} trang | style {old_ver}->{new_ver}: {vers} trang")
