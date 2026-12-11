"""Sửa SEO 11/12/2026 trên web đang chạy.

1. Trang Đếm ngược Tết: bỏ khối dữ liệu Event (Tết không phải sự kiện do web tổ chức).
3. Trang chủ: thêm "lịch vạn niên" vào tiêu đề (title, og:title, twitter:title) và mô tả.
5. Mọi trang: link href="index.html..." đổi thành href="/..." cho khớp địa chỉ chính của trang chủ.

Chạy: python3 -I seo_1211.py <thư mục web>
"""
import glob
import os
import re
import sys

ROOT = sys.argv[1]
TODAY = "2026-12-11"

OLD_TITLE = "Lịch âm hôm nay – Âm lịch, giờ hoàng đạo, ngày tốt xấu | Tờ Lịch"
NEW_TITLE = "Lịch vạn niên – Lịch âm hôm nay, giờ hoàng đạo, ngày tốt xấu | Tờ Lịch"
OLD_DESC = "Xem lịch âm hôm nay: ngày âm lịch"
NEW_DESC = "Lịch vạn niên, xem lịch âm hôm nay: ngày âm lịch"


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, s):
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)


changed = set()

# 1. Bỏ Event
p = os.path.join(ROOT, "dem-nguoc-tet-2027.html")
s = read(p)
s2, n = re.subn(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":"Event".*?</script>\n?', "", s, flags=re.S)
if n != 1 or '"Event"' in s2:
    sys.exit(f"Event: tìm thấy {n} khối, dừng")
write(p, s2)
changed.add("dem-nguoc-tet-2027.html")
print("1. Bỏ Event ở trang Đếm ngược Tết")

# 3. Tiêu đề trang chủ
p = os.path.join(ROOT, "index.html")
s = read(p)
cnt = s.count(OLD_TITLE)
if cnt < 1:
    sys.exit("Không thấy tiêu đề cũ ở trang chủ")
s = s.replace(OLD_TITLE, NEW_TITLE)
dcnt = s.count(OLD_DESC)
s = s.replace(OLD_DESC, NEW_DESC)
write(p, s)
changed.add("index.html")
print(f"3. Tiêu đề trang chủ: đổi {cnt} chỗ (title, og, twitter), mô tả {dcnt} chỗ")

# 5. Link index.html -> /
total = 0
pages = 0
for p in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
    s = read(p)
    s2, n = re.subn(r'href="index\.html', 'href="/', s)
    if n:
        write(p, s2)
        total += n
        pages += 1
print(f"5. Đổi {total} link về \"/\" ở {pages} trang")

# Sitemap: ngày sửa của 2 trang đổi nội dung chính
p = os.path.join(ROOT, "sitemap.xml")
s = read(p)
for f in changed:
    loc = "https://tolichvannien.com/" if f == "index.html" else f"https://tolichvannien.com/{f}"
    s = re.sub(r"(<loc>" + re.escape(loc) + r"</loc><lastmod>)[^<]*(</lastmod>)", r"\g<1>" + TODAY + r"\g<2>", s)
write(p, s)
