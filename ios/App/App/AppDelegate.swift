import UIKit
import Capacitor

class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        #if DEBUG
        // Chỉ dùng khi chạy thử trên máy ảo: vẽ sẵn vài tấm hình nền ra thư mục Documents để kiểm bằng mắt
        if let i = ProcessInfo.processInfo.arguments.firstIndex(of: "-wallTest"), i + 1 < ProcessInfo.processInfo.arguments.count {
            let list = ProcessInfo.processInfo.arguments[i + 1].split(separator: ",").map(String.init)
            Task { @MainActor in
                let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
                for (n, iso) in list.enumerated() {
                    let p = iso.split(separator: "-").compactMap { Int($0) }
                    guard p.count == 3, let day = WallData.day(y: p[0], m: p[1], d: p[2]) else { continue }
                    let wx: WallWx? = n % 2 == 0 ? nil : WallWx(name: "Hà Nội", code: n % 4 == 1 ? 53 : 2, min: 15.2, max: 19.4)
                    let sizes = [WallRender.screenPixels(), CGSize(width: 750, height: 1334)]
                    for (k, sz) in sizes.enumerated() where k == 0 || n < 2 {
                        try? WallRender.image(day: day, wx: wx, pixel: sz).jpegData(compressionQuality: 0.8)?.write(to: dir.appendingPathComponent("wall-\(iso)-\(Int(sz.width)).jpg"))
                    }
                }
                try? "xong".write(to: dir.appendingPathComponent("wall-done.txt"), atomically: true, encoding: .utf8)
            }
        }
        #endif
        return true
    }

    func application(
        _ application: UIApplication,
        configurationForConnecting connectingSceneSession: UISceneSession,
        options: UIScene.ConnectionOptions
    ) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: nil, sessionRole: connectingSceneSession.role)
        configuration.delegateClass = SceneDelegate.self
        return configuration
    }

    func application(
        _ application: UIApplication,
        supportedInterfaceOrientationsFor window: UIWindow?
    ) -> UIInterfaceOrientationMask {
        ApplicationDelegateProxy.shared.application(application, supportedInterfaceOrientationsFor: window)
    }
}
