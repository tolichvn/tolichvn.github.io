/* Tạo web tĩnh Tờ Lịch vào dist/. Chạy: BASE=https://ten-mien node build.js */
const fs = require("fs"), path = require("path");
const L = require("./src/lunar.js");
const BASE = (process.env.BASE || "https://ten-mien-cua-ban.vn").replace(/\/$/, "");
const SITE = "Tờ Lịch", SITE_FULL = "Tờ Lịch Vạn Niên"; /* SITE_FULL: tên web khai báo cho Google, khớp tên miền */
const FLAT = !!process.env.FLAT; // FLAT=1: mọi file nằm ở thư mục gốc (để tải lên GitHub qua trình duyệt)
const OUT = path.join(__dirname, FLAT ? "dist-flat" : "dist");
const A = FLAT ? "" : "assets/", ART = FLAT ? "" : "assets/art/";
const WEEKS = fs.readdirSync(path.join(__dirname, "src", "art")).map(f => (f.match(/^w(\d\d)\.webp$/) || [])[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
const WXV = {}; for (const f of fs.readdirSync(path.join(__dirname, "src", "art"))) { const m = f.match(/^w(\d\d)-(rain|cloud|night)\.webp$/); if (m) WXV[+m[1]] = (WXV[+m[1]] || "") + m[2][0]; }
const VER = {}; for (const f of ["style.css", "lunar.js", "app.js", "anh.js", "tuoi.js", "xongdat.js", "plus.js"]) VER[f] = require("crypto").createHash("md5").update(fs.readFileSync(path.join(__dirname, "src", f))).digest("hex").slice(0, 8);
const v = f => `${A}${f}?v=${VER[f] || "1"}`;
const BUILD = { y: 2026, m: 12, d: 2 }; // ngày dựng bản đầu (chỉ dùng cho nội dung dự phòng khi tắt JS)

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, A, "art").replace(/art$/, FLAT ? "" : "art"), { recursive: true });
for (const f of ["lunar.js", "app.js", "style.css", "anh.js", "tuoi.js", "xongdat.js", "plus.js"]) fs.copyFileSync(path.join(__dirname, "src", f), path.join(OUT, A, f));
for (const f of fs.readdirSync(path.join(__dirname, "src", "art"))) fs.copyFileSync(path.join(__dirname, "src", "art", f), path.join(OUT, ART, f));
for (const f of fs.readdirSync(path.join(__dirname, "src")).filter(n => /^google.*\.html$/.test(n))) fs.copyFileSync(path.join(__dirname, "src", f), path.join(OUT, f));

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const WD = L.WD, LM = L.LM;
const wdShort = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const dow = (d, m, y) => (L.jdFromDate(d, m, y) + 1) % 7;
const fmt = r => `${WD[dow(r.d, r.m, r.y)]}, ${r.d}/${r.m}/${r.y}`;
const daysIn = (m, y) => new Date(y, m, 0).getDate();
const monthSlug = (m, y) => `lich-am-thang-${m}-${y}.html`;
/* Trang từng ngày: 1/12/2026 → 31/12/2027 */
const DAY_FROM = L.jdFromDate(1, 12, 2026), DAY_TO = L.jdFromDate(31, 12, 2027);
const dayFile = (d, m, y) => `ngay-${d}-thang-${m}-nam-${y}.html`;
const hasDayPage = (d, m, y) => { const j = L.jdFromDate(d, m, y); return j >= DAY_FROM && j <= DAY_TO; };
const MONTHS = []; for (let i = 0; i < 13; i++) { const m = ((11 + i) % 12) + 1, y = 2026 + Math.floor((11 + i) / 12); MONTHS.push({ m, y }); }

const TET27 = L.tetOf(2027), GIAO = L.jdToDate(L.jdFromDate(TET27.d, TET27.m, TET27.y) - 1), TAO = L.lunar2solar(23, 12, 2026, 0);
const GIAO_L = L.solar2lunar(GIAO.d, GIAO.m, GIAO.y);
const TET_ISO = `${TET27.y}-${String(TET27.m).padStart(2, "0")}-${String(TET27.d).padStart(2, "0")}T00:00:00+07:00`;

const NAV = [
  ["index.html", "Hôm nay"],
  ["xem-theo-tuoi.html", "Xem ngày"],
  ["lich-am-2027.html", "Lịch âm"],
  ["dem-nguoc-tet-2027.html", "Tết 2027"],
];
/* Trang con thuộc mục nào trên menu */
const NAV_OF = { "gio-hoang-dao-hom-nay.html": "xem-theo-tuoi.html", "ngay-tot-cuoi-hoi-2027.html": "xem-theo-tuoi.html", "doi-lich-am-duong.html": "lich-am-2027.html", "gio-xuat-hanh-tet-2027.html": "dem-nguoc-tet-2027.html" };
const FOOT = [
  ["index.html", "Lịch âm hôm nay"], ["xem-theo-tuoi.html", "Xem ngày theo tuổi"], ["gio-hoang-dao-hom-nay.html", "Giờ hoàng đạo"], ["ngay-tot-cuoi-hoi-2027.html", "Ngày cưới 2027"],
  ["doi-lich-am-duong.html", "Đổi ngày âm dương"], ["lich-am-2027.html", "Lịch âm 2027"], ["dem-nguoc-tet-2027.html", "Tết 2027"], ["gio-xuat-hanh-tet-2027.html", "Xuất hành Tết"], ["xong-dat-2027.html", "Xông đất 2027"],
];

function faqHtml(items) {
  return `<section class="card faq"><h2>Hỏi nhanh</h2>${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</section>`;
}
function faqSchema(items) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) };
}
/* App chưa có trên kho nào: chỉ nói "đang làm", không nút tải, không hẹn ngày. Khi app lên Google Play thì đổi APP_LIVE và thêm nút tải. */
const appCta = `<p class="app-line">App Tờ Lịch đã có trên iPhone. <a class="app-store" href="https://apps.apple.com/vn/app/id6844301737" rel="noopener" target="_blank">Tải trên App Store</a></p>`;
const shareBar = `<p class="share-bar"><button class="btn solid" type="button" data-share>Gửi trang này cho người nhà</button></p>`;
const TET_LINKS = [["xong-dat-2027.html", "Tuổi xông đất 2027"], ["ngay-dep-di-le-chua-2027.html", "Ngày đẹp đi lễ chùa 2027"], ["cung-ong-cong-ong-tao-2027.html", "Cúng ông Công ông Táo 2027"], ["giao-thua-2027.html", "Giao thừa 2027: không có 30 Tết"], ["lich-nghi-tet-2027.html", "Lịch nghỉ Tết 2027"], ["gio-xuat-hanh-tet-2027.html", "Giờ xuất hành Tết"], ["ngay-tot-khai-truong-2027.html", "Ngày tốt khai trương 2027"], ["ngay-tot-dong-tho-2027.html", "Ngày tốt động thổ 2027"], ["dem-nguoc-tet-2027.html", "Đếm ngược Tết 2027"], ["ram-thang-chap-2026.html", "Rằm tháng Chạp"], ["ngay-tot-thang-chap-2026.html", "Ngày tốt tháng Chạp"], ["ngay-tot-thang-gieng-2027.html", "Ngày tốt tháng Giêng"], ["ngay-tot-thang-hai-2027.html", "Ngày tốt tháng Hai"], ["cung-tat-nien-2027.html", "Cúng tất niên 2027"], ["via-than-tai-2027.html", "Vía Thần Tài 2027"], ["ram-thang-gieng-2027.html", "Rằm tháng Giêng 2027"]];
function tetChips(self) { return `<section class="card"><h2>Chuẩn bị Tết 2027</h2><div class="chips">${TET_LINKS.filter(x => x[0] !== self).map(x => `<a${x[0] === "xong-dat-2027.html" ? ' class="hot"' : ""} href="${x[0]}">${x[1]}</a>`).join("")}</div></section>`; }

function page({ file, title, desc, h1, lead, crumbs = [], body, schema = [], nav, robots, extraJs }) {
  const url = file === "index.html" ? BASE + "/" : `${BASE}/${file}`;
  const bc = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: SITE, item: BASE + "/" }, ...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 2, name: c[1], item: `${BASE}/${c[0]}` }))] };
  const schemas = [...schema, ...(crumbs.length ? [bc] : [])];
  const monthLinks = MONTHS.map(x => `<a href="${monthSlug(x.m, x.y)}">Tháng ${x.m}/${x.y}</a>`).join("");
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TDSDBTDN"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6844301737">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${robots ? `\n<meta name="robots" content="${robots}">` : ""}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_FULL}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/${ART}og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="674">
<meta name="theme-color" content="#1c3f94">
<link rel="icon" type="image/png" sizes="32x32" href="${BASE}/${ART}icon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="${BASE}/${ART}icon-192.png"><link rel="apple-touch-icon" href="${BASE}/${ART}icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;0,700;1,400&family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${v("style.css")}">
${schemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
</head>
<body>
<header class="site-head"><div class="head-in">
<a class="logo" href="index.html"><img class="logo-mark" src="${ART}icon-192.png" alt="" width="40" height="40"><span><b>Tờ Lịch</b><small>Lịch âm, giờ tốt, ngày lễ</small></span></a>
<nav class="nav" aria-label="Mục chính">${NAV.map(([h, t]) => `<a href="${h}"${(NAV_OF[nav] || nav) === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
</div></header>
<main class="wrap">
${crumbs.length ? `<p class="crumbs"><a href="index.html">Tờ Lịch</a>${crumbs.map(c => ` › <a href="${c[0]}">${esc(c[1])}</a>`).join("")}</p>` : ""}
<h1>${esc(h1)}</h1>
${lead ? `<p class="lead">${lead}</p>` : ""}
${body}
</main>
<footer class="site-foot"><div class="foot-in">
<nav aria-label="Lịch theo tháng">${monthLinks}</nav>
<nav aria-label="Các trang">${FOOT.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>
<p class="note"><a href="https://www.facebook.com/profile.php?id=61597022376738" rel="noopener" target="_blank">Theo dõi fanpage Tờ Lịch Vạn Niên</a> để nhận tờ lịch mỗi ngày.</p>
<p class="note"><a href="chinh-sach-rieng-tu.html">Chính sách riêng tư</a></p>
<p class="note">Âm lịch tính theo múi giờ Việt Nam (GMT+7) bằng thuật toán thiên văn. Thông tin ngày giờ tốt xấu dựa trên lịch truyền thống, chỉ mang tính tham khảo.</p>
</div></footer>
<script>window.TL_ART="${ART}";window.TL_WEEKS=${JSON.stringify(WEEKS)};window.TL_WX=${JSON.stringify(WXV)}</script>
<script src="${v("lunar.js")}"></script>
<script src="${v("app.js")}"></script>
<script>document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-share]");if(!b)return;var u=location.href.split("#")[0],t=document.title.split(" | ")[0];if(navigator.share){navigator.share({title:t,text:t,url:u}).catch(function(){});return}var o=b.textContent;function ok(){b.textContent="Đã chép đường dẫn, dán vào Zalo để gửi";setTimeout(function(){b.textContent=o},2200)}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t+"\\n"+u).then(ok,function(){})}});</script>${extraJs ? `\n<script src="${v(extraJs)}"></script>` : ""}
</body>
</html>`;
  fs.writeFileSync(path.join(OUT, file), html.replace(/href="index\.html/g, 'href="/'));
  return { file, url };
}

/* ---------- Khối dùng chung ---------- */
/* Tờ lịch: ngày dương, âm lịch + ô đọc nhanh (hợp tuổi, kỵ tuổi, giờ tốt), can chi dồn xuống cuối */
function sheetHtml(s) {
  const I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, f = L.festivals(s.d, s.m, s.y, Lu), t = L.tuoi(I.dayCan, I.dayChi, s.y);
  const G = L.dayGod(Lu.m, I.dayChi);
  const cls = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
  return `<article class="${cls}">
<div class="binding"><i></i><i></i></div>
<div class="art-box" id="art"><img class="sheet-art" src="${ART}dong.webp" alt="Tranh đồng quê" width="960" height="360"></div>
<button class="wx-line" id="wx-line" type="button" hidden><span class="wx-ic" aria-hidden="true"></span><span class="wx-val">Xem thời tiết nơi bạn ở</span></button>
<div class="sheet-in">
<div class="my" data-f="my">Tháng ${s.m} năm ${s.y}</div>
<div class="big" data-f="day">${s.d}</div>
<div class="wd" data-f="wd">${WD[I.dow]}</div>
<div><span class="fest" data-f="fest">${f.join(" · ")}</span><span class="kyday" data-f="kyday">${(k => k.length ? "Ngày " + k.map(x => x.name).join(", ") : "")(L.ngayKy(Lu.d, Lu.m, I.dayChi))}</span></div>
<div class="lunar">
<div><div class="lab">Âm lịch</div><div class="lday" data-f="lday">${Lu.d}</div><div class="lmonth" data-f="lmonth">Tháng ${LM[Lu.m]} năm ${I.year}</div></div>
<div><ul class="qk">
<li class="q-hop"><span class="lab">Hợp tuổi</span><b data-f="hop">${t.hop.map(x => x.chi).join(", ")}</b></li>
<li class="q-ky"><span class="lab">Kỵ tuổi</span><b data-f="ky">${t.ky.map(x => x.chi).join(", ")}</b></li>
<li class="q-gio"><span class="lab">Giờ tốt</span><b data-f="gio">${L.goodHoursShort(I.dayChi)}</b></li>
</ul></div></div>
<a class="btn solid tuoi-go" data-f="tuoi-link" href="xem-theo-tuoi.html">Xem theo tuổi của bạn</a>
<a class="guide-link day-link" data-f="day-link" href="${hasDayPage(s.d, s.m, s.y) ? dayFile(s.d, s.m, s.y) : monthSlug(s.m, s.y)}">Xem chi tiết ngày này</a>
<p class="saying" data-f="say"></p>
<details class="more"><summary>Xem can chi, giờ hoàng đạo, hướng xuất hành</summary><ul class="ccl"><li>Ngày <b data-f="cday">${I.day}</b></li><li>Tháng <b data-f="cmonth">${I.month}</b></li><li>Năm <b data-f="cyear">${I.year}</b></li><li>Tiết <b data-f="term">${I.term}</b></li><li>Thần <b data-f="god">${G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)")}</b></li></ul><p class="hd-sub">Sáu giờ hoàng đạo</p><div class="chips" id="hd-chips"></div><p class="hx" data-f="hx"></p></details>
<button class="guide-link" type="button" data-guide-open>Hướng dẫn cách xem lịch</button>
</div></article>`;
}
/* Hộp "Hướng dẫn cách xem lịch": giải thích từng ô trên tờ lịch, kèm hỏi nhanh */
function guideHtml(faq) {
  const rows = [
    ["Số to", "Ngày dương lịch."],
    ["Âm lịch", "Ngày theo tuần trăng, dùng để tính rằm, mùng một, ngày giỗ và Tết. Tính theo giờ Việt Nam."],
    ["Hợp tuổi, Kỵ tuổi", "Theo địa chi của ngày. Hợp là ba con giáp tam hợp, lục hợp với ngày. Kỵ là con giáp xung và hại với ngày, nên tránh làm việc lớn."],
    ["Giờ tốt", "Sáu giờ hoàng đạo trong ngày, các giờ liền nhau được gộp lại cho dễ nhìn."],
    ["Ngày kỵ", "Tam nương (mùng 3, 7, 13, 18, 22, 27), Nguyệt kỵ (mùng 5, 14, 23), Dương công kỵ, Thụ tử, Sát chủ. Dân gian kiêng làm việc lớn vào những ngày này."],
    ["Can chi", "Tên gọi ghép 10 Thiên can với 12 Địa chi, quay vòng 60. Năm 2026 là Bính Ngọ, năm 2027 là Đinh Mùi."],
    ["Tiết khí", "24 mốc theo vị trí Mặt Trời như Lập xuân, Hạ chí, Đông chí. Nhà nông dựa vào tiết khí để biết mùa vụ."],
    ["Trực, Thần", "12 Trực và 12 vị thần luân phiên coi từng ngày. Ngày có thần hoàng đạo là ngày tốt."],
    ["Hướng xuất hành", "Hỷ thần mang niềm vui, Tài thần mang tài lộc. Ra khỏi nhà hoặc mở hàng thì đi về hướng đó trước."],
  ];
  return `<dialog class="guide" id="guide" aria-labelledby="guide-h"><div class="guide-in">
<div class="guide-top"><h2 id="guide-h">Cách xem tờ lịch</h2><button class="guide-x" type="button" data-guide-close aria-label="Đóng">×</button></div>
<dl class="guide-dl">${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>
<h3>Hỏi nhanh</h3>
${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}
<p class="note">Thông tin ngày giờ tốt xấu theo lịch dân gian, chỉ để tham khảo.</p>
</div></dialog>`;
}
function countHtml(mini) {
  return `<div class="count${mini ? " mini" : ""}" data-countdown="${TET_ISO}" role="timer" aria-label="Đếm ngược đến Tết Đinh Mùi 2027"><div><b>–</b><small>ngày</small></div><div><b>–</b><small>giờ</small></div><div><b>–</b><small>phút</small></div><div><b>–</b><small>giây</small></div></div>`;
}
function monthGrid(m, y, opts = {}) {
  const lead = L.jdFromDate(1, m, y) % 7; let h = `<div class="mgrid">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x, i) => `<div class="dow${i === 5 ? " t7" : i === 6 ? " cn" : ""}">${x}</div>`).join("")}`;
  for (let i = 0; i < lead; i++) h += `<div class="cell empty"></div>`;
  for (let d = 1; d <= daysIn(m, y); d++) {
    const Lu = L.solar2lunar(d, m, y), w = (Lu.jd + 1) % 7, f = L.festivals(d, m, y, Lu);
    const sm = Lu.d === 1 || d === 1 ? `<small${Lu.d === 1 ? ' class="m1"' : ""}>${Lu.d}/${Lu.m}${Lu.leap ? "N" : ""}</small>` : `<small>${Lu.d}</small>`;
    h += `<div class="cell${w === 6 ? " t7" : ""}${w === 0 ? " cn" : ""}${f.length ? " le" : ""}" data-ymd="${y}-${m}-${d}" title="${d}/${m}: âm lịch ${Lu.d}/${Lu.m}${f.length ? " · " + esc(f.join(", ")) : ""}"><b>${d}</b>${sm}</div>`;
  }
  return h + `</div>`;
}

const pages = [];

/* ---------- Gợi ý mua lịch (link tiếp thị Shopee) ---------- */
let SHOP = [];
try { SHOP = JSON.parse(fs.readFileSync(path.join(__dirname, "src", "shop.json"), "utf8")); } catch (e) { SHOP = []; }
function shopHtml(focus, n = 3) {
  if (!SHOP.length) return "";
  const has = p => (p.tags || []).includes(focus);
  const list = (focus ? [...SHOP.filter(has), ...SHOP.filter(p => !has(p))] : SHOP).slice(0, n);
  const title = focus === "xem" ? "Sách lịch xem ngày 2027 và lịch Tết" : "Lịch 2027 nên mua";
  return `<section class="card shop"><h2>${title}</h2><p class="fine">Quảng cáo</p><ul class="shop-list">${list.map(p => `<li><a href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank"><b>${esc(p.name)}</b><span>${esc(p.price)}</span></a></li>`).join("")}</ul><p class="sub shop-foot">Giá ghi ở đây là giá lúc chọn món, bấm vào để xem giá hiện tại trên Shopee.</p></section>`;
}


/* ---------- Trang chủ ---------- */
{
  const faq = [
    ["Hôm nay là ngày bao nhiêu âm lịch?", `<span id="ans-today">Xem tờ lịch ở đầu trang: số lớn là ngày dương lịch, ô "Âm lịch" bên dưới là ngày âm.</span>`],
    ["Năm 2027 là năm con gì?", `Năm 2027 âm lịch là năm Đinh Mùi, tức năm con Dê. Năm Đinh Mùi bắt đầu từ ngày ${TET27.d}/${TET27.m}/2027 dương lịch (mùng 1 Tết).`],
    ["Hôm nay hợp tuổi gì, kỵ tuổi gì?", "Xem dòng Hợp tuổi và Kỵ tuổi ngay trên tờ lịch. Tuổi hợp là ba con giáp tam hợp, lục hợp với địa chi của ngày. Tuổi kỵ là con giáp xung và hại với ngày, nên tránh chọn ngày đó cho việc lớn như cưới hỏi, khai trương, dọn nhà. Đây là kinh nghiệm dân gian, chỉ để tham khảo."],
    ["Giờ hoàng đạo là gì?", `Mỗi ngày có 12 giờ can chi, mỗi giờ dài hai tiếng. Sáu giờ được lịch truyền thống coi là tốt gọi là giờ hoàng đạo, sáu giờ còn lại là hắc đạo. Xem chi tiết ở trang <a href="gio-hoang-dao-hom-nay.html">giờ hoàng đạo hôm nay</a>.`],
    ["Lịch âm trên Tờ Lịch tính theo giờ nào?", "Tính theo múi giờ Việt Nam (GMT+7). Lịch âm Việt Nam và lịch âm Trung Quốc (GMT+8) thỉnh thoảng lệch nhau một ngày đầu tháng, nên dùng lịch tính theo giờ Việt Nam cho chính xác."],
  ];
  const body = `<div class="cols">
<div class="stack" id="today">
${sheetHtml(BUILD)}
<div class="daynav"><button class="btn" id="prev-day" type="button">‹ Ngày trước</button><button class="btn solid" id="btn-today" type="button" hidden>Về hôm nay</button><button class="btn" id="next-day" type="button">Ngày sau ›</button></div>
<p class="day-tools"><button class="btn solid" type="button" data-card>Gửi ảnh tờ lịch cho bạn bè</button></p>
<p class="app-line">App Tờ Lịch đã có trên iPhone. <a class="app-store" href="https://apps.apple.com/vn/app/id6844301737" rel="noopener" target="_blank">Tải trên App Store</a></p>
<section class="card" id="mytasks"><h2>Việc của bạn <span data-tasks-day>hôm nay</span></h2><p class="sub">Ghi giỗ, sinh nhật, việc cần nhớ. Chỉ lưu trên máy bạn. Bấm "Thêm vào lịch điện thoại" để điện thoại nhắc lúc 7 giờ sáng.</p>
<form class="task-form"><input type="text" data-text maxlength="120" placeholder="Ví dụ: giỗ ông nội" aria-label="Việc cần ghi"><select data-rep aria-label="Lặp lại"><option value="none">Một lần</option><option value="ly">Hằng năm theo âm</option><option value="lm">Hằng tháng theo âm</option><option value="sy">Hằng năm theo dương</option></select><button class="btn solid" type="submit">Ghi việc</button></form>
<ul class="task-list" data-task-list></ul></section>
<section class="card" id="truc"><h2>Hôm nay hợp làm gì?</h2><p class="sub">Theo <span data-f="truc">Trực</span> trong lịch truyền thống, chỉ để tham khảo.</p><div class="do"><div class="good"><h3>Hợp làm</h3><div class="chips" data-f="good"></div></div><div class="bad"><h3>Nên tránh</h3><div class="chips" data-f="bad"></div></div></div></section>
${guideHtml(faq)}
</div>
<aside class="stack">
<section class="card" id="upcoming"><h2>Sắp tới</h2><ul class="up-list short" data-up-list></ul><button type="button" class="btn ghost up-more" data-up-more hidden>Xem thêm</button></section>
<section class="card"><h2>Đếm ngược Tết 2027</h2><p class="sub">Mùng 1 Tết Đinh Mùi: ${fmt(TET27)}.</p>${countHtml(true)}<p style="margin:10px 0 0"><a class="btn" href="dem-nguoc-tet-2027.html">Xem lịch Tết chi tiết</a></p></section>
<section class="card"><div class="mhead"><h2>Tháng ${BUILD.m}/${BUILD.y}</h2><a href="${monthSlug(BUILD.m, BUILD.y)}">Xem cả tháng</a></div>${monthGrid(BUILD.m, BUILD.y)}</section>

${shopHtml()}
</aside></div>`;
  pages.push(page({ file: "index.html", nav: "index.html", title: "Lịch vạn niên – Lịch âm hôm nay, giờ hoàng đạo, ngày tốt xấu | Tờ Lịch", desc: "Lịch vạn niên, xem lịch âm hôm nay: ngày âm lịch, can chi, tiết khí, giờ hoàng đạo và việc nên làm. Tính theo giờ Việt Nam, có đếm ngược Tết Đinh Mùi 2027.", h1: "Lịch âm hôm nay", lead: "", body, extraJs: "plus.js", schema: [faqSchema(faq), { "@context": "https://schema.org", "@type": "WebSite", name: SITE_FULL, alternateName: SITE, url: BASE + "/", inLanguage: "vi" }] }));
}

/* ---------- Xem theo tuổi ---------- */
{
  const faq = [
    ["Hôm nay hợp tuổi gì?", "Nhập năm sinh của bạn. Trang báo ngay hôm nay hợp tuổi, bình thường hay kỵ tuổi, có phải ngày kỵ không, kèm giờ tốt riêng cho tuổi bạn. Trên tờ lịch ở trang chủ cũng có dòng Hợp tuổi và Kỵ tuổi."],
    ["Tính hợp tuổi, kỵ tuổi thế nào?", "Mỗi ngày mang một địa chi. Ba con giáp tam hợp, lục hợp với địa chi đó là tuổi hợp. Con giáp xung và hại với ngày là tuổi kỵ. Giờ tốt cho bạn là giờ hoàng đạo của ngày, bỏ đi giờ xung với tuổi bạn."],
    ["Việc nào trang này xem được?", "Khai trương, xuất hành đi xa, cưới hỏi, động thổ làm nhà, về nhà mới và mua xe mới. Mỗi việc có đánh giá trong ngày, ngày đẹp gần nhất, đồ lễ cần chuẩn bị và bài văn khấn đã điền sẵn ngày âm lịch."],
    ["Kim lâu, Hoang ốc, Tam tai là gì?", "Đây là các hạn tính theo tuổi mụ trong từng năm. Kim lâu thường xem cho cô dâu khi cưới và chủ nhà khi làm nhà. Hoang ốc và Tam tai xem khi làm nhà, về nhà mới. Nhập năm sinh, trang sẽ báo năm nay bạn có phạm hay không."],
    ["Kết quả có chính xác không?", "Tờ Lịch tính theo lịch dân gian: 12 Trực, ngày hoàng đạo, các ngày kỵ (Tam nương, Nguyệt kỵ, Dương công kỵ, Thụ tử, Sát chủ) và tuổi xung hợp, đã đối chiếu với các trang lịch phổ biến. Đây là thông tin tham khảo, việc hệ trọng bạn nên hỏi thêm người lớn trong nhà."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card" id="tuoi-app"><noscript>Trang này cần bật JavaScript để chọn tuổi.</noscript></section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Xem thêm</h2><ul class="hub">
<li><a href="gio-hoang-dao-hom-nay.html">Giờ hoàng đạo hôm nay</a></li>
<li><a href="ngay-tot-cuoi-hoi-2027.html">Ngày tốt cưới hỏi 2027</a></li>
<li><a href="ngay-tot-khai-truong-2027.html">Ngày tốt khai trương 2027</a></li>
<li><a href="ngay-tot-dong-tho-2027.html">Ngày tốt động thổ 2027</a></li>
<li><a href="gio-xuat-hanh-tet-2027.html">Giờ xuất hành Tết 2027</a></li>
</ul></section>
${shopHtml("xem")}
</aside></div>`;
  pages.push(page({ file: "xem-theo-tuoi.html", nav: "xem-theo-tuoi.html", title: "Hôm nay hợp tuổi gì? Xem ngày tốt theo tuổi, giờ đẹp, văn khấn | Tờ Lịch", desc: "Chọn tuổi của bạn để biết hôm nay hợp hay kỵ, giờ tốt riêng cho tuổi, ngày đẹp để khai trương, cưới hỏi, động thổ, về nhà mới, mua xe và văn khấn điền sẵn ngày âm.", h1: "Xem ngày theo tuổi", lead: "Nhập năm sinh, chọn việc, xem ngay nên hay không.", crumbs: [["xem-theo-tuoi.html", "Xem ngày"]], body, schema: [faqSchema(faq)], extraJs: "tuoi.js" }));
}

/* ---------- Đổi ngày âm dương ---------- */
{
  const leapRows = []; for (let y = 2023; y <= 2033; y++) { const lm = L.leapMonthOf(y); leapRows.push(`<tr><td>${y}</td><td>${L.yearCanChi(y)}</td><td>${lm ? "Nhuận tháng " + lm : "Không nhuận"}</td><td>${fmt(L.tetOf(y))}</td></tr>`); }
  const faq = [
    ["Ngày âm lịch có ngày 30 không?", "Có, nhưng không phải tháng nào cũng có. Tháng âm dài 29 hoặc 30 ngày tùy tuần trăng. Nếu bạn nhập ngày 30 mà tháng đó chỉ có 29 ngày, công cụ sẽ báo cho bạn."],
    ["Tháng nhuận là gì?", "Năm âm lịch thường có 12 tháng, ngắn hơn năm dương khoảng 11 ngày. Để không bị trôi mùa, cứ khoảng ba năm lại thêm một tháng nhuận, lặp lại tên của tháng ngay trước nó."],
    ["Năm 2026 và 2027 có tháng nhuận không?", `Năm Bính Ngọ 2026 ${L.leapMonthOf(2026) ? "nhuận tháng " + L.leapMonthOf(2026) : "không có tháng nhuận"}, năm Đinh Mùi 2027 ${L.leapMonthOf(2027) ? "nhuận tháng " + L.leapMonthOf(2027) : "cũng không có tháng nhuận"}. Năm nhuận gần nhất sau đó là năm 2028 (nhuận tháng ${L.leapMonthOf(2028)}).`],
    ["Sinh nhật âm lịch năm nay rơi vào ngày nào?", "Nhập ngày, tháng sinh âm lịch của bạn và năm hiện tại vào ô \"Âm lịch sang dương lịch\", công cụ sẽ ra ngày dương tương ứng để bạn đặt lời nhắc."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>Dương lịch sang âm lịch</h2><p class="sub">Chọn ngày dương lịch, ví dụ ngày sinh hoặc ngày cưới.</p>
<form class="conv" id="f-duong"><div class="row"><label>Ngày dương lịch<input type="date" id="d-date" min="1900-01-01" max="2199-12-31" required></label><button class="btn solid" type="submit">Đổi sang âm</button></div><div class="result" id="r-duong" aria-live="polite"></div></form></section>
<section class="card"><h2>Âm lịch sang dương lịch</h2><p class="sub">Dùng để tính ngày giỗ, sinh nhật âm, rằm, mùng một.</p>
<form class="conv" id="f-am"><div class="row"><label>Ngày<input type="number" id="a-d" min="1" max="30" required></label><label>Tháng<input type="number" id="a-m" min="1" max="12" required></label><label>Năm<input type="number" id="a-y" min="1900" max="2199" required></label><label class="check"><input type="checkbox" id="a-leap"> Tháng nhuận</label><button class="btn solid" type="submit">Đổi sang dương</button></div><div class="result" id="r-am" aria-live="polite"></div></form></section>
<section class="card prose">
<h2>Vì sao phải đổi ngày âm dương?</h2>
<p>Người Việt dùng song song hai loại lịch. Giấy tờ, công việc theo dương lịch; còn ngày giỗ, rằm, mùng một, sinh nhật của ông bà thường theo âm lịch. Vì năm âm ngắn hơn năm dương khoảng 11 ngày, cùng một ngày âm mỗi năm lại rơi vào một ngày dương khác, nên năm nào cũng phải tra lại.</p>
<h2>Cách tính của Tờ Lịch</h2>
<p>Tờ Lịch tính âm lịch bằng thuật toán thiên văn: tìm thời điểm trăng non và vị trí Mặt Trời theo giờ Việt Nam (GMT+7), giống cách các cuốn lịch in trong nước vẫn làm. Nhờ vậy bạn đổi được bất kỳ ngày nào từ năm 1900 đến 2199 ngay trên máy, không cần mạng.</p>
<h2>Tháng nhuận và ngày Tết các năm gần đây</h2>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Năm</th><th>Can chi</th><th>Tháng nhuận</th><th>Mùng 1 Tết</th></tr></thead><tbody>${leapRows.join("")}</tbody></table></div>
</section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Tết Đinh Mùi 2027</h2><p class="sub">${fmt(TET27)}</p>${countHtml(true)}</section>
${appCta}
</aside></div>`;
  pages.push(page({ file: "doi-lich-am-duong.html", nav: "doi-lich-am-duong.html", title: "Đổi ngày âm dương – Chuyển lịch dương sang âm và âm sang dương | Tờ Lịch", desc: "Công cụ đổi ngày dương lịch sang âm lịch và ngược lại, có tháng nhuận, can chi, tiết khí. Tính theo giờ Việt Nam, dùng được từ năm 1900 đến 2199.", h1: "Đổi ngày âm dương", lead: "Đổi qua lại giữa dương lịch và âm lịch, có hỗ trợ tháng nhuận.", crumbs: [["doi-lich-am-duong.html", "Đổi ngày âm dương"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Giờ hoàng đạo ---------- */
{
  const groups = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]].map(g => `<tr><td>${L.CHI[g[0]]}, ${L.CHI[g[1]]}</td><td>${L.goodHours(g[0]).map(h => L.CHI[h]).join(", ")}</td></tr>`).join("");
  const hourRows = L.CHI.map((c, i) => `<tr><td>Giờ ${c}</td><td>${L.hourRange(i)}</td></tr>`).join("");
  const faq = [
    ["Giờ hoàng đạo hôm nay là những giờ nào?", "Danh sách ở đầu trang tự cập nhật theo ngày hôm nay (giờ Việt Nam). Các dòng tô vàng là giờ hoàng đạo; dòng có dấu ▸ là giờ hiện tại."],
    ["Giờ Tý là mấy giờ?", "Giờ Tý kéo dài từ 23 giờ đêm hôm trước đến 1 giờ sáng. Các giờ sau cứ thế cách nhau hai tiếng: Sửu 1–3 giờ, Dần 3–5 giờ, Mão 5–7 giờ…"],
    ["Có phải ngày nào cũng có 6 giờ hoàng đạo?", "Đúng. Ngày nào cũng có 6 giờ hoàng đạo và 6 giờ hắc đạo, chỉ khác nhau là những giờ nào, tùy theo địa chi của ngày đó."],
  ];
  const body = `<div class="cols"><div class="stack" id="gio">
<section class="card"><h2 id="gio-title">Giờ hoàng đạo hôm nay</h2><div class="row" style="margin:8px 0 0"><label>Xem ngày khác<input type="date" id="gio-date"></label></div>
</section>
<section class="card"><h2>Cả 12 giờ trong ngày</h2><p class="sub">Dòng tô vàng là giờ hoàng đạo.</p><ul class="hours" id="gio-hours"></ul></section>
<section class="card prose">
<h2>Giờ hoàng đạo là gì?</h2>
<p>Theo lịch truyền thống, một ngày chia thành 12 giờ, mỗi giờ mang tên một địa chi và dài hai tiếng đồng hồ. Trong đó có 6 giờ được coi là thuận lợi để khởi sự, xuất hành, ký kết gọi là giờ hoàng đạo; 6 giờ còn lại là giờ hắc đạo, nên tránh làm việc quan trọng.</p>
<h2>Cách tính nhanh theo địa chi của ngày</h2>
<p>Giờ hoàng đạo phụ thuộc vào địa chi của ngày. Hai ngày có địa chi cách nhau 6 vị trí thì có chung bộ giờ tốt, nên chỉ cần nhớ 6 nhóm sau:</p>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày</th><th>Giờ hoàng đạo</th></tr></thead><tbody>${groups}</tbody></table></div>
<h2>Đổi giờ can chi sang giờ đồng hồ</h2>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Giờ</th><th>Khung giờ</th></tr></thead><tbody>${hourRows}</tbody></table></div>
<p class="note">Thiên can của giờ (Giáp Tý, Bính Tý…) thay đổi theo thiên can của ngày; công cụ ở trên đã tính sẵn cho bạn.</p>
</section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Lịch âm hôm nay</h2><p class="sub">Xem đầy đủ ngày âm, can chi, tiết khí.</p><a class="btn" href="index.html">Mở tờ lịch hôm nay</a></section>
${appCta}
</aside></div>`;
  pages.push(page({ file: "gio-hoang-dao-hom-nay.html", nav: "gio-hoang-dao-hom-nay.html", title: "Giờ hoàng đạo hôm nay – Xem giờ tốt xấu trong ngày | Tờ Lịch", desc: "Giờ hoàng đạo hôm nay theo giờ Việt Nam: 6 giờ tốt, 6 giờ xấu, kèm can chi từng giờ. Xem được cho bất kỳ ngày nào và bảng tra nhanh theo ngày.", h1: "Giờ hoàng đạo hôm nay", lead: "Sáu giờ tốt trong ngày, tự cập nhật theo giờ Việt Nam.", crumbs: [["gio-hoang-dao-hom-nay.html", "Giờ hoàng đạo"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Đếm ngược Tết 2027 ---------- */
{
  const tetDays = [0, 1, 2].map(i => L.jdToDate(L.jdFromDate(TET27.d, TET27.m, TET27.y) + i));
  const ram = L.lunar2solar(15, 1, 2027, 0);
  const has30 = L.monthLength(12, 2026, 0) === 30;
  const facts = [
    ["Ông Công Ông Táo (23 tháng Chạp)", fmt(TAO)],
    ["Giao thừa", `Đêm ${fmt(GIAO)} (${GIAO_L.d} tháng Chạp)`],
    ["Mùng 1 Tết Đinh Mùi", fmt(tetDays[0])],
    ["Mùng 2 Tết", fmt(tetDays[1])],
    ["Mùng 3 Tết", fmt(tetDays[2])],
    ["Rằm tháng Giêng", fmt(ram)],
  ];
  const faq = [
    ["Tết 2027 là ngày nào?", `Mùng 1 Tết Nguyên đán Đinh Mùi rơi vào ${fmt(TET27)} dương lịch.`],
    ["Tết 2027 là năm con gì?", "Năm 2027 là năm Đinh Mùi, năm con Dê."],
    ["Tết 2027 có ngày 30 Tết không?", has30 ? "Có. Tháng Chạp năm Bính Ngọ có đủ 30 ngày." : `Không. Tháng Chạp năm Bính Ngọ chỉ có 29 ngày, nên giao thừa rơi vào đêm 29 tháng Chạp, tức ${fmt(GIAO)}.`],
    ["Lịch nghỉ Tết 2027 thế nào?", "Theo Thông báo 11483/TB-BNV của Bộ Nội vụ, công chức, viên chức nghỉ 7 ngày liên tục từ thứ Năm 4/2/2027 (28 tháng Chạp) đến hết thứ Tư 10/2/2027 (mùng 5 Tết). Doanh nghiệp chọn một trong ba phương án; xem chi tiết ở trang Lịch nghỉ Tết 2027."],
  ];
  const body = `<figure class="hero tet"><img src="${ART}tet-2027.webp" alt="Tranh kiểu Đông Hồ: chú dê trắng giữa hoa đào, hoa mai đón Tết Đinh Mùi 2027" width="1200" height="674"></figure>
<div class="cols"><div class="stack">
<section class="card"><h2>Còn bao lâu nữa đến Tết?</h2><p class="sub">Tính đến 0 giờ ngày mùng 1 Tết Đinh Mùi, ${fmt(TET27)} (giờ Việt Nam).</p>${countHtml(false)}<p style="margin:12px 0 0">Tính cả hôm nay, còn <b data-days-left="${TET27.y}-${TET27.m}-${TET27.d}">–</b> tờ lịch nữa là đến mùng 1 Tết.</p></section>
${tetChips("dem-nguoc-tet-2027.html")}
<section class="card"><h2>Các mốc ngày Tết 2027</h2><div class="tbl-wrap"><table class="tbl"><tbody>${facts.map(f => `<tr><td>${f[0]}</td><td><b>${f[1]}</b></td></tr>`).join("")}</tbody></table></div></section>
<section class="card prose">
<h2>Tết Đinh Mùi 2027 có gì đặc biệt?</h2>
<p>Tết năm nay đến sớm hơn Tết Bính Ngọ 2026 (17/2/2026) tới 11 ngày, vì năm Bính Ngọ không có tháng nhuận. ${has30 ? "" : "Tháng Chạp chỉ có 29 ngày nên năm nay không có ngày 30 Tết: tất niên và cúng giao thừa đều rơi vào ngày 29 tháng Chạp."}</p>
<p>Mùng 1 Tết rơi vào thứ Bảy, nên nhiều gia đình có thể về quê sớm từ cuối tuần trước đó, khoảng ngày Ông Công Ông Táo (${TAO.d}/${TAO.m}).</p>
<h2>Việc nên chuẩn bị trước Tết</h2>
<ol>
<li><b>Trước 23 tháng Chạp:</b> dọn dẹp nhà cửa, lau bàn thờ, chuẩn bị lễ tiễn Táo quân (${fmt(TAO)}).</li>
<li><b>Tuần cuối năm:</b> sắm cành đào hoặc mai, mâm ngũ quả, bánh chưng, lịch treo tường năm mới.</li>
<li><b>Ngày ${GIAO.d}/${GIAO.m}:</b> cúng tất niên, chuẩn bị mâm cúng giao thừa ngoài trời và trong nhà.</li>
<li><b>Sáng mùng 1:</b> xem <a href="gio-hoang-dao-hom-nay.html">giờ hoàng đạo</a> để xuất hành, hái lộc, chúc Tết ông bà.</li>
</ol>
</section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Tháng 2/2027</h2>${monthGrid(2, 2027)}<p style="margin:10px 0 0"><a href="${monthSlug(2, 2027)}">Xem lịch âm tháng 2/2027</a></p></section>
${shopHtml("tet")}
${appCta}
</aside></div>`;
  pages.push(page({ file: "dem-nguoc-tet-2027.html", nav: "dem-nguoc-tet-2027.html", title: "Còn bao nhiêu ngày nữa đến Tết 2027? Đếm ngược Tết Đinh Mùi | Tờ Lịch", desc: `Đếm ngược Tết Đinh Mùi 2027 từng giây. Mùng 1 Tết là ${fmt(TET27)}; giao thừa đêm ${GIAO.d}/${GIAO.m}/2027. Xem đủ các mốc ngày Tết.`, h1: "Đếm ngược Tết 2027", lead: `Tết Đinh Mùi rơi vào ${fmt(TET27)}. Đồng hồ dưới đây chạy theo giờ Việt Nam.`, crumbs: [["dem-nguoc-tet-2027.html", "Đếm ngược Tết 2027"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Lịch âm theo tháng ---------- */
/* Mục "Ngày tốt" soạn sẵn cho từng tháng (giữ nguyên số liệu, không tính lại) */
const NGAYTOT_THANG = JSON.parse(fs.readFileSync(path.join(__dirname, "src", "ngaytot-thang.json"), "utf8"));
MONTHS.forEach(({ m, y }, idx) => {
  const NT = NGAYTOT_THANG[`${y}-${m}`];
  const n = daysIn(m, y), first = L.solar2lunar(1, m, y), last = L.solar2lunar(n, m, y);
  const rows = [], fests = [], terms = [], firsts = [];
  let prevTerm = L.dayInfo(1, m, y).term;
  for (let d = 1; d <= n; d++) {
    const I = L.dayInfo(d, m, y), Lu = I.lunar, f = L.festivals(d, m, y, Lu), notes = [...f];
    if (Lu.d === 1 && !f.length) notes.push(`Mùng 1 tháng ${LM[Lu.m]}${Lu.leap ? " nhuận" : ""}`);
    if (Lu.d === 15 && !f.length) notes.push(`Rằm tháng ${LM[Lu.m]}${Lu.leap ? " nhuận" : ""}`);
    if (d > 1 && I.term !== prevTerm) { notes.push("Bắt đầu tiết " + I.term); terms.push(`${I.term} (${d}/${m})`); }
    prevTerm = I.term;
    if (Lu.d === 1 || Lu.d === 15) firsts.push(`${Lu.d === 1 ? "mùng 1" : "rằm"} tháng ${LM[Lu.m]} là ${wdShort[I.dow]} ${d}/${m}`);
    f.forEach(x => fests.push(`${x} (${d}/${m})`));
    rows.push(`<tr class="${I.dow === 0 ? "cn" : ""}${f.length ? " le" : ""}" data-ymd="${y}-${m}-${d}"><td>${hasDayPage(d, m, y) ? `<a href="${dayFile(d, m, y)}">${wdShort[I.dow]} ${d}/${m}</a>` : `${wdShort[I.dow]} ${d}/${m}`}</td><td>${Lu.d}/${Lu.m}${Lu.leap ? " (nhuận)" : ""}</td><td>${I.day}</td><td>${notes.join(" · ")}</td></tr>`);
  }
  const yearsTxt = first.y === last.y ? `năm ${L.yearCanChi(first.y)}` : `cuối năm ${L.yearCanChi(first.y)} sang đầu năm ${L.yearCanChi(last.y)}`;
  const intro = `Tháng ${m}/${y} dương lịch bắt đầu từ ngày ${first.d} tháng ${LM[first.m]} và kết thúc vào ngày ${last.d} tháng ${LM[last.m]} âm lịch, thuộc ${yearsTxt}.`;
  const prev = MONTHS[idx - 1], next = MONTHS[idx + 1];
  const faq = [
    ...(NT ? NT.faq : []),
    [`Mùng 1 và rằm tháng ${m}/${y} vào ngày nào?`, firsts.length ? `Trong tháng ${m}/${y}: ${firsts.join("; ")}.` : "Tháng này không có ngày mùng 1 hay rằm."],
    [`Tháng ${m}/${y} có ngày lễ nào?`, fests.length ? fests.join(", ") + "." : "Tháng này không có ngày lễ, Tết lớn."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><div class="mhead">${prev ? `<a class="btn" href="${monthSlug(prev.m, prev.y)}">‹ Tháng ${prev.m}</a>` : "<span></span>"}<h2>Tháng ${m}/${y}</h2>${next ? `<a class="btn" href="${monthSlug(next.m, next.y)}">Tháng ${next.m} ›</a>` : "<span></span>"}</div>${monthGrid(m, y)}<p class="note" style="margin:8px 0 0">Số nhỏ là ngày âm lịch, số nhỏ màu đỏ là mùng 1. Ngày lễ và chủ nhật in số đỏ.</p></section>
<section class="card prose"><h2>Tổng quan tháng ${m}/${y}</h2><p>${intro}</p>
${firsts.length ? `<p>Các ngày cúng lễ trong tháng: ${firsts.join("; ")}.</p>` : ""}
${terms.length ? `<p>Tiết khí đổi trong tháng: ${terms.join(", ")}.</p>` : ""}
${fests.length ? `<p>Ngày lễ, Tết: ${fests.join(", ")}.</p>` : ""}</section>
${NT ? NT.section + "\n" : ""}<section class="card"><h2>Chi tiết từng ngày</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dương</th><th>Âm</th><th>Ngày</th><th>Ghi chú</th></tr></thead><tbody>${rows.join("")}</tbody></table></div></section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Đếm ngược Tết 2027</h2>${countHtml(true)}<p style="margin:10px 0 0"><a href="dem-nguoc-tet-2027.html">Các mốc ngày Tết</a></p></section>
<section class="card"><h2>Tra ngày khác</h2><div class="chips"><a href="doi-lich-am-duong.html">Đổi ngày âm dương</a><a href="gio-hoang-dao-hom-nay.html">Giờ hoàng đạo</a><a href="lich-am-2027.html">Lịch âm 2027</a></div></section>
${appCta}
</aside></div>`;
  pages.push(page({ file: monthSlug(m, y), nav: "lich-am-2027.html", title: NT ? NT.title : `Lịch âm tháng ${m} năm ${y} – Lịch vạn niên tháng ${m}/${y} | Tờ Lịch`, desc: NT ? NT.desc : `Lịch âm tháng ${m}/${y}: ngày âm từng ngày, can chi, mùng 1, rằm, tiết khí và ngày lễ. ${intro}`, h1: `Lịch âm tháng ${m}/${y}`, lead: intro, crumbs: [["lich-am-2027.html", "Lịch âm 2027"], [monthSlug(m, y), `Tháng ${m}/${y}`]], body, schema: [faqSchema(faq)] }));
});

/* ---------- Lịch âm 2027 (trang tổng) ---------- */
{
  const keyL = [[1, 1, "Tết Nguyên đán"], [15, 1, "Rằm tháng Giêng"], [3, 3, "Tết Hàn thực"], [10, 3, "Giỗ Tổ Hùng Vương"], [15, 4, "Lễ Phật Đản"], [5, 5, "Tết Đoan Ngọ"], [15, 7, "Lễ Vu Lan"], [15, 8, "Tết Trung Thu"], [23, 12, "Ông Công Ông Táo"]];
  const rows = `<tr><td>Ông Công Ông Táo<br><small>trước Tết Đinh Mùi</small></td><td>23 tháng Chạp năm Bính Ngọ</td><td><b>${fmt(TAO)}</b></td></tr>` + keyL.map(([d, m, name]) => { const r = L.lunar2solar(d, m, 2027, 0); return `<tr><td>${name}${d === 23 && m === 12 ? "<br><small>cuối năm Đinh Mùi</small>" : ""}</td><td>${d}/${m} âm lịch</td><td><b>${fmt(r)}</b></td></tr>`; }).join("");
  const lm = L.leapMonthOf(2027);
  const faq = [
    ["Năm 2027 âm lịch có bao nhiêu ngày?", `Năm Đinh Mùi kéo dài từ ${fmt(TET27)} đến hết ngày ${fmt(L.jdToDate(L.jdFromDate(L.tetOf(2028).d, L.tetOf(2028).m, L.tetOf(2028).y) - 1))}, tổng cộng ${L.jdFromDate(L.tetOf(2028).d, L.tetOf(2028).m, L.tetOf(2028).y) - L.jdFromDate(TET27.d, TET27.m, TET27.y)} ngày.`],
    ["Năm 2027 có tháng nhuận không?", lm ? `Có, năm 2027 nhuận tháng ${lm}.` : "Không, năm Đinh Mùi 2027 có 12 tháng âm lịch."],
    ["Tết 2028 là ngày nào?", `Mùng 1 Tết Mậu Thân 2028 rơi vào ${fmt(L.tetOf(2028))}.`],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>Ngày lễ âm lịch năm 2027</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày lễ</th><th>Âm lịch</th><th>Dương lịch</th></tr></thead><tbody>${rows}</tbody></table></div></section>
<section class="card"><h2>Chọn ngày năm 2027</h2><div class="chips"><a href="ngay-tot-cuoi-hoi-2027.html">Ngày tốt cưới hỏi 2027</a><a href="ngay-tot-khai-truong-2027.html">Ngày tốt khai trương 2027</a><a href="ngay-tot-dong-tho-2027.html">Ngày tốt động thổ 2027</a><a href="gio-xuat-hanh-tet-2027.html">Giờ xuất hành Tết 2027</a><a href="lich-nghi-tet-2027.html">Lịch nghỉ Tết 2027</a></div></section>
<section class="card"><h2>Lịch âm từng tháng</h2><div class="chips">${MONTHS.map(x => `<a href="${monthSlug(x.m, x.y)}">Tháng ${x.m}/${x.y}</a>`).join("")}</div><p style="margin:12px 0 0"><a class="btn" href="doi-lich-am-duong.html">Đổi ngày âm dương</a></p></section>
<section class="card prose"><h2>Năm Đinh Mùi 2027</h2><p>Năm 2027 âm lịch là năm Đinh Mùi (con Dê), bắt đầu từ ${fmt(TET27)}. ${lm ? "Năm này nhuận tháng " + lm + "." : "Năm này không có tháng nhuận, nên chỉ có 12 tháng âm."} Tết năm sau, Mậu Thân 2028, rơi vào ${fmt(L.tetOf(2028))}.</p></section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Đếm ngược Tết 2027</h2>${countHtml(true)}</section>
${appCta}
</aside></div>`;
  pages.push(page({ file: "lich-am-2027.html", nav: "lich-am-2027.html", title: "Lịch âm 2027 – Lịch vạn niên năm Đinh Mùi, ngày lễ âm lịch 2027 | Tờ Lịch", desc: `Lịch âm 2027 năm Đinh Mùi: Tết ${TET27.d}/${TET27.m}/2027, các ngày lễ âm lịch đổi sang dương lịch, lịch âm từng tháng.`, h1: "Lịch âm 2027", lead: `Năm Đinh Mùi bắt đầu từ ${fmt(TET27)}.`, crumbs: [["lich-am-2027.html", "Lịch âm 2027"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Ngày tốt cưới hỏi 2027 ---------- */
{
  const GOOD_TRUC = [0, 4, 8, 10]; // Kiến, Định, Thành, Khai (giống phần Xem theo tuổi)
  const months = [];
  let total = 0, best = { m: 0, n: -1 };
  for (let m = 1; m <= 12; m++) {
    const rows = [];
    for (let d = 1; d <= daysIn(m, 2027); d++) {
      const I = L.dayInfo(d, m, 2027), Lu = I.lunar, G = L.dayGod(Lu.m, I.dayChi);
      if (!G.good || GOOD_TRUC.indexOf(I.truc) < 0 || L.ngayKy(Lu.d, Lu.m, I.dayChi).length) continue;
      const wk = I.dow === 0 || I.dow === 6, ghost = Lu.m === 7 && !Lu.leap;
      rows.push(`<tr class="${wk ? "wk" : ""}"><td>${wdShort[I.dow]} ${d}/${m}</td><td>${Lu.d}/${Lu.m}${Lu.leap ? " (nhuận)" : ""}</td><td>${I.day}</td><td>${G.name}, trực ${L.TRUC[I.truc]}${ghost ? ' <span class="warn">tháng 7 âm, nhiều nhà kiêng</span>' : ""}</td></tr>`);
    }
    total += rows.length; if (rows.length > best.n) best = { m, n: rows.length };
    months.push({ m, rows });
  }
  const faq = [
    ["Năm 2027 có bao nhiêu ngày đẹp để cưới?", `Theo cách chọn của Tờ Lịch (ngày hoàng đạo, trực Kiến, Định, Thành hoặc Khai, tránh các ngày kỵ), năm 2027 dương lịch có ${total} ngày. Tháng nhiều ngày đẹp nhất là tháng ${best.m}/2027 với ${best.n} ngày.`],
    ["Ngày Tam nương và Nguyệt kỵ là gì?", "Dân gian coi các ngày mùng 3, 7, 13, 18, 22, 27 âm lịch là ngày Tam nương, còn mùng 5, 14, 23 là ngày Nguyệt kỵ, nên tránh làm việc lớn như cưới hỏi. Danh sách trên đã loại các ngày này."],
    ["Danh sách này đã xem theo tuổi cô dâu chú rể chưa?", "Chưa. Đây là các ngày tốt chung theo lịch. Nhiều gia đình còn xem tuổi (Kim lâu, tuổi xung khắc với ngày), nên bạn có thể dùng danh sách này để khoanh vùng rồi đối chiếu tuổi."],
    ["Có nên cưới vào tháng 7 âm lịch không?", "Nhiều gia đình kiêng cưới hỏi trong tháng 7 âm lịch (tháng cô hồn), dù ngày đó vẫn là ngày hoàng đạo. Tờ Lịch đánh dấu riêng các ngày này để bạn tự cân nhắc."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card prose"><h2>Cách Tờ Lịch chọn ngày</h2>
<p>Một ngày được đưa vào danh sách khi thỏa cả bốn điều kiện của lịch truyền thống:</p>
<ol><li><b>Ngày hoàng đạo:</b> do một trong sáu thần tốt (Thanh Long, Minh Đường, Kim Quỹ, Kim Đường, Ngọc Đường, Tư Mệnh) trực.</li>
<li><b>Trực Kiến, Định, Thành hoặc Khai:</b> các trực được coi là hợp với cưới hỏi.</li>
<li><b>Không phạm ngày kỵ:</b> Tam nương (mùng 3, 7, 13, 18, 22, 27), Nguyệt kỵ (mùng 5, 14, 23), Dương công kỵ, Thụ tử, Sát chủ.</li></ol>
<p>Dòng tô vàng là ngày rơi vào thứ Bảy, Chủ nhật, tiện cho khách đi dự. Danh sách chưa xét tuổi cô dâu chú rể, nên chỉ để tham khảo.</p></section>
${months.map(({ m, rows }) => `<section class="card"><h2>Tháng ${m}/2027</h2><p class="sub">${rows.length ? rows.length + " ngày đẹp" : "Không có ngày nào thỏa đủ bốn điều kiện"}</p>${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dương</th><th>Âm</th><th>Ngày</th><th>Ghi chú</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>` : ""}<p style="margin:8px 0 0"><a href="${monthSlug(m, 2027)}">Xem lịch âm tháng ${m}/2027</a></p></section>`).join("\n")}
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Tra nhanh</h2><div class="chips"><a href="doi-lich-am-duong.html">Đổi ngày âm dương</a><a href="gio-hoang-dao-hom-nay.html">Giờ hoàng đạo</a><a href="lich-am-2027.html">Lịch âm 2027</a></div></section>
${shopHtml("xem")}
${appCta}
</aside></div>`;
  pages.push(page({ file: "ngay-tot-cuoi-hoi-2027.html", nav: "ngay-tot-cuoi-hoi-2027.html", title: "Ngày tốt cưới hỏi 2027 – Ngày cưới đẹp từng tháng năm 2027 | Tờ Lịch", desc: `Danh sách ${total} ngày tốt cưới hỏi năm 2027 theo từng tháng: ngày hoàng đạo, trực Kiến, Định, Thành, Khai, tránh Tam nương, Nguyệt kỵ, Dương công, Thụ tử, Sát chủ. Có đánh dấu ngày cuối tuần.`, h1: "Ngày tốt cưới hỏi 2027", lead: `${total} ngày đẹp trong năm 2027, chia theo từng tháng, kèm ngày âm và can chi.`, crumbs: [["lich-am-2027.html", "Lịch âm 2027"], ["ngay-tot-cuoi-hoi-2027.html", "Ngày cưới 2027"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Giờ xuất hành Tết 2027 ---------- */
{
  const days = [0, 1, 2].map(i => { const r = L.jdToDate(L.jdFromDate(TET27.d, TET27.m, TET27.y) + i), I = L.dayInfo(r.d, r.m, r.y); return { r, I, G: L.dayGod(I.lunar.m, I.dayChi), hours: L.goodHours(I.dayChi) }; });
  const card = ({ r, I, G, hours }, i) => `<section class="card"><h2>Mùng ${i + 1} Tết · ${fmt(r)}</h2><p class="sub">Ngày ${I.day}, ${G.name} (${G.good ? "ngày hoàng đạo" : "ngày hắc đạo"}), Trực ${L.TRUC[I.truc]}</p>
<h3 class="lab" style="margin:0 0 6px">Giờ hoàng đạo</h3><div class="chips">${hours.map(h => `<span>${L.hourName(I.dayCan, h)} · ${L.hourRange(h)}</span>`).join("")}</div></section>`;
  const d1 = days[0], firstMorning = d1.hours.map(h => ({ h, s: (h * 2 + 23) % 24 })).filter(x => x.s >= 5 && x.s <= 11);
  const faq = [
    ["Giờ đẹp xuất hành mùng 1 Tết 2027 là giờ nào?", `Mùng 1 Tết (${fmt(d1.r)}) là ngày ${d1.I.day}. Các giờ hoàng đạo là ${d1.hours.map(h => L.hourName(d1.I.dayCan, h) + " (" + L.hourRange(h) + ")").join(", ")}.`],
    ["Mùng 1 Tết 2027 là ngày tốt hay xấu?", `Mùng 1 Tết Đinh Mùi là ngày ${d1.G.name}, ${d1.G.good ? "thuộc ngày hoàng đạo" : "thuộc ngày hắc đạo"}.`],
    ["Giao thừa 2027 rơi vào giờ nào?", `Thời khắc giao thừa là 0 giờ ngày ${fmt(TET27)}, nằm trong giờ Tý (23:00–01:00) của mùng 1 Tết.`],
  ];
  const body = `<figure class="hero tet"><img src="${ART}tet-2027.webp" alt="Tranh kiểu Đông Hồ đón Tết Đinh Mùi 2027" width="1200" height="674"></figure>
<div class="cols"><div class="stack">
${days.map(card).join("\n")}
<section class="card prose"><h2>Xuất hành đầu năm là gì?</h2>
<p>Xuất hành là lần đầu tiên bước ra khỏi nhà trong năm mới để đi lễ chùa, hái lộc hay chúc Tết. Người Việt tin rằng khởi đầu thuận lợi thì cả năm suôn sẻ, nên thường chọn giờ hoàng đạo để ra khỏi nhà.</p>
<p>${firstMorning.length ? `Sáng mùng 1, các khung giờ hoàng đạo tiện đi lại nhất là ${firstMorning.map(x => L.hourName(d1.I.dayCan, x.h) + " (" + L.hourRange(x.h) + ")").join(" và ")}.` : ""} Nếu bận, bạn có thể chọn giờ hoàng đạo của mùng 2${days[1].G.good ? ", cũng là ngày hoàng đạo" : ""}.</p>
<p class="note">Giờ hoàng đạo tính theo can chi của ngày, theo giờ Việt Nam. Thông tin mang tính tham khảo theo phong tục.</p></section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Đếm ngược Tết 2027</h2>${countHtml(true)}<p style="margin:10px 0 0"><a href="dem-nguoc-tet-2027.html">Các mốc ngày Tết</a></p></section>
${shopHtml("xem")}
${appCta}
</aside></div>`;
  pages.push(page({ file: "gio-xuat-hanh-tet-2027.html", nav: "gio-xuat-hanh-tet-2027.html", title: "Giờ xuất hành Tết 2027 – Giờ hoàng đạo mùng 1, 2, 3 Tết Đinh Mùi | Tờ Lịch", desc: `Giờ xuất hành Tết Đinh Mùi 2027: mùng 1 (${d1.r.d}/${d1.r.m}/2027) là ngày ${d1.I.day}, kèm giờ hoàng đạo của mùng 1, 2, 3 Tết theo giờ Việt Nam.`, h1: "Giờ xuất hành Tết 2027", lead: `Giờ hoàng đạo của ba ngày Tết Đinh Mùi, tính sẵn theo can chi từng ngày.`, crumbs: [["dem-nguoc-tet-2027.html", "Đếm ngược Tết 2027"], ["gio-xuat-hanh-tet-2027.html", "Giờ xuất hành Tết"]], body, schema: [faqSchema(faq)] }));
}

/* ---------- Loạt trang đón Tết 2027 ---------- */
const hrName = (I, h) => `${L.hourName(I.dayCan, h)} (${L.hourRange(h)})`;
const startHour = h => (h * 2 + 23) % 24;
const tetAside = self => `<aside class="stack">
<section class="card"><h2>Đếm ngược Tết 2027</h2>${countHtml(true)}</section>
${tetChips(self)}
${shareBar}
${appCta}
${shopHtml("tet")}
</aside>`;


/* Nút chép bài khấn (dùng chung) */
const copyJs = `<script>document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(!b)return;var t=document.getElementById(b.getAttribute("data-copy")).innerText.trim();function ok(){var o=b.textContent;b.textContent="Đã chép";setTimeout(function(){b.textContent=o},1500)}function fb(){var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(x){}document.body.removeChild(a)}try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,fb);return}}catch(x){}fb()});</script>`;
const vanKhan = (id, lines) => `<blockquote class="vankhan" id="${id}">${lines.join("<br>\n")}</blockquote>\n<button class="btn vk-copy" type="button" data-copy="${id}">Chép bài khấn</button>`;
const gioNgan = h => `${startHour(h)}h–${(startHour(h) + 2) % 24}h`;
const gioNw = hs => hs.map(h => `<span class="nw">${gioNgan(h)}</span>`).join(", ");

/* Ông Công ông Táo 2027 */
{
  const file = "cung-ong-cong-ong-tao-2027.html";
  const I = L.dayInfo(TAO.d, TAO.m, TAO.y), G = L.dayGod(I.lunar.m, I.dayChi), hrs = L.goodHours(I.dayChi);
  const morning = hrs.filter(h => startHour(h) >= 3 && startHour(h) <= 11);
  const faq = [
    ["Ông Công ông Táo 2027 là ngày nào?", `Ngày 23 tháng Chạp năm Bính Ngọ rơi vào ${fmt(TAO)} dương lịch.`],
    ["Cúng ông Táo 2027 giờ nào đẹp?", `Ngày ${fmt(TAO)} là ngày ${I.day}. Các giờ hoàng đạo trong ngày là ${hrs.map(h => hrName(I, h)).join(", ")}. Nhiều nhà cúng buổi sáng và xong trước 12 giờ trưa, nên ${morning.map(h => hrName(I, h)).join(" và ")} là những khung giờ tiện nhất.`],
    ["Có được cúng ông Táo trước ngày 23 không?", "Được. Nhiều gia đình bận đi làm nên cúng sớm từ ngày 20 đến 22 tháng Chạp. Theo quan niệm dân gian, chỉ nên cúng muộn nhất là trưa ngày 23, trước khi ông Táo về trời."],
    ["Ngày 23 tháng Chạp năm nay là ngày tốt hay xấu?", `Đó là ngày ${I.day}, Trực ${L.TRUC[I.truc]}, do thần ${G.name} trực nên ${G.good ? "là ngày hoàng đạo" : "là ngày hắc đạo"}. Cúng ông Táo đúng ngày 23 là tục lệ cố định, không cần kiêng ngày; chỉ cần chọn giờ hoàng đạo trong ngày.`],
    ["Thả cá chép xong có cần mang về không?", "Không. Thả cá xuống ao, hồ, sông có nước sạch, thả nhẹ tay ở sát mép nước, mang túi nilon về bỏ thùng rác. Nhiều nơi dùng cá chép giấy hoặc vàng mã để đốt cùng mũ áo."],
  ];
  const body = `<figure class="hero tet"><img src="${ART}w04.webp" alt="Tranh kiểu Đông Hồ: gia đình cúng tiễn ông Táo, thả cá chép" width="1224" height="525"></figure>
<div class="cols"><div class="stack">
<section class="card"><h2>Ngày ông Táo về trời năm 2027</h2><div class="tbl-wrap"><table class="tbl"><tbody>
<tr><td>Dương lịch</td><td><b>${fmt(TAO)}</b></td></tr>
<tr><td>Âm lịch</td><td>23 tháng Chạp năm Bính Ngọ</td></tr>
<tr><td>Can chi ngày</td><td>${I.day}</td></tr>
<tr><td>Thần trực, trực</td><td>${G.name} (${G.good ? "hoàng đạo" : "hắc đạo"}), trực ${L.TRUC[I.truc]}</td></tr>
</tbody></table></div></section>
<section class="card"><h2>Giờ đẹp để cúng</h2><p class="sub">Sáu giờ hoàng đạo của ngày ${TAO.d}/${TAO.m}/2027, theo giờ Việt Nam.</p><div class="chips">${hrs.map(h => `<span>${hrName(I, h)}</span>`).join("")}</div>
<p style="margin:10px 0 0">Nếu muốn cúng xong trước trưa như nhiều nhà vẫn làm, chọn <b>${morning.map(h => hrName(I, h)).join("</b> hoặc <b>")}</b>.</p></section>
<section class="card prose">
<h2>Ông Công ông Táo là ai?</h2>
<p>Táo quân là ba vị thần bếp, hai ông một bà, trông coi việc bếp núc và mọi chuyện trong nhà. Theo tục xưa, ngày 23 tháng Chạp hằng năm, Táo quân cưỡi cá chép về trời báo với Ngọc Hoàng chuyện của gia đình trong năm cũ, đến đêm giao thừa thì trở về.</p>
<h2>Mâm cúng ông Táo gồm những gì?</h2>
<ul>
<li><b>Mũ áo Táo quân:</b> hai mũ ông, một mũ bà, kèm áo và hài bằng giấy (bán sẵn ở chợ).</li>
<li><b>Cá chép:</b> một đến ba con cá sống thả trong chậu nước, hoặc cá chép giấy.</li>
<li><b>Lễ cơ bản:</b> hương, hoa tươi, nến, trầu cau, đĩa hoa quả, chén rượu, chén nước.</li>
<li><b>Mâm cỗ (tùy nhà):</b> mâm mặn có gà luộc, xôi, giò, canh, món xào; hoặc mâm chay nếu gia đình ăn chay.</li>
</ul>
<h2>Thả cá chép sao cho đúng</h2>
<ul>
<li>Thả ở ao, hồ, sông có nước sạch gần nhà, tránh nơi nước tù hoặc cống rãnh.</li>
<li>Đứng sát mép nước, nghiêng chậu thả nhẹ, không ném từ trên cầu cao xuống.</li>
<li>Mang túi nilon về bỏ thùng rác, không vứt xuống hồ.</li>
</ul>
<h2>Văn khấn cúng ông Công ông Táo</h2>
<p>Điền họ tên, địa chỉ vào chỗ trong ngoặc vuông rồi đọc trước bàn thờ. Bấm nút để chép, dán vào điện thoại cho dễ đọc.</p>
${vanKhan("vk-tao", [
  "Nam mô A Di Đà Phật! (3 lần)",
  "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
  "Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân.",
  "Tín chủ (chúng) con là: [họ tên].",
  "Ngụ tại: [địa chỉ].",
  "Hôm nay, ngày 23 tháng Chạp năm Bính Ngọ, tín chủ chúng con thành tâm sắm sửa hương hoa phẩm luật, xiêm hài áo mũ, kính dâng Tôn thần. Thắp nén tâm hương, tín chủ con thành tâm kính bái.",
  "Chúng con kính mời ngài Đông trù Tư mệnh Táo phủ Thần quân hiển linh trước án, thụ hưởng lễ vật.",
  "Cúi xin Tôn thần gia ân xá tội cho mọi lỗi lầm trong năm qua gia chủ chúng con sai phạm.",
  "Xin Tôn thần ban phước lộc, phù hộ toàn gia chúng con, trai gái, già trẻ sức khỏe dồi dào, an khang thịnh vượng, vạn sự tốt lành.",
  "Chúng con lễ bạc tâm thành, kính lễ cầu xin, mong Tôn thần phù hộ độ trì.",
  "Nam mô A Di Đà Phật! (3 lần)"])}
<p class="note">Bài khấn chép theo sách Văn khấn cổ truyền Việt Nam (NXB Văn hóa Thông tin). Mỗi vùng, mỗi nhà có cách khấn riêng, quan trọng là lòng thành.</p>
</section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>${copyJs}`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: `Ông Táo 2027 về trời ${WD[dow(TAO.d, TAO.m, TAO.y)].toLowerCase()} ${TAO.d}/${TAO.m}: giờ cúng đẹp, mâm cúng, văn khấn ông Công ông Táo | Tờ Lịch`, desc: `Cúng ông Công ông Táo 2027 vào ${fmt(TAO)} (23 tháng Chạp Bính Ngọ). Giờ hoàng đạo trong ngày, mâm cúng, cách thả cá chép và văn khấn đầy đủ, chép được ngay.`, h1: "Cúng ông Công ông Táo 2027", lead: `23 tháng Chạp năm Bính Ngọ rơi vào ${fmt(TAO)}. Dưới đây là giờ đẹp, mâm cúng và văn khấn.`, crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Ông Công ông Táo 2027"]], body, schema: [faqSchema(faq)] }));
}

/* Giao thừa 2027 – không có 30 Tết */
{
  const file = "giao-thua-2027.html";
  const IG = L.dayInfo(GIAO.d, GIAO.m, GIAO.y), hrsG = L.goodHours(IG.dayChi);
  const years = [];
  for (let y = 2024; y <= 2033; y++) { const n = L.monthLength(12, y, 0), t = L.tetOf(y + 1), g = L.jdToDate(L.jdFromDate(t.d, t.m, t.y) - 1); years.push({ tet: y + 1, n, t, g, can: L.yearCanChi(y + 1) }); }
  const noRun = years.filter(x => x.n === 29), next30 = years.find(x => x.tet > 2027 && x.n === 30);
  const firstNo = noRun[0].tet, lastNo = noRun[noRun.length - 1].tet;
  const faq = [
    ["Tết 2027 có ngày 30 không?", `Không. Tháng Chạp năm Bính Ngọ chỉ có 29 ngày, nên ngày cuối năm là 29 Tết, tức ${fmt(GIAO)}.`],
    ["Giao thừa 2027 vào ngày nào?", `Giao thừa là thời khắc 0 giờ ngày mùng 1 Tết Đinh Mùi, tức nửa đêm từ ${fmt(GIAO)} sang ${fmt(TET27)}.`],
    ["Cúng giao thừa lúc mấy giờ?", "Lễ cúng giao thừa thường làm trong giờ Tý, từ 23:00 đêm cuối năm đến 01:00 sáng mùng 1, nhiều nhà cúng sát thời khắc 0 giờ. Cúng ngoài trời trước, rồi cúng trong nhà."],
    ["Bao giờ mới có lại ngày 30 Tết?", `Từ Tết ${firstNo} đến Tết ${lastNo}, tháng Chạp đều chỉ có 29 ngày. Phải đến Tết ${next30.can} ${next30.tet} mới có lại ngày 30 Tết (${fmt(next30.g)}).`],
    ["Vì sao có năm không có ngày 30 Tết?", "Mỗi tháng âm lịch dài 29 hoặc 30 ngày, tùy khoảng cách giữa hai lần trăng mới. Khi tháng Chạp rơi vào tháng thiếu (29 ngày) thì năm đó không có ngày 30 Tết, mọi việc cuối năm dồn vào ngày 29."],
  ];
  const body = `<figure class="hero tet"><img src="${ART}tet-2027.webp" alt="Tranh kiểu Đông Hồ đón Tết Đinh Mùi 2027" width="1200" height="674"></figure>
<div class="cols"><div class="stack">
<section class="card"><h2>Ngày cuối năm Bính Ngọ</h2><div class="tbl-wrap"><table class="tbl"><tbody>
<tr><td>Ngày cuối tháng Chạp</td><td><b>29 Tết · ${fmt(GIAO)}</b></td></tr>
<tr><td>Can chi ngày 29 Tết</td><td>${IG.day}</td></tr>
<tr><td>Thời khắc giao thừa</td><td><b>0 giờ ngày ${fmt(TET27)}</b></td></tr>
<tr><td>Giờ cúng giao thừa</td><td>Giờ Tý, 23:00–01:00</td></tr>
</tbody></table></div></section>
<section class="card"><h2>${noRun.length} cái Tết liền không có ngày 30</h2><p class="sub">Độ dài tháng Chạp và ngày giao thừa các năm.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tết</th><th>Tháng Chạp</th><th>Ngày cuối năm</th></tr></thead><tbody>${years.map(x => `<tr class="${x.tet === 2027 ? "wk" : ""}"><td>${x.can} ${x.tet}</td><td>${x.n} ngày</td><td>${x.n === 30 ? "<b>30 Tết</b>" : "29 Tết"} · ${x.g.d}/${x.g.m}/${x.g.y}</td></tr>`).join("")}</tbody></table></div></section>
<section class="card prose">
<h2>Không có 30 Tết thì làm gì vào ngày 29?</h2>
<p>Mọi việc thường làm vào ngày 30 dồn sang ngày 29 tháng Chạp (${fmt(GIAO)}): cúng tất niên buổi chiều, sắp mâm cúng giao thừa buổi tối. Nếu nhà định gói bánh chưng hay đi chợ Tết, nên tính lùi sớm một ngày so với thói quen.</p>
<p>Giờ hoàng đạo ngày 29 Tết, tiện chọn để cúng tất niên: ${hrsG.map(h => hrName(IG, h)).join(", ")}.</p>
<h2>Mâm cúng giao thừa</h2>
<ul>
<li><b>Ngoài trời:</b> hương, hoa, nến, trầu cau, rượu, nước, muối gạo, mũ áo vàng mã, và mâm cỗ (gà luộc, xôi, bánh chưng) hoặc mâm chay.</li>
<li><b>Trong nhà:</b> cúng trên bàn thờ gia tiên với hương, hoa, mâm ngũ quả, bánh chưng và mâm cỗ tùy nhà.</li>
</ul>
<p class="note">Lễ vật mỗi vùng mỗi khác, thông tin trên chỉ để tham khảo.</p>
</section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: `Tết 2027 không có ngày 30: giao thừa vào đêm 29 Tết, phải đến ${next30.tet} mới có lại | Tờ Lịch`, desc: `Tháng Chạp Bính Ngọ chỉ có 29 ngày: giao thừa 2027 là nửa đêm ${GIAO.d}/${GIAO.m} sang ${TET27.d}/${TET27.m}/2027. Cúng giao thừa lúc mấy giờ, mâm cúng và vì sao không có 30 Tết.`, h1: "Giao thừa 2027: năm nay không có 30 Tết", lead: `Tháng Chạp năm Bính Ngọ chỉ có 29 ngày, nên giao thừa rơi vào đêm ${fmt(GIAO)}.`, crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Giao thừa 2027"]], body, schema: [faqSchema(faq)] }));
}

/* Tuổi xông đất 2027 */
{
  const X = require("./src/xongdat.js");
  const file = "xong-dat-2027.html";
  const I1 = L.dayInfo(TET27.d, TET27.m, TET27.y), hrs1 = L.goodHours(I1.dayChi), H1 = L.huong(I1.dayCan);
  const morning = hrs1.filter(h => startHour(h) >= 3 && startHour(h) <= 11);
  const gen = X.general(8).filter(x => x.score >= 2);
  const nm = x => `${x.p.name} ${x.p.y}`;
  const genWhy = x => x.short + (x.p.tamTai ? `<br><span class="xd-tt">Năm nay đang Tam tai, có nhà kiêng</span>` : "");
  const faq = [
    ["Năm 2027 tuổi nào xông đất đẹp?", `Theo quan niệm dân gian, xét riêng với năm Đinh Mùi thì hợp nhất là ${gen.slice(0, 2).map(nm).join(" và ")} vì tuổi Ngọ lục hợp với Mùi. Tiếp theo là ${gen.slice(2, 5).map(nm).join(", ")}. Muốn chuẩn hơn thì xét thêm tuổi gia chủ: nhập năm sinh chủ nhà ở đầu trang.`],
    ["Tuổi nào không nên xông đất năm 2027?", "Dân gian thường kiêng tuổi Mùi (năm tuổi), Sửu (xung), Tuất (hình, phá) và Tý (hại) vì cho là phạm Thái Tuế năm Đinh Mùi. Người can Tân, Quý, tức năm sinh có số cuối là 1 hoặc 3, xung can Đinh của năm. Ngoài ra thường tránh tuổi xung với tuổi gia chủ. Tất cả chỉ để tham khảo."],
    ["Mùng 1 Tết 2027 xông đất giờ nào đẹp?", `Mùng 1 Tết là ${fmt(TET27)}, ngày ${I1.day}. Buổi sáng có các giờ hoàng đạo ${morning.map(h => hrName(I1, h)).join(", ")}.`],
    ["Không tìm được người hợp tuổi thì làm sao?", `Gia chủ tự xông nhà: ra khỏi nhà trước giao thừa, sau 0 giờ thì quay về và là người đầu tiên bước vào nhà. Theo lịch truyền thống, năm nay hướng ${H1.hy} (Hỷ thần) và ${H1.tai} (Tài thần) được coi là hướng tốt để đi trước khi quay về.`],
    ["Người xông đất nên ở lại bao lâu?", "Chỉ nên ngồi chừng mười, mười lăm phút để chúc Tết, uống chén trà rồi về. Dân gian cho rằng khách xông đất vào nhanh, ra nhanh thì việc nhà cả năm trôi chảy."],
    ["Trang chọn tuổi dựa vào đâu?", "Xét hai lớp: hợp với năm Đinh Mùi và hợp với gia chủ. Mỗi lớp xem địa chi (lục hợp, tam hợp, tránh xung, hại, hình), thiên can (hợp, tránh xung khắc) và mệnh ngũ hành (tương sinh hoặc bình hòa, tránh tương khắc). Tuổi phạm Thái Tuế bị loại hẳn."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card" id="xongdat-app"><h2>Gia chủ sinh năm nào?</h2><noscript><p>Trang cần bật JavaScript để xem theo tuổi gia chủ. Bảng tuổi đẹp chung cho năm 2027 ở ngay bên dưới.</p></noscript></section>
<section class="card"><h2>Chưa biết tuổi gia chủ?</h2><p class="sub">Những tuổi dân gian cho là hợp với năm Đinh Mùi nói chung, trong khoảng 18 đến 70 tuổi.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Năm sinh</th><th>Theo dân gian</th></tr></thead><tbody>${gen.map(x => `<tr><td><b>${x.p.y}</b><br>${x.p.name}</td><td>${genWhy(x)}</td></tr>`).join("")}</tbody></table></div>
<h3 class="xd-h3">Dân gian thường kiêng năm 2027</h3>
<ul class="xd-avoid"><li><b>Tuổi Tý, Sửu, Mùi, Tuất</b>: bị coi là phạm Thái Tuế năm Đinh Mùi.</li><li><b>Năm sinh có số cuối là 1 hoặc 3</b>: can Tân, Quý bị coi là xung can Đinh của năm.</li></ul>
<p class="note">Đây là quan niệm dân gian, không có cơ sở khoa học. Nhà nào không kiêng thì mời ai cũng được.</p></section>
<section class="card"><h2>Sáng mùng 1 Tết</h2><div class="tbl-wrap"><table class="tbl"><tbody>
<tr><td>Ngày</td><td><b>${fmt(TET27)}</b>, mùng 1 tháng Giêng</td></tr>
<tr><td>Can chi</td><td>Ngày ${I1.day}, năm ${I1.year}</td></tr>
<tr><td>Giờ hoàng đạo buổi sáng</td><td><b>${morning.map(gioNgan).join(", ")}</b></td></tr>
<tr><td>Hướng xuất hành</td><td>${H1.hy} (Hỷ thần), ${H1.tai} (Tài thần)</td></tr>
</tbody></table></div></section>
<section class="card prose">
<h2>Người xông đất cần làm gì?</h2>
<ul>
<li>Đến trong giờ đẹp sáng mùng 1, là người đầu tiên bước vào nhà sau giao thừa.</li>
<li>Mặc đồ tươi tắn, mang chút quà nhỏ như bánh kẹo hay cành hoa.</li>
<li>Chúc gia chủ một câu tốt lành, lì xì trẻ nhỏ trong nhà.</li>
<li>Ngồi chơi chừng mười lăm phút rồi về.</li>
</ul>
<p>Người đang có tang, đang ốm hoặc vừa gặp chuyện buồn thường được khuyên không nhận lời xông đất.</p>
<h2>Không có ai hợp tuổi?</h2>
<p>Gia chủ tự xông nhà: ra khỏi nhà trước giao thừa, đi về hướng ${H1.hy} hoặc ${H1.tai}, sau 0 giờ thì quay về và bước vào nhà đầu tiên.</p>
<p class="note">Cách chọn tuổi theo quan niệm dân gian, chỉ để tham khảo. Quan trọng nhất vẫn là người đến vui vẻ, khỏe mạnh và cả nhà đầm ấm.</p>
</section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: "Tuổi xông đất 2027: nhập năm sinh gia chủ, biết ngay nên mời tuổi nào | Tờ Lịch", desc: `Chọn người xông đất Tết Đinh Mùi 2027 theo tuổi gia chủ: tuổi nên mời, tuổi nên tránh, giờ đẹp sáng mùng 1 (${TET27.d}/${TET27.m}/2027) và việc người xông đất cần làm.`, h1: "Tuổi xông đất 2027", lead: "Nhập năm sinh chủ nhà, trang gợi ý những tuổi dân gian cho là hợp để mời xông nhà sáng mùng 1 Tết Đinh Mùi. Chỉ để tham khảo.", crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Tuổi xông đất 2027"]], body, schema: [faqSchema(faq)], extraJs: "xongdat.js" }));
}

/* Ngày đẹp đi lễ chùa đầu năm 2027 */
{
  const file = "ngay-dep-di-le-chua-2027.html";
  const HOLI = [4, 5, 6, 7, 8, 9, 10]; // công chức nghỉ Tết 4/2 đến hết 10/2/2027
  const all = [];
  for (let i = 0; i < 31; i++) {
    const r = L.jdToDate(L.jdFromDate(TET27.d, TET27.m, TET27.y) + i), I = L.dayInfo(r.d, r.m, r.y);
    if (I.lunar.m !== 1) break;
    const G = L.dayGod(1, I.dayChi), ks = L.ngayKy(I.lunar.d, I.lunar.m, I.dayChi), hard = ks.filter(k => !k.soft || k.soft.indexOf("xuat-hanh") < 0);
    const good = G.good && !hard.length && [6, 7, 11].indexOf(I.truc) < 0;
    const hol = r.m === 2 && HOLI.indexOf(r.d) >= 0, wk = I.dow === 0 || I.dow === 6;
    const sang = L.goodHours(I.dayChi).filter(h => startHour(h) >= 5 && startHour(h) <= 13);
    const T = L.tuoi(I.dayCan, I.dayChi);
    all.push({ r, I, G, ks, hard, good, hol, wk, sang, ky: T.ky.map(x => x.chi) });
  }
  const good = all.filter(x => x.good);
  const ram = all.find(x => x.I.lunar.d === 15), m1 = all[0];
  const tag = x => x.hol ? "Nghỉ Tết" : x.wk ? WD[x.I.dow] : "";
  const amText = x => x.I.lunar.d <= 10 ? `mùng ${x.I.lunar.d}` : `${x.I.lunar.d} tháng Giêng`;
  const dShort = x => `${x.r.d}/${x.r.m}`;
  const inHol = good.filter(x => x.hol), afterWk = good.filter(x => !x.hol && x.wk);
  const quick = (x) => `<li class="xd-item"><span class="xd-y">${dShort(x)}</span><span class="xd-m"><b>${WD[x.I.dow]}, ${amText(x)}${tag(x) && tag(x) !== WD[x.I.dow] ? ` <span class="tz-pill good">${tag(x)}</span>` : ""}</b><span class="xd-why">Giờ đẹp: ${gioNw(x.sang)}</span></span></li>`;
  const avoid = all.filter(x => x.ks.some(k => k.name === "Tam nương" || k.name === "Nguyệt kỵ"));
  const faq = [
    ["Đi lễ chùa đầu năm 2027 ngày nào đẹp?", `Trong kỳ nghỉ Tết có ${inHol.map(x => `${amText(x)} (${WD[x.I.dow].toLowerCase()} ${dShort(x)})`).join(", ")}. Sau Tết, những ngày đẹp rơi vào cuối tuần là ${afterWk.map(x => `${WD[x.I.dow].toLowerCase()} ${dShort(x)} (${amText(x)})`).join(", ")}.`],
    ["Rằm tháng Giêng 2027 là ngày nào?", `Rằm tháng Giêng năm Đinh Mùi là ${fmt(ram.r)}, ngày ${ram.I.day}. Đây là ngày lễ chính nên không cần chọn ngày, chỉ cần chọn giờ hoàng đạo: ${ram.sang.map(gioNgan).join(", ")}.`],
    ["Đi lễ chùa nên mang lễ gì?", "Lễ chay là đủ: hương, hoa tươi, trái cây, oản, xôi chè hoặc bánh kẹo. Không đặt đồ mặn lên ban Phật. Nhiều chùa không nhận đốt vàng mã, nên hỏi trước hoặc không mang theo."],
    ["Có nên đi lễ vào ngày Tam nương, Nguyệt kỵ?", "Dân gian thường tránh làm việc lớn vào các ngày này, nhiều người cũng tránh đi lễ cầu may. Nếu chỉ những ngày đó mới rảnh thì vẫn đi được, chọn giờ hoàng đạo và giữ lòng thành là chính."],
    ["Ngày đẹp trên trang chọn theo cách nào?", "Ngày hoàng đạo trong tháng Giêng, không phạm Tam nương, Nguyệt kỵ, Dương công kỵ, Thụ tử, và không rơi vào trực Phá, Nguy, Bế. Giờ đẹp là giờ hoàng đạo từ sáng đến đầu giờ chiều. Chỉ để tham khảo theo lịch dân gian."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>Chọn nhanh</h2>
<h3 class="xd-h3">Trong kỳ nghỉ Tết</h3><ul class="xd-list">${inHol.map(quick).join("")}</ul>
<h3 class="xd-h3">Cuối tuần sau Tết</h3><ul class="xd-list">${afterWk.map(quick).join("")}</ul>
<p class="tz-note">Kỳ nghỉ Tết của công chức, viên chức: 4/2 đến hết 10/2/2027.</p></section>
<section class="card"><h2>Rằm tháng Giêng</h2><div class="tbl-wrap"><table class="tbl"><tbody>
<tr><td>Ngày</td><td><b>${fmt(ram.r)}</b></td></tr>
<tr><td>Can chi</td><td>Ngày ${ram.I.day}</td></tr>
<tr><td>Giờ đẹp</td><td><b>${ram.sang.map(gioNgan).join(", ")}</b></td></tr>
</tbody></table></div><p class="tz-note">Rằm tháng Giêng là ngày lễ chính, chùa rất đông. Muốn tránh chen chúc thì đi sớm buổi sáng.</p></section>
<section class="card"><h2>Tất cả ngày đẹp tháng Giêng</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ngày</th><th>Âm lịch</th><th>Giờ đẹp</th><th>Tuổi nên tránh</th></tr></thead><tbody>${good.map(x => `<tr class="${x.hol || x.wk ? "wk" : ""}"><td><b>${wdShort[x.I.dow]} ${dShort(x)}</b>${tag(x) === "Nghỉ Tết" ? `<br><small class="nw">Nghỉ Tết</small>` : ""}</td><td>${amText(x)}</td><td>${gioNw(x.sang)}</td><td>${x.ky.join(", ")}</td></tr>`).join("")}</tbody></table></div>
<p class="tz-note">Dòng tô vàng là ngày nghỉ Tết hoặc cuối tuần. Người có tuổi ở cột cuối nên chọn ngày khác.</p></section>
<section class="card"><h2>Ngày nên tránh</h2><p class="sub">Tam nương, Nguyệt kỵ trong tháng Giêng.</p><div class="chips">${avoid.map(x => `<span>${dShort(x)} (${amText(x)})</span>`).join("")}</div></section>
<section class="card prose">
<h2>Đi lễ chùa cần biết</h2>
<ul>
<li><b>Lễ vật:</b> hương, hoa tươi, trái cây, oản, xôi chè hoặc bánh kẹo. Chỉ lễ chay trên ban Phật.</li>
<li><b>Trang phục:</b> kín đáo, lịch sự, tránh váy ngắn, áo hở vai.</li>
<li><b>Thứ tự lễ:</b> thường lễ ban Đức Ông trước, rồi chính điện thờ Phật, sau đó các ban khác và nhà Tổ.</li>
<li><b>Giữ ý:</b> nói nhỏ, không chen lấn, không nhét tiền vào tay tượng, bỏ tiền công đức vào hòm.</li>
</ul>
<h2>Văn khấn lễ Phật đầu năm</h2>
${vanKhan("vk-chua", [
  "Nam mô A Di Đà Phật! (3 lần)",
  "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
  "Hôm nay là ngày [ngày] tháng Giêng năm Đinh Mùi.",
  "Tín chủ con là: [họ tên]. Ngụ tại: [địa chỉ].",
  "Cùng toàn thể gia đình thành tâm trước Đại hùng Bảo điện, nơi chùa [tên chùa].",
  "Đức Phật Thích Ca, đức Phật Di Đà, mười phương chư Phật, vô thượng Phật pháp, Quan Âm Đại sỹ, cùng Hiền Thánh tăng.",
  "Đệ tử lâu đời lâu kiếp, nghiệp chướng nặng nề. Nay đến trước Phật đài, thành tâm sám hối. Thề tránh điều dữ, nguyện làm việc lành. Ngửa trông ơn Phật, Quán Âm Đại sỹ, chư Thánh Hiền tăng, Thiên Long Bát Bộ, Hộ pháp Thiên thần, từ bi gia hộ.",
  "Cúi xin các vị phù hộ cho chúng con và cả gia đình tâm không phiền não, thân không bệnh tật, hàng ngày an vui làm việc theo pháp Phật nhiệm màu, để cho vận đáo hanh thông, muôn thuở nhuần ơn Phật pháp.",
  "Đặng xin cứu độ cho các bậc tôn trưởng cha mẹ, anh em, thân bằng quyến thuộc, cùng cả chúng sinh đều thành Phật đạo.",
  "Chúng con lễ bạc tâm thành, cúi xin được phù hộ độ trì.",
  "Nam mô A Di Đà Phật! (3 lần)"])}
<p class="note">Bài khấn chép theo sách Văn khấn cổ truyền Việt Nam (NXB Văn hóa Thông tin). Đến chùa, lòng thành quan trọng hơn câu chữ.</p>
</section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>${copyJs}`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: "Ngày đẹp đi lễ chùa đầu năm 2027: chọn nhanh ngày, giờ tốt tháng Giêng Đinh Mùi | Tờ Lịch", desc: `Ngày đẹp đi lễ chùa đầu năm 2027: ngày hoàng đạo trong kỳ nghỉ Tết và các cuối tuần tháng Giêng, giờ đẹp, rằm tháng Giêng (${ram.r.d}/${ram.r.m}/2027), lễ vật và văn khấn lễ Phật.`, h1: "Ngày đẹp đi lễ chùa đầu năm 2027", lead: "Ngày hoàng đạo tháng Giêng Đinh Mùi, không phạm ngày kỵ, kèm giờ đẹp. Có sẵn ngày rơi vào kỳ nghỉ Tết và cuối tuần.", crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Đi lễ chùa 2027"]], body, schema: [faqSchema(faq)] }));
}

/* Lịch nghỉ Tết 2027 */
{
  const file = "lich-nghi-tet-2027.html";
  const off = []; for (let d = 4; d <= 11; d++) { const I = L.dayInfo(d, 2, 2027); off.push({ d, I, work: d === 11 }); }
  const SRC = "https://hatinh.gov.vn/vi/bai-viet/tet-nguyen-dan-2027-cong-chuc-vien-chuc-duoc-nghi-7-ngay-lien-tuc";
  const faq = [
    ["Tết 2027 công chức được nghỉ mấy ngày?", "7 ngày liên tục, từ thứ Năm 4/2/2027 (28 tháng Chạp năm Bính Ngọ) đến hết thứ Tư 10/2/2027 (mùng 5 Tết Đinh Mùi), theo Thông báo 11483/TB-BNV ngày 9/10/2026 của Bộ Nội vụ."],
    ["Vì sao được nghỉ 7 ngày?", "Gồm 5 ngày nghỉ Tết theo quy định (2 ngày trước Tết, 3 ngày sau Tết) và 2 ngày nghỉ bù, vì thứ Bảy, Chủ nhật trùng vào ngày nghỉ Tết."],
    ["Người làm doanh nghiệp nghỉ Tết thế nào?", "Doanh nghiệp được chọn một trong ba phương án: nghỉ 1 ngày cuối năm Bính Ngọ và 4 ngày đầu năm Đinh Mùi; 2 ngày cuối năm và 3 ngày đầu năm; hoặc 3 ngày cuối năm và 2 ngày đầu năm. Doanh nghiệp phải thông báo cho người lao động ít nhất 30 ngày trước khi nghỉ."],
    ["Mùng mấy đi làm lại?", "Với công chức, kỳ nghỉ kết thúc hết thứ Tư 10/2/2027 (mùng 5 Tết), nên ngày đi làm lại là thứ Năm 11/2/2027 (mùng 6 Tết). Người làm doanh nghiệp theo lịch công ty thông báo."],
    ["Lễ Quốc khánh 2027 nghỉ mấy ngày?", "Công chức nghỉ 4 ngày liên tục, từ thứ Năm 2/9 đến hết Chủ nhật 5/9/2027."],
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>Công chức, viên chức: nghỉ 7 ngày liền</h2><p class="sub">Từ 28 tháng Chạp đến hết mùng 5 Tết.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dương lịch</th><th>Âm lịch</th><th></th></tr></thead><tbody>${off.map(({ d, I, work }) => `<tr class="${work ? "" : "wk"}"><td>${WD[I.dow]} ${d}/2/2027</td><td>${I.lunar.d === 1 ? "Mùng 1 Tết" : I.lunar.m === 1 ? "Mùng " + I.lunar.d + " Tết" : I.lunar.d + " tháng Chạp"}</td><td>${work ? "<b>Đi làm lại</b>" : "Nghỉ"}</td></tr>`).join("")}</tbody></table></div>
<p class="note">Theo Thông báo 11483/TB-BNV ngày 9/10/2026 của Bộ Nội vụ (<a href="${SRC}" rel="nofollow noopener" target="_blank">xem tin trên Cổng thông tin Hà Tĩnh</a>). Ngày đi làm lại suy ra từ ngày kết thúc kỳ nghỉ.</p></section>
<section class="card prose">
<h2>Người lao động ở doanh nghiệp</h2>
<p>Doanh nghiệp tự chọn một trong ba phương án nghỉ 5 ngày Tết:</p>
<ol>
<li>1 ngày cuối năm Bính Ngọ và 4 ngày đầu năm Đinh Mùi.</li>
<li>2 ngày cuối năm và 3 ngày đầu năm.</li>
<li>3 ngày cuối năm và 2 ngày đầu năm.</li>
</ol>
<p>Doanh nghiệp phải báo lịch nghỉ cho người lao động ít nhất 30 ngày trước. Bộ Nội vụ khuyến khích doanh nghiệp cho nghỉ giống công chức hoặc nhiều hơn, nên bạn xem thông báo của công ty mình.</p>
<h2>Đặt vé về quê sớm</h2>
<p>Mùng 1 Tết rơi vào thứ Bảy 6/2/2027 và năm nay không có 30 Tết, nên ngày cuối năm là 29 Tết (thứ Sáu 5/2). Người được nghỉ từ 28 Tết có thể về quê từ chiều thứ Tư 3/2.</p>
</section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: "Lịch nghỉ Tết 2027 chính thức: công chức nghỉ 7 ngày liền, từ 28 Tết đến mùng 5 | Tờ Lịch", desc: "Lịch nghỉ Tết Nguyên đán Đinh Mùi 2027 theo Thông báo 11483/TB-BNV: công chức nghỉ từ 4/2 đến hết 10/2/2027; doanh nghiệp chọn 1 trong 3 phương án. Bảng ngày âm dương từng ngày nghỉ.", h1: "Lịch nghỉ Tết 2027", lead: "Công chức, viên chức nghỉ 7 ngày liên tục; doanh nghiệp có ba phương án để chọn.", crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Lịch nghỉ Tết 2027"]], body, schema: [faqSchema(faq)] }));
}

/* Ngày tốt theo việc: khai trương, động thổ */
function goodDaysPage({ file, h1, title, desc, lead, trucs, trucNote, from, to, intro, extraFaq, crumbName }) {
  /* ngày kỵ: Tam nương, Nguyệt kỵ, Dương công, Thụ tử, Sát chủ (L.ngayKy) */
  const groups = []; let total = 0;
  let jd = L.jdFromDate(from.d, from.m, from.y); const end = L.jdFromDate(to.d, to.m, to.y);
  for (; jd <= end; jd++) {
    const r = L.jdToDate(jd), I = L.dayInfo(r.d, r.m, r.y), Lu = I.lunar, G = L.dayGod(Lu.m, I.dayChi);
    if (!G.good || trucs.indexOf(I.truc) < 0 || L.ngayKy(Lu.d, Lu.m, I.dayChi).length) continue;
    const key = `${Lu.m}${Lu.leap ? "n" : ""}/${Lu.y}`; let g = groups.find(x => x.key === key);
    if (!g) { g = { key, Lu, rows: [] }; groups.push(g); }
    const wk = I.dow === 0 || I.dow === 6, hrs = L.goodHours(I.dayChi).filter(h => startHour(h) >= 5 && startHour(h) <= 15).map(h => L.hourRange(h)).join(", ");
    g.rows.push(`<tr class="${wk ? "wk" : ""}"><td>${wdShort[I.dow]} ${r.d}/${r.m}/${r.y}</td><td>${Lu.d}/${Lu.m}${Lu.leap ? " nhuận" : ""}</td><td>${I.day}</td><td>${G.name}, trực ${L.TRUC[I.truc]}</td><td>${hrs}</td></tr>`);
    total++;
  }
  const lmName = Lu => `${Lu.m === 1 ? "Giêng" : Lu.m === 12 ? "Chạp" : Lu.m}${Lu.leap ? " nhuận" : ""}`;
  const faq = [
    [`${h1}: có bao nhiêu ngày?`, `Theo cách chọn của Tờ Lịch, từ ${from.d}/${from.m}/${from.y} đến ${to.d}/${to.m}/${to.y} có ${total} ngày đạt đủ điều kiện.`],
    ["Tờ Lịch chọn ngày theo tiêu chí nào?", `Ngày hoàng đạo, ${trucNote}, và không rơi vào ngày kỵ: Tam nương (mùng 3, 7, 13, 18, 22, 27), Nguyệt kỵ (mùng 5, 14, 23), Dương công kỵ, Thụ tử, Sát chủ.`],
    ["Danh sách đã xem theo tuổi chưa?", "Chưa. Đây là ngày tốt chung theo lịch. Nhiều người còn xem tuổi gia chủ, hướng nhà; bạn dùng danh sách để khoanh vùng rồi đối chiếu thêm."],
    ...(extraFaq || []),
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card prose"><h2>Cách chọn ngày</h2><p>${intro}</p>
<ol><li><b>Ngày hoàng đạo:</b> do Thanh Long, Minh Đường, Kim Quỹ, Kim Đường, Ngọc Đường hoặc Tư Mệnh trực.</li>
<li><b>${trucNote[0].toUpperCase() + trucNote.slice(1)}.</b></li>
<li><b>Tránh ngày kỵ:</b> Tam nương, Nguyệt kỵ, Dương công kỵ, Thụ tử, Sát chủ.</li></ol>
<p>Dòng tô vàng là thứ Bảy, Chủ nhật. Cột cuối là các giờ hoàng đạo ban ngày (5h–17h) để làm lễ.</p></section>
${groups.map(g => `<section class="card"><h2>Tháng ${lmName(g.Lu)} âm lịch</h2><p class="sub">${g.rows.length} ngày tốt</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dương</th><th>Âm</th><th>Ngày</th><th>Ghi chú</th><th>Giờ tốt</th></tr></thead><tbody>${g.rows.join("")}</tbody></table></div></section>`).join("\n")}
${faqHtml(faq)}
</div>${tetAside(file)}</div>`;
  pages.push(page({ file, nav: "xem-theo-tuoi.html", title, desc: desc(total), h1, lead: lead(total), crumbs: [["lich-am-2027.html", "Lịch âm 2027"], [file, crumbName]], body, schema: [faqSchema(faq)] }));
  return total;
}
{
  const end2 = L.lunar2solar(30, 3, 2027, 0) || L.lunar2solar(29, 3, 2027, 0);
  const m4 = L.lunar2solar(4, 1, 2027, 0);
  goodDaysPage({
    file: "ngay-tot-khai-truong-2027.html", crumbName: "Ngày tốt khai trương 2027",
    h1: "Ngày tốt khai trương, mở hàng đầu năm 2027",
    title: "Ngày tốt khai trương, mở hàng đầu năm 2027: tháng Giêng có những ngày nào? | Tờ Lịch",
    desc: n => `${n} ngày tốt khai trương, mở hàng từ mùng 4 Tết đến hết tháng 3 âm lịch năm Đinh Mùi 2027: ngày hoàng đạo, trực Kiến, Mãn, Định, Thành, Khai, kèm giờ tốt ban ngày.`,
    lead: n => `${n} ngày đẹp để mở cửa hàng, khai trương từ mùng 4 Tết (${fmt(m4)}) đến hết tháng 3 âm lịch.`,
    trucs: [0, 2, 4, 8, 10], trucNote: "trực Kiến, Mãn, Định, Thành hoặc Khai (các trực hợp với buôn bán, mở hàng)",
    from: m4, to: end2,
    intro: "Khai trương, mở hàng đầu năm là việc nhiều người chọn ngày kỹ. Tờ Lịch lọc các ngày từ mùng 4 Tết, khi nhiều nơi bắt đầu mở cửa lại, đến hết tháng 3 âm lịch.",
    extraFaq: [["Mở hàng ngày mùng mấy Tết thì đẹp?", "Xem bảng tháng Giêng ở trên: các ngày được liệt kê là ngày hoàng đạo, trực tốt cho buôn bán. Nếu cần mở sớm hơn mùng 4, bạn có thể xem giờ hoàng đạo của từng ngày ở trang Giờ xuất hành Tết."]],
  });
  goodDaysPage({
    file: "ngay-tot-dong-tho-2027.html", crumbName: "Ngày tốt động thổ 2027",
    h1: "Ngày tốt động thổ, làm nhà năm 2027",
    title: "Ngày tốt động thổ, làm nhà năm 2027: những ngày đẹp từng tháng | Tờ Lịch",
    desc: n => `${n} ngày tốt động thổ, khởi công làm nhà năm Đinh Mùi 2027 theo từng tháng âm lịch: ngày hoàng đạo, trực Định, Chấp, Thành, tránh các ngày kỵ.`,
    lead: n => `${n} ngày đẹp để động thổ, khởi công trong năm Đinh Mùi, chia theo tháng âm lịch.`,
    trucs: [4, 5, 8], trucNote: "trực Định, Chấp hoặc Thành (các trực hợp với khởi công, xây dựng; trực Khai kỵ động thổ)",
    from: TET27, to: L.jdToDate(L.jdFromDate(L.tetOf(2028).d, L.tetOf(2028).m, L.tetOf(2028).y) - 1),
    intro: "Động thổ là lễ cáo với thổ thần trước khi đào móng, khởi công. Tờ Lịch lọc cả năm Đinh Mùi, từ mùng 1 Tết 2027 đến hết tháng Chạp.",
    extraFaq: [["Tuổi nào được làm nhà năm 2027?", "Việc xem tuổi làm nhà (Kim lâu, Hoang ốc, Tam tai) tính theo tuổi gia chủ, Tờ Lịch chưa có công cụ này. Nhiều gia đình nhờ người hợp tuổi đứng ra động thổ khi tuổi gia chủ chưa đẹp."]],
  });
}


/* ---------- Công cụ tạo ảnh tờ lịch (không đưa vào sitemap, noindex) ---------- */
{
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>Ảnh tờ lịch để đăng</h2><p class="sub">Chọn ngày và cỡ ảnh, bấm Tải ảnh về rồi đăng kèm chú thích bên dưới.</p>
<div class="tool-row"><button id="prev" class="btn ghost" type="button">‹ Ngày trước</button><input type="date" id="ad" aria-label="Chọn ngày"><button id="next" class="btn ghost" type="button">Ngày sau ›</button><button id="go-today" class="btn ghost" type="button">Hôm nay</button></div>
<div class="tool-row"><label><input type="radio" name="sz" value="post" checked> Bài đăng 1080×1350</label><label><input type="radio" name="sz" value="story"> Story, TikTok 1080×1920</label></div>
<canvas id="cv" width="1080" height="1350" class="anh-cv"></canvas>
<p><a class="btn" id="dl" href="#">Tải ảnh về</a></p>
<h3 class="lab">Chú thích gợi ý</h3><textarea id="cap" rows="8" class="anh-cap" readonly></textarea>
<p><button id="copy" class="btn ghost" type="button">Chép chú thích</button></p></section>
</div><aside class="stack">
<section class="card prose"><h2>Cách dùng</h2><ol><li>Mỗi sáng mở trang này, ảnh tự hiện tờ lịch hôm nay.</li><li>Bấm <b>Tải ảnh về</b>, rồi <b>Chép chú thích</b>.</li><li>Đăng lên fanpage, nhóm Zalo hoặc TikTok, dán chú thích.</li></ol><p class="note">Muốn đăng trước nhiều ngày thì bấm Ngày sau để tải lần lượt rồi hẹn giờ đăng.</p></section>
</aside></div>`;
  page({ file: "anh-to-lich.html", nav: "index.html", title: "Tạo ảnh tờ lịch hôm nay | Tờ Lịch", desc: "Công cụ tạo ảnh tờ lịch âm hôm nay để đăng mạng xã hội.", h1: "Ảnh tờ lịch hôm nay", lead: "", body, robots: "noindex, nofollow", extraJs: "anh.js" });
}

/* ---------- Chính sách riêng tư (dùng cho web và app trên Google Play, App Store) ---------- */
{
  const body = `<div class="cols"><div class="stack">
<section class="card prose">
<p>Cập nhật ngày 8/12/2026. Trang này áp dụng cho trang web tolichvannien.com và ứng dụng Tờ Lịch Vạn Niên trên Android và iPhone.</p>
<h2>Ứng dụng Tờ Lịch Vạn Niên</h2>
<p>Ứng dụng <b>không thu thập và không lưu dữ liệu cá nhân nào của bạn trên máy chủ của Tờ Lịch</b>. Không cần tạo tài khoản, không có quảng cáo, không gắn công cụ theo dõi hay đo lường.</p>
<ul>
<li>Âm lịch, giờ hoàng đạo, ngày lễ được tính ngay trên điện thoại, chạy được khi không có mạng.</li>
<li>Nếu bạn bật <b>nhắc mùng 1, rằm</b>, các lời nhắc được hẹn sẵn trên chính điện thoại của bạn. Ứng dụng chỉ xin quyền gửi thông báo để hiện lời nhắc, và bạn tắt được bất cứ lúc nào trong ứng dụng hoặc trong Cài đặt của điện thoại.</li>
<li>Việc bạn ghi, giờ nhắc, năm sinh bạn nhập và các lựa chọn khác chỉ lưu trên điện thoại của bạn. Trên iPhone, chúng nằm trong bản sao lưu iCloud của chính bạn nếu bạn bật sao lưu. Tờ Lịch không nhận được những dữ liệu này.</li>
<li>Lời nhắc việc được hẹn sẵn trên điện thoại bằng thông báo của máy, không đi qua máy chủ nào.</li>
<li>Thời tiết: chỉ khi bạn bấm xem thời tiết, ứng dụng mới hỏi quyền vị trí (hoặc bạn tự chọn tỉnh). Vị trí được làm tròn còn khoảng 1 km rồi gửi thẳng tới dịch vụ thời tiết Open-Meteo để lấy dự báo; Tờ Lịch không nhận và không lưu vị trí của bạn.</li>
<li>Widget ngoài màn hình chính và màn hình khóa chỉ hiện ngày tháng, không đọc thông tin gì khác trên máy.</li>
</ul>
<h2>Trang web tolichvannien.com</h2>
<p>Trang web không yêu cầu đăng ký hay nhập thông tin cá nhân. Trang dùng phông chữ của Google Fonts nên trình duyệt của bạn tải phông chữ từ máy chủ của Google.</p>
<p><b>Đo lượt xem:</b> trang gắn Google Tag Manager và Google Analytics để biết trang nào được xem, người xem đến từ đâu (Google, Facebook…), dùng loại thiết bị gì và ở khu vực gần đúng nào. Google có thể đặt cookie trên trình duyệt của bạn cho việc này. Số liệu chỉ ở dạng thống kê, chúng tôi không biết bạn là ai. Bạn chặn được bằng cách tắt cookie hoặc dùng tiện ích chặn theo dõi của trình duyệt; trang vẫn chạy bình thường.</p>
<p>Năm sinh bạn nhập để xem tuổi chỉ lưu trong trình duyệt của bạn, không gửi về máy chủ của chúng tôi.</p>
<p><b>Việc bạn ghi</b> ở trang chủ chỉ lưu trong trình duyệt trên máy bạn. Khi bạn bấm "Thêm vào lịch điện thoại", trang tạo một tệp lịch ngay trên máy để bạn mở bằng ứng dụng lịch; không có gì gửi về máy chủ của chúng tôi.</p>
<p><b>Thời tiết:</b> chỉ khi bạn bấm xem thời tiết, trình duyệt mới hỏi quyền vị trí (hoặc bạn tự chọn tỉnh). Vị trí gần đúng được gửi thẳng tới dịch vụ thời tiết Open-Meteo để lấy dự báo; Tờ Lịch không nhận và không lưu vị trí của bạn.</p>
<p>Một số liên kết dẫn sang Shopee là liên kết tiếp thị, Tờ Lịch có thể nhận hoa hồng khi bạn mua; khi bạn bấm vào, việc mua bán diễn ra trên Shopee theo chính sách của Shopee.</p>
<h2>Trẻ em</h2>
<p>Ứng dụng và trang web dùng được cho mọi lứa tuổi. Ứng dụng không thu thập dữ liệu của bất kỳ ai, kể cả trẻ em; trang web chỉ có số liệu lượt xem dạng thống kê như nêu ở trên.</p>
<h2>Thay đổi và liên hệ</h2>
<p>Nếu chính sách này thay đổi, ngày cập nhật ở đầu trang sẽ đổi theo. Có câu hỏi, bạn nhắn cho <a href="https://www.facebook.com/profile.php?id=61597022376738" rel="noopener" target="_blank">fanpage Tờ Lịch Vạn Niên</a>.</p>
</section>
</div></div>`;
  pages.push(page({ file: "chinh-sach-rieng-tu.html", nav: "index.html", title: "Chính sách riêng tư | Tờ Lịch", desc: "Chính sách riêng tư của trang web tolichvannien.com và ứng dụng Tờ Lịch Vạn Niên: ứng dụng không thu thập dữ liệu cá nhân, trang web chỉ đo lượt xem dạng thống kê.", h1: "Chính sách riêng tư", lead: "Ứng dụng không thu thập dữ liệu cá nhân. Trang web không cần đăng ký, chỉ đo lượt xem dạng thống kê.", crumbs: [["chinh-sach-rieng-tu.html", "Chính sách riêng tư"]], body }));
}

/* ---------- Trang từng ngày ---------- */
const TRUC_DO = [["Khai trương", "Xuất hành", "Cưới hỏi"], ["Dọn dẹp", "Cúng giải hạn"], ["Cúng lễ", "Cầu tài, mở hàng", "Họp mặt, mở tiệc"], ["Sửa sang nhẹ", "Hòa giải", "Giao dịch nhỏ"], ["Cưới hỏi", "Ký hợp đồng", "Về nhà mới"], ["Xây sửa", "Cất giữ tài sản", "Trồng trọt"], ["Phá dỡ đồ cũ", "Dọn bỏ đồ hỏng"], ["Cúng lễ", "Nghỉ ngơi"], ["Khai trương", "Cưới hỏi", "Về nhà mới"], ["Thu hoạch", "Thu nợ", "Nhập kho"], ["Khai trương", "Cưới hỏi", "Nhập học"], ["Đắp vá, xây tường", "Cất giữ"]];
const TRUC_AVOID = [["Động thổ, đào đất", "Mở kho"], ["Cưới hỏi", "Khai trương", "Đi xa"], ["Kiện tụng", "Nhậm chức"], ["Khởi công lớn", "Tranh chấp"], ["Kiện tụng", "Đi xa"], ["Khai trương", "Đi xa, dọn nhà"], ["Khai trương", "Cưới hỏi", "Ký kết"], ["Việc lớn", "Đi xa", "Leo cao, đi thuyền"], ["Kiện tụng", "Tranh chấp"], ["Khởi công", "Đi xa", "Chi tiền lớn"], ["Động thổ", "Mai táng"], ["Khai trương", "Đi xa", "Khởi đầu việc mới"]];
const TRUC_GOOD = [0, 2, 4, 8, 10]; // Kiến, Mãn, Định, Thành, Khai
const lc1 = t => t.charAt(0).toLowerCase() + t.slice(1);
const listVi = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " và " + a[a.length - 1];
const lunarTxt = Lu => `${Lu.d === 1 ? "mùng 1" : Lu.d <= 10 ? "mùng " + Lu.d : Lu.d} tháng ${LM[Lu.m]}${Lu.leap ? " nhuận" : ""}`;
/* Đánh giá chung một ngày theo lịch truyền thống */
function dayVerdict(I, G, K) {
  const t = L.TRUC[I.truc], doIt = TRUC_DO[I.truc].map(lc1), avoid = TRUC_AVOID[I.truc].map(lc1);
  if (K.length) return { tag: "Ngày kỵ", cls: "bad", text: `Ngày ${listVi(K.map(k => k.name))}: ${K[0].note}. Việc hằng ngày vẫn làm bình thường, chỉ nên dời các việc lớn sang ngày khác.` };
  if (G.good && TRUC_GOOD.indexOf(I.truc) >= 0) return { tag: "Ngày tốt", cls: "good", text: `Ngày hoàng đạo (thần ${G.name} trực), trực ${t}. Lịch truyền thống xem đây là ngày tốt, hợp ${listVi(doIt)}.` };
  if (G.good) return { tag: "Ngày khá", cls: "ok", text: `Ngày hoàng đạo (thần ${G.name} trực) nhưng trực ${t}, nên chỉ hợp ${listVi(doIt)}; không nên ${listVi(avoid)}.` };
  return { tag: "Ngày thường", cls: "ok", text: `Ngày hắc đạo (thần ${G.name} trực), trực ${t}. Lịch truyền thống khuyên không chọn ngày này cho việc lớn; riêng theo trực ${t} cũng nên tránh ${listVi(avoid)}. Việc hằng ngày vẫn làm bình thường.` };
}
/* Ghi chú riêng cho các ngày đặc biệt mùa Tết, kèm link */
function dayExtras(r, Lu) {
  const out = [], ly = Lu.y, m = Lu.m, d = Lu.d, leap = Lu.leap;
  const jdTet = L.jdFromDate(TET27.d, TET27.m, TET27.y), jd = L.jdFromDate(r.d, r.m, r.y);
  if (!leap && m === 12 && ly === 2026) {
    if (d === 15) out.push(`Rằm tháng Chạp, rằm cuối cùng của năm Bính Ngọ. Xem giờ cúng và cách chuẩn bị ở trang <a href="ram-thang-chap-2026.html">Rằm tháng Chạp 2026</a>.`);
    if (d === 23) out.push(`Ngày tiễn ông Công ông Táo về trời. Giờ cúng đẹp, mâm cúng và văn khấn có ở trang <a href="cung-ong-cong-ong-tao-2027.html">Cúng ông Công ông Táo 2027</a>.`);
    if (d >= 24 && d <= 29) out.push(`Những ngày cuối năm, nhiều nhà dọn dẹp, sắm Tết và làm lễ tất niên. Xem ngày giờ cúng tất niên ở trang <a href="cung-tat-nien-2027.html">Cúng tất niên 2027</a>.`);
    if (jd === jdTet - 1) out.push(`Đêm nay là giao thừa. Năm nay tháng Chạp chỉ có 29 ngày nên không có ngày 30 Tết. Xem giờ cúng giao thừa ở trang <a href="giao-thua-2027.html">Giao thừa 2027</a>.`);
  }
  if (!leap && m === 1 && ly === 2027) {
    if (d <= 3) out.push(`Mùng ${d} Tết Đinh Mùi. Xem giờ đẹp xuất hành, đi lễ ở trang <a href="gio-xuat-hanh-tet-2027.html">Giờ xuất hành Tết 2027</a>${d === 1 ? ` và chọn người xông nhà ở trang <a href="xong-dat-2027.html">Tuổi xông đất 2027</a>` : ""}.`);
    if (d === 10) out.push(`Ngày vía Thần Tài. Xem giờ cúng và mở hàng ở trang <a href="via-than-tai-2027.html">Vía Thần Tài 2027</a>.`);
    if (d === 15) out.push(`Rằm tháng Giêng, rằm đầu tiên của năm Đinh Mùi. Xem giờ cúng, đi lễ ở trang <a href="ram-thang-gieng-2027.html">Rằm tháng Giêng 2027</a>.`);
  }
  if (jd >= L.jdFromDate(4, 2, 2027) && jd <= L.jdFromDate(10, 2, 2027)) out.push(`Ngày này nằm trong kỳ nghỉ Tết của công chức, viên chức (4/2 đến hết 10/2/2027). Xem <a href="lich-nghi-tet-2027.html">lịch nghỉ Tết 2027</a>.`);
  if (!out.length && (d === 1 || d === 15)) out.push(`${d === 1 ? "Mùng 1" : "Rằm"} tháng ${LM[m]}: nhiều gia đình thắp hương, dâng hoa quả lên bàn thờ gia tiên. Xem các ngày khác trong tháng ở trang <a href="${monthSlug(r.m, r.y)}">lịch âm tháng ${r.m}/${r.y}</a>.`);
  return out;
}
for (let jd = DAY_FROM; jd <= DAY_TO; jd++) {
  const r = L.jdToDate(jd), I = L.dayInfo(r.d, r.m, r.y), Lu = I.lunar, G = L.dayGod(Lu.m, I.dayChi), K = L.ngayKy(Lu.d, Lu.m, I.dayChi);
  const f = L.festivals(r.d, r.m, r.y, Lu), t = L.tuoi(I.dayCan, I.dayChi, r.y), H = L.huong(I.dayCan), hrs = L.goodHours(I.dayChi), V = dayVerdict(I, G, K);
  const file = dayFile(r.d, r.m, r.y), ds = `${r.d}/${r.m}/${r.y}`, wd = WD[I.dow], lt = lunarTxt(Lu);
  const prev = L.jdToDate(jd - 1), next = L.jdToDate(jd + 1);
  const toTet = L.jdFromDate(TET27.d, TET27.m, TET27.y) - jd;
  const tetLine = toTet > 0 ? `Từ ngày này đến mùng 1 Tết Đinh Mùi (${fmt(TET27)}) còn ${toTet} ngày.` : toTet === 0 ? "Hôm nay là mùng 1 Tết Đinh Mùi." : `Đây là ngày thứ ${1 - toTet} của năm Đinh Mùi.`;
  const extras = dayExtras(r, Lu);
  const hourTxt = hrs.map(h => hrName(I, h)).join(", ");
  const xk = t.xk.map(x => `${x.name} (${x.years.filter(y => y >= r.y - 80).join(", ")})`);
  const faq = [
    [`Ngày ${ds} là ngày bao nhiêu âm lịch?`, `${wd}, ${ds} dương lịch là ngày ${lt} năm ${I.year} (âm lịch), ngày ${I.day}, tháng ${I.month}.`],
    [`Ngày ${ds} tốt hay xấu?`, `${V.tag}. ${V.text} Thông tin theo lịch truyền thống, chỉ để tham khảo.`],
    [`Giờ hoàng đạo ngày ${ds} là giờ nào?`, `Sáu giờ hoàng đạo ngày ${ds}: ${hourTxt}.`],
    [`Ngày ${ds} hợp tuổi nào, kỵ tuổi nào?`, `Hợp tuổi ${listVi(t.hop.map(x => x.chi + " (" + x.con + ")"))}. Kỵ tuổi ${listVi(t.ky.map(x => x.chi + " (" + x.con + ")"))}.`],
  ];
  const rows = [
    ["Dương lịch", `${wd}, ${ds}`],
    ["Âm lịch", `${Lu.d <= 10 ? "Mùng " + Lu.d : "Ngày " + Lu.d} tháng ${LM[Lu.m]}${Lu.leap ? " nhuận" : ""} năm ${I.year}`],
    ["Can chi", `Ngày ${I.day}, tháng ${I.month}, năm ${I.year}`],
    ["Tiết khí", I.term],
    ["Thần trực", `${G.name} (${G.good ? "hoàng đạo" : "hắc đạo"})`],
    ["Trực", L.TRUC[I.truc]],
    ...(K.length ? [["Ngày kỵ", K.map(k => k.name).join(", ")]] : []),
    ...(f.length ? [["Ngày lễ", f.join(", ")]] : []),
  ];
  const body = `<div class="cols"><div class="stack">
<section class="card"><div class="mhead"><a class="btn" href="${hasDayPage(prev.d, prev.m, prev.y) ? dayFile(prev.d, prev.m, prev.y) : MONTHS.some(x => x.m === prev.m && x.y === prev.y) ? monthSlug(prev.m, prev.y) : monthSlug(r.m, r.y)}">‹ ${prev.d}/${prev.m}</a><h2>${V.tag}</h2><a class="btn" href="${hasDayPage(next.d, next.m, next.y) ? dayFile(next.d, next.m, next.y) : MONTHS.some(x => x.m === next.m && x.y === next.y) ? monthSlug(next.m, next.y) : "lich-am-2027.html"}">${next.d}/${next.m} ›</a></div>
<p>${V.text}</p>${extras.map(x => `<p>${x}</p>`).join("")}
<div class="tbl-wrap"><table class="tbl"><tbody>${rows.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join("")}</tbody></table></div></section>
<section class="card"><h2>Giờ hoàng đạo ngày ${ds}</h2><p class="sub">Sáu giờ tốt trong ngày theo lịch truyền thống.</p><div class="chips">${hrs.map(h => `<span>${hrName(I, h)}</span>`).join("")}</div>
<p class="hx">Hướng xuất hành: ${H.hy} (Hỷ thần, hướng vui), ${H.tai} (Tài thần, hướng tài lộc).</p></section>
<section class="card"><h2>Tuổi hợp, tuổi kỵ</h2><ul class="up-list">
<li><b>Hợp tuổi:</b> ${t.hop.map(x => `${x.chi} (${x.con}, ${x.why})`).join(", ")}</li>
<li><b>Kỵ tuổi:</b> ${t.ky.map(x => `${x.chi} (${x.con}, ${x.why})`).join(", ")}</li>
<li><b>Xung khắc mạnh:</b> ${xk.join("; ")}</li></ul>
<p style="margin:10px 0 0"><a class="btn" href="xem-theo-tuoi.html?d=${r.y}-${r.m}-${r.d}">Xem ngày này theo tuổi của bạn</a></p></section>
<section class="card"><h2>Ngày ${ds} nên làm gì?</h2><p class="sub">Theo Trực ${L.TRUC[I.truc]}, chỉ để tham khảo.${V.cls === "good" ? "" : " Ngày này " + (K.length ? "phạm ngày kỵ" : G.good ? "trực không thật tốt" : "là ngày hắc đạo") + " nên việc lớn vẫn nên chọn ngày khác."}</p><div class="do"><div class="good"><h3>Hợp làm</h3><div class="chips">${TRUC_DO[I.truc].map(x => `<span>${x}</span>`).join("")}</div></div><div class="bad"><h3>Nên tránh</h3><div class="chips">${TRUC_AVOID[I.truc].map(x => `<span>${x}</span>`).join("")}</div></div></div></section>
${faqHtml(faq)}
</div><aside class="stack">
<section class="card"><h2>Đếm ngược Tết 2027</h2><p class="sub">${tetLine}</p>${countHtml(true)}<p style="margin:10px 0 0"><a href="dem-nguoc-tet-2027.html">Các mốc ngày Tết</a></p></section>
<section class="card"><div class="mhead"><h2>Tháng ${r.m}/${r.y}</h2><a href="${monthSlug(r.m, r.y)}">Xem cả tháng</a></div>${monthGrid(r.m, r.y)}</section>
<section class="card"><h2>Tra ngày khác</h2><div class="chips"><a href="index.html">Lịch hôm nay</a><a href="doi-lich-am-duong.html">Đổi ngày âm dương</a><a href="gio-hoang-dao-hom-nay.html">Giờ hoàng đạo</a></div></section>
${appCta}
</aside></div>`;
  pages.push(page({
    file, nav: "lich-am-2027.html",
    title: `Ngày ${ds} âm lịch là ngày ${Lu.d}/${Lu.m}: tốt hay xấu, giờ hoàng đạo | Tờ Lịch`,
    desc: `${wd}, ${ds} là ngày ${lt} năm ${I.year} (âm lịch), ngày ${I.day}, ${G.good ? "hoàng đạo" : "hắc đạo"}, trực ${L.TRUC[I.truc]}. Giờ tốt: ${L.goodHoursShort(I.dayChi).replace(/⁠/g, "")}. Hợp tuổi ${t.hop.map(x => x.chi).join(", ")}.`,
    h1: `Ngày ${r.d} tháng ${r.m} năm ${r.y}`,
    lead: `${wd}, âm lịch ngày ${lt} năm ${I.year}.`,
    crumbs: [[monthSlug(r.m, r.y), `Lịch âm tháng ${r.m}/${r.y}`], [file, `Ngày ${ds}`]],
    body, schema: [faqSchema(faq)]
  }));
}

/* ---------- Trang mùa Tết: rằm Chạp, tất niên, vía Thần Tài, rằm Giêng ---------- */
function dayFacts(r) {
  const I = L.dayInfo(r.d, r.m, r.y), Lu = I.lunar, G = L.dayGod(Lu.m, I.dayChi), K = L.ngayKy(Lu.d, Lu.m, I.dayChi), hrs = L.goodHours(I.dayChi);
  return { I, Lu, G, K, hrs, day: hrs.filter(h => startHour(h) >= 5 && startHour(h) <= 17) };
}
function factTable(r, F) {
  return `<div class="tbl-wrap"><table class="tbl"><tbody>
<tr><td>Dương lịch</td><td><b>${fmt(r)}</b></td></tr>
<tr><td>Âm lịch</td><td><b>${lunarTxt(F.Lu)} năm ${F.I.year}</b></td></tr>
<tr><td>Can chi ngày</td><td><b>${F.I.day}</b></td></tr>
<tr><td>Thần trực, trực</td><td><b>${F.G.name} (${F.G.good ? "hoàng đạo" : "hắc đạo"}), trực ${L.TRUC[F.I.truc]}</b></td></tr>
<tr><td>Giờ hoàng đạo ban ngày</td><td><b>${F.day.map(h => hrName(F.I, h)).join(", ")}</b></td></tr>
</tbody></table></div><p style="margin:10px 0 0"><a href="${dayFile(r.d, r.m, r.y)}">Xem đầy đủ ngày ${r.d}/${r.m}/${r.y}</a></p>`;
}
function seasonPage({ file, crumbName, h1, title, desc, lead, r, sections, faq }) {
  const F = dayFacts(r);
  const body = `<div class="cols"><div class="stack">
<section class="card"><h2>${crumbName} rơi vào ngày nào?</h2>${factTable(r, F)}</section>
${sections(F).join("\n")}
${faqHtml(faq(F))}
</div>${tetAside(file)}</div>`;
  pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title, desc: desc(F), h1, lead: lead(F), crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, crumbName]], body, schema: [faqSchema(faq(F))] }));
}
{
  const R12 = L.lunar2solar(15, 12, 2026, 0), V10 = L.lunar2solar(10, 1, 2027, 0), R1 = L.lunar2solar(15, 1, 2027, 0);
  const D28 = L.lunar2solar(28, 12, 2026, 0), D29 = GIAO;
  const hoursOf = F => L.hoursShort(F.day);
  seasonPage({
    file: "ram-thang-chap-2026.html", crumbName: "Rằm tháng Chạp 2026", r: R12,
    h1: "Rằm tháng Chạp 2026",
    title: `Rằm tháng Chạp 2026 là ngày nào? ${WD[dow(R12.d, R12.m, R12.y)]} ${R12.d}/${R12.m}/2027, giờ cúng đẹp | Tờ Lịch`,
    desc: F => `Rằm tháng Chạp năm Bính Ngọ (15/12 âm lịch) rơi vào ${fmt(R12)}, ngày ${F.I.day}. Giờ hoàng đạo để cúng, cách chuẩn bị lễ rằm cuối năm.`,
    lead: F => `Rằm tháng Chạp, rằm cuối cùng của năm Bính Ngọ, rơi vào ${fmt(R12)}.`,
    sections: F => [`<section class="card prose"><h2>Rằm cuối năm cúng gì?</h2>
<p>Rằm tháng Chạp là ngày rằm cuối cùng trước Tết. Nhiều gia đình coi đây là lễ tạ cuối năm: thắp hương gia tiên, dâng hoa quả, có nhà làm mâm cơm chay hoặc mặn tùy phong tục.</p>
<p>Giờ hoàng đạo ban ngày để làm lễ: ${hoursOf(F)}. Nhiều nhà cúng vào buổi sáng hoặc trước buổi trưa.</p>
<p>Sau rằm tháng Chạp là ${fmt(TAO)}, ngày 23 tháng Chạp tiễn ông Công ông Táo. Xem <a href="cung-ong-cong-ong-tao-2027.html">giờ cúng ông Táo</a> để chuẩn bị luôn.</p></section>`],
    faq: F => [
      ["Rằm tháng Chạp 2026 là ngày nào dương lịch?", `Rằm tháng Chạp năm Bính Ngọ (15 tháng 12 âm lịch) là ${fmt(R12)}.`],
      ["Rằm tháng Chạp năm nay là ngày tốt hay xấu?", `Đó là ngày ${F.I.day}, thần ${F.G.name} trực nên ${F.G.good ? "là ngày hoàng đạo" : "là ngày hắc đạo"}, trực ${L.TRUC[F.I.truc]}. Cúng rằm là lễ theo ngày cố định, không cần kiêng; chỉ cần chọn giờ hoàng đạo.`],
      ["Cúng rằm tháng Chạp giờ nào đẹp?", `Các giờ hoàng đạo ban ngày: ${F.day.map(h => hrName(F.I, h)).join(", ")}.`],
    ],
  });
  /* Tất niên: bảng các ngày cuối tháng Chạp */
  {
    const file = "cung-tat-nien-2027.html", rows = [];
    for (let d = 20; d <= 29; d++) {
      const r = L.lunar2solar(d, 12, 2026, 0); if (!r) continue;
      const F = dayFacts(r);
      rows.push(`<tr class="${F.G.good && !F.K.length ? "wk" : ""}"><td><a href="${dayFile(r.d, r.m, r.y)}">${wdShort[F.I.dow]} ${r.d}/${r.m}</a></td><td>${d} Chạp</td><td>${F.I.day}</td><td>${F.G.good ? "Hoàng đạo" : "Hắc đạo"}${F.K.length ? ", " + F.K.map(k => k.name).join(", ") : ""}</td><td>${L.hoursShort(F.day)}</td></tr>`);
    }
    const F28 = dayFacts(D28), F29 = dayFacts(D29);
    const faq = [
      ["Năm nay cúng tất niên ngày nào?", `Tết Đinh Mùi không có ngày 30, nên ngày cuối năm là 29 tháng Chạp (${fmt(D29)}). Nhiều nhà cúng tất niên vào ngày 29, hoặc sớm hơn vào ngày 28 (${fmt(D28)}) nếu cả nhà đã về đông đủ.`],
      ["Ngày 28 và 29 tháng Chạp là ngày tốt hay xấu?", `Ngày 28 Chạp là ngày ${F28.I.day}, ${F28.G.good ? "hoàng đạo" : "hắc đạo"}. Ngày 29 Chạp là ngày ${F29.I.day}, ${F29.G.good ? "hoàng đạo" : "hắc đạo"}. Tất niên là lễ cuối năm theo phong tục nên không cần kiêng ngày, chỉ cần chọn giờ hoàng đạo.`],
      ["Công ty làm tiệc tất niên ngày nào đẹp?", "Xem bảng các ngày từ 20 đến 29 tháng Chạp ở trên: dòng tô vàng là ngày hoàng đạo, không phạm ngày kỵ. Tiệc tất niên công ty thường làm trước kỳ nghỉ Tết, công chức nghỉ từ 28 Tết (4/2/2027)."],
    ];
    const body = `<div class="cols"><div class="stack">
<section class="card prose"><h2>Năm nay không có 30 Tết</h2><p>Tháng Chạp năm Bính Ngọ chỉ có 29 ngày. Ngày cuối năm là <b>29 tháng Chạp, ${fmt(D29)}</b>, đêm đó là giao thừa. Vì vậy lễ tất niên năm nay thường dồn vào ngày 28 hoặc 29 Tết.</p>
<p>Tất niên là bữa cơm cúng gia tiên cuối năm, mời ông bà về ăn Tết cùng con cháu, cũng là dịp cả nhà quây quần sau một năm. Mâm cúng tùy vùng miền, thường có bánh chưng hoặc bánh tét, gà luộc, xôi, giò và các món quen của gia đình.</p></section>
<section class="card"><h2>Các ngày cuối tháng Chạp</h2><p class="sub">Dòng tô vàng là ngày hoàng đạo, không phạm ngày kỵ. Cột cuối là giờ hoàng đạo ban ngày.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dương</th><th>Âm</th><th>Ngày</th><th>Ghi chú</th><th>Giờ tốt</th></tr></thead><tbody>${rows.join("")}</tbody></table></div></section>
${faqHtml(faq)}
</div>${tetAside(file)}</div>`;
    pages.push(page({ file, nav: "dem-nguoc-tet-2027.html", title: `Cúng tất niên 2027 ngày nào? Năm nay không có 30 Tết, chọn ngày 28 hay 29 | Tờ Lịch`, desc: `Tết Đinh Mùi không có ngày 30: tất niên năm nay vào 28 hoặc 29 tháng Chạp (${D28.d}/${D28.m} hoặc ${D29.d}/${D29.m}/2027). Bảng ngày hoàng đạo, giờ tốt từ 20 đến 29 tháng Chạp.`, h1: "Cúng tất niên 2027", lead: `Năm nay không có 30 Tết, ngày cuối năm là 29 tháng Chạp (${fmt(D29)}).`, crumbs: [["dem-nguoc-tet-2027.html", "Tết 2027"], [file, "Cúng tất niên 2027"]], body, schema: [faqSchema(faq)] }));
  }
  seasonPage({
    file: "via-than-tai-2027.html", crumbName: "Vía Thần Tài 2027", r: V10,
    h1: "Vía Thần Tài 2027",
    title: `Vía Thần Tài 2027 là ngày nào? Mùng 10 tháng Giêng, ${WD[dow(V10.d, V10.m, V10.y)]} ${V10.d}/${V10.m}/2027 | Tờ Lịch`,
    desc: F => `Ngày vía Thần Tài năm Đinh Mùi (mùng 10 tháng Giêng) rơi vào ${fmt(V10)}, ngày ${F.I.day}. Giờ hoàng đạo để cúng Thần Tài, mở hàng, mua vàng lấy may.`,
    lead: F => `Mùng 10 tháng Giêng năm Đinh Mùi rơi vào ${fmt(V10)}.`,
    sections: F => [`<section class="card prose"><h2>Ngày vía Thần Tài làm gì?</h2>
<p>Mùng 10 tháng Giêng được coi là ngày vía Thần Tài. Nhiều gia đình buôn bán làm lễ cúng Thần Tài, Thổ Địa để cầu một năm làm ăn thuận lợi. Nhiều người cũng mua một chút vàng trong ngày này để lấy may.</p>
<p>Giờ hoàng đạo ban ngày để cúng hoặc mở hàng: ${hoursOf(F)}.</p>
<p>Nếu cần chọn ngày khai trương đầu năm, xem <a href="ngay-tot-khai-truong-2027.html">ngày tốt khai trương 2027</a>.</p></section>`],
    faq: F => [
      ["Vía Thần Tài 2027 là ngày nào?", `Mùng 10 tháng Giêng năm Đinh Mùi, tức ${fmt(V10)}.`],
      ["Mùng 10 tháng Giêng 2027 là ngày tốt hay xấu?", `Đó là ngày ${F.I.day}, thần ${F.G.name} trực nên ${F.G.good ? "là ngày hoàng đạo" : "là ngày hắc đạo"}, trực ${L.TRUC[F.I.truc]}${F.K.length ? ", phạm " + F.K.map(k => k.name).join(", ") : ""}. Lễ vía Thần Tài theo ngày cố định, chỉ cần chọn giờ hoàng đạo.`],
      ["Cúng Thần Tài ngày vía giờ nào đẹp?", `Các giờ hoàng đạo ban ngày: ${F.day.map(h => hrName(F.I, h)).join(", ")}.`],
    ],
  });
  seasonPage({
    file: "ram-thang-gieng-2027.html", crumbName: "Rằm tháng Giêng 2027", r: R1,
    h1: "Rằm tháng Giêng 2027",
    title: `Rằm tháng Giêng 2027 là ngày nào? ${WD[dow(R1.d, R1.m, R1.y)]} ${R1.d}/${R1.m}/2027, giờ cúng đẹp | Tờ Lịch`,
    desc: F => `Rằm tháng Giêng năm Đinh Mùi (Tết Nguyên tiêu) rơi vào ${fmt(R1)}, ngày ${F.I.day}. Giờ hoàng đạo để cúng rằm, đi lễ chùa đầu năm.`,
    lead: F => `Rằm tháng Giêng, còn gọi là Tết Nguyên tiêu, rơi vào ${fmt(R1)}.`,
    sections: F => [`<section class="card prose"><h2>Rằm đầu năm</h2>
<p>Dân gian có câu "Lễ Phật quanh năm không bằng rằm tháng Giêng". Đây là ngày rằm đầu tiên của năm mới, nhiều gia đình cúng gia tiên và đi lễ chùa cầu bình an.</p>
<p>Giờ hoàng đạo ban ngày để làm lễ: ${hoursOf(F)}.</p>
<p>Muốn chọn ngày đi lễ chùa khác trong tháng Giêng, xem <a href="ngay-dep-di-le-chua-2027.html">ngày đẹp đi lễ chùa 2027</a>.</p></section>`],
    faq: F => [
      ["Rằm tháng Giêng 2027 là ngày nào dương lịch?", `Rằm tháng Giêng năm Đinh Mùi là ${fmt(R1)}.`],
      ["Rằm tháng Giêng năm nay là ngày tốt hay xấu?", `Đó là ngày ${F.I.day}, thần ${F.G.name} trực nên ${F.G.good ? "là ngày hoàng đạo" : "là ngày hắc đạo"}, trực ${L.TRUC[F.I.truc]}. Cúng rằm theo ngày cố định, chỉ cần chọn giờ hoàng đạo.`],
      ["Cúng rằm tháng Giêng giờ nào đẹp?", `Các giờ hoàng đạo ban ngày: ${F.day.map(h => hrName(F.I, h)).join(", ")}.`],
    ],
  });
}
{
  /* Ngày tốt tháng Chạp năm Bính Ngọ */
  const c1 = L.lunar2solar(1, 12, 2026, 0);
  goodDaysPage({
    file: "ngay-tot-thang-chap-2026.html", crumbName: "Ngày tốt tháng Chạp 2026",
    h1: "Ngày tốt tháng Chạp 2026",
    title: "Ngày tốt tháng Chạp 2026 (tháng 12 âm lịch): ngày đẹp dọn nhà, mua sắm, cưới hỏi cuối năm | Tờ Lịch",
    desc: n => `${n} ngày tốt trong tháng Chạp năm Bính Ngọ (${c1.d}/${c1.m} đến ${GIAO.d}/${GIAO.m}/2027): ngày hoàng đạo, trực tốt, không phạm ngày kỵ, kèm giờ tốt ban ngày.`,
    lead: n => `${n} ngày đẹp trong tháng Chạp, từ ${fmt(c1)} đến ${fmt(GIAO)}.`,
    trucs: [0, 2, 4, 8, 10], trucNote: "trực Kiến, Mãn, Định, Thành hoặc Khai (các trực được xem là tốt cho việc lớn)",
    from: c1, to: GIAO,
    intro: "Tháng Chạp là lúc nhiều nhà cưới hỏi, dọn về nhà mới, sửa sang và sắm Tết. Tờ Lịch lọc các ngày tốt chung trong cả tháng Chạp năm Bính Ngọ.",
    extraFaq: [["Tháng Chạp năm nay có bao nhiêu ngày?", "Tháng Chạp năm Bính Ngọ chỉ có 29 ngày, nên năm nay không có ngày 30 Tết."]],
  });
}

{
  /* Ngày tốt tháng Giêng năm Đinh Mùi */
  const g1 = L.lunar2solar(1, 1, 2027, 0), n2 = L.lunar2solar(1, 2, 2027, 0), g2 = L.jdToDate(L.jdFromDate(n2.d, n2.m, n2.y) - 1);
  const len = L.monthLength(1, 2027, 0);
  goodDaysPage({
    file: "ngay-tot-thang-gieng-2027.html", crumbName: "Ngày tốt tháng Giêng 2027",
    h1: "Ngày tốt tháng Giêng 2027",
    title: "Ngày tốt tháng Giêng 2027 (tháng 1 âm lịch): ngày đẹp khai trương, xuất hành, đi lễ đầu năm | Tờ Lịch",
    desc: n => `${n} ngày tốt trong tháng Giêng năm Đinh Mùi (${g1.d}/${g1.m} đến ${g2.d}/${g2.m}/2027): ngày hoàng đạo, trực tốt, không phạm ngày kỵ, kèm giờ tốt ban ngày.`,
    lead: n => `${n} ngày đẹp trong tháng Giêng, từ ${fmt(g1)} đến ${fmt(g2)}.`,
    trucs: [0, 2, 4, 8, 10], trucNote: "trực Kiến, Mãn, Định, Thành hoặc Khai (các trực được xem là tốt cho việc lớn)",
    from: g1, to: g2,
    intro: "Tháng Giêng là tháng của xuất hành, mở hàng, khai trương và đi lễ đầu năm. Tờ Lịch lọc các ngày tốt chung trong cả tháng Giêng năm Đinh Mùi. Tháng này ít ngày đạt đủ cả ba điều kiện. Cần thêm ngày thì xem giờ hoàng đạo từng ngày ở trang <a href=\"lich-am-thang-2-2027.html\">lịch âm tháng 2/2027</a> và <a href=\"lich-am-thang-3-2027.html\">tháng 3/2027</a>.",
    extraFaq: [[`Tháng Giêng năm Đinh Mùi có bao nhiêu ngày?`, `Tháng Giêng năm Đinh Mùi có ${len} ngày, từ ${fmt(g1)} (mùng 1 Tết) đến ${fmt(g2)}.`],
      ["Mùng mấy Tết thì nên mở hàng, khai trương?", `Xem bảng ở trên hoặc trang <a href="ngay-tot-khai-truong-2027.html">ngày tốt khai trương 2027</a>, trang này lọc riêng các ngày từ mùng 4 Tết đến hết tháng 3 âm lịch.`]],
  });
}
{
  /* Ngày tốt tháng Hai năm Đinh Mùi */
  const h1d = L.lunar2solar(1, 2, 2027, 0), n3 = L.lunar2solar(1, 3, 2027, 0), h2 = L.jdToDate(L.jdFromDate(n3.d, n3.m, n3.y) - 1);
  const len = L.monthLength(2, 2027, 0);
  goodDaysPage({
    file: "ngay-tot-thang-hai-2027.html", crumbName: "Ngày tốt tháng Hai 2027",
    h1: "Ngày tốt tháng Hai 2027",
    title: "Ngày tốt tháng Hai 2027 (tháng 2 âm lịch): ngày đẹp cưới hỏi, động thổ, khai trương | Tờ Lịch",
    desc: n => `${n} ngày tốt trong tháng Hai âm lịch năm Đinh Mùi (${h1d.d}/${h1d.m} đến ${h2.d}/${h2.m}/2027): ngày hoàng đạo, trực tốt, không phạm ngày kỵ, kèm giờ tốt ban ngày.`,
    lead: n => `${n} ngày đẹp trong tháng Hai âm lịch, từ ${fmt(h1d)} đến ${fmt(h2)}.`,
    trucs: [0, 2, 4, 8, 10], trucNote: "trực Kiến, Mãn, Định, Thành hoặc Khai (các trực được xem là tốt cho việc lớn)",
    from: h1d, to: h2,
    intro: "Qua Tết, tháng Hai âm lịch là lúc nhiều nhà bắt đầu cưới hỏi, động thổ, sửa nhà và làm ăn trở lại. Tờ Lịch lọc các ngày tốt chung trong cả tháng Hai năm Đinh Mùi. Tháng này ít ngày đạt đủ cả ba điều kiện. Cần thêm ngày thì xem giờ hoàng đạo từng ngày ở trang <a href=\"lich-am-thang-3-2027.html\">lịch âm tháng 3/2027</a> và <a href=\"lich-am-thang-4-2027.html\">tháng 4/2027</a>.",
    extraFaq: [[`Tháng Hai âm lịch năm Đinh Mùi có bao nhiêu ngày?`, `Tháng Hai âm lịch năm Đinh Mùi có ${len} ngày, từ ${fmt(h1d)} đến ${fmt(h2)}.`]],
  });
}

/* ---------- sitemap + robots ---------- */
const today = "2026-12-07";
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${p.url}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
console.log("Built", pages.length, "pages →", OUT);
console.log("Tết 2027:", fmt(TET27), "| Giao thừa:", fmt(GIAO), GIAO_L, "| Ông Táo:", fmt(TAO), "| Chạp 30 ngày?", L.monthLength(12, 2026, 0) === 30, "| leap 2027:", L.leapMonthOf(2027));
