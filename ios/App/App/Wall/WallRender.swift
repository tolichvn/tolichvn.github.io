import UIKit
import CoreText

/// Vẽ hình nền tờ lịch cho màn hình khoá. Mọi số đo tính trên khung rộng 1320 (như bản thiết kế), rồi co theo máy.
enum WallRender {
    private static func hex(_ h: UInt32) -> UIColor {
        UIColor(red: CGFloat((h >> 16) & 255) / 255, green: CGFloat((h >> 8) & 255) / 255, blue: CGFloat(h & 255) / 255, alpha: 1)
    }
    static let paper = hex(0xfffdf7), line = hex(0xddd9cc), textC = hex(0x1b2328), muted = hex(0x5a676b), ink = hex(0x1c3f94)
    static let red = hex(0xc8202c), green = hex(0x0b7a4c), gold = hex(0xe3a712), hourC = hex(0x3a2a00), band = hex(0xf4f1e6), hole = hex(0xf3f1e8)
    static let wallTop = UIColor(red: 38 / 255, green: 62 / 255, blue: 52 / 255, alpha: 1), wallBot = UIColor(red: 58 / 255, green: 88 / 255, blue: 74 / 255, alpha: 1)

    private static var fontsReady = false
    private static let fontFiles = ["lora-700": "Lora-Bold", "bvp-500": "BeVietnamPro-Medium", "bvp-600": "BeVietnamPro-SemiBold", "bvp-700": "BeVietnamPro-Bold"]
    private static var psNames: [String: String] = [:]
    private static func font(_ key: String, _ size: CGFloat) -> UIFont {
        if !fontsReady {
            fontsReady = true
            for (file, _) in fontFiles {
                guard let url = Bundle.main.url(forResource: file, withExtension: "ttf") else { continue }
                CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
                if let descs = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor], let d = descs.first,
                   let name = CTFontDescriptorCopyAttribute(d, kCTFontNameAttribute) as? String { psNames[file] = name }
            }
        }
        if let n = psNames[key], let f = UIFont(name: n, size: size) { return f }
        return key.hasPrefix("lora") ? (UIFont(name: "Georgia-Bold", size: size) ?? .boldSystemFont(ofSize: size))
                                     : .systemFont(ofSize: size, weight: key == "bvp-500" ? .medium : (key == "bvp-600" ? .semibold : .bold))
    }

    /// Vẽ chữ, y là đường chân chữ. align: 0 giữa, -1 trái. Trả về bề rộng chữ.
    @discardableResult
    private static func draw(_ s: String, x: CGFloat, y: CGFloat, font f: UIFont, color: UIColor, align: Int = 0, kern: CGFloat = 0) -> CGFloat {
        var attrs: [NSAttributedString.Key: Any] = [.font: f, .foregroundColor: color]
        if kern != 0 { attrs[.kern] = kern }
        let a = NSAttributedString(string: s, attributes: attrs)
        let w = ceil(a.size().width) - kern
        a.draw(at: CGPoint(x: align == 0 ? x - w / 2 : x, y: y - f.ascender))
        return w
    }
    private static func width(_ s: String, _ f: UIFont) -> CGFloat { ceil(NSAttributedString(string: s, attributes: [.font: f]).size().width) }

    private static func artImage(_ name: String, kind: String) -> UIImage? {
        var names: [String] = []
        if kind == "rain" { names.append(name + "-rain") } else if kind == "cloud" { names.append(name + "-cloud") }
        names.append(name)
        for n in names {
            if let p = Bundle.main.path(forResource: n, ofType: "jpg", inDirectory: "WallArt"), let im = UIImage(contentsOfFile: p) { return im }
            if let p = Bundle.main.path(forResource: n, ofType: "jpg"), let im = UIImage(contentsOfFile: p) { return im }
        }
        for n in names {   // không có bản nét thì dùng tranh của màn Hôm nay
            if let p = Bundle.main.path(forResource: n, ofType: "webp", inDirectory: "public/art"), let im = UIImage(contentsOfFile: p) { return im }
        }
        return nil
    }

    private static func dayColour(_ d: WallDay) -> UIColor { (d.dow == 0 || !d.fest.isEmpty) ? red : (d.dow == 6 ? green : ink) }

    /// pixel: cỡ màn hình của máy tính bằng điểm ảnh (chiều dọc).
    static func image(day d: WallDay, wx: WallWx?, pixel: CGSize) -> UIImage {
        let W: CGFloat = 1320, sheetX: CGFloat = 90, sheetW: CGFloat = 1140, R: CGFloat = 44, PAD: CGFloat = 64, artH: CGFloat = 470
        var rows: [(String, CGFloat)] = [("strip", 46), ("art", artH)]
        if wx != nil { rows.append(("wx", 84)) }
        rows += [("pad", 46), ("month", 52), ("pad", 26), ("num", 276), ("pad", 36), ("weekday", 58), ("pad", 44),
                 ("cols", 196), ("pad", 40), ("rule", 2), ("pad", 34), ("hours", 88), ("pad", 30), ("tet", 36), ("pad", 38)]
        let h = rows.reduce(0) { $0 + $1.1 }
        // Vùng đặt tờ lịch: dưới đồng hồ và widget, trên nút đèn pin, camera (850 đến 2490 trên khung cao 2868)
        let zoneTop = pixel.height * 850 / 2868, zoneBot = pixel.height * 2490 / 2868
        let u = min(pixel.width / W, (zoneBot - zoneTop) / h)        // máy màn ngắn thì thu tờ lịch cho vừa vùng
        let offX = (pixel.width - W * u) / 2, offY = (zoneTop + zoneBot - h * u) / 2
        let fmt = UIGraphicsImageRendererFormat(); fmt.scale = 1; fmt.opaque = true
        return UIGraphicsImageRenderer(size: pixel, format: fmt).image { rc in
            let g = rc.cgContext
            let cs = CGColorSpaceCreateDeviceRGB()
            if let grad = CGGradient(colorsSpace: cs, colors: [wallTop.cgColor, wallBot.cgColor] as CFArray, locations: [0, 1]) {
                g.drawLinearGradient(grad, start: .zero, end: CGPoint(x: 0, y: pixel.height), options: [])
            }
            g.translateBy(x: offX, y: offY); g.scaleBy(x: u, y: u)
            let sheet = CGRect(x: sheetX, y: 0, width: sheetW, height: h), path = UIBezierPath(roundedRect: sheet, cornerRadius: R)
            g.saveGState()
            g.setShadow(offset: CGSize(width: 0, height: 14 * u), blur: 52 * u, color: UIColor(red: 12 / 255, green: 22 / 255, blue: 18 / 255, alpha: 0.55).cgColor)
            paper.setFill(); path.fill()
            g.restoreGState()
            g.saveGState(); path.addClip()
            let cx = W / 2, col = dayColour(d), kind = wx.map { WallWeather.kind($0.code) } ?? ""
            var yy: CGFloat = 0
            for (name, hh) in rows {
                switch name {
                case "strip":
                    red.setFill(); g.fill(CGRect(x: sheetX, y: yy, width: sheetW, height: hh))
                    hole.setFill()
                    for hx in [cx - 130, cx + 130] { g.fillEllipse(in: CGRect(x: hx - 11, y: yy + 12, width: 22, height: 22)) }
                case "art":
                    let box = CGRect(x: sheetX, y: yy, width: sheetW, height: hh)
                    if let im = artImage(d.art, kind: kind) {
                        let sc = max(sheetW / im.size.width, hh / im.size.height), w2 = im.size.width * sc, h2 = im.size.height * sc
                        g.saveGState(); g.clip(to: box)
                        im.draw(in: CGRect(x: sheetX + (sheetW - w2) / 2, y: yy + (hh - h2) / 2, width: w2, height: h2))
                        g.restoreGState()
                    } else { band.setFill(); g.fill(box) }
                case "wx":
                    guard let wx = wx else { break }
                    band.setFill(); g.fill(CGRect(x: sheetX, y: yy, width: sheetW, height: hh))
                    let s = "\(wx.name) · \(Int(wx.min.rounded()))–\(Int(wx.max.rounded()))°, \(WallWeather.text(wx.code))"
                    var f = font("bvp-600", 44)
                    if width(s, f) > sheetW - 2 * PAD - 80 { f = font("bvp-600", 38) }
                    let tw = width(s, f), isz: CGFloat = 60, x0 = cx - (isz + 16 + tw) / 2
                    let sym = kind == "rain" ? "cloud.rain" : (kind == "sun" ? "sun.max" : "cloud")
                    let tint = kind == "rain" ? ink : (kind == "sun" ? gold : muted)
                    if let ic = UIImage(systemName: sym, withConfiguration: UIImage.SymbolConfiguration(pointSize: 46, weight: .semibold))?.withTintColor(tint, renderingMode: .alwaysOriginal) {
                        let k = min(isz / ic.size.width, isz / ic.size.height), iw = ic.size.width * k, ih = ic.size.height * k
                        ic.draw(in: CGRect(x: x0 + (isz - iw) / 2, y: yy + (hh - ih) / 2, width: iw, height: ih))
                    }
                    draw(s, x: x0 + isz + 16, y: yy + hh / 2 + 16, font: f, color: textC, align: -1)
                case "month":
                    draw("Tháng \(d.m) năm \(d.y)", x: cx, y: yy + 42, font: font("lora-700", 52), color: col)
                case "num":
                    draw(String(d.d), x: cx, y: yy + hh, font: font("lora-700", 374), color: col)
                case "weekday":
                    let wd = d.weekday + (d.fest.isEmpty ? "" : " · " + d.fest[0])
                    var f = font("lora-700", wd.count < 24 ? 58 : 50)
                    while width(wd, f) > sheetW - 2 * PAD && f.pointSize > 34 { f = font("lora-700", f.pointSize - 2) }
                    let tw = draw(wd, x: cx, y: yy + 46, font: f, color: col)
                    line.setFill()
                    let inner = tw / 2 + 28, outer = sheetW / 2 - PAD
                    if outer - inner > 40 {
                        g.fill(CGRect(x: cx - outer, y: yy + 28, width: outer - inner, height: 2))
                        g.fill(CGRect(x: cx + inner, y: yy + 28, width: outer - inner, height: 2))
                    }
                case "rule":
                    line.setFill(); g.fill(CGRect(x: sheetX + PAD, y: yy, width: sheetW - 2 * PAD, height: 2))
                case "cols":
                    let lc = sheetX + sheetW / 4 + PAD / 4, rc2 = sheetX + 3 * sheetW / 4 - PAD / 4
                    line.setFill(); g.fill(CGRect(x: cx - 1, y: yy + 6, width: 2, height: hh - 12))
                    draw("ÂM LỊCH", x: lc, y: yy + 26, font: font("bvp-600", 28), color: muted, kern: 4)
                    draw(String(d.lunarDay), x: lc, y: yy + 140, font: font("lora-700", 136), color: textC)
                    draw("Tháng " + d.lunarMonth + (d.leap ? " nhuận" : ""), x: lc, y: yy + 190, font: font("bvp-600", 36), color: textC)
                    draw("HÔM NAY LÀ", x: rc2, y: yy + 26, font: font("bvp-600", 28), color: muted, kern: 4)
                    draw(d.godGood ? "Ngày tốt" : "Ngày xấu", x: rc2, y: yy + 124, font: font("lora-700", 76), color: d.godGood ? green : red)
                    draw((d.godGood ? "Hoàng đạo" : "Hắc đạo") + " · ngày " + d.canChiDay, x: rc2, y: yy + 190, font: font("bvp-500", 32), color: muted)
                case "hours":
                    draw("GIỜ TỐT HÔM NAY", x: cx, y: yy + 26, font: font("bvp-600", 28), color: muted, kern: 4)
                    draw(d.goodHours.replacingOccurrences(of: ", ", with: "  ·  "), x: cx, y: yy + 80, font: font("bvp-700", 42), color: hourC)
                case "tet":
                    if let n = d.tetN {
                        draw(n == 0 ? "Hôm nay là mùng 1 Tết \(d.tetYear)" : "Còn \(n) ngày nữa đến Tết \(d.tetYear)", x: cx, y: yy + 28, font: font("bvp-700", 34), color: red)
                    }
                default: break
                }
                yy += hh
            }
            g.restoreGState()
        }
    }

    /// Cỡ màn hình của máy, chiều dọc, tính bằng điểm ảnh.
    static func screenPixels() -> CGSize {
        let b = UIScreen.main.nativeBounds.size
        return CGSize(width: min(b.width, b.height), height: max(b.width, b.height))
    }

    /// Tấm hình của một ngày (mặc định hôm nay theo giờ Việt Nam), có dự báo nếu lấy được.
    @MainActor
    static func make(date: Date? = nil, pixel: CGSize? = nil, weather: Bool = true) async -> (image: UIImage, iso: String)? {
        let t = WallData.todayVN(date ?? Date())
        guard let day = WallData.day(y: t.y, m: t.m, d: t.d) else { return nil }
        let wx = weather ? await WallWeather.forecast(iso: day.iso) : nil
        return (image(day: day, wx: wx, pixel: pixel ?? screenPixels()), day.iso)
    }
}
