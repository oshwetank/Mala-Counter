import CoreLocation
import CoreMotion
import UIKit

/// Which way the top of the screen looks, and roughly where the phone is. Both only while the page asks; nothing leaves the phone.
/// The rules are the same as in Sense.java; why it is done so: docs/research/compass.md
final class Sense: NSObject, CLLocationManagerDelegate {
    private let motion = CMMotionManager(), place = CLLocationManager(), js: (String) -> Void, view: () -> UIView?
    private var wanted = false, on = false, asking = false, standing = false, off = 0.0

    init(view: @escaping () -> UIView?, js: @escaping (String) -> Void) { self.view = view; self.js = js; super.init(); place.delegate = self; place.desiredAccuracy = kCLLocationAccuracyThreeKilometers; place.headingFilter = kCLHeadingFilterNone }

    // MARK: the compass
    func want(_ w: Bool) { wanted = w; run(w) }
    /// The sensors rest whenever the app is not in front.
    func front(_ yes: Bool) { run(yes && wanted) }
    private func run(_ go: Bool) {
        guard go != on else { return }
        guard go else { on = false; motion.stopDeviceMotionUpdates(); place.stopUpdatingHeading(); return }
        guard motion.isDeviceMotionAvailable, CMMotionManager.availableAttitudeReferenceFrames().contains(.xMagneticNorthZVertical) else { return }
        on = true; off = 0; motion.deviceMotionUpdateInterval = 0.08
        if CLLocationManager.headingAvailable() { place.startUpdatingHeading() }          // only for "how far it may be off"; the magnetic heading needs no permission
        motion.startDeviceMotionUpdates(using: .xMagneticNorthZVertical, to: .main) { [weak self] d, _ in self?.moved(d) }
    }
    private func moved(_ d: CMDeviceMotion?) {
        guard on, let d = d else { return }; let a = d.attitude.rotationMatrix
        // Apple's rows are the axes of the phone in "north, west, up"; here: east, north, up of each axis of the phone
        let m = [-a.m12, -a.m22, -a.m32, a.m11, a.m21, a.m31, a.m13, a.m23, a.m33], turn: Int
        switch view()?.window?.windowScene?.interfaceOrientation { case .landscapeRight?: turn = 1; case .portraitUpsideDown?: turn = 2; case .landscapeLeft?: turn = 3; default: turn = 0 }
        let h = Sense.heading(m, turn, standing); standing = Sense.steep(m, turn) > (standing ? 0.6 : 0.75)
        let bad = off < 0 || d.magneticField.accuracy == .uncalibrated || d.magneticField.accuracy == .low
        js(String(format: "window.MalaHead&&MalaHead(%.1f,%.0f,%d)", locale: Locale(identifier: "en_US_POSIX"), h, max(0, off), bad ? 1 : 0))
    }
    func locationManager(_ m: CLLocationManager, didUpdateHeading h: CLHeading) { off = h.headingAccuracy }
    /// How steeply the top edge of the screen points up: 0 lying, 1 standing. `turn` counts quarter turns of the phone to the left.
    static func steep(_ m: [Double], _ turn: Int) -> Double { abs(m[turn % 2 == 0 ? 7 : 6]) }
    /// Magnetic heading. Lying: where the top edge of the screen points. Standing: where the back of the phone looks, as the person does.
    static func heading(_ m: [Double], _ turn: Int, _ standing: Bool) -> Double {
        let c = turn % 2 == 0 ? 1 : 0, s = turn < 2 ? 1.0 : -1.0, e = standing ? -m[2] : s * m[c], n = standing ? -m[5] : s * m[3 + c]
        return (atan2(e, n) * 180 / .pi + 360).truncatingRemainder(dividingBy: 360)
    }

    // MARK: the place. Roughly is enough: a few kilometres change a direction by a fraction of a degree
    func locate() {
        asking = true
        switch place.authorizationStatus { case .notDetermined: place.requestWhenInUseAuthorization(); case .authorizedWhenInUse, .authorizedAlways: place.requestLocation(); default: answer(nil) }
    }
    func locationManagerDidChangeAuthorization(_ m: CLLocationManager) { if asking && m.authorizationStatus != .notDetermined { locate() } }
    func locationManager(_ m: CLLocationManager, didUpdateLocations l: [CLLocation]) { answer(l.last) }
    func locationManager(_ m: CLLocationManager, didFailWithError e: Error) { answer(m.location) }
    private func answer(_ l: CLLocation?) {
        guard asking else { return }; asking = false
        js(l.map { String(format: "window.MalaPlace&&MalaPlace(%.3f,%.3f)", locale: Locale(identifier: "en_US_POSIX"), $0.coordinate.latitude, $0.coordinate.longitude) } ?? "window.MalaPlace&&MalaPlace(NaN,NaN)")
    }
}
