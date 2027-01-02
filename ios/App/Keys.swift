import AVFoundation
import MediaPlayer
import UIKit

/// Volume keys, lock-screen controls and the background sound.
/// iOS has no key event for volume: each press moves the output volume, which is read as a bead and then put back.
/// App Review may object to this (guidelines 2.5.4 and 2.5.9; see docs/research/platform.md). `countWhenLocked` turns the locked part off for a store build.
final class Keys: NSObject {
    static let countWhenLocked = true
    /// Direction and the moment of the press in ms. The moment is taken before waiting for the main thread, so that a busy phone does not mistake two presses for one.
    var onKey: ((Int, Int64) -> Void)?
    static var now: Int64 { Int64(Date().timeIntervalSince1970 * 1000) }
    private let session = AVAudioSession.sharedInstance()
    private let volumeView = MPVolumeView(frame: CGRect(x: -2000, y: -2000, width: 1, height: 1))
    private var watch: NSKeyValueObservation?, base: Float = 0.5, seen: Float = 0.5, original: Float?
    private var player: AVAudioPlayer?, playing = ""
    private(set) var on = false

    func attach(to v: UIView) {
        v.addSubview(volumeView)
        // After a phone call the sound must start again, or iOS puts the locked app to sleep.
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
            guard let s = self, let t = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt, t == AVAudioSession.InterruptionType.ended.rawValue else { return }
            if s.on || s.player != nil { try? s.session.setActive(true) }; s.player?.play()
        }
    }

    /// While the microphone is open the session must also record. The change moves the volume the phone reports, which is no press: the keys rest meanwhile.
    private var recording = false
    private func category(_ mix: Bool) throws { try session.setCategory(recording ? .playAndRecord : .playback, options: recording ? [.mixWithOthers, .defaultToSpeaker, .allowBluetoothA2DP] : mix ? [.mixWithOthers] : []) }
    func record(_ yes: Bool) {
        guard yes != recording else { return }; let was = on; if was { stop() }; recording = yes; try? category(playing.isEmpty); try? session.setActive(true); player?.play(); soften(false); if was { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.start() } }
    }

    func start() {
        guard !on else { return }; on = true
        do { try category(true); try session.setActive(true) } catch { on = false; return }
        original = session.outputVolume; base = min(0.9375, max(0.0625, session.outputVolume)); seen = session.outputVolume; put(base)
        watch = session.observe(\.outputVolume, options: [.new]) { [weak self] _, c in let t = Keys.now; DispatchQueue.main.async { if let v = c.newValue { self?.changed(v, t) } } }
    }
    func stop() {
        guard on else { return }; on = false; watch = nil; if let o = original { put(o) }; original = nil
        if player == nil && !recording { try? session.setActive(false, options: .notifyOthersOnDeactivation) }
    }
    private func changed(_ v: Float, _ t: Int64) {
        let prev = seen; seen = v
        guard abs(v - base) > abs(prev - base) + 0.001 else { return }        // a step towards the resting level is our own reset
        onKey?(v > prev ? 1 : -1, t); put(base)
    }
    private func put(_ v: Float) { DispatchQueue.main.async { if let s = self.volumeView.subviews.compactMap({ $0 as? UISlider }).first { s.setValue(v, animated: false); s.sendActions(for: .valueChanged) } } }

    func ambient(_ name: String) {
        guard name != playing else { return }; playing = name; player?.stop(); player = nil
        guard !name.isEmpty else { return }; play(name, volume: recording ? 0.12 : 0.5)
    }
    /// The tanpura gives way while the guide speaks.
    func soften(_ on: Bool) { if !playing.isEmpty { player?.setVolume(on || recording ? 0.12 : 0.5, fadeDuration: 0.2) } }
    /// iOS suspends an app that makes no sound, so a locked phone needs something playing. Uses the chosen sound, or silence.
    func keepAwake(_ yes: Bool) {
        if yes { if player == nil { play("rain", volume: 0) } } else if playing.isEmpty { player?.stop(); player = nil }
    }
    private func play(_ name: String, volume: Float) {
        guard let u = Bundle.main.url(forResource: name, withExtension: "mp3", subdirectory: "www/audio") else { return }
        try? category(volume == 0); try? session.setActive(true)
        player = try? AVAudioPlayer(contentsOf: u); player?.numberOfLoops = -1; player?.volume = volume; player?.play()
    }
    /// Earphone and lock-screen buttons: an approved way to count without looking.
    func remote(_ go: @escaping (Int) -> Void) {
        let c = MPRemoteCommandCenter.shared()
        c.nextTrackCommand.addTarget { _ in go(1); return .success }; c.previousTrackCommand.addTarget { _ in go(-1); return .success }
        c.togglePlayPauseCommand.addTarget { _ in go(1); return .success }
    }
    func show(_ c: Counter?) {
        guard let c = c else { MPNowPlayingInfoCenter.default().nowPlayingInfo = nil; return }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [MPMediaItemPropertyTitle: "\(c.pos) / \(c.n)", MPMediaItemPropertyArtist: c.name]
    }
}
