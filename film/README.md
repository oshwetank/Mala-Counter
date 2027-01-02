# The film of 1.3.0: state on 2 Jan 2027

One film in Hindi, 83 seconds, in two shapes: 16:9 and 9:16. The owner's wishes stand under "Videos" in `docs/handoff/owner-request.md`: a better hook, voices that are not monotone, the whole app, things that step out of the screen. The finished files go to the owner; they are not in the repository (`upload-texts.md` holds titles, texts and the credits that must go with them).

| Step | File |
|---|---|
| The real app, recorded on a fake clock | `cap.mjs` |
| Beads in large | `bake-big.mjs` (the same shader as the app) |
| Two macro shots of real-looking rudraksha (Blender as a Python module, about 11 s a frame) | `set.py`, `scenes.py`, `blend.sh` |
| Two voices, several readings of each line (Maya 2 Native: Ritvik and Ishwari) | `vo.py` |
| Each reading checked by speech recognition; the chosen ones with the moments of their words | `pick.py`, `best.json` |
| Where everything starts: scenes on the bars of the music (97 beats a minute), pictures on the words | `tl.py` |
| The film itself: one function `draw(t)` in a web page, photographed 30 times a second | `film.html`, `film.js`, `shoot.mjs` |
| Narration, music, and sounds made by code | `mix.py` |
| All together, and the subtitles in Hindi and English | `build.sh`, `subs.py` |

Paths point to `/home/user/film` and `/home/user/voice` (see `scripts/voice/README.md`). Music: Kevin MacLeod, "Vadodora Chill Mix", CC BY 4.0, from incompetech.com.

- **Only pictures without a share-alike condition** are used (CC0, public domain, CC BY, GODL-India): a CC BY-SA photo in a film may put the whole film under that licence. The deities shown large are chosen for this.
- Counting on a locked phone is left out: not confirmed on any real phone.
- Words that end in "जप" are heard as "जब" with this voice, so the text avoids them.
- In-between frames made by ffmpeg (`minterpolate`) tear the beads apart: render every frame.
- `old/` holds the scripts and texts of the first films (December 2026).
