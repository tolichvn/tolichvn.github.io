/* Tờ Lịch — tạo ảnh tờ lịch hằng ngày để đăng mạng xã hội (vẽ trên canvas, tải về PNG). */
(function () {
  "use strict";
  var L = window.Lunar;
  var SAYINGS = ["Có công mài sắt, có ngày nên kim.", "Ăn quả nhớ kẻ trồng cây.", "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.", "Đi một ngày đàng, học một sàng khôn.", "Uống nước nhớ nguồn.", "Thua keo này, bày keo khác.", "Có chí thì nên.", "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.", "Gần mực thì đen, gần đèn thì rạng.", "Tốt gỗ hơn tốt nước sơn.", "Kiến tha lâu cũng đầy tổ.", "Chớ thấy sóng cả mà ngã tay chèo.", "Một nghề cho chín còn hơn chín nghề.", "Thương người như thể thương thân.", "Học thầy không tày học bạn.", "Năng nhặt chặt bị.", "Muốn biết phải hỏi, muốn giỏi phải học.", "Lá lành đùm lá rách."];
  var SEASON = ["xuan", "ha", "thu", "dong"];
  var C = { paper: "#fffdf7", line: "#ddd9cc", text: "#1b2328", muted: "#5a676b", ink: "#1c3f94", red: "#c8202c", green: "#0b7a4c", gold: "#e3a712" };
  var DISPLAY = '"Big Shoulders Display", "Arial Narrow", Impact, sans-serif', BODY = '"Be Vietnam Pro", system-ui, sans-serif', SERIF = '"Noto Serif", "Times New Roman", serif';
  var cv = document.getElementById("cv"), ctx = cv.getContext("2d"), inp = document.getElementById("ad"), dl = document.getElementById("dl"), cap = document.getElementById("cap");
  var state = null, size = "post", imgCache = {};

  function nowVN() { var t = new Date(Date.now() + 7 * 3600e3); return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() }; }
  function seasonOf(m) { return m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3; }
  function artSrc(s) {
    var base = window.TL_ART || "assets/art/", w = Math.min(51, Math.floor((L.jdFromDate(s.d, s.m, s.y) - L.jdFromDate(1, 1, s.y)) / 7));
    if ((window.TL_WEEKS || []).indexOf(w) >= 0) return base + "w" + (w < 10 ? "0" : "") + w + ".webp";
    return base + SEASON[seasonOf(s.m)] + ".webp";
  }
  function loadImg(src) {
    if (imgCache[src]) return imgCache[src];
    imgCache[src] = new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
    return imgCache[src];
  }
  function ink(dow, fest) { return dow === 0 || fest ? C.red : dow === 6 ? C.green : C.ink; }
  function text(t, x, y, font, color, align, spacing) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || "center"; ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = (spacing || 0) + "px";
    ctx.fillText(t, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
  function wrap(t, maxW, font) {
    ctx.font = font; var words = t.split(" "), lines = [], cur = "";
    words.forEach(function (w) { var test = cur ? cur + " " + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; });
    if (cur) lines.push(cur); return lines;
  }
  function rrect(x, y, w, h, r, fill) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  function daysToTet(s) {
    var today = L.jdFromDate(s.d, s.m, s.y), y = s.y;
    for (var k = 0; k < 2; k++) { var t = L.tetOf(y + k), jt = L.jdFromDate(t.d, t.m, t.y); if (jt >= today) return { n: jt - today, year: y + k }; }
    return null;
  }

  function draw() {
    var s = state, W = 1080, tall = size === "story", H = tall ? 1920 : 1350;
    cv.width = W; cv.height = H;
    var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, fest = L.festivals(s.d, s.m, s.y, Lu), G = L.dayGod(Lu.m, I.dayChi), col = ink(I.dow, fest.length);
    var K = tall ? { top: 60, art: 430, gMonth: 88, fMonth: 58, big: 320, gBig: 285, fWd: 64, gWd: 84, gDiv: 40, fLd: 150, gInfo: 52, chipH: 92, chipRows: 2, gHours: 62, foot: 110 }
                 : { top: 36, art: 360, gMonth: 66, fMonth: 46, big: 220, gBig: 200, fWd: 50, gWd: 62, gDiv: 26, fLd: 108, gInfo: 40, chipH: 74, chipRows: 1, gHours: 52, foot: 90 };
    return loadImg(artSrc(s)).then(function (im) {
      ctx.fillStyle = "#d8e6df"; ctx.fillRect(0, 0, W, H);
      var pad = 40, top = K.top, pw = W - pad * 2, ph = H - top * 2;
      rrect(pad, top, pw, ph, 28, C.paper);
      ctx.save(); ctx.beginPath(); ctx.moveTo(pad + 28, top); ctx.lineTo(pad + pw - 28, top); ctx.arcTo(pad + pw, top, pad + pw, top + 28, 28); ctx.lineTo(pad + pw, top + 34); ctx.lineTo(pad, top + 34); ctx.lineTo(pad, top + 28); ctx.arcTo(pad, top, pad + 28, top, 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
      [W / 2 - 110, W / 2 + 110].forEach(function (x) { ctx.beginPath(); ctx.arc(x, top + 17, 9, 0, 7); ctx.fillStyle = "#f3f1e8"; ctx.fill(); });
      var ay = top + 34, ah = K.art;
      if (im) { var r = Math.max(pw / im.width, ah / im.height), sw = pw / r, sh = ah / r; ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, pad, ay, pw, ah); }
      var y = ay + ah + K.gMonth;
      text(("Tháng " + s.m + " · " + s.y).toUpperCase(), W / 2, y, "800 " + K.fMonth + "px " + DISPLAY, col, "center", 8);
      y += K.gBig;
      text(String(s.d), W / 2, y, "900 " + K.big + "px " + DISPLAY, col);
      y += K.gWd;
      text(L.WD[I.dow].toUpperCase() + (fest.length ? " · " + fest[0].toUpperCase() : ""), W / 2, y, "800 " + K.fWd + "px " + DISPLAY, col, "center", 8);
      y += K.gDiv;
      ctx.fillStyle = C.line; ctx.fillRect(pad + 50, y, pw - 100, 3);
      // âm lịch: trái số lớn, phải can chi
      var y0 = y + K.gInfo + 6, lx = pad + 70, rx = W / 2 + 10;
      text("ÂM LỊCH", lx, y0, "700 26px " + BODY, C.muted, "left", 4);
      text(String(Lu.d), lx, y0 + K.fLd * 0.92, "900 " + K.fLd + "px " + DISPLAY, C.text, "left");
      text("Tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : ""), lx, y0 + K.fLd * 0.92 + 42, "600 32px " + BODY, C.text, "left");
      var iy = y0 - 4;
      [["Ngày", I.day], ["Tháng", I.month], ["Năm", I.year], ["Tiết", I.term]].forEach(function (p, i) { if (i) iy += K.gInfo; text(p[0], rx, iy, "500 30px " + BODY, C.muted, "left"); text(p[1], rx + 112, iy, "700 32px " + BODY, C.text, "left"); });
      iy += K.gInfo + 4;
      text(G.name + (G.good ? " · Hoàng đạo" : " · Hắc đạo"), rx, iy, "700 30px " + BODY, G.good ? C.green : C.red, "left");
      y = Math.max(y0 + K.fLd * 0.92 + 42, iy) + K.gHours;
      // giờ hoàng đạo
      text("GIỜ HOÀNG ĐẠO", W / 2, y, "700 26px " + BODY, C.muted, "center", 4);
      var hrs = L.goodHours(I.dayChi), perRow = 6 / K.chipRows, gap = 14, cw = (pw - 80 - gap * (perRow - 1)) / perRow;
      y += 22;
      hrs.forEach(function (h, i) {
        var cx = pad + 40 + (i % perRow) * (cw + gap), cy = y + Math.floor(i / perRow) * (K.chipH + gap);
        rrect(cx, cy, cw, K.chipH, 14, "#fdf3d7");
        text(L.CHI[h], cx + cw / 2, cy + K.chipH * 0.46, "800 " + (tall ? 34 : 28) + "px " + BODY, "#3a2a00");
        text(L.hourRange(h).replace(/:00/g, "h").replace("–", "–"), cx + cw / 2, cy + K.chipH * 0.82, "500 " + (tall ? 26 : 21) + "px " + BODY, C.muted);
      });
      y += K.chipRows * (K.chipH + gap);
      if (tall) {
        y += 58;
        wrap("“" + SAYINGS[I.jd % SAYINGS.length] + "”", pw - 140, "italic 36px " + SERIF).forEach(function (ln) { text(ln, W / 2, y, "italic 36px " + SERIF, C.text); y += 48; });
      }
      var t = daysToTet(s), fy = top + ph - (tall ? 56 : 34);
      if (t) text(t.n === 0 ? "Hôm nay là mùng 1 Tết " + L.yearCanChi(t.year) + "!" : "Còn " + t.n + " ngày nữa đến Tết " + L.yearCanChi(t.year), W / 2, fy - (tall ? 60 : 46), "700 " + (tall ? 34 : 30) + "px " + BODY, C.red);
      text("tolichvannien.com", W / 2, fy, "800 " + (tall ? 40 : 34) + "px " + DISPLAY, C.muted, "center", 4);
      makeCaption(s, I, G, hrs, fest, t);
      cv.toBlob(function (b) { if (dl.href && dl.href.indexOf("blob:") === 0) URL.revokeObjectURL(dl.href); dl.href = URL.createObjectURL(b); dl.download = "to-lich-" + s.y + "-" + s.m + "-" + s.d + (tall ? "-story" : "") + ".png"; });
    });
  }
  function makeCaption(s, I, G, hrs, fest, t) {
    var Lu = I.lunar, lines = [];
    lines.push("🗓 Lịch âm " + L.WD[I.dow].toLowerCase() + ", " + s.d + "/" + s.m + "/" + s.y + (fest.length ? " · " + fest.join(", ") : ""));
    lines.push("Âm lịch: ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "") + " năm " + I.year + ".");
    lines.push("Ngày " + I.day + ", " + (G.good ? "ngày hoàng đạo" : "ngày hắc đạo") + " (" + G.name + "), Trực " + L.TRUC[I.truc] + ".");
    lines.push("⏰ Giờ hoàng đạo: " + hrs.map(function (h) { return L.CHI[h] + " (" + L.hourRange(h).replace(/:00/g, "h") + ")"; }).join(", ") + ".");
    if (t && t.n > 0) lines.push("🧧 Còn " + t.n + " ngày nữa là Tết " + L.yearCanChi(t.year) + ".");
    lines.push("Xem lịch, đổi ngày âm dương: https://tolichvannien.com");
    lines.push("#lichamhomnay #lichvannien #amlich #tolich");
    cap.value = lines.join("\n");
  }
  function setDate(s) { state = s; inp.value = s.y + "-" + String(s.m).padStart(2, "0") + "-" + String(s.d).padStart(2, "0"); draw(); }
  function shift(n) { var r = L.jdToDate(L.jdFromDate(state.d, state.m, state.y) + n); setDate({ d: r.d, m: r.m, y: r.y }); }
  inp.addEventListener("change", function () { var p = inp.value.split("-"); if (p.length === 3) setDate({ y: +p[0], m: +p[1], d: +p[2] }); });
  document.getElementById("prev").onclick = function () { shift(-1); };
  document.getElementById("next").onclick = function () { shift(1); };
  document.getElementById("go-today").onclick = function () { setDate(nowVN()); };
  Array.prototype.forEach.call(document.querySelectorAll("input[name=sz]"), function (r) { r.addEventListener("change", function () { size = r.value; draw(); }); });
  document.getElementById("copy").onclick = function () {
    var b = this; cap.select();
    (navigator.clipboard ? navigator.clipboard.writeText(cap.value) : Promise.reject()).catch(function () { document.execCommand("copy"); }).then(function () { b.textContent = "Đã chép"; setTimeout(function () { b.textContent = "Chép chú thích"; }, 1500); });
  };
  var fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('800 50px "Big Shoulders Display"'), document.fonts.load('700 30px "Be Vietnam Pro"'), document.fonts.load('italic 30px "Noto Serif"')]).catch(function () {}) : Promise.resolve();
  fontsReady.then(function () { setDate(nowVN()); });
})();
