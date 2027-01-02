# The recorded voice of the guide

1. `node scripts/voice/list.mjs say.json` prints what is recorded and what is missing, and writes every sentence with the name its clip must have.
2. `python make_voice.py say.json out --langs bn --tries 15` speaks them and checks each with speech recognition (words, key words, pitch of one person, loudness). Passing clips land in `final/<language>/`, beside `out`. Only missing or failing ones are made again.
3. Copy `final/<language>/` to `web/voice/<language>/` and run `npm test`: a language ships only when it is complete and has no clip left over.

It needs its own Python environment with PyTorch, transformers, scipy, soundfile, pyloudnorm, rapidfuzz, Praat (parselmouth) and ffmpeg; the code of [Maya 2 Native](https://github.com/MayaResearch/maya2-native) in `src/maya2-native`; the weights in `models/maya2` and `models/mimi`; and Meta's omniASR for the check. It runs on an ordinary computer, a little slower than speech. `list.mjs` is the only part that the build and the tests use.

Why this voice, and what was turned down: [voice.md](../../docs/research/voice.md).

# The recorded mantras

`python mantras.py <work folder> 4` says every mantra once, with the ready-made voices of the same model, and keeps of several readings the one whose **sounds** come nearest to the written mantra as an independent recogniser (omniASR) hears them. Voice and pace follow the character of the deity (`web/src/char.ts`, [sounds.md](../../docs/research/sounds.md)): mature and slow for Shiva, bright for Krishna, strong for Durga. Copy `<work folder>/m/*.ogg` and `*.m4a` to `web/voice/m/`; `npm test` checks that every clip belongs to a mantra.

- Sanskrit is given to the model in Devanagari and in Telugu letters, because its Telugu readers speak every final vowel.
- Not recorded: Arabic, Urdu, Tibetan and Chinese. No voice here says them properly, and words of the Quran should be recited by a person. There the phone stays silent and offers to record one's own.
- A recogniser cannot judge the length of vowels, the breath of a visarga or devotion. **Nobody has listened to them: a person who knows the mantras should, before a release.** A wrong one is simply deleted from the folder: the app then offers only "record".
