# Counting by voice

The owner's most important wish of 2 January 2027: the app hears the person say the mantra and moves the bead. It must be exact and quick, work with noise around and with a soft, low voice, and stay light. What others do, what was built, and how well it counts. **Nothing here has been tried by a person on a phone yet.**

## 1. What others do

| Way | Who | Why it is not enough here |
|---|---|---|
| Loudness: every burst of sound is one | Simple "voice" counters | A cough counts, a long mantra counts five times, soft japa not at all |
| The phone's speech recogniser, then a search for the words | Most japa apps with voice | Needs the internet or a big language pack, stops after some seconds, beeps, does not know Sanskrit, and the sound may leave the phone |
| A whole speech model inside the app | Research projects | 40 to 300 MB; old phones cannot keep up |
| A small network that knows one phrase | [Apple's "Hey Siri"](https://machinelearning.apple.com/research/hey-siri), [openWakeWord](https://github.com/dscripka/openWakeWord) | Right size, but each phrase is trained with thousands of voices; here there are 600 mantras and people add their own |
| A small network that knows **sounds**, and a search for any phrase spelled in them | [2104.01454](https://arxiv.org/abs/2104.01454), [2304.09585](https://arxiv.org/abs/2304.09585), [1811.10736](https://arxiv.org/abs/1811.10736), [2006.15418](https://arxiv.org/abs/2006.15418) | **This is what was built** |

## 2. What was built

1. **Front end.** 16 kHz sound becomes 40 bands of loudness every 10 ms, less the slow mean of each band. So a quiet voice, a dull microphone or a steady fan changes little.
2. **Network.** About 400,000 weights, one byte each (`web/ear/ear.bin`, about 420 KB). It looks back in time only and says for every 20 ms which of 26 speech sounds it hears. Sounds that Indian languages keep apart but soft voices blur (ka and kha, short and long i) are one.
3. **The mantra, spelled in sounds.** From its letters, by the same rules as in training (`sounds.ts`, `scripts/ear/ph.py`; `test/ear.test.mjs` compares them). Both ways of speaking are searched: Sanskrit "namaha shivaaya" and Hindi "namah shivaay". Text that cannot be spelled is learned: the person says it three times.
4. **Counting.** All the time the best explanation of the last seconds is sought as a row of [anything else, mantra, mantra, ...]. A mantra counts when its last sound has been heard and the explanation beats "anything else" by a margin. Om at the start, the last short a and the echo of h may be missing. Once four have been counted, a voice much fainter than the person's (a television in the next room) no longer counts.

The same arithmetic stands in C (`ear/ear.c`: web as WebAssembly of 15 KB, and the iPhone) and in Java (`Ear.java`: Android).

## 3. Privacy and the platforms

- The microphone is asked for only after a touch on its button, with an explanation first. Nothing is stored or sent; the Android app has no internet permission.
- **Android:** a service that uses the microphone must be [started while the app is in sight](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start) and name the [type `microphone`](https://developer.android.com/develop/background-work/services/fgs/service-types). It then goes on when the phone is locked. The source for speech recognition is used, because the one for calls cuts soft voices away.
- **iPhone:** `AVAudioEngine` with the session `playAndRecord`; the background mode `audio`, which the app has already, covers it.
- **Web:** the browser's echo and noise removal is switched off, for the same reason. A web page cannot listen while the phone is locked.
- In another app nobody is listened to: it stops.
- The sound behind the japa is turned down to a quarter while the app listens. With earphones it disturbs nothing.

## 4. Training

Made on an ordinary computer with `scripts/ear/`. Speech: [FLEURS](https://huggingface.co/datasets/google/fleurs) in Indian languages (CC BY 4.0) and [Sushrota](https://huggingface.co/datasets/prathoshap/sushrota-sanskrit-asr-data) Sanskrit (CC BY 4.0). Every sentence was also heard faster and slower, higher and lower, in rooms, under the noises of [MUSAN](https://www.openslr.org/17/) (CC BY 4.0), very soft, and as a whisper.
