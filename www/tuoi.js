/* Tờ Lịch — Xem theo tuổi: chọn tuổi → chọn việc → nên/không nên, giờ đẹp, ngày đẹp gần nhất, văn khấn.
   Dùng chung cho web và app. Cần lunar.js nạp trước. Chỉ để tham khảo theo kinh nghiệm dân gian. */
(function (root) {
  var L = root.Lunar;
  var WDS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  var KEY = "tl_tuoi";

  /* Trực: 0 Kiến, 1 Trừ, 2 Mãn, 3 Bình, 4 Định, 5 Chấp, 6 Phá, 7 Nguy, 8 Thành, 9 Thu, 10 Khai, 11 Bế */
  var VIEC = [
    { id: "khai-truong", name: "Khai trương", low: "khai trương", good: [0, 2, 8, 10], bad: [6, 7, 11],
      prep: "Hương, hoa, nến, trầu cau, đĩa hoa quả, xôi, gà luộc, rượu, nước và vàng mã. Bày ở cửa hàng, quay ra cửa chính.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy chín phương Trời, mười phương chư Phật, chư vị Tôn thần.",
        "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Thổ địa, ngài Thần Tài và các vị thần linh cai quản nơi này.",
        "Hôm nay là {ngay}, tín chủ con là [họ tên], ngụ tại [địa chỉ].",
        "Nhân ngày khai trương [tên cửa hàng] tại [địa chỉ cửa hàng], con thành tâm sắm sửa hương hoa, lễ vật kính dâng trước án.",
        "Cúi xin chư vị chứng giám lòng thành, phù hộ cho việc buôn bán thuận lợi, khách đến đông vui, tài lộc dồi dào, mọi sự bình an.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] },
    { id: "xuat-hanh", name: "Xuất hành, đi xa", low: "đi xa", good: [0, 8, 10], bad: [1, 4, 7, 11],
      prep: "Một nén hương, hoa, đĩa hoa quả, chén nước sạch. Thắp ở bàn thờ gia tiên trước khi lên đường.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy chư vị Tôn thần, ngài Thổ công, Táo quân cai quản trong nhà.",
        "Con kính lạy gia tiên nội ngoại họ [họ].",
        "Hôm nay là {ngay}, tín chủ con là [họ tên], ngụ tại [địa chỉ].",
        "Con sắp lên đường đi [nơi đến] để [học tập, làm ăn, du lịch], thành tâm thắp nén hương thơm kính cáo.",
        "Cúi xin chư vị và tổ tiên phù hộ cho con đi đường bình an, mọi việc hanh thông, sớm ngày trở về mạnh khỏe.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] },
    { id: "cuoi-hoi", name: "Cưới hỏi", low: "cưới hỏi", good: [2, 4, 8], bad: [1, 6, 7, 11],
      prep: "Trầu cau, rượu, chè, bánh, hoa quả, hương, nến. Đặt lên bàn thờ gia tiên, hai họ cùng thắp hương.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy chư vị Tôn thần, ngài Thổ công, Táo quân cai quản trong nhà.",
        "Con kính lạy hương linh tổ tiên nội ngoại họ [họ].",
        "Hôm nay là {ngay}, gia đình con ngụ tại [địa chỉ].",
        "Nhân ngày [ăn hỏi, cưới] của con cháu là [tên chú rể] và [tên cô dâu], gia đình thành tâm sắm lễ trầu cau, hương hoa kính dâng.",
        "Cúi xin tổ tiên chứng giám, phù hộ cho đôi trẻ trăm năm hạnh phúc, thuận vợ thuận chồng, con cháu sum vầy.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] },
    { id: "dong-tho", name: "Động thổ, làm nhà", low: "động thổ", good: [3, 5, 8], bad: [0, 6, 7, 9, 10, 11],
      prep: "Hương, hoa, nến, trầu cau, hoa quả, xôi, gà luộc, rượu, đĩa gạo muối, vàng mã. Bày giữa khu đất, quay về hướng nhà.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy Hoàng thiên Hậu thổ, chư vị Tôn thần.",
        "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Thổ địa và các vị thần linh cai quản khu đất này.",
        "Hôm nay là {ngay}, tín chủ con là [họ tên], ngụ tại [địa chỉ].",
        "Gia đình con chọn ngày lành để động thổ làm [nhà ở, công trình] tại [địa chỉ khu đất], thành tâm sắm lễ kính cáo.",
        "Cúi xin chư vị cho phép khởi công, phù hộ việc xây dựng thuận lợi, thợ thuyền bình an, công trình vững bền.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] },
    { id: "nhap-trach", name: "Về nhà mới", low: "về nhà mới", good: [2, 4, 8], bad: [5, 6, 7, 11],
      prep: "Bếp lửa hoặc bếp mới, gạo, muối, nước. Mâm lễ có hương, hoa, hoa quả, xôi, gà luộc. Cúng ở nhà mới, người chủ ôm bát hương vào trước.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy chư vị Tôn thần, ngài Thổ công, Táo quân và các vị thần linh cai quản ngôi nhà này.",
        "Con kính lạy gia tiên nội ngoại họ [họ].",
        "Hôm nay là {ngay}, tín chủ con là [họ tên], nay dọn về ở tại [địa chỉ nhà mới].",
        "Gia đình con thành tâm sắm lễ kính cáo, xin phép cho cả nhà được về ở nơi đây.",
        "Cúi xin chư vị phù hộ cho gia đình con bình an, mạnh khỏe, làm ăn phát đạt, nhà cửa ấm êm.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] },
    { id: "mua-xe", name: "Mua xe mới", low: "mua xe", good: [2, 4, 8, 10], bad: [5, 6, 7, 9],
      prep: "Hương, hoa, trầu cau, hoa quả, xôi, gà luộc, rượu, nước, vàng mã. Bày trên bàn nhỏ trước đầu xe.",
      vk: ["Nam mô A Di Đà Phật! (3 lần)",
        "Con kính lạy chư vị Tôn thần, ngài Thổ công, ngài Bản cảnh Thành hoàng và các vị thần linh cai quản đường sá nơi đây.",
        "Hôm nay là {ngay}, tín chủ con là [họ tên], ngụ tại [địa chỉ].",
        "Con vừa sắm được chiếc xe [loại xe], biển số [biển số], thành tâm sắm lễ kính cáo.",
        "Cúi xin chư vị phù hộ cho con lái xe an toàn, đi đến nơi về đến chốn, xe bền máy tốt.",
        "Chúng con lễ bạc tâm thành, cúi xin chứng giám.",
        "Nam mô A Di Đà Phật! (3 lần)"] }
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.onclick = fn; return b; }
  function store(v) { try { if (v == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(v)); } catch (e) {} }
  function load() { try { var v = localStorage.getItem(KEY); return v == null || v === "" ? null : +v; } catch (e) { return null; } }
  function shift(s, n) { return L.jdToDate(L.jdFromDate(s.d, s.m, s.y) + n); }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }

  /* Quan hệ giữa tuổi x và ngày */
  function rel(I, x) {
    var T = L.tuoi(I.dayCan, I.dayChi);
    for (var i = 0; i < T.hop.length; i++) if (T.hop[i].chi === L.CHI[x]) return "hop";
    if (T.ky[0].chi === L.CHI[x]) return "xung";
    if (T.ky[1].chi === L.CHI[x]) return "hai";
    return "thuong";
  }
  function hoursFor(I, x) { var xc = (x + 6) % 12; return L.goodHours(I.dayChi).filter(function (h) { return h !== xc; }); }
  function judge(s, x, v) {
    var I = L.dayInfo(s.d, s.m, s.y), r = rel(I, x), G = L.dayGod(I.lunar.m, I.dayChi), tr = L.TRUC[I.truc], dc = L.CHI[I.dayChi];
    if (r === "xung" || r === "hai") return { lv: 0, why: "Ngày " + dc + (r === "xung" ? " xung" : " hại") + " tuổi " + L.CHI[x] + "." };
    if (v.bad.indexOf(I.truc) >= 0) return { lv: 0, why: "Trực " + tr + " không hợp " + v.low + "." };
    if (v.good.indexOf(I.truc) >= 0) {
      if (r === "hop" || G.good) return { lv: 2, why: "Trực " + tr + " hợp " + v.low + (r === "hop" ? ", ngày hợp tuổi bạn." : ", ngày hoàng đạo.") };
      return { lv: 1, why: "Trực " + tr + " hợp " + v.low + " nhưng là ngày hắc đạo, nhớ chọn giờ tốt." };
    }
    return { lv: 1, why: "Ngày bình thường, làm được nếu chọn giờ tốt." };
  }
  var LV = ["Không nên", "Tạm được", "Tốt"], LVC = ["bad", "ok", "good"];
  function nextGood(s, x, v, n) {
    var out = [], d = s;
    for (var i = 1; i <= 120 && out.length < n; i++) { d = shift(s, i); if (judge(d, x, v).lv === 2) out.push(d); }
    return out;
  }
  function dayLabel(s) { var I = L.dayInfo(s.d, s.m, s.y); return WDS[I.dow] + " " + s.d + "/" + s.m + " (âm " + I.lunar.d + "/" + I.lunar.m + ")"; }
  function lunarText(s) { var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar; return "ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "") + " năm " + I.year; }

  function copyText(t, b) {
    function done() { var o = b.textContent; b.textContent = "Đã chép"; setTimeout(function () { b.textContent = o; }, 1500); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fallback); return; } } catch (e) {}
    fallback();
    function fallback() { var ta = el("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
  }

  function mount(box, opts) {
    opts = opts || {};
    var today = opts.today || (opts.getDate ? opts.getDate() : null);
    var st = { x: load(), cur: opts.date || today, v: null, today: today };
    if (st.x != null && (st.x < 0 || st.x > 11 || isNaN(st.x))) st.x = null;

    function top(backText, backFn) {
      var h = el("div", "tz-top");
      if (backText) h.appendChild(btn("tz-back", "‹ " + backText, backFn));
      return h;
    }
    function dateBar() {
      var bar = el("div", "tz-date");
      bar.appendChild(btn("tz-arrow", "‹", function () { st.cur = shift(st.cur, -1); draw(); }));
      var mid = el("div", "tz-dmid"), I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y);
      mid.appendChild(el("b", null, (same(st.cur, st.today) ? "Hôm nay, " : "") + L.WD[I.dow].toLowerCase() + " " + st.cur.d + "/" + st.cur.m));
      mid.appendChild(el("span", null, "Âm lịch " + I.lunar.d + "/" + I.lunar.m + ", ngày " + I.day));
      bar.appendChild(mid);
      bar.appendChild(btn("tz-arrow", "›", function () { st.cur = shift(st.cur, 1); draw(); }));
      return bar;
    }

    function drawPick() {
      box.appendChild(top(opts.closeText || null, opts.onClose));
      box.appendChild(el("h2", "tz-h", "Bạn tuổi gì?"));
      box.appendChild(el("p", "tz-sub", "Chọn con giáp theo năm sinh âm lịch. Sinh trước Tết thì tính theo năm trước."));
      var g = el("div", "tz-grid"), ny = st.today ? st.today.y : 2026;
      L.CHI.forEach(function (c, i) {
        var b = btn("tz-pick", null, function () { st.x = i; store(i); st.v = null; draw(); });
        b.appendChild(el("b", null, c));
        b.appendChild(el("span", null, L.GIAP_VN[i]));
        var ys = []; for (var y = ny - 50; y <= ny - 6; y++) if ((y + 8) % 12 === i) ys.push(y);
        b.appendChild(el("small", null, ys.slice(-3).join(", ")));
        g.appendChild(b);
      });
      box.appendChild(g);
    }

    function drawViec() {
      var I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y), r = rel(I, st.x), dc = L.CHI[I.dayChi], xn = L.CHI[st.x];
      var t = top(opts.closeText || null, opts.onClose);
      t.appendChild(btn("tz-link", "Đổi tuổi", function () { st.x = null; store(null); draw(); }));
      box.appendChild(t);
      box.appendChild(el("h2", "tz-h", "Tuổi " + xn + " (" + L.GIAP_VN[st.x] + ")"));
      box.appendChild(dateBar());
      var sum = el("div", "tz-sum " + (r === "hop" ? "good" : r === "thuong" ? "ok" : "bad"));
      sum.appendChild(el("span", "tz-pill", r === "hop" ? "Hợp tuổi" : r === "thuong" ? "Bình thường" : "Kỵ tuổi"));
      sum.appendChild(el("p", null, r === "hop" ? "Ngày " + dc + " hợp tuổi " + xn + ". Làm việc lớn được." :
        r === "thuong" ? "Ngày " + dc + " không xung không hợp với tuổi " + xn + "." :
        "Ngày " + dc + (r === "xung" ? " xung" : " hại") + " tuổi " + xn + ". Việc lớn nên dời sang ngày khác."));
      box.appendChild(sum);
      var hrs = hoursFor(I, st.x), all = L.goodHours(I.dayChi);
      var gh = el("p", "tz-hours");
      gh.appendChild(el("span", "lab", "Giờ tốt cho bạn"));
      gh.appendChild(el("b", null, L.hoursShort(hrs)));
      box.appendChild(gh);
      if (hrs.length < all.length) box.appendChild(el("p", "tz-note", "Đã bỏ giờ " + L.CHI[(st.x + 6) % 12] + " vì xung tuổi bạn."));
      box.appendChild(el("h3", "tz-h3", "Bạn định làm gì?"));
      var ul = el("ul", "tz-list");
      VIEC.forEach(function (v) {
        var j = judge(st.cur, st.x, v), li = el("li");
        var b = btn("tz-row", null, function () { st.v = v; draw(); });
        b.appendChild(el("span", "tz-name", v.name));
        b.appendChild(el("span", "tz-pill " + LVC[j.lv], LV[j.lv]));
        li.appendChild(b); ul.appendChild(li);
      });
      box.appendChild(ul);
      box.appendChild(el("p", "tz-note", "Theo kinh nghiệm dân gian (12 Trực, giờ hoàng đạo, tuổi xung hợp), chỉ để tham khảo."));
    }

    function drawDetail() {
      var v = st.v, j = judge(st.cur, st.x, v), I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y);
      box.appendChild(top("Việc khác", function () { st.v = null; draw(); }));
      box.appendChild(el("h2", "tz-h", v.name));
      box.appendChild(el("p", "tz-sub", "Tuổi " + L.CHI[st.x] + ", " + dayLabel(st.cur)));
      var sum = el("div", "tz-sum " + LVC[j.lv]);
      sum.appendChild(el("span", "tz-pill", LV[j.lv]));
      sum.appendChild(el("p", null, j.why));
      box.appendChild(sum);
      if (j.lv > 0) {
        var gh = el("p", "tz-hours"); gh.appendChild(el("span", "lab", "Giờ đẹp")); gh.appendChild(el("b", null, L.hoursShort(hoursFor(I, st.x)))); box.appendChild(gh);
      }
      var ng = nextGood(st.cur, st.x, v, 3);
      box.appendChild(el("h3", "tz-h3", j.lv === 2 ? "Ngày đẹp khác" : "Ngày đẹp gần nhất"));
      if (ng.length) {
        var w = el("div", "tz-days");
        ng.forEach(function (d) { w.appendChild(btn("tz-day", dayLabel(d), function () { st.cur = d; draw(); })); });
        box.appendChild(w);
      } else box.appendChild(el("p", "tz-note", "Bốn tháng tới chưa có ngày nào đủ đẹp cho việc này với tuổi bạn."));
      box.appendChild(el("h3", "tz-h3", "Chuẩn bị"));
      box.appendChild(el("p", "tz-prep", v.prep));
      box.appendChild(el("h3", "tz-h3", "Văn khấn " + v.low));
      var lines = v.vk.map(function (s) { return s.replace("{ngay}", lunarText(st.cur)); });
      var q = el("blockquote", "vankhan tz-vk");
      lines.forEach(function (s, i) { if (i) q.appendChild(el("br")); q.appendChild(document.createTextNode(s)); });
      box.appendChild(q);
      var cb = btn("btn tz-copy", "Chép bài khấn", function () { copyText(lines.join("\n"), cb); });
      box.appendChild(cb);
      box.appendChild(el("p", "tz-note", "Điền họ tên, địa chỉ vào chỗ trong ngoặc. Mỗi nhà, mỗi vùng khấn một kiểu, quan trọng là lòng thành."));
    }

    function draw() {
      box.innerHTML = "";
      box.classList.add("tz");
      if (st.x == null) drawPick(); else if (!st.v) drawViec(); else drawDetail();
      if (opts.onDraw) opts.onDraw();
    }
    draw();
    return {
      setDate: function (s) { st.cur = s; draw(); },
      /* Nút quay lại của Android: trả về true nếu đã lùi được một bước */
      back: function () { if (st.v) { st.v = null; draw(); return true; } return false; },
      redraw: draw
    };
  }

  root.TuoiView = { mount: mount, VIEC: VIEC, judge: judge };

  /* Trang web xem-theo-tuoi.html: tự gắn vào #tuoi-app, đọc ngày từ ?d=YYYY-M-D */
  if (typeof document !== "undefined") {
    var auto = document.getElementById("tuoi-app");
    if (auto) {
      var p = {};
      try {
        new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric" })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
      } catch (e) { var dd = new Date(); p = { year: dd.getFullYear(), month: dd.getMonth() + 1, day: dd.getDate() }; }
      var today = { y: p.year, m: p.month, d: p.day }, start = today;
      var q = /[?&]d=(\d{4})-(\d{1,2})-(\d{1,2})/.exec(location.search);
      if (q) { var c = { y: +q[1], m: +q[2], d: +q[3] }; if (c.m >= 1 && c.m <= 12 && c.d >= 1 && c.d <= 31 && c.y >= 1900 && c.y <= 2199) start = c; }
      var first = true;
      mount(auto, { today: today, date: start, onDraw: function () {
        if (first) { first = false; return; }
        var hd = document.querySelector(".site-head"), off = hd ? hd.offsetHeight + 8 : 8, t = auto.getBoundingClientRect().top;
        if (t < off) window.scrollTo(0, window.pageYOffset + t - off);
      } });
    }
  }
})(typeof window !== "undefined" ? window : this);
