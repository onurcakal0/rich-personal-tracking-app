import CryptoKit
import Foundation
import Network

/// Mac and iPhone talk directly over the local network. The QR code carries a random 256-bit key;
/// both ends must hold it (TLS with a pre-shared key), so nobody else on the Wi-Fi can read or join.
enum Sync {
    private static let type = "_richsync._tcp"
    private static var listener: NWListener?
    private static let q = DispatchQueue(label: "sync")

    static var secret: String? {
        get { (try? JSONSerialization.jsonObject(with: Data(contentsOf: pairFile)) as? [String: String])?["s"] }
        set {
            guard let v = newValue else { try? FileManager.default.removeItem(at: pairFile); return }
            try? JSONSerialization.data(withJSONObject: ["s": v]).write(to: pairFile, options: .atomic)
            try? FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: pairFile.path)
        }
    }
    static func fresh() -> String { SymmetricKey(size: .bits256).withUnsafeBytes { $0.map { String(format: "%02x", $0) }.joined() } }
    static func link(_ s: String) -> String { "richpair://v1?s=\(s)" }
    static func accept(_ link: String) -> Bool {
        guard let m = link.range(of: "[0-9a-f]{64}", options: .regularExpression), link.contains("richpair://v1") else { return false }
        secret = String(link[m]); return true
    }
    private static func tag(_ s: String) -> String { "Rich-" + SHA256.hash(data: Data(("ad" + s).utf8)).prefix(5).map { String(format: "%02x", $0) }.joined() }
    private static func params(_ s: String) -> NWParameters {
        let tls = NWProtocolTLS.Options(), o = tls.securityProtocolOptions, d = { (x: Data) in x.withUnsafeBytes { DispatchData(bytes: $0) } as __DispatchData }
        let key = Data(HMAC<SHA256>.authenticationCode(for: Data("rich-esitleme".utf8), using: SymmetricKey(data: Data(s.utf8))))
        sec_protocol_options_add_pre_shared_key(o, d(key), d(Data("rich".utf8)))
        sec_protocol_options_append_tls_ciphersuite(o, tls_ciphersuite_t(rawValue: UInt16(TLS_PSK_WITH_AES_128_GCM_SHA256))!)
        sec_protocol_options_set_min_tls_protocol_version(o, .TLSv12); sec_protocol_options_set_max_tls_protocol_version(o, .TLSv12)
        let p = NWParameters(tls: tls); p.includePeerToPeer = true; return p
    }

    private static func write(_ c: NWConnection, _ d: Data, _ then: @escaping (Bool) -> Void) {
        var n = UInt32(d.count).bigEndian
        c.send(content: Data(bytes: &n, count: 4) + d, completion: .contentProcessed { then($0 == nil) })
    }
    private static func read(_ c: NWConnection, _ then: @escaping (Data?) -> Void) {
        c.receive(minimumIncompleteLength: 4, maximumLength: 4) { h, _, _, _ in
            guard let h, h.count == 4 else { return then(nil) }
            let n = h.reduce(0) { $0 << 8 | Int($1) }
            guard n > 0, n < 64 << 20 else { return then(nil) }
            c.receive(minimumIncompleteLength: n, maximumLength: n) { d, _, _, _ in then(d?.count == n ? d : nil) }
        }
    }

    // MARK: Mac side
    static func serve(_ handle: @escaping (String, @escaping (String?) -> Void) -> Void) {
        stop()
        guard let s = secret, let l = try? NWListener(using: params(s)) else { return }
        l.service = .init(name: tag(s), type: type)
        l.newConnectionHandler = { c in
            c.start(queue: q)
            q.asyncAfter(deadline: .now() + 60) { c.cancel() }
            read(c) { d in
                guard let d else { return c.cancel() }
                let back = { (r: String?) in q.async { write(c, Data((r ?? "").utf8)) { _ in q.asyncAfter(deadline: .now() + 1) { c.cancel() } } } }
                if let m = try? JSONSerialization.jsonObject(with: d) as? [String: Any], let t = m["t"] as? String, t != "sync", t != "wait" { return back(photo(t, m)) }
                DispatchQueue.main.async { handle(String(decoding: d, as: UTF8.self), back) }
            }
        }
        l.stateUpdateHandler = { st in if case .failed = st { q.asyncAfter(deadline: .now() + 5) { DispatchQueue.main.async { if listener === l { serve(handle) } } } } }
        l.start(queue: q); listener = l
    }
    static func stop() { listener?.cancel(); listener = nil }
    private static func photo(_ t: String, _ m: [String: Any]) -> String? {
        var r: Any?
        switch t {
        case "list": r = Store.photoList()
        case "get": r = (try? Data(contentsOf: Store.photoFile(m["id"])))?.base64EncodedString()
        case "put": r = try? Store.photoSave(m)
        default: break
        }
        return r.flatMap { try? JSONSerialization.data(withJSONObject: ["r": $0]) }.map { String(decoding: $0, as: UTF8.self) }
    }

    // MARK: iPhone side
    static func call(_ msg: String, _ done: @escaping (Result<String, Error>) -> Void) {
        guard let s = secret else { return done(.failure(MailError("Eşleşme yok."))) }
        let c = NWConnection(to: .service(name: tag(s), type: type, domain: "local.", interface: nil), using: params(s))
        var over = false
        let end = { (r: Result<String, Error>) in if !over { over = true; c.cancel(); DispatchQueue.main.async { done(r) } } }
        c.stateUpdateHandler = { st in
            switch st {
            case .ready: write(c, Data(msg.utf8)) { ok in if !ok { end(.failure(MailError("Bağlantı koptu."))) } }
                read(c) { d in d.map { end(.success(String(decoding: $0, as: UTF8.self))) } ?? end(.failure(MailError("Mac yanıt vermedi."))) }
            case .failed: end(.failure(MailError("Mac’e bağlanılamadı.")))
            default: break
            }
        }
        c.start(queue: q)
        q.asyncAfter(deadline: .now() + 7) { if c.state != .ready { end(.failure(MailError("Mac bulunamadı. Rich Mac’te açık ve aynı Wi-Fi’da olmalı."))) } }
        q.asyncAfter(deadline: .now() + 45) { end(.failure(MailError("Zaman aşımı."))) }
    }
}
