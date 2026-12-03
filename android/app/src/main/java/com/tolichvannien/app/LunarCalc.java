package com.tolichvannien.app;

/**
 * Âm lịch Việt Nam (múi giờ +7), thuật toán thiên văn của Hồ Ngọc Đức.
 * Bản Java của www/lunar.js, dùng cho widget ngoài màn hình chính.
 * Phải cho kết quả giống hệt bản JavaScript.
 */
public final class LunarCalc {
    private LunarCalc() {}

    private static final double TZ = 7.0;
    private static final double PI = Math.PI;

    public static final String[] CAN = {"Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"};
    public static final String[] CHI = {"Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"};
    public static final String[] WD = {"Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"};
    public static final String[] LM = {"", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười một", "Chạp"};
    static final String[] HD = {"110100101100", "001101001011", "110011010010", "101100110100", "001011001101", "010010110011"};

    /** Kết quả đổi ngày: ngày, tháng, năm âm, nhuận, số ngày Julius. */
    public static final class Lunar {
        public final int d, m, y, jd;
        public final boolean leap;
        Lunar(int d, int m, int y, boolean leap, int jd) { this.d = d; this.m = m; this.y = y; this.leap = leap; this.jd = jd; }
    }

    static int INT(double d) { return (int) Math.floor(d); }

    public static int jdFromDate(int dd, int mm, int yy) {
        int a = INT((14 - mm) / 12.0), y = yy + 4800 - a, m = mm + 12 * a - 3;
        return dd + INT((153 * m + 2) / 5.0) + 365 * y + INT(y / 4.0) - INT(y / 100.0) + INT(y / 400.0) - 32045;
    }

    /** Trả về {ngày, tháng, năm} dương lịch. */
    public static int[] jdToDate(int jd) {
        int a = jd + 32044, b = INT((4 * (double) a + 3) / 146097), c = a - INT(b * 146097 / 4.0);
        int d = INT((4 * (double) c + 3) / 1461), e = c - INT(1461 * d / 4.0), m = INT((5 * (double) e + 2) / 153);
        return new int[]{e - INT((153 * m + 2) / 5.0) + 1, m + 3 - 12 * INT(m / 10.0), b * 100 + d - 4800 + INT(m / 10.0)};
    }

    static double newMoon(int k) {
        double T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
        double Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        double M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        double Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        double F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        double C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        double deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
                : -0.000278 + 0.000265 * T + 0.000262 * T2;
        return Jd1 + C1 - deltat;
    }

    static double sunLongitude(double jdn) {
        double T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
        double M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        double L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        double DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        double L = (L0 + DL) * dr;
        return L - PI * 2 * INT(L / (PI * 2));
    }

    static int getNewMoonDay(int k) { return INT(newMoon(k) + 0.5 + TZ / 24); }
    static int getSunLongitude(int dn) { return INT(sunLongitude(dn - 0.5 - TZ / 24) / PI * 6); }

    static int getLunarMonth11(int yy) {
        int off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = getNewMoonDay(k);
        if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1);
        return nm;
    }

    static int getLeapMonthOffset(int a11) {
        int k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
        do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc != last && i < 14);
        return i - 1;
    }

    public static Lunar solar2lunar(int dd, int mm, int yy) {
        int dn = jdFromDate(dd, mm, yy), k = INT((dn - 2415021.076998695) / 29.530588853), ms = getNewMoonDay(k + 1);
        if (ms > dn) ms = getNewMoonDay(k);
        int a11 = getLunarMonth11(yy), b11 = a11, ly;
        if (a11 >= ms) { ly = yy; a11 = getLunarMonth11(yy - 1); } else { ly = yy + 1; b11 = getLunarMonth11(yy + 1); }
        int ld = dn - ms + 1, diff = INT((ms - a11) / 29.0), lm = diff + 11;
        boolean leap = false;
        if (b11 - a11 > 365) {
            int lo = getLeapMonthOffset(a11);
            if (diff >= lo) { lm = diff + 10; if (diff == lo) leap = true; }
        }
        if (lm > 12) lm -= 12;
        if (lm >= 11 && diff < 4) ly -= 1;
        return new Lunar(ld, lm, ly, leap, dn);
    }

    public static int dayOfWeek(int jd) { return (jd + 1) % 7; }
    public static String dayCanChi(int jd) { return CAN[(jd + 9) % 10] + " " + CHI[(jd + 1) % 12]; }
    public static String yearCanChi(int ly) { return CAN[(ly + 6) % 10] + " " + CHI[(ly + 8) % 12]; }

    /** Tên 6 giờ hoàng đạo trong ngày, ví dụ "Tý, Sửu, Mão…". */
    public static String goodHours(int jd) {
        String hd = HD[((jd + 1) % 12) % 6];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) if (hd.charAt(i) == '1') { if (sb.length() > 0) sb.append(", "); sb.append(CHI[i]); }
        return sb.toString();
    }

    /** Ngày lễ chính (dương và âm), rỗng nếu không có. */
    public static String festival(int dd, int mm, Lunar L) {
        String s = null;
        String key = dd + "/" + mm;
        switch (key) {
            case "1/1": s = "Tết Dương lịch"; break;
            case "14/2": s = "Lễ Tình nhân"; break;
            case "8/3": s = "Quốc tế Phụ nữ"; break;
            case "30/4": s = "Ngày Thống nhất"; break;
            case "1/5": s = "Quốc tế Lao động"; break;
            case "1/6": s = "Quốc tế Thiếu nhi"; break;
            case "2/9": s = "Quốc khánh"; break;
            case "20/10": s = "Ngày Phụ nữ Việt Nam"; break;
            case "20/11": s = "Ngày Nhà giáo Việt Nam"; break;
            case "24/12": s = "Đêm Giáng sinh"; break;
            case "25/12": s = "Giáng sinh"; break;
            default: break;
        }
        String l = null;
        if (!L.leap) {
            switch (L.d + "/" + L.m) {
                case "1/1": l = "Mùng 1 Tết"; break;
                case "2/1": l = "Mùng 2 Tết"; break;
                case "3/1": l = "Mùng 3 Tết"; break;
                case "15/1": l = "Rằm tháng Giêng"; break;
                case "3/3": l = "Tết Hàn thực"; break;
                case "10/3": l = "Giỗ Tổ Hùng Vương"; break;
                case "15/4": l = "Lễ Phật Đản"; break;
                case "5/5": l = "Tết Đoan Ngọ"; break;
                case "15/7": l = "Lễ Vu Lan"; break;
                case "15/8": l = "Tết Trung Thu"; break;
                case "15/10": l = "Tết Hạ nguyên"; break;
                case "23/12": l = "Ông Công Ông Táo"; break;
                default: break;
            }
        }
        if (L.m == 12 && L.d >= 29) {
            int[] n = jdToDate(L.jd + 1);
            Lunar nl = solar2lunar(n[0], n[1], n[2]);
            if (nl.d == 1 && nl.m == 1) l = "Giao thừa";
        }
        if (l != null) return l;
        if (s != null) return s;
        if (!L.leap && L.d == 1) return "Mùng 1";
        if (!L.leap && L.d == 15) return "Rằm";
        return "";
    }
}
