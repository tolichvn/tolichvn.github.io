/* Dựng lại phần tĩnh của nhóm trang xông đất 2027 từ assets/xongdat.js và assets/lunar.js.
   Chạy từ thư mục gốc:  node tools/build-xongdat.js
   Chạy lại nhiều lần không chèn trùng: mỗi khối được nhận ra bằng dấu riêng rồi thay nguyên khối. */
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var ROOT = path.join(__dirname, "..");
var L = require(path.join(ROOT, "assets/lunar.js"));
var X = require(path.join(ROOT, "assets/xongdat.js"));
var R = X.rel, CAN = L.CAN, CHI = L.CHI, CON = L.GIAP_VN;
var TODAY = process.argv[2] || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

function read(f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); }
function write(f, s) { fs.writeFileSync(path.join(ROOT, f), s); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function strip(s) { return s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim(); }
function must(ok, msg) { if (!ok) throw new Error(msg); }
function list(a) { return a.join(", "); }
/* Thay khối giữa hai mốc; không có thì báo lỗi */
function between(s, a, b, fn, what) {
  var i = s.indexOf(a); must(i >= 0, "không thấy mốc đầu: " + what);
  var j = s.indexOf(b, i + a.length); must(j >= 0, "không thấy mốc cuối: " + what);
  return s.slice(0, i) + fn(s.slice(i, j + b.length)) + s.slice(j + b.length);
}
/* Khối có dấu data-...: có rồi thì thay, chưa có thì chèn trước mốc */
function upsert(s, attr, html, before, what) {
  var re = new RegExp('<section class="[^"]*"[^>]*' + attr + "[^>]*>[\\s\\S]*?</section>\\n?");
  if (re.test(s)) return s.replace(re, function () { return html + "\n"; });
  var i = s.indexOf(before); must(i >= 0, "không thấy chỗ chèn: " + what);
  return s.slice(0, i) + html + "\n" + s.slice(i);
}
/* Dựng lại FAQPage JSON-LD từ các câu trong mục "Hỏi nhanh" để hai bên luôn khớp */
function syncFaq(s, what) {
  var m = s.match(/<section class="card faq">[\s\S]*?<\/section>/); must(m, "không thấy mục Hỏi nhanh: " + what);
  var qa = [], re = /<details[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g, x;
  while ((x = re.exec(m[0]))) qa.push({ "@type": "Question", name: strip(x[1]), acceptedAnswer: { "@type": "Answer", text: strip(x[2]) } });
  must(qa.length >= 3, "mục Hỏi nhanh quá ít câu: " + what);
  var ld = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa });
  var re2 = /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"FAQPage"[\s\S]*?<\/script>/;
  must(re2.test(s), "không thấy FAQPage JSON-LD: " + what);
  return s.replace(re2, function () { return '<script type="application/ld+json">' + ld + "</script>"; });
}
function faqItem(mark, q, a) { return "<details data-xd-q=\"" + mark + "\"><summary>" + esc(q) + "</summary><p>" + esc(a) + "</p></details>"; }
/* Thêm hoặc thay một câu hỏi có dấu, đặt cuối mục */
function upsertFaq(s, mark, q, a, what) {
  var item = faqItem(mark, q, a), re = new RegExp('<details data-xd-q="' + mark + '">[\\s\\S]*?</details>');
  if (re.test(s)) return s.replace(re, function () { return item; });
  return between(s, '<section class="card faq">', "</section>", function (blk) { return blk.replace(/<\/section>$/, item + "</section>"); }, what);
}

/* ---------- Dữ liệu chung ---------- */
var files = fs.readdirSync(ROOT).filter(function (f) { return /^xong-dat-2027-tuoi-.*-\d{4}\.html$/.test(f); });
var byYear = {};
files.forEach(function (f) { byYear[+f.match(/-(\d{4})\.html$/)[1]] = f; });
must(files.length === 60, "cần đúng 60 trang theo tuổi, đang có " + files.length);
var HANH = R.HANH;
function chiList(test) { var o = []; for (var i = 0; i < 12; i++) if (test(i)) o.push(i); return o; }
function names(a) { return list(a.map(function (i) { return CHI[i]; })); }
var TT_CHI = chiList(function (c) { return !!X.person(1960 + c).tamTai; });        // tuổi đang Tam tai năm 2027
var THAI_TUE = [7, 1, 10, 0];                                                       // Mùi, Sửu, Tuất, Tý
THAI_TUE.forEach(function (c) { must(R.THAI_TUE[c] != null, "Thái Tuế lệch với xongdat.js"); });
var YEAR_TAMHOP = chiList(function (c) { return R.tamHop(c, 7); });
var Y_OK = HANH.filter(function (h) { return R.hanhRel(h, "Thủy") !== "khac"; }), Y_BAD = HANH.filter(function (h) { return R.hanhRel(h, "Thủy") === "khac"; });

/* ---------- 60 trang theo tuổi ---------- */
function itemHtml(it) {
  return '<li class="xd-item"><span class="xd-y">' + it.p.y + '</span><span class="xd-m"><b>' + esc(it.p.name) + ", tuổi " + esc(it.p.con) +
    '<span class="tz-pill ' + ["xd-so", "ok", "good"][it.level.lv] + '">' + esc(it.level.text) + "</span></b>" +
    '<span class="xd-why">' + esc(it.short) + ".</span>" + '<span class="xd-why">' + esc(it.full) + "</span>" +
    (it.p.tamTai ? '<span class="xd-tt">Năm nay tuổi này đang Tam tai, có nhà kiêng</span>' : "") + "</span></li>";
}
function howHtml(g) {
  var c = g.chi, luc = chiList(function (i) { return R.lucHop(i, c); }), tam = chiList(function (i) { return R.tamHop(i, c); }),
    xg = chiList(function (i) { return R.xung(i, c); }),
    hai = chiList(function (i) { return !R.xung(i, c) && !R.lucHop(i, c) && !R.tamHop(i, c) && R.hai(i, c); }),
    hinh = chiList(function (i) { return !R.xung(i, c) && !R.lucHop(i, c) && !R.tamHop(i, c) && !R.hai(i, c) && R.hinh(i, c); });
  var canH = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (i) { return R.canHop(g.can, i); }).map(function (i) { return CAN[i]; }),
    canP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (i) { return R.canPha(g.can, i); }).map(function (i) { return CAN[i]; });
  var sinh = HANH.filter(function (h) { return R.hanhRel(h, g.hanh) === "sinh"; }), khac = HANH.filter(function (h) { return R.hanhRel(h, g.hanh) === "khac"; });
  var tru = [];
  if (hai.length) tru.push("hại với " + names(hai));
  if (hinh.length) tru.push("hình với " + names(hinh));
  var gname = esc(g.name) + " " + g.y;
  return '<section class="card prose" data-xd-how><h2>Cách xét tuổi</h2>' +
    "<p>Trang xét từng năm sinh từ " + X.FROM + " đến " + X.TO + " (khoảng 18 đến 70 tuổi) theo ba thứ: địa chi (con giáp), thiên can và mệnh nạp âm. Mỗi người được xét hai lần, một lần với gia chủ và một lần với năm Đinh Mùi.</p>" +
    "<h3>Với gia chủ " + gname + "</h3><ul>" +
    "<li>Địa chi: tuổi " + CHI[c] + " lục hợp với " + names(luc) + ", tam hợp với " + names(tam) + " nên được cộng điểm; xung với " + names(xg) + " nên bị loại" + (tru.length ? "; " + tru.join(", ") + " nên bị trừ điểm" : "") + ".</li>" +
    "<li>Thiên can: can " + CAN[g.can] + " hợp với can " + list(canH) + " nên được cộng điểm; xung với can " + list(canP) + " nên bị loại.</li>" +
    "<li>Mệnh: gia chủ mệnh " + esc(g.napAm) + ". Người mệnh " + list(sinh) + " (tương sinh) hoặc " + g.hanh + " (bình hòa) được cộng điểm, người mệnh " + list(khac) + " (tương khắc) bị trừ điểm.</li>" +
    "<li>Người sinh đúng năm " + g.y + ", cùng tuổi với gia chủ, không được tính.</li></ul>" +
    "<h3>Với năm Đinh Mùi 2027</h3><ul>" +
    "<li>Tuổi " + names(THAI_TUE) + " bị coi là phạm Thái Tuế nên bị loại.</li>" +
    "<li>Tuổi Ngọ lục hợp, tuổi " + names(YEAR_TAMHOP) + " tam hợp với Mùi nên được cộng điểm; riêng tuổi " + names(YEAR_TAMHOP.filter(function (i) { return TT_CHI.indexOf(i) >= 0; })) + " năm 2027 đang Tam tai nên bị trừ bớt.</li>" +
    "<li>Can Nhâm hợp can Đinh nên được cộng điểm; can Tân, Quý xung can Đinh nên bị loại.</li>" +
    "<li>Năm Đinh Mùi nạp âm Thiên hà Thủy: người mệnh " + list(Y_OK) + " được cộng điểm, người mệnh " + list(Y_BAD) + " bị trừ điểm.</li></ul>" +
    '<p>Cộng hai phần lại, điểm cao xếp "Rất hợp", vừa thì xếp "Hợp". Tuổi hợp mà đang Tam tai hoặc có điểm trừ với gia chủ thì ghi "Hợp, có kiêng".</p>' +
    '<p class="sub">Muốn hỏi riêng một người: <a href="xong-dat-2027.html#xd-check">tra xem tuổi đó xông cho nhà mình được không</a>.</p>' +
    '<p class="note">Đây là quan niệm dân gian, không có cơ sở khoa học, chỉ để tham khảo.</p></section>';
}
var changed = [];
files.forEach(function (f) {
  var gy = +f.match(/-(\d{4})\.html$/)[1], S = X.suggest(gy, 6), g = S.host, s0 = read(f), s = s0;
  must(S.list.length >= 1, "không có tuổi gợi ý cho " + gy);
  /* các năm đang in trên trang phải trùng với kết quả tính, nếu lệch thì dừng để xem lại */
  var blk = s.match(/<section class="card"><h2>Nên mời người sinh năm<\/h2><ul class="xd-list">[\s\S]*?<\/ul>/); must(blk, "không thấy danh sách gợi ý: " + f);
  var old = (blk[0].match(/<span class="xd-y">\d{4}/g) || []).map(function (x) { return +x.slice(-4); });
  must(old.join() === S.list.map(function (it) { return it.p.y; }).join(), "danh sách năm trên trang lệch với xongdat.js: " + f);
  s = between(s, '<h2>Nên mời người sinh năm</h2><ul class="xd-list">', "</ul>", function () {
    return '<h2>Nên mời người sinh năm</h2><ul class="xd-list">' + S.list.map(itemHtml).join("") + "</ul>";
  }, f);
  s = upsert(s, "data-xd-how", howHtml(g), '<section class="card tz"><h2 class="tz-h">Xem cho năm sinh khác</h2>', f);
  var top = S.list[0];
  s = upsertFaq(s, "why", "Vì sao người sinh năm " + top.p.y + " hợp xông đất cho gia chủ " + g.name + " " + g.y + "?",
    "Theo quan niệm dân gian, người sinh năm " + top.p.y + " (" + top.p.name + ") được xếp \"" + top.level.text.toLowerCase() + "\". " + top.full + " Chỉ để tham khảo.", f);
  s = syncFaq(s, f);
  if (s !== s0) { write(f, s); changed.push(f); }
});

/* ---------- Trang tổng ---------- */
var HUB = "xong-dat-2027.html", h0 = read(HUB), h = h0;
var T_OLD = "Tuổi xông đất 2027: nhập năm sinh gia chủ, biết ngay nên mời tuổi nào | Tờ Lịch";
var T_NEW = "Tuổi xông đất Tết Đinh Mùi 2027: nhập năm sinh gia chủ, xem tuổi hợp | Tờ Lịch";
h = h.split("<title>" + T_OLD + "</title>").join("<title>" + T_NEW + "</title>");
h = h.split('<meta property="og:title" content="' + T_OLD + '">').join('<meta property="og:title" content="' + T_NEW + '">');
h = h.split("<h1>Tuổi xông đất 2027</h1>").join("<h1>Tuổi xông đất Tết Đinh Mùi 2027</h1>");
must(h.indexOf("<title>" + T_NEW + "</title>") >= 0 && h.indexOf("<h1>Tuổi xông đất Tết Đinh Mùi 2027</h1>") >= 0, "tiêu đề trang tổng chưa đổi được");

/* ô tra thứ hai: khung tĩnh, phần nhập do xongdat.js dựng */
h = upsert(h, 'id="xd-check"', '<section class="card" id="xd-check"><h2>Tuổi này xông cho nhà tôi được không?</h2><noscript><p>Ô tra này cần bật JavaScript. Bảng 12 con giáp bên dưới xem được ngay.</p></noscript></section>',
  '<section class="card"><h2>Chưa biết tuổi gia chủ?</h2>', "ô tra");

/* bảng 12 con giáp */
function mark(i) { var m = []; if (THAI_TUE.indexOf(i) >= 0) m.push("phạm Thái Tuế 2027"); if (TT_CHI.indexOf(i) >= 0) m.push("đang Tam tai"); return m; }
var rows = "";
for (var c = 0; c < 12; c++) {
  var hop = chiList(function (i) { return R.lucHop(i, c); }).map(function (i) { return [i, "lục hợp"]; })
    .concat(chiList(function (i) { return R.tamHop(i, c); }).map(function (i) { return [i, "tam hợp"]; }));
  var hopTxt = hop.map(function (x) { var m = mark(x[0]); return "<b>" + CHI[x[0]] + "</b> (" + x[1] + (m.length ? ", " + m.join(", ") : "") + ")"; }).join("; ");
  var xg = (c + 6) % 12; must(R.xung(xg, c), "xung lệch");
  var links = Object.keys(byYear).map(Number).filter(function (y) { return X.person(y).chi === c; }).sort()
    .map(function (y) { return '<a href="' + byYear[y] + '">' + y + "</a>"; }).join(", ");
  rows += "<tr><td><b>" + CHI[c] + "</b><br>" + CON[c] + "</td><td>" + hopTxt + "</td><td><b>" + CHI[xg] + "</b> (xung)</td><td>" + links + "</td></tr>";
}
var tbl = '<section class="card" data-xd-12><h2>Bảng tuổi xông đất 2027 theo 12 con giáp</h2>' +
  '<p class="sub">Xét riêng địa chi của gia chủ. Tuổi hợp là tuổi lục hợp hoặc tam hợp, tuổi nên tránh là tuổi xung.</p>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Gia chủ tuổi</th><th>Tuổi hợp</th><th>Nên tránh</th><th>Xem theo năm sinh</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
  '<p class="note">Năm Đinh Mùi 2027, tuổi ' + names(THAI_TUE) + " bị coi là phạm Thái Tuế, tuổi " + names(TT_CHI) + " đang Tam tai. Tuổi hợp có ghi chú như vậy thì nhiều nhà vẫn kiêng. " +
  "Bảng chỉ xét con giáp; muốn xét cả thiên can và mệnh thì nhập năm sinh ở đầu trang hoặc bấm vào năm sinh trong bảng. Theo quan niệm dân gian, chỉ để tham khảo.</p></section>";
h = upsert(h, "data-xd-12", tbl, '<section class="card" id="xd-years">', "bảng 12 con giáp");

/* thêm câu hỏi */
var t90 = L.tetOf(1990), s89 = X.person(1989), s90 = X.person(1990), mui = [1967, 1979, 1991, 2003];
must(mui.every(function (y) { return X.person(y).chi === 7; }), "năm tuổi Mùi lệch");
h = upsertFaq(h, "gioi", "Xông đất nên mời nam hay nữ?",
  "Nam hay nữ đều được. Cách chọn ở trang này chỉ xét năm sinh âm lịch của người xông đất, gồm địa chi, thiên can và mệnh, không xét giới tính. Dân gian chuộng người vui vẻ, khỏe mạnh, gia đình êm ấm.", HUB);
h = upsertFaq(h, "dau-nam", "Sinh tháng 1, tháng 2 dương lịch thì tính tuổi nào?",
  "Tính theo năm âm lịch. Người sinh trước ngày mùng 1 Tết của năm đó thì thuộc tuổi năm trước. Ví dụ Tết năm 1990 rơi vào ngày " + t90.d + "/" + t90.m + "/1990, người sinh trước ngày này là tuổi " + s89.name + " 1989, sinh từ ngày này trở đi mới là tuổi " + s90.name + " 1990.", HUB);
h = upsertFaq(h, "tuoi-mui", "Tuổi Mùi có xông đất năm 2027 được không?",
  "Năm 2027 là năm Đinh Mùi nên người tuổi Mùi (sinh " + mui.join(", ") + ") gặp năm tuổi, dân gian gọi là trực Thái Tuế, và cũng đang trong hạn Tam tai. Vì vậy dân gian thường kiêng mời tuổi Mùi xông đất năm này và trang không gợi ý tuổi Mùi. Nhà nào không kiêng thì mời vẫn được. Chỉ để tham khảo.", HUB);
h = upsertFaq(h, "lo-vao", "Người khác lỡ vào nhà trước thì sao?",
  "Theo tục, người đầu tiên bước vào nhà sau giao thừa được coi là người xông đất. Lỡ có khách khác đến trước thì gia chủ cứ vui vẻ đón tiếp, vì đây chỉ là quan niệm dân gian. Nhà nào muốn chủ động thì gia chủ tự xông nhà ngay sau giao thừa, trước khi có khách.", HUB);
h = syncFaq(h, HUB);

/* mã ?v= của xongdat.js */
var ver = crypto.createHash("md5").update(fs.readFileSync(path.join(ROOT, "assets/xongdat.js"))).digest("hex").slice(0, 8);
must(/assets\/xongdat\.js\?v=[0-9a-f]{8}/.test(h), "không thấy thẻ nạp xongdat.js");
h = h.replace(/assets\/xongdat\.js\?v=[0-9a-f]{8}/, "assets/xongdat.js?v=" + ver);
if (h !== h0) { write(HUB, h); changed.push(HUB); }

/* ---------- sitemap: chỉ đổi lastmod của trang vừa đổi ---------- */
if (changed.length) {
  var sm = read("sitemap.xml");
  changed.forEach(function (f) {
    var re = new RegExp("(<loc>https://tolichvannien\\.com/" + f.replace(/\./g, "\\.") + "</loc><lastmod>)\\d{4}-\\d{2}-\\d{2}");
    must(re.test(sm), "không thấy trong sitemap: " + f);
    sm = sm.replace(re, "$1" + TODAY);
  });
  write("sitemap.xml", sm);
}
console.log("Đã đổi " + changed.length + " trang, xongdat.js?v=" + ver + ", lastmod " + TODAY);
