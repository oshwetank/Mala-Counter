package app.mala;

import android.annotation.SuppressLint;
import android.app.KeyguardManager;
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
 * Phones differ in where a locked key press goes (docs/research/real-phones.md), so every road is kept open at once, on every version:
 *  - a session with "remote" volume lies on top: where the system lets it have the key, it is told directly;
 *  - under it a plain playing session and a silent track: there the key moves the media volume, which is read ten times a second and put back;
 *  - while a message alert sounds, Android gives the key to the ringer instead (AudioService.getActiveStreamType), so that level is watched too.
 * One press comes by one road. Should a phone send it by both, the second arrives within Counter.BOUNCE_MS and is dropped.
 */
public class CountService extends Service {
    static final String PREF = "count", ON = "on", OFF = "off", PLUS = "plus", MINUS = "minus", AMBIENT = "amb", AWAY = "away";
    private static final long IDLE_MS = 20 * 60 * 1000L;
    static Counter counter; static boolean running; private static MediaPlayer playing; private static boolean soft;
    /** Our own tanpura gives way while the guide speaks; the system does this only for the sound of other apps. Main thread only. */
    static void soften(boolean on) { soft = on; float v = on || Voice.now != null ? .12f : .5f; try { if (playing != null) playing.setVolume(v, v); } catch (RuntimeException e) { /* released a moment ago */ } }
    private static CountService live;
    /** Mantras that the ear heard while the page is not in sight. They are beads like any other: stored first, then felt. */
    static void spoken(Context c, int n) {
        for (; n > 0 && counter != null && !testing; n--) { int r = counter.count(1, System.currentTimeMillis()); if (live != null) live.after(r); else save(c); }
    }
    /** The locked test of the settings screen: presses are only numbered, no practice is touched. */
    static boolean testing; static int tested;

    private final Handler h = new Handler(Looper.getMainLooper());
    // Presses are timed on their own thread: when the main thread is busy, two real presses must not look like one bouncing key.
    final HandlerThread keys = new HandlerThread("keys");
    private MediaSession session, remote; private AudioManager audio; private PowerManager.WakeLock wake;
    private AudioTrack silence; private MediaPlayer ambient; private String ambientName = "";
    private Handler timer; private volatile boolean watching; private volatile int base, seen; private volatile long readAt, gap; private int tick, quietFor, step = 1; private boolean listening;
    private final Runnable idle = new Runnable() { @Override public void run() { if (MainActivity.visible) h.postDelayed(this, IDLE_MS); else stopSelf(); } };   // the sound stays while the mala is on screen

    private final BroadcastReceiver screen = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) { log("heard: screen off"); if (MainActivity.lastSeen + 3000 > SystemClock.elapsedRealtime() || MainActivity.visible || listening) listen(true); }
            else if (Intent.ACTION_USER_PRESENT.equals(i.getAction())) h.postDelayed(() -> { if (!MainActivity.visible) { Voice.stop(); if (ambient == null) stopSelf(); else { listen(false); foreground(); } } }, 1500);
        }
    };

    /** Something is there to be counted once the phone is locked. */
    static boolean wanted() { return testing || counter != null; }
    static boolean asked;                                                     // started, but not yet alive
    static void start(Context c, String action) {
        Intent i = new Intent(c, CountService.class).setAction(action);
        try { if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i); asked = true; Facts.put("start", "asked"); } catch (RuntimeException e) { Facts.put("start", Facts.error(e)); /* not allowed right now: the open screen still counts */ }
    }
    /** Asks the service to end or to look again. Stopping it from outside before it has shown its notification would crash the app. */
    static void tell(Context c, String action) {
        if (!running && !asked) return; Intent i = new Intent(c, CountService.class).setAction(action);
        try { c.startService(i); } catch (RuntimeException e) { c.stopService(i); }
    }

    /** Times only, for finding a lost press: adb logcat -s mala */
    private static void log(String s) { android.util.Log.i("mala", System.currentTimeMillis() + " " + s); }

    @Override public IBinder onBind(Intent i) { return null; }

    @SuppressLint("UnspecifiedRegisterReceiverFlag") // both are protected system broadcasts
    @Override public void onCreate() {
        running = true; live = this; asked = false; Facts.put("service", "running, process " + android.os.Process.myPid()); keys.start(); timer = new Handler(keys.getLooper()); audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mala:count"); wake.setReferenceCounted(false);
        MediaSession.Callback buttons = new MediaSession.Callback() {          // earphone buttons and zikr rings
            @Override public void onSkipToNext() { h.post(() -> button(1)); }
            @Override public void onSkipToPrevious() { h.post(() -> button(-1)); }
            @Override public void onPlay() { h.post(() -> button(1)); }
            @Override public void onPause() { h.post(() -> button(1)); }
            @Override public void onStop() { stopSelf(); }
        };
        session = session("mala", buttons); remote = session("mala-keys", buttons);
        remote.setPlaybackToRemote(new VolumeProvider(VolumeProvider.VOLUME_CONTROL_RELATIVE, 100, 50) { @Override public void onAdjustVolume(int d) { long t = System.currentTimeMillis(); if (d != 0) h.post(() -> key(d, t, "direct")); } });
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_USER_PRESENT); registerReceiver(screen, f);
    }

    private MediaSession session(String tag, MediaSession.Callback c) {
        MediaSession m = new MediaSession(this, tag); m.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS); m.setCallback(c, timer); return m;
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? "" : i.getAction(); log("command " + a);
        foreground();
        if (PLUS.equals(a)) count(1); else if (MINUS.equals(a)) count(-1); else if (AMBIENT.equals(a)) { ambient(MainActivity.ambient); if (ambient == null && Voice.now == null && MainActivity.visible) { stopSelf(); return START_NOT_STICKY; } }
        else if (OFF.equals(a) || (!wanted() && ambient == null && Voice.now == null)) { stopSelf(); return START_NOT_STICKY; }
        // A slow phone may turn the screen off before this service exists and hears about it, so look as well as listen.
        if (ON.equals(a)) { if (!listening) wake.acquire(10_000); look.run(); for (long t : new long[]{400, 1200, 3000, 6000}) h.postDelayed(look, t); }
        // The page is gone. Some phones still call the screen on for a moment after the power button, so the question is asked again a little later.
        if (AWAY.equals(a)) h.postDelayed(() -> { if (MainActivity.visible) return; if (dark()) { listen(true); return; } boolean spoke = Voice.now != null; Voice.stop(); if (ambient == null) stopSelf(); else if (spoke) { soften(false); foreground(); } }, 800);      // in another app nobody is listened to
        h.removeCallbacks(idle); h.postDelayed(idle, IDLE_MS);
        return START_NOT_STICKY;
    }
    private boolean off() { return !((PowerManager) getSystemService(POWER_SERVICE)).isInteractive(); }
    private boolean dark() { return off() || ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isKeyguardLocked(); }
    private final Runnable look = () -> { if (off()) listen(true); };

    void listen(boolean on) {
        if (on == listening || (on && !wanted())) return; listening = on; log(on ? "listen" : "stop listening");
        if (!on) { release(); return; }
        Facts.put("locked", "heard"); gap = 0;
        wake.acquire(IDLE_MS);                                                // volume keys do not wake a sleeping processor
        PlaybackState playing = new PlaybackState.Builder().setActions(PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP).setState(PlaybackState.STATE_PLAYING, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build();
        // The keys come first: starting the sound can take a slow phone seconds, and a bead made meanwhile must have somewhere to go.
        session.setPlaybackState(playing); session.setActive(true);
        remote.setPlaybackState(playing); remote.setActive(true);             // the last one lies on top
        log("has the keys");
        watchVolume();
        foreground();
    }

    private void release() {
        remote.setActive(false); session.setActive(false);
        // On the reader's own thread: a reading in progress would take the old level for a press and undo it, and the sound may still be starting.
        if (watching) { watching = false; owed = true; hear(false); timer.removeCallbacks(read); timer.post(() -> { room(false); synchronized (level) { if (watching) return; setVolume(restoreTo); owed = false; } hush(); }); }
        if (wake.isHeld()) wake.release();
    }

    /* ---- the volume road: read each step, then put it back ---- */
    private int restoreTo; private boolean owed; private final Object level = new Object();   // owed: the user's level is not given back yet
    private void watchVolume() {
        int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        synchronized (level) { watching = true; tick = quietFor = 0; if (!owed) restoreTo = audio.getStreamVolume(AudioManager.STREAM_MUSIC); }
        step = max > 100 ? 10 : 1;                                            // phones with 150 fine levels move several at one press
        base = seen = Math.max(step, Math.min(max - step, restoreTo));        // room to move both ways
        if (audio.getStreamVolume(AudioManager.STREAM_MUSIC) != base) { setVolume(base); seen = audio.getStreamVolume(AudioManager.STREAM_MUSIC); }
        for (int i = 0; i < ALERTS.length; i++) rests[i] = audio.getStreamVolume(ALERTS[i]);
        hear(true); readAt = SystemClock.elapsedRealtime(); timer.removeCallbacks(read);
        timer.post(() -> { if (watching && silence == null) { log("sound"); sound(); log("sound done"); } }); timer.postDelayed(read, READ_MS);   // `seen` was read before the sound: whatever moves meanwhile is a press
        Facts.put("volume at start", restoreTo + "/" + max + ", rests at " + seen);
    }
    /** Without something playing the system drops volume keys while the screen is off, and some makers freeze the app. */
    @SuppressWarnings("deprecation") private void sound() {
        int rate = 8000, frames = rate, out = AudioFormat.CHANNEL_OUT_MONO, pcm = AudioFormat.ENCODING_PCM_16BIT;
        try {   // a phone that refuses the silent track must not lose the count
            if (Build.VERSION.SDK_INT >= 23) silence = new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
                .setAudioFormat(new AudioFormat.Builder().setSampleRate(rate).setEncoding(pcm).setChannelMask(out).build()).setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(frames * 2).build();
            else silence = new AudioTrack(AudioManager.STREAM_MUSIC, rate, out, pcm, frames * 2, AudioTrack.MODE_STATIC);
            silence.write(new short[frames], 0, frames); silence.setLoopPoints(0, frames, -1); silence.play(); Facts.put("silent track", silence.getPlayState() == AudioTrack.PLAYSTATE_PLAYING ? "plays" : "did not start");
        } catch (RuntimeException e) { Facts.put("silent track", Facts.error(e)); hush(); }
    }
    private void hush() { AudioTrack s = silence; silence = null; if (s != null) { try { s.stop(); } catch (IllegalStateException e) { /* never started */ } s.release(); } }
    /**
     * Android 14+ merges and postpones its "volume changed" broadcast for apps in the background (AudioService: MOST_RECENT, UNTIL_ACTIVE), so presses
     * would vanish. The volume itself is always true, so it is read ten times a second for as long as the phone is locked.
     */
    private static final long READ_MS = 100;
    private final Runnable read = new Runnable() { @Override public void run() {
        if (!watching) return;
        long now = SystemClock.elapsedRealtime(), t = System.currentTimeMillis(); int v = audio.getStreamVolume(AudioManager.STREAM_MUSIC), d = Counter.presses(v - seen, step, now - readAt);
        if (v != seen) log("level " + seen + " -> " + v + " after " + (now - readAt) + " ms, " + d + " pressed");
        if (now - readAt > gap) { gap = now - readAt; Facts.put("longest sleep", gap + " ms"); } readAt = now;
        if (v != seen) { setVolume(base); seen = audio.getStreamVolume(AudioManager.STREAM_MUSIC); if (seen != base) { nudge(); Facts.add("volume not put back", 1); } }   // `seen` and not `base`: a phone that refuses the reset must not count for ever
        if (d == 0) ringer();
        for (int k = Math.abs(d); k > 0; k--) { final long at = t - (k - 1) * Counter.BOUNCE_MS; h.post(() -> key(Integer.signum(d), at, "volume")); }
        // A locked phone drops the key unless the SYSTEM believes that music plays (MediaSessionService: musicOnly && !isStreamActive). Our own track goes on
        // saying "playing" after the system has lost it (another output, a restarted sound server), so the system is asked, with the same question.
        AudioTrack s = silence; boolean plays = s != null && s.getPlayState() == AudioTrack.PLAYSTATE_PLAYING && audio.isMusicActive();
        if (plays) quietFor = 0; else if (++quietFor == 3 || quietFor % 30 == 0) { log("the system hears nothing: sound again"); Facts.add("track started again", 1); hush(); sound(); }   // at once, then every three seconds
        if (++tick % 30 == 0) {
            if (testing) h.post(CountService.this::note);
        }
        timer.postDelayed(this, READ_MS);
    } };
    /* ---- the ringer road: one level is a press and is put back; more than one is somebody else (a silent hour, a routine) and stays ---- */
    private static final int[] ALERTS = {AudioManager.STREAM_RING, AudioManager.STREAM_NOTIFICATION};
    private final int[] rests = new int[ALERTS.length]; private int full = -1;
    private int alerts() {
        int d = 0;
        for (int i = 0; i < ALERTS.length; i++) {                              // on most phones the two are one: after the first is put back the second has not moved
            int v = audio.getStreamVolume(ALERTS[i]), m = v - rests[i]; if (m == 0) continue;
            if (Math.abs(m) == 1) { if (d == 0) d = m; setLevel(ALERTS[i], rests[i]); }
            rests[i] = audio.getStreamVolume(ALERTS[i]);
        }
        return d;
    }
    private void ringer() { int r = alerts(); long t = System.currentTimeMillis(); if (r != 0) { log("ringer moved " + r); h.post(() -> key(r, t, "ringer")); } }
    /** A ringer at its highest level cannot show a press upwards. One step down, only for as long as the alert sounds. */
    private void room(boolean sounding) {
        if (watching) ringer();                                                // a press since the last look, before the levels change under it
        int max = audio.getStreamMaxVolume(AudioManager.STREAM_NOTIFICATION);
        if (sounding && watching && full < 0 && rests[1] == max && max > 2) { full = max; setLevel(AudioManager.STREAM_NOTIFICATION, max - 1); }
        else if ((!sounding || !watching) && full >= 0) { if (audio.getStreamVolume(AudioManager.STREAM_NOTIFICATION) == full - 1) setLevel(AudioManager.STREAM_NOTIFICATION, full); full = -1; }
        else return;
        for (int i = 0; i < ALERTS.length; i++) rests[i] = audio.getStreamVolume(ALERTS[i]);
    }
    private AudioManager.AudioPlaybackCallback sounds;
    private void hear(boolean on) {
        if (Build.VERSION.SDK_INT < 26) return;
        if (!on) { if (sounds != null) audio.unregisterAudioPlaybackCallback(sounds); sounds = null; return; }
        if (sounds != null) return;
        sounds = new AudioManager.AudioPlaybackCallback() { @Override public void onPlaybackConfigChanged(java.util.List<android.media.AudioPlaybackConfiguration> all) {
            boolean s = false; for (android.media.AudioPlaybackConfiguration c : all) { int u = c.getAudioAttributes().getUsage(); if (u == AudioAttributes.USAGE_NOTIFICATION || u == AudioAttributes.USAGE_NOTIFICATION_EVENT || (u >= 7 && u <= 9)) s = true; }
            room(s);
        } };
        audio.registerAudioPlaybackCallback(sounds, timer);
    }

    private void setLevel(int stream, int v) { try { audio.setStreamVolume(stream, v, 0); } catch (RuntimeException e) { Facts.put("ringer", Facts.error(e)); /* do-not-disturb owns it */ } }
    private void setVolume(int v) { try { audio.setStreamVolume(AudioManager.STREAM_MUSIC, v, 0); } catch (RuntimeException e) { Facts.put("volume", Facts.error(e)); /* do-not-disturb owns the volume */ } }
    /** A few phones ignore a volume that is set but obey one that is stepped. */
    private void nudge() {
        try { for (int k = 0; k < 20; k++) { int v = audio.getStreamVolume(AudioManager.STREAM_MUSIC); if (Math.abs(v - base) < step) break; audio.adjustStreamVolume(AudioManager.STREAM_MUSIC, v < base ? AudioManager.ADJUST_RAISE : AudioManager.ADJUST_LOWER, 0); if (audio.getStreamVolume(AudioManager.STREAM_MUSIC) == v) break; } } catch (RuntimeException e) { /* it stays where it is */ }
        seen = audio.getStreamVolume(AudioManager.STREAM_MUSIC);
    }

    private long testAt;
    private void key(int d, long t, String road) {
        log("key " + d + " " + road + " made " + t + (listening ? "" : " NOT LISTENING")); if (d == 0 || !listening) return; Facts.add("keys " + road, 1);
        if (testing) { if (t - testAt >= Counter.BOUNCE_MS) { tested++; buzz(this, new long[]{120}); } testAt = t; note(); return; }
        if (counter != null) after(counter.press(d, t));
    }
    private void button(int d) { Facts.add("keys earphone", 1); if (testing && listening) { tested++; buzz(this, new long[]{120}); note(); } else count(d); }
    /** Written down at once: if the phone kills the app, the file tells what happened until then. */
    @SuppressLint("ApplySharedPref") private void note() { if (testing) prefs(this).edit().putInt("tested", tested).putString("facts", Facts.text(this)).commit(); }
    private void count(int d) { if (counter != null) { if (MainActivity.visible) MainActivity.key(d * counter.swap); else after(counter.count(d, System.currentTimeMillis())); } }

    private void after(int r) {
        if (r == Counter.NONE) return;
        save(this);                                                            // on disk before the buzz
        if (counter.vibrate) buzz(this, r == Counter.ROUND ? ROUND : r == Counter.MARK ? new long[]{60, 60, 60} : r == Counter.BACK ? new long[]{10, 50, 10} : new long[]{26});
        if (listening) wake.acquire(IDLE_MS);
        h.removeCallbacks(idle); h.postDelayed(idle, IDLE_MS); foreground();
    }

    /* ---- the count survives anything: it is written on every press and handed to the page on return ---- */
    @SuppressLint("ApplySharedPref") static void save(Context c) {
        if (counter == null || counter.journal.length() == 0) return;
        prefs(c).edit().putString("j", counter.all()).commit();
    }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREF, MODE_PRIVATE); }

    /** One mala done: must be felt through a pocket. The same pattern is in web/src/native.ts. */
    static final long[] ROUND = {600, 150, 600, 150, 900}; private static long quiet;
    static synchronized void buzz(Context c, long[] p) {
        Vibrator v = (Vibrator) c.getSystemService(VIBRATOR_SERVICE); if (v == null) return;
        long all = 0, now = SystemClock.elapsedRealtime(); long[] w = new long[p.length + 1]; int[] amp = new int[w.length];
        for (int i = 0; i < p.length; i++) { w[i + 1] = p[i]; all += p[i]; amp[i + 1] = i % 2 == 0 ? 255 : 0; }
        if (now < quiet && all < 1000) return;                                 // a new vibration ends the running one: the next beads are counted, but must not cut the long one short
        quiet = all >= 1000 ? now + all : 0;
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build(); // still felt in silent mode and with the screen off
        try { if (Build.VERSION.SDK_INT >= 26) v.vibrate(all >= 1000 ? VibrationEffect.createWaveform(w, amp, -1) : VibrationEffect.createWaveform(w, -1), a); else v.vibrate(w, -1, a); } catch (RuntimeException e) { Facts.put("vibration", Facts.error(e)); }
    }

    /** A phone call or another player silences the tanpura; it comes back after a call. */
    private final AudioManager.OnAudioFocusChangeListener focus = f -> { if (ambient == null) return; if (f == AudioManager.AUDIOFOCUS_GAIN) ambient.start(); else if (f == AudioManager.AUDIOFOCUS_LOSS || f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { if (ambient.isPlaying()) ambient.pause(); } };
    @SuppressWarnings("deprecation") private boolean focus() { return audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; }

    @SuppressWarnings("deprecation") private void ambient(String name) {
        if (name.equals(ambientName)) { if (ambient != null && !ambient.isPlaying() && focus()) ambient.start(); return; } ambientName = name;
        if (ambient != null) { playing = null; ambient.release(); ambient = null; }
        if (name.isEmpty()) { audio.abandonAudioFocus(focus); return; }
        try (AssetFileDescriptor f = getAssets().openFd("www/audio/" + name + ".mp3")) {
            ambient = new MediaPlayer(); ambient.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            ambient.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength()); ambient.setLooping(true); playing = ambient; soften(soft); ambient.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); ambient.prepare(); if (focus()) ambient.start();
        } catch (Exception e) { playing = null; if (ambient != null) ambient.release(); ambient = null; ambientName = ""; }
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
        try { if (Build.VERSION.SDK_INT >= 29) startForeground(1, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK | (Build.VERSION.SDK_INT >= 30 && Voice.now != null ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0)); else startForeground(1, b.build()); } catch (RuntimeException e) { Facts.put("notification", Facts.error(e)); stopSelf(); }
    }
    @SuppressWarnings("deprecation") private Notification.Action action(int ic, String t, String a) { return Build.VERSION.SDK_INT >= 23 ? new Notification.Action.Builder(Icon.createWithResource(this, ic), t, act(a)).build() : new Notification.Action.Builder(ic, t, act(a)).build(); }

    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
    @Override public void onDestroy() {
        running = false; asked = false; if (live == this) live = null; if (!MainActivity.visible) Voice.stop(); h.removeCallbacksAndMessages(null); unregisterReceiver(screen); if (listening) { listening = false; release(); }
        note(); ambient(""); remote.release(); session.release(); keys.quitSafely(); if (wake.isHeld()) wake.release();
    }
    boolean isListening() { return listening; }
    boolean hasKeys() { return remote.isActive(); }
}
