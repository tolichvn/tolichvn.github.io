import Capacitor
import UIKit
import Photos

/// Cầu nối cho màn "Hình nền màn hình khoá" trong app: xem trước và lưu ảnh hôm nay.
@objc(WallPlugin)
public class WallPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WallPlugin"
    public let jsName = "Wall"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "preview", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openShortcuts", returnType: CAPPluginReturnPromise)
    ]

    @objc func preview(_ call: CAPPluginCall) {
        Task { @MainActor in
            let px = WallRender.screenPixels(), k = 660 / px.width
            guard let r = await WallRender.make(pixel: CGSize(width: 660, height: (px.height * k).rounded())),
                  let data = r.image.jpegData(compressionQuality: 0.85) else { call.reject("Chưa tạo được hình"); return }
            call.resolve(["data": "data:image/jpeg;base64," + data.base64EncodedString(), "iso": r.iso])
        }
    }

    /// Bản iOS đang chạy (cách cài khác nhau) và các lần Phím tắt đã lấy hình.
    @objc func status(_ call: CAPPluginCall) {
        call.resolve(["ios": ProcessInfo.processInfo.operatingSystemVersion.majorVersion, "runs": WallLog.all()])
    }

    @objc func openShortcuts(_ call: CAPPluginCall) {
        // Chỉ mở app Phím tắt hoặc link phím tắt iCloud
        let ready = call.getString("url") ?? ""
        let target = ready.hasPrefix("https://www.icloud.com/shortcuts/") ? ready : "shortcuts://"
        DispatchQueue.main.async {
            guard let u = URL(string: target) else { call.reject("bad url"); return }
            UIApplication.shared.open(u, options: [:]) { ok in
                if ok { call.resolve() } else { call.reject("Chưa mở được Phím tắt") }
            }
        }
    }

    @objc func save(_ call: CAPPluginCall) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else { call.reject("denied"); return }
            Task { @MainActor in
                guard let r = await WallRender.make(), let data = r.image.pngData() else { call.reject("Chưa tạo được hình"); return }
                PHPhotoLibrary.shared().performChanges({
                    PHAssetCreationRequest.forAsset().addResource(with: .photo, data: data, options: nil)
                }, completionHandler: { ok, _ in
                    if ok { call.resolve(["iso": r.iso]) } else { call.reject("Chưa lưu được ảnh") }
                })
            }
        }
    }
}

/// Màn chính của app, có thêm cầu nối hình nền.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(WallPlugin())
    }
}
