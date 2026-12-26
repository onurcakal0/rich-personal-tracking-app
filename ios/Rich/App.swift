import UIKit
import WebKit

@main final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ a: UIApplication, configurationForConnecting s: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let c = UISceneConfiguration(name: nil, sessionRole: s.role); c.delegateClass = Scene.self; return c
    }
}

final class Scene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let page = Page()
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let s = scene as? UIWindowScene else { return }
        options.urlContexts.forEach { _ = Sync.accept($0.url.absoluteString) }
        window = UIWindow(windowScene: s); window!.rootViewController = page; window!.makeKeyAndVisible()
    }
    func scene(_ scene: UIScene, openURLContexts c: Set<UIOpenURLContext>) { c.forEach { page.pair($0.url.absoluteString) } }
}

final class Page: UIViewController, WKScriptMessageHandler, WKScriptMessageHandlerWithReply, WKNavigationDelegate, WKUIDelegate {
    private var web: WKWebView!
    private var light = false { didSet { setNeedsStatusBarAppearanceUpdate() } }
    private let tap = UIImpactFeedbackGenerator(style: .light)
    override var preferredStatusBarStyle: UIStatusBarStyle { light ? .darkContent : .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let conf = WKWebViewConfiguration(), dark = UIColor(red: 0.02, green: 0.016, blue: 0.02, alpha: 1)
        conf.setURLSchemeHandler(Files(), forURLScheme: "rich")
        conf.userContentController.add(self, name: "rich")
        conf.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "ask")
        conf.userContentController.addUserScript(Store.boot(platform: "ios"))
        web = WKWebView(frame: view.bounds, configuration: conf)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.navigationDelegate = self; web.uiDelegate = self
        web.isOpaque = false; web.backgroundColor = dark; view.backgroundColor = dark
        view.addSubview(web)
        web.load(URLRequest(url: URL(string: "rich://app/index.html")!))
    }
    /// iOS may drop the page's process in the background; start it again instead of showing an empty screen.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) {
        w.configuration.userContentController.removeAllUserScripts()
        w.configuration.userContentController.addUserScript(Store.boot(platform: "ios")); w.reload()
    }
    func pair(_ link: String) { web.evaluateJavaScript("dispatchEvent(new Event('\(Sync.accept(link) ? "rich-paired" : "rich-pairbad")'))") }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let b = m.body as? [String: Any] else { return }
        switch b["type"] as? String {
        case "save": do { try Store.save(b) } catch { web.evaluateJavaScript("dispatchEvent(new Event('rich-savefail'))") }
        case "haptic": tap.impactOccurred()
        case "theme": light = b["light"] as? Bool ?? false
        case "export":
            let f = FileManager.default.temporaryDirectory.appendingPathComponent((b["name"] as? String ?? "rich-yedek.json").replacingOccurrences(of: "/", with: "-"))
            guard let j = b["json"] as? String, (try? j.write(to: f, atomically: true, encoding: .utf8)) != nil else { return }
            let s = UIActivityViewController(activityItems: [f], applicationActivities: nil)
            s.popoverPresentationController?.sourceView = view; s.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            present(s, animated: true)
        default: break
        }
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler done: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "rich", let b = m.body as? [String: Any], let type = b["type"] as? String else { return done(nil, "geçersiz") }
        func later(_ work: @escaping () throws -> Any) {
            DispatchQueue.global(qos: .userInitiated).async {
                do { let r = try work(); DispatchQueue.main.async { done(r, nil) } } catch { DispatchQueue.main.async { done(nil, error.localizedDescription) } }
            }
        }
        func reply(_ work: @escaping @MainActor () async throws -> Any) {
            Task { @MainActor in do { done(try await work(), nil) } catch { done(nil, error is MailError ? error.localizedDescription : "İnternet bağlantısı yok.") } }
        }
        switch type {
        case "photoSave": later { try Store.photoSave(b) }
        case "photoSweep": Store.photoSweep(b["keep"] as? [String] ?? []); done(true, nil)
        case "photoList": done(Store.photoList(), nil)
        case "photoRead": later { try Data(contentsOf: Store.photoFile(b["id"])).base64EncodedString() }
        case "syncInfo": done(["paired": Sync.secret != nil], nil)
        case "syncPair": done(Sync.accept(b["link"] as? String ?? ""), nil)
        case "syncForget": Sync.secret = nil; done(true, nil)
        case "syncCall": Sync.call(b["msg"] as? String ?? "") { r in switch r { case .success(let s): done(s, nil); case .failure(let e): done(nil, e.localizedDescription) } }
        case "mailStatus": later { ["user": Gmail.key()?.user as Any? ?? NSNull()] }
        case "mailForget": Gmail.forget(); done(true, nil)
        case "mailConnect": askLogin(b["user"] as? String ?? "") { k in guard let k else { return done(false, nil) }; later { try Gmail.check(k.0, k.1); try Gmail.remember(k.0, k.1); return true } }
        case "mailFetch": later { try Gmail.fetch() }
        case "mailSend": later { try Gmail.send(to: b["to"] as? String ?? "", subject: b["subject"] as? String ?? "", html: b["html"] as? String ?? ""); return "sent" }
        case "copy": UIPasteboard.general.string = b["text"] as? String; done(true, nil)
        case "spotifyInfo": done(["ready": SpotifyWeb.shared.ready, "redirect": SpotifyWeb.redirect], nil)
        case "spotifyForget": SpotifyWeb.shared.forget(); done(true, nil)
        case "spotifyLogin": reply { SpotifyWeb.shared.window = self.view.window; try await SpotifyWeb.shared.login(b["id"] as? String ?? ""); return true }
        case "spotifyApi": reply { try await SpotifyWeb.shared.api(b["method"] as? String ?? "GET", b["path"] as? String ?? "", b["body"] as? String) }
        case "openURL": if let u = URL(string: b["url"] as? String ?? ""), u.scheme == "https" { UIApplication.shared.open(u) }; done(true, nil)
        default: done(nil, "Bu özellik Mac uygulamasında çalışır.")
        }
    }

    private func askLogin(_ user: String, _ then: @escaping ((String, String)?) -> Void) {
        let a = UIAlertController(title: "Gmail’i bağla", message: "Normal şifren değil, Google’ın verdiği 16 harfli uygulama şifresi gerekir. Şifre yalnızca bu iPhone’un Anahtar Zinciri’nde durur.", preferredStyle: .alert)
        a.addTextField { $0.text = user; $0.placeholder = "adres@gmail.com"; $0.keyboardType = .emailAddress; $0.autocapitalizationType = .none }
        a.addTextField { $0.placeholder = "Uygulama şifresi"; $0.isSecureTextEntry = true }
        a.addAction(UIAlertAction(title: "Vazgeç", style: .cancel) { _ in then(nil) })
        a.addAction(UIAlertAction(title: "Uygulama şifresi al", style: .default) { _ in then(nil); UIApplication.shared.open(URL(string: "https://myaccount.google.com/apppasswords")!) })
        a.addAction(UIAlertAction(title: "Bağla", style: .default) { _ in
            let u = (a.textFields![0].text ?? "").trimmingCharacters(in: .whitespaces), p = (a.textFields![1].text ?? "").filter { !$0.isWhitespace }
            then(Gmail.clean(u) && !p.isEmpty ? (u, p) : nil)
        })
        present(a, animated: true)
    }

    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler done: @escaping (WKPermissionDecision) -> Void) { done(.prompt) }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping (WKNavigationActionPolicy) -> Void) {
        if let u = a.request.url, u.scheme != "rich" { if u.scheme == "https" { UIApplication.shared.open(u) }; done(.cancel) } else { done(.allow) }
    }
}
