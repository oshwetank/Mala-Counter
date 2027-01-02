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
2. **Network.** About 1.4 million weights, one byte each (`web/ear/ear.bin`, 1.4 MB). It looks back in time only and says for every 20 ms which of 26 speech sounds it hears. Sounds that Indian languages keep apart but soft voices blur (ka and kha, short and long i) are one.
3. **The mantra, spelled in sounds.** From its letters, by the same rules as in training (`sounds.ts`, `scripts/ear/ph.py`; `test/ear.test.mjs` compares them). Both ways of speaking are searched: Sanskrit "namaha shivaaya" and Hindi "namah shivaay". The first time a mantra is counted by voice, the person is asked to say it three times, and what the network heard is searched beside the spelling: this cuts the errors to about a third. It can be skipped when the app can spell the mantra.
4. **Counting.** All the time the best explanation of the last seconds is sought as a row of [anything else, mantra, mantra, ...]. A mantra counts when its last sound has been heard and the explanation beats "anything else" by a margin: a wide one before the first mantra, a small one while the japa is running. Om at the start, the last short a and the echo of h may be missing. Once four have been counted, a voice much fainter than the person's (a television in the next room) no longer counts.

The same arithmetic stands in C (`ear/ear.c`: web as WebAssembly of 15 KB, and the iPhone) and in Java (`Ear.java`: Android).

## 3. Privacy and the platforms

- The microphone is asked for only after a touch on its button, with an explanation first. Nothing is stored or sent; the Android app has no internet permission.
- **Android:** a service that uses the microphone must be [started while the app is in sight](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start) and name the [type `microphone`](https://developer.android.com/develop/background-work/services/fgs/service-types). It then goes on when the phone is locked. The source for speech recognition is used, because the one for calls cuts soft voices away.
- **iPhone:** `AVAudioEngine` with the session `playAndRecord`; the background mode `audio`, which the app has already, covers it.
- **Web:** the browser's echo and noise removal is switched off, for the same reason. A web page cannot listen while the phone is locked.
- In another app nobody is listened to: it stops.
- The sound behind the japa is turned down to a quarter while the app listens. With earphones it disturbs nothing.

## 4. Training

Made with `scripts/ear/` (features on an ordinary computer, the network in two and a half hours on one rented graphics card, `train_gpu.py`). Speech: [FLEURS](https://huggingface.co/datasets/google/fleurs) in Indian languages (CC BY 4.0) and [Sushrota](https://huggingface.co/datasets/prathoshap/sushrota-sanskrit-asr-data) Sanskrit (CC BY 4.0). Every sentence was also heard faster and slower, higher and lower, in rooms, under the noises of [MUSAN](https://www.openslr.org/17/) (CC BY 4.0), very soft, and as a whisper.

## 5. How well it counts

Measured on 2 January 2027 with computer voices that were not in the training: eight voices, 19 mantras of several faiths, sittings of 18 mantras each. One saying was used for learning, other sayings were counted. The rules were tuned on 342 sittings; the numbers are from **342 others** (the same eight voices, each with other mantras). "Error" is the mean distance from the true count: 2 % is two beads in a mala of 108.

| Sitting | Error, after learning | Error, from the letters alone |
|---|---|---|
| Clean | 2.2 % | 3.1 % |
| Very soft, close to the hiss of the microphone | 0.3 % | 1.5 % |
| A steady fan | 0.1 % | 3.8 % |
| Without any pause between | 1.2 % | 3.8 % |
| A television in the room | 1.9 % | 5.0 % |
| Changing noises, 10 dB below the voice | 3.5 % | 12.4 % |
| An echoing room | 3.7 % | 9.9 % |
| The phone's noise filter cuts the sound | 3.1 % | 8.2 % |
| Whisper | 5.7 % | 11 % |

- **Counted though nobody said it:** two to three times in an hour of other people talking without a stop, seven times in an hour of loud noises (18 mantras). "Ram" alone is found in ordinary talk all the time (about 1,700 in an hour): for it, the room should be quiet.
- **Mixed up:** while one mantra is being counted, saying another that shares its words ("... namaha") is sometimes counted too.
- **Real people**, old public recordings from archive.org, from the letters alone, without a known true number: a Gayatri of 15 s was counted 96 times in 25 minutes without one gap, a Mahamrityunjaya 96 times with one gap, a Hare Krishna japa 204 times with 29 gaps. **Slowly sung** chants with instruments are mostly not counted: this is for the speaking voice.
- **Cost:** about 6 % of one core of a server processor; an old phone is perhaps five times slower. Not measured on a phone.
- **Not known:** real people at home, old voices, children, accents, a phone in a pocket. The first testers decide.

What made the difference on the way from 33 % error to 2 %: a larger network (a third fewer wrong sounds), learning, the wide and the small margin, and letting the last mantra count after a silence although its last sound was not heard. `scripts/ear/lab.py` runs the network once over all sittings, `tune.py` then tries a set of rules in seconds.
