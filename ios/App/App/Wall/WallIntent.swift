import AppIntents
import UIKit
import UniformTypeIdentifiers

/// Hành động cho app Phím tắt: trả về tấm hình nền tờ lịch của hôm nay. Không mở app khi chạy.
@available(iOS 16.0, *)
struct WallpaperIntent: AppIntent {
    static var title: LocalizedStringResource = "Hình nền tờ lịch hôm nay"
    static var description = IntentDescription("Tạo tấm hình tờ lịch của hôm nay để đặt làm hình nền màn hình khoá.")
    static var openAppWhenRun: Bool = false

    @Parameter(title: "Ngày")
    var date: Date?

    @MainActor
    func perform() async throws -> some IntentResult & ReturnsValue<IntentFile> {
        guard let r = await WallRender.make(date: date), let data = r.image.pngData() else {
            throw WallError.failed
        }
        WallLog.add()
        return .result(value: IntentFile(data: data, filename: "to-lich-\(r.iso).png", type: .png))
    }
}

/// Nhớ mười lần gần nhất Phím tắt lấy hình, để màn hướng dẫn báo hôm nay đã tự chạy hay chưa.
enum WallLog {
    private static let key = "wall_runs"
    static func all() -> [Double] { UserDefaults.standard.array(forKey: key) as? [Double] ?? [] }
    static func add() { UserDefaults.standard.set(Array((all() + [Date().timeIntervalSince1970]).suffix(10)), forKey: key) }
}

@available(iOS 16.0, *)
enum WallError: Error, CustomLocalizedStringResourceConvertible {
    case failed
    var localizedStringResource: LocalizedStringResource { "Chưa tạo được hình nền. Mở app Tờ Lịch một lần rồi thử lại." }
}

@available(iOS 16.0, *)
struct ToLichShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: WallpaperIntent(),
                    phrases: ["Hình nền \(.applicationName) hôm nay", "Lấy hình nền \(.applicationName)"],
                    shortTitle: "Hình nền tờ lịch hôm nay", systemImageName: "calendar")
    }
}
