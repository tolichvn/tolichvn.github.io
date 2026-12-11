/* Cập nhật tờ lịch dựng sẵn ở trang chủ (index.html) sang ngày hôm nay theo giờ Việt Nam.
   Trình duyệt vẫn tự đổi ngày bằng assets/app.js; bản này để Google đọc thấy đúng ngày.
   Dùng chung thuật toán assets/lunar.js và danh sách trong assets/app.js nên không lệch với web.
   Chạy: node .github/home-today.js  (GitHub Actions chạy mỗi ngày lúc 0 giờ 7 phút, giờ Việt Nam) */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const L = require(path.join(ROOT, "assets", "lunar.js"));
const appJs = fs.readFileSync(path.join(ROOT, "assets", "app.js"), "utf8");

function arrayFromApp(name) {
  const m = appJs.match(new RegExp("var " + name + " = (\\[[\\s\\S]*?\\]);\\n"));
  if (!m) throw new Error("Không tìm thấy " + name + " trong assets/app.js");
  return vm.runInNewContext(m[1]);
}
const TRUC_DO = arrayFromApp("TRUC_DO");
const TRUC_AVOID = arrayFromApp("TRUC_AVOID");
const SAYINGS = arrayFromApp("SAYINGS");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Ngày hôm nay theo giờ Việt Nam (GMT+7); thử ngày khác: HOME_DATE=2026-12-31 node .github/home-today.js
const vn = process.env.HOME_DATE ? new Date(process.env.HOME_DATE + "T00:00:00Z") : new Date(Date.now() + 7 * 3600 * 1000);
const s = { d: vn.getUTCDate(), m: vn.getUTCMonth() + 1, y: vn.getUTCFullYear() };

// Giống renderSheet / renderTruc trong assets/app.js
const I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, f = L.festivals(s.d, s.m, s.y, Lu);
const G = L.dayGod(Lu.m, I.dayChi), T = L.tuoi(I.dayCan, I.dayChi, s.y);
const K = L.ngayKy(Lu.d, Lu.m, I.dayChi), H = L.huong(I.dayCan);
const chips = (arr) => arr.map((t) => "<span>" + esc(t) + "</span>").join("");
const fields = {
  my: esc("Tháng " + s.m + " năm " + s.y),
  day: esc(s.d),
  wd: esc(L.WD[I.dow]),
  fest: esc(f.join(" · ")),
  lday: esc(Lu.d),
  lmonth: esc("Tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year),
  cday: esc(I.day),
  cmonth: esc(I.month),
  cyear: esc(I.year),
  term: esc(I.term),
  god: esc(G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)")),
  hop: esc(T.hop.map((x) => x.chi).join(", ")),
  ky: esc(T.ky.map((x) => x.chi).join(", ")),
  gio: esc(L.goodHoursShort(I.dayChi)),
  kyday: esc(K.length ? "Ngày " + K.map((k) => k.name).join(", ") : ""),
  hx: esc("Hướng xuất hành theo lịch truyền thống: " + H.hy + " (hướng vui), " + H.tai + " (hướng tài lộc)."),
  say: esc("“" + SAYINGS[I.jd % SAYINGS.length] + "”"),
  truc: esc("Trực " + L.TRUC[I.truc]),
  good: chips(TRUC_DO[I.truc]),
  bad: chips(TRUC_AVOID[I.truc]),
};

const file = path.join(ROOT, "index.html");
let html = fs.readFileSync(file, "utf8");
const before = html;

for (const [key, val] of Object.entries(fields)) {
  const re = new RegExp('(<(\\w+)\\b[^>]*\\bdata-f="' + key + '"[^>]*>)[\\s\\S]*?(</\\2>)');
  if (!re.test(html)) throw new Error("Không tìm thấy ô data-f=" + key + " trong index.html");
  html = html.replace(re, (_, open, tag, close) => open + val + close);
}

// Link "Xem chi tiết ngày này": trang theo ngày nếu có, không thì trang lịch tháng
const dayPage = "ngay-" + s.d + "-thang-" + s.m + "-nam-" + s.y + ".html";
const link = fs.existsSync(path.join(ROOT, dayPage)) ? dayPage : "lich-am-thang-" + s.m + "-" + s.y + ".html";
html = html.replace(/(data-f="day-link" href=")[^"]*(")/, "$1" + link + "$2");

// Màu tờ lịch: thứ bảy, chủ nhật, ngày lễ
const cls = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
html = html.replace(/<article class="sheet[^"]*">/, '<article class="' + cls + '">');

const ymd = s.y + "-" + String(s.m).padStart(2, "0") + "-" + String(s.d).padStart(2, "0");
if (html !== before) {
  fs.writeFileSync(file, html);
  // Báo Google trang chủ vừa đổi
  const sm = path.join(ROOT, "sitemap.xml");
  const xml = fs.readFileSync(sm, "utf8").replace(
    /(<loc>https:\/\/tolichvannien\.com\/<\/loc><lastmod>)[^<]*(<\/lastmod>)/, "$1" + ymd + "$2");
  fs.writeFileSync(sm, xml);
  console.log("Đã cập nhật trang chủ sang " + ymd);
} else {
  console.log("Trang chủ đã đúng ngày " + ymd);
}
