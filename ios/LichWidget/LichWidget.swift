// Widget Tờ Lịch Vạn Niên: màn hình chính (nhỏ, vừa) và màn hình khóa.
// Ngày âm tra trong bảng lunarMonths (tạo từ lunar.js của app), nên widget luôn khớp với app.
import WidgetKit
import SwiftUI

private let CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
private let CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]
private let THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"]
private let THANG = ["", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười một", "Chạp"]
private let HOANG_DAO = ["110100101100", "001101001011", "110011010010", "101100110100", "001011001101", "010010110011"]

struct DayInfo {
    var d = 1, m = 1, y = 2026
    var thu = ""
    var lunarDay = 0, lunarMonth = 0, lunarYear = 0
    var leap = false
    var canChiNgay = "", canChiNam = ""
    var hop = "", ky = "", gioTot = ""
    // Ngày giao thừa (ngày cuối tháng Chạp): đầu và cuối ngày, để đếm ngược tới 0 giờ mùng 1 Tết
    var eveStart: Date? = nil, eveEnd: Date? = nil

    var isTet: Bool { lunarMonth == 1 && !leap && lunarDay >= 1 && lunarDay <= 3 }

    var amNgan: String { lunarDay > 0 ? "\(lunarDay)/\(lunarMonth)" + (leap ? " nhuận" : "") : "" }
    var amDai: String {
        if lunarDay == 0 { return "" }
        let ngay = lunarDay <= 10 ? "Mùng \(lunarDay)" : "Ngày \(lunarDay)"
        return ngay + " tháng " + THANG[lunarMonth] + (leap ? " nhuận" : "")
    }
}

private func julianDay(_ d: Int, _ m: Int, _ y: Int) -> Int {
    let a = (14 - m) / 12
    let yy = y + 4800 - a
    let mm = m + 12 * a - 3
    return d + (153 * mm + 2) / 5 + 365 * yy + yy / 4 - yy / 100 + yy / 400 - 32045
}

private func gioTotGon(_ dayChi: Int) -> String {
    let bits = Array(HOANG_DAO[dayChi % 6])
    var runs: [(Int, Int)] = []
    var start = -1
    for i in 0...12 {
        let on = i < 12 && bits[i] == "1"
        if on && start < 0 { start = i }
        if !on && start >= 0 { runs.append((start, i - 1)); start = -1 }
    }
    if runs.count > 1, runs[0].0 == 0, runs[runs.count - 1].1 == 11 {
        let first = runs.removeFirst()
        let last = runs.removeLast()
        runs.append((last.0, first.1 + 12))
    }
    return runs.map { "\(($0.0 * 2 + 23) % 24)h–\(($0.1 * 2 + 1) % 24)h" }.joined(separator: ", ")
}

private func lunarOf(_ jd: Int) -> (day: Int, month: Int, leap: Bool, year: Int)? {
    var found: (Int, Int, Int, Int)? = nil
    for row in lunarMonths {
        if row.0 <= jd { found = row } else { break }
    }
    if let r = found, jd - r.0 < 31 { return (jd - r.0 + 1, r.1, r.2 == 1, r.3) }
    return nil
}

func dayInfo(for date: Date) -> DayInfo {
    let c = Calendar.current.dateComponents([.day, .month, .year], from: date)
    var info = DayInfo()
    info.d = c.day ?? 1
    info.m = c.month ?? 1
    info.y = c.year ?? 2026
    let jd = julianDay(info.d, info.m, info.y)
    info.thu = THU[(jd + 1) % 7]
    let dayCan = (jd + 9) % 10
    let dayChi = (jd + 1) % 12
    info.canChiNgay = CAN[dayCan] + " " + CHI[dayChi]
    let hop = [(13 - dayChi) % 12, (dayChi + 4) % 12, (dayChi + 8) % 12].sorted()
    info.hop = hop.map { CHI[$0] }.joined(separator: ", ")
    info.ky = [(dayChi + 6) % 12, (19 - dayChi) % 12].map { CHI[$0] }.joined(separator: ", ")
    info.gioTot = gioTotGon(dayChi)
    if let r = lunarOf(jd) {
        info.lunarDay = r.day
        info.lunarMonth = r.month
        info.leap = r.leap
        info.lunarYear = r.year
        info.canChiNam = CAN[(r.year + 6) % 10] + " " + CHI[(r.year + 8) % 12]
    }
    if let n = lunarOf(jd + 1), n.day == 1, n.month == 1, !n.leap {
        let start = Calendar.current.startOfDay(for: date)
        info.eveStart = start
        info.eveEnd = Calendar.current.date(byAdding: .day, value: 1, to: start)
    }
    return info
}

struct LichEntry: TimelineEntry {
    let date: Date
    let info: DayInfo
}

struct LichProvider: TimelineProvider {
    func placeholder(in context: Context) -> LichEntry { LichEntry(date: Date(), info: dayInfo(for: Date())) }
    func getSnapshot(in context: Context, completion: @escaping (LichEntry) -> Void) {
        completion(LichEntry(date: Date(), info: dayInfo(for: Date())))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<LichEntry>) -> Void) {
        let cal = Calendar.current
        let now = Date()
        let start = cal.startOfDay(for: now)
        var entries = [LichEntry(date: now, info: dayInfo(for: now))]
        for i in 1...3 {
            if let day = cal.date(byAdding: .day, value: i, to: start) {
                entries.append(LichEntry(date: day, info: dayInfo(for: day)))
            }
        }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

private let paper = Color(red: 1.0, green: 0.992, blue: 0.969)
private let ink = Color(red: 0.11, green: 0.247, blue: 0.58)
private let red = Color(red: 0.784, green: 0.125, blue: 0.173)
private let textColor = Color(red: 0.106, green: 0.137, blue: 0.157)
private let muted = Color(red: 0.353, green: 0.404, blue: 0.42)
private let green = Color(red: 0.043, green: 0.478, blue: 0.298)

extension View {
    @ViewBuilder func nenWidget(_ color: Color) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(color, for: .widget)
        } else {
            self.padding(12).background(color)
        }
    }
    @ViewBuilder func nenKhoa() -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(.clear, for: .widget)
        } else {
            self
        }
    }
}

struct ToLich: View {
    let info: DayInfo
    var body: some View {
        VStack(spacing: 0) {
            Text(info.thu).font(.system(size: 15, weight: .bold, design: .serif)).foregroundColor(ink)
            Text("\(info.d)").font(.system(size: 54, weight: .bold, design: .serif)).foregroundColor(red)
                .minimumScaleFactor(0.6).lineLimit(1)
            Text("Tháng \(info.m), \(String(info.y))").font(.system(size: 11)).foregroundColor(muted)
            Rectangle().fill(ink).frame(height: 1.5).padding(.vertical, 5)
            Text(info.amDai).font(.system(size: 12, weight: .semibold)).foregroundColor(textColor)
                .minimumScaleFactor(0.7).lineLimit(1)
            if let s = info.eveStart, let e = info.eveEnd {
                (Text("Giao thừa ") + Text(timerInterval: s...e, countsDown: true))
                    .font(.system(size: 11, weight: .bold)).foregroundColor(red)
                    .monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
            } else if info.isTet {
                Text("Xuân " + info.canChiNam).font(.system(size: 11, weight: .bold)).foregroundColor(red).lineLimit(1)
            } else {
                Text("Năm " + info.canChiNam).font(.system(size: 11)).foregroundColor(muted).lineLimit(1)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct Dong: View {
    let nhan: String
    let giaTri: String
    let mau: Color
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(nhan).font(.system(size: 10)).foregroundColor(muted)
            Text(giaTri).font(.system(size: 13, weight: .bold)).foregroundColor(mau)
                .minimumScaleFactor(0.7).lineLimit(2).fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct LichWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: LichEntry

    var body: some View {
        let info = entry.info
        switch family {
        case .accessoryInline:
            Text("Âm lịch " + info.amNgan + ", ngày " + info.canChiNgay).nenKhoa()
        case .accessoryCircular:
            VStack(spacing: 0) {
                Text("ÂM").font(.system(size: 10, weight: .bold))
                Text("\(info.lunarDay)").font(.system(size: 24, weight: .heavy)).minimumScaleFactor(0.6)
                Text("Th.\(info.lunarMonth)").font(.system(size: 10, weight: .bold))
            }
            .nenKhoa()
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 0) {
                Text(info.thu + ", " + "\(info.d)/\(info.m)").font(.system(size: 17, weight: .heavy))
                Text("Âm lịch " + info.amNgan).font(.system(size: 16, weight: .bold))
                if let s = info.eveStart, let e = info.eveEnd {
                    (Text("Giao thừa ") + Text(timerInterval: s...e, countsDown: true))
                        .font(.system(size: 14, weight: .semibold)).monospacedDigit()
                } else if info.isTet {
                    Text("Chúc mừng năm mới").font(.system(size: 14, weight: .semibold))
                } else {
                    Text("Hợp " + info.hop).font(.system(size: 14, weight: .semibold))
                }
            }
            .lineLimit(1).minimumScaleFactor(0.8)
            .frame(maxWidth: .infinity, alignment: .leading)
            .nenKhoa()
        case .systemMedium:
            HStack(spacing: 12) {
                ToLich(info: info).frame(maxWidth: 130)
                Rectangle().fill(Color(red: 0.867, green: 0.851, blue: 0.8)).frame(width: 1)
                VStack(alignment: .leading, spacing: 6) {
                    Dong(nhan: "Hợp tuổi", giaTri: info.hop, mau: green)
                    Dong(nhan: "Kỵ tuổi", giaTri: info.ky, mau: red)
                    Dong(nhan: "Giờ tốt", giaTri: info.gioTot, mau: ink)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            }
            .nenWidget(paper)
        default:
            ToLich(info: info).nenWidget(paper)
        }
    }
}

@main
struct LichWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LichWidget", provider: LichProvider()) { entry in
            LichWidgetView(entry: entry)
        }
        .configurationDisplayName("Tờ Lịch")
        .description("Ngày dương, ngày âm, tuổi hợp và giờ tốt hôm nay.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryInline, .accessoryCircular, .accessoryRectangular])
    }
}
