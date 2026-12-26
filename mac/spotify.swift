import Cocoa

/// Drives the installed Spotify app through AppleScript. Only the fixed commands below can run.
enum Spotify {
    static let id = "com.spotify.client"
    static var running: Bool { !NSRunningApplication.runningApplications(withBundleIdentifier: id).isEmpty }
    static let state = """
    tell application id "\(id)"
      if player state is stopped then return {"stopped"}
      set t to current track
      return {player state as string, name of t, artist of t, album of t, artwork url of t, duration of t, player position, sound volume, shuffling, repeating, spotify url of t}
    end tell
    """
    static func run(_ src: String) throws -> NSAppleEventDescriptor {
        var e: NSDictionary?
        guard let r = NSAppleScript(source: src)?.executeAndReturnError(&e), e == nil else {
            let denied = (e?[NSAppleScript.errorNumber] as? Int) == -1743
            throw MailError(denied ? "izin" : (e?[NSAppleScript.errorMessage] as? String ?? "Spotify yanıt vermedi."))
        }
        return r
    }
    static func ask(_ m: [String: Any]) throws -> [String: Any] {
        let cmd = m["cmd"] as? String ?? "state", n = Int((m["n"] as? Double) ?? 0)
        guard NSWorkspace.shared.urlForApplication(withBundleIdentifier: id) != nil else { return ["on": false, "missing": true] }
        if cmd == "open" { let c = NSWorkspace.OpenConfiguration(); c.activates = false; NSWorkspace.shared.openApplication(at: NSWorkspace.shared.urlForApplication(withBundleIdentifier: id)!, configuration: c); return ["on": false] }
        guard running else { return ["on": false] }
        let tell = { (s: String) in _ = try run("tell application id \"\(id)\" to \(s)") }
        switch cmd {
        case "toggle": try tell("playpause")
        case "next": try tell("next track")
        case "prev": try tell("previous track")
        case "seek": try tell("set player position to \(max(0, n))")
        case "volume": try tell("set sound volume to \(min(100, max(0, n)))")
        case "shuffle": try tell("set shuffling to \(n == 1)")
        case "repeat": try tell("set repeating to \(n == 1)")
        case "play":
            guard let u = m["uri"] as? String, u.range(of: "^spotify:(track|album|playlist|artist|episode|show):[A-Za-z0-9]{10,40}$", options: .regularExpression) != nil else { throw MailError("Geçersiz Spotify bağlantısı.") }
            try tell("play track \"\(u)\"")
        default: break
        }
        let r = try run(state)
        guard r.numberOfItems >= 11 else { return ["on": true, "stopped": true] }
        let s = { (i: Int) in r.atIndex(i)?.stringValue ?? "" }
        return ["on": true, "playing": s(1) == "playing", "name": s(2), "artist": s(3), "album": s(4), "art": s(5), "dur": (r.atIndex(6)?.doubleValue ?? 0) / 1000, "pos": r.atIndex(7)?.doubleValue ?? 0, "vol": Int(r.atIndex(8)?.int32Value ?? 0), "shuffle": r.atIndex(9)?.booleanValue ?? false, "repeat": r.atIndex(10)?.booleanValue ?? false, "uri": s(11)]
    }
}
