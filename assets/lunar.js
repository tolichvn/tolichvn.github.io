/* Âm lịch Việt Nam (giờ Việt Nam, GMT+7), viết lại tháng 12/2026.
   Quy tắc lịch: mùng 1 là ngày có trăng non; tháng Mười một chứa Đông chí; khoảng giữa hai tháng Mười một
   có 13 tháng thì tháng đầu tiên không chứa trung khí là tháng nhuận.
   Số liệu thiên văn đã công bố:
   - Trăng non: Jean Meeus, Astronomical Algorithms (1998), chương 49.
   - Mặt Trời: lý thuyết VSOP87 (Bretagnon, Francou 1988) lấy các số hạng lớn, thêm chương động và quang sai.
   - Chênh lệch giờ đồng hồ và giờ thiên văn (delta T): số đo tới năm 2026, sau đó là ước tính theo Stephenson, Morrison, Hohenkerk (2016).
   Dùng chung cho trình duyệt (window.Lunar) và Node (module.exports). */
(function (root) {
  var TZ = 7, DAY_MS = 86400000, RAD = Math.PI / 180, MOON = 29.530588861;
  /* Số ngày Julius (JDN) của 1/1/1970, để đổi qua lại với Date của JavaScript */
  var UNIX_DAY = 2440588;
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ---------- Ngày dương ↔ số thứ tự ngày ---------- */
  function jdFromDate(d, m, y) { var t = new Date(0); t.setUTCFullYear(y, m - 1, d); return Math.round(t.getTime() / DAY_MS) + UNIX_DAY; }
  function jdToDate(jd) { var t = new Date((jd - UNIX_DAY) * DAY_MS); return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() }; }

  /* ---------- Giờ thiên văn (TT) → ngày theo đồng hồ Việt Nam ---------- */
  /* delta T tính bằng giây, mỗi mốc là [năm, giây]; giữa hai mốc nội suy thẳng */
  var DELTA_T = [[1890, -4], [1900, -2], [1905, 5], [1910, 11], [1915, 17.5], [1920, 21.6], [1925, 23.8], [1930, 24.4], [1935, 24.2], [1940, 24.4], [1945, 27.1], [1950, 28.9],
    [1955, 30.4], [1960, 33.1], [1965, 35.1], [1970, 39.9], [1975, 45.5], [1980, 50.5], [1985, 54.3], [1990, 56.9], [1995, 60.8], [2000, 63.8], [2005, 64.7], [2010, 66.1], [2015, 67.6],
    [2020, 69.4], [2026, 69.1], [2040, 69.7], [2050, 71.4], [2075, 80.4], [2100, 95.9], [2125, 117.9], [2150, 146.3], [2175, 180.9], [2200, 221.6], [2210, 239.6]];
  function deltaT(tt) {
    var y = 2000 + (tt - 2451545) / 365.25, i = 1;
    while (i < DELTA_T.length - 1 && DELTA_T[i][0] < y) i++;
    var a = DELTA_T[i - 1], b = DELTA_T[i];
    return (a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])) / 86400;
  }
  /* Ngày Việt Nam chứa thời điểm tt; và chiều ngược lại: 0 giờ Việt Nam của ngày jd */
  function vnDay(tt) { return Math.floor(tt - deltaT(tt) + 0.5 + TZ / 24); }
  function vnMidnight(jd) { var ut = jd - 0.5 - TZ / 24; return ut + deltaT(ut); }

  /* ---------- Trăng non ---------- */
  /* [hệ số (1e-5 ngày), bội của M (Mặt Trời), M' (Mặt Trăng), F (vĩ độ Mặt Trăng)] */
  var MOON_TERMS = [[-40720, 0, 1, 0], [17241, 1, 0, 0], [1608, 0, 2, 0], [1039, 0, 0, 2], [739, -1, 1, 0], [-514, 1, 1, 0], [208, 2, 0, 0], [-111, 0, 1, -2],
    [-57, 0, 1, 2], [56, 1, 2, 0], [-42, 0, 3, 0], [42, 1, 0, 2], [38, 1, 0, -2], [-24, -1, 2, 0], [-7, 2, 1, 0], [4, 0, 2, -2], [4, 3, 0, 0], [3, 1, 1, -2],
    [3, 0, 2, 2], [-3, 1, 1, 2], [3, -1, 1, 2], [-2, -1, 1, -2], [-2, 1, 3, 0], [2, 0, 4, 0]];
  /* Ảnh hưởng của các hành tinh: [hệ số (1e-6 ngày), góc đầu, góc thêm mỗi tuần trăng] */
  var PLANET_TERMS = [[325, 299.77, 0.107408], [165, 251.88, 0.016321], [164, 251.83, 26.651886], [126, 349.42, 36.412478], [110, 84.66, 18.206239], [62, 141.74, 53.303771],
    [60, 207.14, 2.453732], [56, 154.84, 7.30686], [47, 34.52, 27.261239], [42, 207.19, 0.121824], [40, 291.34, 1.844379], [37, 161.72, 24.198154], [35, 239.56, 25.513099], [23, 331.55, 3.592518]];
  /* Công thức trên lệch tối đa khoảng 17 giây. Trăng non rơi quá sát nửa đêm thì phải chỉnh tay, { thứ tự trăng non: số giây }:
     -402: lịch thiên văn DE421 của NASA/JPL cho 0 giờ 0 phút 4 giây ngày 8/7/1967.
     -687: khoảng 27 giây trước 0 giờ ngày 21/6/1944. Khi đó đồng hồ ở Việt Nam chạy GMT+8 nên trăng non đã sang ngày 21; giữ mùng 1 là 21/6.
     902 và 1061: quanh 0 giờ ngày 10/12/2072 và 19/10/2085. Chưa ai đoán chắc được tốc độ Trái Đất quay tới lúc đó,
     nên giữ mùng 1 là 10/12/2072 và 18/10/2085 như trước nay. */
  var MOON_FIX = { "-402": 6, "-687": 40, "902": 25, "1061": -75 };
  /* Thời điểm trăng non thứ n, đếm từ trăng non ngày 6/1/2000 */
  function newMoonAt(n) {
    var c = n / 1236.85, cc = c * c, ecc = 1 - 0.002516 * c - 0.0000074 * cc;
    var sun = 2.5534 + 29.1053567 * n - 0.0000014 * cc - 0.00000011 * cc * c;
    var moon = 201.5643 + 385.81693528 * n + 0.0107582 * cc + 0.00001238 * cc * c - 0.000000058 * cc * cc;
    var lat = 160.7108 + 390.67050284 * n - 0.0016118 * cc - 0.00000227 * cc * c + 0.000000011 * cc * cc;
    var node = 124.7746 - 1.56375588 * n + 0.0020672 * cc + 0.00000215 * cc * c;
    var big = -17 * Math.sin(node * RAD), small = 0;
    MOON_TERMS.forEach(function (t) { big += t[0] * Math.pow(ecc, Math.abs(t[1])) * Math.sin((t[1] * sun + t[2] * moon + t[3] * lat) * RAD); });
    PLANET_TERMS.forEach(function (t, i) { small += t[0] * Math.sin((t[1] + t[2] * n - (i ? 0 : 0.009173 * cc)) * RAD); });
    return 2451550.09766 + MOON * n + 0.00015437 * cc - 0.00000015 * cc * c + 0.00000000073 * cc * cc + big / 1e5 + small / 1e6 + (MOON_FIX[n] || 0) / 86400;
  }

  /* ---------- Mặt Trời ---------- */
  /* Kinh độ Trái Đất theo VSOP87: mỗi số hạng [biên độ (1e-8 rad), pha, tần số mỗi nghìn năm]; hàng thứ k nhân với t^k */
  var EARTH = [
    [[175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517], [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715],
      [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698], [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927],
      [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694], [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523], [357, 2.92, 0.067],
      [317, 5.849, 11790.629], [284, 1.899, 796.298], [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314], [205, 1.869, 5573.143], [202, 2.458, 6069.777],
      [156, 0.833, 213.299], [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98], [103, 0.636, 4694.003], [102, 0.976, 15720.839], [102, 4.267, 7.114],
      [99, 6.21, 2146.17], [98, 0.68, 155.42], [86, 5.98, 161000.69], [85, 1.3, 6275.96], [85, 3.67, 71430.7], [80, 1.81, 17260.15], [79, 3.04, 12036.46], [75, 1.76, 5088.63],
      [74, 3.5, 3154.69], [74, 4.68, 801.82], [70, 0.83, 9437.76], [62, 3.98, 8827.39], [61, 1.82, 7084.9], [57, 2.78, 6286.6], [56, 4.39, 14143.5], [56, 3.47, 6279.55],
      [52, 0.19, 12139.55], [52, 1.33, 1748.02], [51, 0.28, 5856.48], [49, 0.49, 1194.45], [41, 5.37, 8429.24], [41, 2.4, 19651.05], [39, 6.17, 10447.39], [37, 6.04, 10213.29],
      [37, 2.57, 1059.38], [36, 1.71, 2352.87], [36, 1.78, 6812.77], [33, 0.59, 17789.85], [30, 0.44, 83996.85], [30, 2.74, 1349.87], [25, 3.16, 4690.48]],
    [[628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517], [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344], [93, 2.59, 18849.23], [72, 1.14, 529.69], [68, 1.87, 398.15],
      [67, 4.41, 5507.55], [59, 2.89, 5223.69], [56, 2.17, 155.42], [45, 0.4, 796.3], [36, 0.47, 775.52]],
    [[52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152], [27, 0.05, 3.52]],
    [[289, 5.844, 6283.076], [35, 0, 0], [17, 5.49, 12566.15]]];
  /* Kinh độ biểu kiến của Mặt Trời (độ, 0–360) tại thời điểm tt. Số 0.063 giây cung cuối công thức là mức chỉnh trung bình
     để khớp với lịch thiên văn DE421 của NASA/JPL (1900–2050, sai số còn lại dưới 1 giây cung, tức khoảng 20 giây đồng hồ). */
  function sunAt(tt) {
    var t = (tt - 2451545) / 365250, c = t * 10, lon = 0, p = 1;
    EARTH.forEach(function (row) { var s = 0; row.forEach(function (a) { s += a[0] * Math.cos(a[1] + a[2] * t); }); lon += s * p; p *= t; });
    var node = (125.04452 - 1934.136261 * c) * RAD, twoSun = 2 * (280.4665 + 36000.7698 * c) * RAD, twoMoon = 2 * (218.3165 + 481267.8813 * c) * RAD;
    var sunM = (357.52772 + 35999.05034 * c) * RAD, moonM = (134.96298 + 477198.867398 * c) * RAD;
    /* chương động và quang sai, tính bằng giây cung */
    var nutation = -17.1996 * Math.sin(node) - 1.3187 * Math.sin(twoSun) - 0.2274 * Math.sin(twoMoon) + 0.2062 * Math.sin(2 * node)
      + 0.1426 * Math.sin(sunM) + 0.0712 * Math.sin(moonM) - 0.0517 * Math.sin(twoSun + sunM);
    var aberration = -20.4898 * (1 + 0.0167 * Math.cos(sunM));
    return mod(lon / 1e8 / RAD + 180 + (nutation + aberration + 0.063) / 3600, 360);
  }
  /* Ngày Việt Nam mà Mặt Trời tới kinh độ deg, tìm quanh ngày gần đúng near */
  function sunDay(deg, near) {
    var tt = near, step, i = 0;
    do { step = mod(deg - sunAt(tt) + 180, 360) - 180; tt += step * 365.2422 / 360; } while (Math.abs(step) > 1e-7 && ++i < 20);
    return vnDay(tt);
  }

  /* ---------- Dựng bảng tháng âm ---------- */
  /* Mỗi "vòng" y gồm các tháng từ tháng Mười một năm y-1 tới hết tháng Mười năm y, tức từ Đông chí này tới Đông chí sau.
     Tính một lần rồi giữ lại, mỗi tháng là { start, len, m, y, leap } */
  var rounds = {};
  function round(y) {
    if (rounds[y]) return rounds[y];
    var solstice = jdFromDate(21, 12, y - 1), mid = [], i;
    /* 13 trung khí liên tiếp, từ Đông chí (270 độ) tới Đông chí, cách nhau 30 độ */
    for (i = 0; i <= 12; i++) mid.push(sunDay((270 + 30 * i) % 360, solstice + i * 30.4368));
    var n = Math.floor((mid[0] - 2451550) / MOON) + 2, first = [];
    while (vnDay(newMoonAt(n)) > mid[0]) n--;
    for (var s; (s = vnDay(newMoonAt(n))) <= mid[12]; n++) first.push(s);
    /* first: mùng 1 của các tháng; phần tử cuối là tháng Mười một của vòng sau */
    var count = first.length - 1, spare = count > 12, num = 10, yr = y - 1, list = [];
    for (i = 0; i < count; i++) {
      var hasMid = mid.some(function (z) { return z >= first[i] && z < first[i + 1]; }), leap = spare && !hasMid;
      if (leap) spare = false;
      else if (++num > 12) { num = 1; yr = y; }
      list.push({ start: first[i], len: first[i + 1] - first[i], m: num, y: yr, leap: leap ? 1 : 0 });
    }
    return (rounds[y] = list);
  }
  function monthOf(lm, ly, leap) {
    return round(lm > 10 ? ly + 1 : ly).filter(function (o) { return o.m === lm && o.y === ly && !!o.leap === !!leap; })[0] || null;
  }

  /* Đổi dương → âm */
  function solar2lunar(d, m, y) {
    var jd = jdFromDate(d, m, y), list = round(y), i;
    if (list[list.length - 1].start + list[list.length - 1].len <= jd) list = round(y + 1);
    for (i = list.length - 1; i > 0 && list[i].start > jd; i--);
    return { d: jd - list[i].start + 1, m: list[i].m, y: list[i].y, leap: list[i].leap, jd: jd };
  }
  /* Đổi âm → dương. Trả null nếu ngày hoặc tháng nhuận đó không tồn tại. */
  function lunar2solar(ld, lm, ly, leap) {
    var o = monthOf(lm, ly, leap);
    return o && ld >= 1 && ld <= o.len ? jdToDate(o.start + ld - 1) : null;
  }
  /* Tháng nhuận của năm âm ly (0 nếu không có) */
  function leapMonthOf(ly) {
    var o = round(ly).concat(round(ly + 1)).filter(function (x) { return x.y === ly && x.leap; })[0];
    return o ? o.m : 0;
  }
  function monthLength(lm, ly, leap) { var o = monthOf(lm, ly, leap); return o ? o.len : 29; }

  /* ---------- Can chi: vị trí trong vòng 60 (0 là Giáp Tý) ---------- */
  var CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  var CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  var GIAP = ["Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Lợn"];
  var TERMS = ["Xuân phân", "Thanh minh", "Cốc vũ", "Lập hạ", "Tiểu mãn", "Mang chủng", "Hạ chí", "Tiểu thử", "Đại thử", "Lập thu", "Xử thử", "Bạch lộ", "Thu phân", "Hàn lộ", "Sương giáng", "Lập đông", "Tiểu tuyết", "Đại tuyết", "Đông chí", "Tiểu hàn", "Đại hàn", "Lập xuân", "Vũ thủy", "Kinh trập"];
  var TRUC = ["Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp", "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế"];
  var WD = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  var LM = ["", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười một", "Chạp"];

  function canChi(i) { return CAN[i % 10] + " " + CHI[i % 12]; }
  function yearIndex(ly) { return mod(ly - 1984, 60); }                        /* 1984 là Giáp Tý */
  function monthIndex(lm, ly) { return mod((ly - 1984) * 12 + lm + 1, 60); }   /* tháng Giêng năm Giáp Tý là Bính Dần */
  function dayIndex(jd) { return mod(jd - 2445731, 60); }                      /* 31/1/1984 là ngày Giáp Tý */
  function yearCanChi(ly) { return canChi(yearIndex(ly)); }

  /* Toàn bộ thông tin một ngày. Tiết khí và trực tính theo vị trí Mặt Trời lúc hết ngày, nên ngày bắt đầu tiết đã mang tên tiết mới. */
  function dayInfo(d, m, y) {
    var lunar = solar2lunar(d, m, y), jd = lunar.jd, day = dayIndex(jd), sun = sunAt(vnMidnight(jd + 1));
    var solarMonth = Math.floor(mod(sun - 315, 360) / 30);                     /* 0 = từ Lập xuân (315 độ), tháng Dần */
    return {
      jd: jd, dow: mod(jd + 1, 7), lunar: lunar, dayCan: day % 10, dayChi: day % 12,
      day: canChi(day), month: canChi(monthIndex(lunar.m, lunar.y)), year: yearCanChi(lunar.y),
      giap: GIAP[yearIndex(lunar.y) % 12],
      term: TERMS[Math.floor(sun / 15)],
      truc: mod(day - 2 - solarMonth, 12),                                     /* trực Kiến rơi vào ngày cùng chi với tháng tiết */
      hd: HD[day % 6]
    };
  }
  /* 12 thần trực ngày (Thanh Long, Minh Đường... ) — ngày hoàng đạo / hắc đạo theo tháng âm */
  var THAN = ["Thanh Long", "Minh Đường", "Thiên Hình", "Chu Tước", "Kim Quỹ", "Kim Đường", "Bạch Hổ", "Ngọc Đường", "Thiên Lao", "Huyền Vũ", "Tư Mệnh", "Câu Trận"];
  var THAN_HD = [1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0];
  /* Tháng Giêng và tháng Bảy: Thanh Long ở ngày Tý, mỗi tháng sau tiến thêm hai chi */
  function dayGod(lm, dayChi) { var i = mod(dayChi - 2 * (lm - 1), 12); return { name: THAN[i], good: !!THAN_HD[i] }; }
  /* Giờ cũng theo 12 thần: ngày Tý, Ngọ thì Thanh Long ở giờ Thân, mỗi ngày sau tiến thêm hai giờ.
     HD[chi ngày % 6] là chuỗi 12 ký tự từ giờ Tý tới giờ Hợi, "1" là giờ hoàng đạo. */
  var HD = [0, 1, 2, 3, 4, 5].map(function (dc) { return CHI.map(function (_, h) { return THAN_HD[mod(h - 8 - 2 * dc, 12)]; }).join(""); });
  function hourIndex(h) { return Math.floor((h + 1) / 2) % 12; }
  function hourName(dayCan, i) { return CAN[(dayCan * 12 + i) % 10] + " " + CHI[i]; }   /* can giờ chạy liền từ giờ Tý ngày Giáp */
  function hourRange(i) { function two(n) { return (n < 10 ? "0" : "") + n; } return two((i * 2 + 23) % 24) + ":00–" + two((i * 2 + 1) % 24) + ":00"; }
  function goodHours(dayChi) { var out = []; for (var i = 0; i < 12; i++) if (HD[dayChi % 6][i] === "1") out.push(i); return out; }

  /* Giờ tốt viết gọn, gộp các giờ liền nhau: "1h–3h, 5h–7h, 11h–15h, 19h–23h" */
  function goodHoursShort(dayChi) { return hoursShort(goodHours(dayChi)); }
  function hoursShort(g) {
    var runs = [], i, s = null;
    for (i = 0; i <= 12; i++) {
      var on = g.indexOf(i % 12) >= 0 && i < 12;
      if (on && s === null) s = i;
      if (!on && s !== null) { runs.push([s, i - 1]); s = null; }
    }
    if (runs.length > 1 && runs[0][0] === 0 && runs[runs.length - 1][1] === 11) { var first = runs.shift(), last = runs.pop(); runs.push([last[0], first[1] + 12]); }
    return runs.map(function (r) { return ((r[0] * 2 + 23) % 24) + "h\u2060–\u2060" + ((r[1] * 2 + 1) % 24) + "h"; }).join(", "); /* \u2060: không cho xuống dòng giữa một khoảng giờ */
  }

  /* Ngày kỵ dân gian (đối chiếu xemlicham.com). Tháng nhuận dùng bảng của tháng thường cùng số.
     all: kiêng mọi việc lớn; soft: các việc chỉ cần lưu ý (không chấm "Tốt") */
  var TAM_NUONG = [3, 7, 13, 18, 22, 27], NGUYET_KY = [5, 14, 23];
  var DUONG_CONG = { 1: [13], 2: [11], 3: [9], 4: [7], 5: [5], 6: [3], 7: [8, 29], 8: [27], 9: [25], 10: [23], 11: [21], 12: [19] };
  var THU_TU = [10, 4, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9];      /* chi ngày theo tháng âm 1..12 */
  var SAT_CHU = [0, 1, 1, 10, 4, 4, 1, 4, 1, 4, 7, 4];
  function ngayKy(ld, lm, dayChi) {
    var out = [];
    if (TAM_NUONG.indexOf(ld) >= 0) out.push({ name: "Tam nương", note: "dân gian kiêng khai trương, cưới hỏi, xuất hành và mọi việc lớn" });
    if (NGUYET_KY.indexOf(ld) >= 0) out.push({ name: "Nguyệt kỵ", note: "kiêng đi xa, buôn bán và việc lớn" });
    if ((DUONG_CONG[lm] || []).indexOf(ld) >= 0) out.push({ name: "Dương công kỵ", note: "rất xấu, nhất là động thổ, xây sửa" });
    if (THU_TU[lm - 1] === dayChi) out.push({ name: "Thụ tử", note: "xấu với hầu hết mọi việc" });
    if (SAT_CHU[lm - 1] === dayChi) out.push({ name: "Sát chủ", note: "kiêng cưới hỏi, khai trương, động thổ, về nhà mới", soft: ["xuat-hanh", "mua-xe"] });
    return out;
  }
  /* Hướng xuất hành theo can ngày (Hỷ thần, Tài thần) */
  var HY_THAN = ["Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam", "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam"];
  var TAI_THAN = ["Đông Nam", "Đông Nam", "Chính Đông", "Chính Đông", "Chính Bắc", "Chính Nam", "Tây Nam", "Tây Nam", "Chính Tây", "Tây Bắc"];
  function huong(dayCan) { return { hy: HY_THAN[dayCan], tai: TAI_THAN[dayCan] }; }

  /* Năm sinh: can chi, mệnh nạp âm, tuổi mụ, Kim lâu, Hoang ốc, Tam tai */
  var NAP_AM = ["Hải trung Kim", "Lư trung Hỏa", "Đại lâm Mộc", "Lộ bàng Thổ", "Kiếm phong Kim", "Sơn đầu Hỏa", "Giản hạ Thủy", "Thành đầu Thổ", "Bạch lạp Kim", "Dương liễu Mộc",
    "Tuyền trung Thủy", "Ốc thượng Thổ", "Tích lịch Hỏa", "Tùng bách Mộc", "Trường lưu Thủy", "Sa trung Kim", "Sơn hạ Hỏa", "Bình địa Mộc", "Bích thượng Thổ", "Kim bạch Kim",
    "Phú đăng Hỏa", "Thiên hà Thủy", "Đại dịch Thổ", "Thoa xuyến Kim", "Tang đố Mộc", "Đại khê Thủy", "Sa trung Thổ", "Thiên thượng Hỏa", "Thạch lựu Mộc", "Đại hải Thủy"];
  var HOANG_OC = ["Nhất Cát", "Nhì Nghi", "Tam Địa sát", "Tứ Tấn tài", "Ngũ Thọ tử", "Lục Hoang ốc"];
  var KIM_LAU = { 1: "Kim lâu thân", 3: "Kim lâu thê", 6: "Kim lâu tử", 8: "Kim lâu lục súc" };
  function napAm(can, chi) { return NAP_AM[Math.floor((((6 * can - 5 * chi) % 60) + 60) % 60 / 2)]; }
  /* Phần phụ thuộc nam nữ: sao chiếu mệnh của năm (Cửu diệu, theo tuổi mụ) và cung mệnh bát trạch (theo năm sinh âm) */
  var SAO_NAM = ["Mộc Đức", "La Hầu", "Thổ Tú", "Thủy Diệu", "Thái Bạch", "Thái Dương", "Vân Hán", "Kế Đô", "Thái Âm"];
  var SAO_NU = ["Thủy Diệu", "Kế Đô", "Vân Hán", "Mộc Đức", "Thái Âm", "Thổ Tú", "La Hầu", "Thái Dương", "Thái Bạch"];
  var SAO_LV = { "Thái Dương": 2, "Thái Âm": 2, "Mộc Đức": 2, "Thổ Tú": 1, "Thủy Diệu": 1, "Vân Hán": 1, "La Hầu": 0, "Kế Đô": 0, "Thái Bạch": 0 };
  var CUNG = [null, "Khảm", "Khôn", "Chấn", "Tốn", null, "Càn", "Đoài", "Cấn", "Ly"];
  function theoGioi(by, age, nu) {
    var a = by; while (a > 9) a = String(a).split("").reduce(function (x, y) { return x + +y; }, 0);
    var n = nu ? (4 + a) : (11 - a); while (n > 9) n -= 9;
    var cung = n === 5 ? (nu ? "Cấn" : "Khôn") : CUNG[n];
    var sao = age >= 10 ? (nu ? SAO_NU : SAO_NAM)[age % 9] : null;
    return { sao: sao, saoLv: sao ? SAO_LV[sao] : null, cung: cung, dong: "Khảm Ly Chấn Tốn".indexOf(cung) >= 0 };
  }
  function namSinh(by, ly) {
    var can = (by + 6) % 10, chi = (by + 8) % 12, age = ly - by + 1, r = { year: by, can: can, chi: chi, name: CAN[can] + " " + CHI[chi], con: GIAP_VN[chi], napAm: napAm(can, chi), age: age, lunarYear: ly, yearName: yearCanChi(ly) };
    r.kimLau = KIM_LAU[age % 9] || null;
    if (age >= 10) { var c = ((Math.floor(age / 10) - 1) % 6 + age % 10) % 6; r.hoangOc = { cung: HOANG_OC[c], bad: c === 2 || c === 4 || c === 5 }; } else r.hoangOc = null;
    var st = { 0: 2, 1: 11, 2: 8, 3: 5 }[chi % 4], yc = (ly + 8) % 12, k = (yc - st + 12) % 12;
    r.tamTai = k < 3 ? { lan: k + 1 } : null;
    return r;
  }

  /* Tuổi hợp, tuổi kỵ theo địa chi của ngày (dân gian, để tham khảo).
     Hợp: lục hợp + tam hợp. Kỵ: lục xung + lục hại.
     Xung khắc mạnh nhất (thiên khắc địa xung): chi xung và can khắc với can ngày, tức cách ngày 6 bước trong vòng 60. */
  var GIAP_VN = ["chuột", "trâu", "hổ", "mèo", "rồng", "rắn", "ngựa", "dê", "khỉ", "gà", "chó", "lợn"];
  function yearsOf(can, chi, from, to) { var out = []; for (var y = from; y <= to; y++) if ((y + 6) % 10 === can && (y + 8) % 12 === chi) out.push(y); return out; }
  function tuoi(dayCan, dayChi, nowYear) {
    var c = dayChi, ny = nowYear || 2026, xc = (c + 6) % 12;
    var hop = [(13 - c) % 12, (c + 4) % 12, (c + 8) % 12].sort(function (a, b) { return a - b; });
    var ky = [xc, (19 - c) % 12];
    var xk = [(dayCan + 4) % 10, (dayCan + 6) % 10].map(function (cn) { return { name: CAN[cn] + " " + CHI[xc], years: yearsOf(cn, xc, ny - 100, ny) }; });
    return {
      hop: hop.map(function (i) { return { chi: CHI[i], con: GIAP_VN[i], why: i === (13 - c) % 12 ? "lục hợp" : "tam hợp" }; }),
      ky: ky.map(function (i, k) { return { chi: CHI[i], con: GIAP_VN[i], why: k === 0 ? "xung" : "hại" }; }),
      xk: xk
    };
  }

  var FEST_S = { "1/1": "Tết Dương lịch", "14/2": "Lễ Tình nhân", "8/3": "Quốc tế Phụ nữ", "30/4": "Ngày Thống nhất", "1/5": "Quốc tế Lao động", "1/6": "Quốc tế Thiếu nhi", "2/9": "Quốc khánh", "20/10": "Ngày Phụ nữ Việt Nam", "20/11": "Ngày Nhà giáo Việt Nam", "24/12": "Đêm Giáng sinh", "25/12": "Giáng sinh" };
  var FEST_L = { "1/1": "Mùng 1 Tết", "2/1": "Mùng 2 Tết", "3/1": "Mùng 3 Tết", "15/1": "Rằm tháng Giêng", "3/3": "Tết Hàn thực", "10/3": "Giỗ Tổ Hùng Vương", "15/4": "Lễ Phật Đản", "5/5": "Tết Đoan Ngọ", "15/7": "Lễ Vu Lan", "15/8": "Tết Trung Thu", "15/10": "Tết Hạ nguyên", "23/12": "Ông Công Ông Táo" };
  function festivals(dd, mm, yy, L) {
    L = L || solar2lunar(dd, mm, yy);
    var out = [], f = FEST_S[dd + "/" + mm];
    if (f) out.push(f);
    if (!L.leap) { f = FEST_L[L.d + "/" + L.m]; if (f) out.push(f); }
    if (L.m === 12 && L.d >= 29) { var n = jdToDate(L.jd + 1), nl = solar2lunar(n.d, n.m, n.y); if (nl.d === 1 && nl.m === 1) out.push("Giao thừa"); }
    return out;
  }
  /* Ngày Tết (mùng 1 tháng Giêng) của năm âm ly */
  function tetOf(ly) { return lunar2solar(1, 1, ly, 0); }

  var api = {
    TZ: TZ, jdFromDate: jdFromDate, jdToDate: jdToDate, solar2lunar: solar2lunar, lunar2solar: lunar2solar,
    leapMonthOf: leapMonthOf, monthLength: monthLength, dayInfo: dayInfo, yearCanChi: yearCanChi,
    hourIndex: hourIndex, hourName: hourName, hourRange: hourRange, goodHours: goodHours,
    festivals: festivals, tetOf: tetOf, dayGod: dayGod, THAN: THAN, tuoi: tuoi, GIAP_VN: GIAP_VN, goodHoursShort: goodHoursShort, hoursShort: hoursShort, ngayKy: ngayKy, huong: huong, napAm: napAm, theoGioi: theoGioi, namSinh: namSinh,
    CAN: CAN, CHI: CHI, GIAP: GIAP, TERMS: TERMS, TRUC: TRUC, HD: HD, WD: WD, LM: LM
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Lunar = api;
})(typeof window !== "undefined" ? window : this);
