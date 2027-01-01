package app.mala;
import static org.junit.Assert.*;
import android.Manifest; import android.content.Context; import android.location.Location; import android.location.LocationManager;
import java.util.ArrayList; import java.util.List;
import org.junit.Test; import org.junit.runner.RunWith; import org.robolectric.*; import org.robolectric.annotation.Config;
/** The direction cases are the same as in SenseTests.swift: the two must agree. */
@RunWith(RobolectricTestRunner.class) @Config(sdk = {23, 34})
public class SenseTest {
    /** Columns are the phone's right, top and screen side, each as east, north, up. */
    static float[] m(float[] x, float[] y, float[] z) { return new float[]{x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]}; }
    static float[] v(float a, float b, float c) { return new float[]{a, b, c}; }
    @Test public void lying() { float[] f = m(v(0, -1, 0), v(1, 0, 0), v(0, 0, 1)); float[] h = {90, 180, 270, 0}; for (int t = 0; t < 4; t++) assertEquals(h[t], Sense.heading(f, t, false), .01f); assertEquals(0, Sense.steep(f, 0), 0f); }
    @Test public void standing() { float[] f = m(v(0, 1, 0), v(0, 0, 1), v(1, 0, 0)); assertEquals(1, Sense.steep(f, 0), 0f); assertEquals(270, Sense.heading(f, 0, true), .01f); }
    @Test public void refusedPlaceIsAnswered() { List<String> js = new ArrayList<>(); new Sense(Robolectric.setupActivity(MainActivity.class), js::add).allowed(new int[]{-1}); assertEquals("window.MalaPlace&&MalaPlace(NaN,NaN)", js.get(0)); }
    @Test public void knownPlaceIsGivenRoughly() {
        MainActivity a = Robolectric.setupActivity(MainActivity.class); Shadows.shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.ACCESS_COARSE_LOCATION); List<String> js = new ArrayList<>();
        Location l = new Location("network"); l.setLatitude(19.07612); l.setLongitude(72.87766); l.setTime(System.currentTimeMillis()); Shadows.shadowOf((LocationManager) a.getSystemService(Context.LOCATION_SERVICE)).setLastKnownLocation("network", l);
        new Sense(a, js::add).locate(); assertEquals("window.MalaPlace&&MalaPlace(19.076,72.878)", js.get(0));
    }
}
