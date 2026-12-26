import Foundation
import WebKit

let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Rich", isDirectory: true)
let dataFile = support.appendingPathComponent("data.json"), syncFile = support.appendingPathComponent("esitleme.json"), pairFile = support.appendingPathComponent("esle.json")
let photos = support.appendingPathComponent("foto", isDirectory: true)
private let types = ["jpg": "image/jpeg", "html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml", "woff2": "font/woff2", "woff": "font/woff", "webmanifest": "application/manifest+json"]

/// Serves the built web app from the bundle under rich://app/, and photos from disk.
final class Files: NSObject, WKURLSchemeHandler {
    let root = Bundle.main.resourceURL!.appendingPathComponent("web").standardizedFileURL
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!, photo = url.path.hasPrefix("/photo/"), base = photo ? photos.standardizedFileURL : root
        let file = base.appendingPathComponent(photo ? String(url.path.dropFirst(7)) : url.path.isEmpty || url.path == "/" ? "index.html" : url.path).standardizedFileURL
        guard file.path.hasPrefix(base.path + "/"), let data = try? Data(contentsOf: file) else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
        let head = ["Content-Type": types[file.pathExtension] ?? "application/octet-stream", "Content-Length": "\(data.count)"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: head)!)
        task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

enum Store {
    /// Script that hands the saved data to the page before it starts.
    static func boot(platform: String, keepBackup: Bool = true) -> WKUserScript {
        try? FileManager.default.createDirectory(at: photos, withIntermediateDirectories: true)
        let q = { (s: String) in String(decoding: try! JSONEncoder().encode(s), as: UTF8.self) }
        var js = "window.__RICH_PLATFORM__ = \(q(platform));"
        if let t = try? String(contentsOf: dataFile, encoding: .utf8) { if keepBackup { backup(t) }; js += "window.__RICH_DATA__ = \(q(t));" }
        if let t = try? String(contentsOf: syncFile, encoding: .utf8) { js += "window.__RICH_SYNC__ = \(q(t));" }
        return WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }
    /// Sync notes go first: marking a change that was not saved is harmless, the reverse is not.
    static func save(_ body: [String: Any]) throws {
        if let s = body["sync"] as? String { try s.write(to: syncFile, atomically: true, encoding: .utf8) }
        if let j = body["json"] as? String { try j.write(to: dataFile, atomically: true, encoding: .utf8) }
    }
    /// One dated copy per day, the last 14 kept.
    static func backup(_ text: String) {
        let dir = support.appendingPathComponent("yedek", isDirectory: true), f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try? text.write(to: dir.appendingPathComponent(f.string(from: Date()) + ".json"), atomically: true, encoding: .utf8)
        let all = ((try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? []).filter { $0.pathExtension == "json" }.sorted { $0.path < $1.path }
        all.dropLast(14).forEach { try? FileManager.default.removeItem(at: $0) }
    }
    static func photoFile(_ id: Any?) throws -> URL {
        guard let id = id as? String, id.range(of: "^[a-z0-9]+$", options: .regularExpression) != nil else { throw MailError("geçersiz fotoğraf") }
        return photos.appendingPathComponent(id + ".jpg")
    }
    static func photoSave(_ b: [String: Any]) throws -> Bool {
        guard let s = b["data"] as? String, let d = Data(base64Encoded: s) else { throw MailError("geçersiz fotoğraf") }
        try d.write(to: photoFile(b["id"]), options: .atomic); return true
    }
    static func photoList() -> [String] { ((try? FileManager.default.contentsOfDirectory(atPath: photos.path)) ?? []).filter { $0.hasSuffix(".jpg") }.map { String($0.dropLast(4)) } }
    /// Unused photos stay for 30 days so undo and backups keep working.
    static func photoSweep(_ keep: [String]) {
        for id in Set(photoList()).subtracting(keep) {
            let f = photos.appendingPathComponent(id + ".jpg")
            if let d = try? f.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate, d < Date().addingTimeInterval(-30 * 86400) { try? FileManager.default.removeItem(at: f) }
        }
    }
}
