package app.mala;
/** Runs the ear of Android on a plain computer: EarRun ear.bin sound.raw ways... (each way "sounds/may-lack" as letters from 'A'). Prints the moments (in blocks of 320 samples) at which it counted. */
final class EarRun {
    public static void main(String[] a) throws Exception {
        Ear e = new Ear(); if (!e.load(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(a[0])))) throw new Exception("ear.bin"); byte[] r = java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(a[1]));
        for (int i = 2; i < a.length; i++) { String[] w = a[i].split("/"); byte[] s = new byte[w[0].length()], o = new byte[s.length]; for (int k = 0; k < s.length; k++) { s[k] = (byte) (w[0].charAt(k) - 'A'); o[k] = (byte) (w[1].charAt(k) - 'A'); } if (!e.add(s, o)) throw new Exception("way " + i); }
        java.nio.ShortBuffer b = java.nio.ByteBuffer.wrap(r).order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer(); short[] x = new short[320]; StringBuilder s = new StringBuilder(); long t = System.nanoTime();
        for (int i = 0; b.remaining() >= 320; i++) { b.get(x); for (int n = e.hear(x, 320); n > 0; n--) s.append(i).append(' '); }
        System.out.println(s.toString().trim()); System.out.println(e.sounds()); System.out.println((System.nanoTime() - t) / 1000000);
    }
}
