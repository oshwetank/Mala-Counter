package app.mala;
import static org.junit.Assert.*;
import android.content.Context; import android.content.Intent; import android.media.AudioManager; import android.os.Looper;
import org.junit.*; import org.junit.runner.RunWith; import org.robolectric.*; import org.robolectric.android.controller.ServiceController; import org.robolectric.annotation.Config;
@RunWith(RobolectricTestRunner.class)
public class ServiceTest {
    Context app; ServiceController<CountService> c; AudioManager audio;
    void up() { app = RuntimeEnvironment.getApplication(); audio = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE); CountService.counter = new Counter("p1", "शिव", "", 108, 0, 0, new int[0], false, false); MainActivity.visible = true; c = Robolectric.buildService(CountService.class, new Intent(CountService.ON)).create().startCommand(0, 1); }
    void idle() { Shadows.shadowOf(Looper.getMainLooper()).idle(); if (c != null) Shadows.shadowOf(c.get().keys.getLooper()).idle(); Shadows.shadowOf(Looper.getMainLooper()).idle(); }
    String journal() { return CountService.prefs(app).getString("j", ""); }
    int vol() { return audio.getStreamVolume(AudioManager.STREAM_MUSIC); }
    void look() { Shadows.shadowOf(c.get().keys.getLooper()).idleFor(java.time.Duration.ofMillis(100)); }
    /** What the system does on a key press in the silent route: it moves the media volume. */
    void press(int d) { audio.setStreamVolume(AudioManager.STREAM_MUSIC, vol() + d, 0); }
    @After public void down() { c.destroy(); assertFalse(CountService.running); CountService.counter = null; CountService.testing = false; }

    @Test @Config(sdk = 34) public void silentRouteCountsAndRestoresVolume() throws Exception {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); assertFalse(c.get().isListening());
        app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); assertTrue(c.get().isListening());
        press(1); look(); idle(); assertEquals(1, CountService.counter.today); assertEquals(7, vol());
        look(); idle(); assertEquals("our own reset is not a press", 1, CountService.counter.today);
        Thread.sleep(200); press(-1); look(); idle(); assertEquals(0, CountService.counter.today); assertEquals(7, vol()); assertTrue(journal().matches("p1\\|\\d+:\\+,\\d+:-"));
    }
    @Test @Config(sdk = 34) public void fullVolumeStillLeavesRoomAndComesBack() {
        up(); int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC); audio.setStreamVolume(AudioManager.STREAM_MUSIC, max, 0);
        c.get().listen(true); assertEquals(max - 1, audio.getStreamVolume(AudioManager.STREAM_MUSIC)); c.get().listen(false); idle(); assertEquals(max, audio.getStreamVolume(AudioManager.STREAM_MUSIC));
    }
    @Test @Config(sdk = {23, 30, 36}) public void startsAndStopsCleanlyOnEveryVersion() { up(); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); assertTrue(c.get().isListening()); }
    /** Android 16 did this: the screen-off broadcast had already gone by when the service came up. */
    @Test @Config(sdk = {23, 34, 36}) public void screenAlreadyOffWhenServiceStarts() {
        Shadows.shadowOf((android.os.PowerManager) RuntimeEnvironment.getApplication().getSystemService(Context.POWER_SERVICE)).turnScreenOn(false); up(); idle(); assertTrue(c.get().isListening());
    }
    @Test @Config(sdk = {23, 34, 36}) public void screenGoesOffUnannounced() {
        up(); idle(); assertFalse(c.get().isListening());
        Shadows.shadowOf((android.os.PowerManager) app.getSystemService(Context.POWER_SERVICE)).turnScreenOn(false); Shadows.shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(2)); assertTrue(c.get().isListening());
    }
    /** The tanpura used to fall silent after 20 minutes in the middle of a japa. */
    @Test @Config(sdk = 34) public void longSittingKeepsTheServiceWhileVisible() {
        up(); idle(); Shadows.shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofMinutes(21)); assertFalse(Shadows.shadowOf(c.get()).isStoppedBySelf());
        MainActivity.visible = false; Shadows.shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofMinutes(21)); assertTrue(Shadows.shadowOf(c.get()).isStoppedBySelf());
    }
    /** Presses made while the main thread was stuck are handled together; each must still count. */
    @Test @Config(sdk = 34) public void busyMainThreadLosesNothing() throws Exception {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle();
        for (int i = 0; i < 5; i++) { press(1); look(); Thread.sleep(200); }
        assertEquals(0, CountService.counter.today); idle(); assertEquals(5, CountService.counter.today);
    }
    /** Both roads are open on every version: the volume moves and is counted wherever the system does not hand us the key. */
    @Test @Config(sdk = {23, 30, 34, 36}) public void volumeRoadCountsOnEveryVersion() {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); press(1); look(); idle(); assertEquals(1, CountService.counter.today); assertEquals(7, vol());
    }
    /** Leaving for another app ends the service; locking the phone does not. */
    @Test @Config(sdk = {23, 34, 36}) public void awayEndsItAwayLockedKeepsIt() {
        up(); idle(); MainActivity.visible = false; c.get().onStartCommand(new Intent(CountService.AWAY), 0, 2); Shadows.shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(2)); assertTrue(Shadows.shadowOf(c.get()).isStoppedBySelf()); down(); up(); idle(); MainActivity.visible = false;
        Shadows.shadowOf((android.app.KeyguardManager) app.getSystemService(Context.KEYGUARD_SERVICE)).setKeyguardLocked(true); c.get().onStartCommand(new Intent(CountService.AWAY), 0, 2); Shadows.shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(2)); assertTrue(c.get().isListening()); assertFalse(Shadows.shadowOf(c.get()).isStoppedBySelf());
    }
    /** The level of the user comes back although the reader is just then at work. */
    @Test @Config(sdk = 33) public void volumeZeroComesBack() {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 0, 0); c.get().listen(true); assertEquals(1, vol()); press(1); look(); idle(); assertEquals(1, CountService.counter.today); assertEquals(1, vol()); c.get().listen(false); idle(); look(); assertEquals(0, vol());
    }
    /** A silent track that takes its time to start, as on a phone under load: `meanwhile` happens in between. */
    @org.robolectric.annotation.Implements(android.media.AudioTrack.class) public static class SlowTrack extends org.robolectric.shadows.ShadowAudioTrack {
        static Runnable meanwhile; static int started; private boolean on;
        @org.robolectric.annotation.Implementation protected void play() { started++; Runnable r = meanwhile; meanwhile = null; if (r != null) r.run(); on = true; }
        @org.robolectric.annotation.Implementation protected int getPlayState() { return on ? android.media.AudioTrack.PLAYSTATE_PLAYING : android.media.AudioTrack.PLAYSTATE_STOPPED; }
    }
    /** The first press right after locking, while the sound is still starting: the session already has the keys, and a moved volume is a bead and not the new resting place. */
    @Test @Config(sdk = {30, 33, 36}, shadows = SlowTrack.class) public void pressWhileTheSoundStartsIsCounted() {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); boolean[] keys = new boolean[2];
        SlowTrack.meanwhile = () -> { keys[0] = true; keys[1] = c.get().hasKeys(); press(1); };
        app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); look(); idle();
        assertTrue("the track was started", keys[0]); assertTrue("the keys come first", keys[1]); assertEquals(1, CountService.counter.today); assertEquals(7, vol());
    }
    /** Android drops the keys of a locked phone when it believes that nothing plays, whatever our own track says. */
    @Test @Config(sdk = {30, 33, 36}, shadows = SlowTrack.class) public void soundComesBackWhenTheSystemHearsNothing() {
        up(); org.robolectric.shadows.ShadowAudioManager heard = Shadows.shadowOf((AudioManager) c.get().getSystemService(Context.AUDIO_SERVICE)); heard.setIsMusicActive(true); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); SlowTrack.started = 0;
        for (int i = 0; i < 40; i++) look(); assertEquals("left alone while it is heard", 0, SlowTrack.started);
        heard.setIsMusicActive(false); for (int i = 0; i < 3; i++) look(); assertEquals("started again within half a second", 1, SlowTrack.started);
        for (int i = 0; i < 10; i++) look(); assertEquals("but not over and over", 1, SlowTrack.started); heard.setIsMusicActive(true); for (int i = 0; i < 40; i++) look(); assertEquals(1, SlowTrack.started);
    }
    /** While a message alert sounds, Android turns the ringer instead of the music (seen on Android 13: volume_changed [2,5,6,7]). */
    @Test @Config(sdk = {23, 30, 33, 34, 36}) public void pressDuringAnAlertIsCounted() throws Exception {
        up(); int ring = AudioManager.STREAM_RING; audio.setStreamVolume(ring, 5, 0); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle();
        audio.setStreamVolume(ring, 6, 0); look(); idle(); assertEquals(1, CountService.counter.today); assertEquals("the ringer is as loud as before", 5, audio.getStreamVolume(ring)); assertEquals(7, vol());
        look(); idle(); assertEquals("our own reset is not a press", 1, CountService.counter.today);
        Thread.sleep(200); audio.setStreamVolume(ring, 4, 0); look(); idle(); assertEquals(0, CountService.counter.today); assertEquals(5, audio.getStreamVolume(ring));
        Thread.sleep(200); audio.setStreamVolume(ring, 1, 0); look(); idle(); assertEquals("a silent hour is no press", 0, CountService.counter.today); assertEquals("and is left alone", 1, audio.getStreamVolume(ring));
    }
    /** The ringer is at its highest and the alert ends in the same tenth of a second as the press. */
    @Test @Config(sdk = {30, 33, 34, 36}) public void pressAtTheEndOfAnAlertIsCounted() throws Exception {
        up(); int ring = AudioManager.STREAM_NOTIFICATION, max = audio.getStreamMaxVolume(ring); audio.setStreamVolume(ring, max, 0); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle();
        java.lang.reflect.Method room = CountService.class.getDeclaredMethod("room", boolean.class); room.setAccessible(true);
        room.invoke(c.get(), true); assertEquals("room for a press", max - 1, audio.getStreamVolume(ring));
        audio.setStreamVolume(ring, max, 0); room.invoke(c.get(), false); idle(); assertEquals(1, CountService.counter.today); assertEquals("as loud as before", max, audio.getStreamVolume(ring));
        look(); idle(); assertEquals(1, CountService.counter.today);
    }
    /** Unlocked and locked again at once: the level to give back is still the user's own. */
    @Test @Config(sdk = 33) public void quickRelockKeepsTheUsersVolume() {
        up(); audio.setStreamVolume(AudioManager.STREAM_MUSIC, 0, 0); c.get().listen(true); idle(); c.get().listen(false); c.get().listen(true); idle(); look(); assertEquals(1, vol()); c.get().listen(false); idle(); assertEquals(0, vol()); assertEquals(0, CountService.counter.today);
    }
    /** The next bead must not cut the long buzz of a finished mala short. */
    @Test @Config(sdk = 34) public void roundBuzzIsNotCutShort() {
        up(); android.os.Vibrator v = (android.os.Vibrator) app.getSystemService(Context.VIBRATOR_SERVICE); long[] all = {0, 600, 150, 600, 150, 900};
        CountService.buzz(app, CountService.ROUND); assertArrayEquals(all, Shadows.shadowOf(v).getPattern()); CountService.buzz(app, new long[]{26}); assertArrayEquals(all, Shadows.shadowOf(v).getPattern());
        android.os.SystemClock.setCurrentTimeMillis(android.os.SystemClock.uptimeMillis() + 2500); CountService.buzz(app, new long[]{26}); assertArrayEquals(new long[]{0, 26}, Shadows.shadowOf(v).getPattern());
    }
    /** The locked test numbers the presses, writes them down and leaves every practice alone. */
    @Test @Config(sdk = 34) public void lockedTestTouchesNoPractice() {
        up(); Facts.clear(); CountService.testing = true; CountService.tested = 0; audio.setStreamVolume(AudioManager.STREAM_MUSIC, 7, 0); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_OFF)); idle(); press(1); look(); idle();
        assertEquals(1, CountService.tested); assertEquals(0, CountService.counter.today); assertEquals("", journal()); assertEquals(1, CountService.prefs(app).getInt("tested", 0)); assertTrue(CountService.prefs(app).getString("facts", "").contains("keys volume: 1"));
    }
}
