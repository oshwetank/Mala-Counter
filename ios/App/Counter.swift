import Foundation

/// The counting rules of web/src/engine.ts, reduced to what is needed while the page is asleep. Twin of Counter.java.
final class Counter {
    enum Result { case none, bead, mark, round, back }
    static let bounce: Int64 = 140
    let id: String, name: String, n: Int, marks: [Int], swap: Int, vibrate: Bool
    private(set) var pos: Int, today: Int, journal: [String] = []
    private var last: Int64 = 0, heard: Int64 = 0, day: Int64 = -1
    /// Beads of earlier locks that the page has not confirmed yet; written out again with every press.
    var carry = ""
    var all: String { (carry.isEmpty ? "" : carry + ";") + id + "|" + journal.joined(separator: ",") }

    init(id: String, name: String, n: Int, pos: Int, today: Int, marks: [Int], swap: Bool, vibrate: Bool) {
        self.id = id; self.name = name; self.n = max(1, n); self.pos = pos; self.today = today; self.marks = marks; self.swap = swap ? -1 : 1; self.vibrate = vibrate
    }
    convenience init?(json: String) {
        guard let d = json.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any], let id = o["id"] as? String, let n = o["n"] as? Int, let p = o["p"] as? Int, let t = o["today"] as? Int else { return nil }
        self.init(id: id, name: o["name"] as? String ?? "", n: n, pos: p, today: t, marks: o["marks"] as? [Int] ?? [], swap: o["swap"] as? Int == 1, vibrate: o["vib"] as? Int == 1)
        if let j = o["jr"] as? NSNumber, let a = o["at"] as? NSNumber { since(j.int64Value, at: a.int64Value) }
    }
    /// stamp: the newest press the page knows; ours must be later even if the clock was set back. at: when `today` was true.
    func since(_ stamp: Int64, at: Int64) { last = stamp; day = Counter.dayOf(at) }
    private static func dayOf(_ ms: Int64) -> Int64 { (ms + Int64(TimeZone.current.secondsFromGMT(for: Date(timeIntervalSince1970: Double(ms) / 1000))) * 1000) / 86_400_000 }
    /// dir: +1 volume up, -1 volume down, as pressed. A held key keeps "bouncing", so it counts once.
    func press(_ dir: Int, at now: Int64) -> Result { let gap = now - heard; heard = now; return gap >= 0 && gap < Counter.bounce ? .none : count(dir * swap, at: now) }
    func count(_ d: Int, at time: Int64) -> Result {
        let now = max(time, last + 1)
        if day >= 0 && Counter.dayOf(now) != day { day = Counter.dayOf(now); today = 0 }          // past midnight; undo never reaches into yesterday
        if d == 0 || (d < 0 && today <= 0) { return .none }
        last = now; today += d; journal.append("\(now):\(d > 0 ? "+" : "-")")
        if d < 0 { pos = pos == 0 ? n - 1 : pos - 1; return .back }
        pos += 1; if pos >= n { pos = 0; return .round }
        return marks.contains(pos) ? .mark : .bead
    }
}
