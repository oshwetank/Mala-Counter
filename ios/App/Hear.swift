import AVFoundation
import Foundation

/// The microphone for counting by voice, and for recordings of one's own. It runs only between a touch of the person and the next one,
/// and only while the mala is in sight or the phone is locked. Each piece of sound goes through the ear (ear/ear.c) and is gone.
final class Hear: NSObject, AVAudioRecorderDelegate {
    struct Part { var upto: Int; var ways: [([UInt8], [UInt8])] }
    /// Mantras completed, loudness, the sounds as letters. On the main thread, ten times a second.
    var heard: ((Int, Float, String) -> Void)?, failed: (() -> Void)?, recorded: ((Bool) -> Void)?
    private let keys: Keys, work = DispatchQueue(label: "ear", qos: .userInteractive)
    private var engine: AVAudioEngine?, parts: [Part] = [], bead = 0, at = -1, loaded = false, tell = 0, recorder: AVAudioRecorder?, target: URL?
    private(set) var on = false
    init(keys: Keys) { self.keys = keys }

    static func read(_ json: String) -> [Part]? {
        guard let a = json.data(using: .utf8).flatMap({ try? JSONSerialization.jsonObject(with: $0) }) as? [[String: Any]] else { return nil }
        let ids = { (s: String) in s.utf8.map { $0 &- 65 } }
        return a.map { o in Part(upto: Int(min(1e9, (o["u"] as? Double) ?? 1e9)), ways: (o["w"] as? [[String]] ?? []).filter { $0.count == 2 }.map { (ids($0[0]), ids($0[1])) }) }
    }
    private func permitted(_ go: @escaping (Bool) -> Void) { AVAudioSession.sharedInstance().requestRecordPermission { ok in DispatchQueue.main.async { go(ok) } } }

    func start(_ json: String, bead b: Int) {
        guard let p = Hear.read(json) else { failed?(); return }
        if on { work.async { self.parts = p; self.bead = b; self.at = -1 }; return }
        on = true; permitted { ok in guard self.on else { return }; if !ok || !self.open(p, b) { self.stop(); self.failed?() } }
    }
    func place(_ b: Int) { work.async { self.bead = b } }
    private func open(_ p: [Part], _ b: Int) -> Bool {
        if !loaded { guard let u = Bundle.main.url(forResource: "ear", withExtension: "bin", subdirectory: "www/ear"), let d = try? Data(contentsOf: u) else { return false }; loaded = d.withUnsafeBytes { ear_load($0.bindMemory(to: UInt8.self).baseAddress, Int32(d.count)) } == 1; if !loaded { return false } }
        keys.record(true); let e = AVAudioEngine(), i = e.inputNode, from = i.outputFormat(forBus: 0)
        guard from.sampleRate > 0, let to = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: 16000, channels: 1, interleaved: true), let c = AVAudioConverter(from: from, to: to) else { return false }
        work.async { self.parts = p; self.bead = b; self.at = -1; ear_reset() }
        i.installTap(onBus: 0, bufferSize: 2048, format: from) { [weak self] x, _ in
            guard let s = self, let y = AVAudioPCMBuffer(pcmFormat: to, frameCapacity: AVAudioFrameCount(Double(x.frameLength) * 16000 / from.sampleRate) + 64) else { return }
            var given = false; c.convert(to: y, error: nil) { _, st in if given { st.pointee = .noDataNow; return nil }; given = true; st.pointee = .haveData; return x }
            guard let q = y.int16ChannelData, y.frameLength > 0 else { return }; let a = Array(UnsafeBufferPointer(start: q[0], count: Int(y.frameLength))); s.work.async { s.feed(a) }
        }
        e.prepare(); do { try e.start() } catch { i.removeTap(onBus: 0); return false }; engine = e; return true
    }
    private func feed(_ a: [Int16]) {
        var k = 0; while k < parts.count - 1 && bead >= parts[k].upto { k += 1 }
        if k != at { at = k; ear_clear(); if k < parts.count { for (s, o) in parts[k].ways { _ = ear_add(s, o, Int32(s.count)) } } }
        let n = Int(a.withUnsafeBufferPointer { ear_hear($0.baseAddress, Int32(a.count)) }); bead += n; tell += a.count
        guard n > 0 || tell >= 1600 else { return }; var l = [UInt8](repeating: 0, count: 1024), s = ""
        if tell >= 1600 { tell = 0; let m = Int(ear_sounds(&l, 1024)); s = String(decoding: l[0..<m].map { $0 + 65 }, as: UTF8.self) }
        let v = ear_level(); DispatchQueue.main.async { if self.on { self.heard?(n, v, s) } }
    }
    func stop() { guard on else { return }; on = false; if let e = engine { e.inputNode.removeTap(onBus: 0); e.stop() }; engine = nil; if recorder == nil { keys.record(false) } }

    // MARK: recordings of one's own
    static func file(_ name: String) -> URL? {
        guard name.range(of: "^[A-Za-z0-9_-]{1,60}$", options: .regularExpression) != nil, let d = try? FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true).appendingPathComponent("own") else { return nil }
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true); return d.appendingPathComponent(name + ".m4a")
    }
    func rec(_ x: String) {
        if x == "off" { end(true); return }; let p = x.components(separatedBy: ":"); guard p.count == 2, let f = Hear.file(p[1]) else { recorded?(false); return }
        if p[0] == "del" { try? FileManager.default.removeItem(at: f); return }
        stop(); permitted { ok in
            guard ok else { self.recorded?(false); return }; self.keys.record(true); let tmp = f.deletingPathExtension().appendingPathExtension("part.m4a")
            self.recorder = try? AVAudioRecorder(url: tmp, settings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 64000]); self.target = f
            if self.recorder?.record() != true { self.recorder = nil; self.keys.record(false); self.recorded?(false) }
        }
    }
    /// The old recording stays until the new one is whole.
    func end(_ keep: Bool) {
        guard let r = recorder, let f = target else { if keep { recorded?(false) }; return }; let long = r.currentTime > 0.3, u = r.url; r.stop(); recorder = nil; keys.record(false); var ok = keep && long
        if ok { try? FileManager.default.removeItem(at: f); do { try FileManager.default.moveItem(at: u, to: f) } catch { ok = false } }; if !ok { try? FileManager.default.removeItem(at: u) }; recorded?(ok)
    }
}
