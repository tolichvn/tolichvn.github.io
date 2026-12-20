/* Tờ Lịch — phần chạy trên trình duyệt. Cần lunar.js nạp trước. */
(function () {
  var L = window.Lunar;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function txt(el, t) { if (el) el.textContent = t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  /* Giờ Việt Nam, bất kể máy người xem đặt múi giờ nào */
  function nowVN() {
    var p = {};
    try {
      new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    } catch (e) { var d = new Date(Date.now() + (7 * 60 + new Date().getTimezoneOffset()) * 60000); p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }; }
    return { y: p.year, m: p.month, d: p.day, h: p.hour % 24, mi: p.minute };
  }
  function same(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function shift(o, n) { return L.jdToDate(L.jdFromDate(o.d, o.m, o.y) + n); }
  function chips(el, arr) { if (!el) return; el.innerHTML = ""; arr.forEach(function (t) { var s = document.createElement("span"); s.textContent = t; el.appendChild(s); }); }

  var TRUC_DO = [["Khai trương", "Xuất hành", "Cưới hỏi"], ["Dọn dẹp", "Cúng giải hạn"], ["Cúng lễ", "Cầu tài, mở hàng", "Họp mặt, mở tiệc"], ["Sửa sang nhẹ", "Hòa giải", "Giao dịch nhỏ"], ["Cưới hỏi", "Ký hợp đồng", "Về nhà mới"], ["Xây sửa", "Cất giữ tài sản", "Trồng trọt"], ["Phá dỡ đồ cũ", "Dọn bỏ đồ hỏng"], ["Cúng lễ", "Nghỉ ngơi"], ["Khai trương", "Cưới hỏi", "Về nhà mới"], ["Thu hoạch", "Thu nợ", "Nhập kho"], ["Khai trương", "Cưới hỏi", "Nhập học"], ["Đắp vá, xây tường", "Cất giữ"]];
  var TRUC_AVOID = [["Động thổ, đào đất", "Mở kho"], ["Cưới hỏi", "Khai trương", "Đi xa"], ["Kiện tụng", "Nhậm chức"], ["Khởi công lớn", "Tranh chấp"], ["Kiện tụng", "Đi xa"], ["Khai trương", "Đi xa, dọn nhà"], ["Khai trương", "Cưới hỏi", "Ký kết"], ["Việc lớn", "Đi xa", "Leo cao, đi thuyền"], ["Kiện tụng", "Tranh chấp"], ["Khởi công", "Đi xa", "Chi tiền lớn"], ["Động thổ", "Mai táng"], ["Khai trương", "Đi xa", "Khởi đầu việc mới"]];
  var SAYINGS = ["Có thờ có thiêng, có kiêng có lành.", "Lòng tham không đáy.", "Có chí làm quan, có gan làm giàu.", "Một chữ cũng là thầy, nửa chữ cũng là thầy.", "Ăn mày là ai, ăn mày là ta, đói cơm rách áo hóa ra ăn mày.", "Công lênh chẳng quản bao lâu, ngày nay nước bạc ngày sau cơm vàng.", "Trọng nghĩa khinh tài.", "Ở đâu quen đấy.", "Mưa dầm thấm lâu.", "Có thực mới vực được đạo.", "Đói ăn rau, đau uống thuốc.", "Ngày làm tháng ăn.", "Sai một li, đi một dặm.", "No bụng đói con mắt.", "Tháng tám nắng rám trái bưởi.", "Đi thưa về gửi.", "Người ta đi cấy lấy công, tôi nay đi cấy còn trông nhiều bề.", "Ở bầu thì tròn, ở ống thì dài.", "Chọn mặt gửi vàng.", "Chơi dao có ngày đứt tay.", "Đẹp nết hơn đẹp người.", "Kiến tha lâu cũng đầy tổ.", "Gió mùa thu mẹ ru con ngủ, năm canh chầy thức đủ vừa năm.", "Dao năng liếc thì sắc, người năng chào thì quen.", "Muốn ăn thì lăn vào bếp.", "Tre non dễ uốn.", "Có nuôi con mới biết lòng cha mẹ.", "Tình làng nghĩa xóm.", "Ở sao cho vừa lòng người, ở rộng người cười, ở hẹp người chê.", "Không thầy đố mày làm nên.", "Tốt gỗ hơn tốt nước sơn.", "Vàng thật không sợ lửa.", "Lấy công làm lãi.", "Chị ngã em nâng.", "Làm trai cho đáng nên trai, xuống đông đông tĩnh, lên đoài đoài yên.", "Ăn một mình đau tức, làm một mình cực thân.", "Thuận vợ thuận chồng, tát biển Đông cũng cạn.", "Chọn bạn mà chơi.", "Nắng chóng trưa, mưa chóng tối.", "Ở hiền thì lại gặp lành, những người nhân đức trời dành phúc cho.", "Thân em như tấm lụa đào, phất phơ giữa chợ biết vào tay ai.", "Siêng làm thì có, siêng học thì hay.", "Già néo đứt dây.", "Chị em như chuối nhiều tàu, tấm lành che tấm rách đừng nói nhau nặng lời.", "Anh em khinh trước, làng nước khinh sau.", "Giàu vì bạn, sang vì vợ.", "Ruộng bề bề không bằng nghề trong tay.", "Người đẹp vì lụa, lúa tốt vì phân.", "Thắng bại là chuyện thường của nhà binh.", "Ăn có nhai, nói có nghĩ.", "Khôn ngoan đối đáp người ngoài, gà cùng một mẹ chớ hoài đá nhau.", "Ăn cơm không rau như đau không thuốc.", "Tháng giêng rét đài, tháng hai rét lộc, tháng ba rét nàng Bân.", "Có làm thì mới có ăn, không dưng ai dễ đem phần đến cho.", "Nói lời phải giữ lấy lời, đừng như con bướm đậu rồi lại bay.", "Ếch chết tại miệng.", "Ôn cố tri tân.", "Văn hay chẳng luận đặt dài.", "Một lòng thờ mẹ kính cha, cho tròn chữ hiếu mới là đạo con.", "Tối lửa tắt đèn có nhau.", "Năng nhặt chặt bị.", "Mống dài trời lụt, mống cụt trời mưa.", "Hà Nội ba mươi sáu phố phường.", "Trăm hay không bằng tay quen.", "Ăn trông nồi, ngồi trông hướng.", "Thêm bạn bớt thù.", "Bao giờ cho đến tháng mười, thổi nồi cơm nếp vừa cười vừa ăn.", "Một người lo bằng kho người làm.", "Chồng giận thì vợ bớt lời, cơm sôi nhỏ lửa chẳng đời nào khê.", "Con người có tổ có tông, như cây có cội như sông có nguồn.", "Muốn giàu nuôi cá, muốn khá nuôi heo.", "Ruộng sâu trâu nái.", "Tham bát bỏ mâm.", "Bây giờ mận mới hỏi đào, vườn hồng đã có ai vào hay chưa.", "Rủ nhau xem cảnh Kiếm Hồ, xem cầu Thê Húc, xem chùa Ngọc Sơn.", "Bà con vì tổ vì tiên, không phải vì tiền vì gạo.", "Ngồi ăn núi lở.", "Một con ngựa đau, cả tàu bỏ cỏ.", "Phép vua thua lệ làng.", "Con nhà tông không giống lông cũng giống cánh.", "Sông có khúc, người có lúc.", "Gió đông là chồng lúa chiêm, gió bấc là duyên lúa mùa.", "Áo năng may năng mới, người năng tới năng thân.", "Một kho vàng không bằng một nang chữ.", "Nhịn miệng đãi khách.", "Đất có lề, quê có thói.", "Cái bống là cái bống bang, khéo sảy khéo sàng cho mẹ nấu cơm.", "Trẻ cậy cha, già cậy con.", "Được voi đòi tiên.", "Nói có sách, mách có chứng.", "Được mùa chớ phụ ngô khoai, đến khi thất bát lấy ai bạn cùng.", "Làm khi lành để dành khi đau.", "Nhà sạch thì mát, bát sạch ngon cơm.", "Tay làm hàm nhai, tay quai miệng trễ.", "Cá không ăn muối cá ươn, con cãi cha mẹ trăm đường con hư.", "Ta về ta tắm ao ta, dù trong dù đục ao nhà vẫn hơn.", "Người không lo xa ắt có buồn gần.", "Nói hay không bằng làm hay.", "Đánh kẻ chạy đi, không ai đánh người chạy lại.", "Không ai giàu ba họ, không ai khó ba đời.", "Bệnh từ miệng vào, họa từ miệng ra.", "Tốt danh hơn lành áo.", "Chân cứng đá mềm.", "Học thầy không tày học bạn.", "Chưa học bò đã lo học chạy.", "Góp gió thành bão.", "Lạt mềm buộc chặt.", "Một bồ cái lý không bằng một tí cái tình.", "Cẩn tắc vô áy náy.", "Ăn chắc mặc bền.", "Ai ơi đã quyết thì hành, đã đan thì lận tròn vành mới thôi.", "Thương nhau củ ấu cũng tròn.", "Ăn ít ngon nhiều.", "Có cứng mới đứng đầu gió.", "Nói trước bước không qua.", "Đông tay hơn hay làm.", "Chậm mà chắc.", "Mua danh ba vạn, bán danh ba đồng.", "Bao giờ cây lúa còn bông, thì còn ngọn cỏ ngoài đồng trâu ăn.", "Nhiều tay vỗ nên kêu.", "Mẹ già như chuối ba hương, như xôi nếp một, như đường mía lau.", "Bút sa gà chết.", "Hòn đất mà biết nói năng, thì thầy địa lý hàm răng chẳng còn.", "Cấy cày vốn nghiệp nông gia, ta đây trâu đấy ai mà quản công.", "Biết thì thưa thốt, không biết thì dựa cột mà nghe.", "Cây ngay không sợ chết đứng.", "Hết cơn bĩ cực đến hồi thái lai.", "Ăn cây nào, rào cây ấy.", "Bà còng đi chợ trời mưa, cái tôm cái tép đi đưa bà còng.", "Trên đồng cạn, dưới đồng sâu, chồng cày vợ cấy, con trâu đi bừa.", "Kính già, già để tuổi cho.", "Ăn vóc, học hay.", "Góp gạo thổi cơm chung.", "Uốn lưỡi bảy lần trước khi nói.", "Khéo ăn thì no, khéo co thì ấm.", "Rau nào sâu nấy.", "Chiều chiều ra đứng ngõ sau, trông về quê mẹ ruột đau chín chiều.", "Quý hồ tinh, bất quý hồ đa.", "Đất Quảng Nam chưa mưa đà thấm, rượu Hồng Đào chưa nhấm đà say.", "Kim vàng ai nỡ uốn câu, người khôn ai nỡ nói nhau nặng lời.", "Ăn được ngủ được là tiên.", "Chuông có đánh mới kêu, đèn có khêu mới tỏ.", "Một đêm nằm, một năm ở.", "Uống nước nhớ người đào giếng.", "Môi hở răng lạnh.", "Anh đi anh nhớ quê nhà, nhớ canh rau muống nhớ cà dầm tương.", "Đồng tâm hiệp lực.", "Ăn có mời, làm có khiến.", "Buôn tàu buôn bè không bằng ăn dè hà tiện.", "Con hơn cha là nhà có phúc.", "Anh em như thể tay chân, rách lành đùm bọc, dở hay đỡ đần.", "Trăng quầng thì hạn, trăng tán thì mưa.", "Chiều chiều chim vịt kêu chiều, bâng khuâng nhớ bạn chín chiều ruột đau.", "Thuốc đắng dã tật, sự thật mất lòng.", "Tích tiểu thành đại.", "Mất bò mới lo làm chuồng.", "Hay học thì sang, hay làm thì có.", "Cái cò lặn lội bờ sông, gánh gạo đưa chồng tiếng khóc nỉ non.", "Người ta là hoa đất.", "Trời nào có phụ ai đâu, hay làm thì giàu, có chí thì nên.", "Kính trên nhường dưới.", "Ai ơi giữ chí cho bền, dù ai xoay hướng đổi nền mặc ai.", "Ai về Bình Định mà coi, con gái Bình Định múa roi đi quyền.", "Thuyền đua thì lái cũng đua.", "Nhập gia tùy tục.", "Ai ơi bưng bát cơm đầy, dẻo thơm một hạt đắng cay muôn phần.", "Hổ phụ sinh hổ tử.", "Thời thế tạo anh hùng.", "Lửa gần rơm lâu ngày cũng bén.", "Một nụ cười bằng mười thang thuốc bổ.", "Thịt mỡ, dưa hành, câu đối đỏ, cây nêu, tràng pháo, bánh chưng xanh.", "Chớ thấy sóng cả mà ngã tay chèo.", "Gió heo may, chuồn chuồn bay thì bão.", "Đồng cam cộng khổ.", "Trời nắng tốt dưa, trời mưa tốt lúa.", "Gần mực thì đen, gần đèn thì rạng.", "Người làm nên của, của không làm nên người.", "Cái khó ló cái khôn.", "Đầu năm buôn muối, cuối năm buôn vôi.", "Đường vô xứ Nghệ quanh quanh, non xanh nước biếc như tranh họa đồ.", "Ếch kêu uôm uôm, ao chuôm đầy nước.", "Ăn nhạt mới biết thương mèo.", "Đi đêm lắm có ngày gặp ma.", "Dục tốc bất đạt.", "Chim khôn kêu tiếng rảnh rang, người khôn nói tiếng dịu dàng dễ nghe.", "Sau cơn mưa trời lại sáng.", "Tốt đẹp phô ra, xấu xa đậy lại.", "Làm trai quyết chí tang bồng, sao cho tỏ mặt anh hùng mới cam.", "Còn người còn của.", "Đâm lao thì phải theo lao.", "Mau sao thì nắng, vắng sao thì mưa.", "Ai về đến huyện Đông Anh, ghé xem phong cảnh Loa Thành Thục Vương.", "Một ngày nên nghĩa, chuyến đò nên quen.", "Một giọt máu đào hơn ao nước lã.", "Không có lửa làm sao có khói.", "Một điều nhịn, chín điều lành.", "Gạo trắng nước trong.", "Tích cốc phòng cơ, tích y phòng hàn.", "Chữ tín quý hơn vàng.", "Còn nước còn tát.", "Nước chảy đá mòn.", "Cưới vợ thì cưới liền tay, chớ để lâu ngày lắm kẻ dèm pha.", "Hữu xạ tự nhiên hương.", "Mạ chiêm ba tháng không già, mạ mùa tháng rưỡi ắt là không non.", "Có chí thì nên.", "Cần cù bù thông minh.", "Cơm ba bát, áo ba manh, đói không xanh, rét không chết.", "Cha nào con nấy.", "Phòng bệnh hơn chữa bệnh.", "Thương người như thể thương thân.", "Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.", "Đứng bên ni đồng, ngó bên tê đồng, mênh mông bát ngát.", "Muốn sang thì bắc cầu kiều, muốn con hay chữ thì yêu lấy thầy.", "Đi một ngày đàng, học một sàng khôn.", "Con có cha như nhà có nóc.", "Phúc bất trùng lai, họa vô đơn chí.", "Mưa thuận gió hòa.", "Đồng Đăng có phố Kỳ Lừa, có nàng Tô Thị, có chùa Tam Thanh.", "Ăn kỹ no lâu, cày sâu tốt lúa.", "Chung lưng đấu cật.", "Khôn ngoan chẳng lọ thật thà, lường thưng tráo đấu chẳng qua đong đầy.", "Đường đi hay tối, nói dối hay cùng.", "Quốc thái dân an.", "Đi hỏi già, về nhà hỏi trẻ.", "Chết vinh còn hơn sống nhục.", "Đồng tiền liền khúc ruột.", "Bạn bè là nghĩa tương tri, sao cho sau trước một bề mới nên.", "Ăn nên đọi, nói nên lời.", "Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.", "Mẹ nuôi con biển hồ lai láng, con nuôi mẹ tính tháng tính ngày.", "Thật thà là cha quỷ quái.", "Nhiễu điều phủ lấy giá gương, người trong một nước phải thương nhau cùng.", "Nước lã mà vã nên hồ, tay không mà nổi cơ đồ mới ngoan.", "Đất lành chim đậu.", "Tháng giêng là tháng ăn chơi.", "Khách đến nhà không gà thì vịt.", "Giàu đâu đến kẻ ngủ trưa, sang đâu đến kẻ say sưa tối ngày.", "Dĩ hòa vi quý.", "An cư lạc nghiệp.", "Vạn sự khởi đầu nan.", "Gieo gió gặt bão.", "Nước đến chân mới nhảy.", "Tấc đất, tấc vàng.", "Cơm no áo ấm.", "Của làm ra để trên gác, của cờ bạc để ngoài sân, của phù vân để ngoài ngõ.", "Dù ai đi ngược về xuôi, nhớ ngày giỗ Tổ mùng mười tháng ba.", "Ăn ngay nói thật, mọi tật mọi lành.", "Của rẻ là của ôi.", "Lên non mới biết non cao, nuôi con mới biết công lao mẹ thầy.", "Trèo lên cây bưởi hái hoa, bước xuống vườn cà hái nụ tầm xuân.", "Có bột mới gột nên hồ.", "Nhà Bè nước chảy chia hai, ai về Gia Định Đồng Nai thì về.", "Ngó lên Hòn Kẽm Đá Dừng, thương cha nhớ mẹ quá chừng bậu ơi.", "Uốn cây từ thuở còn non, dạy con từ thuở con còn ngây thơ.", "Học ăn, học nói, học gói, học mở.", "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.", "Trăm nghe không bằng một thấy.", "Lấy ngắn nuôi dài.", "Biết đủ là đủ, đợi đủ bao giờ mới đủ.", "Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.", "Một miếng khi đói bằng một gói khi no.", "Có đi mới đến, có học mới biết.", "Chim có tổ, người có tông.", "Ráng mỡ gà, có nhà thì giữ.", "Đường dài mới biết ngựa hay.", "Có công mài sắt, có ngày nên kim.", "Được mùa lúa, úa mùa cau.", "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.", "Nhất cận thị, nhị cận giang.", "Cười người chớ vội cười lâu, cười người hôm trước hôm sau người cười.", "Xa mặt cách lòng.", "Ơn cha nặng lắm ai ơi, nghĩa mẹ bằng trời chín tháng cưu mang.", "Cày đồng đang buổi ban trưa, mồ hôi thánh thót như mưa ruộng cày.", "Đèn nhà ai nấy rạng.", "Gió bấc hiu hiu, sếu kêu thì rét.", "Người có chí thì nên, nhà có nền thì vững.", "Chín bỏ làm mười.", "Không vào hang cọp sao bắt được cọp con.", "Trời đang nắng, cỏ gà trắng thì mưa.", "Cái nết đánh chết cái đẹp.", "Thà rằng ăn bát cơm rau, còn hơn cá thịt nói nhau nặng lời.", "Kiến đen tha trứng lên cao, thế nào cũng có mưa rào rất to.", "Người không học như ngọc không mài.", "Phi thương bất phú.", "Chó treo mèo đậy.", "Nhất thì nhì thục.", "Gừng càng già càng cay.", "Trời sinh voi, trời sinh cỏ.", "Lá lành đùm lá rách.", "Thăng Long Hà Nội đô thành, nước non ai vẽ nên tranh họa đồ.", "Thuận mua vừa bán.", "Trong đầm gì đẹp bằng sen, lá xanh bông trắng lại chen nhị vàng.", "Học một biết mười.", "Muối ba năm muối đang còn mặn, gừng chín tháng gừng hãy còn cay.", "Hỡi cô tát nước bên đàng, sao cô múc ánh trăng vàng đổ đi.", "Ngọc kia chuốt mãi cũng tròn, sắt kia mài mãi cũng còn nên kim.", "Cây có cội, nước có nguồn.", "Nhất canh trì, nhì canh viên, tam canh điền.", "Nhớ ai bổi hổi bồi hồi, như đứng đống lửa như ngồi đống than.", "Trẻ trồng na, già trồng chuối.", "Muốn ăn bông súng mắm kho, thì vô Đồng Tháp ăn no đã thèm.", "Một lần bất tín, vạn lần bất tin.", "Muốn biết phải hỏi, muốn giỏi phải học.", "Uống nước nhớ nguồn.", "Thất bại là mẹ thành công.", "Của đi thay người.", "Lá rụng về cội.", "Buôn có bạn, bán có phường.", "Nhất nghệ tinh, nhất thân vinh.", "Có qua có lại mới toại lòng nhau.", "Ai ơi chơi lấy kẻo già, măng mọc có lứa người ta có thì.", "Hùm chết để da, người ta chết để tiếng.", "Lời chào cao hơn mâm cỗ.", "Trăm người trăm ý.", "Lòng vả cũng như lòng sung.", "Tiếng lành đồn xa.", "Chẳng tham ruộng cả ao liền, chỉ tham cái bút cái nghiên anh đồ.", "Nói được làm được.", "Râu tôm nấu với ruột bầu, chồng chan vợ húp gật đầu khen ngon.", "Bán anh em xa, mua láng giềng gần.", "Ăn bát cơm dẻo, nhớ nẻo đường đi.", "Ví dầu cầu ván đóng đinh, cầu tre lắt lẻo gập ghềnh khó đi.", "Đồng Tháp Mười cò bay thẳng cánh, nước Tháp Mười lóng lánh cá tôm.", "Ăn cơm có canh, tu hành có bạn.", "Tiền nào của nấy.", "Trong cái rủi có cái may.", "Xuôi chèo mát mái.", "Làm người ăn tối lo mai, việc mình hồ dễ để ai lo lường.", "Tiên học lễ, hậu học văn.", "Máu chảy ruột mềm.", "Mưu sự tại nhân, thành sự tại thiên.", "Cầm vàng mà lội qua sông, vàng rơi chẳng tiếc, tiếc công cầm vàng.", "Người thanh tiếng nói cũng thanh, chuông kêu khẽ đánh bên thành cũng kêu.", "Nét chữ nết người.", "Đóng cửa bảo nhau.", "Cái ngủ mày ngủ cho lâu, mẹ mày đi cấy đồng sâu chưa về.", "Tu đâu cho bằng tu nhà, thờ cha kính mẹ mới là chân tu.", "Danh chính ngôn thuận.", "Lửa thử vàng, gian nan thử sức.", "Trời đánh tránh bữa ăn.", "Trăm năm bia đá thì mòn, nghìn năm bia miệng vẫn còn trơ trơ.", "Quen sợ dạ, lạ sợ áo.", "Người tính không bằng trời tính.", "Ăn cơm mới, nói chuyện cũ.", "Biết người biết ta, trăm trận trăm thắng.", "Giấy rách phải giữ lấy lề.", "Nhị vàng bông trắng lá xanh, gần bùn mà chẳng hôi tanh mùi bùn.", "Thuận buồm xuôi gió.", "Cái răng cái tóc là góc con người.", "Mỗi cây mỗi hoa, mỗi nhà mỗi cảnh.", "Đêm tháng năm chưa nằm đã sáng, ngày tháng mười chưa cười đã tối.", "Thức khuya mới biết đêm dài, ở lâu mới biết con người có nhân.", "Yêu nhau mấy núi cũng trèo, mấy sông cũng lội, mấy đèo cũng qua.", "Lúa chiêm lấp ló đầu bờ, hễ nghe tiếng sấm phất cờ mà lên.", "Ai ơi chớ vội cười nhau, ngẫm mình cho tỏ trước sau hãy cười.", "Một nghề cho chín còn hơn chín nghề.", "Vàng thì thử lửa thử than, chuông kêu thử tiếng, người ngoan thử lời.", "Có công thì có của.", "Thuyền to thì sóng cả.", "Của bền tại người.", "Vợ chồng như đũa có đôi.", "Con kiến mà leo cành đa, leo phải cành cụt, leo ra leo vào.", "Người sống đống vàng.", "Em thuận anh hòa là nhà có phúc.", "Nhân vô thập toàn.", "Cơn đằng đông vừa trông vừa chạy, cơn đằng nam vừa làm vừa chơi.", "Gió đưa cành trúc la đà, tiếng chuông Trấn Vũ canh gà Thọ Xương.", "Nhất nước, nhì phân, tam cần, tứ giống.", "Mồng một Tết cha, mồng hai Tết mẹ, mồng ba Tết thầy.", "Yêu nhau yêu cả đường đi, ghét nhau ghét cả tông chi họ hàng.", "Nói ngọt lọt đến xương.", "Con trâu là đầu cơ nghiệp.", "Tháng chạp là tháng trồng khoai, tháng giêng trồng đậu, tháng hai trồng cà.", "Nói chín thì nên làm mười, nói mười làm chín kẻ cười người chê.", "Cứu một người phúc đẳng hà sa.", "Mất lòng trước, được lòng sau.", "Rượu nhạt uống lắm cũng say, người khôn nói lắm dẫu hay cũng nhàm.", "Muốn ăn lúa tháng năm, trông trăng rằm tháng tám.", "Cây muốn lặng mà gió chẳng ngừng.", "Cầm cân nảy mực.", "Thua keo này, bày keo khác.", "Một mặt người bằng mười mặt của.", "Ai ơi chớ bỏ ruộng hoang, bao nhiêu tấc đất tấc vàng bấy nhiêu.", "Đi đâu mà vội mà vàng, mà vấp phải đá, mà quàng phải dây.", "Ở hiền gặp lành.", "Tháng bảy kiến bò, chỉ lo lại lụt.", "Văn ôn võ luyện.", "Ăn quả nhớ kẻ trồng cây.", "Đầu xuôi đuôi lọt.", "Tiền bạc phân minh, ái tình dứt khoát.", "Tham thì thâm.", "Con cò mà đi ăn đêm, đậu phải cành mềm lộn cổ xuống ao.", "Qua đình ngả nón trông đình, đình bao nhiêu ngói thương mình bấy nhiêu.", "Hữu chí cánh thành.", "Ăn có chỗ, đỗ có nơi.", "Rủ nhau đi cấy đi cày, bây giờ khó nhọc có ngày phong lưu.", "Nói phải củ cải cũng nghe.", "Cả giận mất khôn.", "Năm ngón tay có ngón ngắn ngón dài.", "Đời cha ăn mặn, đời con khát nước.", "Cờ đến tay ai người ấy phất.", "Ăn phải dành, có phải kiệm.", "Làm ruộng ăn cơm nằm, chăn tằm ăn cơm đứng.", "Nước xa không cứu được lửa gần.", "Học như thuyền ngược nước, không tiến ắt lùi.", "Làm người phải đắn phải đo, phải cân nặng nhẹ phải dò nông sâu.", "Tre già măng mọc.", "Đói cho sạch, rách cho thơm."];
  var SEASON = ["xuan", "ha", "thu", "dong"];
  function seasonOf(m) { return m >= 2 && m <= 4 ? 0 : m >= 5 && m <= 7 ? 1 : m >= 8 && m <= 10 ? 2 : 3; }

  /* Tranh theo mùa: dùng ảnh trong assets/art nếu có */
  /* Mỗi tuần một tranh (w00–w51); thiếu tranh tuần thì dùng tranh theo mùa */
  function setArt(img, m, d, y) {
    if (!img) return;
    var base = window.TL_ART != null ? window.TL_ART : "assets/art/", season = base + SEASON[seasonOf(m)] + ".webp", src = season;
    if (d && y && window.TL_WEEKS) { var w = Math.min(51, Math.floor((L.jdFromDate(d, m, y) - L.jdFromDate(1, 1, y)) / 7)); if (window.TL_WEEKS.indexOf(w) >= 0) src = base + "w" + (w < 10 ? "0" : "") + w + ".webp"; }
    img.onerror = function () { if (img.getAttribute("src") !== season) img.setAttribute("src", season); else img.style.visibility = "hidden"; };
    img.style.visibility = "";
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    img.alt = "Tranh kiểu Đông Hồ, " + ["mùa xuân", "mùa hạ", "mùa thu", "mùa đông"][seasonOf(m)];
  }

  /* ---------- Tờ lịch ---------- */
  function renderSheet(root, s) {
    var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, f = L.festivals(s.d, s.m, s.y, Lu), sheet = $(".sheet", root);
    sheet.className = "sheet" + (I.dow === 6 ? " sat" : "") + (I.dow === 0 ? " sun" : "") + (f.length ? " holiday" : "");
    setArt($(".sheet-art", root), s.m, s.d, s.y);
    txt($("[data-f=my]", root), "Tháng " + s.m + " năm " + s.y);
    txt($("[data-f=day]", root), s.d);
    txt($("[data-f=wd]", root), L.WD[I.dow]);
    txt($("[data-f=fest]", root), f.join(" · "));
    txt($("[data-f=lday]", root), Lu.d);
    txt($("[data-f=lmonth]", root), "Tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year);
    txt($("[data-f=cday]", root), I.day);
    txt($("[data-f=cmonth]", root), I.month);
    txt($("[data-f=cyear]", root), I.year);
    txt($("[data-f=term]", root), I.term);
    var G = L.dayGod(Lu.m, I.dayChi); txt($("[data-f=god]", root), G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)"));
    var T = L.tuoi(I.dayCan, I.dayChi, s.y);
    txt($("[data-f=hop]", root), T.hop.map(function (x) { return x.chi; }).join(", "));
    txt($("[data-f=ky]", root), T.ky.map(function (x) { return x.chi; }).join(", "));
    txt($("[data-f=gio]", root), L.goodHoursShort(I.dayChi));
    var K = L.ngayKy(Lu.d, Lu.m, I.dayChi); txt($("[data-f=kyday]", root), K.length ? "Ngày " + K.map(function (k) { return k.name; }).join(", ") : "");
    var H = L.huong(I.dayCan); txt($("[data-f=hx]", root), "Hướng xuất hành theo lịch truyền thống: " + H.hy + " (hướng vui), " + H.tai + " (hướng tài lộc).");
    var go = $("[data-f=tuoi-link]", root); if (go) go.setAttribute("href", "xem-theo-tuoi.html?d=" + s.y + "-" + s.m + "-" + s.d);
    var dl = $("[data-f=day-link]", root); if (dl) { var dj = L.jdFromDate(s.d, s.m, s.y); dl.setAttribute("href", dj >= L.jdFromDate(1, 12, 2026) && dj <= L.jdFromDate(31, 12, 2027) ? "ngay-" + s.d + "-thang-" + s.m + "-nam-" + s.y + ".html" : "lich-am-thang-" + s.m + "-" + s.y + ".html"); }
    txt($("[data-f=say]", root), "“" + SAYINGS[I.jd % SAYINGS.length] + "”");
    return I;
  }
  function renderTruc(root, I) {
    if (!root) return;
    txt($("[data-f=truc]", root), "Trực " + L.TRUC[I.truc]);
    chips($("[data-f=good]", root), TRUC_DO[I.truc]);
    chips($("[data-f=bad]", root), TRUC_AVOID[I.truc]);
  }
  function renderHours(ul, I, isToday) {
    if (!ul) return;
    var now = nowVN(), cur = L.hourIndex(now.h);
    ul.innerHTML = "";
    for (var j = 0; j < 12; j++) {
      var li = document.createElement("li"), g = I.hd[j] === "1";
      li.className = (g ? "hd" : "") + (isToday && j === cur ? " now" : "");
      var b = document.createElement("b"); b.textContent = (isToday && j === cur ? "▸ " : "") + L.hourName(I.dayCan, j); if (isToday && j === cur) li.title = "Giờ hiện tại";
      var t = document.createElement("time"); t.textContent = L.hourRange(j);
      var e = document.createElement("em"); e.textContent = g ? "Hoàng đạo" : "";
      li.appendChild(b); li.appendChild(t); li.appendChild(e); ul.appendChild(li);
    }
  }
  function goodHoursText(I) { return L.goodHours(I.dayChi).map(function (h) { return L.hourName(I.dayCan, h) + " (" + L.hourRange(h) + ")"; }); }

  /* Mục "Chi tiết lịch âm hôm nay" ở trang chủ: cùng câu chữ với .github/home-today.js.
     Bot chỉ chạy sau 0 giờ một lúc, nên trình duyệt tự viết lại theo ngày hôm nay để không lệch với tờ lịch. */
  function homeDetailLines(s) {
    var I = L.dayInfo(s.d, s.m, s.y), Lu = I.lunar, G = L.dayGod(Lu.m, I.dayChi), T = L.tuoi(I.dayCan, I.dayChi, s.y);
    var K = L.ngayKy(Lu.d, Lu.m, I.dayChi), H = L.huong(I.dayCan), dmy = s.d + "/" + s.m + "/" + s.y, hours = [[], []];
    for (var j = 0; j < 12; j++) hours[I.hd[j] === "1" ? 0 : 1].push(L.hourName(I.dayCan, j) + " (" + L.hourRange(j) + ")");
    function tuoiText(arr) { return arr.map(function (x) { return x.chi + " (" + x.con + ")"; }).join(", "); }
    return [
      L.WD[I.dow] + ", ngày " + dmy + " dương lịch là ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year + " âm lịch. Ngày " + I.day + ", tháng " + I.month + ", năm " + I.year + ", tiết " + I.term + ". Ngũ hành nạp âm của ngày: " + L.napAm(I.dayCan, I.dayChi) + ".",
      "Thần coi ngày: " + G.name + (G.good ? " (hoàng đạo)" : " (hắc đạo)") + ". Trực " + L.TRUC[I.truc] + "." + (K.length ? " Ngày " + K.map(function (k) { return k.name; }).join(", ") + "." : "") + " Tuổi hợp: " + tuoiText(T.hop) + ". Tuổi kỵ: " + tuoiText(T.ky) + ".",
      "Giờ hoàng đạo ngày " + dmy + ": " + hours[0].join(", ") + ".",
      "Giờ hắc đạo: " + hours[1].join(", ") + ".",
      "Hướng xuất hành: Hỷ thần hướng " + H.hy + ", Tài thần hướng " + H.tai + "."
    ];
  }
  function renderHomeDetail(today) {
    var box = $("[data-home=detail]"); if (!box) return;
    var ps = $$("p", box), lines = homeDetailLines(today); if (ps.length < lines.length) return;
    lines.forEach(function (t, i) { if (ps[i].textContent !== t) ps[i].textContent = t; });
  }

  /* ---------- Trang chủ: lịch âm hôm nay ---------- */
  function initToday() {
    var root = $("#today"); if (!root) return;
    var today = nowVN(), sel = { y: today.y, m: today.m, d: today.d };
    function draw() {
      var I = renderSheet(root, sel), isToday = same(sel, today);
      renderTruc($("#truc"), I);
      chips($("#hd-chips"), goodHoursText(I));
      renderHours($("#hours"), I, isToday);
      txt($("#sel-label"), isToday ? "hôm nay" : "ngày " + sel.d + "/" + sel.m + "/" + sel.y);
      $$("[data-sel-label]").forEach(function (el) { el.textContent = isToday ? "hôm nay" : "ngày " + sel.d + "/" + sel.m; });
      var bt = $("#btn-today"); if (bt) bt.hidden = isToday;
      try { document.dispatchEvent(new CustomEvent("tl:day", { detail: { y: sel.y, m: sel.m, d: sel.d, today: isToday } })); } catch (e) {}
      var ans = $("#ans-today");
      if (ans) ans.textContent = "Hôm nay " + L.WD[L.dayInfo(today.d, today.m, today.y).dow].toLowerCase() + ", ngày " + today.d + "/" + today.m + "/" + today.y + " dương lịch, tức ngày " + L.dayInfo(today.d, today.m, today.y).lunar.d + " tháng " + L.LM[L.dayInfo(today.d, today.m, today.y).lunar.m] + " năm " + L.dayInfo(today.d, today.m, today.y).year + " âm lịch.";
    }
    $("#prev-day").onclick = function () { sel = shift(sel, -1); draw(); };
    $("#next-day").onclick = function () { sel = shift(sel, 1); draw(); };
    $("#btn-today").onclick = function () { sel = { y: today.y, m: today.m, d: today.d }; draw(); };
    draw();
    renderHomeDetail(today);
  }

  /* ---------- Giờ hoàng đạo ---------- */
  function initHours() {
    var root = $("#gio"); if (!root) return;
    var today = nowVN(), inp = $("#gio-date");
    inp.value = today.y + "-" + two(today.m) + "-" + two(today.d);
    function draw() {
      var p = (inp.value || "").split("-"), s = p.length === 3 ? { y: +p[0], m: +p[1], d: +p[2] } : today;
      var I = L.dayInfo(s.d, s.m, s.y), isToday = same(s, today);
      txt($("#gio-title"), (isToday ? "Hôm nay " : "Ngày ") + s.d + "/" + s.m + "/" + s.y + ", ngày " + I.day + " (" + I.lunar.d + "/" + I.lunar.m + " âm lịch)");
      chips($("#gio-chips"), goodHoursText(I));
      renderHours($("#gio-hours"), I, isToday);
    }
    inp.onchange = draw; draw();
    setInterval(function () { if (same(nowVN(), today)) draw(); }, 60000);
  }

  /* ---------- Hộp hướng dẫn cách xem lịch ---------- */
  function initGuide() {
    var dlg = $("#guide"); if (!dlg) return;
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest && t.closest("[data-guide-open]")) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
      else if ((t.closest && t.closest("[data-guide-close]")) || t === dlg) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
    });
  }

  /* ---------- Đếm ngược ---------- */
  function initCountdown() {
    $$("[data-countdown]").forEach(function (box) {
      var target = Date.parse(box.getAttribute("data-countdown")), parts = $$("b", box);
      function tick() {
        var ms = Math.max(0, target - Date.now()), s = Math.floor(ms / 1000);
        var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
        parts.forEach(function (b, i) { b.textContent = i === 0 ? v[0] : two(v[i]); });
      }
      tick(); setInterval(tick, 1000);
    });
    var dl = $("[data-days-left]");
    if (dl) { var t = nowVN(), tet = dl.getAttribute("data-days-left").split("-"); dl.textContent = L.jdFromDate(+tet[2], +tet[1], +tet[0]) - L.jdFromDate(t.d, t.m, t.y); }
  }

  /* ---------- Đổi ngày âm dương ---------- */
  function initConverter() {
    var f1 = $("#f-duong"), f2 = $("#f-am"); if (!f1) return;
    var t = nowVN();
    $("#d-date").value = t.y + "-" + two(t.m) + "-" + two(t.d);
    var tl = L.solar2lunar(t.d, t.m, t.y);
    $("#a-d").value = tl.d; $("#a-m").value = tl.m; $("#a-y").value = tl.y;
    function d2a(e) {
      if (e) e.preventDefault();
      var p = ($("#d-date").value || "").split("-"), out = $("#r-duong");
      if (p.length !== 3) { out.className = "result err"; out.textContent = "Chọn một ngày dương lịch."; return; }
      var y = +p[0], m = +p[1], d = +p[2], I = L.dayInfo(d, m, y), Lu = I.lunar, f = L.festivals(d, m, y, Lu);
      out.className = "result";
      out.innerHTML = "";
      var b = document.createElement("b"); b.textContent = "Ngày " + Lu.d + " tháng " + L.LM[Lu.m] + (Lu.leap ? " (nhuận)" : "") + " năm " + I.year;
      out.appendChild(b);
      out.appendChild(document.createElement("br"));
      out.appendChild(document.createTextNode(L.WD[I.dow] + ", " + d + "/" + m + "/" + y + " dương lịch, ngày " + I.day + ", tháng " + I.month + ", tiết " + I.term + (f.length ? ". " + f.join(", ") : "")));
    }
    function a2d(e) {
      if (e) e.preventDefault();
      var d = +$("#a-d").value, m = +$("#a-m").value, y = +$("#a-y").value, leap = $("#a-leap").checked, out = $("#r-am");
      if (!(d >= 1 && d <= 30 && m >= 1 && m <= 12 && y >= 1900 && y <= 2199)) { out.className = "result err"; out.textContent = "Nhập ngày 1–30, tháng 1–12 và năm từ 1900 đến 2199."; return; }
      var r = L.lunar2solar(d, m, y, leap ? 1 : 0);
      if (!r) {
        out.className = "result err";
        var lm = L.leapMonthOf(y);
        out.textContent = leap ? ("Năm " + y + " âm lịch " + (lm ? "chỉ nhuận tháng " + lm + "." : "không có tháng nhuận.")) : ("Tháng " + m + " năm " + y + " âm lịch chỉ có 29 ngày.");
        return;
      }
      var I = L.dayInfo(r.d, r.m, r.y);
      out.className = "result"; out.innerHTML = "";
      var b = document.createElement("b"); b.textContent = L.WD[I.dow] + ", ngày " + r.d + "/" + r.m + "/" + r.y + " dương lịch";
      out.appendChild(b); out.appendChild(document.createElement("br"));
      out.appendChild(document.createTextNode("Tức ngày " + d + " tháng " + L.LM[m] + (leap ? " (nhuận)" : "") + " năm " + I.year + ", ngày " + I.day));
    }
    f1.addEventListener("submit", d2a); f2.addEventListener("submit", a2d);
    d2a(); a2d();
  }

  /* ---------- Đánh dấu hôm nay trên lịch tháng ---------- */
  function markToday() {
    var t = nowVN(), key = t.y + "-" + t.m + "-" + t.d;
    $$("[data-ymd='" + key + "']").forEach(function (el) { el.classList.add("today"); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initToday(); initHours(); initCountdown(); initConverter(); markToday(); initGuide();
  });
  window.ToLich = { nowVN: nowVN, setArt: setArt };
})();
