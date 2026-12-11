/* Tờ Lịch — trang chủ: thời tiết nơi bạn ở và tranh đổi theo trời, ngày đêm; gửi ảnh tờ lịch;
   ghi việc theo ngày (lưu trong trình duyệt, thêm được vào lịch điện thoại); danh sách sắp tới.
   Cần lunar.js và app.js nạp trước. Không gửi dữ liệu gì về máy chủ Tờ Lịch. */
(function () {
  var L = window.Lunar;
  if (!L || !document.getElementById("today")) return;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k, d) { try { var v = localStorage.getItem("tl_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("tl_" + k, JSON.stringify(v)); } catch (e) {} }
  function nowVN() {
    var p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day, h: p.hour % 24 };
  }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function add(o, n) { return L.jdToDate(jdOf(o) + n); }
  function key(o) { return o.y + "-" + o.m + "-" + o.d; }
  function dowOf(o) { return (jdOf(o) + 1) % 7; }
  function lunarOf(o) { return L.solar2lunar(o.d, o.m, o.y); }
  function toast(t) {
    var el = $("#tl-toast");
    if (!el) { el = document.createElement("div"); el.id = "tl-toast"; el.className = "tl-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("on"); }, 2400);
  }

  var NOW = nowVN(), TODAY = { y: NOW.y, m: NOW.m, d: NOW.d }, sel = { y: TODAY.y, m: TODAY.m, d: TODAY.d };
  function isToday(o) { return o.y === TODAY.y && o.m === TODAY.m && o.d === TODAY.d; }

  /* ---------- ngày nghỉ lễ của công chức ---------- */
  var OFF = {};
  function markOff(y, m, d, name) { OFF[y + "-" + m + "-" + d] = name; }
  [1, 2, 3].forEach(function (d) { markOff(2027, 1, d, "Nghỉ Tết Dương lịch"); });
  [4, 5, 6, 7, 8, 9, 10].forEach(function (d) { markOff(2027, 2, d, "Nghỉ Tết Nguyên đán"); });
  [2, 3, 4, 5].forEach(function (d) { markOff(2027, 9, d, "Nghỉ lễ Quốc khánh"); });
  function offName(o) {
    var k = key(o); if (OFF[k]) return OFF[k];
    if (o.y === 2027 && (o.m === 1 && o.d <= 3 || o.m === 2 && o.d >= 4 && o.d <= 10 || o.m === 9 && o.d >= 2 && o.d <= 5)) return "";
    if (o.d === 1 && o.m === 1) return "Nghỉ Tết Dương lịch";
    if ((o.d === 30 && o.m === 4) || (o.d === 1 && o.m === 5)) return "Nghỉ lễ 30/4 và 1/5";
    if (o.d === 2 && o.m === 9) return "Nghỉ lễ Quốc khánh";
    var Lu = lunarOf(o); if (!Lu.leap && Lu.d === 10 && Lu.m === 3) return "Nghỉ Giỗ Tổ Hùng Vương";
    return "";
  }

  /* ---------- thời tiết và tranh ---------- */
  var PROV = [["Hà Nội", 21.03, 105.85], ["TP Hồ Chí Minh", 10.78, 106.70], ["Hải Phòng", 20.86, 106.68], ["Đà Nẵng", 16.05, 108.21], ["Cần Thơ", 10.03, 105.78], ["Huế", 16.46, 107.59], ["Nghệ An (Vinh)", 18.68, 105.69], ["Thanh Hóa", 19.81, 105.78], ["Quảng Ninh (Hạ Long)", 20.95, 107.08], ["Lào Cai", 22.48, 103.97], ["Điện Biên", 21.39, 103.02], ["Sơn La", 21.33, 103.91], ["Thái Nguyên", 21.59, 105.84], ["Bắc Ninh", 21.19, 106.08], ["Nam Định", 20.43, 106.18], ["Lâm Đồng (Đà Lạt)", 11.94, 108.44], ["Khánh Hòa (Nha Trang)", 12.24, 109.19], ["Đắk Lắk (Buôn Ma Thuột)", 12.67, 108.04], ["Bình Dương", 10.98, 106.65], ["Đồng Nai (Biên Hòa)", 10.95, 106.82], ["An Giang (Long Xuyên)", 10.39, 105.43], ["Cà Mau", 9.18, 105.15]];
  var ICON = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="#c98a00" stroke-width="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="#44525a" stroke-width="2"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f94" stroke-width="2"><path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f94" stroke-width="2"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="#44525a" stroke-width="2"><path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  };
  var PLACE = load("wx", null), WX = null;
  function wxKind(c) { if (c >= 51 && c <= 99) return "rain"; if (c === 3 || c === 45 || c === 48) return "cloud"; return "sun"; }
  function wxText(c) {
    if (c === 0) return "trời quang"; if (c === 1 || c === 2) return "ít mây"; if (c === 3) return "nhiều mây"; if (c === 45 || c === 48) return "sương mù";
    if (c >= 51 && c <= 57) return "mưa phùn"; if (c >= 61 && c <= 67) return c >= 65 ? "mưa to" : "mưa"; if (c >= 80 && c <= 82) return "mưa rào"; if (c >= 95) return "có dông"; return "";
  }
  /* Tranh vẽ riêng theo trời có ở một số tuần (window.TL_WX); tuần chưa có thì phủ một lớp màu lên tranh thường */
  function paintArt(kind, night) {
    var img = $("#today .sheet-art"), box = $("#art"); if (!img || !box) return;
    box.classList.remove("wx-rain", "wx-cloud", "wx-night");
    var base = (img.getAttribute("src") || "").replace(/-(rain|cloud|night)\.webp$/, ".webp"), m = /w(\d\d)\.webp$/.exec(base);
    var have = m && window.TL_WX ? window.TL_WX[+m[1]] || "" : "";
    var want = night ? "night" : kind === "rain" ? "rain" : kind === "cloud" ? "cloud" : "";
    if (want && have.indexOf(want.charAt(0)) >= 0) { var v = base.replace(/\.webp$/, "-" + want + ".webp"); if (img.getAttribute("src") !== v) img.setAttribute("src", v); return; }
    if (img.getAttribute("src") !== base) img.setAttribute("src", base);
    if (kind === "rain") box.classList.add("wx-rain"); else if (kind === "cloud") box.classList.add("wx-cloud");
    if (night) box.classList.add("wx-night");
  }
  function applyWx() {
    var line = $("#wx-line"); if (!line) return;
    line.hidden = false;
    var ic = $(".wx-ic", line), val = $(".wx-val", line), t = isToday(sel), night = t && (NOW.h >= 18 || NOW.h < 6);
    if (!WX) {
      ic.innerHTML = ICON.pin;
      val.textContent = PLACE ? "Đang tải thời tiết…" : "Xem thời tiết nơi bạn ở";
      paintArt("", night); return;
    }
    var c, temp, extra = "";
    if (t) { c = WX.code; temp = Math.round(WX.temp) + "°"; night = WX.isDay === 0; }
    else {
      var i = jdOf(sel) - jdOf(TODAY);
      if (i >= 0 && i < WX.daily.length) { c = WX.daily[i].code; temp = Math.round(WX.daily[i].min) + "–" + Math.round(WX.daily[i].max) + "°"; }
    }
    if (c === undefined) { ic.innerHTML = ICON.pin; val.textContent = WX.name + ": chưa có dự báo cho ngày này"; paintArt("", false); return; }
    var k = wxKind(c); paintArt(k, night);
    ic.innerHTML = k === "rain" ? ICON.rain : night ? ICON.moon : k === "sun" ? ICON.sun : ICON.cloud;
    if (t && WX.daily[0]) extra = ", hôm nay " + Math.round(WX.daily[0].min) + "–" + Math.round(WX.daily[0].max) + "°";
    val.textContent = WX.name + ": " + temp + ", " + wxText(c) + extra;
  }
  function fetchWx() {
    if (!PLACE) return;
    var u = "https://api.open-meteo.com/v1/forecast?latitude=" + PLACE.lat + "&longitude=" + PLACE.lon +
      "&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=Asia%2FBangkok";
    fetch(u).then(function (r) { return r.json(); }).then(function (j) {
      WX = { name: PLACE.name, temp: j.current.temperature_2m, code: j.current.weather_code, isDay: j.current.is_day,
        daily: j.daily.time.map(function (_, i) { return { code: j.daily.weather_code[i], max: j.daily.temperature_2m_max[i], min: j.daily.temperature_2m_min[i] }; }) };
      applyWx();
    }).catch(function () { var v = $("#wx-line .wx-val"); if (v) v.textContent = "Chưa tải được thời tiết, thử lại sau"; });
  }
  function setPlace(p) { PLACE = p; save("wx", p); WX = null; applyWx(); fetchWx(); }
  function wxDialog() {
    var dlg = $("#wx-dlg");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "guide"; dlg.id = "wx-dlg"; dlg.setAttribute("aria-labelledby", "wx-h");
      dlg.innerHTML = '<div class="guide-in"><div class="guide-top"><h2 id="wx-h">Thời tiết nơi bạn ở</h2><button class="guide-x" type="button" data-x aria-label="Đóng">×</button></div>' +
        '<p><button class="btn solid wide" type="button" data-geo>Dùng vị trí của tôi</button></p>' +
        '<p class="lab">Hoặc chọn tỉnh, thành phố</p><select class="prov" data-prov aria-label="Chọn tỉnh, thành phố"><option value="">Chọn tỉnh, thành phố</option>' +
        PROV.map(function (p, i) { return '<option value="' + i + '">' + p[0] + "</option>"; }).join("") + "</select>" +
        '<p class="note">Vị trí gần đúng chỉ được gửi tới dịch vụ thời tiết Open-Meteo để lấy dự báo. Tờ Lịch không nhận và không lưu vị trí của bạn.</p>' +
        '<p data-clear-wrap hidden><button class="lnk" type="button" data-clear>Tắt thời tiết</button></p></div>';
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) {
        if (e.target === dlg || e.target.closest("[data-x]")) close();
        else if (e.target.closest("[data-geo]")) geo();
        else if (e.target.closest("[data-clear]")) { PLACE = null; WX = null; save("wx", null); close(); applyWx(); }
      });
      $("[data-prov]", dlg).onchange = function () { var p = PROV[+this.value]; if (!p) return; close(); setPlace({ lat: p[1], lon: p[2], name: p[0] }); };
    }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
    function geo() {
      if (!navigator.geolocation) { toast("Máy không cho lấy vị trí, bạn chọn tỉnh nhé"); return; }
      var b = $("[data-geo]", dlg); b.textContent = "Đang lấy vị trí…";
      navigator.geolocation.getCurrentPosition(function (p) {
        b.textContent = "Dùng vị trí của tôi"; close();
        setPlace({ lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), name: "Nơi bạn ở" });
      }, function () { b.textContent = "Dùng vị trí của tôi"; toast("Chưa có quyền vị trí, bạn chọn tỉnh nhé"); }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 3600000 });
    }
    $("[data-clear-wrap]", dlg).hidden = !PLACE;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }

  /* ---------- gửi ảnh tờ lịch: dùng hộp chia sẻ của máy, không cần đăng nhập ---------- */
  function wrapText(c, text, x, y, maxW, lh) {
    var words = text.split(" "), line = "";
    for (var i = 0; i < words.length; i++) { var t = line ? line + " " + words[i] : words[i]; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); line = words[i]; y += lh; } else line = t; }
    if (line) c.fillText(line, x, y); return y + lh;
  }
  function makeCard(cb) {
    var I = L.dayInfo(sel.d, sel.m, sel.y), Lu = I.lunar, W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), img = new Image();
    img.onload = img.onerror = function () {
      c.fillStyle = "#fffdf7"; c.fillRect(0, 0, W, H);
      var ah = 460;
      if (img.naturalWidth) { var r = Math.max(W / img.naturalWidth, ah / img.naturalHeight), iw = img.naturalWidth * r, ih = img.naturalHeight * r; c.drawImage(img, (W - iw) / 2, (ah - ih) / 2, iw, ih); }
      c.fillStyle = "#c8202c"; c.fillRect(0, ah, W, 10);
      c.textAlign = "center"; c.fillStyle = "#1b2328"; c.font = "700 52px 'Be Vietnam Pro', sans-serif"; c.fillText(L.WD[I.dow] + ", tháng " + sel.m + "/" + sel.y, W / 2, ah + 90);
      c.fillStyle = "#c8202c"; c.font = "700 300px Lora, Georgia, serif"; c.fillText(String(sel.d), W / 2, ah + 390);
      c.fillStyle = "#1c3f94"; c.font = "700 64px Lora, Georgia, serif"; c.fillText("Âm lịch " + Lu.d + "/" + Lu.m + (Lu.leap ? " nhuận" : ""), W / 2, ah + 490);
      c.fillStyle = "#44525a"; c.font = "500 42px 'Be Vietnam Pro', sans-serif"; c.fillText("Ngày " + I.day + ", năm " + I.year, W / 2, ah + 555);
      var f = L.festivals(sel.d, sel.m, sel.y, Lu).concat(offName(sel) ? [offName(sel)] : []);
      var y = ah + 630; c.font = "600 40px 'Be Vietnam Pro', sans-serif";
      if (f.length) { c.fillStyle = "#c8202c"; y = wrapText(c, f.join(", "), W / 2, y, W - 160, 52); }
      c.fillStyle = "#1b2328"; wrapText(c, "Giờ tốt: " + L.goodHoursShort(I.dayChi).replace(/\u2060/g, ""), W / 2, y, W - 160, 52);
      c.fillStyle = "#c8202c"; c.fillRect(0, H - 90, W, 90); c.fillStyle = "#fff"; c.font = "700 40px 'Be Vietnam Pro', sans-serif"; c.fillText("Tờ Lịch · tolichvannien.com", W / 2, H - 32);
      cv.toBlob(function (b) { cb(b); }, "image/png");
    };
    img.src = ($("#today .sheet-art") || {}).src || "";
  }
  function showCard(blob, name) {
    var url = URL.createObjectURL(blob), o = document.createElement("div");
    o.className = "card-view"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Ảnh tờ lịch để gửi");
    o.innerHTML = '<img alt="Ảnh tờ lịch"><p>Nhấn giữ vào ảnh để lưu, hoặc tải ảnh về rồi gửi qua Zalo, Facebook, Instagram.</p><div><a class="btn solid" download></a><button class="btn" type="button">Đóng</button></div>';
    $("img", o).src = url; var a = $("a", o); a.href = url; a.setAttribute("download", name); a.textContent = "Tải ảnh";
    function close() { o.remove(); URL.revokeObjectURL(url); }
    $("button", o).onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
    document.body.appendChild(o); a.focus();
  }
  function shareDay(btn) {
    var Lu = lunarOf(sel), text = L.WD[dowOf(sel)] + " " + sel.d + "/" + sel.m + "/" + sel.y + ", âm lịch " + Lu.d + "/" + Lu.m + ". Xem lịch âm: https://tolichvannien.com";
    var old = btn.textContent; btn.textContent = "Đang tạo ảnh…"; btn.disabled = true;
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      makeCard(function (blob) {
        btn.textContent = old; btn.disabled = false;
        if (!blob) { toast("Chưa tạo được ảnh, thử lại nhé"); return; }
        var name = "to-lich-" + sel.d + "-" + sel.m + "-" + sel.y + ".png", file = new File([blob], name, { type: "image/png" });
        function fallback(e) { if (e && e.name === "AbortError") return; showCard(blob, name); }
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text }).catch(fallback); return; } } catch (e) {}
        fallback();
      });
    });
  }

  /* ---------- việc của bạn: lưu trong trình duyệt ---------- */
  var TASKS = load("tasks", []);
  var REP = { none: "Một lần", lm: "Hằng tháng theo âm", ly: "Hằng năm theo âm", sy: "Hằng năm theo dương" };
  function repText(t) { return t.rep === "ly" ? "Hằng năm, ngày " + t.ld + "/" + t.lm + " âm" : t.rep === "lm" ? "Hằng tháng, ngày " + t.ld + " âm" : t.rep === "sy" ? "Hằng năm, ngày " + t.sd + "/" + t.sm : "Một lần"; }
  function lastDay(Lu) { return Lu.d === 29 && L.monthLength(Lu.m, Lu.y, Lu.leap) === 29; }
  function occurs(t, o, Lu) {
    var j = jdOf(o); if (j < t.jd) return false;
    if (t.rep === "none") return j === t.jd;
    if (t.rep === "sy") return o.d === t.sd && o.m === t.sm;
    var dayOk = Lu.d === t.ld || (t.ld === 30 && lastDay(Lu));
    if (t.rep === "lm") return dayOk;
    if (t.rep === "ly") return !Lu.leap && Lu.m === t.lm && dayOk;
    return false;
  }
  function tasksOn(o, Lu) { Lu = Lu || lunarOf(o); return TASKS.filter(function (t) { return occurs(t, o, Lu); }); }
  function isDone(t, o) { return !!(t.done && t.done[key(o)]); }
  function selLabel() { return isToday(sel) ? "hôm nay" : "ngày " + sel.d + "/" + sel.m; }
  function renderTasks() {
    var box = $("#mytasks"); if (!box) return;
    var Lu = lunarOf(sel), list = tasksOn(sel, Lu);
    $("[data-tasks-day]", box).textContent = selLabel();
    var lm = $("[data-rep] option[value=lm]", box), ly = $("[data-rep] option[value=ly]", box);
    if (lm) lm.textContent = "Hằng tháng, ngày " + Lu.d + " âm";
    if (ly) ly.textContent = "Hằng năm, ngày " + Lu.d + "/" + Lu.m + " âm";
    var ul = $("[data-task-list]", box);
    ul.innerHTML = list.length ? list.map(function (t) {
      var done = isDone(t, sel);
      return '<li class="' + (done ? "done" : "") + '"><input type="checkbox" data-id="' + t.id + '"' + (done ? " checked" : "") + ' aria-label="Đánh dấu đã xong">' +
        '<span class="t"><b>' + esc(t.text) + '</b><span class="meta">' + repText(t) + "</span></span>" +
        '<button class="lnk" type="button" data-ics="' + t.id + '">Thêm vào lịch điện thoại</button><button class="lnk muted" type="button" data-del="' + t.id + '">Xoá</button></li>';
    }).join("") : '<li class="empty">Chưa có việc nào cho ' + selLabel() + ".</li>";
  }
  function addTask(text, rep) {
    var Lu = lunarOf(sel);
    var t = { id: Date.now().toString(36), text: text, rep: rep, jd: jdOf(sel), sd: sel.d, sm: sel.m, ld: Lu.d, lm: Lu.m };
    TASKS.push(t); save("tasks", TASKS); renderTasks(); renderUpcoming();
    return t;
  }
  /* Tệp .ics: điện thoại tự nhắc lúc 7 giờ sáng, không cần cấp quyền cho trang web */
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(o) { return o.y + two(o.m) + two(o.d); }
  function icsText(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function occurrences(t, max) {
    var out = [], o = L.jdToDate(Math.max(t.jd, jdOf(TODAY))), limit = t.rep === "lm" ? 36 : 12;
    if (t.rep === "none") return [L.jdToDate(t.jd)];
    for (var i = 0; i < 366 * 12 && out.length < Math.min(max, limit); i++, o = add(o, 1)) { if (occurs(t, o, lunarOf(o))) out.push(o); }
    return out;
  }
  function downloadIcs(t) {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), ev = [];
    var dates = t.rep === "sy" ? [L.jdToDate(Math.max(t.jd, jdOf(TODAY)))] : occurrences(t, 36);
    dates.forEach(function (o, i) {
      var Lu = lunarOf(o), next = add(o, 1);
      ev.push("BEGIN:VEVENT", "UID:" + t.id + "-" + i + "@tolichvannien.com", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(o), "DTEND;VALUE=DATE:" + ymd(next),
        "SUMMARY:" + icsText(t.text), "DESCRIPTION:" + icsText("Âm lịch " + Lu.d + "/" + Lu.m + (Lu.leap ? " nhuận" : "") + ". Ghi từ tolichvannien.com"));
      if (t.rep === "sy") ev.push("RRULE:FREQ=YEARLY");
      ev.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsText(t.text), "TRIGGER:PT7H", "END:VALARM", "END:VEVENT");
    });
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//To Lich//tolichvannien.com//VI", "CALSCALE:GREGORIAN"].concat(ev, ["END:VCALENDAR"]).join("\r\n");
    var url = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = "to-lich-" + t.id + ".ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast(dates.length > 1 && t.rep !== "sy" ? "Đã tạo " + dates.length + " lần nhắc, mở tệp để thêm vào lịch" : "Mở tệp vừa tải để thêm vào lịch điện thoại");
  }
  function initTasks() {
    var box = $("#mytasks"); if (!box) return;
    $("form", box).addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = $("[data-text]", box), text = inp.value.trim(); if (!text) { inp.focus(); return; }
      addTask(text.slice(0, 120), $("[data-rep]", box).value); inp.value = ""; $("[data-rep]", box).value = "none"; toast("Đã ghi việc cho " + selLabel());
    });
    $("[data-task-list]", box).addEventListener("click", function (e) {
      var c = e.target.closest("input[type=checkbox]"), d = e.target.closest("[data-del]"), ic = e.target.closest("[data-ics]");
      function find(id) { for (var i = 0; i < TASKS.length; i++) if (TASKS[i].id === id) return TASKS[i]; }
      if (ic) { downloadIcs(find(ic.getAttribute("data-ics"))); return; }
      if (c) { var t = find(c.getAttribute("data-id")); t.done = t.done || {}; if (c.checked) t.done[key(sel)] = 1; else delete t.done[key(sel)]; save("tasks", TASKS); renderTasks(); renderUpcoming(); return; }
      if (d) {
        var t2 = find(d.getAttribute("data-del"));
        if (t2.rep !== "none" && !confirmDel(t2)) return;
        TASKS = TASKS.filter(function (x) { return x !== t2; }); save("tasks", TASKS); renderTasks(); renderUpcoming(); toast("Đã xoá");
      }
    });
  }
  function confirmDel(t) { return window.confirm('Xoá "' + t.text + '"? Việc này lặp lại, xoá là mất tất cả các lần.'); }

  /* ---------- sắp tới: việc của bạn, rằm, mùng 1, ngày lễ ---------- */
  function upcoming(days, max) {
    var out = [], o = { y: TODAY.y, m: TODAY.m, d: TODAY.d };
    for (var i = 0; i < days && out.length < max; i++, o = add(o, 1)) {
      var Lu = lunarOf(o), mine = tasksOn(o, Lu).filter(function (t) { return !isDone(t, o); });
      mine.forEach(function (t) { out.push({ o: o, i: i, name: t.text, mine: true }); });
      var f = L.festivals(o.d, o.m, o.y, Lu), extra = [];
      if (Lu.d === 1 && !(Lu.m === 1 && !Lu.leap)) extra.push("Mùng 1 tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : ""));
      if (Lu.d === 15) extra.push("Rằm tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : ""));
      f.forEach(function (x) { if (extra.indexOf(x) < 0 && !/^Rằm|^Mùng 1 tháng/.test(x)) extra.push(x); });
      var off = offName(o);
      if (off && (i === 0 || !offName(add(o, -1)))) { extra = extra.filter(function (x) { return off.indexOf(x) < 0; }); extra.push(off); }
      extra.forEach(function (x) { out.push({ o: o, i: i, name: x }); });
    }
    return out.slice(0, max);
  }
  function renderUpcoming() {
    var ul = $("#upcoming [data-up-list]"); if (!ul) return;
    var up = upcoming(75, 7);
    ul.innerHTML = up.map(function (u) {
      var Lu = lunarOf(u.o), when = u.i === 0 ? "Hôm nay" : u.i === 1 ? "Ngày mai" : "Còn " + u.i + " ngày";
      return '<li class="' + (u.mine ? "mine" : "") + '"><span class="t"><b>' + esc(u.name) + '</b><span class="meta">' + L.WD[dowOf(u.o)] + " " + u.o.d + "/" + u.o.m + ", âm " + Lu.d + "/" + Lu.m + '</span></span><span class="when">' + when + "</span></li>";
    }).join("");
    /* chỉ hiện 4 mốc gần nhất, còn lại bấm Xem thêm */
    var more = $("#upcoming [data-up-more]");
    if (more) {
      more.hidden = !ul.classList.contains("short") || up.length <= 4;
      more.onclick = function () { ul.classList.remove("short"); more.hidden = true; };
    }
  }

  /* ---------- nối với tờ lịch của app.js ---------- */
  document.addEventListener("tl:day", function (e) {
    var o = e.detail; sel = { y: o.y, m: o.m, d: o.d };
    applyWx(); renderTasks();
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("#wx-line")) wxDialog();
    var sb = e.target.closest("[data-card]"); if (sb) shareDay(sb);
  });
  initTasks(); renderTasks(); renderUpcoming(); applyWx(); fetchWx();
  /* giữ ngày, giờ và trời đúng khi để trang mở lâu */
  setInterval(function () {
    var n = nowVN(), dayChanged = n.d !== TODAY.d || n.m !== TODAY.m || n.y !== TODAY.y, hourChanged = n.h !== NOW.h;
    NOW = n; if (dayChanged) { TODAY = { y: n.y, m: n.m, d: n.d }; renderUpcoming(); }
    if (hourChanged) { applyWx(); if (PLACE) fetchWx(); }
  }, 60000);
})();
