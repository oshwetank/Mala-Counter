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
    private Sense sense; private WebView web; private ValueCallback<Uri[]> picker; private String saving; private boolean volume, lock, loaded, here, pocket, left; private PowerManager.WakeLock near;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    /** The page was lost behind a locked screen in the middle of counting: the new one opens there again. */
    private static boolean counting;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); self = this; sense = new Sense(this, this::js);
        web = new WebView(this); web.setBackgroundColor(getResources().getColor(R.color.ground)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); setContentView(web);
        if (Build.VERSION.SDK_INT >= 36) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);   // Android 16 no longer calls onBackPressed
        if (Build.VERSION.SDK_INT >= 30) web.setOnApplyWindowInsetsListener((v, in) -> { android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(0, 0, 0, 0); android.view.ViewGroup.MarginLayoutParams p = (android.view.ViewGroup.MarginLayoutParams) v.getLayoutParams(); p.setMargins(s.left, s.top, s.right, s.bottom); v.setLayoutParams(p); return WindowInsets.CONSUMED; });
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "MalaNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
            /** The system may take the page's process away to free memory, most likely while the phone is locked. Unanswered, that would kill the count as well. */
            @android.annotation.TargetApi(26) @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                if (v != web) return true; String at = visible ? null : v.getUrl(); counting = at != null && at.endsWith("#japa"); web = null; loaded = false; android.view.ViewGroup g = (android.view.ViewGroup) v.getParent(); if (g != null) g.removeView(v); v.destroy();
                if (visible) recreate(); return true;                          // otherwise onResume builds a new page
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) {
                Uri x = Uri.parse(u); if (HOST.equals(x.getHost())) return false;
                // the source of a picture opens in the phone's own browser; this app has no network permission
                if ("https".equals(x.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, x)); } catch (RuntimeException e) { /* no browser */ }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picker != null) picker.onReceiveValue(null); picker = cb; String[] t = p.getAcceptTypes(); boolean img = t != null && t.length > 0 && t[0].startsWith("image");
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img ? "image/*" : "*/*"), 1); } catch (RuntimeException e) { picker = null; return false; }
                return true;
            }
        });
        web.loadUrl("https://" + HOST + "/index.html" + (counting ? "#japa" : "")); counting = false;
    }

    /* ---- the microphone: counting by voice and one's own recordings ---- docs/research/counting-by-voice.md. Asked for only after a touch that needs it. */
    private static final int MIC = 8; private Runnable asking; private android.media.MediaRecorder rec; private java.io.File recTo;
    private void withMic(Runnable go) {
        if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED) { go.run(); return; }
        asking = go; requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, MIC);
    }
    /** What the ear has heard. While the page is in sight the page counts; on a locked phone the service does. Static: the activity may have been rebuilt meanwhile. */
    private static final Voice.Out EAR = new Voice.Out() {
        @Override public void heard(int n, float level, String s) { if (visible && self != null && self.web != null && self.loaded) self.js("MalaEar(" + n + "," + level + "," + JSONObject.quote(s) + ")"); else if (n > 0 && self != null) CountService.spoken(self.getApplicationContext(), n); }
        @Override public void failed() { if (self != null) { self.js("MalaEarBad()"); CountService.tell(self, CountService.AMBIENT); } }
    };
    private void ear(String x) {
        if (x.isEmpty()) { Voice.stop(); CountService.soften(false); CountService.tell(this, CountService.AMBIENT); return; }
        if (x.charAt(0) == '@') { Voice.place(Integer.parseInt(x.substring(1))); return; }
        withMic(() -> { stopRec(false); Voice.start(this, x, CountService.counter == null ? 0 : CountService.counter.pos, EAR); if (Voice.now != null) { CountService.start(this, CountService.AMBIENT); CountService.soften(false); } });
    }
    private java.io.File own(String name) { if (!name.matches("[\\w-]{1,60}")) throw new IllegalArgumentException(); return new java.io.File(getDir("own", MODE_PRIVATE), name + ".m4a"); }
    @SuppressWarnings("deprecation") private void rec(String x) {
        if (x.startsWith("del:")) { own(x.substring(4)).delete(); return; } if (x.equals("off")) { stopRec(true); return; }
        final java.io.File f = own(x.substring(3)); withMic(() -> {
            stopRec(false); Voice.stop(); recTo = new java.io.File(f.getPath() + "~"); rec = new android.media.MediaRecorder();
            try { rec.setAudioSource(android.media.MediaRecorder.AudioSource.MIC); rec.setOutputFormat(android.media.MediaRecorder.OutputFormat.MPEG_4); rec.setAudioEncoder(android.media.MediaRecorder.AudioEncoder.AAC); rec.setAudioSamplingRate(44100); rec.setAudioEncodingBitRate(64000); rec.setOutputFile(recTo.getPath()); rec.prepare(); rec.start(); }
            catch (IOException | RuntimeException e) { Facts.put("recording", Facts.error(e)); rec.release(); rec = null; recTo.delete(); js("MalaRec(0)"); }
        });
    }
    /** Kept only when it was finished by a touch; the old recording stays until the new one is whole. */
    private void stopRec(boolean keep) {
        if (rec == null) { if (keep) js("MalaRec(0)"); return; } boolean ok = true; try { rec.stop(); } catch (RuntimeException e) { ok = false; /* nothing was recorded */ } rec.release(); rec = null;
        java.io.File to = new java.io.File(recTo.getPath().substring(0, recTo.getPath().length() - 1)); ok = ok && keep && recTo.length() > 500 && recTo.renameTo(to); if (!ok) recTo.delete(); js("MalaRec(" + (ok ? 1 : 0) + ")");
    }

    /* ---- the voice of the guide ---- docs/research/voice.md. It speaks only while the page is in front, and only with a voice of the asked language that is on the phone. */
    private android.speech.tts.TextToSpeech tts; private boolean ttsOk; private String[] ttsWait; private final android.media.AudioManager.OnAudioFocusChangeListener hush = f -> { };
    private void say(String tag, String text) {
        if (text.isEmpty()) { ttsWait = null; if (tts != null) { tts.stop(); hushed(); } return; } if (!visible) return;
        if (tts == null) {                                                     // started only when the guide first speaks: a phone that counts has no use for it
            ttsWait = new String[]{tag, text};
            tts = new android.speech.tts.TextToSpeech(getApplicationContext(), s -> runOnUiThread(() -> { ttsOk = s == android.speech.tts.TextToSpeech.SUCCESS; String[] w = ttsWait; ttsWait = null; if (ttsOk && w != null && tts != null) say(w[0], w[1]); }));
            tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
                @Override public void onStart(String i) { } @Override public void onDone(String i) { runOnUiThread(() -> hushed()); } @SuppressWarnings("deprecation") @Override public void onError(String i) { runOnUiThread(() -> hushed()); }
            });
            return;
        }
        if (!ttsOk) { ttsWait = new String[]{tag, text}; return; } android.speech.tts.Voice v = voice(tag); if (v == null) return;
        try {
            tts.setVoice(v); tts.setSpeechRate(.92f); CountService.soften(true); android.media.AudioManager a = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
            a.requestAudioFocus(hush, android.media.AudioManager.STREAM_MUSIC, android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            if (tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "g") != android.speech.tts.TextToSpeech.SUCCESS) hushed();
        } catch (RuntimeException e) { hushed(); /* a faulty engine: the guide goes on in silence */ }
    }
    private void hushed() { CountService.soften(false); ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).abandonAudioFocus(hush); }
    private android.speech.tts.Voice voice(String tag) {
        String l = java.util.Locale.forLanguageTag(tag).getLanguage();
        try { for (android.speech.tts.Voice v : tts.getVoices()) { java.util.Set<String> f = v.getFeatures(); if (v.getLocale().getLanguage().equals(l) && !v.isNetworkConnectionRequired() && (f == null || !f.contains(android.speech.tts.TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) return v; } } catch (RuntimeException e) { /* none */ }
        return null;
    }
    private Intent listen(String tag, String ask) { return new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_WEB_SEARCH).putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, tag).putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, ask).putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 5); }

    private WebResourceResponse serve(Uri u) {
        String p = u.getPath() == null ? "" : u.getPath(); String e = p.substring(p.lastIndexOf('.') + 1);
        String type = e.equals("html") ? "text/html" : e.equals("js") ? "text/javascript" : e.equals("webp") ? "image/webp" : e.equals("svg") ? "image/svg+xml" : e.equals("jpg") ? "image/jpeg" : e.equals("woff2") ? "font/woff2" : e.equals("mp3") ? "audio/mpeg" : e.equals("ogg") ? "audio/ogg" : e.equals("png") ? "image/png" : "application/octet-stream";
        if (HOST.equals(u.getHost()) && p.matches("/own/[\\w-]{1,60}\\.m4a")) try { return new WebResourceResponse("audio/mp4", null, new java.io.FileInputStream(new java.io.File(getDir("own", MODE_PRIVATE), p.substring(5)))); } catch (IOException x) { /* 404 below */ }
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
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }
    private void back() { if (web == null) moveTaskToBack(true); else web.evaluateJavascript("MalaBack()", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }

    @Override protected void onResume() {
        super.onResume(); visible = true; sense.front(true); if (web == null) { web = new WebView(this); recreate(); return; } web.onResume();
        if (CountService.running || !ambient.isEmpty()) { if (ambient.isEmpty() && Voice.now == null) CountService.tell(this, CountService.OFF); else CountService.start(this, CountService.AMBIENT); }
        if (asking == null && Voice.now == null) js("window.MalaEarBad&&MalaEarBad(1)");      // it may have ended while the phone lay locked
        pocket(pocket); hand(); left = false;
    }
    static boolean dark(android.content.res.Configuration c) { return (c.uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES; }
    @Override public void onConfigurationChanged(android.content.res.Configuration c) { super.onConfigurationChanged(c); js("window.MalaNight&&MalaNight()"); }
    @Override protected void onPause() {
        sense.front(false);
        lastSeen = SystemClock.elapsedRealtime();
        // Must start while we still count as visible (Android 12+). The service listens only once the screen is really off.
        if ((CountService.testing || (lock && volume && CountService.counter != null)) && !isChangingConfigurations()) CountService.start(this, CountService.ON);
        sense(false); say("", ""); if (rec != null) stopRec(true);
        super.onPause();
    }
    @Override protected void onStop() {
        visible = false; left = true; lastSeen = SystemClock.elapsedRealtime();
        CountService.tell(this, CountService.AWAY);                            // locked: it listens; another app: it ends
        super.onStop();
    }
    @Override protected void onDestroy() { if (self == this) self = null; if (tts != null) { tts.shutdown(); tts = null; } if (web != null) web.destroy(); super.onDestroy(); }

    /**
     * Pocket mode: the page stays in front, black and dim, so the keys reach it like in any open app, on every phone. In a pocket or face down the
     * distance sensor also turns the display off; the phone itself stays awake. It does so only after something has been near for a while: the sensor
     * sits at the top of the phone, next to the button that leaves this screen, and a finger on its way there must not switch the touch off.
     */
    private static final int NEAR_MS = 1500; private boolean sensing; private final android.os.Handler clock = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable cover = () -> { if (pocket && visible && near != null && !near.isHeld()) near.acquire(); };
    private final android.hardware.SensorEventListener distance = new android.hardware.SensorEventListener() {
        @Override public void onSensorChanged(android.hardware.SensorEvent e) { near(e.values[0] < Math.min(5f, e.sensor.getMaximumRange())); }
        @Override public void onAccuracyChanged(android.hardware.Sensor s, int a) { }
    };
    private boolean close;
    private void near(boolean yes) { if (yes == close) return; close = yes; clock.removeCallbacks(cover); if (yes) clock.postDelayed(cover, NEAR_MS); else if (near != null && near.isHeld()) near.release(); }
    private void sense(boolean on) {
        android.hardware.SensorManager m = (android.hardware.SensorManager) getSystemService(SENSOR_SERVICE); android.hardware.Sensor s = m == null ? null : m.getDefaultSensor(android.hardware.Sensor.TYPE_PROXIMITY);
        if (on && !sensing && s != null) sensing = m.registerListener(distance, s, android.hardware.SensorManager.SENSOR_DELAY_NORMAL);
        else if (!on) { if (sensing) m.unregisterListener(distance); sensing = false; near(false); }
    }
    @SuppressLint("WakelockTimeout") private void pocket(boolean on) {
        pocket = on; android.view.WindowManager.LayoutParams a = getWindow().getAttributes(); a.screenBrightness = on ? .2f : -1f;   // .01 could not be read at all
        getWindow().setAttributes(a);
        int f = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON; if (on) getWindow().addFlags(f); else getWindow().clearFlags(f);
        PowerManager p = (PowerManager) getSystemService(POWER_SERVICE); int k = PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK;
        if (on && near == null && p.isWakeLockLevelSupported(k)) { near = p.newWakeLock(k, "mala:pocket"); near.setReferenceCounted(false); }
        sense(on && visible && near != null);
    }

    /** The answer of the locked test, also after the phone killed the app during it. */
    private void answer() {
        android.content.SharedPreferences p = CountService.prefs(this); if (!p.contains("facts") || (CountService.testing && !left)) return;
        int n = CountService.testing ? CountService.tested : p.getInt("tested", 0); String f = CountService.testing ? Facts.text(this) : p.getString("facts", "") + "\nTHE PHONE ENDED THE APP";
        web.evaluateJavascript("MalaTest(" + n + "," + JSONObject.quote(f) + ")", r -> { if ("true".equals(r)) { CountService.testing = false; p.edit().remove("facts").remove("tested").apply(); } });
    }

    @SuppressWarnings("deprecation") private void bars(int c) {
        boolean light = Color.red(c) * 3 + Color.green(c) * 6 + Color.blue(c) > 1500; android.view.Window w = getWindow(); w.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(c)); if (web != null) web.setBackgroundColor(c);
        View d = w.getDecorView(); int f = d.getSystemUiVisibility(), l = Build.VERSION.SDK_INT >= 23 ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0, n = Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0;
        d.setSystemUiVisibility(light ? f | l | n : f & ~(l | n)); w.setStatusBarColor(light && l == 0 ? Color.DKGRAY : c); w.setNavigationBarColor(light && n == 0 ? Color.DKGRAY : c);
    }

    /** Where each maker keeps its own "may run in the background" switch. Undocumented pages, so every one may be missing. */
    private void maker() {
        String m = Build.MANUFACTURER.toLowerCase(java.util.Locale.ROOT), pk = getPackageName(); java.util.List<Intent> l = new java.util.ArrayList<>();
        if (m.contains("xiaomi") || m.contains("redmi") || m.contains("poco")) { l.add(page("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity").putExtra("package_name", pk).putExtra("package_label", getString(R.string.app))); l.add(page("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity")); }
        if (m.contains("vivo") || m.contains("iqoo")) { l.add(page("com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity")); l.add(page("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.BgStartUpManager")); }
        if (m.contains("oppo") || m.contains("realme") || m.contains("oneplus")) { l.add(page("com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity")); l.add(page("com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity")); l.add(page("com.oneplus.security", "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity")); }
        if (m.contains("samsung")) l.add(new Intent("com.samsung.android.sm.ACTION_OPEN_CHECKABLE_LISTACTIVITY").setPackage("com.samsung.android.lool").putExtra("activity_type", 2));
        l.add(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pk)));
        for (Intent i : l) try { startActivity(i); return; } catch (RuntimeException e) { /* not on this phone: the next one */ }
    }
    private static Intent page(String pk, String c) { return new Intent().setClassName(pk, c); }

    /** Gives the page what was counted in the dark; it is forgotten here only after the page confirms. */
    private void hand() {
        if (!loaded || web == null) return; answer(); final String j = CountService.prefs(this).getString("j", ""); StringBuilder c = new StringBuilder();
        for (String one : j.split(";")) { int i = one.indexOf('|'); if (i > 0) c.append(c.length() > 0 ? "&&" : "").append("MalaJournal(").append(JSONObject.quote(one.substring(0, i))).append(',').append(JSONObject.quote(one.substring(i + 1))).append(')'); }
        if (c.length() > 0) web.evaluateJavascript(c.toString(), r -> { if ("true".equals(r) && j.equals(CountService.prefs(this).getString("j", ""))) { CountService.prefs(this).edit().remove("j").commit(); if (CountService.counter != null) CountService.counter.carry = ""; } });
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) { if (code == Sense.ASKED) sense.allowed(g); if (code == MIC) { Runnable r = asking; asking = null; if (r == null) return; if (g.length > 0 && g[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) r.run(); else { js("MalaEarBad();MalaRec(0)"); } } }
    @Override protected void onActivityResult(int code, int res, Intent d) {
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (code == 1 && picker != null) { picker.onReceiveValue(u == null ? null : new Uri[]{u}); picker = null; }
        if (code == 3) { java.util.ArrayList<String> r = res == RESULT_OK && d != null ? d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS) : null; js("MalaHeard(" + (r == null ? "null" : new JSONArray(r).toString()) + ")"); }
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
        @JavascriptInterface public void say(String tag, String text) { runOnUiThread(() -> MainActivity.this.say(tag, text)); }
        /** Is the phone set to dark? A page in a WebView is not told. */
        @JavascriptInterface public boolean night() { return dark(getResources().getConfiguration()); }
        /** A recorded sentence of the guide is heard in the page: our own tanpura gives way. */
        @JavascriptInterface public void soften(String on) { runOnUiThread(() -> CountService.soften(!on.isEmpty())); }
        @JavascriptInterface public boolean hears() { return listen("hi-IN", "").resolveActivity(getPackageManager()) != null; }
        @JavascriptInterface public void hear(String tag, String ask) { runOnUiThread(() -> { try { startActivityForResult(listen(tag, ask), 3); } catch (RuntimeException e) { js("MalaHeard(null)"); } }); }
        @JavascriptInterface public void ear(String x) { runOnUiThread(() -> MainActivity.this.ear(x)); }
        @JavascriptInterface public void rec(String x) { runOnUiThread(() -> MainActivity.this.rec(x)); }
        @JavascriptInterface public void heading(String on) { runOnUiThread(() -> sense.want(!on.isEmpty())); }
        @JavascriptInterface public void locate() { runOnUiThread(sense::locate); }
        /** The bars above and below take the colour of the page; dark signs on light paper. */
        @JavascriptInterface public void bar(String hex) { runOnUiThread(() -> bars(Color.parseColor(hex))); }
        @JavascriptInterface public void awake(String on) { runOnUiThread(() -> pocket(!on.isEmpty())); }
        @JavascriptInterface public void background() { runOnUiThread(MainActivity.this::maker); }
        @JavascriptInterface public void test(String on) { runOnUiThread(() -> {
            CountService.testing = !on.isEmpty(); CountService.tested = 0; Facts.clear(); android.content.SharedPreferences.Editor e = CountService.prefs(MainActivity.this).edit().remove("tested");
            if (on.isEmpty()) e.remove("facts"); else e.putString("facts", Facts.text(MainActivity.this)); e.commit();
        }); }
        @JavascriptInterface public void save(String name, String text) { runOnUiThread(() -> { saving = text; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 2); } catch (RuntimeException e) { saving = null; } }); }
    }
}
