/* Tờ Lịch — Văn khấn: mùng 1, rằm, các lễ Tết và việc lớn, gom một chỗ cho dễ tìm.
   Ngày âm lịch trong bài khấn tự điền theo ngày cúng gần nhất (hoặc ngày đang xem trên tờ lịch).
   Bài khấn chép theo sách Văn khấn cổ truyền Việt Nam (NXB Văn hóa Thông tin). */
(function (root) {
  "use strict";
  var L = root.TLLunar || root.Lunar;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(j) { return L.jdToDate(j); }
  function lun(o) { return L.solar2lunar(o.d, o.m, o.y); }
  function monthName(Lu) { return "tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : ""); }
  function dayWord(d) { return d === 15 ? "Rằm" : d <= 10 ? "mùng " + d : String(d); }
  function khanDay(d) { return d === 15 ? "Rằm" : d === 1 ? "mồng Một" : d <= 10 ? "mồng " + d : String(d); }
  function lunarText(o) { var Lu = lun(o); return "ngày " + dayWord(Lu.d) + " " + monthName(Lu) + " năm " + L.yearCanChi(Lu.y); }
  function isLastOfChap(o) { var Lu = lun(o), n = lun(fromJd(jdOf(o) + 1)); return Lu.m === 12 && !Lu.leap && n.d === 1 && n.m === 1; }

  /* Ngày gần nhất (tính cả hôm nay) thỏa điều kiện, trong khoảng 400 ngày */
  function nextDay(from, test) {
    var j = jdOf(from);
    for (var i = 0; i < 400; i++) { var o = fromJd(j + i); if (test(o, lun(o))) return o; }
    return null;
  }

  /* Bài khấn chép theo sách "Văn khấn cổ truyền Việt Nam" (NXB Văn hóa Thông tin), đối chiếu nhiều nguồn.
     Chỉ thay chỗ để trống bằng ngày âm tự điền và [họ tên], [địa chỉ]. */
  var NAM_MO = "Nam mô A Di Đà Phật! (3 lần)";
  var NAM_MO_LAY = "Nam mô A Di Đà Phật! (3 lần, 3 lạy)";
  var LAY_PHAT = "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.";
  var KINH_LAY_PHAT = "Con kính lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.";
  var LE_BAC = "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.";
  var TEN = "Tín chủ (chúng) con là: [họ tên].";
  var NGU = "Ngụ tại: [địa chỉ].";

  var THO_CONG = { t: "Bài 1: Khấn Thổ công, thần linh", lines: [NAM_MO, LAY_PHAT,
    "Kính lạy ngài Hoàng thiên Hậu thổ chư vị Tôn thần.",
    "Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân, Ngũ phương Ngũ thổ, Phúc đức chính Thần.",
    "Con kính lạy các ngài Thần linh cai quản trong xứ này.",
    TEN, NGU,
    "Hôm nay là {ngay}.",
    "Tín chủ con thành tâm sắm sửa hương, hoa, lễ vật, kim ngân, trà quả, bày ra trước án. Đốt nén hương thơm kính mời: ngài Bản gia Đông trù Tư mệnh Táo phủ Thần quân, ngài Bản gia Thổ địa Long mạch Tôn thần, ngài Bản gia Ngũ phương Ngũ thổ, Phúc đức chính Thần.",
    "Cúi xin các Ngài thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù trì tín chủ chúng con toàn gia an ninh khang thái, vạn sự tốt lành, gia đạo hưng long thịnh vượng, sở cầu tất ứng, sở nguyện tòng tâm.",
    LE_BAC, NAM_MO] };
  function giaTien(tiet) { return { t: "Bài 2: Khấn gia tiên", lines: [NAM_MO, LAY_PHAT,
    "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
    "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.",
    "Con kính lạy Tổ tiên, Hiển khảo, Hiển tỷ, chư vị Hương linh (nếu cha mẹ còn sống thì đọc: Tổ khảo, Tổ tỷ).",
    TEN, NGU,
    "Hôm nay là {ngay}, gặp tiết " + tiet + ", tín chủ con nhờ ơn đức trời đất, chư vị Tôn thần, cù lao Tiên tổ, thành tâm sắm lễ, hương, hoa, trà quả, thắp nén tâm hương dâng lên trước án.",
    "Chúng con kính mời: Bản cảnh Thành hoàng chư vị Đại vương, ngài Bản xứ Thần linh Thổ địa, ngài Bản gia Táo quân, Ngũ phương, Long mạch, Tài thần. Cúi xin các ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật.",
    "Chúng con kính mời các cụ Tổ khảo, Tổ tỷ, chư vị Hương linh gia tiên nội ngoại họ [họ], cúi xin thương xót con cháu linh thiêng hiện về, chứng giám tâm thành, thụ hưởng lễ vật.",
    "Tín chủ con lại kính mời các vị Tiền chủ, Hậu chủ ngụ tại nhà này, đồng lâm án tiền, đồng lai hâm hưởng, phù hộ cho gia đình chúng con luôn luôn mạnh khỏe, mọi sự bình an, vạn sự tốt lành, làm ăn phát tài, gia đình hòa thuận.",
    LE_BAC, NAM_MO] }; }
  var LE_THANG = "Hương, hoa tươi, trầu cau, quả, chén nước sạch; lễ chay là chính, lễ mặn tùy nhà. Thường cúng buổi sáng hôm đó, có nhà cúng từ chiều hôm trước. Khấn Thổ công, thần linh trước, gia tiên sau.";

  var LIST = [
    { id: "mung1", group: "Hằng tháng", name: "Văn khấn mùng 1", label: "Mùng 1",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 1; }); },
      prep: LE_THANG, vk: [THO_CONG, giaTien("mồng Một")] },
    { id: "ram", group: "Hằng tháng", name: "Văn khấn ngày rằm", label: "Ngày rằm",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 15; }); },
      prep: LE_THANG, vk: [THO_CONG, giaTien("ngày Rằm")] },
    { id: "ong-tao", group: "Dịp Tết", name: "Văn khấn ông Công ông Táo", label: "Ông Công ông Táo",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 23 && Lu.m === 12 && !Lu.leap; }); },
      prep: "Mâm lễ mặn hoặc chay tùy nhà, ba bộ mũ áo (hai mũ ông, một mũ bà), cá chép sống hoặc cá giấy, hương hoa, trà quả, vàng mã. Miền Bắc thường cúng xong trước 12 giờ trưa ngày 23 tháng Chạp.",
      vk: [{ lines: [NAM_MO, LAY_PHAT,
        "Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân.",
        TEN, NGU,
        "Hôm nay, {ngay}, tín chủ chúng con thành tâm sắm sửa hương hoa phẩm luật, xiêm hài áo mũ, kính dâng Tôn thần. Thắp nén tâm hương, tín chủ con thành tâm kính bái.",
        "Chúng con kính mời ngài Đông trù Tư mệnh Táo phủ Thần quân hiển linh trước án, thụ hưởng lễ vật.",
        "Cúi xin Tôn thần gia ân xá tội cho mọi lỗi lầm trong năm qua gia chủ chúng con sai phạm.",
        "Xin Tôn thần ban phước lộc, phù hộ toàn gia chúng con, trai gái, già trẻ sức khỏe dồi dào, an khang thịnh vượng, vạn sự tốt lành.",
        "Chúng con lễ bạc tâm thành, kính lễ cầu xin, mong Tôn thần phù hộ độ trì.",
        NAM_MO] }] },
    { id: "tat-nien", group: "Dịp Tết", name: "Văn khấn tất niên", label: "Tất niên",
      when: function (from) { return nextDay(from, function (o) { return isLastOfChap(o); }); },
      prep: "Mâm cỗ tất niên tùy vùng (bánh chưng, giò, xôi, gà luộc, canh), hương hoa, trà quả, rượu. Cúng chiều ngày cuối năm, có nhà cúng sớm hơn một, hai hôm.",
      vk: [{ lines: [NAM_MO, KINH_LAY_PHAT,
        "Con kính lạy Hoàng thiên, Hậu thổ, chư vị Tôn thần.",
        "Con kính lạy ngài Kim niên Đương cai Thái tuế chí đức Tôn thần.",
        "Con kính lạy các ngài Bản cảnh Thành hoàng chư vị Đại vương.",
        "Con kính lạy ngài Bản xứ Thần linh Thổ địa Tôn thần.",
        "Con kính lạy các ngài Ngũ phương, Ngũ thổ, Long mạch, Tài thần, Bản gia Táo quân, cùng tất cả các vị Thần linh cai quản trong xứ này.",
        "Con kính lạy chư gia Cao tằng Tổ khảo, Cao tằng Tổ tỷ, tiên linh nội ngoại họ [họ].",
        "Hôm nay là {ngay}.",
        TEN, NGU,
        "Trước án kính cẩn thưa trình: Đông tàn sắp hết, năm kiệt tháng cùng, xuân tiết gần kề, minh niên sắp tới.",
        "Chúng con cùng toàn thể gia quyến sắm sanh phẩm vật hương hoa, cơm canh thịnh soạn, sửa lễ tất niên, dâng cúng Thiên Địa Tôn thần, phụng hiến Tổ tiên, truy niệm chư linh.",
        "Theo như thường lệ tuế trừ cáo tế, cúi xin chư vị Tôn thần, liệt vị gia tiên, bản xứ tiền hậu chư vị hương linh giáng lâm án tọa, phủ thùy chứng giám, thụ hưởng lễ vật, phù hộ toàn gia lớn bé trẻ già bình an thịnh vượng, bách sự như ý, vạn sự tốt lành, luôn luôn mạnh khỏe, gia đình hòa thuận.",
        "Thành tâm bái thỉnh, cúi xin chư vị Tôn thần và gia tiên nội ngoại chứng giám phù hộ độ trì.",
        NAM_MO_LAY] }] },
    { id: "giao-thua", group: "Dịp Tết", name: "Văn khấn giao thừa", label: "Giao thừa",
      when: function (from) { return nextDay(from, function (o) { return isLastOfChap(o); }); },
      prep: "Hai mâm lễ: một mâm ngoài trời (gà luộc, xôi, hoa quả, hương nến, gạo muối) và một mâm trên bàn thờ trong nhà. Cúng trong giờ Tý, từ 23 giờ đến 1 giờ sáng. Khấn ngoài trời trước, trong nhà sau.",
      vk: [{ t: "Bài 1: Cúng ngoài trời", lines: [NAM_MO, KINH_LAY_PHAT,
        "Con kính lạy Đức Đương lai hạ sinh Di Lặc Tôn Phật.",
        "Con kính lạy Đức Bồ tát Quán Thế Âm cứu nạn cứu khổ chúng sinh.",
        "Con kính lạy Hoàng thiên, Hậu thổ, chư vị Tôn thần.",
        "Con kính lạy ngài Cựu niên Hành khiển, cựu Hành binh chi thần, cựu Phán quan.",
        "Con kính lạy ngài Đương niên Hành khiển, đương niên Hành binh chi thần, đương niên Phán quan.",
        "Con kính lạy các ngài Ngũ phương, Ngũ hổ, Long mạch, Táo quân, chư vị Tôn thần.",
        "Nay là phút giao thừa năm {nam} với năm {nam_sau}.",
        "Chúng con là: [họ tên], sinh năm: [năm sinh], hành canh: [tuổi] tuổi, cư ngụ tại: [địa chỉ].",
        "Nhân phút thiêng liêng giao thừa vừa tới, năm cũ qua đi, đón mừng năm mới, tam dương khang thái, vạn tượng canh tân.",
        "Nay ngài Thái tuế Tôn thần trên vâng lệnh Ngọc Hoàng Thượng đế, giám sát vạn dân, dưới bảo hộ sinh linh, tảo trừ yêu nghiệt. Quan cũ về triều cửa khuyết, lưu phúc, lưu ân. Quan mới xuống thay, thể đức hiếu sinh, ban tài tiếp lộc.",
        "Nhân buổi tân xuân, tín chủ chúng con thành tâm sửa biện hương hoa phẩm vật, nghi lễ cung trần, dâng lên trước án, cúng dàng Phật, Thánh, dâng hiến Tôn thần, đốt nén tâm hương, dốc lòng bái thỉnh.",
        "Chúng con kính mời: ngài Cựu niên Đương cai Thái tuế, ngài Tân niên Đương cai Thái tuế chí đức Tôn thần, ngài Bản cảnh Thành hoàng chư vị Đại vương, ngài Bản xứ Thần linh Thổ địa, ngài Hỷ thần, Phúc đức chính thần, các ngài Ngũ phương, Ngũ thổ, Long mạch, Tài thần, chư vị Bản gia Táo quân và chư vị Thần linh cai quản ở trong xứ này, cúi xin giáng lâm trước án, thụ hưởng lễ vật.",
        "Nguyện cho tín chủ minh niên khang thái, vạn sự tốt lành, bốn mùa tám tiết được chữ bình an, gia đạo hưng long thịnh vượng, bách sự hanh thông, ngày ngày được hưởng ơn trời, Phật, chư vị Tôn thần.",
        "Chúng con kính cẩn tiến dâng lễ vật, thành tâm cầu nguyện. Cúi xin chín phương Trời, mười phương chư Phật cùng chư vị Tôn thần chứng giám, phù hộ độ trì.",
        NAM_MO_LAY] },
        { t: "Bài 2: Cúng trong nhà", lines: [NAM_MO,
        "Nam mô Đương lai hạ sinh Di Lặc Tôn Phật.",
        "Nam mô Đông phương giáo chủ Dược sư Lưu Ly Quang Vương Phật.",
        "Nam mô Đức Bồ tát Quán Thế Âm cứu nạn cứu khổ chúng sinh.",
        KINH_LAY_PHAT,
        "Con kính lạy Hoàng thiên, Hậu thổ, Long mạch, Táo quân, chư vị Tôn thần.",
        "Các cụ Tổ tiên nội ngoại chư vị tiên linh.",
        "Nay phút giao thừa năm {nam} với năm {nam_sau}.",
        "Chúng con là: [họ tên], sinh năm: [năm sinh], hành canh: [tuổi] tuổi, ngụ tại: [địa chỉ].",
        "Phút giao thừa vừa điểm, nay theo vận luật, tống cựu nghênh tân, giờ Tý đầu xuân, đón mừng Nguyên đán, tín chủ chúng con thành tâm tu biện hương hoa phẩm vật, nghi lễ cung trần, dâng lên trước án, cúng dâng Phật, Thánh, dâng hiến Tôn thần, tiến cúng Tổ tiên, đốt nén tâm hương, dốc lòng bái thỉnh.",
        "Chúng con kính mời: ngài Bản cảnh Thành hoàng chư vị Đại vương, ngài Bản xứ Thần linh Thổ địa, ngài Hỷ thần, Phúc đức chính thần, các ngài Ngũ phương, Ngũ thổ, Long mạch, Tài thần, các ngài Bản gia Táo phủ Thần quân và chư vị Thần linh cai quản ở trong xứ này. Cúi xin giáng lâm trước án, thụ hưởng lễ vật.",
        "Con lại kính mời các cụ tiên linh, Cao tằng Tổ khảo, Cao tằng Tổ tỷ, bá thúc đệ huynh, cô di tỷ muội, nội ngoại gia tộc, chư vị hương linh, cúi xin giáng phó linh sàng, thụ hưởng lễ vật.",
        "Tín chủ lại kính mời các vị vong linh tiền chủ, hậu chủ, y thảo phụ mộc ở trong đất này, nhân tiết giao thừa, giáng lâm trước án, chiêm ngưỡng tân xuân, thụ hưởng lễ vật.",
        "Nguyện cho tín chủ minh niên khang thái, vạn sự cát tường, bốn mùa được bình an, gia đạo hưng long, thịnh vượng.",
        "Tâm thành cầu nguyện, lễ bạc tiến dâng, cúi xin chứng giám.",
        NAM_MO_LAY] }] },
    { id: "mung1-tet", group: "Dịp Tết", name: "Văn khấn mùng 1 Tết", label: "Mùng 1 Tết",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 1 && Lu.m === 1 && !Lu.leap; }); },
      prep: "Mâm cỗ hoặc lễ chay tùy nhà, bánh chưng, hương hoa, trà quả, rượu. Cúng buổi sáng mùng 1 Tết. Khấn thần linh trước, gia tiên sau.",
      vk: [{ t: "Bài 1: Khấn thần linh", lines: [NAM_MO, LAY_PHAT,
        "Con kính lạy Đức Đương lai hạ sinh Di Lặc Tôn Phật.",
        "Con kính lạy Phật Trời, Hoàng thiên Hậu thổ.",
        "Con kính lạy chư vị Tôn thần.",
        "Hôm nay là ngày mồng 1 tháng Giêng, nhằm ngày Tết Nguyên đán đầu xuân, giải trừ gió đông lạnh lẽo, hung nghiệt tiêu tan, đón mừng Nguyên đán xuân thiên, mưa móc thấm nhuần, muôn vật tưng bừng đổi mới.",
        "Nơi nơi lễ tiết, chốn chốn tường trình.",
        "Tín chủ con là: [họ tên].", NGU,
        "Nhân tiết minh niên sắm sửa hương hoa, cơm canh lễ vật bày ra trước án, dâng cúng Thiên Địa Tôn thần.",
        "Thiết nghĩ Tôn thần hào khí sáng lòa, ân đức rộng lớn. Ngôi cao vạn trượng uy nghi, vị chính mười phương biến hiện. Lòng thành vừa khởi, Tôn đức cảm thông.",
        "Cúi xin giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật.",
        "Nguyện cho chúng con mọi người hoan hỷ vinh xương, con cháu cát tường khang kiện.",
        "Mong ơn Đương cảnh Thành hoàng, đội đức Tôn thần bản xứ. Hộ trì tín chủ, gia lộc gia ân, xá quá trừ tai. Đầu năm chí giữa, nửa năm chí cuối, sự nghiệp hanh thông, sở cầu như ý.",
        "Chúng con lòng thành kính lễ, cúi xin chư vị Tôn thần chứng giám, phù hộ độ trì.",
        NAM_MO_LAY] },
        { t: "Bài 2: Khấn gia tiên", lines: [NAM_MO_LAY, LAY_PHAT,
        "Con kính lạy Đức Đương lai hạ sinh Di Lặc Tôn Phật.",
        "Con kính lạy các cụ Tổ khảo, Tổ tỷ, bá thúc huynh đệ, đường thượng tiên linh và các hương hồn nội tộc, ngoại tộc.",
        "Hôm nay là ngày mồng 1 tháng Giêng năm {nam}, chúng con là: [họ tên], hiện cư ngụ tại: [địa chỉ].",
        "Nay theo tuế luật, âm dương vận hành tới tuần Nguyên đán, mồng một đầu xuân, mưa móc thấm nhuần, đón mừng năm mới.",
        "Con cháu tưởng niệm ân đức tổ tiên như trời cao biển rộng, khôn đem tấc cỏ báo đáp ba xuân.",
        "Do đó, chúng con cùng toàn thể con cháu trong nhà sửa sang lễ vật, oản quả hương hoa kính dâng trước án.",
        "Kính mời các cụ Cao tằng Tổ khảo, Cao tằng Tổ tỷ, bá thúc đệ huynh, cô di tỷ muội, nam nữ tử tôn nội ngoại, cúi xin thương xót con cháu, linh thiêng giáng về linh sàng, phù hộ độ trì con cháu năm mới an khang, mọi bề thuận lợi, sự nghiệp hanh thông, bốn mùa không hạn ách nào xâm hại, tám tiết có điềm lành tiếp ứng.",
        "Tín chủ chúng con đồng tâm kính mời các vị vong linh tiền chủ, hậu chủ ở trong đất này cùng về hâm hưởng, phù hộ cho chúng con được bách sự như ý, vạn sự cát tường.",
        "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin chứng giám, phù hộ độ trì.",
        NAM_MO_LAY] }] },
    { id: "hoa-vang", group: "Dịp Tết", name: "Văn khấn lễ tạ, hóa vàng", label: "Lễ tạ, hóa vàng",
      when: function (from) { return nextDay(from, function (o, Lu) { return Lu.d === 3 && Lu.m === 1 && !Lu.leap; }); },
      prep: "Mâm cỗ tạ, hương hoa, trà quả và vàng mã để hóa. Thường làm vào mùng 3 hoặc mùng 4 Tết, tùy nhà. Khấn xong, chờ hết một tuần hương rồi đem vàng mã đi hóa.",
      vk: [{ lines: [NAM_MO, KINH_LAY_PHAT,
        "Con kính lạy Hoàng thiên, Hậu thổ, Long mạch, Táo quân, chư vị Tôn thần.",
        "Con kính lạy ngài Đương niên Hành khiển, ngài Bản cảnh Thành hoàng, các ngài Thổ địa, Táo quân, Long mạch Tôn thần.",
        "Con kính lạy các cụ Tổ khảo, Tổ tỷ, nội ngoại tiên linh.",
        "Hôm nay là {ngay}.",
        "Chúng con là: [họ tên], [tuổi] tuổi, hiện cư ngụ tại: [địa chỉ].",
        "Thành tâm sửa biện hương hoa phẩm vật, phù tửu lễ nghi, cung bày trước án. Kính cẩn thưa trình: Tiệc xuân đã mãn, Nguyên đán đã qua, nay xin thiêu hóa kim ngân, lễ tạ Tôn thần, rước tiễn âm linh trở về âm cảnh.",
        "Kính xin lưu phúc, lưu ân, phù hộ độ trì dương cơ âm trạch, mọi chỗ tốt lành, con cháu được bách sự như ý, vạn sự bình an, tài lộc song toàn, gia đạo hưng vượng.",
        "Lòng thành kính cẩn, lễ bạc tiến dâng, lượng cả xét soi, cúi xin chứng giám.",
        NAM_MO] }] }
  ];

  function viecList() {
    var V = (root.TuoiView && root.TuoiView.VIEC) || [];
    return V.filter(function (v) { return v.vk && v.vk.length; }).map(function (v) {
      return { id: "viec-" + v.id, group: "Việc lớn", name: "Văn khấn " + v.low, label: v.name, prep: v.prep, vk: v.vk, viec: true, src: v.src };
    });
  }
  function all() { return LIST.concat(viecList()); }
  function find(id) { return all().filter(function (b) { return b.id === id; })[0]; }

  function fill(s, o) {
    if (!o) return s.split("{ngay}").join("[ngày, tháng âm lịch]").split("{nam_sau}").join("[năm mới]").split("{nam}").join("[năm âm lịch]");
    var Lu = lun(o);
    return s.split("{ngay}").join("ngày " + khanDay(Lu.d) + " " + monthName(Lu) + " năm " + L.yearCanChi(Lu.y))
      .split("{nam_sau}").join(L.yearCanChi(Lu.y + 1)).split("{nam}").join(L.yearCanChi(Lu.y));
  }
  function shortLine(o, today) {
    var n = jdOf(o) - jdOf(today);
    return L.WD[(jdOf(o) + 1) % 7] + " " + o.d + "/" + o.m + " · " + (n === 0 ? "hôm nay" : n === 1 ? "ngày mai" : "còn " + n + " ngày");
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
    var groups = {};
    all().forEach(function (b) { (groups[b.group] = groups[b.group] || []).push(b); });
    ["Hằng tháng", "Dịp Tết", "Việc lớn"].forEach(function (g) {
      if (!groups[g]) return;
      var card = el("section", "card vk-group");
      card.appendChild(el("h2", null, g));
      var ul = el("ul", "vk-list");
      groups[g].forEach(function (b) {
        var li = el("li"), bt = el("button", "vk-row"); bt.type = "button";
        bt.appendChild(el("b", null, b.label));
        var o = b.when ? b.when(today) : null;
        if (o) bt.appendChild(el("span", "meta", shortLine(o, today)));
        bt.addEventListener("click", function () { onOpen(b.id, o); });
        li.appendChild(bt); ul.appendChild(li);
      });
      card.appendChild(ul);
      box.appendChild(card);
    });
  }

  /* Một bài khấn. date: ngày cúng (null thì để trống chỗ ngày) */
  function renderOne(box, id, date, today) {
    var b = find(id); if (!b) return "";
    if (date === undefined) date = b.when ? b.when(today) : null;
    box.innerHTML = "";
    box.appendChild(el("h2", null, b.name));
    if (date) box.appendChild(el("p", "sub", "Ngày cúng: " + dateLine(date, today)));
    var cb = el("button", "btn solid tz-copy", "Chép bài khấn"); cb.type = "button";
    box.appendChild(cb);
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
    cb.addEventListener("click", function () { copyText(all.join("\n\n"), cb); });
    box.appendChild(el("p", "tz-note", (b.viec && !b.src ? "Bài khấn soạn theo lối văn khấn cổ truyền." : "Bài khấn chép theo sách Văn khấn cổ truyền Việt Nam (NXB Văn hóa Thông tin).") + " Điền họ tên, địa chỉ vào chỗ trong ngoặc vuông. Mỗi vùng, mỗi nhà có thể khấn khác, bạn đọc theo thói quen của gia đình."));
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
