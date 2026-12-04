/* Tờ Lịch — Tuổi xông đất Tết Đinh Mùi 2027.
   Nhập năm sinh gia chủ → tuổi nên mời, tuổi nên tránh.
   Theo quan niệm dân gian: thiên can, địa chi, ngũ hành nạp âm; xét với năm Đinh Mùi và với gia chủ. Chỉ để tham khảo.
   Dùng được trên web (cần lunar.js nạp trước) và trong Node (build.js lấy bảng tĩnh). */
(function (root) {
  var L = root.Lunar || (typeof require === "function" ? require("./lunar.js") : null);
  var YEAR = 2027, YC = 3, YX = 7, YH = "Thủy"; // Đinh Mùi, nạp âm Thiên hà Thủy
  var FROM = 1957, TO = 2009; // người xông đất khoảng 18 đến 70 tuổi
  var CAN = L.CAN, CHI = L.CHI;

  /* Ngũ hành: vòng tương sinh Kim → Thủy → Mộc → Hỏa → Thổ → Kim; không kề nhau là khắc */
  var HANH = ["Kim", "Thủy", "Mộc", "Hỏa", "Thổ"];
  function hanhOf(napAm) { return napAm.split(" ").pop(); }
  function hanhRel(a, b) {
    if (a === b) return "hoa";
    var i = HANH.indexOf(a), j = HANH.indexOf(b);
    return (i + 1) % 5 === j || (j + 1) % 5 === i ? "sinh" : "khac";
  }
  /* Địa chi */
  function lucHop(a, b) { return (13 - a) % 12 === b; }
  function tamHop(a, b) { return a !== b && a % 4 === b % 4; }
  function xung(a, b) { return (a + 6) % 12 === b; }
  function hai(a, b) { return (19 - a) % 12 === b; }
  var HINH = [[1, 7, 10], [2, 5, 8], [0, 3]];
  function hinh(a, b) { return a !== b && HINH.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }
  /* Thiên can: ngũ hợp cách 5, phá (xung khắc) cách 4 hoặc 6 */
  function canHop(a, b) { return (a + 5) % 10 === b; }
  function canPha(a, b) { return b === (a + 4) % 10 || b === (a + 6) % 10; }
  function digitOf(can) { return (can + 4) % 10; } // số cuối năm sinh của can

  /* Năm Đinh Mùi: bốn tuổi phạm Thái Tuế */
  var THAI_TUE = { 7: "năm tuổi, trực Thái Tuế", 1: "xung Thái Tuế", 10: "hình, phá Thái Tuế", 0: "hại Thái Tuế" };

  function person(by) {
    var N = L.namSinh(by, YEAR);
    return { y: by, can: N.can, chi: N.chi, name: N.name, con: N.con, napAm: N.napAm, hanh: hanhOf(N.napAm), age: N.age, tamTai: !!N.tamTai };
  }

  /* Xét với năm Đinh Mùi */
  function vsYear(p) {
    if (THAI_TUE[p.chi] != null) return { out: "Tuổi " + CHI[p.chi] + " " + THAI_TUE[p.chi] + " năm 2027" };
    if (canPha(YC, p.can)) return { out: "Can " + CAN[p.can] + " xung can Đinh của năm" };
    var s = 0, why = [], t = {};
    if (p.chi === 6) { s += 2; t.tuoi = 1; why.push("Ngọ lục hợp năm Mùi"); }
    else if (tamHop(p.chi, YX)) { s += 2; t.tuoi = 1; why.push(CHI[p.chi] + " tam hợp năm Mùi"); if (p.tamTai) { s -= 1; why.push("nhưng năm nay đang Tam tai"); } }
    if (canHop(YC, p.can)) { s += 1; t.can = 1; why.push("can Nhâm hợp can Đinh"); }
    var r = hanhRel(p.hanh, YH);
    if (r === "khac") { s -= 1; why.push("mệnh " + p.hanh + " khắc mệnh Thủy của năm"); }
    else { s += 1; t.menh = 1; why.push("mệnh " + p.hanh + (r === "hoa" ? " hòa" : " hợp") + " mệnh Thủy của năm"); }
    return { s: s, why: why, t: t };
  }

  /* Xét với gia chủ g */
  function vsHost(p, g) {
    if (p.y === g.y) return { out: "Chính tuổi gia chủ" };
    if (xung(p.chi, g.chi)) return { out: "Tuổi " + CHI[p.chi] + " xung tuổi " + CHI[g.chi] + " của gia chủ" };
    if (canPha(g.can, p.can)) return { out: "Can " + CAN[p.can] + " xung can " + CAN[g.can] + " của gia chủ" };
    var s = 0, why = [], t = {};
    if (lucHop(p.chi, g.chi)) { s += 2; t.tuoi = 1; why.push(CHI[p.chi] + " lục hợp tuổi " + CHI[g.chi] + " của gia chủ"); }
    else if (tamHop(p.chi, g.chi)) { s += 2; t.tuoi = 1; why.push(CHI[p.chi] + " tam hợp tuổi " + CHI[g.chi] + " của gia chủ"); }
    else if (hai(p.chi, g.chi)) { s -= 1; t.neg = "hại tuổi gia chủ"; why.push(CHI[p.chi] + " hại tuổi gia chủ"); }
    else if (hinh(p.chi, g.chi)) { s -= 1; t.neg = "hình tuổi gia chủ"; why.push(CHI[p.chi] + " hình tuổi gia chủ"); }
    if (canHop(g.can, p.can)) { s += 1; t.can = 1; why.push("can " + CAN[p.can] + " hợp can " + CAN[g.can] + " của gia chủ"); }
    var r = hanhRel(p.hanh, g.hanh);
    if (r === "khac") { s -= 2; t.neg = (t.neg ? t.neg + ", " : "") + "mệnh khắc gia chủ"; why.push("mệnh " + p.hanh + " khắc mệnh " + g.hanh + " của gia chủ"); }
    else { s += 1; t.menh = 1; why.push("mệnh " + p.hanh + (r === "hoa" ? " hòa" : " hợp") + " mệnh " + g.hanh + " của gia chủ"); }
    return { s: s, why: why, t: t };
  }

  /* Câu ngắn: "Hợp tuổi, mệnh gia chủ; hợp can năm Đinh Mùi" */
  function tagText(t) { return ["tuoi", "can", "menh"].filter(function (k) { return t[k]; }).map(function (k) { return { tuoi: "tuổi", can: "can", menh: "mệnh" }[k]; }).join(", "); }
  function short(ht, yt) {
    var a = ht ? tagText(ht) : "", b = tagText(yt), out = [];
    if (a) out.push("hợp " + a + " gia chủ");
    if (b) out.push("hợp " + b + " năm Đinh Mùi");
    var s = out.join("; ");
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (ht && ht.neg) s += ". Điểm trừ: " + ht.neg;
    return s;
  }
  function level(t) { return t >= 5 ? { lv: 2, text: "Rất hợp" } : t >= 3 ? { lv: 1, text: "Hợp" } : { lv: 0, text: "Tạm được" }; }
  function byFit(a, b) { return b.score - a.score || Math.abs(a.p.age - 38) - Math.abs(b.p.age - 38); }

  /* Gợi ý cho gia chủ sinh năm gy */
  function suggest(gy, n) {
    var g = person(gy), list = [];
    for (var y = FROM; y <= TO; y++) {
      var p = person(y), a = vsYear(p);
      if (a.out) continue;
      var b = vsHost(p, g);
      if (b.out) continue;
      var t = a.s + b.s, why = b.why.concat(a.why);
      var cav = !!(p.tamTai || b.t.neg), lvl = level(t);
      if (cav && lvl.lv >= 1) lvl = { lv: 1, text: "Hợp, có kiêng" };
      list.push({ p: p, score: t, level: lvl, cav: cav, why: why, short: short(b.t, a.t) });
    }
    list.sort(byFit);
    var pick = list.filter(function (x) { return x.score >= 3; }).slice(0, n || 6);
    list.forEach(function (x) { if (pick.length < 4 && x.score < 3 && x.score >= 1) pick.push(x); });
    /* tuổi có điều kiêng (Tam tai, điểm trừ) xếp sau tuổi hợp trọn */
    pick.sort(function (a, b) { return (a.cav ? 1 : 0) - (b.cav ? 1 : 0); });
    var avoid = [];
    var xc = (g.chi + 6) % 12;
    if (THAI_TUE[xc] != null) avoid.push({ who: "Tuổi Tý, Sửu, Mùi, Tuất", why: "phạm Thái Tuế năm 2027, riêng tuổi " + CHI[xc] + " còn xung tuổi " + CHI[g.chi] + " của gia chủ" });
    else {
      avoid.push({ who: "Tuổi Tý, Sửu, Mùi, Tuất", why: "phạm Thái Tuế năm 2027" });
      avoid.push({ who: "Tuổi " + CHI[xc] + " (" + L.GIAP_VN[xc] + ")", why: "xung tuổi " + CHI[g.chi] + " của gia chủ" });
    }
    avoid.push({ who: "Năm sinh có số cuối là 1 hoặc 3", why: "can Tân, Quý xung can Đinh của năm" });
    if (g.can === YC) avoid[avoid.length - 1].why = "can Tân, Quý xung can Đinh của năm và của gia chủ";
    else {
      var gc = [(g.can + 4) % 10, (g.can + 6) % 10].sort(function (a, b) { return digitOf(a) - digitOf(b); });
      avoid.push({ who: "Năm sinh có số cuối là " + gc.map(digitOf).join(" hoặc "), why: "can " + gc.map(function (c) { return CAN[c]; }).join(", ") + " xung can " + CAN[g.can] + " của gia chủ" });
    }
    return { host: g, list: pick, avoid: avoid };
  }

  /* Tuổi đẹp chung cho năm Đinh Mùi, khi chưa biết tuổi gia chủ */
  function general(n) {
    var list = [];
    for (var y = FROM; y <= TO; y++) {
      var p = person(y), a = vsYear(p);
      if (a.out) continue;
      list.push({ p: p, score: a.s, why: a.why, short: short(null, a.t) });
    }
    list.sort(byFit);
    return list.slice(0, n || 8);
  }

  var api = { suggest: suggest, general: general, person: person, YEAR: YEAR };
  root.XongDat = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  /* ---------- Giao diện trên trang xong-dat-2027.html ---------- */
  if (typeof document === "undefined") return;
  var box = document.getElementById("xongdat-app");
  if (!box) return;
  var KEY_Y = "tl_namsinh";
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function store(v) { try { localStorage.setItem(KEY_Y, String(v)); } catch (e) {} }
  function load() { try { var v = +localStorage.getItem(KEY_Y); return v >= 1920 && v <= 2026 ? v : null; } catch (e) { return null; } }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function copyText(t, b) {
    function done() { var o = b.textContent; b.textContent = "Đã chép, dán vào Zalo hoặc Messenger để gửi"; setTimeout(function () { b.textContent = o; }, 2200); }
    function fallback() { var ta = el("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fallback); return; } } catch (e) {}
    fallback();
  }

  box.innerHTML = "";
  box.classList.add("tz");
  box.appendChild(el("h2", "tz-h", "Gia chủ sinh năm nào?"));
  box.appendChild(el("p", "tz-sub", "Nhập năm sinh âm lịch của chủ nhà. Sinh trước Tết thì nhập năm trước."));
  var f = el("form", "tz-form"), inp = el("input"), go = el("button", "btn solid", "Xem"), pv = el("p", "tz-preview"), out = el("div", "xd-out");
  inp.type = "text"; inp.inputMode = "numeric"; inp.maxLength = 4; inp.placeholder = "Ví dụ 1985"; inp.setAttribute("aria-label", "Năm sinh gia chủ"); inp.autocomplete = "off";
  go.type = "submit";
  f.appendChild(inp); f.appendChild(go); box.appendChild(f); box.appendChild(pv); box.appendChild(out);
  out.setAttribute("aria-live", "polite");

  function val() { var y = +String(inp.value).replace(/\D/g, ""); return y >= 1920 && y <= 2026 ? y : null; }
  inp.addEventListener("input", function () {
    var y = val(); if (!y) { pv.textContent = ""; return; }
    var N = L.namSinh(y, YEAR); pv.textContent = y + " là năm " + N.name + ", tuổi " + CHI[N.chi] + " (" + N.con + "), mệnh " + N.napAm + ".";
  });

  function show(gy) {
    var R = suggest(gy, 6), g = R.host;
    out.innerHTML = "";
    pv.textContent = "";
    out.appendChild(el("p", "xd-host", "Gia chủ " + g.name + " " + g.y + ", mệnh " + g.napAm));
    out.appendChild(el("h3", "tz-h3", "Dân gian cho là hợp: người sinh năm"));
    var ul = el("ul", "xd-list");
    R.list.forEach(function (it) {
      var li = el("li", "xd-item");
      li.appendChild(el("span", "xd-y", String(it.p.y)));
      var m = el("span", "xd-m"), nm = el("b");
      nm.appendChild(document.createTextNode(it.p.name + ", tuổi " + it.p.con));
      nm.appendChild(el("span", "tz-pill " + ["xd-so", "ok", "good"][it.level.lv], it.level.text));
      m.appendChild(nm);
      m.appendChild(el("span", "xd-why", it.short + "."));
      if (it.p.tamTai) m.appendChild(el("span", "xd-tt", "Năm nay tuổi này đang Tam tai, có nhà kiêng"));
      li.appendChild(m);
      ul.appendChild(li);
    });
    out.appendChild(ul);
    out.appendChild(el("p", "tz-note", "Ai cũng được, miễn đúng năm sinh: bạn bè, hàng xóm, đồng nghiệp hay họ hàng. Nam hay nữ đều được."));
    out.appendChild(el("h3", "tz-h3", "Dân gian thường kiêng"));
    var av = el("ul", "xd-avoid");
    R.avoid.forEach(function (a) { var li = el("li"); li.appendChild(el("b", null, a.who)); li.appendChild(document.createTextNode(": " + a.why + ".")); av.appendChild(li); });
    out.appendChild(av);
    var text = "Tuổi xông đất Tết Đinh Mùi 2027 cho gia chủ " + g.name + " " + g.y + ":\n" +
      R.list.map(function (it) { return "- " + it.p.y + " (" + it.p.name + "), " + it.level.text.toLowerCase(); }).join("\n") +
      "\nSáng mùng 1 (thứ bảy 6/2/2027), giờ hoàng đạo: 3h–5h, 7h–9h, 9h–11h.\n(Theo quan niệm dân gian, để tham khảo.)\nXem cho tuổi khác: https://tolichvannien.com/xong-dat-2027.html";
    var cb = el("button", "btn solid tz-copy xd-copy", "Gửi kết quả cho người nhà"); cb.type = "button";
    cb.onclick = function () {
      if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
      copyText(text, cb);
    };
    out.appendChild(cb);
    out.appendChild(el("p", "tz-note", "Kết quả theo quan niệm dân gian, chỉ để tham khảo."));
    var nx = el("div", "xd-next"); nx.appendChild(el("h3", "tz-h3", "Xem tiếp cho Tết"));
    var ch = el("div", "chips");
    [["gio-xuat-hanh-tet-2027.html", "Giờ xuất hành đầu năm"], ["lich-nghi-tet-2027.html", "Lịch nghỉ Tết 2027"], ["cung-ong-cong-ong-tao-2027.html", "Cúng ông Táo 23 tháng Chạp (30/1)"], ["giao-thua-2027.html", "Giao thừa: không có 30 Tết"]].forEach(function (x) { var a = el("a", null, x[1]); a.href = x[0]; ch.appendChild(a); });
    nx.appendChild(ch); out.appendChild(nx);
  }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var y = val();
    if (!y) { out.innerHTML = ""; pv.textContent = "Nhập năm sinh từ 1920 đến 2026."; inp.focus(); return; }
    store(y); show(y);
  });
  var saved = load();
  if (saved) { inp.value = saved; show(saved); }
})(typeof window !== "undefined" ? window : this);
