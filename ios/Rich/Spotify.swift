import AuthenticationServices
import CryptoKit
import Foundation
import Security

/// Spotify Web API for the phone. Signs in on Spotify's own page (PKCE, no secret); the refresh token stays in the Keychain
/// and never reaches the web page.
final class SpotifyWeb: NSObject, ASWebAuthenticationPresentationContextProviding {
    static let shared = SpotifyWeb(), scheme = "rich-spotify", redirect = "rich-spotify://callback"
    private struct Saved: Codable { var id: String; var refresh: String }
    private var access: (token: String, until: Date)?, refreshing: Task<String, Error>?, session: ASWebAuthenticationSession?
    weak var window: UIWindow?
    func presentationAnchor(for s: ASWebAuthenticationSession) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }

    private let item: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: "app.rich.spotify", kSecAttrAccount: "me"]
    private var saved: Saved? {
        get { var r: CFTypeRef?; guard SecItemCopyMatching(item.merging([kSecReturnData: true]) { $1 } as CFDictionary, &r) == errSecSuccess, let d = r as? Data else { return nil }; return try? JSONDecoder().decode(Saved.self, from: d) }
        set {
            SecItemDelete(item as CFDictionary)
            if let v = newValue, let d = try? JSONEncoder().encode(v) { SecItemAdd(item.merging([kSecValueData: d, kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]) { $1 } as CFDictionary, nil) }
        }
    }
    var ready: Bool { saved != nil }
    func forget() { saved = nil; access = nil }

    private func random(_ n: Int) -> String { var b = [UInt8](repeating: 0, count: n); _ = SecRandomCopyBytes(kSecRandomDefault, n, &b); return url64(Data(b)) }
    private func url64(_ d: Data) -> String { d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "") }

    @MainActor func login(_ id: String) async throws {
        guard id.range(of: "^[0-9a-f]{32}$", options: .regularExpression) != nil else { throw MailError("Client ID 32 karakter olmalı. Spotify sayfasından kopyala.") }
        let verifier = random(48), state = random(16)
        var u = URLComponents(string: "https://accounts.spotify.com/authorize")!
        u.queryItems = ["client_id": id, "response_type": "code", "redirect_uri": Self.redirect, "state": state, "scope": "user-read-playback-state user-modify-playback-state", "code_challenge_method": "S256", "code_challenge": url64(Data(SHA256.hash(data: Data(verifier.utf8))))].map { URLQueryItem(name: $0.key, value: $0.value) }
        var over = false
        let back: URL = try await withCheckedThrowingContinuation { c in
            let s = ASWebAuthenticationSession(url: u.url!, callbackURLScheme: Self.scheme) { url, e in
                if over { return }; over = true
                if let url { c.resume(returning: url) } else { c.resume(throwing: MailError((e as? ASWebAuthenticationSessionError)?.code == .canceledLogin ? "vazgeç" : "Spotify girişi açılamadı.")) }
            }
            s.presentationContextProvider = self; session = s
            if !s.start(), !over { over = true; c.resume(throwing: MailError("Spotify girişi açılamadı.")) }
        }
        session = nil
        let q = Dictionary((URLComponents(url: back, resolvingAgainstBaseURL: false)?.queryItems ?? []).map { ($0.name, $0.value ?? "") }) { $1 }
        guard q["state"] == state, let code = q["code"] else { throw MailError(q["error"] == "access_denied" ? "Spotify’da izin verilmedi." : "Spotify girişi tamamlanamadı.") }
        try await grant(["grant_type": "authorization_code", "code": code, "redirect_uri": Self.redirect, "client_id": id, "code_verifier": verifier], id: id, old: nil)
    }

    private func grant(_ form: [String: String], id: String, old: String?) async throws {
        var r = URLRequest(url: URL(string: "https://accounts.spotify.com/api/token")!, timeoutInterval: 20)
        r.httpMethod = "POST"; r.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        var safe = CharacterSet.alphanumerics; safe.insert(charactersIn: "-._~")
        r.httpBody = Data(form.map { "\($0.key)=\($0.value.addingPercentEncoding(withAllowedCharacters: safe)!)" }.joined(separator: "&").utf8)
        let (d, res) = try await URLSession.shared.data(for: r), j = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] ?? [:]
        guard (res as? HTTPURLResponse)?.statusCode == 200, let t = j["access_token"] as? String else {
            if j["error"] as? String == "invalid_grant" { forget(); throw MailError("giriş") }
            throw MailError(j["error"] as? String == "invalid_client" ? "Client ID tanınmadı." : "Spotify şu an yanıt vermiyor.")
        }
        /* A replaced refresh token kills the old one, so keep the new one before anything else. */
        if let n = j["refresh_token"] as? String ?? old { saved = Saved(id: id, refresh: n) }
        access = (t, Date().addingTimeInterval((j["expires_in"] as? Double ?? 3600) - 60))
    }
    @MainActor private func token() async throws -> String {
        if let a = access, a.until > Date() { return a.token }
        if let t = refreshing { return try await t.value }
        guard let s = saved else { throw MailError("giriş") }
        let t = Task { try await grant(["grant_type": "refresh_token", "refresh_token": s.refresh, "client_id": s.id], id: s.id, old: s.refresh); return access!.token }
        refreshing = t; defer { refreshing = nil }
        return try await t.value
    }

    /// Only the player endpoints can be called from the page.
    @MainActor func api(_ method: String, _ path: String, _ body: String?) async throws -> [String: Any] {
        guard ["GET", "PUT", "POST"].contains(method), path.range(of: "^/v1/me/player(/[a-z-]+)?(\\?[A-Za-z0-9_=&.-]*)?$", options: .regularExpression) != nil else { throw MailError("geçersiz istek") }
        for attempt in 0..<2 {
            var r = URLRequest(url: URL(string: "https://api.spotify.com" + path)!, timeoutInterval: 15)
            r.httpMethod = method; r.setValue("Bearer \(try await token())", forHTTPHeaderField: "Authorization")
            if let body { r.httpBody = Data(body.utf8); r.setValue("application/json", forHTTPHeaderField: "Content-Type") }
            let (d, res) = try await URLSession.shared.data(for: r), h = res as! HTTPURLResponse
            if h.statusCode == 401, attempt == 0 { access = nil; continue }
            return ["status": h.statusCode, "body": String(decoding: d, as: UTF8.self), "wait": Int(h.value(forHTTPHeaderField: "Retry-After") ?? "") ?? 0]
        }
        throw MailError("giriş")
    }
}
