package app.mala;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.SystemClock;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** One full-screen page, served from inside the APK. Everything visible lives in web/; this class only lends it hardware. */
public class MainActivity extends Activity {
    static final String HOST = "mala.invalid";                                // reserved name: can never reach a real server
    static boolean visible; static long lastSeen; static String ambient = "";
    private static MainActivity self;
    private WebView web; private ValueCallback<Uri[]> picker; private String saving; private boolean volume, lock, loaded, here;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); self = this;
        web = new WebView(this); web.setBackgroundColor(Color.rgb(0x5a, 0x24, 0x13)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); setContentView(web);
        if (Build.VERSION.SDK_INT >= 30) web.setOnApplyWindowInsetsListener((v, in) -> { android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(0, 0, 0, 0); android.view.ViewGroup.MarginLayoutParams p = (android.view.ViewGroup.MarginLayoutParams) v.getLayoutParams(); p.setMargins(s.left, s.top, s.right, s.bottom); v.setLayoutParams(p); return WindowInsets.CONSUMED; });
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "MalaNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
            /** The system may take the page's process away to free memory, most likely while the phone is locked. Unanswered, that would kill the count as well. */
            @android.annotation.TargetApi(26) @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                if (v != web) return true; web = null; loaded = false; android.view.ViewGroup g = (android.view.ViewGroup) v.getParent(); if (g != null) g.removeView(v); v.destroy();
                if (visible) recreate(); return true;                          // otherwise onResume builds a new page
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !HOST.equals(Uri.parse(u).getHost()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picker != null) picker.onReceiveValue(null); picker = cb; String[] t = p.getAcceptTypes(); boolean img = t != null && t.length > 0 && t[0].startsWith("image");
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img ? "image/*" : "*/*"), 1); } catch (RuntimeException e) { picker = null; return false; }
                return true;
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse serve(Uri u) {
        String p = u.getPath() == null ? "" : u.getPath(); String e = p.substring(p.lastIndexOf('.') + 1);
        String type = e.equals("html") ? "text/html" : e.equals("js") ? "text/javascript" : e.equals("webp") ? "image/webp" : e.equals("jpg") ? "image/jpeg" : e.equals("woff2") ? "font/woff2" : e.equals("mp3") ? "audio/mpeg" : "application/octet-stream";
        if (HOST.equals(u.getHost()) && !p.contains("..")) try { return new WebResourceResponse(type, "utf-8", getAssets().open("www" + p)); } catch (IOException x) { /* 404 below */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void js(String code) { if (web != null) web.evaluateJavascript(code, null); }
    /** Sends a hardware press to the page (which owns the count whenever it is on screen). */
    static void key(int d) { if (self != null) self.runOnUiThread(() -> self.js("MalaKey(" + d + ")")); }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode(); boolean up = k == KeyEvent.KEYCODE_VOLUME_UP;
        if ((up || k == KeyEvent.KEYCODE_VOLUME_DOWN) && volume && loaded && here) { if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) key(up ? 1 : -1); return true; }
        return super.dispatchKeyEvent(e);
    }
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { if (web == null) moveTaskToBack(true); else web.evaluateJavascript("MalaBack()", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }

    @Override protected void onResume() {
        super.onResume(); visible = true; if (web == null) { web = new WebView(this); recreate(); return; } web.onResume();
        if (CountService.running || !ambient.isEmpty()) { Intent i = new Intent(this, CountService.class); if (ambient.isEmpty()) stopService(i); else CountService.start(this, CountService.AMBIENT); }
        hand();
    }
    @Override protected void onPause() {
        lastSeen = SystemClock.elapsedRealtime();
        // Must start while we still count as visible (Android 12+). The service listens only once the screen is really off.
        if (lock && volume && CountService.counter != null && !isChangingConfigurations()) CountService.start(this, CountService.ON);
        super.onPause();
    }
    @Override protected void onStop() {
        visible = false; lastSeen = SystemClock.elapsedRealtime(); boolean lit = ((PowerManager) getSystemService(POWER_SERVICE)).isInteractive();
        if (lit && ambient.isEmpty()) stopService(new Intent(this, CountService.class));   // the user went to another app
        super.onStop();
    }
    @Override protected void onDestroy() { if (self == this) self = null; if (web != null) web.destroy(); super.onDestroy(); }

    /** Gives the page what was counted in the dark; it is forgotten here only after the page confirms. */
    private void hand() {
        if (!loaded || web == null) return; final String j = CountService.prefs(this).getString("j", ""); StringBuilder c = new StringBuilder();
        for (String one : j.split(";")) { int i = one.indexOf('|'); if (i > 0) c.append(c.length() > 0 ? "&&" : "").append("MalaJournal(").append(JSONObject.quote(one.substring(0, i))).append(',').append(JSONObject.quote(one.substring(i + 1))).append(')'); }
        if (c.length() > 0) web.evaluateJavascript(c.toString(), r -> { if ("true".equals(r) && j.equals(CountService.prefs(this).getString("j", ""))) { CountService.prefs(this).edit().remove("j").commit(); if (CountService.counter != null) CountService.counter.carry = ""; } });
    }

    @Override protected void onActivityResult(int code, int res, Intent d) {
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (code == 1 && picker != null) { picker.onReceiveValue(u == null ? null : new Uri[]{u}); picker = null; }
        if (code == 2 && u != null && saving != null) { try (OutputStream o = getContentResolver().openOutputStream(u)) { if (o != null) o.write(saving.getBytes("UTF-8")); } catch (IOException e) { android.widget.Toast.makeText(this, "✕", android.widget.Toast.LENGTH_SHORT).show(); } saving = null; }
    }

    private final class Bridge {
        @JavascriptInterface public void ready() { runOnUiThread(() -> { loaded = true; hand(); }); }
        @JavascriptInterface public void session(String s) {
            Counter c = null; boolean v = false, l = false, k = false;
            if (!s.isEmpty()) try {
                JSONObject o = new JSONObject(s); JSONArray m = o.getJSONArray("marks"); int[] marks = new int[m.length()]; for (int i = 0; i < marks.length; i++) marks[i] = m.getInt(i);
                c = new Counter(o.getString("id"), o.getString("name"), o.getString("sub"), o.getInt("n"), o.getInt("p"), o.getInt("today"), marks, o.getInt("swap") == 1, o.getInt("vib") == 1); v = o.getInt("vol") == 1; l = o.getInt("lock") == 1; k = o.getInt("here") == 1; c.since(o.getLong("jr"), o.getLong("at")); c.carry = CountService.prefs(MainActivity.this).getString("j", "");
            } catch (JSONException e) { c = null; }
            final Counter fc = c; final boolean fv = v, fl = l, fk = k; runOnUiThread(() -> { if (visible) CountService.counter = fc; volume = fv; lock = fl; here = fk; });
        }
        @JavascriptInterface public void buzz(String p) { String[] a = p.split(","); long[] w = new long[a.length]; for (int i = 0; i < w.length; i++) w[i] = Math.min(1000, Long.parseLong(a[i])); CountService.buzz(MainActivity.this, w); }
        @JavascriptInterface public void ambient(String n) { runOnUiThread(() -> { ambient = n.matches("[a-z]*") ? n : ""; if (!ambient.isEmpty() || CountService.running) CountService.start(MainActivity.this, CountService.AMBIENT); }); }
        /* The page's own store reaches the disk up to a minute late. These files are there as soon as the call returns, whatever happens to the process. */
        private java.io.File file(String k) { if (!k.matches("[\\w.-]{1,70}") || k.startsWith("..")) throw new IllegalArgumentException(); return new java.io.File(getDir("keep", MODE_PRIVATE), k); }
        @JavascriptInterface public void keep(String k, String v, String seq) {
            java.io.File f = file(k), n = new java.io.File(f.getPath() + "~");
            try (OutputStream o = new java.io.FileOutputStream(n)) { o.write((seq + "\n" + v).getBytes("UTF-8")); } catch (IOException e) { n.delete(); return; }
            if (!n.renameTo(f)) n.delete();
        }
        @JavascriptInterface public void drop(String k) { file(k).delete(); }
        @JavascriptInterface public String kept() {
            JSONObject all = new JSONObject(); java.io.File[] fs = getDir("keep", MODE_PRIVATE).listFiles();
            if (fs != null) for (java.io.File f : fs) if (!f.getName().endsWith("~")) try (java.io.DataInputStream in = new java.io.DataInputStream(new java.io.FileInputStream(f))) {
                byte[] b = new byte[(int) f.length()]; in.readFully(b); String s = new String(b, "UTF-8"); int i = s.indexOf('\n'); all.put(f.getName(), new JSONArray().put(Long.parseLong(s.substring(0, i))).put(s.substring(i + 1)));
            } catch (IOException | JSONException | RuntimeException e) { /* a damaged file is left out; the page has its own copy */ }
            return all.toString();
        }
        @JavascriptInterface public void awake(String on) { runOnUiThread(() -> { int f = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON; if (on.isEmpty()) getWindow().clearFlags(f); else getWindow().addFlags(f); }); }
        @JavascriptInterface public void background() { runOnUiThread(() -> { try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (RuntimeException e) { /* no such page */ } }); }
        @JavascriptInterface public void save(String name, String text) { runOnUiThread(() -> { saving = text; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 2); } catch (RuntimeException e) { saving = null; } }); }
    }
}
