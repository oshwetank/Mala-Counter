package app.mala;

import android.annotation.SuppressLint;
import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The microphone for counting by voice. It runs only between a touch of the person and the next one, and only while the mala is in sight or the phone is locked.
 * Each piece of sound goes through the ear (Ear.java) and is overwritten by the next: nothing is kept, and the app has no INTERNET permission.
 */
final class Voice implements Runnable {
    interface Out { void heard(int n, float level, String sounds); void failed(); }
    private static final int RATE = 16000, PIECE = 320;
    static volatile Voice now;                                                 // the one that listens, or null

    private static final class Part { int upto; byte[][] s, o; }
    private final Context c; private final Out out; private final Handler h = new Handler(Looper.getMainLooper());
    private volatile Part[] parts; private volatile boolean fresh = true, stopped; private volatile int bead; private final Thread t = new Thread(this, "ear");

    private Voice(Context c, Part[] p, int bead, Out out) { this.c = c.getApplicationContext(); this.parts = p; this.bead = bead; this.out = out; }

    /** The parts of the sitting as the page writes them: [{u: up to which bead, w: [[sounds, may lack], ...]}, ...] */
    private static Part[] read(String json) throws JSONException {
        JSONArray a = new JSONArray(json); Part[] p = new Part[a.length()];
        for (int i = 0; i < p.length; i++) {
            JSONObject o = a.getJSONObject(i); JSONArray w = o.getJSONArray("w"); Part q = p[i] = new Part(); q.upto = (int) Math.min(Integer.MAX_VALUE, o.getDouble("u")); q.s = new byte[w.length()][]; q.o = new byte[q.s.length][];
            for (int k = 0; k < q.s.length; k++) { q.s[k] = ids(w.getJSONArray(k).getString(0)); q.o[k] = ids(w.getJSONArray(k).getString(1)); }
        }
        return p;
    }
    private static byte[] ids(String x) { byte[] b = new byte[x.length()]; for (int i = 0; i < b.length; i++) b[i] = (byte) (x.charAt(i) - 'A'); return b; }

    static void start(Context c, String json, int bead, Out out) {
        Part[] p; try { p = read(json); } catch (JSONException e) { out.failed(); return; }
        Voice v = now; if (v != null && !v.stopped) { v.bead = bead; v.parts = p; v.fresh = true; return; }        // another mantra, the same sitting
        v = new Voice(c, p, bead, out); now = v; v.t.start();
    }
    static void stop() { Voice v = now; now = null; if (v != null) v.stopped = true; }
    /** Where the mala stands: another prayer of the same rosary may begin here. */
    static void place(int bead) { Voice v = now; if (v != null) v.bead = bead; }

    private static byte[] file; private static synchronized byte[] file(Context c) throws java.io.IOException {
        if (file == null) try (java.io.InputStream in = c.getAssets().open("www/ear/ear.bin")) { java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); file = o.toByteArray(); }
        return file;
    }
    /** The source made for speech recognition: unlike the one for calls it does not cut soft voices away as noise. Some phones refuse it. */
    @SuppressLint("MissingPermission") private AudioRecord open() {
        int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), size = Math.max(min, RATE * 2);       // one second: a busy phone must not lose a syllable
        for (int s : new int[]{MediaRecorder.AudioSource.VOICE_RECOGNITION, MediaRecorder.AudioSource.MIC}) try { AudioRecord r = new AudioRecord(s, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size); if (r.getState() == AudioRecord.STATE_INITIALIZED) return r; r.release(); } catch (RuntimeException e) { /* the next one */ }
        return null;
    }
    @Override public void run() {
        android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO); AudioRecord r = null; Ear e = new Ear(); boolean bad = false;
        try {
            if (!e.load(file(c)) || (r = open()) == null) { bad = true; return; } r.startRecording(); if (r.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) { bad = true; return; }
            short[] x = new short[PIECE]; int at = -1, tell = 0, zero = 0; Part[] mine = null;
            while (!stopped) {
                int n = r.read(x, 0, PIECE); if (n < 0) { bad = true; return; } if (n == 0) { if (++zero > 500) { bad = true; return; } Thread.sleep(5); continue; } zero = 0;
                if (fresh) { fresh = false; mine = parts; at = -1; }
                int k = 0; while (k < mine.length - 1 && bead >= mine[k].upto) k++;
                if (k != at) { at = k; e.clear(); if (k < mine.length) for (int i = 0; i < mine[k].s.length; i++) e.add(mine[k].s[i], mine[k].o[i]); }
                final int got = e.hear(x, n); if (stopped) return;
                if (got > 0) { bead += got; h.post(() -> { if (!stopped) out.heard(got, e.level(), ""); }); }
                if (++tell % 5 == 0) { final float l = e.level(); final String s = e.sounds(); h.post(() -> { if (!stopped) out.heard(0, l, s); }); }
            }
        } catch (Exception x) { bad = true; Facts.put("microphone", x.getClass().getSimpleName()); } finally {
            if (r != null) { try { r.stop(); } catch (RuntimeException x) { /* never began */ } r.release(); }
            if (bad && !stopped) h.post(() -> { if (now == this) now = null; if (!stopped) out.failed(); });
        }
    }
}
