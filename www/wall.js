/* Hình nền màn hình khoá (chỉ bản iPhone): xem trước tấm hình hôm nay, lưu ảnh, cách cài phím tắt tự đổi mỗi ngày,
   và dòng báo hôm nay Phím tắt đã lấy hình chưa.
   Không tự bật gì; chỉ hỏi quyền lưu ảnh khi người dùng bấm Lưu. */
(function () {
  "use strict";
  var Cap = window.Capacitor;
  if (!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.getPlatform && Cap.getPlatform() === "ios" && Cap.registerPlugin)) return;
  var Wall; try { Wall = Cap.registerPlugin("Wall"); } catch (e) { return; }
  var link = document.getElementById("open-wall"); if (!link) return;
  link.hidden = false;
  /* Phím tắt làm sẵn: hẹn 0h, lấy hình, đặt làm hình nền màn hình khoá (cần iOS 27) */
  var READY = "https://www.icloud.com/shortcuts/9300b4d87fea40faa632def9bdaed3a1";
  var dlg;
  function build() {
    dlg = document.createElement("dialog"); dlg.className = "guide"; dlg.id = "wall-dlg"; dlg.setAttribute("aria-labelledby", "wall-h");
    dlg.innerHTML = '<div class="guide-in"><div class="guide-top"><h2 id="wall-h">Hình nền màn hình khoá</h2><button class="guide-x" type="button" data-x aria-label="Đóng">×</button></div>' +
      '<p>Đặt tờ lịch hôm nay làm hình nền màn hình khoá. Mở máy là thấy ngày dương, ngày âm và giờ tốt trong ngày.</p>' +
      '<div class="wall-prev" id="wall-prev" aria-live="polite">Đang vẽ tấm hình hôm nay…</div>' +
      '<div class="wall-act"><button class="btn solid" type="button" id="wall-save">Lưu ảnh hôm nay</button></div>' +
      '<p class="result" id="wall-msg" hidden></p>' +
      '<p class="note" id="wall-wx"></p>' +
      '<h3>Tự đổi sang ngày mới</h3>' +
      '<p class="wall-run" id="wall-run" aria-live="polite" hidden></p>' +
      '<p>Cài một lần, mỗi đêm iPhone tự sang tờ mới. Tờ Lịch không chạy ngầm, không tốn pin.</p>' +
      '<div id="wall-how"></div>' +
      '<p class="note">Tên nút có thể khác đôi chút tuỳ bản iOS. Nếu màn hình khoá đang gắn tiện ích, hãy kéo tiện ích lên ngay dưới đồng hồ hoặc gỡ đi để không đè lên tờ lịch.</p></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-x]")) dlg.close();
    });
    dlg.querySelector("#wall-wx").addEventListener("click", function (e) {
      if (!e.target.closest("[data-wx]")) return;
      dlg.close(); if (window.TLWx && window.TLWx.openDialog) window.TLWx.openDialog();
    });
    dlg.querySelector("#wall-how").addEventListener("click", function (e) {
      if (e.target.closest("#wall-get")) Wall.openShortcuts({ url: READY }).catch(function () {});
      else if (e.target.closest("#wall-sc")) Wall.openShortcuts({}).catch(function () {});
    });
    dlg.querySelector("#wall-save").addEventListener("click", function () {
      var b = this, msg = dlg.querySelector("#wall-msg");
      b.disabled = true; msg.hidden = false; msg.textContent = "Đang lưu…";
      Wall.save().then(function () {
        msg.textContent = "Đã lưu vào Ảnh. Mở Ảnh, chọn tấm hình, bấm nút chia sẻ rồi chọn Dùng làm hình nền.";
      }).catch(function (e) {
        msg.textContent = /denied/.test(String(e && e.message)) ? "Tờ Lịch chưa được phép lưu ảnh. Vào Cài đặt của máy, mục Tờ Lịch, mục Ảnh, chọn Chỉ thêm ảnh." : "Chưa lưu được ảnh, thử lại sau.";
      }).then(function () { b.disabled = false; });
    });
  }
  /* Từ iOS 27, giờ chạy nằm ngay trong phím tắt; bản cũ hơn nằm ở thẻ Tự động hoá riêng. */
  function how(ios) {
    var n = ios >= 27, open = '<div class="wall-act"><button class="btn" type="button" id="wall-sc">Mở app Phím tắt</button></div>';
    return (n ? '<div class="wall-act"><button class="btn solid" type="button" id="wall-get">Cài tự đổi</button></div>' +
      '<ol class="wall-steps">' +
      '<li>Bấm <b>Cài tự đổi</b>. Thấy công tắc tự động hoá thì bật lên, rồi bấm <b>Thêm phím tắt</b>.</li>' +
      '<li>Mở phím tắt <b>Đặt ảnh hình nền</b> vừa thêm, bấm <b>Sửa</b>. Ở dòng <b>Đặt … thành</b>, bấm chữ màu xanh đầu tiên, chọn màn hình khoá đang dùng.</li>' +
      '<li>Bấm ▶, máy hỏi thì chọn <b>Luôn cho phép</b>. Màn hình khoá đổi sang tờ hôm nay là xong.</li>' +
      '</ol>' +
      '<p class="note">Nếu trên cùng phím tắt ghi tự động hoá đang tắt, bấm mũi tên tròn cạnh <b>00:00</b> rồi bật <b>Tự động hoá</b>.</p>' +
      '<details><summary>Muốn tự làm bằng tay</summary>' + open : open) +
      '<ol class="wall-steps">' +
      '<li><b>Tạo phím tắt.</b> Trong Phím tắt, bấm dấu <b>+</b>. Tìm <b>Tờ Lịch</b>, chọn <b>Hình nền tờ lịch hôm nay</b>. Tìm tiếp <b>Đặt ảnh hình nền</b> rồi thêm vào, chỉ giữ <b>Màn hình khoá</b>. Bấm mũi tên tròn ở cuối, tắt cả <b>Hiển thị bản xem trước</b> và <b>Cắt xén đến chủ thể</b>.</li>' +
      '<li><b>Chạy thử một lần.</b> Bấm nút ▶. Máy hỏi gì thì chọn <b>Luôn cho phép</b>. Bỏ qua bước này thì ban đêm máy hỏi mà không ai bấm, hình sẽ không đổi.</li>' +
      (n ? '<li><b>Hẹn giờ.</b> Mở lại phím tắt, bấm <b>Sửa</b>. Ở ô tìm kiếm, vào <b>Tự động hoá</b>, chọn <b>Thời gian trong ngày</b>. Bấm chữ <b>Thời gian</b>, vặn thành <b>00:00</b> (đang sẵn 00:00 thì vặn đi rồi vặn lại). Bấm mũi tên tròn bên cạnh, bật <b>Tự động hoá</b>, lặp lại <b>Hằng ngày</b>. Còn dòng “Định cấu hình Thời gian” là chưa hẹn được. Bấm <b>‹</b> để lưu.</li>'
         : '<li><b>Hẹn giờ.</b> Vào thẻ <b>Tự động hoá</b>, bấm dấu <b>+</b>, chọn <b>Thời gian trong ngày</b>. Đặt <b>00:00</b>, lặp lại <b>Hằng ngày</b>, chọn <b>Chạy ngay lập tức</b> (không thấy thì vuốt lên). Bấm <b>Tiếp</b>, chọn phím tắt vừa tạo.</li>') +
      '<li><b>Thử khi khoá máy.</b> Đặt giờ thành 2 phút nữa rồi khoá máy. Mở lại màn này, dòng ở trên báo đúng giờ đó là được. Xong đặt lại 00:00.</li>' +
      '</ol>' +
      '<p>Nên hẹn thêm một lần lúc <b>6 giờ sáng</b>: đêm lỡ hụt thì sáng vẫn đổi, thời tiết cũng mới hơn.</p>' + (n ? '</details>' : '') +
      '<details><summary>Sáng ra vẫn là tờ hôm qua?</summary>' +
      '<p><b>Dòng ở trên báo hôm nay chưa lấy hình:</b> giờ hẹn chưa chạy. ' + (n ? 'Mở phím tắt, bấm <b>Sửa</b>, xem công tắc <b>Tự động hoá</b> đã bật và lặp lại <b>Hằng ngày</b> chưa.' : 'Vào thẻ <b>Tự động hoá</b>, bấm vào giờ hẹn, đổi <b>Chạy sau khi xác nhận</b> thành <b>Chạy ngay lập tức</b>.') + '</p>' +
      '<p><b>Dòng ở trên báo đã lấy hình mà màn hình khoá vẫn cũ:</b> bước đặt hình nền bị kẹt. Bấm ▶ chạy tay một lần, chọn <b>Luôn cho phép</b>, và tắt <b>Hiển thị bản xem trước</b>. Màn hình khoá đang dùng cũng phải là loại hình nền từ ảnh, không phải màu hay biểu tượng.</p></details>';
  }
  /* Giờ Việt Nam, như tấm hình */
  function vn(ms) { var d = new Date(ms + 7 * 36e5), z = function (n) { return (n < 10 ? "0" : "") + n; }; return { day: d.getUTCDate() + "/" + (d.getUTCMonth() + 1) + "/" + d.getUTCFullYear(), hm: z(d.getUTCHours()) + ":" + z(d.getUTCMinutes()) }; }
  function status() {
    var el = dlg.querySelector("#wall-run"), box = dlg.querySelector("#wall-how");
    if (!box.innerHTML) box.innerHTML = how(0);
    Wall.status().then(function (s) {
      box.innerHTML = how(s.ios);
      var runs = s.runs || []; if (!runs.length) { el.hidden = true; return; }
      var today = vn(Date.now()).day, last = vn(runs[runs.length - 1] * 1000);
      var t = runs.map(function (r) { return vn(r * 1000); }).filter(function (r) { return r.day === today; }).map(function (r) { return r.hm; });
      t = t.filter(function (h, i) { return t.indexOf(h) === i; });
      el.className = "wall-run " + (t.length ? "ok" : "no"); el.hidden = false;
      el.textContent = t.length ? "Hôm nay Phím tắt đã lấy hình lúc " + t.join(", ") + "."
        : "Hôm nay Phím tắt chưa lấy hình. Lần gần nhất: " + last.hm + " ngày " + last.day + ".";
    }).catch(function () {});
  }
  function open() {
    if (!dlg) build();
    status();
    var box = dlg.querySelector("#wall-prev"), msg = dlg.querySelector("#wall-msg"); msg.hidden = true;
    var pl = window.TLWx && window.TLWx.place ? window.TLWx.place() : null, wx = dlg.querySelector("#wall-wx");
    if (pl) {
      /* Ghi lại nơi đã chọn để chắc chắn phím tắt đọc được */
      try { localStorage.setItem("tl_wx", JSON.stringify(pl)); } catch (e) {}
      wx.textContent = "Thời tiết trên tờ lịch: " + pl.name + ". ";
      var c = document.createElement("button"); c.className = "lnk"; c.type = "button"; c.setAttribute("data-wx", ""); c.textContent = "Đổi nơi"; wx.appendChild(c);
    } else {
      wx.textContent = "Tờ lịch chưa có thời tiết vì bạn chưa chọn nơi ở. ";
      var b2 = document.createElement("button"); b2.className = "lnk"; b2.type = "button"; b2.setAttribute("data-wx", ""); b2.textContent = "Chọn nơi ở"; wx.appendChild(b2);
    }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    Wall.preview().then(function (r) {
      box.textContent = "";
      var img = new Image(); img.alt = "Tấm hình nền tờ lịch hôm nay"; img.src = r.data; box.appendChild(img);
    }).catch(function () { box.textContent = "Chưa vẽ được tấm hình, thử lại sau."; });
  }
  link.addEventListener("click", open);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && dlg && dlg.open) status(); });
})();
