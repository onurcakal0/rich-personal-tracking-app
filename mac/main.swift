import Cocoa
import WebKit

let weekly = CommandLine.arguments.contains("--weekly")

final class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKScriptMessageHandlerWithReply, WKUIDelegate, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!

    func applicationDidFinishLaunching(_ n: Notification) {
        let conf = WKWebViewConfiguration()
        conf.setURLSchemeHandler(Files(), forURLScheme: "rich")
        conf.userContentController.add(self, name: "rich")
        conf.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "ask")
        conf.userContentController.addUserScript(Store.boot(platform: "mac", keepBackup: !weekly))
        web = WKWebView(frame: .zero, configuration: conf)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.underPageBackgroundColor = NSColor(red: 0.063, green: 0.043, blue: 0.07, alpha: 1)

        if weekly {
            web.load(URLRequest(url: URL(string: "rich://app/index.html#weekly")!))
            DispatchQueue.main.asyncAfter(deadline: .now() + 90) { exit(1) }
            return
        }
        window = NSWindow(contentRect: NSScreen.main?.visibleFrame.insetBy(dx: 12, dy: 12) ?? NSRect(x: 0, y: 0, width: 1440, height: 900), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Rich"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.backgroundColor = web.underPageBackgroundColor
        window.appearance = NSAppearance(named: .darkAqua)
        window.minSize = NSSize(width: 390, height: 600)
        window.isReleasedWhenClosed = false
        window.contentView = web
        window.center()
        window.setFrameAutosaveName("rich-window")
        window.makeKeyAndOrderFront(nil)
        web.load(URLRequest(url: URL(string: "rich://app/index.html")!))
        if Sync.secret != nil { startSync() }
        NSApp.activate(ignoringOtherApps: true)
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let body = m.body as? [String: Any], let json = body["json"] as? String else { return }
        if body["type"] as? String == "export" {
            let panel = NSSavePanel()
            panel.nameFieldStringValue = body["name"] as? String ?? "rich-yedek.json"
            panel.beginSheetModal(for: window) { r in if r == .OK, let u = panel.url { try? json.write(to: u, atomically: true, encoding: .utf8) } }
        } else if !weekly {
            do { try Store.save(body) }
            catch { NSLog("Rich: kaydedilemedi: \(error)"); web.evaluateJavaScript("dispatchEvent(new Event('rich-savefail'))") }
        }
    }

    /// Requests that answer: the page gets a promise back.
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler done: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "rich", let b = m.body as? [String: Any], let type = b["type"] as? String else { return done(nil, "geçersiz") }
        func later(_ work: @escaping () throws -> Any) {
            DispatchQueue.global(qos: .userInitiated).async {
                do { let r = try work(); DispatchQueue.main.async { done(r, nil) } } catch { DispatchQueue.main.async { done(nil, error.localizedDescription) } }
            }
        }
        switch type {
        case "spotify": do { done(try Spotify.ask(b), nil) } catch { done(nil, error.localizedDescription) }
        case "mailStatus": later { ["user": Gmail.key()?.user as Any? ?? NSNull()] }
        case "mailForget": Gmail.forget(); done(true, nil)
        case "mailConnect":
            guard let k = askLogin(b["user"] as? String ?? "") else { return done(false, nil) }
            later { try Gmail.check(k.0, k.1); try Gmail.remember(k.0, k.1); return true }
        case "mailFetch": later { try Gmail.fetch() }
        case "mailSend":
            let to = b["to"] as? String ?? "", subject = b["subject"] as? String ?? "", html = b["html"] as? String ?? "", key = b["key"] as? String
            later {
                guard let key else { try Gmail.send(to: to, subject: subject, html: html); return "sent" }
                guard key.range(of: "^\\d{4}-\\d{2}-\\d{2}$", options: .regularExpression) != nil else { throw MailError("geçersiz hafta") }
                /* The file is the lock: background run and open app can never both send one week. */
                let lock = support.appendingPathComponent("hafta-\(key).gonderildi").path, fd = open(lock, O_CREAT | O_EXCL | O_WRONLY, 0o600)
                if fd < 0 { return "already" }
                close(fd)
                do { try Gmail.send(to: to, subject: subject, html: html); return "sent" } catch { unlink(lock); throw error }
            }
        case "weekly": later { try schedule(b["on"] as? Bool ?? false); return true }
        case "photoSave": later { try Store.photoSave(b) }
        case "photoSweep": Store.photoSweep(b["keep"] as? [String] ?? []); done(true, nil)
        case "syncInfo": done(["paired": Sync.secret != nil], nil)
        case "pairShow":
            let s = Sync.secret ?? Sync.fresh(); if Sync.secret == nil { Sync.secret = s; startSync() }
            done(["link": Sync.link(s), "png": qr(Sync.link(s))], nil)
        case "pairStop": Sync.stop(); Sync.secret = nil; awake.map(ProcessInfo.processInfo.endActivity); awake = nil; done(true, nil)
        case "openURL":
            if let u = URL(string: b["url"] as? String ?? ""), u.scheme == "https" { NSWorkspace.shared.open(u) }
            done(true, nil)
        case "quit": done(true, nil); if weekly { exit(0) }
        default: done(nil, "bilinmeyen istek")
        }
    }

    /// Keeps macOS from napping the app while the phone listens for changes.
    var awake: NSObjectProtocol?
    func startSync() {
        awake = awake ?? ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep, reason: "iPhone eşitlemesi")
        Sync.serve { [weak self] msg, back in
            self?.web.callAsyncJavaScript("return await window.__richSync(m)", arguments: ["m": msg], in: nil, in: .page) { r in back((try? r.get()) as? String) }
        }
    }
    func qr(_ s: String) -> String {
        let f = CIFilter(name: "CIQRCodeGenerator")!; f.setValue(Data(s.utf8), forKey: "inputMessage"); f.setValue("M", forKey: "inputCorrectionLevel")
        let i = f.outputImage!.transformed(by: CGAffineTransform(scaleX: 10, y: 10)), rep = NSBitmapImageRep(ciImage: i)
        return "data:image/png;base64," + rep.representation(using: .png, properties: [:])!.base64EncodedString()
    }

    func askLogin(_ user: String) -> (String, String)? {
        let a = NSAlert(); a.messageText = "Gmail’i bağla"
        a.informativeText = "Normal şifren değil, Google’ın verdiği 16 harfli uygulama şifresi gerekir. İki adımlı doğrulama açık olmalı. Şifre yalnızca bu Mac’in Anahtar Zinciri’nde durur."
        let u = NSTextField(frame: NSRect(x: 0, y: 34, width: 300, height: 24)), p = NSSecureTextField(frame: NSRect(x: 0, y: 2, width: 300, height: 24)), v = NSView(frame: NSRect(x: 0, y: 0, width: 300, height: 60))
        u.stringValue = user; u.placeholderString = "adres@gmail.com"; p.placeholderString = "Uygulama şifresi"
        v.addSubview(u); v.addSubview(p); a.accessoryView = v; a.window.initialFirstResponder = p
        a.addButton(withTitle: "Bağla"); a.addButton(withTitle: "Vazgeç"); a.addButton(withTitle: "Uygulama şifresi al…")
        while true {
            let r = a.runModal()
            if r == .alertThirdButtonReturn { NSWorkspace.shared.open(URL(string: "https://myaccount.google.com/apppasswords")!); continue }
            let user = u.stringValue.trimmingCharacters(in: .whitespaces), pass = p.stringValue.filter { !$0.isWhitespace }
            if r != .alertFirstButtonReturn { return nil }
            if Gmail.clean(user), !pass.isEmpty { return (user, pass) }
            NSSound.beep()
        }
    }

    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.beginSheetModal(for: window) { done($0 == .OK ? panel.urls : nil) }
    }
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler done: @escaping (WKPermissionDecision) -> Void) { done(.prompt) }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping (WKNavigationActionPolicy) -> Void) {
        if let u = a.request.url, u.scheme != "rich" { if u.scheme == "https" { NSWorkspace.shared.open(u) }; done(.cancel) } else { done(.allow) }
    }
    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows v: Bool) -> Bool { window.makeKeyAndOrderFront(nil); return true }
    /// Saves are debounced in the page: cancel the first quit, flush, then quit for real.
    var flushed = false
    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { !weekly && Sync.secret == nil }
    func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply {
        if flushed { return .terminateNow }
        flushed = true
        web.evaluateJavaScript("dispatchEvent(new Event('pagehide'))")
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { s.terminate(nil) }
        return .terminateCancel
    }
}

/// Sunday 20:00 job. macOS runs it after wake if the Mac was asleep; the app itself catches up if it was off.
func schedule(_ on: Bool) throws {
    let dir = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/LaunchAgents"), file = dir.appendingPathComponent("local.rich.weekly.plist")
    func ctl(_ a: [String]) { let p = Process(); p.executableURL = URL(fileURLWithPath: "/bin/launchctl"); p.arguments = a; p.standardError = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; try? p.run(); p.waitUntilExit() }
    let dom = "gui/\(getuid())"
    if !on { ctl(["bootout", "\(dom)/local.rich.weekly"]); try? FileManager.default.removeItem(at: file); return }
    let job: [String: Any] = ["Label": "local.rich.weekly", "ProgramArguments": ["/usr/bin/open", "-gjn", Bundle.main.bundlePath, "--args", "--weekly"], "StartCalendarInterval": ["Weekday": 0, "Hour": 20, "Minute": 0]]
    let data = try PropertyListSerialization.data(fromPropertyList: job, format: .xml, options: 0)
    if (try? Data(contentsOf: file)) == data { return }
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    ctl(["bootout", "\(dom)/local.rich.weekly"]); try data.write(to: file, options: .atomic); ctl(["bootstrap", dom, file.path])
}

func menu() -> NSMenu {
    let bar = NSMenu()
    func add(_ title: String, _ items: [(String, Selector, String)]) {
        let top = NSMenuItem(), m = NSMenu(title: title)
        for (t, s, k) in items { m.addItem(NSMenuItem(title: t, action: s, keyEquivalent: k)) }
        top.submenu = m; bar.addItem(top)
    }
    add("Rich", [("Rich’i Gizle", #selector(NSApplication.hide(_:)), "h"), ("Çık", #selector(NSApplication.terminate(_:)), "q")])
    add("Düzen", [("Geri Al", Selector(("undo:")), "z"), ("Yinele", Selector(("redo:")), "Z"), ("Kes", #selector(NSText.cut(_:)), "x"), ("Kopyala", #selector(NSText.copy(_:)), "c"), ("Yapıştır", #selector(NSText.paste(_:)), "v"), ("Tümünü Seç", #selector(NSText.selectAll(_:)), "a")])
    add("Pencere", [("Küçült", #selector(NSWindow.performMiniaturize(_:)), "m"), ("Kapat", #selector(NSWindow.performClose(_:)), "w")])
    return bar
}

let app = NSApplication.shared, delegate = App()
app.delegate = delegate
app.mainMenu = menu()
app.setActivationPolicy(weekly ? .prohibited : .regular)
app.run()
