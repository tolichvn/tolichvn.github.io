"""Đưa bản dựng mới (trang theo ngày tới 31/12/2027, ngày tốt tháng Giêng/Hai 2027, tên web
"Tờ Lịch Vạn Niên") lên web đang chạy mà không làm mất phần chỉ có trên web.

- Trang mới trong dist: chép sang.
- Trang có trong cả hai: nếu khác biệt chỉ là những thay đổi dự kiến (số phiên bản app.js,
  og:site_name, link trang ngày mới, link ngày tốt tháng Giêng/Hai) thì lấy bản dist.
- Các trang có phần chỉnh tay chỉ có trên web (index, đếm ngược Tết, xông đất, 60 trang xông
  đất theo tuổi): sửa tại chỗ.
- assets/app.js lấy bản mới, sitemap thêm trang mới.

Chạy: python3 -I apply_2027.py <dist> <web>
"""
import difflib
import glob
import os
import re
import shutil
import sys

DIST, WEB = sys.argv[1], sys.argv[2]
TODAY = "2026-12-11"

ver = lambda s: re.search(r"assets/app\.js\?v=([0-9a-f]+)", s).group(1)


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, s):
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)


new_ver = ver(read(os.path.join(DIST, "anh-to-lich.html")))
old_ver = ver(read(os.path.join(WEB, "anh-to-lich.html")))

norm = lambda s: re.sub(r"app\.js\?v=[0-9a-f]+", "app.js?v=X", s).replace("><", ">\n<").split("\n")
OK = re.compile(r'ngay-tot-thang-(gieng|hai)-2027|<a href="ngay-\d+-thang-\d+-nam-2027\.html">|^<td>$|^</td>$|^<td>\S+ \d+/\d+</td>$'
                r'|og:site_name|<a class="btn" href="(lich-am-thang-3-2027|ngay-1-thang-3-nam-2027)\.html">1/3 ›</a>')
HAND = {"index.html", "dem-nguoc-tet-2027.html", "xong-dat-2027.html"}

added, replaced, patched, sitemap_new, sitemap_touch = [], [], [], [], []
for dp in sorted(glob.glob(os.path.join(DIST, "*.html"))):
    f = os.path.basename(dp)
    wp = os.path.join(WEB, f)
    if not os.path.exists(wp):
        shutil.copyfile(dp, wp)
        added.append(f)
        sitemap_new.append(f)
        continue
    if f in HAND:
        continue
    a, b = read(dp), read(wp)
    if a == b:
        continue
    d = [l for l in difflib.unified_diff(norm(b), norm(a), lineterm="", n=0)
         if l[:1] in "+-" and not l.startswith(("+++", "---"))]
    bad = [l for l in d if not OK.search(l[1:])]
    if bad:
        sys.exit(f"DỪNG: {f} có thay đổi ngoài dự kiến: {bad[:3]}")
    shutil.copyfile(dp, wp)
    replaced.append(f)
    if any("ngay-" in l or "ngay-tot-thang" in l for l in d):
        sitemap_touch.append(f)

# Trang chỉnh tay + 60 trang xông đất theo tuổi
NEWLINKS = '<a href="ngay-tot-thang-gieng-2027.html">Ngày tốt tháng Giêng</a><a href="ngay-tot-thang-hai-2027.html">Ngày tốt tháng Hai</a>'
CHAP = '<a href="ngay-tot-thang-chap-2026.html">Ngày tốt tháng Chạp</a>'
hand_files = sorted(HAND) + sorted(os.path.basename(p) for p in glob.glob(os.path.join(WEB, "xong-dat-2027-tuoi-*.html")))
for f in hand_files:
    wp = os.path.join(WEB, f)
    s = read(wp)
    o = s
    s = s.replace("assets/app.js?v=" + old_ver, "assets/app.js?v=" + new_ver)
    s = s.replace('<meta property="og:site_name" content="Tờ Lịch">', '<meta property="og:site_name" content="Tờ Lịch Vạn Niên">')
    if CHAP in s and "ngay-tot-thang-gieng-2027.html" not in s:
        s = s.replace(CHAP, CHAP + NEWLINKS, 1)
    if f == "index.html":
        s = s.replace('"@type":"WebSite","name":"Tờ Lịch","url"', '"@type":"WebSite","name":"Tờ Lịch Vạn Niên","alternateName":"Tờ Lịch","url"')
    if s != o:
        write(wp, s)
        patched.append(f)

# Kiểm tra không còn trang nào trỏ app.js bản cũ hay og:site_name cũ
for p in glob.glob(os.path.join(WEB, "*.html")):
    s = read(p)
    if "assets/app.js?v=" + old_ver in s or 'og:site_name" content="Tờ Lịch">' in s:
        sys.exit("DỪNG: còn bản cũ ở " + os.path.basename(p))

shutil.copyfile(os.path.join(DIST, "assets", "app.js"), os.path.join(WEB, "assets", "app.js"))

# Sitemap
sm = os.path.join(WEB, "sitemap.xml")
x = read(sm)
for f in sitemap_touch:
    loc = f"https://tolichvannien.com/{f}"
    x = re.sub(r"(<loc>" + re.escape(loc) + r"</loc><lastmod>)[^<]*(</lastmod>)", r"\g<1>" + TODAY + r"\g<2>", x)
extra = "".join(f"<url><loc>https://tolichvannien.com/{f}</loc><lastmod>{TODAY}</lastmod></url>\n" for f in sitemap_new
                if f"<loc>https://tolichvannien.com/{f}</loc>" not in x)
x = x.replace("</urlset>", extra + "</urlset>")
write(sm, x)

print(f"Thêm {len(added)} trang, thay {len(replaced)} trang, sửa tại chỗ {len(patched)} trang, app.js {old_ver} -> {new_ver}")
print("Sitemap: thêm", len(sitemap_new), "địa chỉ, cập nhật ngày sửa", len(sitemap_touch), "trang")
print("Trang mới không phải trang ngày:", [f for f in added if not re.match(r"ngay-\d+-thang", f)])
