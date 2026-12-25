package app.mala;
import static org.junit.Assert.*;
import org.junit.Test;
public class CounterTest {
    static Counter c(int n, int pos, int today, boolean swap, int... marks) { return new Counter("x", "", "", n, pos, today, marks, swap, true); }
    @Test public void roundAndBack() {
        Counter c = c(3, 0, 0, false); long t = 1000;
        assertEquals(Counter.BEAD, c.press(1, t += 500)); assertEquals(Counter.BEAD, c.press(1, t += 500)); assertEquals(Counter.ROUND, c.press(1, t += 500)); assertEquals(0, c.pos);
        assertEquals(Counter.BACK, c.press(-1, t += 500)); assertEquals(2, c.pos); assertEquals(2, c.today); assertEquals("1500:+,2000:+,2500:+,3000:-", c.journal.toString());
    }
    @Test public void neverBelowToday() { Counter c = c(108, 5, 0, false); assertEquals(Counter.NONE, c.press(-1, 1000)); assertEquals(5, c.pos); assertEquals("", c.journal.toString()); }
    @Test public void heldKeyCountsOnce() { Counter c = c(108, 0, 0, false); long t = 1000; for (int i = 0; i < 40; i++) c.press(1, t += 50); assertEquals(1, c.today); }
    @Test public void swapAndMarks() { Counter c = c(100, 32, 32, true, 33, 66); assertEquals(Counter.MARK, c.press(-1, 1000)); assertEquals(33, c.pos); }
    @Test public void clockGoingBackKeepsOrder() { Counter c = c(9, 0, 0, false); c.count(1, 5000); c.count(1, 4000); assertEquals("5000:+,5001:+", c.journal.toString()); }
    @Test public void stampsAlwaysPassWhatThePageKnows() { Counter c = c(9, 0, 0, false).since(9000, 9000); c.count(1, 5000); assertEquals("clock set back", "9001:+", c.journal.toString()); }
    @Test public void undoStopsAtMidnight() { Counter c = c(108, 5, 5, false); long noon = 1767600000000L; c.since(0, noon); assertEquals(Counter.BACK, c.count(-1, noon + 1000)); assertEquals(Counter.NONE, c.count(-1, noon + 86400000L)); assertEquals(Counter.BEAD, c.count(1, noon + 86400001L)); assertEquals(1, c.today); }
    @Test public void earlierLockIsNotOverwritten() { Counter c = c(9, 0, 0, false); c.carry = "a|1:+"; c.count(1, 5000); assertEquals("a|1:+;x|5000:+", c.all()); }
    @Test public void volumeSteps() { assertEquals(1, Counter.presses(1, 1, 100)); assertEquals(-1, Counter.presses(-1, 1, 100)); assertEquals("held key", 1, Counter.presses(3, 1, 100)); assertEquals("phone was stuck for a second", 3, Counter.presses(3, 1, 1000)); assertEquals(0, Counter.presses(0, 1, 1000)); }
    @Test public void fineVolumeSteps() { assertEquals("one press moves ten of 150 levels", 1, Counter.presses(10, 10, 1000)); assertEquals("or only five", -1, Counter.presses(-5, 10, 1000)); assertEquals(2, Counter.presses(20, 10, 1000)); }
}
