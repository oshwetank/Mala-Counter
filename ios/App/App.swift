import AudioToolbox
import AVFoundation
import UIKit
import WebKit

@main final class AppDelegate: UIResponder, UIApplicationDelegate {}

/// Apps built with the iOS 27 SDK do not start without a scene.
final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ s: UIScene, willConnectTo session: UISceneSession, options o: UIScene.ConnectionOptions) {
        guard let s = s as? UIWindowScene else { return }
        window = UIWindow(windowScene: s); window?.rootViewController = Page(); window?.makeKeyAndVisible()
    }
}

/// One full-screen page served from inside the app. Everything visible lives in web/; this class only lends it hardware.
final class Page: UIViewController, AVAudioPlayerDelegate, WKScriptMessageHandler, WKURLSchemeHandler, WKNavigationDelegate {
    private var web: WKWebView!, keys = Keys(), counter: Counter?, wantVolume = false, wantLock = false, here = false, loaded = false, back = false
    /// The voice of the guide. It has a sound session of its own, so that the one read by the volume keys is left alone.
    private let voice: AVSpeechSynthesizer = { let v = AVSpeechSynthesizer(); v.usesApplicationAudioSession = false; return v }()
    /// A recorded sentence of the guide. Web Audio would fall silent with the ring switch.
    private var clip: AVAudioPlayer?
    private lazy var hear = Hear(keys: keys)
    private lazy var sense = Sense(view: { [weak self] in self?.view }, js: { [weak self] s in self?.js(s) })
    private let light = UIImpactFeedbackGenerator(style: .medium), done = UINotificationFeedbackGenerator()
    private let ground = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.118, green: 0.067, blue: 0.055, alpha: 1) : UIColor(red: 1, green: 0.965, blue: 0.902, alpha: 1) }
    private var darkBar = false, dimmed: CGFloat?, quiet: Int64 = 0, testing = false, tested = 0

    override func loadView() {
        let c = WKWebViewConfiguration(); c.setURLSchemeHandler(self, forURLScheme: "mala"); c.userContentController.add(self, name: "mala"); c.userContentController.addUserScript(WKUserScript(source: "window.MalaHasEar=1", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        c.allowsInlineMediaPlayback = true; c.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: c); web.isOpaque = false; web.backgroundColor = ground; web.navigationDelegate = self
        web.scrollView.bounces = false; web.scrollView.contentInsetAdjustmentBehavior = .never; web.allowsBackForwardNavigationGestures = true; view = web
    }
    override var preferredStatusBarStyle: UIStatusBarStyle { darkBar ? .lightContent : .darkContent }
    override func viewDidLoad() {
        super.viewDidLoad(); keys.attach(to: web)
        keys.onKey = { [weak self] d, t in self?.key(d, t) }
        keys.remote { [weak self] d in self?.direct(d) }
        hear.heard = { [weak self] n, v, s in guard let p = self else { return }; if !p.back { p.js("MalaEar(\(n),\(v),\(p.quote(s)))") } else if let c = p.counter { for _ in 0..<n { p.after(c.count(1, at: p.now)) } } }
        hear.failed = { [weak self] in self?.js("MalaEarBad()") }; hear.recorded = { [weak self] ok in self?.js("MalaRec(\(ok ? 1 : 0))") }
        let n = NotificationCenter.default
        n.addObserver(self, selector: #selector(front), name: UIApplication.didBecomeActiveNotification, object: nil)
        n.addObserver(self, selector: #selector(gone), name: UIApplication.didEnterBackgroundNotification, object: nil)
        n.addObserver(self, selector: #selector(locked), name: UIApplication.protectedDataWillBecomeUnavailableNotification, object: nil)
        n.addObserver(self, selector: #selector(unlocked), name: UIApplication.protectedDataDidBecomeAvailableNotification, object: nil)
        web.load(URLRequest(url: URL(string: "mala://app/index.html")!))
    }

    // MARK: life cycle. The volume keys are borrowed only while this app is on screen or the phone is locked.
    @objc private func front() { back = false; sense.front(true); keys.keepAwake(false); keys.show(nil); if wantVolume && here && counter != nil { keys.start() } else { keys.stop() }; hand(); answer(); if loaded && !hear.on { js("window.MalaEarBad&&MalaEarBad(1)") } }
    @objc private func gone() {
        back = true; sense.front(false); voice.stopSpeaking(at: .immediate); clip?.stop(); clip = nil; pocket(false); let screenOff = UIScreen.main.brightness == 0 || !UIApplication.shared.isProtectedDataAvailable
        hear.end(true); if !screenOff { let t = UIApplication.shared.beginBackgroundTask(); DispatchQueue.main.asyncAfter(deadline: .now() + 2) { if self.back && UIApplication.shared.isProtectedDataAvailable && UIScreen.main.brightness > 0 { self.hear.stop() }; UIApplication.shared.endBackgroundTask(t) } }      // in another app nobody is listened to
        guard Keys.countWhenLocked && (testing || (wantLock && wantVolume && counter != nil)) else { keys.stop(); return }
        if screenOff { locked() } else { keys.stop(); let t = UIApplication.shared.beginBackgroundTask(); DispatchQueue.main.asyncAfter(deadline: .now() + 14) { UIApplication.shared.endBackgroundTask(t) } } // time to learn that it was a lock
    }
    @objc private func locked() { guard Keys.countWhenLocked && (testing || (wantLock && wantVolume && counter != nil)) && back else { return }; keys.keepAwake(true); keys.start(); keys.show(counter) }
    @objc private func unlocked() { DispatchQueue.main.asyncAfter(deadline: .now() + 2) { if self.back { self.hear.stop(); self.keys.stop(); self.keys.keepAwake(false) } } }

    // MARK: counting
    private var now: Int64 { Keys.now }
    private var heard: Int64 = 0
    private func key(_ d: Int, _ t: Int64) {
        if back && !testing { if let c = counter { after(c.press(d, at: t)) }; return }
        let gap = t - heard; heard = t
        if testing { if gap < 0 || gap >= Counter.bounce { tested += 1; AudioServicesPlaySystemSound(1520) }; return }
        if gap < 0 || gap >= Counter.bounce { js("MalaKey(\(d))") }          // a held key counts once
    }
    private func direct(_ d: Int) { if back { if let c = counter { after(c.count(d, at: now)) } } else { js("MalaKey(\(d * (counter?.swap ?? 1)))") } }
    private func after(_ r: Counter.Result) {
        guard r != .none, let c = counter else { return }
        UserDefaults.standard.set(c.all, forKey: "j")          // stored before the buzz
        if c.vibrate { switch r { case .round: round(); case .mark, .back: if now > quiet { AudioServicesPlaySystemSound(1521) }; default: if now > quiet { AudioServicesPlaySystemSound(1519) } } }
        keys.show(c)
    }
    /// One mala done: three full vibrations, the longest an iPhone gives. The beads that follow are counted but do not cut it short.
    private func round() {
        quiet = now + 2400
        for k in 0..<3 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.75 * Double(k)) { AudioServicesPlaySystemSound(kSystemSoundID_Vibrate) } }
    }
    /// Pocket mode: the page stays in front, black and dim, so the keys work as in any open app.
    private func pocket(_ on: Bool) {
        UIApplication.shared.isIdleTimerDisabled = on; UIDevice.current.isProximityMonitoringEnabled = on
        if on { if dimmed == nil { dimmed = UIScreen.main.brightness; UIScreen.main.brightness = 0.2 } } else if let b = dimmed { UIScreen.main.brightness = b; dimmed = nil }
    }
    private func answer() {
        guard testing, loaded else { return }; testing = false; let d = UIDevice.current
        js("MalaTest(\(tested),\(quote("iPhone · iOS \(d.systemVersion)")))")
    }
    private func hand() {
        guard loaded, let j = UserDefaults.standard.string(forKey: "j") else { return }
        let calls = j.components(separatedBy: ";").compactMap { (one: String) -> String? in
            let p = one.components(separatedBy: "|")
            return p.count == 2 ? "MalaJournal(" + quote(p[0]) + "," + quote(p[1]) + ")" : nil
        }
        guard !calls.isEmpty else { return }
        web.evaluateJavaScript(calls.joined(separator: "&&")) { r, _ in
            // Forgotten only after the page's own store has had time to reach the disk; a repeat is harmless.
            if r as? Bool == true { DispatchQueue.main.asyncAfter(deadline: .now() + 10) { if UserDefaults.standard.string(forKey: "j") == j { UserDefaults.standard.removeObject(forKey: "j"); self.counter?.carry = "" } } }
        }
    }
    private func quote(_ s: String) -> String { let d = (try? JSONSerialization.data(withJSONObject: [s])) ?? Data("[\"\"]".utf8); return String(String(decoding: d, as: UTF8.self).dropFirst().dropLast()) }
    private func js(_ s: String) { web.evaluateJavaScript(s, completionHandler: nil) }

    func audioPlayerDidFinishPlaying(_ p: AVAudioPlayer, successfully ok: Bool) { if p === clip { clip = nil; js("MalaClip(1)") } }

    // MARK: messages from the page
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let b = m.body as? [String: Any], let fn = b["fn"] as? String else { return }; let a = b["a"] as? [Any] ?? []; let s = a.first as? String ?? ""
        switch fn {
        case "ready": loaded = true; hand()
        case "session":
            if back { return }
            counter = Counter(json: s); counter?.carry = UserDefaults.standard.string(forKey: "j") ?? ""; let o = s.data(using: .utf8).flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            wantVolume = o?["vol"] as? Int == 1; wantLock = o?["lock"] as? Int == 1; here = o?["here"] as? Int == 1; if wantVolume && here && counter != nil { keys.start() } else { keys.stop() }
        case "buzz": let p = s.split(separator: ",").compactMap { Int($0) }; if (p.first ?? 0) > 200 { round() } else if p.count > 1 { done.notificationOccurred(.warning) } else { light.impactOccurred() }
        case "ambient": keys.ambient(s)
        case "say":
            voice.stopSpeaking(at: .immediate); guard !back, a.count > 1, let t = a[1] as? String, !t.isEmpty else { return }
            guard let v = AVSpeechSynthesisVoice.speechVoices().first(where: { $0.language.hasPrefix(s.prefix(2) + "-") }) else { return }   // never another language's voice
            let u = AVSpeechUtterance(string: t); u.voice = v; u.rate = AVSpeechUtteranceDefaultSpeechRate * 0.92; voice.speak(u)
        case "clip":
            clip?.setVolume(0, fadeDuration: 0.18); let old = clip; clip = nil; DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { old?.stop() }
            guard !back, s.range(of: "^(voice/[a-z]{1,2}/[0-9a-f]{8}|own/[A-Za-z0-9_-]{1,60})\\.m4a$", options: .regularExpression) != nil else { return }
            clip = (s.hasPrefix("own/") ? Hear.file(String(s.dropFirst(4).dropLast(4))) : Bundle.main.resourceURL!.appendingPathComponent("www").appendingPathComponent(s)).flatMap { try? AVAudioPlayer(contentsOf: $0) }; clip?.delegate = self
            if clip?.play() != true { clip = nil; js("MalaClip(0)") }
        case "ear": if s.isEmpty { hear.stop() } else if s.hasPrefix("@") { hear.place(Int(s.dropFirst()) ?? 0) } else { hear.end(false); hear.start(s, bead: counter?.pos ?? 0) }
        case "rec": hear.rec(s)
        case "soften": keys.soften(!s.isEmpty)
        case "heading": sense.want(!s.isEmpty)
        case "locate": sense.locate()
        case "awake": pocket(!s.isEmpty)
        case "test": testing = !s.isEmpty; tested = 0
        case "background": if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
        case "bar":
            guard let v = Int(s.dropFirst(), radix: 16) else { return }; let red = v >> 16 & 255, green = v >> 8 & 255, blue = v & 255
            darkBar = red * 3 + green * 6 + blue < 1500; web.backgroundColor = UIColor(red: CGFloat(red) / 255, green: CGFloat(green) / 255, blue: CGFloat(blue) / 255, alpha: 1); setNeedsStatusBarAppearanceUpdate()
        case "save":
            guard a.count > 1, let t = a[1] as? String else { return }; let f = FileManager.default.temporaryDirectory.appendingPathComponent((s as NSString).lastPathComponent)
            guard (try? t.write(to: f, atomically: true, encoding: .utf8)) != nil else { return }
            let v = UIActivityViewController(activityItems: [f], applicationActivities: nil); v.popoverPresentationController?.sourceView = view; v.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1); present(v, animated: true)
        default: break
        }
    }

    /// iOS may take the page's process away to free memory; without this the screen stays empty.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { loaded = false; w.load(URLRequest(url: URL(string: "mala://app/index.html")!)) }

    // MARK: files
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        guard let u = t.request.url else { return }; let types = ["html": "text/html", "js": "text/javascript", "webp": "image/webp", "svg": "image/svg+xml", "jpg": "image/jpeg", "woff2": "font/woff2", "mp3": "audio/mpeg"]
        let root = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL, f = root.appendingPathComponent(u.path).standardizedFileURL
        guard f.path.hasPrefix(root.path + "/"), let d = try? Data(contentsOf: f) else { t.didFailWithError(URLError(.fileDoesNotExist)); return }
        t.didReceive(HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": types[f.pathExtension] ?? "application/octet-stream", "Content-Length": "\(d.count)"])!); t.didReceive(d); t.didFinish()
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
    func webView(_ w: WKWebView, decidePolicyFor n: WKNavigationAction, decisionHandler d: @escaping (WKNavigationActionPolicy) -> Void) {
        let u = n.request.url, own = ["mala", "about", "blob"].contains(u?.scheme ?? "")
        if !own, n.navigationType == .linkActivated, u?.scheme == "https", let u = u { UIApplication.shared.open(u) }   // the source of a picture, in the phone's own browser
        d(own ? .allow : .cancel)
    }
}
