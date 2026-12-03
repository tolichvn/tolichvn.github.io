/* Tờ Lịch Vạn Niên — phần chạy của app. Cần lunar.js nạp trước. */
(function () {
  "use strict";
  var L = window.Lunar;
  function $(id) { return document.getElementById(id); }
  function txt(el, t) { if (el) el.textContent = t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- Plugin của máy (chỉ có khi chạy trong app) ---------- */
  var Cap = window.Capacitor;
  var native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var Notif = native && window.capacitorLocalNotifications ? window.capacitorLocalNotifications.LocalNotifications : null;
  var AppP = native && window.capacitorApp ? window.capacitorApp.App : null;

  /* ---------- Ngày giờ Việt Nam, bất kể máy đặt múi giờ nào ---------- */
  function nowVN() {
    var d = new Date(Date.now() + 7 * 3600000);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() };
  }
  /* Mốc thời gian (ms) của giờ h:mi ngày d/m/y theo giờ Việt Nam */
  function vnTime(d, m, y, h, mi) { return Date.UTC(y, m - 1, d, h, mi || 0) - 7 * 3600000; }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(jd) { var r = L.jdToDate(jd); return { y: r.y, m: r.m, d: r.d }; }
  function fmt(o, cap) { var w = L.WD[(jdOf(o) + 1) % 7]; return (cap ? w : w.charAt(0).toLowerCase() + w.slice(1)) + ", " + o.d + "/" + o.m + "/" + o.y; }
  /* Viết thường chữ đầu tên ngày để ghép vào câu, giữ hoa chữ Tết */
  function lc(name) { if (/^Ông Công/.test(name)) return "ngày cúng ông Công ông Táo"; if (/^Tết/.test(name)) return name; return name.charAt(0).toLowerCase() + name.slice(1); }
  function lunarName(Lu) { return Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : ""); }

  var TRUC_DO = [["Khởi đầu việc mới", "Xuất hành", "Gặp gỡ, thăm hỏi"], ["Dọn dẹp", "Chữa bệnh, nghỉ ngơi", "Giải quyết việc tồn đọng"], ["Cúng lễ", "Họp mặt, mở tiệc", "Cầu tài lộc"], ["Sửa sang nhà cửa", "Hòa giải", "Việc thường ngày"], ["Ký kết, giao ước", "Mua bán", "Cưới hỏi"], ["Xây sửa", "Trồng trọt", "Nhận người, nhận việc"], ["Phá dỡ đồ cũ", "Chữa bệnh", "Bỏ thói quen xấu"], ["Cúng lễ", "Việc cần cẩn thận", "Nghỉ ngơi"], ["Khai trương", "Cưới hỏi", "Nhập học, dọn nhà"], ["Thu hoạch", "Thu nợ", "Cất giữ, nhập kho"], ["Khai trương", "Khởi công", "Học việc mới"], ["Đắp vá, xây tường", "Cất giữ", "Tổng kết sổ sách"]];
  var TRUC_AVOID = [["Động thổ, đào đất", "Mở kho"], ["Cưới hỏi", "Đi xa"], ["Kiện tụng", "Nhậm chức"], ["Đào mương, khơi dòng", "Việc lớn cần bứt phá"], ["Kiện tụng", "Đi xa"], ["Dọn nhà", "Chi tiền lớn"], ["Khai trương", "Cưới hỏi", "Ký kết"], ["Leo cao", "Đi thuyền", "Việc mạo hiểm"], ["Kiện tụng", "Tranh chấp"], ["Khởi công", "Chi tiền lớn"], ["Động thổ", "Mai táng"], ["Khai trương", "Đi xa", "Khởi đầu việc mới"]];
  var SAYINGS = ["Có công mài sắt, có ngày nên kim.", "Ăn quả nhớ kẻ trồng cây.", "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.", "Đi một ngày đàng, học một sàng khôn.", "Uống nước nhớ nguồn.", "Thua keo này, bày keo khác.", "Có chí thì nên.", "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.", "Gần mực thì đen, gần đèn thì rạng.", "Tốt gỗ hơn tốt nước sơn.", "Kiến tha lâu cũng đầy tổ.", "Chớ thấy sóng cả mà ngã tay chèo.", "Một nghề cho chín còn hơn chín nghề.", "Thương người như thể thương thân.", "Học thầy không tày học bạn.", "Năng nhặt chặt bị.", "Muốn biết phải hỏi, muốn giỏi phải học.", "Lá lành đùm lá rách."];

  function chips(el, arr) { el.innerHTML = ""; arr.forEach(function (t) { var s = document.createElement("span"); s.textContent = t; el.appendChild(s); }); }

  /* ---------- Tờ lịch ---------- */
  var today = nowVN(), sel = { y: today.y, m: today.m, d: today.d };

  function artFor(o) {
    var w = Math.min(51, Math.floor((jdOf(o) - L.jdFromDate(1, 1, o.y)) / 7));
    return "art/w" + two(w) + ".webp";
  }

  function renderToday() {
    var I = L.dayInfo(sel.d, sel.m, sel.y), Lu = I.lunar, f = L.festivals(sel.d, sel.m, sel.y, Lu);
    var sheet = $("sheet");
    sheet.className = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
    var art = $("art"), src = artFor(sel);
    if (art.getAttribute("src") !== src) art.setAttribute("src", src);
    txt($("s-my"), "Tháng " + sel.m + " năm " + sel.y);
    txt($("s-day"), sel.d);
    txt($("s-wd"), L.WD[I.dow]);
    var fe = $("s-fest"); fe.hidden = !f.length; txt(fe, f.join(", "));
    txt($("s-lday"), Lu.d);
    txt($("s-lmonth"), "Tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year);
    txt($("s-cday"), I.day);
    txt($("s-cmonth"), I.month);
    txt($("s-cyear"), I.year);
    txt($("s-term"), I.term);
    var G = L.dayGod(Lu.m, I.dayChi); txt($("s-god"), G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)"));
    txt($("s-say"), "“" + SAYINGS[I.jd % SAYINGS.length] + "”");

    var isToday = same(sel, today);
    $("go-today").hidden = isToday;
    txt($("title"), isToday ? "Hôm nay" : sel.d + "/" + sel.m + "/" + sel.y);

    chips($("hd-chips"), L.goodHours(I.dayChi).map(function (h) { return L.hourName(I.dayCan, h) + " (" + L.hourRange(h).replace(/:00/g, "h") + ")"; }));
    renderHours(I, isToday);
    txt($("truc-title"), "Trực " + L.TRUC[I.truc]);
    chips($("truc-good"), TRUC_DO[I.truc]);
    chips($("truc-bad"), TRUC_AVOID[I.truc]);
    renderNext();
  }

  function renderHours(I, isToday) {
    var ul = $("hours"), cur = L.hourIndex(nowVN().h);
    ul.innerHTML = "";
    for (var j = 0; j < 12; j++) {
      var li = document.createElement("li"), g = I.hd[j] === "1";
      li.className = (g ? "hd" : "") + (isToday && j === cur ? " now" : "");
      var b = document.createElement("b"); b.textContent = (isToday && j === cur ? "▸ " : "") + L.hourName(I.dayCan, j);
      var t = document.createElement("time"); t.textContent = L.hourRange(j);
      var e = document.createElement("em"); e.textContent = g ? "Hoàng đạo" : "";
      li.appendChild(b); li.appendChild(t); li.appendChild(e); ul.appendChild(li);
    }
  }

  /* Các ngày cúng, ngày lễ sắp tới tính từ hôm nay */
  function upcoming(startJd, days, limit) {
    var out = [];
    for (var i = 0; i <= days && out.length < limit; i++) {
      var o = fromJd(startJd + i), Lu = L.solar2lunar(o.d, o.m, o.y), f = L.festivals(o.d, o.m, o.y, Lu);
      var name = null;
      if (f.length) name = f.join(", ");
      else if (Lu.d === 1) name = "Mùng 1 tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      else if (Lu.d === 15) name = "Rằm tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      if (name) out.push({ o: o, name: name, diff: i, Lu: Lu });
    }
    return out;
  }
  function renderNext() {
    var ul = $("next-list"); ul.innerHTML = "";
    upcoming(jdOf(today), 120, 5).forEach(function (x) {
      var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = x.name;
      s.textContent = x.o.d + "/" + x.o.m + (x.diff === 0 ? ", hôm nay" : x.diff === 1 ? ", ngày mai" : ", còn " + x.diff + " ngày");
      li.appendChild(b); li.appendChild(s);
      li.addEventListener("click", function () { sel = x.o; renderToday(); window.scrollTo(0, 0); });
      ul.appendChild(li);
    });
  }

  function flip(n) {
    var sheet = $("sheet");
    sheet.classList.add(n > 0 ? "out-l" : "out-r");
    setTimeout(function () {
      sel = fromJd(jdOf(sel) + n);
      renderToday();
      sheet.classList.remove("out-l", "out-r");
    }, 140);
    store("tl_swiped", true);
  }
  $("prev-day").addEventListener("click", function () { flip(-1); });
  $("next-day").addEventListener("click", function () { flip(1); });
  $("go-today").addEventListener("click", function () { sel = { y: today.y, m: today.m, d: today.d }; renderToday(); });

  /* Vuốt tờ lịch để lật ngày */
  (function () {
    var x0 = null, y0 = null, el = $("sheet");
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { flip(dx < 0 ? 1 : -1); $("swipe-hint").hidden = true; }
    }, { passive: true });
    if (store("tl_swiped")) $("swipe-hint").hidden = true;
  })();

  /* ---------- Lịch tháng ---------- */
  var mv = { m: today.m, y: today.y };
  function renderMonth() {
    var g = $("m-grid"); g.innerHTML = "";
    txt($("m-title"), "Tháng " + mv.m + "/" + mv.y);
    ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach(function (d, i) { var e = document.createElement("div"); e.className = "dow" + (i === 5 ? " t7" : i === 6 ? " cn" : ""); e.textContent = d; g.appendChild(e); });
    var first = L.jdFromDate(1, mv.m, mv.y), dow = (first + 1) % 7, lead = (dow + 6) % 7;
    var next = mv.m === 12 ? L.jdFromDate(1, 1, mv.y + 1) : L.jdFromDate(1, mv.m + 1, mv.y), n = next - first;
    for (var i = 0; i < lead; i++) { var e = document.createElement("div"); e.className = "cell empty"; g.appendChild(e); }
    var fests = [];
    for (var d = 1; d <= n; d++) {
      var Lu = L.solar2lunar(d, mv.m, mv.y), f = L.festivals(d, mv.m, mv.y, Lu), w = (first + d) % 7;
      var c = document.createElement("button"); c.type = "button";
      var o = { y: mv.y, m: mv.m, d: d };
      c.className = "cell" + (w === 6 ? " t7" : "") + (w === 0 ? " cn" : "") + (f.length ? " le" : "") + (same(o, today) ? " today" : "") + (same(o, sel) && !same(o, today) ? " sel" : "");
      var lt = Lu.d === 1 ? Lu.d + "/" + Lu.m : String(Lu.d);
      c.innerHTML = "<b>" + d + "</b><small" + (Lu.d === 1 ? ' class="m1"' : "") + ">" + lt + "</small>";
      c.setAttribute("aria-label", d + "/" + mv.m + ", âm lịch " + Lu.d + "/" + Lu.m + (f.length ? ", " + f.join(", ") : ""));
      (function (o) { c.addEventListener("click", function () { sel = o; show("v-today"); renderToday(); }); })(o);
      g.appendChild(c);
      if (f.length) fests.push({ d: d, f: f });
    }
    var a = L.solar2lunar(1, mv.m, mv.y), b = L.solar2lunar(n, mv.m, mv.y);
    txt($("m-lunar"), "Âm lịch " + a.d + "/" + a.m + " đến " + b.d + "/" + b.m);
    var ul = $("m-fest"); ul.innerHTML = "";
    if (!fests.length) { var li = document.createElement("li"); li.className = "empty"; li.textContent = "Tháng này không có ngày lễ lớn."; ul.appendChild(li); }
    fests.forEach(function (x) { var li = document.createElement("li"); li.innerHTML = "<b></b><span></span>"; li.firstChild.textContent = x.f.join(", "); li.lastChild.textContent = x.d + "/" + mv.m; ul.appendChild(li); });
  }
  $("m-prev").addEventListener("click", function () { mv.m--; if (mv.m < 1) { mv.m = 12; mv.y--; } renderMonth(); });
  $("m-next").addEventListener("click", function () { mv.m++; if (mv.m > 12) { mv.m = 1; mv.y++; } renderMonth(); });

  /* ---------- Đổi ngày ---------- */
  function setResult(el, title, line, err) {
    el.className = "result" + (err ? " err" : "");
    el.innerHTML = "";
    var b = document.createElement("b"); b.textContent = title; el.appendChild(b);
    if (line) el.appendChild(document.createTextNode(line));
  }
  $("d-date").value = today.y + "-" + two(today.m) + "-" + two(today.d);
  $("f-duong").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("d-date").value.split("-").map(Number);
    if (v.length !== 3 || !v[0]) return;
    var y = v[0], m = v[1], d = v[2], I = L.dayInfo(d, m, y), Lu = I.lunar, f = L.festivals(d, m, y, Lu);
    setResult($("r-duong"), "Ngày " + lunarName(Lu) + " năm " + I.year, L.WD[I.dow] + ", " + d + "/" + m + "/" + y + ". Ngày " + I.day + ", tháng " + I.month + ", tiết " + I.term + (f.length ? ". " + f.join(", ") : "") + ".");
  });
  var tLu = L.solar2lunar(today.d, today.m, today.y);
  $("a-d").value = tLu.d; $("a-m").value = tLu.m; $("a-y").value = tLu.y;
  $("f-am").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = +$("a-d").value, m = +$("a-m").value, y = +$("a-y").value, leap = $("a-leap").checked;
    var r = L.lunar2solar(d, m, y, leap ? 1 : 0);
    if (!r) {
      var why = leap && L.leapMonthOf(y) !== m ? "Năm " + y + " không có tháng " + m + " nhuận." : d === 30 ? "Tháng " + m + (leap ? " nhuận" : "") + " năm " + y + " chỉ có 29 ngày." : "Ngày này không có trong lịch âm.";
      setResult($("r-am"), "Không đổi được", why, true); return;
    }
    var I = L.dayInfo(r.d, r.m, r.y);
    setResult($("r-am"), L.WD[I.dow] + ", " + r.d + "/" + r.m + "/" + r.y + " dương lịch", "Tức ngày " + d + " tháng " + L.LM[m] + (leap ? " (nhuận)" : "") + " năm " + I.year + ", ngày " + I.day + ".");
  });

  /* ---------- Tết ---------- */
  var tet = null;
  function setupTet() {
    var Lu = L.solar2lunar(today.d, today.m, today.y), ly = Lu.y + 1, t = L.tetOf(ly);
    tet = { o: { y: t.y, m: t.m, d: t.d }, ly: ly };
    var ten = "Tết " + L.yearCanChi(ly) + " " + ly;
    txt($("tet-title"), "Còn bao lâu nữa đến " + ten + "?");
    txt($("tet-sub"), "Mùng 1 Tết rơi vào " + fmt(tet.o) + ". Tính theo giờ Việt Nam.");
    var tao = L.lunar2solar(23, 12, Lu.y, 0), rows = [];
    var tj = jdOf(tet.o);
    if (tao) rows.push(["Ông Công ông Táo (23 tháng Chạp)", fmt(tao, 1)]);
    rows.push(["Giao thừa (đêm " + L.solar2lunar(fromJd(tj - 1).d, fromJd(tj - 1).m, fromJd(tj - 1).y).d + " tháng Chạp)", fmt(fromJd(tj - 1), 1)]);
    rows.push(["Mùng 1 Tết", fmt(tet.o, 1)]);
    rows.push(["Mùng 2 Tết", fmt(fromJd(tj + 1), 1)]);
    rows.push(["Mùng 3 Tết", fmt(fromJd(tj + 2), 1)]);
    var ram = L.lunar2solar(15, 1, ly, 0); if (ram) rows.push(["Rằm tháng Giêng", fmt(ram, 1)]);
    var tb = $("tet-table"); tb.innerHTML = "";
    rows.forEach(function (r) { var tr = document.createElement("tr"); tr.innerHTML = "<td></td><td></td>"; tr.firstChild.textContent = r[0]; tr.lastChild.textContent = r[1]; tb.appendChild(tr); });
    $("tet-off").hidden = ly !== 2027;
    var left = tj - jdOf(today);
    $("sheets-left").innerHTML = "";
    $("sheets-left").appendChild(document.createTextNode("Tính cả hôm nay, còn "));
    var b = document.createElement("b"); b.textContent = left; $("sheets-left").appendChild(b);
    $("sheets-left").appendChild(document.createTextNode(" tờ lịch nữa là đến mùng 1 Tết."));
  }
  function tick() {
    if (!tet) return;
    var ms = vnTime(tet.o.d, tet.o.m, tet.o.y, 0) - Date.now();
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    var bs = document.querySelectorAll("#count b");
    for (var i = 0; i < 4; i++) bs[i].textContent = i ? two(v[i]) : v[i];
  }

  /* ---------- Chuyển mục ---------- */
  var TITLES = { "v-today": "Hôm nay", "v-month": "Lịch tháng", "v-conv": "Đổi ngày âm dương", "v-tet": "Đếm ngược Tết" };
  var current = "v-today";
  function show(id) {
    current = id;
    Array.prototype.forEach.call(document.querySelectorAll(".view"), function (v) { v.classList.toggle("on", v.id === id); });
    Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (b) { if (b.dataset.v === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (id === "v-today") renderToday(); else txt($("title"), TITLES[id]);
    if (id === "v-month") renderMonth();
    window.scrollTo(0, 0);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (b) { b.addEventListener("click", function () { show(b.dataset.v); }); });

  /* ---------- Nhắc mùng 1, rằm ---------- */
  var CHANNEL = "nhac-ngay";
  function prefs() { return store("tl_remind") || { morning: false, evening: false }; }
  function setBell() { var p = prefs(); $("btn-remind").classList.toggle("on", p.morning || p.evening); }
  function status(msg) { var el = $("r-status"); el.hidden = !msg; txt(el, msg || ""); }

  /* Danh sách thông báo cho khoảng 13 tháng tới */
  function buildNotifs(p) {
    var list = [], start = jdOf(today), nowMs = Date.now();
    for (var i = 0; i <= 400; i++) {
      var o = fromJd(start + i), Lu = L.solar2lunar(o.d, o.m, o.y), f = L.festivals(o.d, o.m, o.y, Lu).filter(function (x) { return x !== "Tết Dương lịch" && /Tết|Rằm|Ông Công|Vu Lan|Trung Thu|Đoan Ngọ|Hàn thực|Hùng Vương|Phật Đản|Hạ nguyên|Giao thừa/.test(x); });
      var isDay = Lu.d === 1 || Lu.d === 15 || f.length;
      if (!isDay) continue;
      var name = f.length ? f[0] : (Lu.d === 1 ? "Mùng 1 tháng " : "Rằm tháng ") + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      var I = L.dayInfo(o.d, o.m, o.y);
      var hrs = L.goodHours(I.dayChi).map(function (h) { return L.CHI[h]; }).join(", ");
      var base = (o.y * 10000 + o.m * 100 + o.d) * 10;
      var extra = { y: o.y, m: o.m, d: o.d };
      if (p.morning) {
        var at = vnTime(o.d, o.m, o.y, 6, 30);
        if (at > nowMs + 60000) list.push({ id: base + 1, title: "Hôm nay " + lc(name), body: "Ngày " + I.day + ". Giờ hoàng đạo: " + hrs + ".", schedule: { at: new Date(at), allowWhileIdle: true }, channelId: CHANNEL, smallIcon: "ic_stat_tolich", iconColor: "#c8202c", isExactNotification: false, extra: extra });
      }
      if (p.evening) {
        var pv = fromJd(start + i - 1), at2 = vnTime(pv.d, pv.m, pv.y, 19, 0);
        if (at2 > nowMs + 60000) list.push({ id: base + 2, title: "Mai là " + lc(name), body: "Ngày mai " + o.d + "/" + o.m + ". Nhớ chuẩn bị hoa quả, hương đèn.", schedule: { at: new Date(at2), allowWhileIdle: true }, channelId: CHANNEL, smallIcon: "ic_stat_tolich", iconColor: "#c8202c", isExactNotification: false, extra: extra });
      }
    }
    return list;
  }

  function reschedule() {
    if (!Notif) return Promise.resolve(0);
    var p = prefs();
    return Notif.getPending().then(function (r) {
      return r.notifications && r.notifications.length ? Notif.cancel({ notifications: r.notifications.map(function (n) { return { id: n.id }; }) }) : null;
    }).then(function () {
      if (!p.morning && !p.evening) return 0;
      var list = buildNotifs(p);
      return Notif.schedule({ notifications: list }).then(function () { return list.length; });
    }).catch(function () { return 0; });
  }

  function ensurePermission() {
    if (!Notif) return Promise.resolve(false);
    return Notif.checkPermissions().then(function (r) {
      if (r.display === "granted") return true;
      return Notif.requestPermissions().then(function (q) { return q.display === "granted"; });
    }).catch(function () { return false; });
  }

  function onToggle() {
    var p = { morning: $("r-morning").checked, evening: $("r-evening").checked };
    if (!Notif) { store("tl_remind", p); setBell(); status("Phần nhắc ngày chỉ chạy trong app trên điện thoại."); return; }
    if (!p.morning && !p.evening) { store("tl_remind", p); setBell(); reschedule(); status("Đã tắt nhắc ngày."); return; }
    ensurePermission().then(function (ok) {
      if (!ok) {
        $("r-morning").checked = false; $("r-evening").checked = false;
        store("tl_remind", { morning: false, evening: false }); setBell();
        status("Máy chưa cho Tờ Lịch gửi thông báo. Mở Cài đặt của điện thoại, chọn Ứng dụng, Tờ Lịch Vạn Niên, Thông báo, rồi bật lên.");
        return;
      }
      store("tl_remind", p); setBell();
      reschedule().then(function (n) {
        var nx = upcoming(jdOf(today) + 1, 40, 1)[0];
        status(n ? "Đã bật. Lần nhắc tới: " + (nx ? lc(nx.name) + ", " + nx.o.d + "/" + nx.o.m : "sắp tới") + "." : "Đã lưu cài đặt.");
      });
    });
  }
  $("r-morning").addEventListener("change", onToggle);
  $("r-evening").addEventListener("change", onToggle);

  function openRemind() { var p = prefs(); $("r-morning").checked = p.morning; $("r-evening").checked = p.evening; status(""); $("m-remind").hidden = false; }
  function closeRemind() { $("m-remind").hidden = true; }
  $("btn-remind").addEventListener("click", openRemind);
  $("r-close").addEventListener("click", closeRemind);
  $("m-remind").addEventListener("click", function (e) { if (e.target === $("m-remind")) closeRemind(); });

  /* ---------- Khi mở lại app: cập nhật ngày nếu đã qua nửa đêm ---------- */
  function refreshDay() {
    var n = nowVN();
    if (!same(n, today)) {
      var wasToday = same(sel, today);
      today = { y: n.y, m: n.m, d: n.d };
      if (wasToday) sel = { y: today.y, m: today.m, d: today.d };
      setupTet();
      if (current === "v-today") renderToday();
      if (current === "v-month") renderMonth();
      reschedule();
    }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshDay(); });

  if (AppP) {
    AppP.addListener("backButton", function () {
      if (!$("m-remind").hidden) { closeRemind(); return; }
      if (current !== "v-today") { show("v-today"); return; }
      if (!same(sel, today)) { sel = { y: today.y, m: today.m, d: today.d }; renderToday(); return; }
      AppP.minimizeApp ? AppP.minimizeApp() : AppP.exitApp();
    });
    AppP.addListener("resume", refreshDay);
  }
  if (Notif) {
    Notif.createChannel({ id: CHANNEL, name: "Nhắc mùng 1, rằm", description: "Nhắc các ngày cúng: mùng 1, rằm và ngày lễ âm lịch", importance: 4, visibility: 1 }).catch(function () {});
    Notif.addListener("localNotificationActionPerformed", function (a) {
      var x = a && a.notification && a.notification.extra;
      if (x && x.y) { sel = { y: x.y, m: x.m, d: x.d }; show("v-today"); }
    });
  }

  window.TL_DEBUG = { buildNotifs: buildNotifs };

  /* ---------- Khởi động ---------- */
  setupTet();
  renderToday();
  setBell();
  tick();
  setInterval(tick, 1000);
  setInterval(refreshDay, 60000);
  if (prefs().morning || prefs().evening) reschedule();
})();
