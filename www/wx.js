/* Tờ Lịch Vạn Niên — thời tiết, tranh theo trời và ngày đêm, gửi ảnh tờ lịch. Cần lunar.js nạp trước. */
(function () {
  "use strict";
  var L = window.Lunar;
  window.TL_WX = {"50": "rcn", "1": "rnc", "3": "rnc", "51": "nrc", "6": "ncr", "2": "cnr", "49": "cnr", "48": "rcn", "0": "ncr"};
  function $(s, r) { return (r || document).querySelector(s); }
  function load(k, d) { try { var v = localStorage.getItem("tl_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("tl_" + k, JSON.stringify(v)); } catch (e) {} }
  function nowVN() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours() }; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function dowOf(o) { return (jdOf(o) + 1) % 7; }
  function lunarOf(o) { return L.solar2lunar(o.d, o.m, o.y); }
  function toast(t) { if (window.SoTay) window.SoTay.toast(t); }
  /* Plugin vị trí của máy (chỉ có khi chạy trong app iPhone) */
  var GEO;
  function nativeGeo() {
    if (GEO !== undefined) return GEO;
    var Cap = window.Capacitor; GEO = null;
    if (Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.registerPlugin && (!Cap.isPluginAvailable || Cap.isPluginAvailable("Geolocation"))) {
      try { GEO = Cap.registerPlugin("Geolocation"); } catch (e) { GEO = null; }
    }
    return GEO;
  }
  var NOW = nowVN(), TODAY = { y: NOW.y, m: NOW.m, d: NOW.d }, sel = { y: TODAY.y, m: TODAY.m, d: TODAY.d };
  function isToday(o) { return o.y === TODAY.y && o.m === TODAY.m && o.d === TODAY.d; }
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
    var img = $("#art"), box = $("#art-box"); if (!img || !box) return;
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
        '<p class="note">Chỉ cần vị trí gần đúng để lấy dự báo thời tiết, Tờ Lịch không lưu lại. Không muốn cho phép thì chọn tỉnh bên dưới.</p>' +
        '<p><button class="btn solid wide" type="button" data-geo>Dùng vị trí của tôi</button></p>' +
        '<p class="lab">Hoặc chọn tỉnh, thành phố</p><select class="prov" data-prov aria-label="Chọn tỉnh, thành phố"><option value="">Chọn tỉnh, thành phố</option>' +
        PROV.map(function (p, i) { return '<option value="' + i + '">' + p[0] + "</option>"; }).join("") + "</select>" +
        '<p class="note">Vị trí chỉ được gửi tới dịch vụ thời tiết Open-Meteo. Muốn tắt: Cài đặt máy › Ứng dụng › Tờ Lịch › Quyền › Vị trí.</p>' +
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
      var b = $("[data-geo]", dlg), G = nativeGeo();
      function ok(p) {
        b.textContent = "Dùng vị trí của tôi"; close();
        var la = +p.coords.latitude.toFixed(2), lo = +p.coords.longitude.toFixed(2), best = null, bd = 1e9;
        /* Gọi tên theo tỉnh gần nhất (trong khoảng ~150 km), xa hơn thì ghi "Nơi bạn ở" */
        PROV.forEach(function (v) { var d = (v[1] - la) * (v[1] - la) + (v[2] - lo) * (v[2] - lo); if (d < bd) { bd = d; best = v[0]; } });
        setPlace({ lat: la, lon: lo, name: bd < 1.9 ? best : "Nơi bạn ở" });
      }
      var denied = false;
      function fail() { b.textContent = "Dùng vị trí của tôi"; toast(denied ? "Bạn đã tắt quyền vị trí cho Tờ Lịch. Bạn chọn tỉnh bên dưới, hoặc bật lại trong Cài đặt của máy" : "Chưa lấy được vị trí, bạn chọn tỉnh bên dưới nhé"); }
      var opt = { enableHighAccuracy: false, timeout: 9000, maximumAge: 3600000 };
      if (G) {
        /* Trong app: hỏi quyền bằng hộp của iPhone (có tên app), không dùng hộp của trình duyệt ghi "localhost" */
        b.textContent = "Đang lấy vị trí…";
        /* Android 12 trở lên chỉ xin vị trí gần đúng; máy cũ hơn chỉ có một quyền vị trí chung */
        var pk = +((/Android (\d+)/.exec(navigator.userAgent) || [])[1] || 0) >= 12 ? "coarseLocation" : "location";
        var has = function (s) { return !!s && (s.location === "granted" || s.coarseLocation === "granted"); };
        G.checkPermissions().then(function (s) {
          if (has(s)) return s;
          if (s && s[pk] === "denied") { denied = true; throw new Error("denied"); }
          return G.requestPermissions({ permissions: [pk] });
        }).then(function (s) {
          if (!has(s)) { denied = !!s && s[pk] === "denied"; throw new Error("denied"); }
          return G.getCurrentPosition(opt);
        }).then(ok, fail);
        return;
      }
      if (!navigator.geolocation) { toast("Máy không cho lấy vị trí, bạn chọn tỉnh nhé"); return; }
      b.textContent = "Đang lấy vị trí…";
      navigator.geolocation.getCurrentPosition(ok, fail, opt);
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
      var f = L.festivals(sel.d, sel.m, sel.y, Lu);
      var y = ah + 630; c.font = "600 40px 'Be Vietnam Pro', sans-serif";
      if (f.length) { c.fillStyle = "#c8202c"; y = wrapText(c, f.join(", "), W / 2, y, W - 160, 52); }
      c.fillStyle = "#1b2328"; wrapText(c, "Giờ tốt: " + L.goodHoursShort(I.dayChi).replace(/\u2060/g, ""), W / 2, y, W - 160, 52);
      c.fillStyle = "#c8202c"; c.fillRect(0, H - 90, W, 90); c.fillStyle = "#fff"; c.font = "700 40px 'Be Vietnam Pro', sans-serif"; c.fillText("Tờ Lịch · tolichvannien.com", W / 2, H - 32);
      cv.toBlob(function (b) { cb(b); }, "image/png");
    };
    img.src = ($("#art") || {}).src || "";
  }
  function showCard(blob, name) {
    var url = URL.createObjectURL(blob), o = document.createElement("div");
    o.className = "card-view"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Ảnh tờ lịch để gửi");
    o.innerHTML = '<img alt="Ảnh tờ lịch"><p>Nhấn giữ vào ảnh để lưu rồi gửi qua Zalo, Facebook, Instagram.</p><div><a class="btn solid" download></a><button class="btn" type="button">Đóng</button></div>';
    $("img", o).src = url; var a = $("a", o); a.href = url; a.setAttribute("download", name); a.textContent = "Tải ảnh";
    function close() { o.remove(); URL.revokeObjectURL(url); }
    $("button", o).onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
    document.body.appendChild(o); a.focus();
  }
  var FSP, SHP;
  function shareDay(btn) {
    var Lu = lunarOf(sel), text = L.WD[dowOf(sel)] + " " + sel.d + "/" + sel.m + "/" + sel.y + ", âm lịch " + Lu.d + "/" + Lu.m + ". Xem lịch âm: https://tolichvannien.com";
    btn.disabled = true;
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      makeCard(function (blob) {
        btn.disabled = false;
        if (!blob) { toast("Chưa tạo được ảnh, thử lại nhé"); return; }
        var name = "to-lich-" + sel.d + "-" + sel.m + "-" + sel.y + ".png", file = new File([blob], name, { type: "image/png" });
        function fallback(e) { if (e && e.name === "AbortError") return; showCard(blob, name); }
        /* Trong app Android: WebView không có navigator.share, nên ghi ảnh vào bộ nhớ tạm rồi mở bảng chia sẻ của máy */
        var Cap = window.Capacitor;
        if (Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.isPluginAvailable && Cap.isPluginAvailable("Share") && Cap.isPluginAvailable("Filesystem")) {
          var rd = new FileReader();
          rd.onerror = function () { showCard(blob, name); };
          rd.onload = function () {
            FSP = FSP || Cap.registerPlugin("Filesystem"); SHP = SHP || Cap.registerPlugin("Share");
            FSP.writeFile({ path: name, data: String(rd.result).split(",")[1], directory: "CACHE" })
              .then(function (r) { return SHP.share({ text: text, files: [r.uri], dialogTitle: "Gửi tờ lịch" }); })
              .catch(function (e) { if (!/cancel/i.test(String((e && e.message) || e))) showCard(blob, name); });
          };
          rd.readAsDataURL(blob);
          return;
        }
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text }).catch(fallback); return; } } catch (e) {}
        fallback();
      });
    });
  }

  document.addEventListener("tl:day", function (e) { var o = e.detail; sel = { y: o.y, m: o.m, d: o.d }; applyWx(); });
  document.addEventListener("click", function (e) {
    if (e.target.closest("#wx-line")) wxDialog();
    var sb = e.target.closest("#btn-share"); if (sb) shareDay(sb);
  });
  applyWx(); fetchWx();
  function refresh() {
    var n = nowVN(), dayChanged = n.d !== TODAY.d || n.m !== TODAY.m || n.y !== TODAY.y, hourChanged = n.h !== NOW.h;
    NOW = n; if (dayChanged) TODAY = { y: n.y, m: n.m, d: n.d };
    if (hourChanged || dayChanged) { applyWx(); if (PLACE) fetchWx(); }
  }
  setInterval(refresh, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  window.TLWx = { closeDialog: function () { var d = $("#wx-dlg"); if (d && d.open) { d.close(); return true; } var c = $(".card-view"); if (c) { c.remove(); return true; } return false; } };
})();
