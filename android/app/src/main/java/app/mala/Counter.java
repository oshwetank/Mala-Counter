package app.mala;

/** The counting rules of web/src/engine.ts, reduced to what is needed while the page is asleep. No Android imports, so it can be tested anywhere. */
final class Counter {
    static final int NONE = 0, BEAD = 1, ROUND = 2, MARK = 3, BACK = -1;
    /** Two real beads are never closer than this; a worn button bouncing is. */
    static final long BOUNCE_MS = 140;

    final String id, name, sub;
    final int n, swap; final int[] marks; final boolean vibrate;
    int pos, today; long last; private long heard;
    final StringBuilder journal = new StringBuilder(); private long day = -1;
    /** Beads of earlier locks that the page has not confirmed yet: "id|journal", joined with ';'. Written out again with every press, so that they cannot be overwritten. */
    String carry = "";

    Counter(String id, String name, String sub, int n, int pos, int today, int[] marks, boolean swap, boolean vibrate) {
        this.id = id; this.name = name; this.sub = sub; this.n = Math.max(1, n); this.pos = pos; this.today = today; this.marks = marks; this.swap = swap ? -1 : 1; this.vibrate = vibrate;
    }

    /** @param stamp the newest press the page knows: ours must be later even if the clock was set back, or the page takes them for repeats. @param at when `today` was true. */
    Counter since(long stamp, long at) { last = stamp; day = dayOf(at); return this; }
    private static long dayOf(long ms) { return (ms + java.util.TimeZone.getDefault().getOffset(ms)) / 86400000L; }
    String all() { return (carry.isEmpty() ? "" : carry + ";") + id + "|" + journal; }

    /** @param dir +1 volume up, -1 volume down, as pressed. */
    int press(int dir, long now) { long gap = now - heard; heard = now; return gap >= 0 && gap < BOUNCE_MS ? NONE : count(dir * swap, now); } // a held key keeps "bouncing", so it counts once

    int count(int d, long now) {
        now = Math.max(now, last + 1);                 // strictly increasing: the page uses the stamp to ignore repeats
        if (day >= 0 && dayOf(now) != day) { day = dayOf(now); today = 0; }   // past midnight; undo never reaches into yesterday
        if (d == 0 || (d < 0 && today <= 0)) return NONE;
        last = now; today += d;
        if (journal.length() > 0) journal.append(',');
        journal.append(now).append(d > 0 ? ":+" : ":-");
        if (d < 0) { pos = pos == 0 ? n - 1 : pos - 1; return BACK; }
        if (++pos >= n) { pos = 0; return ROUND; }
        for (int m : marks) if (m == pos) return MARK;
        return BEAD;
    }

    /** The media volume moved by `moved` steps since it was read `gap` ms ago: how many separate presses can that be? A held key moves it faster than fingers do. */
    static int presses(int moved, long gap) { int most = (int) Math.max(1, gap / BOUNCE_MS); return Math.max(-most, Math.min(most, moved)); }

    /** Android 12L-15 hand volume keys to a "remote" session only if it owns a routing session (AOSP MediaSessionRecord.canHandleVolumeKey). Some Android 12 builds already do. */
    static boolean remoteVolumeWorks(int sdk) { return sdk < 31 || sdk >= 36; }
}
