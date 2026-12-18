/* Tờ Lịch — Xem theo tuổi: chọn tuổi → chọn việc → nên/không nên, giờ đẹp, ngày đẹp gần nhất, văn khấn.
   Dùng chung cho web và app. Cần lunar.js nạp trước. Chỉ để tham khảo theo kinh nghiệm dân gian. */
(function (root) {
  var L = root.Lunar;
  var WDS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

  /* Trực: 0 Kiến, 1 Trừ, 2 Mãn, 3 Bình, 4 Định, 5 Chấp, 6 Phá, 7 Nguy, 8 Thành, 9 Thu, 10 Khai, 11 Bế */
  var VIEC = [
    {
      "id": "khai-truong",
      "name": "Khai trương",
      "low": "khai trương",
      "good": [
        0,
        2,
        4,
        8,
        10
      ],
      "bad": [
        1,
        5,
        6,
        7,
        11
      ],
      "year": [],
      "dir": "tai",
      "prep": "Bình hoa (thường là cúc vạn thọ), mâm ngũ quả, xôi hoặc bánh chưng, chè, 3 chén nước, đôi nến, hương, trầu cau, bánh kẹo, rượu trắng, trà, đĩa gạo, đĩa muối, vàng mã, gà luộc hoặc heo quay tùy vùng. Bày ở cửa hàng, quay ra cửa chính.",
      "vk": [
        {
          "t": "",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy các ngài Ngũ phương, Ngũ thổ, Long mạch, Tài thần, Định phúc Táo quân, chư vị Tôn thần.",
            "Con kính lạy các Thần linh cai quản trong khu vực này.",
            "Tín chủ (chúng) con là: [họ tên].",
            "Hôm nay là {ngay}, tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương đăng hoa quả, thắp nén tâm hương dâng lên trước án, lòng thành tâu rằng: tín chủ con xây cất (hoặc thuê được) một [cửa hàng, văn phòng, nhà xưởng] tại: [địa chỉ].",
            "Nay chúng con muốn khai trương khởi đầu việc kinh doanh (hoặc sản xuất) phục vụ nhân sinh. Do đó chúng con chọn được ngày lành tháng tốt, sắm sanh lễ vật, cáo yết Tôn thần, dâng cúng Bách linh, cúi xin soi xét.",
            "Chúng con kính mời quan Đương niên, quan Đương cảnh, quan Thần linh Thổ địa, Định phúc Táo quân, các ngài Địa chúa Long mạch cùng tất cả các Thần linh cai quản khu vực này.",
            "Tín chủ chúng con lại xin phổ cáo với các vị Tiền chủ, Hậu chủ cùng chư vị Hương linh, y thảo phụ mộc ngụ trong khu vực này, xin mời các vị tới đây thụ hưởng lễ vật, phù trì tín chủ làm ăn buôn bán gặp nhiều may mắn, trăm sự thuận lợi.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ],
      "src": "sach"
    },
    {
      "id": "xuat-hanh",
      "name": "Xuất hành, đi xa",
      "low": "đi xa",
      "good": [
        0,
        8,
        10
      ],
      "bad": [
        1,
        4,
        5,
        6,
        7,
        9,
        11
      ],
      "year": [],
      "dir": "both",
      "prep": "Hương, hoa tươi, đĩa hoa quả, chén nước sạch, có thể thêm trầu cau. Thắp hương ở bàn thờ gia tiên trước giờ lên đường.",
      "vk": [
        {
          "t": "",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
            "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.",
            "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ] cùng hương linh gia tiên.",
            "Tín chủ (chúng) con là: [họ tên], ngụ tại: [địa chỉ].",
            "Hôm nay là {ngay}, tín chủ con thành tâm sắm lễ, hương hoa, trà quả, thắp nén tâm hương dâng lên trước án.",
            "Con sắp lên đường đi [nơi đến] để [học tập, làm ăn, công tác], kính cáo chư vị Tôn thần và Tổ tiên được biết.",
            "Cúi xin các ngài và Tổ tiên phù hộ cho con thượng lộ bình an, đi đến nơi về đến chốn, mọi việc hanh thông, cầu được ước thấy.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ]
    },
    {
      "id": "cuoi-hoi",
      "name": "Cưới hỏi",
      "low": "cưới hỏi",
      "good": [
        0,
        4,
        8,
        10
      ],
      "bad": [
        1,
        6,
        7,
        11
      ],
      "year": [
        "kimLau",
        "tamTai"
      ],
      "who": "cô dâu",
      "prep": "Trầu cau, rượu, chè, bánh, mâm ngũ quả, hoa, hương, nến. Đặt lên bàn thờ gia tiên, người chủ hôn đứng khấn.",
      "vk": [
        {
          "t": "",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
            "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.",
            "Con kính lạy các cụ Tổ tiên nội ngoại họ [họ], các vị Tiên linh cùng hương linh gia tiên.",
            "Tín chủ con là: [họ tên người chủ hôn], ngụ tại: [địa chỉ].",
            "Hôm nay là {ngay}, ngày lành tháng tốt, nhân lễ [ăn hỏi, thành hôn] của con (cháu) chúng con là [tên] kết duyên cùng [tên], gia đình chúng con thành tâm sắm lễ trầu cau, hương hoa, trà quả, dâng lên trước án.",
            "Chúng con kính cáo Tổ tiên, xin chứng giám cho đôi trẻ nên duyên vợ chồng.",
            "Cúi xin chư vị Tôn thần và Tổ tiên phù hộ cho đôi trẻ trăm năm hạnh phúc, thuận vợ thuận chồng, sớm sinh con cháu, gia đạo hưng long.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ]
    },
    {
      "id": "dong-tho",
      "name": "Động thổ, làm nhà",
      "low": "động thổ",
      "good": [
        4,
        5,
        8
      ],
      "bad": [
        0,
        3,
        6,
        7,
        9,
        10,
        11
      ],
      "year": [
        "kimLau",
        "hoangOc",
        "tamTai"
      ],
      "who": "chủ nhà",
      "prep": "Mâm ngũ quả, hoa, hương, nến, trầu cau, xôi, gà luộc hoặc heo quay, rượu, trà, nước, đĩa gạo, đĩa muối, vàng mã. Bày giữa khu đất, quay về hướng nhà sẽ xây.",
      "vk": [
        {
          "t": "",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
            "Con kính lạy Quan Đương niên.",
            "Con kính lạy các Tôn thần bản xứ.",
            "Tín chủ (chúng) con là: [họ tên].",
            "Ngụ tại: [địa chỉ].",
            "Hôm nay là {ngay}, tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, thắp nén tâm hương dâng lên trước án, có lời thưa rằng: Hôm nay tín chủ con khởi tạo ngôi đương cơ trụ trạch để làm nơi cư ngụ cho gia đình con cháu. Nay chọn được ngày lành tháng tốt, kính cáo chư vị linh thần, cúi mong soi xét và cho phép được động thổ.",
            "Tín chủ con lòng thành, lễ vật dâng lên trước án, thành tâm kính mời: ngài Kim niên Đương cai Thái tuế chí đức Tôn thần, ngài Bản cảnh Thành hoàng chư vị Đại vương, ngài Bản xứ Thần linh Thổ địa, ngài Định phúc Táo quân, các ngài Địa chúa Long mạch Tôn thần và tất cả các vị Thần linh cai quản trong khu vực này.",
            "Cúi xin các Ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, độ cho chúng con được vạn sự tốt lành, công việc hanh thông, chủ thợ được bình an, ngày tháng hưởng phần lợi lạc, âm phù dương trợ, sở cầu như ý, sở nguyện tòng tâm.",
            "Tín chủ lại xin phổ cáo với các vị Tiền chủ, Hậu chủ và các vị Hương linh, cô hồn y thảo phụ mộc phảng phất quanh khu vực này, xin mời các vị tới đây thụ hưởng lễ vật, phù trì tín chủ cũng như chủ thợ đôi bên, khiến cho an lạc, công việc chóng thành, muôn sự như ý.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ],
      "src": "sach"
    },
    {
      "id": "nhap-trach",
      "name": "Về nhà mới",
      "low": "về nhà mới",
      "good": [
        2,
        4,
        8,
        10
      ],
      "bad": [
        5,
        6,
        7,
        11
      ],
      "year": [
        "hoangOc",
        "tamTai"
      ],
      "who": "chủ nhà",
      "prep": "Mâm ngũ quả, hương, nến, hoa tươi; mâm mặn có xôi, gà luộc, heo quay hoặc trứng luộc, bánh chưng; rượu, trà, nước; bát hương, gạo, muối, vàng mã, trầu cau. Đặt bếp than ở cửa chính để gia chủ bước qua khi vào nhà. Khấn thần linh trước, gia tiên sau.",
      "vk": [
        {
          "t": "Bài 1: Khấn thần linh",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
            "Con kính lạy các ngài Thần linh bản xứ cai quản trong khu vực này.",
            "Tín chủ (chúng) con là: [họ tên].",
            "Hôm nay là {ngay}, tín chủ con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, thắp nén tâm hương dâng lên trước án. Trước bản tọa chư vị Tôn thần, tín chủ con kính cẩn tâu trình:",
            "Các vị Thần linh, thông minh chính trực, giữ ngôi tam thai, nắm quyền tạo hóa, thể đức hiếu sinh, phù hộ dân lành, bảo vệ sinh linh, nêu cao chính đạo.",
            "Nay gia đình chúng con hoàn tất tân gia, chọn được ngày lành dọn đến cư ngụ, kê giường nhóm lửa, kính lễ khánh hạ. Cầu xin chư vị minh Thần cho chúng con được nhập vào nhà mới tại: [địa chỉ nhà mới] và lập bát nhang thờ chư vị Tôn thần. Chúng con xin phép chư vị Tôn thần cho rước vong linh gia tiên chúng con về ở nơi này để thờ phụng.",
            "Chúng con cầu xin chư vị minh Thần gia ân tác phúc, độ cho gia quyến chúng con an ninh, khang thái, làm ăn tiến tới, tài lộc dồi dào, vạn sự như ý, vạn điều tốt lành.",
            "Tín chủ lại mời các vong linh Tiền chủ, Hậu chủ ở trong nhà này, đất này xin cùng về đây chiêm ngưỡng Tôn thần, thụ hưởng lễ vật, phù hộ cho tín chủ con sức khỏe dồi dào, an khang, thịnh vượng.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        },
        {
          "t": "Bài 2: Khấn gia tiên",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Kính lạy Tổ tiên nội ngoại họ [họ].",
            "Hôm nay là {ngay}.",
            "Gia đình chúng con mới dọn đến đây là: [địa chỉ nhà mới].",
            "Chúng con thành tâm sắm lễ, quả cau lá trầu, hương hoa trà quả, thắp nén tâm hương dâng lên trước ban thờ các cụ nội ngoại gia tiên. Nhờ hồng phúc tổ tiên, ông bà cha mẹ, chúng con đã tạo lập được ngôi nhà mới. Nhân chọn được ngày lành tháng tốt, thiết lập án thờ, kê giường nhóm lửa, kính lễ khánh hạ.",
            "Cúi xin các cụ, ông bà cùng chư vị Hương linh nội ngoại họ [họ] thương xót con cháu, chứng giám lòng thành, giáng phó linh sàng thụ hưởng lễ vật, phù hộ độ trì cho chúng con lộc tài vượng tiến, gia đạo hưng long, cháu con được bình an mạnh khỏe.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ],
      "src": "sach"
    },
    {
      "id": "mua-xe",
      "name": "Mua xe mới",
      "low": "mua xe",
      "good": [
        0,
        2,
        4,
        8,
        10
      ],
      "bad": [
        6,
        7,
        9,
        11
      ],
      "year": [],
      "prep": "Hoa, mâm ngũ quả, hương, nến, trầu cau, xôi, gà luộc, rượu, trà, nước, đĩa gạo, đĩa muối, vàng mã. Bày trên bàn nhỏ trước đầu xe.",
      "vk": [
        {
          "t": "",
          "lines": [
            "Nam mô A Di Đà Phật! (3 lần)",
            "Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.",
            "Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.",
            "Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.",
            "Con kính lạy các ngài Ngũ phương, Ngũ thổ, Long mạch, Tài thần cùng các vị Thần linh cai quản đường sá trong khu vực này.",
            "Tín chủ (chúng) con là: [họ tên], ngụ tại: [địa chỉ].",
            "Hôm nay là {ngay}, ngày lành tháng tốt, tín chủ con vừa sắm được chiếc xe [loại xe], biển số [biển số], thành tâm sửa biện hương hoa, lễ vật, trà quả, dâng lên trước án.",
            "Cúi xin các ngài chứng giám lòng thành, phù hộ cho tín chủ con lái xe an toàn, thượng lộ bình an, đi đến nơi về đến chốn, xe cộ bền tốt, công việc hanh thông.",
            "Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.",
            "Nam mô A Di Đà Phật! (3 lần)"
          ]
        }
      ]
    }
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.onclick = fn; return b; }
  var KEY_Y = "tl_namsinh";
  function store(v) { try { if (v == null) localStorage.removeItem(KEY_Y); else localStorage.setItem(KEY_Y, String(v)); } catch (e) {} }
  function load() { try { var v = +localStorage.getItem(KEY_Y); return v >= 1900 && v <= 2100 ? v : null; } catch (e) { return null; } }
  var KEY_G = "tl_gioi";
  function storeG(v) { try { localStorage.setItem(KEY_G, v); } catch (e) {} }
  function loadG() { try { var v = localStorage.getItem(KEY_G); return v === "nam" || v === "nu" ? v : null; } catch (e) { return null; } }
  function shift(s, n) { return L.jdToDate(L.jdFromDate(s.d, s.m, s.y) + n); }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function chiOf(by) { return (by + 8) % 12; }

  /* Quan hệ giữa tuổi (chi năm sinh x) và ngày */
  function rel(I, x) {
    var T = L.tuoi(I.dayCan, I.dayChi);
    for (var i = 0; i < T.hop.length; i++) if (T.hop[i].chi === L.CHI[x]) return "hop";
    if (T.ky[0].chi === L.CHI[x]) return "xung";
    if (T.ky[1].chi === L.CHI[x]) return "hai";
    return "thuong";
  }
  function kyOf(I) { return L.ngayKy(I.lunar.d, I.lunar.m, I.dayChi); }
  function hoursFor(I, x) { var xc = (x + 6) % 12; return L.goodHours(I.dayChi).filter(function (h) { return h !== xc; }); }
  /* Chấm một việc trong một ngày cho tuổi x: 2 Tốt, 1 Tạm được, 0 Không nên */
  function judge(s, x, v) {
    var I = L.dayInfo(s.d, s.m, s.y), r = rel(I, x), G = L.dayGod(I.lunar.m, I.dayChi), tr = L.TRUC[I.truc], dc = L.CHI[I.dayChi];
    var ks = kyOf(I), hard = ks.filter(function (k) { return !k.soft || k.soft.indexOf(v.id) < 0; }), soft = ks.filter(function (k) { return k.soft && k.soft.indexOf(v.id) >= 0; });
    if (hard.length) return { lv: 0, why: "Ngày " + hard.map(function (k) { return k.name; }).join(", ") + ": " + hard[0].note + "." };
    if (r === "xung") return { lv: 0, why: "Ngày " + dc + " xung tuổi " + L.CHI[x] + "." };
    if (v.bad.indexOf(I.truc) >= 0) return { lv: 0, why: "Trực " + tr + " không hợp " + v.low + "." };
    var good = v.good.indexOf(I.truc) >= 0;
    if (good && !soft.length && r !== "hai" && (r === "hop" || G.good)) return { lv: 2, why: "Trực " + tr + " hợp " + v.low + (r === "hop" ? ", ngày hợp tuổi bạn." : ", ngày hoàng đạo.") };
    if (soft.length) return { lv: 1, why: "Ngày " + soft[0].name + ", nên cẩn thận và chọn giờ tốt." };
    if (r === "hai") return { lv: 1, why: "Ngày " + dc + " hại tuổi " + L.CHI[x] + ", làm được nhưng nên chọn giờ tốt." };
    if (good) return { lv: 1, why: "Trực " + tr + " hợp " + v.low + " nhưng là ngày hắc đạo, nhớ chọn giờ tốt." };
    return { lv: 1, why: "Ngày bình thường, làm được nếu chọn giờ tốt." };
  }
  var LV = ["Không nên", "Tạm được", "Tốt"], LVC = ["bad", "ok", "good"];
  function nextGood(s, x, v, n) {
    var out = [], d;
    for (var i = 1; i <= 150 && out.length < n; i++) { d = shift(s, i); if (judge(d, x, v).lv === 2) out.push(d); }
    return out;
  }
  /* Ngày đẹp sắp tới cho tuổi x: mỗi ngày kèm những việc được chấm Tốt. Tính từ hôm nay, tối đa `span` ngày, lấy `n` ngày đầu. */
  function upcoming(from, x, n, span) {
    var out = [], d, vs;
    for (var i = 0; i < span && out.length < n; i++) {
      d = shift(from, i);
      vs = VIEC.filter(function (v) { return judge(d, x, v).lv === 2; });
      if (vs.length) out.push({ d: d, viec: vs, i: i });
    }
    return out;
  }
  function untilText(i) { return i === 0 ? "Hôm nay" : i === 1 ? "Ngày mai" : "Còn " + i + " ngày"; }
  function dayLabel(s) { var I = L.dayInfo(s.d, s.m, s.y); return WDS[I.dow] + " " + s.d + "/" + s.m + " (âm " + I.lunar.d + "/" + I.lunar.m + ")"; }
  function lunarText(s) { var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar; return "ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "") + " năm " + I.year; }
  /* Hạn của năm (Kim lâu, Hoang ốc, Tam tai) cho tuổi mụ trong năm âm của ngày đang xem */
  function yearChecks(N) {
    if (N.age < 15) return [];
    return [
      { key: "kimLau", label: "Kim lâu", bad: !!N.kimLau, text: N.kimLau ? "Phạm " + N.kimLau.replace("Kim lâu ", "") : "Không phạm" },
      { key: "hoangOc", label: "Hoang ốc", bad: !!(N.hoangOc && N.hoangOc.bad), text: N.hoangOc ? N.hoangOc.cung + (N.hoangOc.bad ? ", xấu" : ", tốt") : "" },
      { key: "tamTai", label: "Tam tai", bad: !!N.tamTai, text: N.tamTai ? "Năm thứ " + N.tamTai.lan + "/3" : "Không" }
    ];
  }

  function copyText(t, b) {
    function done() { var o = b.textContent; b.textContent = "Đã chép"; setTimeout(function () { b.textContent = o; }, 1500); }
    function fallback() { var ta = el("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fallback); return; } } catch (e) {}
    fallback();
  }

  function mount(box, opts) {
    opts = opts || {};
    var today = opts.today;
    var st = { by: load(), cur: opts.date || today, v: null, today: today };

    function top(backText, backFn) { var h = el("div", "tz-top"); if (backText) h.appendChild(btn("tz-back", "‹ " + backText, backFn)); return h; }
    function dateBar() {
      var bar = el("div", "tz-date"), I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y);
      bar.appendChild(btn("tz-arrow", "‹", function () { st.cur = shift(st.cur, -1); draw(); }));
      var mid = el("div", "tz-dmid");
      mid.appendChild(el("b", null, (same(st.cur, st.today) ? "Hôm nay, " : "") + L.WD[I.dow].toLowerCase() + " " + st.cur.d + "/" + st.cur.m + (st.cur.y !== st.today.y ? "/" + st.cur.y : "")));
      mid.appendChild(el("span", null, "Âm lịch " + I.lunar.d + "/" + I.lunar.m + ", ngày " + I.day));
      /* Bấm vào ngày để mở bảng chọn ngày của máy, khỏi phải bấm mũi tên từng ngày */
      var pk = el("input", "tz-pick"); pk.type = "date"; pk.min = "1920-01-01"; pk.max = "2099-12-31"; pk.setAttribute("aria-label", "Chọn ngày");
      pk.value = st.cur.y + "-" + ("0" + st.cur.m).slice(-2) + "-" + ("0" + st.cur.d).slice(-2);
      pk.addEventListener("change", function () { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pk.value); if (!p || +p[1] < 1920 || +p[1] > 2099) return; st.cur = { d: +p[3], m: +p[2], y: +p[1] }; draw(); });
      pk.addEventListener("click", function () { try { if (pk.showPicker) pk.showPicker(); } catch (e) {} });
      mid.appendChild(el("span", "tz-dhint", same(st.cur, st.today) ? "Bấm để chọn ngày khác" : "Bấm để đổi ngày"));
      mid.appendChild(pk);
      bar.appendChild(mid);
      bar.appendChild(btn("tz-arrow", "›", function () { st.cur = shift(st.cur, 1); draw(); }));
      bar.firstChild.setAttribute("aria-label", "Ngày trước"); bar.lastChild.setAttribute("aria-label", "Ngày sau");
      return bar;
    }

    function drawPick() {
      box.appendChild(top(opts.closeText || null, opts.onClose));
      box.appendChild(el("h2", "tz-h", "Bạn sinh năm nào?"));
      box.appendChild(el("p", "tz-sub", "Nhập năm sinh âm lịch. Sinh trước Tết thì nhập năm trước."));
      var f = el("form", "tz-form"), inp = el("input"), go = el("button", "btn solid", "Xem"), pv = el("p", "tz-preview");
      inp.type = "text"; inp.inputMode = "numeric"; inp.maxLength = 4; inp.placeholder = "Ví dụ 1996"; inp.setAttribute("aria-label", "Năm sinh"); inp.autocomplete = "off";
      go.type = "submit";
      var ly = L.dayInfo(st.cur.d, st.cur.m, st.cur.y).lunar.y;
      function val() { var y = +String(inp.value).replace(/\D/g, ""); return y >= 1920 && y <= ly ? y : null; }
      function preview() { var y = val(); if (!y) { pv.textContent = ""; return; } var N = L.namSinh(y, ly); pv.textContent = y + " là năm " + N.name + ", tuổi " + L.CHI[N.chi] + " (" + N.con + "), mệnh " + N.napAm + "."; }
      inp.addEventListener("input", preview);
      f.addEventListener("submit", function (e) { e.preventDefault(); var y = val(); if (!y) { pv.textContent = "Nhập năm sinh từ 1920 đến " + ly + "."; inp.focus(); return; } st.by = y; store(y); st.v = null; draw(); });
      f.appendChild(inp); f.appendChild(go); box.appendChild(f); box.appendChild(pv);
      setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 50);
    }

    function drawYear(N) {
      /* Xem được cả các năm khác: st.yo là số năm lệch so với năm âm của ngày đang xem */
      var base = N.lunarYear; st.yo = st.yo || 0;
      if (N.age + st.yo < 15) st.yo = 0;
      if (st.yo) N = L.namSinh(N.year, base + st.yo);
      var ys = yearChecks(N); if (!ys.length) return;
      var w = el("div", "tz-year"), hd = el("div", "tz-yhead");
      var pb = btn("tz-arrow sm", "‹", function () { st.yo -= 1; draw(); }), nb = btn("tz-arrow sm", "›", function () { st.yo += 1; draw(); });
      pb.setAttribute("aria-label", "Năm trước"); nb.setAttribute("aria-label", "Năm sau");
      if (N.age - 1 < 15 || st.yo <= -10) pb.disabled = true;
      if (st.yo >= 20) nb.disabled = true;
      hd.appendChild(pb);
      hd.appendChild(el("p", "tz-ytitle", "Năm " + N.yearName + " " + N.lunarYear + ", bạn " + N.age + " tuổi mụ"));
      hd.appendChild(nb); w.appendChild(hd);
      if (st.yo) { var bk = btn("tz-ynow", "Về năm " + base, function () { st.yo = 0; draw(); }); w.appendChild(bk); }
      var ul = el("ul", "tz-ylist");
      ys.forEach(function (c) { var li = el("li", c.bad ? "bad" : "good"); li.appendChild(el("span", null, c.label)); li.appendChild(el("b", null, c.text)); ul.appendChild(li); });
      w.appendChild(ul);
      /* Sao hạn, cung mệnh: nam nữ khác nhau nên hỏi ngay tại đây, không bắt nhập từ đầu */
      var g = loadG(), row = el("div", "tz-gioi");
      row.appendChild(el("span", "lab", "Sao hạn, cung mệnh"));
      [["nam", "Nam"], ["nu", "Nữ"]].forEach(function (o) {
        var b = btn("tz-gbtn" + (g === o[0] ? " on" : ""), o[1], function () { storeG(o[0]); draw(); });
        b.setAttribute("aria-pressed", g === o[0] ? "true" : "false"); row.appendChild(b);
      });
      w.appendChild(row);
      if (g) {
        var G = L.theoGioi(N.year, N.age, g === "nu"), u2 = el("ul", "tz-ylist two");
        var l1 = el("li", G.saoLv === 0 ? "bad" : G.saoLv === 2 ? "good" : ""); l1.appendChild(el("span", null, "Sao chiếu mệnh")); l1.appendChild(el("b", null, G.sao + (G.saoLv === 0 ? ", xấu" : G.saoLv === 2 ? ", tốt" : ", trung bình"))); u2.appendChild(l1);
        var l2 = el("li"); l2.appendChild(el("span", null, "Cung mệnh")); l2.appendChild(el("b", null, G.cung + ", " + (G.dong ? "Đông" : "Tây") + " tứ mệnh")); u2.appendChild(l2);
        w.appendChild(u2);
      } else w.appendChild(el("p", "tz-gnote", "Chọn Nam hoặc Nữ để xem."));
      box.appendChild(w);
    }

    function drawViec() {
      var I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y), x = chiOf(st.by), N = L.namSinh(st.by, I.lunar.y), r = rel(I, x), dc = L.CHI[I.dayChi], xn = L.CHI[x], ks = kyOf(I);
      var t = top(opts.closeText || null, opts.onClose);
      t.appendChild(btn("tz-link", "Đổi năm sinh", function () { st.by = null; st.yo = 0; store(null); draw(); }));
      box.appendChild(t);
      box.appendChild(el("h2", "tz-h", N.name + " " + st.by));
      box.appendChild(el("p", "tz-sub", "Tuổi " + xn + " (" + N.con + "), mệnh " + N.napAm));
      /* Tuổi hợp, tuổi kỵ của chính người xem: tam hợp, lục hợp; lục xung, lục hại */
      var hk = el("ul", "tz-ylist two tz-hk");
      [["good", "Hợp tuổi", [(x + 4) % 12, (x + 8) % 12, (13 - x) % 12]], ["bad", "Kỵ tuổi", [(x + 6) % 12, (19 - x) % 12]]].forEach(function (g) {
        var li = el("li", g[0]); li.appendChild(el("span", null, g[1])); li.appendChild(el("b", null, g[2].map(function (c) { return L.CHI[c]; }).join(", "))); hk.appendChild(li);
      });
      box.appendChild(hk);
      box.appendChild(dateBar());
      var cls = ks.length ? "bad" : r === "hop" ? "good" : r === "thuong" ? "ok" : "bad";
      var sum = el("div", "tz-sum " + cls);
      sum.appendChild(el("span", "tz-pill", ks.length ? "Ngày kỵ" : r === "hop" ? "Hợp tuổi" : r === "thuong" ? "Bình thường" : "Kỵ tuổi"));
      var msg = r === "hop" ? "Ngày " + dc + " hợp tuổi " + xn + "." : r === "thuong" ? "Ngày " + dc + " không xung không hợp với tuổi " + xn + "." : "Ngày " + dc + (r === "xung" ? " xung" : " hại") + " tuổi " + xn + ".";
      if (ks.length) msg = "Ngày " + ks.map(function (k) { return k.name; }).join(", ") + ", " + ks[0].note + ". " + msg;
      else if (r === "xung") msg += " Việc lớn nên dời sang ngày khác.";
      else if (r === "hai") msg += " Việc lớn nên cân nhắc, chọn giờ tốt.";
      else if (r === "hop") msg += " Làm việc lớn được.";
      sum.appendChild(el("p", null, msg));
      box.appendChild(sum);
      var hrs = hoursFor(I, x), all = L.goodHours(I.dayChi);
      var gh = el("p", "tz-hours"); gh.appendChild(el("span", "lab", "Giờ tốt cho bạn")); gh.appendChild(el("b", null, L.hoursShort(hrs))); box.appendChild(gh);
      if (hrs.length < all.length) box.appendChild(el("p", "tz-note", "Đã bỏ giờ " + L.CHI[(x + 6) % 12] + " vì xung tuổi bạn."));
      /* Hợp làm, Nên tránh trong ngày đang xem, tính theo tuổi người xem */
      var js = VIEC.map(function (v) { return judge(st.cur, x, v); });
      function names(lv) { var a = []; VIEC.forEach(function (v, i) { if (js[i].lv === lv) a.push(v.name); }); return a; }
      var gd = names(2), bd = names(0), dl = el("ul", "tz-ylist two tz-do");
      [["good", "Hợp làm", gd.length ? gd.join(", ") : "Chưa có việc lớn nào thật đẹp"], ["bad", "Nên tránh", bd.length ? bd.join(", ") : "Không có việc nào phải tránh"]].forEach(function (g) {
        var li = el("li", g[0]); li.appendChild(el("span", null, g[1])); li.appendChild(el("b", null, g[2])); dl.appendChild(li);
      });
      box.appendChild(dl);
      drawYear(N);
      box.appendChild(el("h3", "tz-h3", "Bạn định làm gì?"));
      var ul = el("ul", "tz-list");
      VIEC.forEach(function (v, vi) {
        var j = js[vi], li = el("li");
        var b = btn("tz-row", null, function () { st.v = v; draw(); });
        b.appendChild(el("span", "tz-name", v.name));
        b.appendChild(el("span", "tz-pill " + LVC[j.lv], LV[j.lv]));
        li.appendChild(b); ul.appendChild(li);
      });
      box.appendChild(ul);
      var up = upcoming(st.today, x, 4, 45);
      if (up.length) {
        box.appendChild(el("h3", "tz-h3", "Ngày đẹp sắp tới cho tuổi " + xn));
        var ru = el("ul", "tz-list");
        up.forEach(function (u) {
          var li = el("li"), b = btn("tz-row", null, function () { st.cur = u.d; st.v = u.viec.length === 1 ? u.viec[0] : null; draw(); try { box.scrollIntoView({ block: "start" }); } catch (e) {} });
          var nm = el("span", "tz-name", dayLabel(u.d));
          var sub = el("span", null, "Tốt cho " + u.viec.map(function (v) { return v.low; }).join(", "));
          sub.style.cssText = "display:block;font-weight:400;font-size:.95rem;color:var(--muted);margin-top:2px";
          nm.appendChild(sub);
          b.appendChild(nm);
          b.appendChild(el("span", "tz-pill good", untilText(u.i)));
          li.appendChild(b); ru.appendChild(li);
        });
        box.appendChild(ru);
      }
      box.appendChild(el("p", "tz-note", "Theo lịch dân gian: 12 Trực, ngày hoàng đạo, ngày kỵ (Tam nương, Nguyệt kỵ, Dương công, Thụ tử, Sát chủ) và tuổi xung hợp. Chỉ để tham khảo."));
    }

    function drawDetail() {
      var v = st.v, x = chiOf(st.by), j = judge(st.cur, x, v), I = L.dayInfo(st.cur.d, st.cur.m, st.cur.y), N = L.namSinh(st.by, I.lunar.y);
      box.appendChild(top("Việc khác", function () { st.v = null; draw(); }));
      box.appendChild(el("h2", "tz-h", v.name));
      box.appendChild(el("p", "tz-sub", N.name + " " + st.by + ", " + dayLabel(st.cur)));
      var sum = el("div", "tz-sum " + LVC[j.lv]);
      sum.appendChild(el("span", "tz-pill", LV[j.lv]));
      sum.appendChild(el("p", null, j.why));
      box.appendChild(sum);
      if (j.lv > 0) { var gh = el("p", "tz-hours"); gh.appendChild(el("span", "lab", "Giờ đẹp")); gh.appendChild(el("b", null, L.hoursShort(hoursFor(I, x)))); box.appendChild(gh); }
      if (v.dir) {
        var H = L.huong(I.dayCan), hd = el("p", "tz-hours");
        hd.appendChild(el("span", "lab", v.dir === "tai" ? "Hướng đón Tài thần" : "Hướng xuất hành"));
        hd.appendChild(el("b", null, v.dir === "tai" ? H.tai : "Hỷ thần " + H.hy + ", Tài thần " + H.tai));
        box.appendChild(hd);
      }
      /* Hạn năm liên quan tới việc này */
      var warn = yearChecks(N).filter(function (c) { return c.bad && v.year.indexOf(c.key) >= 0; });
      if (warn.length) {
        var wb = el("div", "tz-warn");
        wb.appendChild(el("b", null, "Lưu ý năm " + N.yearName));
        var parts = warn.map(function (c) { return c.key === "kimLau" ? "phạm " + N.kimLau : c.key === "hoangOc" ? "gặp cung " + N.hoangOc.cung : "đang năm thứ " + N.tamTai.lan + " Tam tai"; });
        wb.appendChild(el("p", null, "Tuổi " + N.name + " (" + N.age + " tuổi mụ) " + parts.join(", ") + ". Việc này thường xem theo tuổi " + v.who + ". Nhiều nhà mượn tuổi người khác để làm lễ hoặc chọn năm khác."));
        box.appendChild(wb);
      }
      var ng = nextGood(st.cur, x, v, 3);
      box.appendChild(el("h3", "tz-h3", j.lv === 2 ? "Ngày đẹp khác" : "Ngày đẹp gần nhất"));
      if (ng.length) {
        var w = el("div", "tz-days");
        ng.forEach(function (d) { w.appendChild(btn("tz-day", dayLabel(d), function () { st.cur = d; draw(); })); });
        box.appendChild(w);
      } else box.appendChild(el("p", "tz-note", "Năm tháng tới chưa có ngày nào đủ đẹp cho việc này với tuổi bạn."));
      box.appendChild(el("h3", "tz-h3", "Chuẩn bị"));
      box.appendChild(el("p", "tz-prep", v.prep));
      box.appendChild(el("h3", "tz-h3", "Văn khấn " + v.low));
      var ngay = lunarText(st.cur), all = [];
      v.vk.forEach(function (part) {
        var lines = part.lines.map(function (s) { return s.replace("{ngay}", ngay); });
        if (part.t) { box.appendChild(el("p", "tz-vkt", part.t)); all.push(part.t); }
        var q = el("blockquote", "vankhan tz-vk");
        lines.forEach(function (s, i) { if (i) q.appendChild(el("br")); q.appendChild(document.createTextNode(s)); });
        box.appendChild(q); all.push(lines.join("\n"));
      });
      var cb = btn("btn tz-copy", "Chép bài khấn", function () { copyText(all.join("\n\n"), cb); });
      box.appendChild(cb);
      box.appendChild(el("p", "tz-note", (v.src ? "Bài khấn chép theo sách Văn khấn cổ truyền Việt Nam (NXB Văn hóa Thông tin)." : "Bài khấn soạn theo lối văn khấn cổ truyền.") + " Điền họ tên, địa chỉ vào chỗ trong ngoặc vuông. Nếu in ra giấy thì sau khi khấn đem hóa cùng vàng mã. Mỗi vùng, mỗi nhà có thể khấn khác đôi chút, quan trọng nhất là lòng thành."));
    }

    function draw() {
      box.innerHTML = "";
      box.classList.add("tz");
      if (st.by == null) drawPick(); else if (!st.v) drawViec(); else drawDetail();
      if (opts.onDraw) opts.onDraw();
    }
    draw();
    return {
      setDate: function (s) { st.cur = s; draw(); },
      back: function () { if (st.v) { st.v = null; draw(); return true; } return false; },
      redraw: draw
    };
  }

  /* Tuổi đã lưu gặp ngày s ra sao (cho nút trên tờ lịch); chưa nhập năm sinh thì trả null */
  function status(s) {
    var by = load(); if (by == null) return null;
    var I = L.dayInfo(s.d, s.m, s.y), x = chiOf(by), r = rel(I, x), ks = kyOf(I);
    return { chi: L.CHI[x], text: ks.length ? "ngày kỵ" : r === "hop" ? "hợp tuổi" : r === "thuong" ? "bình thường" : "kỵ tuổi" };
  }
  root.TuoiView = { mount: mount, VIEC: VIEC, judge: judge, upcoming: upcoming, status: status };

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
