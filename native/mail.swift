import Foundation
import Network
import Security

struct MailError: LocalizedError { let errorDescription: String?; init(_ s: String) { errorDescription = s } }

/// Blocking TLS line reader. Only used from a background queue.
final class Wire {
    private let c: NWConnection, q = DispatchQueue(label: "wire")
    private var buf = Data()
    init(_ host: String, _ port: UInt16) throws {
        c = NWConnection(host: NWEndpoint.Host(host), port: NWEndpoint.Port(rawValue: port)!, using: .tls)
        let up = DispatchSemaphore(value: 0); var fail: Error?
        c.stateUpdateHandler = { s in switch s { case .ready: up.signal(); case .failed(let e), .waiting(let e): fail = e; up.signal(); default: break } }
        c.start(queue: q)
        if up.wait(timeout: .now() + 15) == .timedOut || fail != nil { c.cancel(); throw MailError("Sunucuya bağlanılamadı. İnterneti kontrol et.") }
    }
    deinit { c.cancel() }
    func send(_ s: String) throws {
        let w = DispatchSemaphore(value: 0); var err: Error?
        c.send(content: Data(s.utf8), completion: .contentProcessed { err = $0; w.signal() })
        if w.wait(timeout: .now() + 30) == .timedOut || err != nil { throw MailError("Bağlantı koptu.") }
    }
    private func fill() throws {
        let w = DispatchSemaphore(value: 0); var got: Data?
        c.receive(minimumIncompleteLength: 1, maximumLength: 1 << 16) { d, _, _, _ in got = d; w.signal() }
        guard w.wait(timeout: .now() + 30) == .success, let d = got, !d.isEmpty else { throw MailError("Sunucu yanıt vermedi.") }
        buf.append(d)
    }
    func bytes(_ n: Int) throws -> Data { while buf.count < n { try fill() }; let d = Data(buf.prefix(n)); buf = Data(buf.dropFirst(n)); return d }
    func line() throws -> String {
        while true {
            if let r = buf.range(of: Data([13, 10])) { let d = Data(buf[buf.startIndex..<r.lowerBound]); buf = Data(buf[r.upperBound...]); return String(data: d, encoding: .isoLatin1)! }
            if buf.count > 1 << 22 { throw MailError("Beklenmeyen yanıt.") }
            try fill()
        }
    }
}

enum Gmail {
    static let service = "local.rich.app.gmail"
    static func key() -> (user: String, pass: String)? {
        let q: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: service, kSecReturnAttributes: true, kSecReturnData: true]
        var r: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let d = r as? [CFString: Any], let u = d[kSecAttrAccount] as? String, let p = d[kSecValueData] as? Data else { return nil }
        return (u, String(decoding: p, as: UTF8.self))
    }
    static func forget() { SecItemDelete([kSecClass: kSecClassGenericPassword, kSecAttrService: service] as CFDictionary) }
    static func remember(_ user: String, _ pass: String) throws {
        forget()
        let s = SecItemAdd([kSecClass: kSecClassGenericPassword, kSecAttrService: service, kSecAttrAccount: user, kSecValueData: Data(pass.utf8)] as CFDictionary, nil)
        if s != errSecSuccess { throw MailError("Anahtar Zinciri’ne yazılamadı (\(s)).") }
    }
    static func clean(_ s: String) -> Bool { s.range(of: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$", options: .regularExpression) != nil }

    /// One IMAP command. Returns untagged responses as (text, literals).
    private static func run(_ w: Wire, _ cmd: String) throws -> [(String, [String])] {
        try w.send("a1 \(cmd)\r\n")
        var out: [(String, [String])] = []
        while true {
            var l = try w.line(), lits: [String] = []
            while l.hasSuffix("}"), let o = l.lastIndex(of: "{"), let n = Int(l[l.index(after: o)...].dropLast()) {
                lits.append(String(data: try w.bytes(n), encoding: .isoLatin1)!)
                l = String(l[..<o]) + (try w.line())
            }
            if l.hasPrefix("a1 ") { if l.hasPrefix("a1 OK") { return out }; throw MailError(cmd.hasPrefix("LOGIN") ? "Gmail girişi kabul etmedi. Uygulama şifresini kontrol et." : String(l.dropFirst(3).prefix(160))) }
            out.append((l, lits))
        }
    }
    private static func imap(_ user: String, _ pass: String) throws -> Wire {
        let w = try Wire("imap.gmail.com", 993); _ = try w.line()
        let q = { (s: String) in "\"" + s.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"") + "\"" }
        _ = try run(w, "LOGIN \(q(user)) \(q(pass))")
        return w
    }
    static func check(_ user: String, _ pass: String) throws { let w = try imap(user, pass); try? w.send("a2 LOGOUT\r\n") }

    /// Read-only: EXAMINE and BODY.PEEK leave everything unread as it was.
    static func fetch() throws -> [[String: Any]] {
        guard let k = key() else { throw MailError("Gmail bağlı değil.") }
        let w = try imap(k.user, k.pass)
        _ = try run(w, "EXAMINE INBOX")
        let ids = try run(w, "UID SEARCH X-GM-RAW \"newer_than:14d -category:promotions -category:social\"").filter { $0.0.hasPrefix("* SEARCH") }.flatMap { $0.0.dropFirst(8).split(separator: " ").compactMap { Int($0) } }.suffix(50)
        if ids.isEmpty { return [] }
        let r = try run(w, "UID FETCH \(ids.map(String.init).joined(separator: ",")) (UID FLAGS X-GM-MSGID X-GM-LABELS BODY.PEEK[HEADER.FIELDS (FROM TO SUBJECT DATE LIST-UNSUBSCRIBE CONTENT-TYPE CONTENT-TRANSFER-ENCODING)] BODY.PEEK[TEXT]<0.6000>)")
        try? w.send("a2 LOGOUT\r\n")
        return r.filter { $0.0.contains("FETCH") && $0.1.count >= 2 }.map { ["meta": $0.0, "head": $0.1[$0.1.count - 2], "text": $0.1[$0.1.count - 1]] }
    }

    static func message(from: String, to: String, subject: String, html: String) -> String {
        let b64 = { (s: String) in Data(s.utf8).base64EncodedString() }
        let body = Data(html.utf8).base64EncodedString(options: [.lineLength76Characters, .endLineWithCarriageReturn, .endLineWithLineFeed])
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "EEE, dd MMM yyyy HH:mm:ss Z"
        return "From: Rich <\(from)>\r\nTo: <\(to)>\r\nSubject: =?UTF-8?B?\(b64(String(subject.prefix(40))))?=\r\nDate: \(f.string(from: Date()))\r\nMessage-ID: <\(UUID().uuidString)@rich.local>\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n\(body)\r\n.\r\n"
    }
    static func send(to: String, subject: String, html: String) throws {
        guard let k = key() else { throw MailError("Gmail bağlı değil.") }
        guard clean(to) else { throw MailError("Alıcı adresi geçersiz.") }
        let w = try Wire("smtp.gmail.com", 465)
        func expect(_ code: String) throws { var l = ""; repeat { l = try w.line() } while l.dropFirst(3).first == "-"; if !l.hasPrefix(code) { throw MailError("Gönderilemedi: \(l.prefix(140))") } }
        try expect("220"); try w.send("EHLO rich.local\r\n"); try expect("250")
        try w.send("AUTH PLAIN \(Data("\0\(k.user)\0\(k.pass)".utf8).base64EncodedString())\r\n"); try expect("235")
        try w.send("MAIL FROM:<\(k.user)>\r\n"); try expect("250"); try w.send("RCPT TO:<\(to)>\r\n"); try expect("250")
        try w.send("DATA\r\n"); try expect("354"); try w.send(message(from: k.user, to: to, subject: subject, html: html)); try expect("250")
        try? w.send("QUIT\r\n")
    }
}
