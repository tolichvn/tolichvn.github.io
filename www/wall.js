/* Hình nền màn hình khoá (chỉ bản iPhone): xem trước tấm hình hôm nay, lưu ảnh, và ba bước cài phím tắt tự đổi lúc 0h.
   Không tự bật gì; chỉ hỏi quyền lưu ảnh khi người dùng bấm Lưu. */
(function () {
  "use strict";
  var Cap = window.Capacitor;
  if (!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.getPlatform && Cap.getPlatform() === "ios" && Cap.registerPlugin)) return;
  var Wall; try { Wall = Cap.registerPlugin("Wall"); } catch (e) { return; }
  var link = document.getElementById("open-wall"); if (!link) return;
  link.hidden = false;
  var dlg;
  function build() {
    dlg = document.createElement("dialog"); dlg.className = "guide"; dlg.id = "wall-dlg"; dlg.setAttribute("aria-labelledby", "wall-h");
    dlg.innerHTML = '<div class="guide-in"><div class="guide-top"><h2 id="wall-h">Hình nền màn hình khoá</h2><button class="guide-x" type="button" data-x aria-label="Đóng">×</button></div>' +
      '<p>Đặt tờ lịch hôm nay làm hình nền màn hình khoá. Mở máy là thấy ngày dương, ngày âm và giờ tốt trong ngày.</p>' +
      '<div class="wall-prev" id="wall-prev" aria-live="polite">Đang vẽ tấm hình hôm nay…</div>' +
      '<div class="wall-act"><button class="btn solid" type="button" id="wall-save">Lưu ảnh hôm nay</button></div>' +
      '<p class="result" id="wall-msg" hidden></p>' +
      '<p class="note" id="wall-wx"></p>' +
      '<h3>Tự đổi sang ngày mới lúc 0 giờ</h3>' +
      '<p>Cài một lần trong app Phím tắt của iPhone. Tờ Lịch không chạy ngầm, không tốn pin.</p>' +
      '<ol class="wall-steps">' +
      '<li>Mở app <b>Phím tắt</b>, vào thẻ <b>Tự động hoá</b>, bấm dấu <b>+</b>, chọn <b>Thời gian trong ngày</b>. Đặt <b>00:00</b>, lặp lại <b>Hằng ngày</b>, chọn <b>Chạy ngay lập tức</b>.</li>' +
      '<li>Bấm <b>Tác vụ mới</b>, tìm <b>Tờ Lịch</b> rồi chọn <b>Hình nền tờ lịch hôm nay</b>.</li>' +
      '<li>Tìm tiếp <b>Đặt ảnh hình nền</b> rồi thêm vào. Bấm chữ <b>Màn hình khoá và Màn hình chính</b>, chỉ giữ <b>Màn hình khoá</b>. Bấm mũi tên tròn ở cuối, tắt <b>Hiển thị xem trước</b>. Bấm <b>Xong</b>.</li>' +
      '</ol>' +
      '<p class="note">Nếu màn hình khoá đang gắn tiện ích, hãy kéo tiện ích lên ngay dưới đồng hồ hoặc gỡ đi để không đè lên tờ lịch.</p>' +
      '<p class="note">Muốn thời tiết trên tờ lịch mới hơn trong ngày, thêm một mốc giờ nữa, ví dụ 6 giờ sáng. Tên nút có thể khác đôi chút tuỳ bản iOS.</p></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-x]")) dlg.close();
    });
    dlg.querySelector("#wall-wx").addEventListener("click", function (e) {
      if (!e.target.closest("[data-wx]")) return;
      dlg.close(); if (window.TLWx && window.TLWx.openDialog) window.TLWx.openDialog();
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
  function open() {
    if (!dlg) build();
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
})();
