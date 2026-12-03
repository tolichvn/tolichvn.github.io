/* Âm lịch Việt Nam (múi giờ +7) — thuật toán thiên văn của Hồ Ngọc Đức.
   Dùng chung cho trình duyệt (window.Lunar) và Node (module.exports). */
(function (root) {
  var TZ = 7, PI = Math.PI;
  function INT(d) { return Math.floor(d); }
  function jdFromDate(dd, mm, yy) { var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3; return dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045; }
  function jdToDate(jd) { var a = jd + 32044, b = INT((4 * a + 3) / 146097), c = a - INT(b * 146097 / 4), d = INT((4 * c + 3) / 1461), e = c - INT(1461 * d / 4), m = INT((5 * e + 2) / 153); return { d: e - INT((153 * m + 2) / 5) + 1, m: m + 3 - 12 * INT(m / 10), y: b * 100 + d - 4800 + INT(m / 10) }; }
  function NewMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function SunLongitude(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr; return L - PI * 2 * INT(L / (PI * 2));
  }
  function getNewMoonDay(k) { return INT(NewMoon(k) + 0.5 + TZ / 24); }
  function getSunLongitude(dn) { return INT(SunLongitude(dn - 0.5 - TZ / 24) / PI * 6); }
  function getLunarMonth11(yy) { var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k); if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1); return nm; }
  function getLeapMonthOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last = 0, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc != last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy) {
    var dn = jdFromDate(dd, mm, yy), k = INT((dn - 2415021.076998695) / 29.530588853), ms = getNewMoonDay(k + 1);
    if (ms > dn) ms = getNewMoonDay(k);
    var a11 = getLunarMonth11(yy), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = getLunarMonth11(yy - 1); } else { ly = yy + 1; b11 = getLunarMonth11(yy + 1); }
    var ld = dn - ms + 1, diff = INT((ms - a11) / 29), leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) { var lo = getLeapMonthOffset(a11); if (diff >= lo) { lm = diff + 10; if (diff == lo) leap = 1; } }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: ld, m: lm, y: ly, leap: leap, jd: dn };
  }
  /* Đổi âm → dương. Trả null nếu tháng nhuận không tồn tại. */
  function lunar2solar(ld, lm, ly, leap) {
    var a11, b11;
    if (lm < 11) { a11 = getLunarMonth11(ly - 1); b11 = getLunarMonth11(ly); }
    else { a11 = getLunarMonth11(ly); b11 = getLunarMonth11(ly + 1); }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853), off = lm - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      var leapOff = getLeapMonthOffset(a11), leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (leap && lm != leapMonth) return null;
      else if (leap || off >= leapOff) off += 1;
    } else if (leap) return null;
    var ms = getNewMoonDay(k + off), r = jdToDate(ms + ld - 1);
    /* kiểm tra ngày 30 có thật trong tháng không */
    var back = solar2lunar(r.d, r.m, r.y);
    if (back.d !== ld || back.m !== lm || back.y !== ly || !!back.leap !== !!leap) return null;
    return r;
  }
  /* Tháng nhuận của năm âm ly (0 nếu không có) */
  function leapMonthOf(ly) {
    for (var m = 1; m <= 12; m++) if (lunar2solar(1, m, ly, 1)) return m;
    return 0;
  }
  function monthLength(lm, ly, leap) { return lunar2solar(30, lm, ly, leap) ? 30 : 29; }

  var CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  var CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  var GIAP = ["Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Lợn"];
  var TERMS = ["Xuân phân", "Thanh minh", "Cốc vũ", "Lập hạ", "Tiểu mãn", "Mang chủng", "Hạ chí", "Tiểu thử", "Đại thử", "Lập thu", "Xử thử", "Bạch lộ", "Thu phân", "Hàn lộ", "Sương giáng", "Lập đông", "Tiểu tuyết", "Đại tuyết", "Đông chí", "Tiểu hàn", "Đại hàn", "Lập xuân", "Vũ thủy", "Kinh trập"];
  var TRUC = ["Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp", "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế"];
  var HD = ["110100101100", "001101001011", "110011010010", "101100110100", "001011001101", "010010110011"];
  var WD = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  var LM = ["", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười một", "Chạp"];

  function sunDeg(jd) { return SunLongitude(jd + 0.5 - TZ / 24) * 180 / PI; }
  function yearCanChi(ly) { return CAN[(ly + 6) % 10] + " " + CHI[(ly + 8) % 12]; }
  function dayInfo(dd, mm, yy) {
    var L = solar2lunar(dd, mm, yy), jd = L.jd, dc = (jd + 9) % 10, dch = (jd + 1) % 12, deg = sunDeg(jd);
    var mChiSolar = (INT(((deg + 45) % 360) / 30) + 2) % 12;
    return {
      jd: jd, dow: (jd + 1) % 7, lunar: L, dayCan: dc, dayChi: dch,
      day: CAN[dc] + " " + CHI[dch],
      month: CAN[(L.y * 12 + L.m + 3) % 10] + " " + CHI[(L.m + 1) % 12],
      year: yearCanChi(L.y),
      giap: GIAP[(L.y + 8) % 12],
      term: TERMS[INT(deg / 15) % 24],
      truc: ((dch - mChiSolar) % 12 + 12) % 12,
      hd: HD[dch % 6]
    };
  }
  /* 12 thần trực ngày (Thanh Long, Minh Đường... ) — ngày hoàng đạo / hắc đạo theo tháng âm */
  var THAN = ["Thanh Long", "Minh Đường", "Thiên Hình", "Chu Tước", "Kim Quỹ", "Kim Đường", "Bạch Hổ", "Ngọc Đường", "Thiên Lao", "Huyền Vũ", "Tư Mệnh", "Câu Trận"];
  var THAN_HD = [1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0];
  function dayGod(lm, dayChi) { var i = ((dayChi - ((lm - 1) % 6) * 2) % 12 + 12) % 12; return { name: THAN[i], good: !!THAN_HD[i] }; }
  function hourIndex(h) { return INT((h + 1) / 2) % 12; }
  function hourName(dayCan, i) { return CAN[((dayCan % 5) * 2 + i) % 10] + " " + CHI[i]; }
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
    festivals: festivals, tetOf: tetOf, dayGod: dayGod, THAN: THAN, tuoi: tuoi, GIAP_VN: GIAP_VN, goodHoursShort: goodHoursShort, hoursShort: hoursShort,
    CAN: CAN, CHI: CHI, GIAP: GIAP, TERMS: TERMS, TRUC: TRUC, HD: HD, WD: WD, LM: LM
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Lunar = api;
})(typeof window !== "undefined" ? window : this);
