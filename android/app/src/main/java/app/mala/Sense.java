package app.mala;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Which way the top of the screen looks, and roughly where the phone is. Both only while the page asks; nothing leaves the phone. Why it is done so: docs/research/compass.md */
final class Sense implements SensorEventListener, LocationListener {
    interface Page { void js(String s); }
    static final int ASKED = 4;
    private final Activity at; private final Page page; private final SensorManager sensors; private final Handler hand = new Handler(Looper.getMainLooper());
    private final float[] r = new float[9], q = new float[4]; private float[] pull, field; private boolean wanted, on, waiting, upright; private int trust = SensorManager.SENSOR_STATUS_ACCURACY_HIGH; private long sent;
    private final Runnable tooLong = () -> { if (waiting) { LocationManager m = places(); answer(m == null ? null : last(m, Long.MAX_VALUE)); } };

    Sense(Activity a, Page p) { at = a; page = p; sensors = (SensorManager) a.getSystemService(Activity.SENSOR_SERVICE); }

    /* ---- the compass ---- */
    void want(boolean w) { wanted = w; run(w); }
    /** The sensors rest whenever the app is not in front. */
    void front(boolean yes) { run(yes && wanted); }
    private void run(boolean go) {
        if (go == on || sensors == null) return; on = go; if (!go) { sensors.unregisterListener(this); return; }
        Sensor mag = sensors.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD); if (mag == null) { on = false; return; }      // without it every "north" would be a guess
        Sensor one = sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR); if (one == null) one = sensors.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        pull = field = null; sensors.registerListener(this, mag, one == null ? SensorManager.SENSOR_DELAY_UI : SensorManager.SENSOR_DELAY_NORMAL);     // beside the fused sensor it only says how far it can be trusted
        if (one == null) one = sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER); if (one != null) sensors.registerListener(this, one, SensorManager.SENSOR_DELAY_UI);
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { if (s.getType() == Sensor.TYPE_MAGNETIC_FIELD) trust = a; }
    @Override public void onSensorChanged(SensorEvent e) {
        float err = 0; int t = e.sensor.getType();
        if (t == Sensor.TYPE_MAGNETIC_FIELD || t == Sensor.TYPE_ACCELEROMETER) {
            float[] o = t == Sensor.TYPE_MAGNETIC_FIELD ? field : pull; if (o == null) o = e.values.clone(); else for (int i = 0; i < 3; i++) o[i] += (e.values[i] - o[i]) * .2f;
            if (t == Sensor.TYPE_MAGNETIC_FIELD) { field = o; return; } pull = o; if (field == null || !SensorManager.getRotationMatrix(r, null, pull, field)) return;
        } else {
            if (e.values.length > 4 && e.values[4] > 0) err = (float) Math.toDegrees(e.values[4]);
            System.arraycopy(e.values, 0, q, 0, Math.min(4, e.values.length)); if (e.values.length < 4) q[3] = (float) Math.sqrt(Math.max(0, 1 - q[0] * q[0] - q[1] * q[1] - q[2] * q[2])); SensorManager.getRotationMatrixFromVector(r, q);      // old Samsung phones crash on the fifth value
        }
        long now = android.os.SystemClock.elapsedRealtime(); if (now - sent < 80) return; sent = now;
        boolean bad = trust == SensorManager.SENSOR_STATUS_UNRELIABLE || trust == SensorManager.SENSOR_STATUS_ACCURACY_LOW; @SuppressWarnings("deprecation") int turn = at.getWindowManager().getDefaultDisplay().getRotation();
        float h = heading(r, turn, upright); upright = steep(r, turn) > (upright ? .6f : .75f); page.js(String.format(Locale.ROOT, "window.MalaHead&&MalaHead(%.1f,%.0f,%d)", h, err, bad ? 1 : 0));
    }
    /** How steeply the top edge of the screen points up: 0 lying, 1 standing. `m` turns phone axes into east, north, up; `turn` = Surface.ROTATION_*. */
    static float steep(float[] m, int turn) { return Math.abs(m[turn % 2 == 0 ? 7 : 6]); }
    /** Magnetic heading. Lying: where the top edge of the screen points. Standing: where the back of the phone looks, as the person does. */
    static float heading(float[] m, int turn, boolean standing) {
        float e, n; if (standing) { e = -m[2]; n = -m[5]; } else { int c = turn % 2 == 0 ? 1 : 0, s = turn < 2 ? 1 : -1; e = s * m[c]; n = s * m[3 + c]; }
        return (float) ((Math.toDegrees(Math.atan2(e, n)) + 360) % 360);
    }

    /* ---- the place ---- roughly is enough: a few kilometres change a direction by a fraction of a degree */
    private static final String ROUGH = android.Manifest.permission.ACCESS_COARSE_LOCATION;
    private LocationManager places() { return (LocationManager) at.getSystemService(Activity.LOCATION_SERVICE); }
    void locate() { if (Build.VERSION.SDK_INT >= 23 && at.checkSelfPermission(ROUGH) != PackageManager.PERMISSION_GRANTED) at.requestPermissions(new String[]{ROUGH}, ASKED); else find(); }
    void allowed(int[] g) { if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) find(); else answer(null); }
    @SuppressLint("MissingPermission") private void find() {
        LocationManager m = places(); if (m == null) { answer(null); return; } Location l = last(m, 36e5); if (l != null) { answer(l); return; }
        List<String> from = new ArrayList<>(); if (Build.VERSION.SDK_INT >= 31) from.add(LocationManager.FUSED_PROVIDER); from.add(LocationManager.NETWORK_PROVIDER); from.add(LocationManager.GPS_PROVIDER);
        waiting = false; for (String p : from) try { if (m.isProviderEnabled(p)) { m.requestLocationUpdates(p, 0, 0, this, Looper.getMainLooper()); waiting = true; } } catch (RuntimeException e) { /* not on this phone, or not with the rough permission */ }
        if (waiting) { hand.removeCallbacks(tooLong); hand.postDelayed(tooLong, 15000); } else answer(last(m, Long.MAX_VALUE));
    }
    @SuppressLint("MissingPermission") private static Location last(LocationManager m, double age) {
        Location best = null; for (String p : m.getAllProviders()) try { Location l = m.getLastKnownLocation(p); if (l != null && System.currentTimeMillis() - l.getTime() < age && (best == null || l.getTime() > best.getTime())) best = l; } catch (RuntimeException e) { /* this one may not be asked */ }
        return best;
    }
    private void answer(Location l) {
        waiting = false; hand.removeCallbacks(tooLong); LocationManager m = places(); if (m != null) try { m.removeUpdates(this); } catch (RuntimeException e) { /* never asked */ }
        page.js(l == null ? "window.MalaPlace&&MalaPlace(NaN,NaN)" : String.format(Locale.ROOT, "window.MalaPlace&&MalaPlace(%.3f,%.3f)", l.getLatitude(), l.getLongitude()));
    }
    @Override public void onLocationChanged(Location l) { if (waiting) answer(l); }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }      // old Androids crash without these three
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }
}
