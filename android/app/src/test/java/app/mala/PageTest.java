package app.mala;
import static org.junit.Assert.*;
import android.view.ViewGroup; import android.webkit.WebView;
import java.lang.reflect.Method;
import org.junit.Test; import org.junit.runner.RunWith; import org.robolectric.*; import org.robolectric.android.controller.ActivityController; import org.robolectric.annotation.Config;
@RunWith(RobolectricTestRunner.class) @Config(sdk = 34)
public class PageTest {
    static WebView web(MainActivity a) { ViewGroup g = a.findViewById(android.R.id.content); return (WebView) g.getChildAt(0); }
    static Object call(MainActivity a, String fn, Object... args) throws Exception {
        Object b = Shadows.shadowOf(web(a)).getJavascriptInterface("MalaNative");
        for (Method m : b.getClass().getDeclaredMethods()) if (m.getName().equals(fn)) { m.setAccessible(true); return m.invoke(b, args); }
        throw new AssertionError(fn);
    }
    @Test public void secondCopyComesBackAsWritten() throws Exception {
        MainActivity a = Robolectric.setupActivity(MainActivity.class);
        call(a, "keep", "p.x1", "{\"t\":\"\u0950\n|;\"}", "5"); call(a, "keep", "p.x1", "{\"t\":\"\u0950 2\"}", "6"); call(a, "keep", "s", "{}", "7"); call(a, "drop", "s");
        assertEquals("{\"p.x1\":[6,\"{\\\"t\\\":\\\"\u0950 2\\\"}\"]}", call(a, "kept"));
        for (String bad : new String[]{"../x", "a/b", ".."}) try { call(a, "keep", bad, "v", "1"); fail(bad); } catch (java.lang.reflect.InvocationTargetException e) { /* refused */ }
    }
    /** The system took the page's process while the phone was locked: the app must live on and show a page again. */
    @Test public void lostPageIsRebuiltOnReturn() {
        ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup(); MainActivity a = c.get(); WebView w = web(a);
        c.pause().stop(); assertTrue(Shadows.shadowOf(w).getWebViewClient().onRenderProcessGone(w, null)); assertNull(web(a));
        a.onBackPressed(); MainActivity.key(1); c.restart().start().resume(); Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
        assertNotNull(web(c.get())); assertNotSame(w, web(c.get()));
    }
    /** Leaving while the service is still on its way must not stop it from outside: that crashes the app. */
    @Test public void awayIsASpokenWord() throws Exception {
        ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup(); MainActivity a = c.get(); org.robolectric.shadows.ShadowApplication s = Shadows.shadowOf(a.getApplication());
        call(a, "test", "1"); Shadows.shadowOf(android.os.Looper.getMainLooper()).idle(); c.pause(); assertEquals(CountService.ON, s.getNextStartedService().getAction()); c.stop(); assertEquals(CountService.AWAY, s.getNextStartedService().getAction()); assertNull(s.getNextStoppedService());
        CountService.testing = CountService.asked = false;
    }
    @Test public void pocketModeDimsAndWakes() throws Exception {
        MainActivity a = Robolectric.setupActivity(MainActivity.class); call(a, "awake", "1"); Shadows.shadowOf(android.os.Looper.getMainLooper()).idle(); assertEquals(.01f, a.getWindow().getAttributes().screenBrightness, 0f);
        call(a, "awake", ""); call(a, "bar", "#fff6e6"); Shadows.shadowOf(android.os.Looper.getMainLooper()).idle(); assertEquals(-1f, a.getWindow().getAttributes().screenBrightness, 0f); assertEquals(0xfffff6e6, a.getWindow().getStatusBarColor());
    }
}
