/* Giữ dữ liệu bền: mọi thứ ghi vào localStorage được chép thêm vào kho của máy (Preferences),
   kho này nằm trong bản sao lưu iCloud. Nếu iOS dọn localStorage thì lúc mở app sẽ chép ngược lại. */
(function () {
  "use strict";
  var Cap = window.Capacitor;
  if (!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.registerPlugin)) return;
  var P;
  try { P = Cap.registerPlugin("Preferences"); } catch (e) { return; }
  var setItem = Storage.prototype.setItem, removeItem = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this === window.localStorage) P.set({ key: k, value: String(v) }).catch(function () {});
  };
  Storage.prototype.removeItem = function (k) {
    removeItem.call(this, k);
    if (this === window.localStorage) P.remove({ key: k }).catch(function () {});
  };
  P.keys().then(function (r) {
    var kept = r.keys || [], lost = kept.filter(function (k) { return localStorage.getItem(k) === null; });
    /* Chép lên kho những gì máy đang có mà kho chưa có (lần đầu sau khi cập nhật app) */
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (kept.indexOf(k) < 0) P.set({ key: k, value: localStorage.getItem(k) }).catch(function () {});
    }
    if (!lost.length) return;
    return Promise.all(lost.map(function (k) {
      return P.get({ key: k }).then(function (g) { if (g.value != null) setItem.call(localStorage, k, g.value); });
    })).then(function () { location.reload(); });
  }).catch(function () {});
})();
