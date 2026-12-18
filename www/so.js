/* Tờ Lịch Vạn Niên — Sổ tay: việc theo giờ (có nhắc) và ghi chú.
   Dữ liệu chỉ nằm trong máy (localStorage, keep.js chép thêm vào kho bền của máy). Cần lunar.js nạp trước. */
(function () {
  "use strict";
  var L = window.Lunar;

  /* ---------- Tiện ích ---------- */
  function $(id) { return document.getElementById(id); }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function nowVN() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes() }; }
  function vnTime(o, h, mi) { return new Date(o.y, o.m - 1, o.d, h, mi || 0).getTime(); }
  function key(o) { return o.y + "-" + two(o.m) + "-" + two(o.d); }
  function parse(k) { var a = String(k).split("-").map(Number); return { y: a[0], m: a[1], d: a[2] }; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(jd) { var r = L.jdToDate(jd); return { y: r.y, m: r.m, d: r.d }; }
  function add(o, n) { return fromJd(jdOf(o) + n); }
  function dow(o) { return (jdOf(o) + 1) % 7; } /* 0 = Chủ nhật */
  function todayO() { var n = nowVN(); return { y: n.y, m: n.m, d: n.d }; }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function lunarOf(o) { return L.solar2lunar(o.d, o.m, o.y); }
  var DOW_S = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  function dayLabel(o) {
    var t = todayO(), diff = jdOf(o) - jdOf(t), Lu = lunarOf(o);
    var head = diff === 0 ? "Hôm nay" : diff === 1 ? "Ngày mai" : diff === -1 ? "Hôm qua" : L.WD[dow(o)];
    return head + ", " + o.d + "/" + o.m + " (âm " + Lu.d + "/" + Lu.m + (Lu.leap ? " nhuận" : "") + ")";
  }
  function hm(s) { var a = String(s || "").split(":").map(Number); return a.length === 2 && !isNaN(a[0]) ? a[0] * 60 + a[1] : null; }
  function hourInfo(o, s) {
    var t = hm(s); if (t == null) return null;
    var I = L.dayInfo(o.d, o.m, o.y), j = L.hourIndex(Math.floor(t / 60));
    return { name: L.CHI[j], good: I.hd[j] === "1" };
  }
  var SVG = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.4 2.4 0 0 0 2.4-2.4H9.6A2.4 2.4 0 0 0 12 22Zm7-5.6-1.6-1.6V10a5.4 5.4 0 0 0-4.2-5.3V4a1.2 1.2 0 1 0-2.4 0v.7A5.4 5.4 0 0 0 6.6 10v4.8L5 16.4v1h14Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3l6 6-2 1-3.5 3.5L15 18l-2 1-3.4-3.4L5 20.2 3.8 19l4.6-4.6L5 11l1-2 4.5-.5L14 5Z"/></svg>'
  };

  /* ---------- Kho dữ liệu ---------- */
    var D = {
    tasks: store("tl_tasks") || [],
    notes: store("tl_notes") || []
  };
  var listeners = [];
  function save(which) {
    store("tl_" + which, D[which]);
    listeners.forEach(function (f) { try { f(which); } catch (e) {} });
  }
  function onChange(f) { listeners.push(f); }

  /* ---------- Việc: lặp lại theo dương hoặc âm lịch ---------- */
  var REP = { none: "Không lặp", n5: "Mỗi 5 phút", n10: "Mỗi 10 phút", n: "Tự chọn", d: "Hằng ngày", w: "Hằng tuần", m: "Hằng tháng", y: "Hằng năm", lm: "Hằng tháng âm lịch", ly: "Hằng năm âm lịch" };
  var REM = { "-1": "Không nhắc", "0": "Đúng giờ", "10": "Trước 10 phút", "30": "Trước 30 phút", "60": "Trước 1 giờ", "t": "Tự chọn giờ", "m7": "7 giờ sáng hôm đó", "e20": "20 giờ tối hôm trước" };
  function occurs(t, o) {
    var b = parse(t.d), jb = jdOf(b), jo = jdOf(o);
    if (jo < jb) return false;
    switch (t.rep) {
      case "d": return true;
      case "w": return (jo - jb) % 7 === 0;
      case "m": return o.d === b.d;
      case "y": return o.d === b.d && o.m === b.m;
      case "lm": case "ly":
        var lb = lunarOf(b), lo = lunarOf(o);
        if (t.rep === "ly" && (lo.m !== lb.m || lo.leap)) return false;
        if (lo.d === lb.d) return true;
        /* Ngày 30 âm mà tháng thiếu thì tính vào ngày 29 */
        return lb.d === 30 && lo.d === 29 && lunarOf(add(o, 1)).d === 1;
      default: return jo === jb;
    }
  }
  function tasksOn(o) {
    return D.tasks.filter(function (t) { return occurs(t, o); }).sort(function (a, b) {
      var x = hm(a.s), y = hm(b.s);
      if (x == null && y == null) return 0; if (x == null) return -1; if (y == null) return 1; return x - y;
    });
  }
  function isDone(t, o) { return !!(t.done && t.done[key(o)]); }
  function toggleDone(t, o) { t.done = t.done || {}; var k = key(o); if (t.done[k]) delete t.done[k]; else t.done[k] = 1; save("tasks"); }

  /* ---------- Thông báo cho việc (main.js gộp với nhắc mùng 1, rằm) ---------- */
  /* Giờ báo của một lần việc diễn ra vào ngày o */
  function remAt(o, t) {
    var st = hm(t.s);
    if (t.rem === "e20") return vnTime(add(o, -1), 20, 0);
    if (t.rem === "t" && hm(t.ra) != null) return vnTime(o, Math.floor(hm(t.ra) / 60), hm(t.ra) % 60);
    if (t.rem === "m7" || st == null) return vnTime(o, 7, 0);
    return vnTime(o, Math.floor(st / 60), st % 60) - (+t.rem || 0) * 60000;
  }
  /* Giờ báo cố định cho việc lặp hằng ngày, hằng tuần (shift = -1 là báo từ hôm trước) */
  function remClock(t) {
    var st = hm(t.s), m, shift = 0;
    if (t.rem === "t" && hm(t.ra) != null) return { m: hm(t.ra), shift: 0 };
    if (t.rem === "e20") { m = 1200; shift = -1; }
    else if (t.rem === "m7" || st == null) m = 420;
    else { m = st - (+t.rem || 0); if (m < 0) { m += 1440; shift = -1; } }
    return { m: m, shift: shift };
  }
  /* iPhone chỉ giữ 64 thông báo hẹn trước, nên:
     - việc lặp hằng ngày, hằng tuần dùng lịch lặp của máy, mỗi việc chỉ tốn 1 chỗ;
     - ngày giỗ, sinh nhật (lặp hằng năm) hẹn trước cả năm;
     - còn lại xếp theo thời gian, gần trước xa sau. */
  function notifs(cap) {
    cap = cap || 40;
    var nowMs = Date.now(), t0 = todayO(), jd0 = jdOf(t0), fixed = [], yearly = [], dated = [];
    D.tasks.forEach(function (t) {
      if (t.rem == null || String(t.rem) === "-1") return;
      var when = t.s ? t.s + (t.e ? "–" + t.e : "") : "";
      if ((t.rep === "d" || t.rep === "w") && jdOf(parse(t.d)) <= jd0) {
        var c = remClock(t), on = { hour: Math.floor(c.m / 60), minute: c.m % 60 };
        if (t.rep === "w") on.weekday = ((dow(parse(t.d)) + c.shift + 7) % 7) + 1; /* 1 = Chủ nhật */
        fixed.push({ t: t, schedule: { on: on, allowWhileIdle: true }, body: (when ? when + ", " : "") + (t.rep === "d" ? "hằng ngày" : "hằng tuần") + (t.note ? ". " + t.note : "") });
        return;
      }
      var yr = t.rep === "y" || t.rep === "ly", nag = t.rep === "n5" ? 5 : t.rep === "n10" ? 10 : t.rep === "n" ? Math.max(1, +t.rn || 15) : 0, once = t.rep === "none" || nag > 0;
      var horizon = yr || once ? 400 : t.rep === "d" || t.rep === "w" ? 21 : 120;
      for (var i = 0, n = 0; i < horizon && n < (yr || once ? 1 : 3); i++) {
        var o = add(t0, i);
        if (!occurs(t, o) || isDone(t, o)) continue;
        var at = remAt(o, t);
        /* Nhắc lại mỗi 5 hoặc 10 phút: thêm tối đa 5 lần sau lần đầu, tới khi đánh dấu xong */
        for (var k = 0, hit = false; k <= (nag ? 5 : 0); k++) {
          var ak = at + k * nag * 60000;
          if (ak > nowMs + 3000) { (yr ? yearly : dated).push({ at: ak, t: t, o: o, when: when }); hit = true; }
        }
        if (hit) n++;
      }
    });
    dated.sort(function (a, b) { return a.at - b.at; });
    var out = [], id = 100000;
    function common(t) { return { id: id++, title: t.t, channelId: "nhac-viec", smallIcon: "ic_stat_tolich", iconColor: "#c8202c", isExactNotification: false, sound: "default" }; }
    fixed.forEach(function (x) { if (out.length < cap) out.push(Object.assign(common(x.t), { body: x.body, schedule: x.schedule, extra: { kind: "task" } })); });
    yearly.concat(dated).forEach(function (x) {
      if (out.length >= cap) return;
      out.push(Object.assign(common(x.t), { body: (x.when ? x.when + ", " : "") + dayLabel(x.o) + (x.t.note ? ". " + x.t.note : ""), schedule: { at: new Date(x.at), allowWhileIdle: true }, extra: { kind: "task", y: x.o.y, m: x.o.m, d: x.o.d } }));
    });
    return out;
  }
  function needsNotif() { return D.tasks.some(function (t) { return t.rem != null && String(t.rem) !== "-1"; }); }
  function resched(ask, msg) {
    var TL = window.TL; if (!TL) { if (msg) toast(msg); return; }
    function go(ok) {
      return TL.reschedule().then(function () {
        if (TL.lastError) toast("Không hẹn được thông báo: " + TL.lastError);
        else if (ok === false) toast("Máy chưa cho gửi thông báo. Vào Cài đặt, Tờ Lịch Vạn Niên, Thông báo để bật.");
        else if (msg) toast(msg);
      });
    }
    if (ask && needsNotif()) TL.ensurePermission().then(go); else go();
  }

  /* ---------- Thông báo nhỏ dưới màn ---------- */
  var toastT = null;
  function toast(msg) {
    var t = $("so-toast"); if (!t) { t = el("div", "so-toast"); t.id = "so-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- Bảng sửa (dùng chung) ---------- */
  var sheetOpen = null;
  function openSheet(title, build, onSave, onDelete) {
    closeSheet();
    var m = el("div", "modal so-modal"), p = el("form", "panel so-panel");
    p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.noValidate = true;
    var h = el("h2", null, title); p.appendChild(h);
    var body = el("div", "so-fields"); p.appendChild(body);
    var api = build(body) || {};
    var foot = el("div", "so-foot");
    if (onDelete) {
      var del = el("button", "btn so-del", "Xóa"); del.type = "button";
      del.addEventListener("click", function () {
        if (!del.classList.contains("sure")) { del.classList.add("sure"); del.textContent = "Bấm lần nữa để xóa"; return; }
        onDelete(); closeSheet();
      });
      foot.appendChild(del);
    }
    var sp = el("span", "so-gap"); foot.appendChild(sp);
    var cancel = el("button", "btn", "Hủy"); cancel.type = "button"; cancel.addEventListener("click", closeSheet); foot.appendChild(cancel);
    var ok = el("button", "btn solid", "Lưu"); ok.type = "submit"; foot.appendChild(ok);
    p.appendChild(foot);
    p.addEventListener("submit", function (e) { e.preventDefault(); if (onSave() !== false) closeSheet(); });
    m.addEventListener("click", function (e) { if (e.target === m) closeSheet(); });
    m.appendChild(p); document.body.appendChild(m);
    sheetOpen = m;
    /* Khi bàn phím hiện: khung nhập chiếm trọn phần màn còn thấy, để không có gì lấn lên thanh giờ, pin */
    var vv = window.visualViewport;
    if (vv) {
      var fit = function () {
        if (sheetOpen !== m) { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); return; }
        var kb = vv.height < window.innerHeight - 120;
        m.classList.toggle("kb", kb);
        m.style.top = kb ? vv.offsetTop + "px" : ""; m.style.bottom = kb ? "auto" : ""; m.style.height = kb ? (vv.height + 500) + "px" : ""; p.style.height = kb ? vv.height + "px" : "";
      };
      vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); fit();
    }
    setTimeout(function () { var f = api.focus || p.querySelector("input,textarea"); if (f && api.autofocus !== false) f.focus(); }, 60);
    return p;
  }
  function closeSheet() { if (sheetOpen) { sheetOpen.remove(); sheetOpen = null; } }
  function field(parent, label, input, hint) {
    var l = el(input.classList.contains("so-chips") ? "div" : "label", "so-field"); l.appendChild(el("span", null, label)); l.appendChild(input);
    if (hint) l.appendChild(hint); parent.appendChild(l); return input;
  }
  function inp(type, val, attrs) { var i = el("input"); i.type = type; if (val != null) i.value = val; for (var k in attrs || {}) i.setAttribute(k, attrs[k]); return i; }
  /* Dãy nút chọn một (thay cho ô xổ xuống: bảng chọn của iPhone đè lên các ô khác) */
  function sel(map, val, keys) {
    var box = el("div", "so-chips"), cur = val; box.setAttribute("role", "radiogroup");
    function paint() { [].forEach.call(box.children, function (b) { var on = b.getAttribute("data-v") === cur; b.setAttribute("aria-checked", on ? "true" : "false"); b.classList.toggle("on", on); }); }
    (keys ? keys.concat(keys.indexOf(val) < 0 ? [val] : []) : Object.keys(map)).forEach(function (k) {
      var b = el("button", "so-chip", map[k]); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("data-v", k);
      b.addEventListener("click", function () { if (cur === k) return; cur = k; paint(); box.dispatchEvent(new Event("change", { bubbles: true })); });
      box.appendChild(b);
    });
    Object.defineProperty(box, "value", { get: function () { return cur; }, set: function (v) { cur = String(v); paint(); } });
    paint(); return box;
  }
  /* ---------- Giao diện Sổ tay ---------- */
  var root = null, tab = store("tl_sotab") || "day", dayO = todayO(), weekStart = null;
  var TABS = [["day", "Lịch việc"], ["note", "Ghi chú"]];

  function mount(box) {
    root = box;
    var seg = el("div", "so-seg"); seg.setAttribute("role", "tablist");
    TABS.forEach(function (t) {
      var b = el("button", null, t[1]); b.type = "button"; b.dataset.t = t[0]; b.setAttribute("role", "tab");
      b.addEventListener("click", function () { tab = t[0]; store("tl_sotab", tab); render(); window.scrollTo(0, 0); });
      seg.appendChild(b);
    });
    var body = el("div", "so-body"); body.id = "so-body";
    var fab = el("button", "so-fab"); fab.type = "button"; fab.id = "so-fab"; fab.setAttribute("aria-label", "Thêm");
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6Z"/></svg>';
    fab.addEventListener("click", function () { if (tab === "note") editNote(null); else editTask(null); });
    root.appendChild(seg); root.appendChild(body); root.appendChild(fab);
    render();
  }
  function render() {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll(".so-seg button"), function (b) { b.setAttribute("aria-selected", b.dataset.t === tab ? "true" : "false"); });
    var body = $("so-body"); body.innerHTML = "";
    if (tab !== "note") tab = "day";
    $("so-fab").setAttribute("aria-label", tab === "note" ? "Thêm ghi chú" : "Thêm việc");
    if (tab === "note") renderNotes(body); else renderDay(body);
  }
  onChange(function () { render(); });

  /* ----- Lịch ngày ----- */
  function renderDay(body) {
    if (!weekStart || jdOf(dayO) < jdOf(weekStart) || jdOf(dayO) > jdOf(weekStart) + 6) weekStart = add(dayO, -((dow(dayO) + 6) % 7));
    var c = el("section", "card so-week");
    var hd = el("div", "so-whead");
    var pv = el("button", "btn so-arrow", "‹"); pv.type = "button"; pv.setAttribute("aria-label", "Tuần trước");
    var nx = el("button", "btn so-arrow", "›"); nx.type = "button"; nx.setAttribute("aria-label", "Tuần sau");
    var end = add(weekStart, 6);
    var tt = el("div", "so-wtitle"); tt.appendChild(el("b", null, "Tháng " + dayO.m + "/" + dayO.y));
    var t0 = todayO();
    if (!same(dayO, t0)) { var back = el("button", "so-link", "Về hôm nay"); back.type = "button"; back.addEventListener("click", function () { dayO = todayO(); weekStart = null; render(); }); tt.appendChild(back); }
    else tt.appendChild(el("small", null, weekStart.d + "/" + weekStart.m + " đến " + end.d + "/" + end.m));
    pv.addEventListener("click", function () { weekStart = add(weekStart, -7); dayO = add(dayO, -7); render(); });
    nx.addEventListener("click", function () { weekStart = add(weekStart, 7); dayO = add(dayO, 7); render(); });
    hd.appendChild(pv); hd.appendChild(tt); hd.appendChild(nx); c.appendChild(hd);
    var strip = el("div", "so-strip");
    for (var i = 0; i < 7; i++) (function (o) {
      var b = el("button", "so-dd" + (same(o, dayO) ? " on" : "") + (same(o, t0) ? " today" : "") + (dow(o) === 0 ? " cn" : dow(o) === 6 ? " t7" : ""));
      b.type = "button";
      var Lu = lunarOf(o), n = tasksOn(o).length;
      b.innerHTML = "<small></small><b></b><i></i>";
      b.children[0].textContent = DOW_S[dow(o)]; b.children[1].textContent = o.d; b.children[2].textContent = Lu.d === 1 ? "1/" + Lu.m : Lu.d;
      if (n) b.appendChild(el("span", "so-dot"));
      b.setAttribute("aria-label", dayLabel(o) + (n ? ", " + n + " việc" : ""));
      b.addEventListener("click", function () { dayO = o; render(); });
      strip.appendChild(b);
    })(add(weekStart, i));
    c.appendChild(strip);
    body.appendChild(c);

    var lc = el("section", "card");
    lc.appendChild(el("h2", null, dayLabel(dayO)));
    var items = tasksOn(dayO);
    if (!items.length) {
      lc.appendChild(el("p", "so-empty", "Chưa có việc nào."));
      var add1 = el("button", "btn solid", "Thêm việc"); add1.type = "button"; add1.addEventListener("click", function () { editTask(null); }); lc.appendChild(add1);
    } else {
      var ul = el("ul", "so-tl");
      items.forEach(function (t) { ul.appendChild(taskRow(t, dayO, true)); });
      lc.appendChild(ul);
    }
    body.appendChild(lc);
  }
  function taskRow(t, o, full) {
    var done = isDone(t, o);
    var li = el("li", "so-item" + (done ? " done" : ""));
    var chk = el("button", "so-chk"); chk.type = "button"; chk.innerHTML = SVG.check;
    chk.setAttribute("aria-label", done ? "Bỏ đánh dấu xong" : "Đánh dấu xong"); chk.setAttribute("aria-pressed", done ? "true" : "false");
    chk.addEventListener("click", function (e) { e.stopPropagation(); toggleDone(t, o); if (!done) resched(false); });
    var tm = el("div", "so-time");
    if (t.s) { tm.appendChild(el("b", null, t.s)); if (t.e) tm.appendChild(el("small", null, t.e)); } else tm.appendChild(el("b", "allday", "Cả ngày"));
    var bd = el("button", "so-ibody"); bd.type = "button";
    bd.appendChild(el("b", null, t.t));
    var meta = [], hi = hourInfo(o, t.s);
    if (t.rep && t.rep !== "none") meta.push(t.rep === "n" ? "mỗi " + (+t.rn || 15) + " phút" : REP[t.rep].toLowerCase());
    if (full && t.note) meta.push(t.note);
    if (meta.length) bd.appendChild(el("span", null, meta.join(", ")));
    if (t.rem != null && String(t.rem) !== "-1") { var bl = el("i", "so-bell"); bl.innerHTML = SVG.bell; bl.setAttribute("aria-label", REM[t.rem]); bd.appendChild(bl); }
    bd.addEventListener("click", function () { editTask(t, o); });
    li.appendChild(chk); li.appendChild(tm); li.appendChild(bd);
    return li;
  }
  function editTask(t, o) {
    var isNew = !t;
    t = t || { id: uid(), t: "", d: key(o || dayO), s: "", e: "", rem: "0", rep: "none", note: "" };
    var f = {};
    openSheet(isNew ? "Thêm việc" : "Sửa việc", function (b) {
      f.t = field(b, "Việc gì", inp("text", t.t, { placeholder: "Ví dụ: Họp giao ban, đón con, đi chợ", maxlength: "80", enterkeyhint: "done" }));
      var row = el("div", "so-row"); b.appendChild(row);
      f.d = field(row, "Ngày", inp("date", t.d, { min: "1900-01-01", max: "2199-12-31" }));
      var hint = el("small", "so-hint");
      f.s = field(row, "Giờ", inp("time", t.s));
      b.appendChild(hint);
      function upd() { var o2 = parse(f.d.value || t.d), h = hourInfo(o2, f.s.value); hint.textContent = h ? f.s.value + " là giờ " + h.name + (h.good ? ", giờ hoàng đạo." : ", không phải giờ hoàng đạo.") : "Bỏ trống giờ nếu là việc cả ngày."; hint.classList.toggle("good", !!(h && h.good)); }
      f.s.addEventListener("input", upd); f.d.addEventListener("input", upd); upd();
      var opt = el("details", "so-opt"), os = el("summary", null, "Lặp lại, ghi chú"), ob = el("div", "so-fields");
      f.rem = field(b, "Nhắc tôi", sel(REM, String(t.rem == null ? "-1" : t.rem), ["-1", "0", "10", "30", "t"]));
      f.ra = field(b, "Nhắc lúc", inp("time", t.ra || t.s || ""));
      var raBox = f.ra.parentNode;
      function updRa() { raBox.hidden = f.rem.value !== "t"; if (!raBox.hidden && !f.ra.value) f.ra.value = f.s.value || "07:00"; }
      f.rem.addEventListener("change", updRa); updRa();
      os.textContent = "Nhắc lại, ghi chú"; opt.appendChild(os); opt.appendChild(ob); b.appendChild(opt);
      opt.open = (t.rep && t.rep !== "none") || !!t.note;
      f.rep = field(ob, "Nhắc lại", sel(REP, t.rep || "none", ["none", "n5", "n10", "n", "d", "w", "y", "ly"]));
      f.rn = field(ob, "Nhắc lại sau mỗi (phút)", inp("number", t.rn || 15, { min: "1", max: "720", inputmode: "numeric" }));
      var rnBox = f.rn.parentNode;
      function updRn() { rnBox.hidden = f.rep.value !== "n"; }
      f.rep.addEventListener("change", updRn); updRn();
      ob.appendChild(el("small", "so-hint", "Nhắc lại theo phút: thêm tối đa 5 lần, tới khi bạn đánh dấu xong. Hằng năm âm lịch hợp cho ngày giỗ."));
      f.note = field(ob, "Ghi chú", (function () { var x = el("textarea"); x.rows = 2; x.maxLength = 300; x.value = t.note || ""; return x; })());
      return { autofocus: isNew };
    }, function () {
      var name = f.t.value.trim();
      if (!name) { f.t.focus(); f.t.classList.add("bad"); return false; }
      var s = f.s.value;
      var rem = f.rem.value;
      if (!s && /^(0|10|30|60)$/.test(rem)) rem = "m7";
      var ra = rem === "t" ? f.ra.value : "";
      if (rem === "t" && !ra) rem = "m7";
      Object.assign(t, { t: name, d: f.d.value || t.d, s: s, e: "", rem: rem, ra: ra, rep: f.rep.value, rn: f.rep.value === "n" ? Math.min(720, Math.max(1, parseInt(f.rn.value, 10) || 15)) : 0, note: f.note.value.trim() });
      if (isNew) D.tasks.push(t);
      dayO = parse(t.d); weekStart = null;
      save("tasks");
      /* Nói rõ khi nào sẽ nhắc, để người dùng biết thông báo đã được hẹn hay chưa */
      var msg = isNew ? "Đã thêm việc." : "Đã lưu.";
      if (String(rem) !== "-1" && /^(none|n\d*)$/.test(t.rep)) {
        var at = remAt(parse(t.d), t), dt = new Date(at);
        msg = at > Date.now() + 3000 ? "Sẽ nhắc lúc " + ("0" + dt.getHours()).slice(-2) + ":" + ("0" + dt.getMinutes()).slice(-2) + " ngày " + dt.getDate() + "/" + (dt.getMonth() + 1) + "." : (s || rem === "t" ? "Giờ nhắc đã qua nên không nhắc được." : "Chưa điền giờ nên không nhắc. Muốn nhắc thì điền giờ.");
      }
      resched(true, msg);
    }, isNew ? null : function () { D.tasks = D.tasks.filter(function (x) { return x !== t; }); save("tasks"); resched(false); toast("Đã xóa việc."); });
  }

  /* ----- Ghi chú ----- */
  var noteQ = "";
  function renderNotes(body) {
    var c = el("section", "card so-notes");
    var q = inp("search", noteQ, { placeholder: "Tìm ghi chú", "aria-label": "Tìm ghi chú" }); q.className = "so-search";
    q.addEventListener("input", function () { noteQ = q.value; draw(); });
    if (D.notes.length > 5) c.appendChild(q);
    var list = el("div", "so-nlist"); c.appendChild(list);
    body.appendChild(c);
    function draw() {
      list.innerHTML = "";
      var s = noteQ.trim().toLowerCase();
      var arr = D.notes.filter(function (n) { return !s || (n.t + " " + (n.b || "") + " " + (n.list || []).map(function (x) { return x.t; }).join(" ")).toLowerCase().indexOf(s) >= 0; })
        .sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.u - a.u; });
      if (!D.notes.length) { list.appendChild(el("p", "so-empty", "Chưa có ghi chú nào. Bấm dấu cộng để ghi.")); return; }
      if (!arr.length) { list.appendChild(el("p", "so-empty", "Không thấy ghi chú nào có chữ này.")); return; }
      arr.forEach(function (n) {
        var b = el("button", "so-note"); b.type = "button";
        var top = el("div", "so-ntop"); top.appendChild(el("b", null, n.t || firstLine(n) || "Ghi chú"));
        if (n.pin) { var p = el("i", "so-pin"); p.innerHTML = SVG.pin; top.appendChild(p); }
        b.appendChild(top);
        if (n.list) {
          var done = n.list.filter(function (x) { return x.x; }).length;
          b.appendChild(el("p", null, n.list.slice(0, 3).map(function (x) { return (x.x ? "☑ " : "☐ ") + x.t; }).join("\n")));
          b.appendChild(el("small", null, "Danh sách, xong " + done + "/" + n.list.length));
        } else {
          b.appendChild(el("p", null, (n.t ? n.b || "" : (n.b || "").split("\n").slice(1).join("\n")).slice(0, 160)));
          b.appendChild(el("small", null, ago(n.u)));
        }
        b.addEventListener("click", function () { editNote(n); });
        list.appendChild(b);
      });
    }
    draw();
  }
  function firstLine(n) { return (n.b || "").split("\n")[0].slice(0, 60); }
  function ago(ts) {
    var d = new Date(ts), o = { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }, t = todayO();
    if (same(o, t)) return "Hôm nay, " + two(d.getHours()) + ":" + two(d.getMinutes());
    if (same(o, add(t, -1))) return "Hôm qua";
    return o.d + "/" + o.m + "/" + o.y;
  }
  function editNote(n) {
    var isNew = !n;
    n = n || { id: uid(), t: "", b: "", list: null, pin: false, u: Date.now() };
    var f = {}, items = n.list ? n.list.map(function (x) { return { x: x.x, t: x.t }; }) : null;
    openSheet(isNew ? "Ghi chú mới" : "Ghi chú", function (b) {
      f.t = field(b, "Tiêu đề", inp("text", n.t, { placeholder: "Không bắt buộc", maxlength: "80" }));
      var mode = el("div", "so-mode"), mA = el("button", null, "Ghi chú"), mB = el("button", null, "Danh sách");
      mA.type = mB.type = "button"; mode.appendChild(mA); mode.appendChild(mB); b.appendChild(mode);
      var area = el("textarea", "so-area"); area.rows = 8; area.maxLength = 5000; area.placeholder = "Viết gì đó…"; area.value = n.b || ""; area.setAttribute("aria-label", "Nội dung");
      var ul = el("ul", "so-check"); var addB = el("button", "so-link", "+ Thêm dòng"); addB.type = "button";
      var wrapL = el("div"); wrapL.appendChild(ul); wrapL.appendChild(addB);
      b.appendChild(area); b.appendChild(wrapL);
      function drawList() {
        ul.innerHTML = "";
        items.forEach(function (it, i) {
          var li = el("li"), cb = inp("checkbox"); cb.checked = !!it.x; cb.setAttribute("aria-label", "Xong");
          cb.addEventListener("change", function () { it.x = cb.checked; });
          var tx = inp("text", it.t, { maxlength: "120", enterkeyhint: "next", "aria-label": "Dòng " + (i + 1) });
          tx.addEventListener("input", function () { it.t = tx.value; });
          tx.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); items.splice(i + 1, 0, { x: false, t: "" }); drawList(); ul.children[i + 1].querySelector("input[type=text]").focus(); } });
          var rm = el("button", "so-rm", "×"); rm.type = "button"; rm.setAttribute("aria-label", "Bỏ dòng này");
          rm.addEventListener("click", function () { items.splice(i, 1); drawList(); });
          li.appendChild(cb); li.appendChild(tx); li.appendChild(rm); ul.appendChild(li);
        });
      }
      addB.addEventListener("click", function () { items.push({ x: false, t: "" }); drawList(); ul.lastChild.querySelector("input[type=text]").focus(); });
      function setMode(list) {
        if (list && !items) { items = area.value.split("\n").map(function (s) { return s.replace(/^\s*[-•☐☑]\s*/, "").trim(); }).filter(Boolean).map(function (s) { return { x: false, t: s }; }); if (!items.length) items.push({ x: false, t: "" }); }
        if (!list && items) { area.value = items.map(function (x) { return x.t; }).filter(Boolean).join("\n"); items = null; }
        area.hidden = !!list; wrapL.hidden = !list; mA.setAttribute("aria-pressed", list ? "false" : "true"); mB.setAttribute("aria-pressed", list ? "true" : "false");
        if (list) drawList();
      }
      mA.addEventListener("click", function () { setMode(false); }); mB.addEventListener("click", function () { setMode(true); });
      setMode(!!items);
      var pinL = el("label", "switch"), pin = inp("checkbox"); pin.checked = !!n.pin; pinL.appendChild(pin); pinL.appendChild(el("span", null, "Ghim lên đầu"));
      b.appendChild(pinL); f.pin = pin;
      f.area = area;
      return { focus: isNew ? area : null, autofocus: isNew };
    }, function () {
      var list = items ? items.filter(function (x) { return x.t.trim(); }).map(function (x) { return { x: !!x.x, t: x.t.trim() }; }) : null;
      var body = items ? "" : f.area.value.replace(/\s+$/, "");
      if (!f.t.value.trim() && !body && !(list && list.length)) { if (!isNew) { D.notes = D.notes.filter(function (x) { return x !== n; }); save("notes"); } return; }
      Object.assign(n, { t: f.t.value.trim(), b: body, list: list, pin: f.pin.checked, u: Date.now() });
      if (isNew) D.notes.push(n);
      save("notes"); toast("Đã lưu ghi chú.");
    }, isNew ? null : function () { D.notes = D.notes.filter(function (x) { return x !== n; }); save("notes"); toast("Đã xóa ghi chú."); });
  }

  window.SoTay = {
    mount: mount, render: render, tasksOn: tasksOn, isDone: isDone, toggleDone: toggleDone, taskRow: taskRow,
    openDay: function (o) { dayO = { y: o.y, m: o.m, d: o.d }; weekStart = null; tab = "day"; store("tl_sotab", tab); render(); },
    openTab: function (t) { tab = t; store("tl_sotab", t); render(); },
    addTask: function (o) { dayO = { y: o.y, m: o.m, d: o.d }; weekStart = null; editTask(null, o); },
    hasTasks: function (o) { return tasksOn(o).length > 0; },
    notifs: notifs, onChange: onChange,
    closeSheet: function () { if (sheetOpen) { closeSheet(); return true; } return false; }, toast: toast
  };
})();
