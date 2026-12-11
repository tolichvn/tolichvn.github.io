/* Tờ Lịch — Hiệu ứng giao thừa.
   Hết đếm ngược, từng tờ lịch năm cũ (đúng tranh tuần của app) bóc khỏi xấp, bay lên trời
   rồi nổ thành pháo hoa và vụn giấy; cuối cùng hiện tờ mùng 1 Tết.
   Tự chạy một lần mỗi năm: đúng giao thừa nếu đang mở app, hoặc lần đầu mở app trong ngày mùng 1 Tết.
   Chạm để bỏ qua. Không có tiếng. Máy bật "Giảm chuyển động" thì chỉ hiện tờ mùng 1 Tết. */
(function (root) {
  "use strict";
  var L = root.Lunar;
  var KEY = "tl_giaothua_";
  var NIGHT = { 0: 1, 1: 1, 2: 1, 3: 1, 6: 1, 48: 1, 49: 1, 50: 1, 51: 1 };
  var C = { paper: "#fffdf7", ink: "#1c3f94", red: "#c8202c" };
  var PAL = [["#ffe39a", "#ffb72e"], ["#ff8b7a", "#e8323c"], ["#ffd1d6", "#ff8fa6"], ["#fff6dc", "#ffd36a"]];
  var T0 = 3.0, DURATION = 11.5, N = 30;

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function easeIO(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function jd(o) { return L.jdFromDate(o.d, o.m, o.y); }
  function fromJd(j) { var r = L.jdToDate(j); return { d: r.d, m: r.m, y: r.y }; }
  function wdOf(o) { return (jd(o) + 1) % 7; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* Tết sắp tới (hoặc đang là) tính từ hôm nay */
  function tetInfo(now) {
    var today = { d: now.getDate(), m: now.getMonth() + 1, y: now.getFullYear() };
    var Lu = L.solar2lunar(today.d, today.m, today.y);
    var ly = Lu.m === 1 && Lu.d === 1 && !Lu.leap ? Lu.y : Lu.y + 1;
    var t = L.tetOf(ly); if (!t) return null;
    var tet = { d: t.d, m: t.m, y: t.y };
    return { ly: ly, tet: tet, eve: fromJd(jd(tet) - 1), today: today };
  }

  function artName(o) {
    var w = Math.min(51, Math.floor((jd(o) - L.jdFromDate(1, 1, o.y)) / 7));
    return "art/w" + two(w) + (NIGHT[w] ? "-night" : "") + ".webp";
  }

  /* ---------- Cảnh vẽ ---------- */
  function Scene(cv, info) {
    var g = cv.getContext("2d"), W = 390, H, S, IMG = {}, self = this;
    var PAD = { w: 216, bar: 12 }; PAD.art = Math.round(PAD.w / 2.33); PAD.h = PAD.bar + PAD.art + 192;
    var oldYear = L.yearCanChi(info.ly - 1), newYear = L.yearCanChi(info.ly);
    var SHEETS = [], BURSTS = [], FRAG = [], SPR = {};

    function size() {
      var vw = cv.clientWidth || window.innerWidth, vh = cv.clientHeight || window.innerHeight;
      var dpr = Math.min(3, window.devicePixelRatio || 1);
      H = Math.round(vh * W / vw); S = vw / W * dpr;
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
      PAD.x = W / 2; PAD.y = Math.round(Math.max(H * 0.4, 152 + PAD.h / 2));
      build();
    }
    function build() {
      var r = rng(11), top = PAD.y - PAD.h / 2, sky = Math.max(150, top - 10);
      SHEETS = []; BURSTS = []; FRAG = [];
      for (var k = 0; k < N; k++) {
        var o = fromJd(jd(info.eve) - k), side = k % 5 === 3 ? -1 : k % 5 === 4 ? 1 : 0, x, y;
        if (side) { x = side < 0 ? 30 + r() * 46 : W - 30 - r() * 46; y = top - 40 + r() * 150; }
        else { x = 46 + r() * (W - 92); y = 52 + r() * (sky - 70); }
        SHEETS.push({ o: o, wd: wdOf(o), art: artName(o), t: T0 + 0.05 + k * 0.085, dur: 0.95 + r() * 0.3, ax: x, ay: y, rot: (r() - 0.5) * 2.4, fl: 5 + r() * 4, sw: (r() - 0.5) * 60 });
      }
      SHEETS.forEach(function (s, k) { BURSTS.push({ t: s.t + s.dur, x: s.ax, y: s.ay, n: 36, v: 108, life: 1.6, pal: PAL[k % 4], seed: 100 + k, g: 34 }); });
      var f = sky / 190;
      [[3.0, 104, 140, 0], [3.35, 290, 112, 1], [3.7, 196, 80, 3], [4.05, 58, 250, 2], [4.35, 334, 236, 0], [4.75, 150, 70, 1], [5.05, 250, 150, 3], [5.45, 96, 110, 2], [5.8, 300, 80, 0], [6.3, 196, 120, 3]].forEach(function (b, k) {
        BURSTS.push({ t: T0 + b[0], x: b[1], y: b[2] * f, n: 76, v: 158, life: 2.5, pal: PAL[b[3]], seed: 500 + k, g: 46, big: true });
      });
      BURSTS.forEach(function (b) {
        var rr = rng(b.seed); b.p = [];
        for (var j = 0; j < b.n; j++) { var ring = b.big && j % 3 === 0; b.p.push({ a: (j / b.n) * Math.PI * 2 + rr() * 0.2, v: b.v * (ring ? 1 : 0.5 + rr() * 0.42), c: ring ? b.pal[1] : b.pal[0], tw: rr() * 6.28, sz: ring ? 1.25 : 1 }); }
      });
      SHEETS.forEach(function (s, k) {
        var rr = rng(900 + k), a = [];
        for (var j = 0; j < 9; j++) a.push({ vx: (rr() - 0.5) * 120, vy: -30 - rr() * 60, w: 4 + rr() * 6, h: 3 + rr() * 5, spin: (rr() - 0.5) * 14, c: [C.paper, C.paper, C.ink, "#d9b25a", "#c8202c", "#f3c9b9"][j % 6] });
        FRAG.push(a);
      });
    }

    this.load = function (done) {
      var list = ["art/giaothua-bg.webp", info.ly === 2027 ? "art/tet-2027.webp" : artName(info.tet)];
      for (var k = 0; k < N; k++) { var a = artName(fromJd(jd(info.eve) - k)); if (list.indexOf(a) < 0) list.push(a); }
      var left = list.length;
      list.forEach(function (src) { var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) done(); }; im.src = src; IMG[src] = im; });
    };
    function ok(im) { return im && im.complete && im.naturalWidth > 0; }
    function sprite(c) {
      if (SPR[c]) return SPR[c];
      var s = document.createElement("canvas"); s.width = s.height = 64; var x = s.getContext("2d");
      var gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.18, c); gr.addColorStop(0.45, c + "66"); gr.addColorStop(1, c + "00");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (SPR[c] = s);
    }
    function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

    function sheet(o) {
      var w = PAD.w, h = PAD.h, x0 = -w / 2, y0 = -h / 2;
      g.save();
      if (!o.flat) { g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 16; g.shadowOffsetY = 6; }
      rrect(x0, y0, w, h, 8); g.fillStyle = C.paper; g.fill();
      g.restore();
      g.save(); rrect(x0, y0, w, h, 8); g.clip();
      g.fillStyle = o.red ? C.red : C.ink; g.fillRect(x0, y0, w, PAD.bar);
      g.fillStyle = C.paper;
      [-0.16, 0.16].forEach(function (f) { g.beginPath(); g.arc(f * w, y0 + PAD.bar / 2, 3.2, 0, 7); g.fill(); });
      var im = IMG[o.art], ah = PAD.art, ay = y0 + PAD.bar;
      if (ok(im)) {
        var r0 = im.width / im.height, rw = w / ah, sx = 0, sy = 0, sw = im.width, sh = im.height;
        if (r0 > rw) { sw = im.height * rw; sx = (im.width - sw) / 2; } else { sh = im.width / rw; sy = (im.height - sh) / 2; }
        g.drawImage(im, sx, sy, sw, sh, x0, ay, w, ah);
      } else { g.fillStyle = "#e9e3d3"; g.fillRect(x0, ay, w, ah); }
      g.restore();
      var ty = y0 + PAD.bar + PAD.art;
      g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = o.red || o.sun ? C.red : C.ink;
      g.font = "700 14px Lora"; g.fillText(o.my, 0, ty + 26);
      g.font = "700 80px Lora"; g.fillText(o.big, 0, ty + 102);
      g.font = "700 20px Lora"; g.fillText(o.wd, 0, ty + 128);
      if (o.line) { g.font = o.lineFont || "700 19px Lora"; g.fillText(o.line, 0, ty + 152); }
      if (o.badge) {
        g.font = "600 12px 'Be Vietnam Pro'";
        var bw = g.measureText(o.badge).width + 20, bh = 21, by = ty + 160;
        rrect(-bw / 2, by, bw, bh, 5); g.fillStyle = C.red; g.fill(); g.fillStyle = "#fff";
        g.textBaseline = "middle"; g.fillText(o.badge, 0, by + bh / 2 + 0.5);
      }
    }
    function sheetOf(s) { return { my: "Tháng " + s.o.m + " năm " + s.o.y, big: String(s.o.d), wd: L.WD[s.wd], art: s.art, sun: s.wd === 0 }; }
    function pos(b, q, a) { var k = 2.0, dist = q.v * (1 - Math.exp(-k * a)) / k; return [b.x + Math.cos(q.a) * dist, b.y + Math.sin(q.a) * dist + b.g * a * a * 0.5]; }
    function particle(x, y, px, py, c, size, al) {
      g.globalAlpha = al * 0.55; g.strokeStyle = c; g.lineWidth = size * 1.1; g.lineCap = "round";
      g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
      g.globalAlpha = al; var s = 10 * size; g.drawImage(sprite(c), x - s / 2, y - s / 2, s, s);
    }

    this.size = size;
    this.render = function (t) {
      g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      g.fillStyle = "#0b1530"; g.fillRect(0, 0, W, H);
      var bg = IMG["art/giaothua-bg.webp"];
      if (ok(bg)) {
        var z = 1.045 - 0.045 * clamp(t / 11, 0, 1), sc = Math.max(W / bg.width, H / bg.height) * z, bw = bg.width * sc, bh = bg.height * sc;
        g.drawImage(bg, (W - bw) / 2, H - bh, bw, bh);
      }
      var top = g.createLinearGradient(0, 0, 0, 260); top.addColorStop(0, "rgba(6,12,32,.55)"); top.addColorStop(1, "rgba(6,12,32,0)");
      g.fillStyle = top; g.fillRect(0, 0, W, 260);
      var warm = clamp((t - T0 - 2.6) / 2.4, 0, 1);
      if (warm) {
        var rg = g.createRadialGradient(PAD.x, PAD.y, 20, PAD.x, PAD.y, 420);
        rg.addColorStop(0, "rgba(255,196,110," + 0.26 * warm + ")"); rg.addColorStop(1, "rgba(255,196,110,0)");
        g.fillStyle = rg; g.fillRect(0, 0, W, H);
      }
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      var ta = t < T0 ? clamp(t / 0.6, 0, 1) : clamp(1 - (t - T0) / 0.5, 0, 1), tt = PAD.y - PAD.h / 2 - 96;
      if (ta > 0) {
        g.globalAlpha = ta; g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 10;
        g.fillStyle = "#d9e2f7"; g.font = "600 15px 'Be Vietnam Pro'"; g.fillText("Đêm giao thừa", W / 2, tt);
        g.fillStyle = "#fff"; g.font = "700 28px Lora"; g.fillText("Tạm biệt năm " + oldYear, W / 2, tt + 38);
        g.shadowBlur = 0; g.globalAlpha = 1;
      }
      var gone = 0; SHEETS.forEach(function (s) { if (t >= s.t) gone++; });
      var thick = 3 + 15 * ((N - gone) / N);
      for (var e = Math.round(thick); e > 0; e -= 2) { g.fillStyle = e % 4 ? "#ece7da" : "#d3cdbd"; rrect(PAD.x - PAD.w / 2 + 2, PAD.y - PAD.h / 2 + e, PAD.w - 4, PAD.h, 8); g.fill(); }
      g.save(); g.translate(PAD.x, PAD.y);
      var last = SHEETS[N - 1], first = SHEETS[0];
      if (!gone) {
        sheet({ my: "Tháng " + first.o.m + " năm " + first.o.y, big: String(first.o.d), wd: L.WD[first.wd], art: first.art, line: "23:59:" + (57 + Math.min(2, Math.floor(t))), lineFont: "700 22px Lora", badge: "Giao thừa" });
      } else if (t < last.t) {
        sheet(sheetOf(SHEETS[gone]));
      } else {
        var a = clamp((t - last.t) / 0.7, 0, 1), sc2 = 0.9 + 0.1 * ease(a) + 0.02 * Math.sin(clamp(a * 3, 0, 3.14));
        g.scale(sc2, sc2);
        g.save(); g.shadowColor = "rgba(255,200,90," + (0.8 * a) + ")"; g.shadowBlur = 60; rrect(-PAD.w / 2, -PAD.h / 2, PAD.w, PAD.h, 8); g.fillStyle = C.paper; g.fill(); g.restore();
        sheet({ my: "Tháng " + info.tet.m + " năm " + info.tet.y, big: String(info.tet.d), wd: L.WD[wdOf(info.tet)], art: info.ly === 2027 ? "art/tet-2027.webp" : artName(info.tet), line: "Mùng 1 tháng Giêng", badge: "Mùng 1 Tết", red: true });
      }
      g.restore();
      SHEETS.forEach(function (s) {
        var a = (t - s.t) / s.dur; if (a < 0 || a >= 1) return;
        var peel = clamp(a / 0.16, 0, 1), fly = clamp((a - 0.1) / 0.9, 0, 1), p = easeIO(fly);
        var x = PAD.x + (s.ax - PAD.x) * p + Math.sin(fly * s.fl) * 16 * (1 - fly) + s.sw * Math.sin(p * 3.14) * 0.4;
        var y = PAD.y - 18 * ease(peel) + (s.ay - PAD.y) * p, sc = 1 - 0.7 * Math.pow(p, 0.7);
        g.save(); g.translate(x, y);
        g.rotate((s.rot * p + Math.sin(fly * s.fl) * 0.18) * (0.3 + 0.7 * peel));
        g.scale(sc, sc * (1 - 0.3 * Math.abs(Math.sin(fly * s.fl * 0.8)) - 0.12 * Math.sin(peel * 3.14)));
        g.globalAlpha = a > 0.9 ? (1 - a) / 0.1 : 1;
        var o = sheetOf(s); o.flat = a > 0.5; sheet(o);
        g.restore();
      });
      g.globalAlpha = 1;
      SHEETS.forEach(function (s, k) {
        var age = t - (s.t + s.dur); if (age < 0 || age > 1.6) return;
        FRAG[k].forEach(function (f) {
          g.save(); g.translate(s.ax + f.vx * age, s.ay + f.vy * age + 60 * age * age); g.rotate(f.spin * age); g.scale(1, Math.cos(f.spin * age * 1.3));
          g.globalAlpha = clamp(1 - age / 1.6, 0, 1); g.fillStyle = f.c; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); g.restore();
        });
      });
      g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
      BURSTS.forEach(function (b) {
        var age = t - b.t; if (age < 0 || age > b.life) return;
        if (age < 0.14) {
          var fa = 1 - age / 0.14, fs = (b.big ? 90 : 55) * (0.4 + age * 5);
          g.globalAlpha = fa * 0.9; g.drawImage(sprite("#fff1c8"), b.x - fs / 2, b.y - fs / 2, fs, fs);
          if (b.big) { g.globalAlpha = fa * 0.07; g.fillStyle = "#ffd9a0"; g.fillRect(0, 0, W, H); }
        }
        var fade = 1 - age / b.life;
        b.p.forEach(function (q) {
          var p1 = pos(b, q, age), p0 = pos(b, q, Math.max(0, age - (b.big ? 0.16 : 0.1))), al = Math.pow(fade, 1.3);
          if (b.big && age > b.life * 0.45) al *= 0.55 + 0.45 * Math.sin(q.tw + age * 22);
          particle(p1[0], p1[1], p0[0], p0[1], q.c, q.sz * (b.big ? 1.25 : 1), Math.max(0, al));
        });
      });
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      var w = clamp((t - (last.t + 0.9)) / 0.9, 0, 1);
      if (w > 0) {
        var ty = PAD.y + PAD.h / 2 + 52, top0 = PAD.y + PAD.h / 2 + 10;
        var sh = g.createRadialGradient(W / 2, ty + 14, 10, W / 2, ty + 14, 180);
        sh.addColorStop(0, "rgba(8,14,34," + 0.55 * w + ")"); sh.addColorStop(1, "rgba(8,14,34,0)");
        g.fillStyle = sh; g.fillRect(0, top0, W, ty + 120 - top0);
        g.globalAlpha = w; g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 12;
        g.fillStyle = "#ffd76e"; g.font = "700 32px Lora"; g.fillText("Chúc mừng năm mới", W / 2, ty + 8 * (1 - w));
        g.fillStyle = "#f8ecd2"; g.font = "600 17px 'Be Vietnam Pro'"; g.fillText("Xuân " + newYear + " " + info.ly, W / 2, ty + 32 + 8 * (1 - w));
        var w2 = clamp((t - (last.t + 2.2)) / 0.8, 0, 1);
        g.globalAlpha = w2 * (0.75 + 0.25 * Math.sin(t * 3)); g.fillStyle = "#e6ecfa"; g.font = "500 13px 'Be Vietnam Pro'"; g.fillText("Chạm để vào tờ lịch", W / 2, ty + 66);
        g.shadowBlur = 0; g.globalAlpha = 1;
      }
    };
  }

  /* ---------- Phát ---------- */
  var playing = null;
  function play(opts) {
    opts = opts || {};
    if (playing) return;
    var info = tetInfo(opts.now || new Date()); if (!info) return;
    var box = document.createElement("div");
    box.className = "giaothua"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Chúc mừng năm mới " + L.yearCanChi(info.ly));
    box.style.cssText = "position:fixed;inset:0;z-index:9999;background:#0b1530;opacity:0;transition:opacity .35s ease;touch-action:none";
    var cv = document.createElement("canvas"); cv.style.cssText = "display:block;width:100%;height:100%";
    box.appendChild(cv); document.body.appendChild(box);
    var sc = new Scene(cv, info), raf = 0, t0 = 0, closed = false, idle = 0;
    var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    playing = box;
    if (opts.mark !== false) store(KEY + info.ly, "1");
    function close() {
      if (closed) return; closed = true; cancelAnimationFrame(raf);
      box.style.opacity = "0"; setTimeout(function () { box.remove(); playing = null; if (opts.onClose) opts.onClose(); }, 380);
    }
    function frame(n) {
      if (closed) return;
      if (!t0) t0 = n;
      var t = (n - t0) / 1000;
      if (t >= DURATION) { sc.render(DURATION); if (!idle) idle = setTimeout(close, 8000); return; }
      sc.render(t); raf = requestAnimationFrame(frame);
    }
    box.addEventListener("click", close);
    window.addEventListener("resize", function () { if (!closed) { sc.size(); if (still || t0 && performance.now() - t0 > DURATION * 1000) sc.render(DURATION); } });
    sc.load(function () {
      var go = function () {
        sc.size(); box.style.opacity = "1";
        if (still) { sc.render(DURATION); idle = setTimeout(close, 8000); }
        else raf = requestAnimationFrame(frame);
      };
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("700 20px Lora"), document.fonts.load("600 15px 'Be Vietnam Pro'")]).then(go, go);
      else go();
    });
  }

  /* Gọi mỗi giây: đúng giao thừa thì chạy, hoặc lần đầu mở app trong mùng 1 Tết */
  function check(now) {
    now = now || new Date();
    if (playing) return;
    var info = tetInfo(now); if (!info || store(KEY + info.ly) === "1") return;
    var start = new Date(info.eve.y, info.eve.m - 1, info.eve.d, 23, 59, 57).getTime();
    var end = new Date(info.tet.y, info.tet.m - 1, info.tet.d, 23, 59, 59).getTime();
    var n = now.getTime();
    if (n >= start && n <= end && document.visibilityState !== "hidden") play({ now: now });
  }

  root.GiaoThua = { play: play, check: check, tetInfo: tetInfo };
})(this);
