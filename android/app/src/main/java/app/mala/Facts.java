package app.mala;

import android.app.ActivityManager;
import android.app.NotificationManager;
import android.content.Context;
import android.media.AudioManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.PowerManager;
import android.os.Vibrator;
import java.util.LinkedHashMap;
import java.util.Map;

/** What happened during the last locked count, for one screenshot when a phone does not count. It stays on the phone and names no person. */
final class Facts {
    private static final Map<String, String> M = new LinkedHashMap<>();
    private Facts() { }
    static synchronized void clear() { M.clear(); }
    static synchronized void put(String k, Object v) { M.put(k, String.valueOf(v)); }
    static synchronized void add(String k, int by) { String o = M.get(k); M.put(k, "" + ((o == null ? 0 : Integer.parseInt(o)) + by)); }
    static String error(Throwable e) { String m = e.getMessage(); return e.getClass().getSimpleName() + (m == null ? "" : ": " + m.substring(0, Math.min(90, m.length()))); }
    private static synchronized String all() { StringBuilder b = new StringBuilder(); for (Map.Entry<String, String> e : M.entrySet()) b.append(e.getKey()).append(": ").append(e.getValue()).append('\n'); return b.toString(); }

    static String text(Context c) {
        PowerManager p = (PowerManager) c.getSystemService(Context.POWER_SERVICE); AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        StringBuilder b = new StringBuilder(Build.MANUFACTURER + " " + Build.MODEL + "\nAndroid " + Build.VERSION.RELEASE + " (" + Build.VERSION.SDK_INT + ") " + Build.DISPLAY + "\n");
        try { b.append("app: ").append(c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName).append('\n'); } catch (Exception e) { /* cannot happen */ }
        b.append(all());
        b.append("volume now: ").append(a.getStreamVolume(AudioManager.STREAM_MUSIC)).append('/').append(a.getStreamMaxVolume(AudioManager.STREAM_MUSIC)).append(a.isVolumeFixed() ? " fixed" : "").append('\n');
        b.append("battery saver: ").append(p.isPowerSaveMode()).append('\n');
        if (Build.VERSION.SDK_INT >= 23) b.append("battery unrestricted: ").append(p.isIgnoringBatteryOptimizations(c.getPackageName())).append("\ncharging: ").append(((BatteryManager) c.getSystemService(Context.BATTERY_SERVICE)).isCharging()).append("\ndo not disturb: ").append(((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).getCurrentInterruptionFilter() > 1).append('\n');
        if (Build.VERSION.SDK_INT >= 28) b.append("background restricted: ").append(((ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).isBackgroundRestricted()).append('\n');
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE); b.append("vibrator: ").append(v != null && v.hasVibrator());
        return b.toString();
    }
}
