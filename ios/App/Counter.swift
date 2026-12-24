import Foundation

/// The counting rules of web/src/engine.ts, reduced to what is needed while the page is asleep. Twin of Counter.java.
final class Counter {
    enum Result { case none, bead, mark, round, back }
    static let bounce: Int64 = 140
    let id: String, name: String, n: Int, marks: [Int], swap: Int, vibrate: Bool
    private(set) var pos: Int, today: Int, journal: [String] = []
    private var last: Int64 = 0, heard: Int64 = 0

    init(id: String, name: String, n: Int, pos: Int, today: Int, marks: [Int], swap: Bool, vibrate: Bool) {
        self.id = id; self.name = name; self.n = max(1, n); self.pos = pos; self.today = today; self.marks = marks; self.swap = swap ? -1 : 1; self.vibrate = vibrate
    }
    convenience init?(json: String) {
        guard let d = json.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any], let id = o["id"] as? String, let n = o["n"] as? Int, let p = o["p"] as? Int, let t = o["today"] as? Int else { return nil }
        self.init(id: id, name: o["name"] as? String ?? "", n: n, pos: p, today: t, marks: o["marks"] as? [Int] ?? [], swap: o["swap"] as? Int == 1, vibrate: o["vib"] as? Int == 1)
    }
    /// dir: +1 volume up, -1 volume down, as pressed. A held key keeps "bouncing", so it counts once.
    func press(_ dir: Int, at now: Int64) -> Result { let gap = now - heard; heard = now; return gap >= 0 && gap < Counter.bounce ? .none : count(dir * swap, at: now) }
    func count(_ d: Int, at time: Int64) -> Result {
        if d == 0 || (d < 0 && today <= 0) { return .none }
        let now = max(time, last + 1); last = now; today += d; journal.append("\(now):\(d > 0 ? "+" : "-")")
        if d < 0 { pos = pos == 0 ? n - 1 : pos - 1; return .back }
        pos += 1; if pos >= n { pos = 0; return .round }
        return marks.contains(pos) ? .mark : .bead
    }
}
