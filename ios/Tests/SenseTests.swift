import XCTest
@testable import Mala

/// The same cases as SenseTest.java: the two must agree.
final class SenseTests: XCTestCase {
    /// Columns are the phone's right, top and screen side, each as east, north, up.
    func m(_ x: [Double], _ y: [Double], _ z: [Double]) -> [Double] { [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]] }
    func testLying() { let f = m([0, -1, 0], [1, 0, 0], [0, 0, 1]); for (t, h) in [(0, 90.0), (1, 180), (2, 270), (3, 0)] { XCTAssertEqual(Sense.heading(f, t, false), h, accuracy: 0.01) }; XCTAssertEqual(Sense.steep(f, 0), 0) }
    func testStanding() { let f = m([0, 1, 0], [0, 0, 1], [1, 0, 0]); XCTAssertEqual(Sense.steep(f, 0), 1); XCTAssertEqual(Sense.heading(f, 0, true), 270, accuracy: 0.01) }
}
