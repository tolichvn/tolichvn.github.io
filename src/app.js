/* Tờ Lịch — phần chạy trên trình duyệt. Cần lunar.js nạp trước. */
(function () {
  var L = window.Lunar;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(el, t) { if (el) el.textContent = t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  /* Giờ Việt Nam, bất kể máy người xem đặt múi giờ nào */
  function nowVN() {
    var p = {};
    try {
      new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    } catch (e) { var d = new Date(Date.now() + (7 * 60 + new Date().getTimezoneOffset()) * 60000); p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }; }
    return { y: p.year, m: p.month, d: p.day, h: p.hour % 24, mi: p.minute };
  }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function shift(o, n) { return L.jdToDate(L.jdFromDate(o.d, o.m, o.y) + n); }
  function chips(el, arr) { if (!el) return; el.innerHTML = ""; arr.forEach(function (t) { var s = document.createElement("span"); s.textContent = t; el.appendChild(s); }); }

  var TRUC_DO = [["Khởi đầu việc mới", "Xuất hành", "Gặp gỡ, thăm hỏi"], ["Dọn dẹp", "Chữa bệnh, nghỉ ngơi", "Giải quyết việc tồn đọng"], ["Cúng lễ", "Họp mặt, mở tiệc", "Cầu tài lộc"], ["Sửa sang nhà cửa", "Hòa giải", "Việc thường ngày"], ["Ký kết, giao ước", "Mua bán", "Cưới hỏi"], ["Xây sửa", "Trồng trọt", "Nhận người, nhận việc"], ["Phá dỡ đồ cũ", "Chữa bệnh", "Bỏ thói quen xấu"], ["Cúng lễ", "Việc cần cẩn thận", "Nghỉ ngơi"], ["Khai trương", "Cưới hỏi", "Nhập học, dọn nhà"], ["Thu hoạch", "Thu nợ", "Cất giữ, nhập kho"], ["Khai trương", "Khởi công", "Học việc mới"], ["Đắp vá, xây tường", "Cất giữ", "Tổng kết sổ sách"]];
  var TRUC_AVOID = [["Động thổ, đào đất", "Mở kho"], ["Cưới hỏi", "Đi xa"], ["Kiện tụng", "Nhậm chức"], ["Đào mương, khơi dòng", "Việc lớn cần bứt phá"], ["Kiện tụng", "Đi xa"], ["Dọn nhà", "Chi tiền lớn"], ["Khai trương", "Cưới hỏi", "Ký kết"], ["Leo cao", "Đi thuyền", "Việc mạo hiểm"], ["Kiện tụng", "Tranh chấp"], ["Khởi công", "Chi tiền lớn"], ["Động thổ", "Mai táng"], ["Khai trương", "Đi xa", "Khởi đầu việc mới"]];
  var SAYINGS = ["Có công mài sắt, có ngày nên kim.", "Ăn quả nhớ kẻ trồng cây.", "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.", "Đi một ngày đàng, học một sàng khôn.", "Uống nước nhớ nguồn.", "Thua keo này, bày keo khác.", "Có chí thì nên.", "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.", "Gần mực thì đen, gần đèn thì rạng.", "Tốt gỗ hơn tốt nước sơn.", "Kiến tha lâu cũng đầy tổ.", "Chớ thấy sóng cả mà ngã tay chèo.", "Một nghề cho chín còn hơn chín nghề.", "Thương người như thể thương thân.", "Học thầy không tày học bạn.", "Năng nhặt chặt bị.", "Muốn biết phải hỏi, muốn giỏi phải học.", "Lá lành đùm lá rách."];
  var SEASON = ["xuan", "ha", "thu", "dong"];
  function seasonOf(m) { return m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3; }

  /* Tranh theo mùa: dùng ảnh trong assets/art nếu có */
  /* Mỗi tuần một tranh (w00–w51); thiếu tranh tuần thì dùng tranh theo mùa */
  function setArt(img, m, d, y) {
    if (!img) return;
    var base = window.TL_ART != null ? window.TL_ART : "assets/art/", season = base + SEASON[seasonOf(m)] + ".webp", src = season;
    if (d && y && window.TL_WEEKS) { var w = Math.min(51, Math.floor((L.jdFromDate(d, m, y) - L.jdFromDate(1, 1, y)) / 7)); if (window.TL_WEEKS.indexOf(w) >= 0) src = base + "w" + (w < 10 ? "0" : "") + w + ".webp"; }
    img.onerror = function () { if (img.getAttribute("src") !== season) img.setAttribute("src", season); else img.style.visibility = "hidden"; };
    img.style.visibility = "";
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    img.alt = "Tranh kiểu Đông Hồ, " + ["mùa xuân", "mùa hạ", "mùa thu", "mùa đông"][seasonOf(m)];
  }

  /* ---------- Tờ lịch ---------- */
  function renderSheet(root, s) {
    var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, f = L.festivals(s.d, s.m, s.y, Lu), sheet = $(".sheet", root);
    sheet.className = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
    setArt($(".sheet-art", root), s.m, s.d, s.y);
    txt($("[data-f=my]", root), "Tháng " + s.m + " · " + s.y);
    txt($("[data-f=day]", root), s.d);
    txt($("[data-f=wd]", root), L.WD[I.dow]);
    txt($("[data-f=fest]", root), f.join(" · "));
    txt($("[data-f=lday]", root), Lu.d);
    txt($("[data-f=lmonth]", root), "Tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year);
    txt($("[data-f=cday]", root), I.day);
    txt($("[data-f=cmonth]", root), I.month);
    txt($("[data-f=cyear]", root), I.year);
    txt($("[data-f=term]", root), I.term);
    var G = L.dayGod(Lu.m, I.dayChi); txt($("[data-f=god]", root), G.name + (G.good ? " · hoàng đạo" : " · hắc đạo"));
    txt($("[data-f=say]", root), "“" + SAYINGS[I.jd % SAYINGS.length] + "”");
    return I;
  }
  function renderTruc(root, I) {
    if (!root) return;
    txt($("[data-f=truc]", root), "Trực " + L.TRUC[I.truc]);
    chips($("[data-f=good]", root), TRUC_DO[I.truc]);
    chips($("[data-f=bad]", root), TRUC_AVOID[I.truc]);
  }
  function renderHours(ul, I, isToday) {
    if (!ul) return;
    var now = nowVN(), cur = L.hourIndex(now.h);
    ul.innerHTML = "";
    for (var j = 0; j < 12; j++) {
      var li = document.createElement("li"), g = I.hd[j] === "1";
      li.className = (g ? "hd" : "") + (isToday && j === cur ? " now" : "");
      var b = document.createElement("b"); b.textContent = (isToday && j === cur ? "▸ " : "") + L.hourName(I.dayCan, j); if (isToday && j === cur) li.title = "Giờ hiện tại";
      var t = document.createElement("time"); t.textContent = L.hourRange(j);
      var e = document.createElement("em"); e.textContent = g ? "Hoàng đạo" : "Hắc đạo";
      li.appendChild(b); li.appendChild(t); li.appendChild(e); ul.appendChild(li);
    }
  }
  function goodHoursText(I) { return L.goodHours(I.dayChi).map(function (h) { return L.hourName(I.dayCan, h) + " (" + L.hourRange(h) + ")"; }); }

  /* ---------- Trang chủ: lịch âm hôm nay ---------- */
  function initToday() {
    var root = $("#today"); if (!root) return;
    var today = nowVN(), sel = { y: today.y, m: today.m, d: today.d };
    function draw() {
      var I = renderSheet(root, sel), isToday = same(sel, today);
      renderTruc($("#truc"), I);
      chips($("#hd-chips"), goodHoursText(I));
      renderHours($("#hours"), I, isToday);
      txt($("#sel-label"), isToday ? "hôm nay" : "ngày " + sel.d + "/" + sel.m + "/" + sel.y);
      $$("[data-sel-label]").forEach(function (el) { el.textContent = isToday ? "hôm nay" : "ngày " + sel.d + "/" + sel.m; });
      var bt = $("#btn-today"); if (bt) bt.hidden = isToday;
      var ans = $("#ans-today");
      if (ans) ans.textContent = "Hôm nay " + L.WD[L.dayInfo(today.d, today.m, today.y).dow].toLowerCase() + ", ngày " + today.d + "/" + today.m + "/" + today.y + " dương lịch, tức ngày " + L.dayInfo(today.d, today.m, today.y).lunar.d + " tháng " + L.LM[L.dayInfo(today.d, today.m, today.y).lunar.m] + " năm " + L.dayInfo(today.d, today.m, today.y).year + " âm lịch.";
    }
    $("#prev-day").onclick = function () { sel = shift(sel, -1); draw(); };
    $("#next-day").onclick = function () { sel = shift(sel, 1); draw(); };
    $("#btn-today").onclick = function () { sel = { y: today.y, m: today.m, d: today.d }; draw(); };
    draw();
  }

  /* ---------- Giờ hoàng đạo ---------- */
  function initHours() {
    var root = $("#gio"); if (!root) return;
    var today = nowVN(), inp = $("#gio-date");
    inp.value = today.y + "-" + two(today.m) + "-" + two(today.d);
    function draw() {
      var p = (inp.value || "").split("-"), s = p.length === 3 ? { y: +p[0], m: +p[1], d: +p[2] } : today;
      var I = L.dayInfo(s.d, s.m, s.y), isToday = same(s, today);
      txt($("#gio-title"), (isToday ? "Hôm nay " : "Ngày ") + s.d + "/" + s.m + "/" + s.y + " · ngày " + I.day + " (" + I.lunar.d + "/" + I.lunar.m + " âm lịch)");
      chips($("#gio-chips"), goodHoursText(I));
      renderHours($("#gio-hours"), I, isToday);
    }
    inp.onchange = draw; draw();
    setInterval(function () { if (same(nowVN(), today)) draw(); }, 60000);
  }

  /* ---------- Đếm ngược ---------- */
  function initCountdown() {
    $$("[data-countdown]").forEach(function (box) {
      var target = Date.parse(box.getAttribute("data-countdown")), parts = $$("b", box);
      function tick() {
        var ms = Math.max(0, target - Date.now()), s = Math.floor(ms / 1000);
        var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
        parts.forEach(function (b, i) { b.textContent = i === 0 ? v[0] : two(v[i]); });
      }
      tick(); setInterval(tick, 1000);
    });
    var dl = $("[data-days-left]");
    if (dl) { var t = nowVN(), tet = dl.getAttribute("data-days-left").split("-"); dl.textContent = L.jdFromDate(+tet[2], +tet[1], +tet[0]) - L.jdFromDate(t.d, t.m, t.y); }
  }

  /* ---------- Đổi ngày âm dương ---------- */
  function initConverter() {
    var f1 = $("#f-duong"), f2 = $("#f-am"); if (!f1) return;
    var t = nowVN();
    $("#d-date").value = t.y + "-" + two(t.m) + "-" + two(t.d);
    var tl = L.solar2lunar(t.d, t.m, t.y);
    $("#a-d").value = tl.d; $("#a-m").value = tl.m; $("#a-y").value = tl.y;
    function d2a(e) {
      if (e) e.preventDefault();
      var p = ($("#d-date").value || "").split("-"), out = $("#r-duong");
      if (p.length !== 3) { out.className = "result err"; out.textContent = "Chọn một ngày dương lịch."; return; }
      var y = +p[0], m = +p[1], d = +p[2], I = L.dayInfo(d, m, y), Lu = I.lunar, f = L.festivals(d, m, y, Lu);
      out.className = "result";
      out.innerHTML = "";
      var b = document.createElement("b"); b.textContent = "Ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year;
      out.appendChild(b);
      out.appendChild(document.createElement("br"));
      out.appendChild(document.createTextNode(L.WD[I.dow] + ", " + d + "/" + m + "/" + y + " dương lịch · ngày " + I.day + ", tháng " + I.month + " · tiết " + I.term + (f.length ? " · " + f.join(", ") : "")));
    }
    function a2d(e) {
      if (e) e.preventDefault();
      var d = +$("#a-d").value, m = +$("#a-m").value, y = +$("#a-y").value, leap = $("#a-leap").checked, out = $("#r-am");
      if (!(d >= 1 && d <= 30 && m >= 1 && m <= 12 && y >= 1900 && y <= 2199)) { out.className = "result err"; out.textContent = "Nhập ngày 1–30, tháng 1–12 và năm từ 1900 đến 2199."; return; }
      var r = L.lunar2solar(d, m, y, leap ? 1 : 0);
      if (!r) {
        out.className = "result err";
        var lm = L.leapMonthOf(y);
        out.textContent = leap ? ("Năm " + y + " âm lịch " + (lm ? "chỉ nhuận tháng " + lm + "." : "không có tháng nhuận.")) : ("Tháng " + m + " năm " + y + " âm lịch chỉ có 29 ngày.");
        return;
      }
      var I = L.dayInfo(r.d, r.m, r.y);
      out.className = "result"; out.innerHTML = "";
      var b = document.createElement("b"); b.textContent = L.WD[I.dow] + ", ngày " + r.d + "/" + r.m + "/" + r.y + " dương lịch";
      out.appendChild(b); out.appendChild(document.createElement("br"));
      out.appendChild(document.createTextNode("Tức ngày " + d + " tháng " + L.LM[m] + (leap ? " (nhuận)" : "") + " năm " + I.year + " · ngày " + I.day));
    }
    f1.addEventListener("submit", d2a); f2.addEventListener("submit", a2d);
    d2a(); a2d();
  }

  /* ---------- Đánh dấu hôm nay trên lịch tháng ---------- */
  function markToday() {
    var t = nowVN(), key = t.y + "-" + t.m + "-" + t.d;
    $$("[data-ymd='" + key + "']").forEach(function (el) { el.classList.add("today"); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initToday(); initHours(); initCountdown(); initConverter(); markToday();
  });
  window.ToLich = { nowVN: nowVN, setArt: setArt };
})();
