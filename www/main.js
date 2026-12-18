/* Tờ Lịch Vạn Niên — phần chạy của app. Cần lunar.js nạp trước. */
(function () {
  "use strict";
  var L = window.Lunar;
  function $(id) { return document.getElementById(id); }
  function txt(el, t) { if (el) el.textContent = t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- Plugin của máy (chỉ có khi chạy trong app) ---------- */
  var Cap = window.Capacitor;
  var native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var Notif = native && window.capacitorLocalNotifications ? window.capacitorLocalNotifications.LocalNotifications : null;
  var AppP = native && window.capacitorApp ? window.capacitorApp.App : null;

  /* ---------- Ngày giờ theo đồng hồ của máy: người ở múi giờ nào thấy "hôm nay" của nơi đó ---------- */
  function nowVN() {
    var d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds() };
  }
  /* Mốc thời gian (ms) của giờ h:mi ngày d/m/y theo giờ của máy */
  function vnTime(d, m, y, h, mi) { return new Date(y, m - 1, d, h, mi || 0).getTime(); }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function jdOf(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(jd) { var r = L.jdToDate(jd); return { y: r.y, m: r.m, d: r.d }; }
  function fmt(o, cap) { var w = L.WD[(jdOf(o) + 1) % 7]; return (cap ? w : w.charAt(0).toLowerCase() + w.slice(1)) + ", " + o.d + "/" + o.m + "/" + o.y; }
  /* Viết thường chữ đầu tên ngày để ghép vào câu, giữ hoa chữ Tết */
  function lc(name) { if (/^Ông Công/.test(name)) return "ngày cúng ông Công ông Táo"; if (/^Tết/.test(name)) return name; return name.charAt(0).toLowerCase() + name.slice(1); }
  function lunarName(Lu) { return Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : ""); }

  var TRUC_DO = [["Khai trương", "Xuất hành", "Cưới hỏi"], ["Dọn dẹp", "Chữa bệnh", "Cúng giải hạn"], ["Cúng lễ", "Cầu tài, mở hàng", "Họp mặt, mở tiệc"], ["Sửa sang nhẹ", "Hòa giải", "Giao dịch nhỏ"], ["Cưới hỏi", "Ký hợp đồng", "Về nhà mới"], ["Xây sửa", "Cất giữ tài sản", "Trồng trọt"], ["Phá dỡ đồ cũ", "Chữa bệnh"], ["Cúng lễ", "Nghỉ ngơi"], ["Khai trương", "Cưới hỏi", "Về nhà mới"], ["Thu hoạch", "Thu nợ", "Nhập kho"], ["Khai trương", "Cưới hỏi", "Nhập học"], ["Đắp vá, xây tường", "Cất giữ"]];
  var TRUC_AVOID = [["Động thổ, đào đất", "Mở kho"], ["Cưới hỏi", "Khai trương", "Đi xa"], ["Kiện tụng", "Nhậm chức"], ["Khởi công lớn", "Tranh chấp"], ["Kiện tụng", "Đi xa"], ["Khai trương", "Đi xa, dọn nhà"], ["Khai trương", "Cưới hỏi", "Ký kết"], ["Việc lớn", "Đi xa", "Leo cao, đi thuyền"], ["Kiện tụng", "Tranh chấp"], ["Khởi công", "Đi xa", "Chi tiền lớn"], ["Động thổ", "Mai táng"], ["Khai trương", "Đi xa", "Khởi đầu việc mới"]];
  var SAYINGS = ["Có thờ có thiêng, có kiêng có lành.", "Lòng tham không đáy.", "Có chí làm quan, có gan làm giàu.", "Một chữ cũng là thầy, nửa chữ cũng là thầy.", "Ăn mày là ai, ăn mày là ta, đói cơm rách áo hóa ra ăn mày.", "Công lênh chẳng quản bao lâu, ngày nay nước bạc ngày sau cơm vàng.", "Trọng nghĩa khinh tài.", "Ở đâu quen đấy.", "Mưa dầm thấm lâu.", "Có thực mới vực được đạo.", "Đói ăn rau, đau uống thuốc.", "Ngày làm tháng ăn.", "Sai một li, đi một dặm.", "No bụng đói con mắt.", "Tháng tám nắng rám trái bưởi.", "Đi thưa về gửi.", "Người ta đi cấy lấy công, tôi nay đi cấy còn trông nhiều bề.", "Ở bầu thì tròn, ở ống thì dài.", "Chọn mặt gửi vàng.", "Chơi dao có ngày đứt tay.", "Đẹp nết hơn đẹp người.", "Kiến tha lâu cũng đầy tổ.", "Gió mùa thu mẹ ru con ngủ, năm canh chầy thức đủ vừa năm.", "Dao năng liếc thì sắc, người năng chào thì quen.", "Muốn ăn thì lăn vào bếp.", "Tre non dễ uốn.", "Có nuôi con mới biết lòng cha mẹ.", "Tình làng nghĩa xóm.", "Ở sao cho vừa lòng người, ở rộng người cười, ở hẹp người chê.", "Không thầy đố mày làm nên.", "Tốt gỗ hơn tốt nước sơn.", "Vàng thật không sợ lửa.", "Lấy công làm lãi.", "Chị ngã em nâng.", "Làm trai cho đáng nên trai, xuống đông đông tĩnh, lên đoài đoài yên.", "Ăn một mình đau tức, làm một mình cực thân.", "Thuận vợ thuận chồng, tát biển Đông cũng cạn.", "Chọn bạn mà chơi.", "Nắng chóng trưa, mưa chóng tối.", "Ở hiền thì lại gặp lành, những người nhân đức trời dành phúc cho.", "Thân em như tấm lụa đào, phất phơ giữa chợ biết vào tay ai.", "Siêng làm thì có, siêng học thì hay.", "Già néo đứt dây.", "Chị em như chuối nhiều tàu, tấm lành che tấm rách đừng nói nhau nặng lời.", "Anh em khinh trước, làng nước khinh sau.", "Giàu vì bạn, sang vì vợ.", "Ruộng bề bề không bằng nghề trong tay.", "Người đẹp vì lụa, lúa tốt vì phân.", "Thắng bại là chuyện thường của nhà binh.", "Ăn có nhai, nói có nghĩ.", "Khôn ngoan đối đáp người ngoài, gà cùng một mẹ chớ hoài đá nhau.", "Ăn cơm không rau như đau không thuốc.", "Tháng giêng rét đài, tháng hai rét lộc, tháng ba rét nàng Bân.", "Có làm thì mới có ăn, không dưng ai dễ đem phần đến cho.", "Nói lời phải giữ lấy lời, đừng như con bướm đậu rồi lại bay.", "Ếch chết tại miệng.", "Ôn cố tri tân.", "Văn hay chẳng luận đặt dài.", "Một lòng thờ mẹ kính cha, cho tròn chữ hiếu mới là đạo con.", "Tối lửa tắt đèn có nhau.", "Năng nhặt chặt bị.", "Mống dài trời lụt, mống cụt trời mưa.", "Hà Nội ba mươi sáu phố phường.", "Trăm hay không bằng tay quen.", "Ăn trông nồi, ngồi trông hướng.", "Thêm bạn bớt thù.", "Bao giờ cho đến tháng mười, thổi nồi cơm nếp vừa cười vừa ăn.", "Một người lo bằng kho người làm.", "Chồng giận thì vợ bớt lời, cơm sôi nhỏ lửa chẳng đời nào khê.", "Con người có tổ có tông, như cây có cội như sông có nguồn.", "Muốn giàu nuôi cá, muốn khá nuôi heo.", "Ruộng sâu trâu nái.", "Tham bát bỏ mâm.", "Bây giờ mận mới hỏi đào, vườn hồng đã có ai vào hay chưa.", "Rủ nhau xem cảnh Kiếm Hồ, xem cầu Thê Húc, xem chùa Ngọc Sơn.", "Bà con vì tổ vì tiên, không phải vì tiền vì gạo.", "Ngồi ăn núi lở.", "Một con ngựa đau, cả tàu bỏ cỏ.", "Phép vua thua lệ làng.", "Con nhà tông không giống lông cũng giống cánh.", "Sông có khúc, người có lúc.", "Gió đông là chồng lúa chiêm, gió bấc là duyên lúa mùa.", "Áo năng may năng mới, người năng tới năng thân.", "Một kho vàng không bằng một nang chữ.", "Nhịn miệng đãi khách.", "Đất có lề, quê có thói.", "Cái bống là cái bống bang, khéo sảy khéo sàng cho mẹ nấu cơm.", "Trẻ cậy cha, già cậy con.", "Được voi đòi tiên.", "Nói có sách, mách có chứng.", "Được mùa chớ phụ ngô khoai, đến khi thất bát lấy ai bạn cùng.", "Làm khi lành để dành khi đau.", "Nhà sạch thì mát, bát sạch ngon cơm.", "Tay làm hàm nhai, tay quai miệng trễ.", "Cá không ăn muối cá ươn, con cãi cha mẹ trăm đường con hư.", "Ta về ta tắm ao ta, dù trong dù đục ao nhà vẫn hơn.", "Người không lo xa ắt có buồn gần.", "Nói hay không bằng làm hay.", "Đánh kẻ chạy đi, không ai đánh người chạy lại.", "Không ai giàu ba họ, không ai khó ba đời.", "Bệnh từ miệng vào, họa từ miệng ra.", "Tốt danh hơn lành áo.", "Chân cứng đá mềm.", "Học thầy không tày học bạn.", "Chưa học bò đã lo học chạy.", "Góp gió thành bão.", "Lạt mềm buộc chặt.", "Một bồ cái lý không bằng một tí cái tình.", "Cẩn tắc vô áy náy.", "Ăn chắc mặc bền.", "Ai ơi đã quyết thì hành, đã đan thì lận tròn vành mới thôi.", "Thương nhau củ ấu cũng tròn.", "Ăn ít ngon nhiều.", "Có cứng mới đứng đầu gió.", "Nói trước bước không qua.", "Đông tay hơn hay làm.", "Chậm mà chắc.", "Mua danh ba vạn, bán danh ba đồng.", "Bao giờ cây lúa còn bông, thì còn ngọn cỏ ngoài đồng trâu ăn.", "Nhiều tay vỗ nên kêu.", "Mẹ già như chuối ba hương, như xôi nếp một, như đường mía lau.", "Bút sa gà chết.", "Hòn đất mà biết nói năng, thì thầy địa lý hàm răng chẳng còn.", "Cấy cày vốn nghiệp nông gia, ta đây trâu đấy ai mà quản công.", "Biết thì thưa thốt, không biết thì dựa cột mà nghe.", "Cây ngay không sợ chết đứng.", "Hết cơn bĩ cực đến hồi thái lai.", "Ăn cây nào, rào cây ấy.", "Bà còng đi chợ trời mưa, cái tôm cái tép đi đưa bà còng.", "Trên đồng cạn, dưới đồng sâu, chồng cày vợ cấy, con trâu đi bừa.", "Kính già, già để tuổi cho.", "Ăn vóc, học hay.", "Góp gạo thổi cơm chung.", "Uốn lưỡi bảy lần trước khi nói.", "Khéo ăn thì no, khéo co thì ấm.", "Rau nào sâu nấy.", "Chiều chiều ra đứng ngõ sau, trông về quê mẹ ruột đau chín chiều.", "Quý hồ tinh, bất quý hồ đa.", "Đất Quảng Nam chưa mưa đà thấm, rượu Hồng Đào chưa nhấm đà say.", "Kim vàng ai nỡ uốn câu, người khôn ai nỡ nói nhau nặng lời.", "Ăn được ngủ được là tiên.", "Chuông có đánh mới kêu, đèn có khêu mới tỏ.", "Một đêm nằm, một năm ở.", "Uống nước nhớ người đào giếng.", "Môi hở răng lạnh.", "Anh đi anh nhớ quê nhà, nhớ canh rau muống nhớ cà dầm tương.", "Đồng tâm hiệp lực.", "Ăn có mời, làm có khiến.", "Buôn tàu buôn bè không bằng ăn dè hà tiện.", "Con hơn cha là nhà có phúc.", "Anh em như thể tay chân, rách lành đùm bọc, dở hay đỡ đần.", "Trăng quầng thì hạn, trăng tán thì mưa.", "Chiều chiều chim vịt kêu chiều, bâng khuâng nhớ bạn chín chiều ruột đau.", "Thuốc đắng dã tật, sự thật mất lòng.", "Tích tiểu thành đại.", "Mất bò mới lo làm chuồng.", "Hay học thì sang, hay làm thì có.", "Cái cò lặn lội bờ sông, gánh gạo đưa chồng tiếng khóc nỉ non.", "Người ta là hoa đất.", "Trời nào có phụ ai đâu, hay làm thì giàu, có chí thì nên.", "Kính trên nhường dưới.", "Ai ơi giữ chí cho bền, dù ai xoay hướng đổi nền mặc ai.", "Ai về Bình Định mà coi, con gái Bình Định múa roi đi quyền.", "Thuyền đua thì lái cũng đua.", "Nhập gia tùy tục.", "Ai ơi bưng bát cơm đầy, dẻo thơm một hạt đắng cay muôn phần.", "Hổ phụ sinh hổ tử.", "Thời thế tạo anh hùng.", "Lửa gần rơm lâu ngày cũng bén.", "Một nụ cười bằng mười thang thuốc bổ.", "Thịt mỡ, dưa hành, câu đối đỏ, cây nêu, tràng pháo, bánh chưng xanh.", "Chớ thấy sóng cả mà ngã tay chèo.", "Gió heo may, chuồn chuồn bay thì bão.", "Đồng cam cộng khổ.", "Trời nắng tốt dưa, trời mưa tốt lúa.", "Gần mực thì đen, gần đèn thì rạng.", "Người làm nên của, của không làm nên người.", "Cái khó ló cái khôn.", "Đầu năm buôn muối, cuối năm buôn vôi.", "Đường vô xứ Nghệ quanh quanh, non xanh nước biếc như tranh họa đồ.", "Ếch kêu uôm uôm, ao chuôm đầy nước.", "Ăn nhạt mới biết thương mèo.", "Đi đêm lắm có ngày gặp ma.", "Dục tốc bất đạt.", "Chim khôn kêu tiếng rảnh rang, người khôn nói tiếng dịu dàng dễ nghe.", "Sau cơn mưa trời lại sáng.", "Tốt đẹp phô ra, xấu xa đậy lại.", "Làm trai quyết chí tang bồng, sao cho tỏ mặt anh hùng mới cam.", "Còn người còn của.", "Đâm lao thì phải theo lao.", "Mau sao thì nắng, vắng sao thì mưa.", "Ai về đến huyện Đông Anh, ghé xem phong cảnh Loa Thành Thục Vương.", "Một ngày nên nghĩa, chuyến đò nên quen.", "Một giọt máu đào hơn ao nước lã.", "Không có lửa làm sao có khói.", "Một điều nhịn, chín điều lành.", "Gạo trắng nước trong.", "Tích cốc phòng cơ, tích y phòng hàn.", "Chữ tín quý hơn vàng.", "Còn nước còn tát.", "Nước chảy đá mòn.", "Cưới vợ thì cưới liền tay, chớ để lâu ngày lắm kẻ dèm pha.", "Hữu xạ tự nhiên hương.", "Mạ chiêm ba tháng không già, mạ mùa tháng rưỡi ắt là không non.", "Có chí thì nên.", "Cần cù bù thông minh.", "Cơm ba bát, áo ba manh, đói không xanh, rét không chết.", "Cha nào con nấy.", "Phòng bệnh hơn chữa bệnh.", "Thương người như thể thương thân.", "Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.", "Đứng bên ni đồng, ngó bên tê đồng, mênh mông bát ngát.", "Muốn sang thì bắc cầu kiều, muốn con hay chữ thì yêu lấy thầy.", "Đi một ngày đàng, học một sàng khôn.", "Con có cha như nhà có nóc.", "Phúc bất trùng lai, họa vô đơn chí.", "Mưa thuận gió hòa.", "Đồng Đăng có phố Kỳ Lừa, có nàng Tô Thị, có chùa Tam Thanh.", "Ăn kỹ no lâu, cày sâu tốt lúa.", "Chung lưng đấu cật.", "Khôn ngoan chẳng lọ thật thà, lường thưng tráo đấu chẳng qua đong đầy.", "Đường đi hay tối, nói dối hay cùng.", "Quốc thái dân an.", "Đi hỏi già, về nhà hỏi trẻ.", "Chết vinh còn hơn sống nhục.", "Đồng tiền liền khúc ruột.", "Bạn bè là nghĩa tương tri, sao cho sau trước một bề mới nên.", "Ăn nên đọi, nói nên lời.", "Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.", "Mẹ nuôi con biển hồ lai láng, con nuôi mẹ tính tháng tính ngày.", "Thật thà là cha quỷ quái.", "Nhiễu điều phủ lấy giá gương, người trong một nước phải thương nhau cùng.", "Nước lã mà vã nên hồ, tay không mà nổi cơ đồ mới ngoan.", "Đất lành chim đậu.", "Tháng giêng là tháng ăn chơi.", "Khách đến nhà không gà thì vịt.", "Giàu đâu đến kẻ ngủ trưa, sang đâu đến kẻ say sưa tối ngày.", "Dĩ hòa vi quý.", "An cư lạc nghiệp.", "Vạn sự khởi đầu nan.", "Gieo gió gặt bão.", "Nước đến chân mới nhảy.", "Tấc đất, tấc vàng.", "Cơm no áo ấm.", "Của làm ra để trên gác, của cờ bạc để ngoài sân, của phù vân để ngoài ngõ.", "Dù ai đi ngược về xuôi, nhớ ngày giỗ Tổ mùng mười tháng ba.", "Ăn ngay nói thật, mọi tật mọi lành.", "Của rẻ là của ôi.", "Lên non mới biết non cao, nuôi con mới biết công lao mẹ thầy.", "Trèo lên cây bưởi hái hoa, bước xuống vườn cà hái nụ tầm xuân.", "Có bột mới gột nên hồ.", "Nhà Bè nước chảy chia hai, ai về Gia Định Đồng Nai thì về.", "Ngó lên Hòn Kẽm Đá Dừng, thương cha nhớ mẹ quá chừng bậu ơi.", "Uốn cây từ thuở còn non, dạy con từ thuở con còn ngây thơ.", "Học ăn, học nói, học gói, học mở.", "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.", "Trăm nghe không bằng một thấy.", "Lấy ngắn nuôi dài.", "Biết đủ là đủ, đợi đủ bao giờ mới đủ.", "Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.", "Một miếng khi đói bằng một gói khi no.", "Có đi mới đến, có học mới biết.", "Chim có tổ, người có tông.", "Ráng mỡ gà, có nhà thì giữ.", "Đường dài mới biết ngựa hay.", "Có công mài sắt, có ngày nên kim.", "Được mùa lúa, úa mùa cau.", "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.", "Nhất cận thị, nhị cận giang.", "Cười người chớ vội cười lâu, cười người hôm trước hôm sau người cười.", "Xa mặt cách lòng.", "Ơn cha nặng lắm ai ơi, nghĩa mẹ bằng trời chín tháng cưu mang.", "Cày đồng đang buổi ban trưa, mồ hôi thánh thót như mưa ruộng cày.", "Đèn nhà ai nấy rạng.", "Gió bấc hiu hiu, sếu kêu thì rét.", "Người có chí thì nên, nhà có nền thì vững.", "Chín bỏ làm mười.", "Không vào hang cọp sao bắt được cọp con.", "Trời đang nắng, cỏ gà trắng thì mưa.", "Cái nết đánh chết cái đẹp.", "Thà rằng ăn bát cơm rau, còn hơn cá thịt nói nhau nặng lời.", "Kiến đen tha trứng lên cao, thế nào cũng có mưa rào rất to.", "Người không học như ngọc không mài.", "Phi thương bất phú.", "Chó treo mèo đậy.", "Nhất thì nhì thục.", "Gừng càng già càng cay.", "Trời sinh voi, trời sinh cỏ.", "Lá lành đùm lá rách.", "Thăng Long Hà Nội đô thành, nước non ai vẽ nên tranh họa đồ.", "Thuận mua vừa bán.", "Trong đầm gì đẹp bằng sen, lá xanh bông trắng lại chen nhị vàng.", "Học một biết mười.", "Muối ba năm muối đang còn mặn, gừng chín tháng gừng hãy còn cay.", "Hỡi cô tát nước bên đàng, sao cô múc ánh trăng vàng đổ đi.", "Ngọc kia chuốt mãi cũng tròn, sắt kia mài mãi cũng còn nên kim.", "Cây có cội, nước có nguồn.", "Nhất canh trì, nhì canh viên, tam canh điền.", "Nhớ ai bổi hổi bồi hồi, như đứng đống lửa như ngồi đống than.", "Trẻ trồng na, già trồng chuối.", "Muốn ăn bông súng mắm kho, thì vô Đồng Tháp ăn no đã thèm.", "Một lần bất tín, vạn lần bất tin.", "Muốn biết phải hỏi, muốn giỏi phải học.", "Uống nước nhớ nguồn.", "Thất bại là mẹ thành công.", "Của đi thay người.", "Lá rụng về cội.", "Buôn có bạn, bán có phường.", "Nhất nghệ tinh, nhất thân vinh.", "Có qua có lại mới toại lòng nhau.", "Ai ơi chơi lấy kẻo già, măng mọc có lứa người ta có thì.", "Hùm chết để da, người ta chết để tiếng.", "Lời chào cao hơn mâm cỗ.", "Trăm người trăm ý.", "Lòng vả cũng như lòng sung.", "Tiếng lành đồn xa.", "Chẳng tham ruộng cả ao liền, chỉ tham cái bút cái nghiên anh đồ.", "Nói được làm được.", "Râu tôm nấu với ruột bầu, chồng chan vợ húp gật đầu khen ngon.", "Bán anh em xa, mua láng giềng gần.", "Ăn bát cơm dẻo, nhớ nẻo đường đi.", "Ví dầu cầu ván đóng đinh, cầu tre lắt lẻo gập ghềnh khó đi.", "Đồng Tháp Mười cò bay thẳng cánh, nước Tháp Mười lóng lánh cá tôm.", "Ăn cơm có canh, tu hành có bạn.", "Tiền nào của nấy.", "Trong cái rủi có cái may.", "Xuôi chèo mát mái.", "Làm người ăn tối lo mai, việc mình hồ dễ để ai lo lường.", "Tiên học lễ, hậu học văn.", "Máu chảy ruột mềm.", "Mưu sự tại nhân, thành sự tại thiên.", "Cầm vàng mà lội qua sông, vàng rơi chẳng tiếc, tiếc công cầm vàng.", "Người thanh tiếng nói cũng thanh, chuông kêu khẽ đánh bên thành cũng kêu.", "Nét chữ nết người.", "Đóng cửa bảo nhau.", "Cái ngủ mày ngủ cho lâu, mẹ mày đi cấy đồng sâu chưa về.", "Tu đâu cho bằng tu nhà, thờ cha kính mẹ mới là chân tu.", "Danh chính ngôn thuận.", "Lửa thử vàng, gian nan thử sức.", "Trời đánh tránh bữa ăn.", "Trăm năm bia đá thì mòn, nghìn năm bia miệng vẫn còn trơ trơ.", "Quen sợ dạ, lạ sợ áo.", "Người tính không bằng trời tính.", "Ăn cơm mới, nói chuyện cũ.", "Biết người biết ta, trăm trận trăm thắng.", "Giấy rách phải giữ lấy lề.", "Nhị vàng bông trắng lá xanh, gần bùn mà chẳng hôi tanh mùi bùn.", "Thuận buồm xuôi gió.", "Cái răng cái tóc là góc con người.", "Mỗi cây mỗi hoa, mỗi nhà mỗi cảnh.", "Đêm tháng năm chưa nằm đã sáng, ngày tháng mười chưa cười đã tối.", "Thức khuya mới biết đêm dài, ở lâu mới biết con người có nhân.", "Yêu nhau mấy núi cũng trèo, mấy sông cũng lội, mấy đèo cũng qua.", "Lúa chiêm lấp ló đầu bờ, hễ nghe tiếng sấm phất cờ mà lên.", "Ai ơi chớ vội cười nhau, ngẫm mình cho tỏ trước sau hãy cười.", "Một nghề cho chín còn hơn chín nghề.", "Vàng thì thử lửa thử than, chuông kêu thử tiếng, người ngoan thử lời.", "Có công thì có của.", "Thuyền to thì sóng cả.", "Của bền tại người.", "Vợ chồng như đũa có đôi.", "Con kiến mà leo cành đa, leo phải cành cụt, leo ra leo vào.", "Người sống đống vàng.", "Em thuận anh hòa là nhà có phúc.", "Nhân vô thập toàn.", "Cơn đằng đông vừa trông vừa chạy, cơn đằng nam vừa làm vừa chơi.", "Gió đưa cành trúc la đà, tiếng chuông Trấn Vũ canh gà Thọ Xương.", "Nhất nước, nhì phân, tam cần, tứ giống.", "Mồng một Tết cha, mồng hai Tết mẹ, mồng ba Tết thầy.", "Yêu nhau yêu cả đường đi, ghét nhau ghét cả tông chi họ hàng.", "Nói ngọt lọt đến xương.", "Con trâu là đầu cơ nghiệp.", "Tháng chạp là tháng trồng khoai, tháng giêng trồng đậu, tháng hai trồng cà.", "Nói chín thì nên làm mười, nói mười làm chín kẻ cười người chê.", "Cứu một người phúc đẳng hà sa.", "Mất lòng trước, được lòng sau.", "Rượu nhạt uống lắm cũng say, người khôn nói lắm dẫu hay cũng nhàm.", "Muốn ăn lúa tháng năm, trông trăng rằm tháng tám.", "Cây muốn lặng mà gió chẳng ngừng.", "Cầm cân nảy mực.", "Thua keo này, bày keo khác.", "Một mặt người bằng mười mặt của.", "Ai ơi chớ bỏ ruộng hoang, bao nhiêu tấc đất tấc vàng bấy nhiêu.", "Đi đâu mà vội mà vàng, mà vấp phải đá, mà quàng phải dây.", "Ở hiền gặp lành.", "Tháng bảy kiến bò, chỉ lo lại lụt.", "Văn ôn võ luyện.", "Ăn quả nhớ kẻ trồng cây.", "Đầu xuôi đuôi lọt.", "Tiền bạc phân minh, ái tình dứt khoát.", "Tham thì thâm.", "Con cò mà đi ăn đêm, đậu phải cành mềm lộn cổ xuống ao.", "Qua đình ngả nón trông đình, đình bao nhiêu ngói thương mình bấy nhiêu.", "Hữu chí cánh thành.", "Ăn có chỗ, đỗ có nơi.", "Rủ nhau đi cấy đi cày, bây giờ khó nhọc có ngày phong lưu.", "Nói phải củ cải cũng nghe.", "Cả giận mất khôn.", "Năm ngón tay có ngón ngắn ngón dài.", "Đời cha ăn mặn, đời con khát nước.", "Cờ đến tay ai người ấy phất.", "Ăn phải dành, có phải kiệm.", "Làm ruộng ăn cơm nằm, chăn tằm ăn cơm đứng.", "Nước xa không cứu được lửa gần.", "Học như thuyền ngược nước, không tiến ắt lùi.", "Làm người phải đắn phải đo, phải cân nặng nhẹ phải dò nông sâu.", "Tre già măng mọc.", "Đói cho sạch, rách cho thơm."];

  function chips(el, arr) { el.innerHTML = ""; arr.forEach(function (t) { var s = document.createElement("span"); s.textContent = t; el.appendChild(s); }); }

  /* ---------- Tờ lịch ---------- */
  var today = nowVN(), sel = { y: today.y, m: today.m, d: today.d };

  function artFor(o) {
    var w = Math.min(51, Math.floor((jdOf(o) - L.jdFromDate(1, 1, o.y)) / 7));
    return "art/w" + two(w) + ".webp";
  }

  function renderToday() {
    var I = L.dayInfo(sel.d, sel.m, sel.y), Lu = I.lunar, f = L.festivals(sel.d, sel.m, sel.y, Lu);
    var sheet = $("sheet");
    sheet.className = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
    var art = $("art"), src = artFor(sel);
    if ((art.getAttribute("src") || "").replace(/-(rain|cloud|night)\.webp$/, ".webp") !== src) art.setAttribute("src", src);
    txt($("s-my"), "Tháng " + sel.m + " năm " + sel.y);
    txt($("s-day"), sel.d);
    txt($("s-wd"), L.WD[I.dow]);
    var fe = $("s-fest"); fe.hidden = !f.length; txt(fe, f.join(", "));
    txt($("s-lday"), Lu.d);
    txt($("s-lmonth"), "Tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year);
    txt($("s-cday"), I.day);
    txt($("s-cmonth"), I.month);
    txt($("s-cyear"), I.year);
    txt($("s-term"), I.term);
    var G = L.dayGod(Lu.m, I.dayChi); txt($("s-god"), G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)"));
    var T = L.tuoi(I.dayCan, I.dayChi, sel.y);
    var K = L.ngayKy(Lu.d, Lu.m, I.dayChi); txt($("s-kyday"), K.length ? "Ngày " + K.map(function (k) { return k.name; }).join(", ") : "");
    var Hx = L.huong(I.dayCan); txt($("s-hx"), "Hướng xuất hành: Hỷ thần " + Hx.hy + ", Tài thần " + Hx.tai + ".");
    txt($("s-hop"), T.hop.map(function (x) { return x.chi; }).join(", "));
    txt($("s-ky"), T.ky.map(function (x) { return x.chi; }).join(", "));
    txt($("s-gio"), L.goodHoursShort(I.dayChi));
    txt($("s-say"), "“" + SAYINGS[I.jd % SAYINGS.length] + "”");
    /* Đã nhập năm sinh thì nút báo luôn tuổi mình gặp ngày này ra sao */
    var ts = window.TuoiView && window.TuoiView.status ? window.TuoiView.status(sel) : null;
    txt($("go-tuoi"), ts ? "Tuổi " + ts.chi + " của bạn: " + ts.text + ". Xem thêm" : "Xem theo tuổi của bạn");

    var isToday = same(sel, today);
    $("go-today").hidden = isToday;
    clock();
    txt($("title"), isToday ? "Hôm nay" : sel.d + "/" + sel.m + "/" + sel.y);

    chips($("hd-chips"), L.goodHours(I.dayChi).map(function (h) { return L.hourName(I.dayCan, h) + " (" + L.hourRange(h).replace(/:00/g, "h") + ")"; }));
    renderHours(I, isToday);
    txt($("truc-title"), "Trực " + L.TRUC[I.truc]);
    chips($("truc-good"), TRUC_DO[I.truc]);
    chips($("truc-bad"), TRUC_AVOID[I.truc]);
    var vkb = $("go-vk"), vk = window.VanKhan && window.VanKhan.forDay(sel);
    vkb.hidden = !vk; if (vk) txt(vkb, vk.label);
    renderNext();
    renderSoToday(isToday);
    try { document.dispatchEvent(new CustomEvent("tl:day", { detail: { y: sel.y, m: sel.m, d: sel.d } })); } catch (e) {}
  }

  /* Việc của ngày đang xem, ngay dưới tờ lịch */
  function renderSoToday(isToday) {
    var box = $("so-today"), S = window.SoTay; if (!box || !S) return;
    if (isToday === undefined) isToday = same(sel, today);
    box.innerHTML = "";
    var items = S.tasksOn(sel), o = { y: sel.y, m: sel.m, d: sel.d };
    /* Nhắc việc nằm ngay ở màn ngày: tiêu đề, nút thêm, rồi toàn bộ việc của ngày đó (không còn mục Sổ tay riêng) */
    var hd = document.createElement("div"); hd.className = "so-thead";
    var h = document.createElement("h2"); h.textContent = isToday ? "Nhắc việc hôm nay" : "Nhắc việc ngày này";
    var b = document.createElement("button"); b.type = "button"; b.className = "so-link"; b.textContent = "+ Thêm";
    b.setAttribute("aria-label", "Thêm việc cần nhắc");
    b.addEventListener("click", function () { S.addTask(o); });
    hd.appendChild(h); hd.appendChild(b); box.appendChild(hd);
    if (!items.length) {
      var p = document.createElement("p"); p.className = "so-none";
      p.textContent = "Chưa có việc nào. Bấm Thêm để ghi và hẹn giờ nhắc.";
      box.appendChild(p); return;
    }
    var ul = document.createElement("ul");
    items.forEach(function (t) { ul.appendChild(S.taskRow(t, o, false)); });
    box.appendChild(ul);
  }

  function renderHours(I, isToday) {
    var ul = $("hours"), cur = L.hourIndex(nowVN().h);
    ul.innerHTML = "";
    for (var j = 0; j < 12; j++) {
      var li = document.createElement("li"), g = I.hd[j] === "1";
      li.className = (g ? "hd" : "") + (isToday && j === cur ? " now" : "");
      var b = document.createElement("b"); b.textContent = (isToday && j === cur ? "▸ " : "") + L.hourName(I.dayCan, j);
      var t = document.createElement("time"); t.textContent = L.hourRange(j);
      var e = document.createElement("em"); e.textContent = g ? "Hoàng đạo" : "";
      li.appendChild(b); li.appendChild(t); li.appendChild(e); ul.appendChild(li);
    }
  }

  /* Các ngày cúng, ngày lễ sắp tới tính từ hôm nay */
  function upcoming(startJd, days, limit) {
    var out = [];
    for (var i = 0; i <= days && out.length < limit; i++) {
      var o = fromJd(startJd + i), Lu = L.solar2lunar(o.d, o.m, o.y), f = L.festivals(o.d, o.m, o.y, Lu);
      var name = null;
      if (f.length) name = f.join(", ");
      else if (Lu.d === 1) name = "Mùng 1 tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      else if (Lu.d === 15) name = "Rằm tháng " + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      if (name) out.push({ o: o, name: name, diff: i, Lu: Lu });
    }
    return out;
  }
  function renderNext() {
    var ul = $("next-list"); ul.innerHTML = "";
    upcoming(jdOf(today), 120, 5).forEach(function (x) {
      var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
      b.textContent = x.name;
      s.textContent = x.o.d + "/" + x.o.m + (x.diff === 0 ? ", hôm nay" : x.diff === 1 ? ", ngày mai" : ", còn " + x.diff + " ngày");
      li.appendChild(b); li.appendChild(s);
      li.addEventListener("click", function () { sel = x.o; show("v-today"); });
      ul.appendChild(li);
    });
  }

  function flip(n) {
    var sheet = $("sheet");
    sheet.classList.add(n > 0 ? "out-l" : "out-r");
    setTimeout(function () {
      sel = fromJd(jdOf(sel) + n);
      renderToday();
      sheet.classList.remove("out-l", "out-r");
    }, 140);
    store("tl_swiped", true);
  }
  $("prev-day").addEventListener("click", function () { flip(-1); });
  $("next-day").addEventListener("click", function () { flip(1); });
  $("go-today").addEventListener("click", function () { sel = { y: today.y, m: today.m, d: today.d }; renderToday(); });

  /* Vuốt tờ lịch để lật ngày */
  (function () {
    var x0 = null, y0 = null, el = $("sheet");
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { flip(dx < 0 ? 1 : -1); $("swipe-hint").hidden = true; }
    }, { passive: true });
    if (store("tl_swiped")) $("swipe-hint").hidden = true;
  })();

  /* ---------- Lịch tháng ---------- */
  var mv = { m: today.m, y: today.y };
  function renderMonth() {
    var g = $("m-grid"); g.innerHTML = "";
    txt($("m-title"), "Tháng " + mv.m + "/" + mv.y);
    ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach(function (d, i) { var e = document.createElement("div"); e.className = "dow" + (i === 5 ? " t7" : i === 6 ? " cn" : ""); e.textContent = d; g.appendChild(e); });
    var first = L.jdFromDate(1, mv.m, mv.y), dow = (first + 1) % 7, lead = (dow + 6) % 7;
    var next = mv.m === 12 ? L.jdFromDate(1, 1, mv.y + 1) : L.jdFromDate(1, mv.m + 1, mv.y), n = next - first;
    for (var i = 0; i < lead; i++) { var e = document.createElement("div"); e.className = "cell empty"; g.appendChild(e); }
    var fests = [];
    for (var d = 1; d <= n; d++) {
      var Lu = L.solar2lunar(d, mv.m, mv.y), f = L.festivals(d, mv.m, mv.y, Lu), w = (first + d) % 7;
      var c = document.createElement("button"); c.type = "button";
      var o = { y: mv.y, m: mv.m, d: d };
      c.className = "cell" + (w === 6 ? " t7" : "") + (w === 0 ? " cn" : "") + (f.length ? " le" : "") + (same(o, today) ? " today" : "") + (same(o, sel) && !same(o, today) ? " sel" : "");
      var lt = Lu.d === 1 ? Lu.d + "/" + Lu.m : String(Lu.d);
      c.innerHTML = "<b>" + d + "</b><small" + (Lu.d === 1 ? ' class="m1"' : "") + ">" + lt + "</small>" + (window.SoTay && window.SoTay.hasTasks(o) ? '<i class="tdot"></i>' : "");
      c.setAttribute("aria-label", d + "/" + mv.m + ", âm lịch " + Lu.d + "/" + Lu.m + (f.length ? ", " + f.join(", ") : ""));
      (function (o) { c.addEventListener("click", function () { sel = o; show("v-today"); renderToday(); }); })(o);
      g.appendChild(c);
      if (f.length) fests.push({ d: d, f: f });
    }
    var a = L.solar2lunar(1, mv.m, mv.y), b = L.solar2lunar(n, mv.m, mv.y);
    txt($("m-lunar"), "Âm lịch " + a.d + "/" + a.m + " đến " + b.d + "/" + b.m);
    var ul = $("m-fest"); ul.innerHTML = "";
    if (!fests.length) { var li = document.createElement("li"); li.className = "empty"; li.textContent = "Tháng này không có ngày lễ lớn."; ul.appendChild(li); }
    fests.forEach(function (x) { var li = document.createElement("li"); li.innerHTML = "<b></b><span></span>"; li.firstChild.textContent = x.f.join(", "); li.lastChild.textContent = x.d + "/" + mv.m; ul.appendChild(li); });
  }
  $("m-prev").addEventListener("click", function () { mv.m--; if (mv.m < 1) { mv.m = 12; mv.y--; } renderMonth(); });
  $("m-next").addEventListener("click", function () { mv.m++; if (mv.m > 12) { mv.m = 1; mv.y++; } renderMonth(); });

  /* ---------- Đổi ngày ---------- */
  function setResult(el, title, line, err) {
    el.className = "result" + (err ? " err" : "");
    el.innerHTML = "";
    var b = document.createElement("b"); b.textContent = title; el.appendChild(b);
    if (line) el.appendChild(document.createTextNode(line));
  }
  $("d-date").value = today.y + "-" + two(today.m) + "-" + two(today.d);
  $("f-duong").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("d-date").value.split("-").map(Number);
    if (v.length !== 3 || !v[0]) return;
    var y = v[0], m = v[1], d = v[2], I = L.dayInfo(d, m, y), Lu = I.lunar, f = L.festivals(d, m, y, Lu);
    setResult($("r-duong"), "Ngày " + lunarName(Lu) + " năm " + I.year, L.WD[I.dow] + ", " + d + "/" + m + "/" + y + ". Ngày " + I.day + ", tháng " + I.month + ", tiết " + I.term + (f.length ? ". " + f.join(", ") : "") + ".");
  });
  var tLu = L.solar2lunar(today.d, today.m, today.y);
  $("a-d").value = tLu.d; $("a-m").value = tLu.m; $("a-y").value = tLu.y;
  $("f-am").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = +$("a-d").value, m = +$("a-m").value, y = +$("a-y").value, leap = $("a-leap").checked;
    var r = L.lunar2solar(d, m, y, leap ? 1 : 0);
    if (!r) {
      var why = leap && L.leapMonthOf(y) !== m ? "Năm " + y + " không có tháng " + m + " nhuận." : d === 30 ? "Tháng " + m + (leap ? " nhuận" : "") + " năm " + y + " chỉ có 29 ngày." : "Ngày này không có trong lịch âm.";
      setResult($("r-am"), "Không đổi được", why, true); return;
    }
    var I = L.dayInfo(r.d, r.m, r.y);
    setResult($("r-am"), L.WD[I.dow] + ", " + r.d + "/" + r.m + "/" + r.y + " dương lịch", "Tức ngày " + d + " tháng " + L.LM[m] + (leap ? " (nhuận)" : "") + " năm " + I.year + ", ngày " + I.day + ".");
  });

  /* ---------- Tết ---------- */
  var tet = null;
  function setupTet() {
    var Lu = L.solar2lunar(today.d, today.m, today.y), ly = Lu.y + 1, t = L.tetOf(ly);
    tet = { o: { y: t.y, m: t.m, d: t.d }, ly: ly };
    var ten = "Tết " + L.yearCanChi(ly) + " " + ly;
    txt($("tet-title"), "Còn bao lâu nữa đến " + ten + "?");
    txt($("tet-sub"), "Mùng 1 Tết rơi vào " + fmt(tet.o) + ".");
    var tao = L.lunar2solar(23, 12, Lu.y, 0), rows = [];
    var tj = jdOf(tet.o);
    if (tao) rows.push(["Ông Công ông Táo (23 tháng Chạp)", fmt(tao, 1)]);
    rows.push(["Giao thừa (đêm " + L.solar2lunar(fromJd(tj - 1).d, fromJd(tj - 1).m, fromJd(tj - 1).y).d + " tháng Chạp)", fmt(fromJd(tj - 1), 1)]);
    rows.push(["Mùng 1 Tết", fmt(tet.o, 1)]);
    rows.push(["Mùng 2 Tết", fmt(fromJd(tj + 1), 1)]);
    rows.push(["Mùng 3 Tết", fmt(fromJd(tj + 2), 1)]);
    var ram = L.lunar2solar(15, 1, ly, 0); if (ram) rows.push(["Rằm tháng Giêng", fmt(ram, 1)]);
    var tb = $("tet-table"); tb.innerHTML = "";
    rows.forEach(function (r) { var tr = document.createElement("tr"); tr.innerHTML = "<td></td><td></td>"; tr.firstChild.textContent = r[0]; tr.lastChild.textContent = r[1]; tb.appendChild(tr); });
    $("tet-off").hidden = ly !== 2027;
    var left = tj - jdOf(today);
    $("sheets-left").innerHTML = "";
    $("sheets-left").appendChild(document.createTextNode("Tính cả hôm nay, còn "));
    var b = document.createElement("b"); b.textContent = left; $("sheets-left").appendChild(b);
    $("sheets-left").appendChild(document.createTextNode(" tờ lịch nữa là đến mùng 1 Tết."));
    var tl = $("tet-line-t"); tl.innerHTML = "";
    if (left > 0) { tl.appendChild(document.createTextNode("Còn ")); var lb = document.createElement("b"); lb.textContent = left; tl.appendChild(lb); tl.appendChild(document.createTextNode(" ngày nữa là " + ten)); }
    else tl.textContent = "Hôm nay là mùng 1 " + ten;
  }
  /* Đồng hồ trên tờ lịch: chỉ hiện khi đang xem tờ hôm nay */
  function clock() {
    var el = $("s-clock"); if (!el) return;
    var on = same(sel, today); el.hidden = !on;
    if (on) { var n = nowVN(), t = two(n.h) + ":" + two(n.mi); if (el.textContent !== t) el.textContent = t; }
  }
  function tick() {
    if (window.GiaoThua) window.GiaoThua.check();
    if (!tet) return;
    var ms = vnTime(tet.o.d, tet.o.m, tet.o.y, 0) - Date.now();
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    var bs = document.querySelectorAll("#count b");
    for (var i = 0; i < 4; i++) bs[i].textContent = i ? two(v[i]) : v[i];
  }

  /* ---------- Chuyển mục ---------- */
  var TITLES = { "v-today": "Hôm nay", "v-month": "Lịch tháng", "v-conv": "Đổi ngày", "v-tet": "Đếm ngược Tết", "v-tuoi": "Xem theo tuổi", "v-so": "Sổ tay", "v-detail": "Chi tiết ngày", "v-vk": "Văn khấn", "v-vk1": "Văn khấn" };
  /* Màn phụ thuộc mục nào ở thanh dưới */
  var PARENT = { "v-detail": "v-today", "v-tuoi": "v-today", "v-tet": "v-today", "v-conv": "v-month", "v-vk1": "v-vk" };
  var current = "v-today";
  function show(id) {
    current = id;
    Array.prototype.forEach.call(document.querySelectorAll(".view"), function (v) { v.classList.toggle("on", v.id === id); });
    var tabId = PARENT[id] || id;
    Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (b) { if (b.dataset.v === tabId) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (id === "v-today") renderToday(); else txt($("title"), id === "v-detail" ? "Ngày " + sel.d + "/" + sel.m + "/" + sel.y : TITLES[id]);
    if (id === "v-month") renderMonth();
    if (id === "v-so" && window.SoTay) window.SoTay.render();
    if (id === "v-vk" && window.VanKhan) window.VanKhan.renderList($("vk-box"), today, openVk);
    window.scrollTo(0, 0);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (b) { b.addEventListener("click", function () { show(b.dataset.v); }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-back]"), function (b) { b.addEventListener("click", function () { show(b.dataset.back); }); });
  $("go-detail").addEventListener("click", function () { show("v-detail"); });
  $("go-conv").addEventListener("click", function () { show("v-conv"); });
  $("tet-line").addEventListener("click", function () { show("v-tet"); });
  $("gt-preview").addEventListener("click", function () { if (window.GiaoThua) window.GiaoThua.play({ mark: false }); });

  /* ---------- Hướng dẫn cách xem lịch ---------- */
  var guide = $("guide");
  function guideOpen() { return guide && (guide.open || guide.hasAttribute("open")); }
  function closeGuide() { if (guide.close) guide.close(); else guide.removeAttribute("open"); }
  $("open-guide").addEventListener("click", function () { if (guide.showModal) guide.showModal(); else guide.setAttribute("open", ""); });
  $("close-guide").addEventListener("click", closeGuide);
  guide.addEventListener("click", function (e) { if (e.target === guide) closeGuide(); });

  /* ---------- Chữ to cho người lớn tuổi (nhớ lựa chọn) ---------- */
  function setFont(on) { document.documentElement.classList.toggle("lg-text", on); $("btn-font").setAttribute("aria-pressed", on ? "true" : "false"); store("tl_lgtext", on); }
  setFont(!!store("tl_lgtext"));
  $("btn-font").addEventListener("click", function () { setFont(!document.documentElement.classList.contains("lg-text")); });

  /* ---------- Văn khấn (mục riêng ở thanh dưới) ---------- */
  function openVk(id, date) {
    var name = window.VanKhan.renderOne($("vk-one"), id, date, today);
    show("v-vk1");
    if (name) txt($("title"), name);
  }
  $("go-vk").addEventListener("click", function () {
    var v = window.VanKhan && window.VanKhan.forDay(sel); if (v) openVk(v.id, v.date);
  });

  /* ---------- Xem theo tuổi (màn riêng) ---------- */
  var tv = null;
  $("go-tuoi").addEventListener("click", function () {
    var d = { y: sel.y, m: sel.m, d: sel.d };
    if (!tv) tv = window.TuoiView.mount($("tuoi-box"), { today: today, date: d, closeText: "Tờ lịch", onClose: function () { show("v-today"); }, onDraw: function () { window.scrollTo(0, 0); } });
    else tv.setDate(d);
    show("v-tuoi");
  });

  /* ---------- Nhắc mùng 1, rằm ---------- */
  var CHANNEL = "nhac-ngay";
  function prefs() { return store("tl_remind") || { morning: false, evening: false }; }
  function setBell() { var p = prefs(); $("btn-remind").classList.toggle("on", p.morning || p.evening); }
  function status(msg) { var el = $("r-status"); el.hidden = !msg; txt(el, msg || ""); }

  /* Danh sách thông báo cho khoảng 13 tháng tới */
  function buildNotifs(p) {
    var list = [], start = jdOf(today), nowMs = Date.now();
    for (var i = 0; i <= 400; i++) {
      var o = fromJd(start + i), Lu = L.solar2lunar(o.d, o.m, o.y), f = L.festivals(o.d, o.m, o.y, Lu).filter(function (x) { return x !== "Tết Dương lịch" && /Tết|Rằm|Ông Công|Vu Lan|Trung Thu|Đoan Ngọ|Hàn thực|Hùng Vương|Phật Đản|Hạ nguyên|Giao thừa/.test(x); });
      var isDay = Lu.d === 1 || Lu.d === 15 || f.length;
      if (!isDay) continue;
      var name = f.length ? f[0] : (Lu.d === 1 ? "Mùng 1 tháng " : "Rằm tháng ") + L.LM[Lu.m] + (Lu.leap ? " nhuận" : "");
      var I = L.dayInfo(o.d, o.m, o.y);
      var hrs = L.goodHours(I.dayChi).map(function (h) { return L.CHI[h]; }).join(", ");
      var base = (o.y * 10000 + o.m * 100 + o.d) * 10;
      var extra = { y: o.y, m: o.m, d: o.d };
      if (p.morning) {
        var at = vnTime(o.d, o.m, o.y, 6, 0);
        if (at > nowMs + 60000) list.push({ id: base + 1, title: "Hôm nay " + lc(name), body: "Ngày " + I.day + ". Giờ hoàng đạo: " + hrs + ".", schedule: { at: new Date(at), allowWhileIdle: true }, channelId: CHANNEL, smallIcon: "ic_stat_tolich", iconColor: "#c8202c", isExactNotification: false, sound: "default", extra: extra });
      }
      if (p.evening) {
        var pv = fromJd(start + i - 1), at2 = vnTime(pv.d, pv.m, pv.y, 18, 0);
        if (at2 > nowMs + 60000) list.push({ id: base + 2, title: "Mai là " + lc(name), body: "Ngày mai " + o.d + "/" + o.m + ". Nhớ chuẩn bị hương hoa, mâm cúng.", schedule: { at: new Date(at2), allowWhileIdle: true }, channelId: CHANNEL, smallIcon: "ic_stat_tolich", iconColor: "#c8202c", isExactNotification: false, sound: "default", extra: extra });
      }
    }
    return list;
  }

  function reschedule() {
    if (!Notif) { if (window.TL) window.TL.lastError = native ? "thiếu phần thông báo của máy" : ""; return Promise.resolve(0); }
    var p = prefs();
    /* iPhone chỉ giữ 64 thông báo hẹn trước: việc nhắc lấy trước, phần còn lại cho mùng 1, rằm */
    var own = window.SoTay ? window.SoTay.notifs(40) : [];
    var days = p.morning || p.evening ? buildNotifs(p).slice(0, Math.max(0, 60 - own.length)) : [];
    var list = own.concat(days), keep = {};
    list.forEach(function (n) { keep[n.id] = 1; });
    return Notif.getPending().then(function (r) {
      /* Chỉ hủy những hẹn không còn dùng. Hẹn trùng số thì máy tự thay; hủy rồi hẹn lại ngay cùng số dễ bị máy xóa mất cái mới. */
      var old = (r.notifications || []).filter(function (n) { return !keep[n.id]; });
      return old.length ? Notif.cancel({ notifications: old.map(function (n) { return { id: n.id }; }) }) : null;
    }).then(function () {
      if (!list.length) return 0;
      return Notif.schedule({ notifications: list })
        .then(function () { return new Promise(function (ok) { setTimeout(ok, 500); }); })
        .then(function () { return Notif.getPending(); })
        .then(function (r) {
          if (!(r.notifications || []).length) throw new Error("máy không giữ lịch hẹn nào");
          return days.length;
        });
    }).then(function (n) { if (window.TL) window.TL.lastError = ""; return n; })
      .catch(function (e) { if (window.TL) window.TL.lastError = String((e && e.message) || e || "lỗi không rõ").slice(0, 120); return 0; });
  }

  function ensurePermission() {
    if (!Notif) return Promise.resolve(false);
    return Notif.checkPermissions().then(function (r) {
      if (r.display === "granted") return true;
      return Notif.requestPermissions().then(function (q) { return q.display === "granted"; });
    }).catch(function () { return false; });
  }

  function onToggle() {
    var p = { morning: $("r-morning").checked, evening: $("r-evening").checked };
    if (!Notif) { store("tl_remind", p); setBell(); status("Phần nhắc ngày chỉ chạy trong app trên điện thoại."); return; }
    if (!p.morning && !p.evening) { store("tl_remind", p); setBell(); reschedule(); status("Đã tắt nhắc ngày."); return; }
    ensurePermission().then(function (ok) {
      if (!ok) {
        $("r-morning").checked = false; $("r-evening").checked = false;
        store("tl_remind", { morning: false, evening: false }); setBell();
        status("Máy chưa cho Tờ Lịch gửi thông báo. Mở Cài đặt của điện thoại, chọn Ứng dụng, Tờ Lịch Vạn Niên, Thông báo, rồi bật lên.");
        return;
      }
      store("tl_remind", p); setBell();
      reschedule().then(function (n) {
        var nx = upcoming(jdOf(today) + 1, 40, 1)[0];
        status(n ? "Đã bật. Lần nhắc tới: " + (nx ? lc(nx.name) + ", " + nx.o.d + "/" + nx.o.m : "sắp tới") + "." : "Đã lưu cài đặt.");
      });
    });
  }
  $("r-morning").addEventListener("change", onToggle);
  $("r-evening").addEventListener("change", onToggle);

  function openRemind() { var p = prefs(); $("r-morning").checked = p.morning; $("r-evening").checked = p.evening; status(""); $("m-remind").hidden = false; }
  function closeRemind() { $("m-remind").hidden = true; }
  $("btn-remind").addEventListener("click", openRemind);
  $("r-close").addEventListener("click", closeRemind);
  $("m-remind").addEventListener("click", function (e) { if (e.target === $("m-remind")) closeRemind(); });

  /* ---------- Khi mở lại app: cập nhật ngày nếu đã qua nửa đêm ---------- */
  function refreshDay() {
    var n = nowVN();
    if (!same(n, today)) {
      var wasToday = same(sel, today);
      today = { y: n.y, m: n.m, d: n.d };
      if (wasToday) sel = { y: today.y, m: today.m, d: today.d };
      setupTet();
      if (current === "v-today") renderToday();
      if (current === "v-month") renderMonth();
      reschedule();
    }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshDay(); });

  /* Quay lại một bước (đóng khung đang mở, hoặc về màn trước). Trả về true nếu có gì để quay lại. */
  function goBack() {
    if (window.SoTay && window.SoTay.closeSheet()) return true;
    if (window.TLWx && window.TLWx.closeDialog()) return true;
    if (guideOpen()) { closeGuide(); return true; }
    if (!$("m-remind").hidden) { closeRemind(); return true; }
    if (current === "v-tuoi" && tv && tv.back()) return true;
    if (PARENT[current]) { show(PARENT[current]); return true; }
    if (current !== "v-today") { show("v-today"); return true; }
    return false;
  }
  /* Vuốt từ mép trái sang phải để quay lại, như thói quen trên iPhone */
  (function () {
    var x0 = -1, y0 = 0, t0 = 0;
    document.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (e.touches.length === 1 && t.clientX <= 28) { x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); } else x0 = -1; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (x0 < 0) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0);
      x0 = -1;
      if (dx > 70 && dy < 60 && Date.now() - t0 < 700) goBack();
    }, { passive: true });
  })();

  if (AppP) {
    AppP.addListener("backButton", function () {
      if (window.SoTay && window.SoTay.closeSheet()) return;
      if (window.TLWx && window.TLWx.closeDialog()) return;
      if (guideOpen()) { closeGuide(); return; }
      if (!$("m-remind").hidden) { closeRemind(); return; }
      if (current === "v-tuoi" && tv && tv.back()) return;
      if (PARENT[current]) { show(PARENT[current]); return; }
      if (current !== "v-today") { show("v-today"); return; }
      if (!same(sel, today)) { sel = { y: today.y, m: today.m, d: today.d }; renderToday(); return; }
      AppP.minimizeApp ? AppP.minimizeApp() : AppP.exitApp();
    });
    AppP.addListener("resume", refreshDay);
  }
  if (Notif) {
    Notif.createChannel({ id: CHANNEL, name: "Nhắc mùng 1, rằm", description: "Nhắc các ngày cúng: mùng 1, rằm và ngày lễ âm lịch", importance: 4, visibility: 1 }).catch(function () {});
    Notif.createChannel({ id: "nhac-viec", name: "Nhắc việc", description: "Nhắc các việc bạn đã hẹn giờ", importance: 4, visibility: 1 }).catch(function () {});
    Notif.addListener("localNotificationActionPerformed", function (a) {
      var x = a && a.notification && a.notification.extra;
      if (x && x.kind === "task" && x.y) { sel = { y: x.y, m: x.m, d: x.d }; show("v-today"); return; }
      if (x && x.y) { sel = { y: x.y, m: x.m, d: x.d }; show("v-today"); }
    });
  }

  window.TL_DEBUG = { buildNotifs: buildNotifs };
  window.TL = { reschedule: reschedule, ensurePermission: ensurePermission };
  if (window.SoTay) {
    window.SoTay.mount($("so-box"));
    window.SoTay.onChange(function () { if (current === "v-today") renderSoToday(); if (current === "v-month") renderMonth(); });
  }

  /* ---------- Khởi động ---------- */
  setupTet();
  renderToday();
  setBell();
  tick();
  setInterval(tick, 1000);
  setInterval(clock, 1000);
  setInterval(refreshDay, 60000);
  reschedule();

  /* Lần đầu mở app: hỏi quyền gửi thông báo rồi tự bật cả hai lần nhắc mùng 1, rằm: 18 giờ tối hôm trước và 6 giờ sáng hôm đó.
     Chỉ hỏi khi người dùng chưa từng chọn gì; tắt lại ở nút chuông. */
  if (Notif && !store("tl_remind")) {
    setTimeout(function () {
      ensurePermission().then(function (ok) {
        if (store("tl_remind")) return;
        store("tl_remind", { morning: !!ok, evening: !!ok });
        setBell();
        if (ok) reschedule();
      });
    }, 1200);
  }
})();
