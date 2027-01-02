# The film of 1.3.0: state on 2 Jan 2027, second cut

One film in Hindi, 87 seconds, in two shapes: 16:9 and 9:16. This cut answers points 1 to 3 of `docs/handoff/owner-request-4.md` (a professional narration, sound and picture together, no noise) and the later wish to say that the app is free and to end on the Google Play badge. It shows the app of 1.3.0, not counting by voice. The finished files go to the owner; they are not in the repository (`upload-texts.md` holds titles, texts, credits and what to know before publishing).

| Step | File |
|---|---|
| The real app, recorded on a fake clock | `cap.mjs` |
| Beads in large | `bake-big.mjs` (the same shader as the app) |
| Two macro shots of real-looking rudraksha (Blender as a Python module) | `set.py`, `scenes.py`, `blend.sh` |
| The narration: every sentence, its place in the recording, the measured moment of its words, and the subtitles | `words.json` |
| Where everything starts: scenes on the bars of the music (97 beats a minute), pictures exactly on the words | `tl.py` |
| The film itself: one function `draw(t)` in a web page, photographed 30 times a second | `film.html`, `film.js`, `shoot.mjs` |
| Narration, music, a bell and the click of beads; nothing else | `mix.py` |
| All together, and the subtitles in Hindi and English | `build.sh`, `subs.py` |

What was measured in the mix: -14.3 LUFS, true peak -1.7 dB; the voice lies 14 dB or more above everything else in every sentence; between the sentences the narration track is silent. **Nobody has listened to it here.**

- One narrator speaks the whole text, at one loudness, in two takes. Cutting single sentences from many takes is what made the first cut sound put together.
- The badge (`play-hi.png`) is Google's own Hindi picture, unchanged, with free space of a quarter of its height around it, as Google asks.

Paths point to `/home/user/film`. Music: Kevin MacLeod, "Vadodora Chill Mix", CC BY 4.0, from incompetech.com.

- **Only pictures without a share-alike condition** are used (CC0, public domain, CC BY, GODL-India): a CC BY-SA photo in a film may put the whole film under that licence. The deities shown large are chosen for this.
- Counting on a locked phone is left out: not confirmed on any real phone.
- In-between frames made by ffmpeg (`minterpolate`) tear the beads apart: render every frame.
- `old/` holds the scripts and texts of the first films (December 2026).
