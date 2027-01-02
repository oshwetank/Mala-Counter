# The recorded voice of the guide

1. `node scripts/voice/list.mjs say.json` prints what is recorded and what is missing, and writes every sentence with the name its clip must have.
2. `python make_voice.py say.json out --langs bn --tries 15` speaks them and checks each with speech recognition (words, key words, pitch of one person, loudness). Passing clips land in `final/<language>/`, beside `out`. Only missing or failing ones are made again.
3. Copy `final/<language>/` to `web/voice/<language>/` and run `npm test`: a language ships only when it is complete and has no clip left over.

It needs its own Python environment with PyTorch, transformers, scipy, soundfile, pyloudnorm, rapidfuzz, Praat (parselmouth) and ffmpeg; the code of [Maya 2 Native](https://github.com/MayaResearch/maya2-native) in `src/maya2-native`; the weights in `models/maya2` and `models/mimi`; and Meta's omniASR for the check. It runs on an ordinary computer, a little slower than speech. `list.mjs` is the only part that the build and the tests use.

Why this voice, and what was turned down: [voice.md](../../docs/research/voice.md).
