import Foundation
import JavaScriptCore

/// Số liệu một ngày cho hình nền tờ lịch. Lấy thẳng từ lunar.js của app (cùng bộ tính với màn Hôm nay).
struct WallDay {
    var iso = "", d = 0, m = 0, y = 0, dow = 0
    var weekday = "", fest: [String] = []
    var lunarDay = 0, lunarMonth = "", leap = false
    var canChiDay = "", canChiMonth = "", canChiYear = ""
    var dayLevel = 0, dayWord = "", dayNote = ""   // 3 tốt, 2 khá, 1 thường, 0 xấu; cùng cách chấm với trang ngày trên web
    var goodHours = ""   // giờ tốt viết bằng số: "3h–7h, 9h–11h"
    var tetN: Int? = nil, tetYear = ""
    var art = ""
}

enum WallData {
    /// Phần chọn tranh và đếm ngày tới Tết, đúng như trong app.
    private static let helper = """
    function wallDay(y, m, d) {
      var L = Lunar, I = L.dayInfo(d, m, y), Lu = I.lunar, fest = L.festivals(d, m, y, Lu) || [], G = L.dayGod(Lu.m, I.dayChi);
      var jd = L.jdFromDate(d, m, y), tet = null;
      for (var k = 0; k < 2; k++) { var t = L.tetOf(y + k), jt = L.jdFromDate(t.d, t.m, t.y); if (jt >= jd) { tet = { n: jt - jd, year: L.yearCanChi(y + k) }; break; } }
      var w = Math.min(51, Math.floor((jd - L.jdFromDate(1, 1, y)) / 7)), art = "w" + (w < 10 ? "0" : "") + w;
      if ((Lu.y === 2027 && Lu.m === 1 && Lu.d <= 10) || (Lu.y === 2026 && Lu.m === 12 && Lu.d >= 23)) art = "tet-2027";
      var lv = L.ngayKy(Lu.d, Lu.m, I.dayChi).length ? 0 : (!G.good ? 1 : ([0, 2, 4, 8, 10].indexOf(I.truc) >= 0 ? 3 : 2));
      var word = ["Ngày xấu", "Ngày thường", "Ngày khá", "Ngày tốt"][lv];
      var note = ["Tránh làm việc lớn", "Việc lớn để hôm khác", "Việc hằng ngày đều ổn", "Hợp làm việc lớn"][lv];
      return JSON.stringify({ dow: I.dow, weekday: L.WD[I.dow], fest: fest.map(function (f) { return typeof f === "string" ? f : (f.name || f.t || String(f)); }),
        lunarDay: Lu.d, lunarMonth: L.LM[Lu.m], leap: !!Lu.leap, canChiDay: I.day, canChiMonth: I.month, canChiYear: I.year,
        level: lv, word: word, note: note, goodHours: L.goodHoursShort(I.dayChi).replace(/\\u2060/g, ""), tet: tet, art: art });
    }
    """

    static func day(y: Int, m: Int, d: Int) -> WallDay? {
        guard let url = Bundle.main.url(forResource: "lunar", withExtension: "js", subdirectory: "public"),
              let src = try? String(contentsOf: url, encoding: .utf8), let ctx = JSContext() else { return nil }
        ctx.evaluateScript("var window = this;")
        ctx.evaluateScript(src)
        ctx.evaluateScript(helper)
        guard let s = ctx.objectForKeyedSubscript("wallDay")?.call(withArguments: [y, m, d])?.toString(),
              let o = (try? JSONSerialization.jsonObject(with: Data(s.utf8))) as? [String: Any] else { return nil }
        var r = WallDay()
        r.iso = String(format: "%04d-%02d-%02d", y, m, d); r.d = d; r.m = m; r.y = y
        r.dow = o["dow"] as? Int ?? 0; r.weekday = o["weekday"] as? String ?? ""
        r.fest = o["fest"] as? [String] ?? []
        r.lunarDay = o["lunarDay"] as? Int ?? 0; r.lunarMonth = o["lunarMonth"] as? String ?? ""; r.leap = o["leap"] as? Bool ?? false
        r.canChiDay = o["canChiDay"] as? String ?? ""; r.canChiMonth = o["canChiMonth"] as? String ?? ""; r.canChiYear = o["canChiYear"] as? String ?? ""
        r.dayLevel = o["level"] as? Int ?? 1; r.dayWord = o["word"] as? String ?? ""; r.dayNote = o["note"] as? String ?? ""
        r.goodHours = o["goodHours"] as? String ?? ""
        if let t = o["tet"] as? [String: Any] { r.tetN = t["n"] as? Int; r.tetYear = t["year"] as? String ?? "" }
        r.art = o["art"] as? String ?? "w00"
        return r.lunarDay > 0 ? r : nil
    }

    /// Ngày hôm nay theo giờ Việt Nam, như các phần khác của app.
    static func todayVN(_ date: Date = Date()) -> (y: Int, m: Int, d: Int) {
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "Asia/Ho_Chi_Minh") ?? .current
        let c = cal.dateComponents([.year, .month, .day], from: date)
        return (c.year ?? 2026, c.month ?? 1, c.day ?? 1)
    }
}

/// Dự báo cả ngày cho nơi người dùng đã chọn trong app (không xin thêm quyền vị trí).
struct WallWx { var name: String; var code: Int; var min: Double; var max: Double }

enum WallWeather {
    private static let cacheKey = "wall_wx_cache"

    /// Nơi đã chọn: app chép localStorage "tl_wx" sang kho của máy (Preferences).
    static func place() -> (name: String, lat: Double, lon: Double)? {
        guard let s = UserDefaults.standard.string(forKey: "CapacitorStorage.tl_wx"),
              let o = (try? JSONSerialization.jsonObject(with: Data(s.utf8))) as? [String: Any],
              let name = o["name"] as? String, let lat = (o["lat"] as? NSNumber)?.doubleValue, let lon = (o["lon"] as? NSNumber)?.doubleValue else { return nil }
        return (name, lat, lon)
    }

    static func forecast(iso: String) async -> WallWx? {
        guard let p = place() else { return nil }
        let tag = String(format: "%.3f,%.3f", p.lat, p.lon)
        if let u = URL(string: "https://api.open-meteo.com/v1/forecast?latitude=\(p.lat)&longitude=\(p.lon)&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=Asia%2FBangkok") {
            var req = URLRequest(url: u); req.timeoutInterval = 8
            if let (data, _) = try? await URLSession.shared.data(for: req),
               let j = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any], let dl = j["daily"] as? [String: Any],
               let time = dl["time"] as? [String], let codes = dl["weather_code"] as? [NSNumber],
               let mx = dl["temperature_2m_max"] as? [NSNumber], let mn = dl["temperature_2m_min"] as? [NSNumber],
               codes.count == time.count, mx.count == time.count, mn.count == time.count {
                var days: [String: [Double]] = [:]
                for (i, t) in time.enumerated() { days[t] = [codes[i].doubleValue, mn[i].doubleValue, mx[i].doubleValue] }
                UserDefaults.standard.set(["tag": tag, "days": days], forKey: cacheKey)
            }
        }
        // Gọi không được thì dùng dự báo của đúng ngày đó đã lưu lần gần nhất
        if let c = UserDefaults.standard.dictionary(forKey: cacheKey), c["tag"] as? String == tag,
           let days = c["days"] as? [String: [Double]], let v = days[iso], v.count == 3 {
            return WallWx(name: p.name, code: Int(v[0]), min: v[1], max: v[2])
        }
        return nil
    }

    static func kind(_ c: Int) -> String {
        if c >= 51 && c <= 99 { return "rain" }
        if c == 3 || c == 45 || c == 48 { return "cloud" }
        if c == 1 || c == 2 { return "cloud-l" }
        return "sun"
    }
    static func text(_ c: Int) -> String {
        if c == 0 { return "trời quang" }
        if c == 1 || c == 2 { return "ít mây" }
        if c == 3 { return "nhiều mây" }
        if c == 45 || c == 48 { return "sương mù" }
        if c >= 51 && c <= 57 { return "mưa phùn" }
        if c >= 61 && c <= 67 { return c >= 65 ? "mưa to" : "mưa" }
        if c >= 80 && c <= 82 { return "mưa rào" }
        if c >= 95 { return "có dông" }
        return ""
    }
}
