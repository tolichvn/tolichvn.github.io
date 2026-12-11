/* Tờ Lịch — Văn khấn: mùng 1, rằm, các lễ Tết và việc lớn, gom một chỗ cho dễ tìm.
   Ngày âm lịch trong bài khấn tự điền theo ngày cúng gần nhất (hoặc ngày đang xem trên tờ lịch).
   Bài khấn soạn theo lối văn khấn cổ truyền. */
(function (root) {
  "use strict";
  var L = root.TLLunar || root.Lunar;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(j) { return L.jdToDate(j); }
  function lun(o) { return L.solar2lunar(o.d, o.m, o.y); }
  function monthName(Lu) { return "tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : ""); }
  function dayWord(d) { return d === 15 ? "Rằm" : d <= 10 ? "mùng " + d : String(d); }
  function lunarText(o) { var Lu = lun(o); return "ngày " + dayWord(Lu.d) + " " + monthName(Lu) + " năm " + L.yearCanChi(Lu.y); }
  function isLastOfChap(o) { var Lu = lun(o), n = lun(fromJd(jdOf(o) + 1)); return Lu.m === 12 && !Lu.leap && n.d === 1 && n.m === 1; }

  /* Ngày gần nhất (tính cả hôm nay) thỏa điều kiện, trong khoảng 400 ngày */
  function nextDay(from, test) {
    var j = jdOf(from);
    for (var i = 0; i < 400; i++) { var o = fromJd(j + i); if (test(o, lun(o))) return o; }
    return null;
  }

  var KHAN_DAU = "Nam mô A Di Đà Phật! (3 lần)";
  var LAY_PHAT = "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.";
  var KET = ["Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin chứng giám.", KHAN_DAU];
  var TIN_CHU = "Tín chủ con là: [họ tên], cùng toàn thể gia đình, ngụ tại: [địa chỉ].";

  var THAN_LINH = { t: "Bài 1: Khấn thần linh", lines: [KHAN_DAU, LAY_PHAT,
    "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
    "Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân.",
    "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Thổ công và các vị Thần linh cai quản trong khu vực này.",
    TIN_CHU,
    "Hôm nay là {ngay}, tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương dâng lên trước án.",
    "Cúi xin chư vị Tôn thần thương xót tín chủ, giáng phúc lưu ân, phù hộ cho cả nhà bình an, mạnh khỏe, công việc hanh thông, gia đạo hòa thuận."].concat(KET) };
  var GIA_TIEN = { t: "Bài 2: Khấn gia tiên", lines: [KHAN_DAU,
    "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
    TIN_CHU,
    "Hôm nay là {ngay}, con cháu thành tâm sắm lễ, hương hoa, trà quả, kính dâng trước án.",
    "Kính mời các cụ Tổ tiên về chứng giám lòng thành, thụ hưởng lễ vật.",
    "Cúi xin Tổ tiên phù hộ cho con cháu bình an, mạnh khỏe, làm ăn thuận lợi, gia đình hòa thuận."].concat(KET) };
  var LE_THANG = "Hương, hoa tươi, đèn nến, nước sạch, trầu cau, hoa quả; cỗ chay hoặc mặn tùy nhà. Thường cúng buổi sáng hôm đó, có nhà cúng từ tối hôm trước. Khấn thần linh trước, gia tiên sau.";

  var LIST = [
    { id: "mung1", group: "Hằng tháng", name: "Văn khấn mùng 1", short: "Mùng 1 hằng tháng",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 1; }); },
      prep: LE_THANG, vk: [THAN_LINH, GIA_TIEN] },
    { id: "ram", group: "Hằng tháng", name: "Văn khấn ngày rằm", short: "Rằm hằng tháng",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 15; }); },
      prep: LE_THANG, vk: [THAN_LINH, GIA_TIEN] },
    { id: "ong-tao", group: "Dịp Tết", name: "Văn khấn ông Công ông Táo", short: "23 tháng Chạp",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 23 && Lu.m === 12 && !Lu.leap; }); },
      prep: "Mâm lễ mặn hoặc chay tùy nhà, ba bộ mũ áo (hai mũ ông, một mũ bà), cá chép sống hoặc cá giấy, hương hoa, trà quả, vàng mã. Cúng trước 12 giờ trưa ngày 23 tháng Chạp.",
      vk: [{ lines: [KHAN_DAU, LAY_PHAT,
        "Con kính lạy Đông trù Tư mệnh Táo phủ Thần quân.",
        TIN_CHU,
        "Hôm nay là {ngay}, tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương dâng lên trước án, kính tiễn Táo quân về chầu Ngọc Hoàng Thượng đế.",
        "Trong năm qua, gia đình con có điều gì sơ suất, lỗi lầm, cúi xin Tôn thần lượng thứ, tâu với Thiên đình những điều tốt đẹp.",
        "Cúi xin Tôn thần phù hộ cho cả nhà năm mới được bình an, mạnh khỏe, công việc hanh thông, gia đạo hưng long, vạn sự như ý."].concat(KET) }] },
    { id: "tat-nien", group: "Dịp Tết", name: "Văn khấn tất niên", short: "Chiều cuối năm",
      when: function (from) { return nextDay(from, function (o) { return isLastOfChap(o); }); },
      prep: "Mâm cỗ tất niên tùy vùng (bánh chưng, giò, xôi, gà luộc, canh), hương hoa, trà quả, rượu. Cúng chiều ngày cuối năm, có nhà cúng sớm hơn một, hai hôm.",
      vk: [{ lines: [KHAN_DAU, LAY_PHAT,
        "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Đông trù Tư mệnh Táo phủ Thần quân.",
        "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
        TIN_CHU,
        "Hôm nay là {ngay}, năm cũ sắp qua, gia đình con thành tâm sắm lễ tất niên, hương hoa, trà quả, kính dâng trước án.",
        "Tạ ơn chư vị Tôn thần và các cụ Tổ tiên đã che chở cho cả nhà trong năm {nam}.",
        "Kính mời các cụ Tổ tiên về đón Tết cùng con cháu, cúi xin phù hộ cho cả nhà sang năm {nam_sau} bình an, mạnh khỏe, làm ăn thuận lợi."].concat(KET) }] },
    { id: "giao-thua", group: "Dịp Tết", name: "Văn khấn giao thừa", short: "Đêm giao thừa",
      when: function (from) { return nextDay(from, function (o) { return isLastOfChap(o); }); },
      prep: "Hai mâm lễ: một mâm ngoài trời (gà luộc, xôi, hoa quả, hương nến, vàng mã) và một mâm trên bàn thờ gia tiên. Cúng đúng lúc chuyển sang năm mới, khoảng 23 giờ đến 0 giờ. Khấn ngoài trời trước, trong nhà sau.",
      vk: [{ t: "Bài 1: Cúng ngoài trời", lines: [KHAN_DAU, LAY_PHAT,
        "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
        "Con kính lạy ngài Cựu niên Đương cai Hành khiển, Phán quan cùng chư vị Tôn thần năm cũ.",
        "Con kính lạy ngài Tân niên Đương cai Hành khiển, Phán quan cùng chư vị Tôn thần năm mới.",
        "Con kính lạy các ngài Bản cảnh Thành hoàng, Bản xứ Thổ địa, Táo phủ Thần quân, Long mạch Tôn thần.",
        TIN_CHU,
        "Nay phút giao thừa đêm {ngay_ngan}, năm {nam} đã hết, năm {nam_sau} đến. Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, bày ra trước trời, kính tiễn các ngài năm cũ, kính đón các ngài năm mới.",
        "Cúi xin các ngài phù hộ cho cả nhà năm mới được bình an, mạnh khỏe, công việc hanh thông, gia đạo hưng long, vạn sự như ý."].concat(KET) },
        { t: "Bài 2: Cúng trong nhà, khấn gia tiên", lines: [KHAN_DAU,
        "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
        TIN_CHU,
        "Nay phút giao thừa đêm {ngay_ngan}, năm {nam} đã hết, năm {nam_sau} đến. Con cháu thành tâm sắm lễ, hương hoa, trà quả, kính dâng trước án.",
        "Kính mời các cụ Tổ tiên về ăn Tết cùng con cháu, chứng giám lòng thành.",
        "Cúi xin Tổ tiên phù hộ cho con cháu năm mới bình an, mạnh khỏe, làm ăn thuận lợi, gia đình hòa thuận."].concat(KET) }] },
    { id: "mung1-tet", group: "Dịp Tết", name: "Văn khấn mùng 1 Tết", short: "Sáng mùng 1 Tết",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 1 && Lu.m === 1 && !Lu.leap; }); },
      prep: "Mâm cỗ hoặc lễ chay tùy nhà, bánh chưng, hương hoa, trà quả, rượu. Cúng buổi sáng mùng 1 Tết.",
      vk: [{ lines: [KHAN_DAU, LAY_PHAT,
        "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Đông trù Tư mệnh Táo phủ Thần quân.",
        "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
        TIN_CHU,
        "Hôm nay là {ngay}, ngày đầu năm mới {nam}. Con cháu thành tâm sắm lễ, hương hoa, trà quả, kính dâng trước án.",
        "Kính mời chư vị Tôn thần và các cụ Tổ tiên về chứng giám lòng thành, thụ hưởng lễ vật.",
        "Cúi xin phù hộ cho cả nhà năm mới bình an, mạnh khỏe, công việc hanh thông, gia đạo hưng long, vạn sự như ý."].concat(KET) }] },
    { id: "hoa-vang", group: "Dịp Tết", name: "Văn khấn lễ tạ, hóa vàng", short: "Mùng 3 hoặc mùng 4 Tết",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 3 && Lu.m === 1 && !Lu.leap; }); },
      prep: "Mâm cỗ tạ, hương hoa, trà quả và vàng mã để hóa. Thường làm vào mùng 3 hoặc mùng 4 Tết, tùy nhà. Khấn xong, chờ hết một tuần hương rồi đem vàng mã đi hóa.",
      vk: [{ lines: [KHAN_DAU, LAY_PHAT,
        "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Đông trù Tư mệnh Táo phủ Thần quân.",
        "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
        TIN_CHU,
        "Hôm nay là {ngay}. Mấy ngày Tết vừa qua, con cháu được đón các cụ về ăn Tết, nay thành tâm sắm lễ tạ, hóa vàng, kính tiễn các cụ Tổ tiên trở về nơi âm cảnh.",
        "Cúi xin chư vị Tôn thần và các cụ Tổ tiên phù hộ cho con cháu cả năm {nam} bình an, mạnh khỏe, làm ăn thuận lợi, gia đạo hưng long."].concat(KET) }] }
  ];

  function viecList() {
    var V = (root.TuoiView && root.TuoiView.VIEC) || [];
    return V.filter(function (v) { return v.vk && v.vk.length; }).map(function (v) {
      return { id: "viec-" + v.id, group: "Việc lớn", name: "Văn khấn " + v.low, short: v.name, prep: v.prep, vk: v.vk, viec: true };
    });
  }
  function all() { return LIST.concat(viecList()); }
  function find(id) { return all().filter(function (b) { return b.id === id; })[0]; }

  function fill(s, o) {
    if (!o) return s.replace("{ngay}", "[ngày, tháng âm lịch]");
    var Lu = lun(o);
    return s.replace("{ngay_ngan}", "ngày " + dayWord(Lu.d) + " " + monthName(Lu)).replace("{ngay}", lunarText(o)).replace("{nam_sau}", L.yearCanChi(Lu.y + 1)).replace("{nam}", L.yearCanChi(Lu.y));
  }
  function dateLine(o, today) {
    var Lu = lun(o), n = jdOf(o) - jdOf(today);
    var rel = n === 0 ? "hôm nay" : n === 1 ? "ngày mai" : n > 1 ? "còn " + n + " ngày" : "";
    return L.WD[(jdOf(o) + 1) % 7] + " " + o.d + "/" + o.m + "/" + o.y + " (âm " + Lu.d + "/" + Lu.m + ")" + (rel ? ", " + rel : "");
  }

  function copyText(t, b) {
    function done() { var o = b.textContent; b.textContent = "Đã chép"; setTimeout(function () { b.textContent = o; }, 1500); }
    function fallback() { var ta = el("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fallback); return; } } catch (e) {}
    fallback();
  }

  /* Danh sách các bài, chia nhóm */
  function renderList(box, today, onOpen) {
    box.innerHTML = "";
    box.appendChild(el("p", "vk-intro", "Chọn bài để xem. Ngày âm lịch trong bài tự điền theo ngày cúng gần nhất, có nút chép bài."));
    var groups = {};
    all().forEach(function (b) { (groups[b.group] = groups[b.group] || []).push(b); });
    ["Hằng tháng", "Dịp Tết", "Việc lớn"].forEach(function (g) {
      if (!groups[g]) return;
      var card = el("section", "card vk-group");
      card.appendChild(el("h2", null, g));
      var ul = el("ul", "vk-list");
      groups[g].forEach(function (b) {
        var li = el("li"), bt = el("button", "vk-row"); bt.type = "button";
        bt.appendChild(el("b", null, b.name));
        var o = b.when ? b.when(today) : null;
        bt.appendChild(el("span", "meta", o ? b.short + " · " + dateLine(o, today) : b.short));
        bt.addEventListener("click", function () { onOpen(b.id, o); });
        li.appendChild(bt); ul.appendChild(li);
      });
      card.appendChild(ul);
      box.appendChild(card);
    });
  }

  /* Một bài khấn. date: ngày cúng (null thì để trống chỗ ngày) */
  function renderOne(box, id, date, today, onTuoi) {
    var b = find(id); if (!b) return "";
    if (date === undefined) date = b.when ? b.when(today) : null;
    box.innerHTML = "";
    box.appendChild(el("h2", null, b.name));
    if (date) box.appendChild(el("p", "sub", "Ngày cúng: " + dateLine(date, today)));
    box.appendChild(el("h3", "tz-h3", "Chuẩn bị"));
    box.appendChild(el("p", "tz-prep", b.prep));
    var all = [];
    b.vk.forEach(function (part) {
      var lines = part.lines.map(function (s) { return fill(s, date); });
      if (part.t) { box.appendChild(el("h3", "tz-h3", part.t)); all.push(part.t); }
      var q = el("blockquote", "vankhan tz-vk");
      lines.forEach(function (s, i) { if (i) q.appendChild(el("br")); q.appendChild(document.createTextNode(s)); });
      box.appendChild(q); all.push(lines.join("\n"));
    });
    var cb = el("button", "btn solid tz-copy", "Chép bài khấn"); cb.type = "button";
    cb.addEventListener("click", function () { copyText(all.join("\n\n"), cb); });
    box.appendChild(cb);
    if (b.viec && onTuoi) {
      var tb = el("button", "btn vk-tuoi", "Chọn ngày đẹp cho việc này theo tuổi"); tb.type = "button";
      tb.addEventListener("click", onTuoi); box.appendChild(tb);
    }
    box.appendChild(el("p", "tz-note", "Bài khấn soạn theo lối văn khấn cổ truyền. Điền họ tên, địa chỉ vào chỗ trong ngoặc vuông. Mỗi vùng, mỗi nhà có thể khấn khác, bạn đọc theo thói quen của gia đình."));
    return b.name;
  }

  /* Ngày đang xem có lễ cúng không (hoặc mai có), để hiện nút trên tờ lịch */
  function forDay(o) {
    var Lu = lun(o), next = fromJd(jdOf(o) + 1), Ln = lun(next);
    if (Lu.d === 1 && Lu.m === 1 && !Lu.leap) return { id: "mung1-tet", label: "Văn khấn mùng 1 Tết", date: o };
    if (Lu.d === 3 && Lu.m === 1 && !Lu.leap) return { id: "hoa-vang", label: "Văn khấn lễ tạ, hóa vàng", date: o };
    if (isLastOfChap(o)) return { id: "giao-thua", label: "Văn khấn giao thừa", date: o };
    if (Lu.d === 23 && Lu.m === 12 && !Lu.leap) return { id: "ong-tao", label: "Văn khấn ông Công ông Táo", date: o };
    if (Ln.d === 23 && Ln.m === 12 && !Ln.leap) return { id: "ong-tao", label: "Văn khấn ông Công ông Táo (ngày mai)", date: next };
    if (Lu.d === 1) return { id: "mung1", label: "Văn khấn mùng 1", date: o };
    if (Lu.d === 15) return { id: "ram", label: "Văn khấn ngày rằm", date: o };
    if (Ln.d === 1 && !(Ln.m === 1 && !Ln.leap)) return { id: "mung1", label: "Văn khấn mùng 1 (ngày mai)", date: next };
    if (Ln.d === 15) return { id: "ram", label: "Văn khấn ngày rằm (ngày mai)", date: next };
    return null;
  }

  root.VanKhan = { renderList: renderList, renderOne: renderOne, forDay: forDay, find: find, lunarText: lunarText };
})(this);
