package app.mala;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.VolumeProvider;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;

/**
 * Keeps counting on the volume keys while the phone is locked.
 *
 * It listens ONLY while the screen is off or the lock screen is up. In any other app the volume keys belong to the user.
 * Two routes, because Android changed its mind twice (see docs/research/platform.md):
 *  - Android 5-11 and 16+: a media session with "remote" volume receives each key press directly.
 *  - Android 12-15: the session plays silence, so the keys move the media volume; each step is read as a bead and then put back.
 */
public class CountService extends Service {
    static final String PREF = "count", ON = "on", OFF = "off", PLUS = "plus", MINUS = "minus", AMBIENT = "amb";
    private static final long IDLE_MS = 20 * 60 * 1000L;
    static Counter counter; static boolean running;

    private final Handler h = new Handler(Looper.getMainLooper());
    // Presses are timed on their own thread: when the main thread is busy, two real presses must not look like one bouncing key.
    final HandlerThread keys = new HandlerThread("keys");
    private MediaSession session; private AudioManager audio; private PowerManager.WakeLock wake;
    private AudioTrack silence; private MediaPlayer ambient; private String ambientName = "";
    private Handler timer; private volatile boolean watching; private volatile int base, seen; private volatile long readAt; private boolean listening;
    private final Runnable idle = new Runnable() { @Override public void run() { if (MainActivity.visible) h.postDelayed(this, IDLE_MS); else stopSelf(); } };   // the sound stays while the mala is on screen

    private final BroadcastReceiver screen = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) { if (MainActivity.lastSeen + 3000 > SystemClock.elapsedRealtime() || MainActivity.visible || listening) listen(true); }
            else if (Intent.ACTION_USER_PRESENT.equals(i.getAction())) h.postDelayed(() -> { if (!MainActivity.visible) { if (ambient == null) stopSelf(); else listen(false); } }, 1500);
        }
    };

    static void start(Context c, String action) {
        Intent i = new Intent(c, CountService.class).setAction(action);
        try { if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i); } catch (RuntimeException e) { /* not allowed right now: the open screen still counts */ }
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @SuppressLint("UnspecifiedRegisterReceiverFlag") // both are protected system broadcasts
    @Override public void onCreate() {
        running = true; keys.start(); timer = new Handler(keys.getLooper()); audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mala:count"); wake.setReferenceCounted(false);
        session = new MediaSession(this, "mala");
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSession.Callback() {                   // earphone buttons and zikr rings
            @Override public void onSkipToNext() { h.post(() -> count(1)); }
            @Override public void onSkipToPrevious() { h.post(() -> count(-1)); }
            @Override public void onPlay() { h.post(() -> count(1)); }
            @Override public void onPause() { h.post(() -> count(1)); }
            @Override public void onStop() { stopSelf(); }
        }, timer);
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_USER_PRESENT); registerReceiver(screen, f);
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? "" : i.getAction();
        foreground();
        if (PLUS.equals(a)) count(1); else if (MINUS.equals(a)) count(-1); else if (AMBIENT.equals(a)) { ambient(MainActivity.ambient); if (ambient == null && MainActivity.visible) { stopSelf(); return START_NOT_STICKY; } }
        else if (OFF.equals(a) || (counter == null && ambient == null)) { stopSelf(); return START_NOT_STICKY; }
        // A slow phone may turn the screen off before this service exists and hears about it, so look as well as listen.
        if (ON.equals(a)) { if (!listening) wake.acquire(10_000); look.run(); for (long t : new long[]{400, 1200, 3000, 6000}) h.postDelayed(look, t); }
        h.removeCallbacks(idle); h.postDelayed(idle, IDLE_MS);
        return START_NOT_STICKY;
    }
    private final Runnable look = () -> { if (!((PowerManager) getSystemService(POWER_SERVICE)).isInteractive()) listen(true); };

    void listen(boolean on) {
        if (on == listening || (on && counter == null)) return; listening = on;
        if (!on) { release(); return; }
        wake.acquire(IDLE_MS);                                                // volume keys do not wake a sleeping processor
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP).setState(PlaybackState.STATE_PLAYING, 0, 0f).build());
        if (Counter.remoteVolumeWorks(Build.VERSION.SDK_INT)) {
            session.setPlaybackToRemote(new VolumeProvider(VolumeProvider.VOLUME_CONTROL_RELATIVE, 100, 50) { @Override public void onAdjustVolume(int d) { long t = System.currentTimeMillis(); h.post(() -> key(d, t)); } });
        } else watchVolume();
        session.setActive(true); foreground();
    }

    private void release() {
        session.setActive(false);
        if (watching) { watching = false; timer.removeCallbacks(read); setVolume(restoreTo); }
        if (silence != null) { try { silence.stop(); } catch (IllegalStateException e) { /* never started */ } silence.release(); silence = null; }
        if (wake.isHeld()) wake.release();
    }

    /* ---- Android 12-15: read each volume step, then put it back ---- */
    private int restoreTo;
    @android.annotation.TargetApi(31) private void watchVolume() {
        watching = true;
        int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC); restoreTo = audio.getStreamVolume(AudioManager.STREAM_MUSIC);
        base = Math.max(1, Math.min(max - 1, restoreTo)); if (base != restoreTo) setVolume(base);   // room to move both ways
        int rate = 8000, frames = rate;
        try {   // a phone that refuses the silent track must not lose the count
        silence = new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
            .setAudioFormat(new AudioFormat.Builder().setSampleRate(rate).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
            .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(frames * 2).build();
        silence.write(new short[frames], 0, frames); silence.setLoopPoints(0, frames, -1); silence.play();
        } catch (RuntimeException e) { android.util.Log.w("mala", "no silent track", e); }
        seen = audio.getStreamVolume(AudioManager.STREAM_MUSIC); readAt = SystemClock.elapsedRealtime(); timer.postDelayed(read, READ_MS);
    }
    /**
     * Android 14+ merges and postpones its "volume changed" broadcast for apps in the background (AudioService: MOST_RECENT, UNTIL_ACTIVE), so presses
     * would vanish. The volume itself is always true, so it is read ten times a second for as long as the phone is locked.
     */
    private static final long READ_MS = 100;
    private final Runnable read = new Runnable() { @Override public void run() {
        if (!watching) return;
        long now = SystemClock.elapsedRealtime(), t = System.currentTimeMillis(); int v = audio.getStreamVolume(AudioManager.STREAM_MUSIC), d = Counter.presses(v - seen, now - readAt); readAt = now;
        if (v != seen) { setVolume(base); seen = audio.getStreamVolume(AudioManager.STREAM_MUSIC); }   // `seen` and not `base`: a phone that refuses the reset must not count for ever
        for (int k = Math.abs(d); k > 0; k--) { final long at = t - (k - 1) * Counter.BOUNCE_MS; h.post(() -> key(Integer.signum(d), at)); }
        timer.postDelayed(this, READ_MS);
    } };
    private void setVolume(int v) { try { audio.setStreamVolume(AudioManager.STREAM_MUSIC, v, 0); } catch (SecurityException e) { /* do-not-disturb owns the volume */ } }

    private void key(int d, long t) { if (d != 0 && counter != null && listening) after(counter.press(d, t)); }
    private void count(int d) { if (counter != null) { if (MainActivity.visible) MainActivity.key(d * counter.swap); else after(counter.count(d, System.currentTimeMillis())); } }

    private void after(int r) {
        if (r == Counter.NONE) return;
        save(this);                                                            // on disk before the buzz
        if (counter.vibrate) buzz(this, r == Counter.ROUND ? new long[]{260, 90, 260} : r == Counter.MARK ? new long[]{60, 60, 60} : r == Counter.BACK ? new long[]{10, 50, 10} : new long[]{26});
        if (listening) wake.acquire(IDLE_MS);
        h.removeCallbacks(idle); h.postDelayed(idle, IDLE_MS); foreground();
    }

    /* ---- the count survives anything: it is written on every press and handed to the page on return ---- */
    @SuppressLint("ApplySharedPref") static void save(Context c) {
        if (counter == null || counter.journal.length() == 0) return;
        prefs(c).edit().putString("j", counter.all()).commit();
    }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREF, MODE_PRIVATE); }

    static void buzz(Context c, long[] p) {
        Vibrator v = (Vibrator) c.getSystemService(VIBRATOR_SERVICE); if (v == null) return;
        long[] w = new long[p.length + 1]; System.arraycopy(p, 0, w, 1, p.length);
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build(); // still felt in silent mode and with the screen off
        try { if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(w, -1), a); else v.vibrate(w, -1, a); } catch (RuntimeException e) { /* no motor */ }
    }

    /** A phone call or another player silences the tanpura; it comes back after a call. */
    private final AudioManager.OnAudioFocusChangeListener focus = f -> { if (ambient == null) return; if (f == AudioManager.AUDIOFOCUS_GAIN) ambient.start(); else if (f == AudioManager.AUDIOFOCUS_LOSS || f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { if (ambient.isPlaying()) ambient.pause(); } };
    @SuppressWarnings("deprecation") private boolean focus() { return audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; }

    @SuppressWarnings("deprecation") private void ambient(String name) {
        if (name.equals(ambientName)) { if (ambient != null && !ambient.isPlaying() && focus()) ambient.start(); return; } ambientName = name;
        if (ambient != null) { ambient.release(); ambient = null; }
        if (name.isEmpty()) { audio.abandonAudioFocus(focus); return; }
        try (AssetFileDescriptor f = getAssets().openFd("www/audio/" + name + ".mp3")) {
            ambient = new MediaPlayer(); ambient.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            ambient.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength()); ambient.setLooping(true); ambient.setVolume(.5f, .5f); ambient.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); ambient.prepare(); if (focus()) ambient.start();
        } catch (Exception e) { if (ambient != null) ambient.release(); ambient = null; ambientName = ""; }
    }

    private PendingIntent act(String a) { return PendingIntent.getService(this, a.hashCode(), new Intent(this, CountService.class).setAction(a), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)); }

    @SuppressWarnings("deprecation") private void foreground() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE); Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) { NotificationChannel ch = new NotificationChannel("c", getString(R.string.app), NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false); nm.createNotificationChannel(ch); b = new Notification.Builder(this, "c"); } else b = new Notification.Builder(this);
        String title = counter == null ? getString(R.string.app) : counter.pos + " / " + counter.n, text = counter == null ? "" : counter.name;
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, title).putString(MediaMetadata.METADATA_KEY_ARTIST, text).build());
        b.setSmallIcon(R.drawable.st).setContentTitle(title).setContentText(text).setOngoing(true).setShowWhen(false).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)));
        int shown = 0;
        if (counter != null) { b.addAction(action(android.R.drawable.ic_media_previous, "−1", MINUS)); b.addAction(action(android.R.drawable.ic_media_next, "+1", PLUS)); shown = 2; }
        b.addAction(action(android.R.drawable.ic_menu_close_clear_cancel, "×", OFF));
        b.setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(shown == 2 ? new int[]{0, 1, 2} : new int[]{0}));
        try { if (Build.VERSION.SDK_INT >= 29) startForeground(1, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(1, b.build()); } catch (RuntimeException e) { stopSelf(); }
    }
    @SuppressWarnings("deprecation") private Notification.Action action(int ic, String t, String a) { return Build.VERSION.SDK_INT >= 23 ? new Notification.Action.Builder(Icon.createWithResource(this, ic), t, act(a)).build() : new Notification.Action.Builder(ic, t, act(a)).build(); }

    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
    @Override public void onDestroy() {
        running = false; h.removeCallbacksAndMessages(null); unregisterReceiver(screen); if (listening) { listening = false; release(); }
        ambient(""); session.release(); keys.quit(); if (wake.isHeld()) wake.release();
    }
    boolean isListening() { return listening; }
}
