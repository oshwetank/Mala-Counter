import XCTest
@testable import Mala

final class CounterTests: XCTestCase {
    func make(_ n: Int, _ p: Int = 0, _ t: Int = 0, _ m: [Int] = [], swap: Bool = false) -> Counter { Counter(id: "x", name: "", n: n, pos: p, today: t, marks: m, swap: swap, vibrate: true) }
    func testRoundAndBack() { let c = make(3); XCTAssertEqual(c.press(1, at: 1500), .bead); XCTAssertEqual(c.press(1, at: 2000), .bead); XCTAssertEqual(c.press(1, at: 2500), .round); XCTAssertEqual(c.press(-1, at: 3000), .back); XCTAssertEqual(c.pos, 2); XCTAssertEqual(c.journal, ["1500:+", "2000:+", "2500:+", "3000:-"]) }
    func testNeverBelowToday() { XCTAssertEqual(make(108, 5).press(-1, at: 1000), .none) }
    func testHeldKeyCountsOnce() { let c = make(108); for i in 0..<40 { _ = c.press(1, at: 1000 + Int64(i) * 50) }; XCTAssertEqual(c.today, 1) }
    func testMarkAndSwap() { XCTAssertEqual(make(100, 32, 32, [33], swap: true).press(-1, at: 1000), .mark) }
    func testPageIsBundled() { XCTAssertNotNil(Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www")); XCTAssertNotNil(Bundle.main.url(forResource: "rain", withExtension: "mp3", subdirectory: "www/audio")) }
}
