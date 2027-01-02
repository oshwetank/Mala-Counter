# Voice: speaking and listening

> **Since version 1.4.0** the app does ask for the microphone, but only for counting by voice and for a recording of one's own, both on the phone alone: [counting-by-voice.md](counting-by-voice.md). What stands here about "no microphone permission" is still true of voice **search**, which opens the phone's own speech app. Recorded mantras: [sounds.md](sounds.md).

What the platforms allow, checked on 1 January 2027, and what follows for this app. **Read** = the page or source code was opened. **Excerpt** = only a search extract. **Opinion** = our inference. **Nothing here has been run on a phone yet.** How people use voice: [ux.md](ux.md), 5.1.

## 1. Decisions

1. Key sentences of the guide are recorded clips inside the app; changing words (names, counts) use the phone's own voice, if it has one. No voice: text and the moving hand alone.
2. Voice search on Android starts the phone's own speech window. No microphone permission, no network permission.
3. The button shows a **speaking face** with a word, not a bare microphone. It is hidden where the phone has no speech app.
4. iPhone, first version: a search field and the microphone key of Apple's keyboard. No new permission.
5. Everything can also be found by pictures and by typing. Voice is never the only way.

**Built on 1 January 2027, in place of Sarvam's paid clips (section 6):** the sentences are spoken by the open model [Maya 2 Native](https://huggingface.co/maya-research/maya2-native), built-in voice "Vaidehi" (Apache 2.0; its codec [Kyutai Mimi](https://huggingface.co/kyutai/mimi) is CC BY 4.0; both read on the model pages). The voice is a synthetic persona, not a copy of a person, and the app says under "Pictures" that a computer made it. It runs on an ordinary computer, costs nothing and sends nothing anywhere.

- A clip goes in only if speech recognition hears the sentence, every key word is heard (जप, मुख, beads ...), and its pitch (median 165 to 245 Hz) fits the same person. **No person has listened to them: native listeners should.**
- **Recorded: hi, en, mr, bn, gu, pa, or, ta, te, kn, ml**, all by the same voice. 12 clips passed only the second recogniser and need a native listener most (Malayalam 3, Odia 1, Punjabi 5, Tamil 3). Speech recognition cannot judge vowel length or warmth.
- **Not recorded.** Assamese: the voice says স wrongly. Urdu: no voice with a clean licence found. Nepali: one free voice is flat, the other makes छुनुहोस् sound like सुनुहोस्. Sanskrit: nothing could check it. A human reader would be best for these four.
- Turned down for their licence: OmniVoice (non-commercial weights), Indic-Mio (part of its base model's training data is under a non-commercial licence). Maya's card calls its training speech licensed and synthetic, without a list.
- `node scripts/voice/list.mjs` shows what is recorded. A clip is named after its sentence, so a changed sentence is never read by an old clip, and a language ships only when it is complete; until then the phone's own voice speaks.
- The page plays them (`voice.ts`); on the iPhone the shell does, so that the ring switch does not silence them. Android carries the `.ogg`, the iPhone the `.m4a`.

## 2. Android: speaking

- The WebView has no `speechSynthesis` ([MDN data](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechSynthesis.json), read; [Chromium issue](https://issues.chromium.org/40417848), excerpt). A Java bridge to [`TextToSpeech`](https://developer.android.com/reference/android/speech/tts/TextToSpeech) is needed.
- Since Android 11 the manifest must name `android.intent.action.TTS_SERVICE` under `<queries>` ([docs](https://developer.android.com/training/package-visibility/use-cases), read). No permission is listed.
- Offline voices are those with `isNetworkConnectionRequired()` false and without [`KEY_FEATURE_NOT_INSTALLED`](https://developer.android.com/reference/android/speech/tts/TextToSpeech.Engine) (read). Choosing a voice that has this mark starts a download, and until then **another voice may speak**. So never choose one without asking.
- Another app's sound is turned down for us by the system. Our own tanpura is not, because both belong to one app: we must lower it ourselves ([source code](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/audio/FocusRequester.java), `frameworkHandleFocusLoss`, read in a mirror).

## 3. Android: listening

- [`ACTION_RECOGNIZE_SPEECH`](https://developer.android.com/reference/android/speech/RecognizerIntent) opens a window of the phone's speech app and returns only words. Its page asks for no permission, while the other way, [`SpeechRecognizer`](https://developer.android.com/reference/android/speech/SpeechRecognizer), says the app "must have" `RECORD_AUDIO` (both read).
- Android refuses to start some actions if an app names a permission it was not given. The list in the [source code](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/wm/ActivityTaskSupervisor.java) (`ACTION_TO_RUNTIME_PERMISSION`, read in a mirror) holds camera and phone calls, **not speech**. A developer who tried it reports that no permission check is needed ([blog, Japanese](https://bps-e.com/dev/android-005-014), excerpt). Together: **we need no `RECORD_AUDIO`.** High confidence; one try on a phone settles it. The speech app may ask for its own microphone permission.
- Starting it needs no `<queries>`; catch `ActivityNotFoundException`. To know **beforehand**, and hide the button, add `<queries>` for `android.speech.action.RECOGNIZE_SPEECH` ([docs](https://developer.android.com/training/package-visibility/use-cases), read). `android.speech.RecognitionService` is for the other way and is not needed.
- It is "likely to stream audio to remote servers". `EXTRA_PREFER_OFFLINE` exists since Android 6, but without a downloaded language it may simply fail (opinion). So without internet voice search often will not work: say so aloud and show the pictures.
- Never use the web page's own `webkitSpeechRecognition` inside the Android app: it would need the microphone permission.

## 4. Which languages

"Yes" = named on the maker's own page. It does not mean the voice is on a given phone: ask at run time.

| Language | Google voice | Google listening | Apple voice | Apple listening | Sarvam clips |
|---|---|---|---|---|---|
| Hindi | yes | yes | yes | yes, over the network | yes |
| English (India) | yes | yes | yes | yes | yes |
| Bengali, Gujarati, Kannada, Malayalam, Marathi, Tamil, Telugu | yes | yes | yes | no | yes |
| Punjabi | yes | doubtful | yes | no | yes |
| Urdu | yes | yes | **no** | no | **no** |
| Nepali | yes | yes | yes | no | **no** |
| Odia | doubtful | doubtful | yes | no | yes (`od-IN`) |
| Assamese | doubtful | doubtful | yes | no | **no** |
| Sanskrit | doubtful | none found | yes | no | **no** |

- Google voice: [TalkBack list](https://support.google.com/accessibility/android/answer/11101402?hl=en), read. Odia, Assamese and Sanskrit are missing there; [Wikipedia](https://en.wikipedia.org/wiki/Google_Text-to-Speech) lists them for Google's speech app (excerpt).
- Google listening: **no official list for the phone's speech window was found.** "Yes" = in Google's own [Chrome demo](https://www.google.com/intl/en/chrome/demos/speech.html) (read). Punjabi, Odia and Assamese are only in the [paid cloud service](https://docs.cloud.google.com/speech-to-text/docs/speech-to-text-supported-languages) (read), Sanskrit in neither.
- Apple: [feature list for iOS 27](https://www.apple.com/ios/feature-availability/), read. Dictation has only Hindi and English (India) of ours, and only English (India) works on the device. `SFSpeechRecognizer` has [the same languages as dictation](https://developer.apple.com/documentation/speech/sfspeechrecognizer/supportedlocales()) (read).
- Sarvam: [API page](https://docs.sarvam.ai/api-reference-docs/text-to-speech/convert), language codes checked: 11 languages. A [comparison site](https://zian.ai/tts-api-indian-languages) says Assamese is in preview (excerpt).

**So (opinion):** for Punjabi, Odia, Assamese and Sanskrit offer listening in Hindi, and match loosely against names in all scripts. Urdu, Nepali, Assamese and Sanskrit have no recorded clips from Sarvam: Urdu and Nepali speak with the phone's voice on Android; Assamese, Sanskrit, and Urdu on the iPhone stay silent unless somebody records them. Never let a Hindi or English voice read another language without the person knowing.

## 5. iPhone

- [`AVSpeechSynthesizer`](https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer) needs no permission text that we found. [`usesApplicationAudioSession`](https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer/usesapplicationaudiosession) decides whether it shares our sound session with the volume keys (`Keys.swift`): set it on purpose and test.
- `SFSpeechRecognizer` must [ask permission](https://developer.apple.com/documentation/speech/asking-permission-to-use-speech-recognition) and uses Apple's servers unless the language works on the device. For Hindi alone that is not worth two permission questions now.

## 6. Recorded clips: may we ship Sarvam's audio?

**Yes, by its own words.** Exported audio may be used in "shipped, sold products, including games, apps", and the right stays after the account is closed ([licensing page](https://docs.sarvam.ai/api/getting-started/commercial-licensing), read). The output is assigned to the user ([EULA](https://www.sarvam.ai/eula), read). If the papers disagree, the [Terms of Service](https://www.sarvam.ai/terms-of-service) win (read in parts). Conditions:

- Made on the owner's account **with credits being used up**. Trial output "may be restricted to non-commercial use", so make the final clips with bought credits and keep the bill.
- Not sold or handed on as loose audio files or a sound library. Clips as part of this app are not that; to be safe the repository should not offer them as a sound pack (opinion).
- Not passed off as a human voice. The [privacy policy](https://www.sarvam.ai/privacy-policy) makes the user responsible for telling people that it is AI (excerpt): one line beside the picture credits is enough (opinion).
- Ready-made voices only. A cloned voice needs that person's consent.

Native speakers must check every clip before it ships.

## 7. Google Play's data form

Read: [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [User data](https://support.google.com/googleplay/android-developer/answer/10144311). "Collect" means sending data **from our app** off the phone. Handing user data to another app on the phone counts as "sharing", except after an action of the user who expects it.

- We hand over only the language and a prompt. The voice goes straight to the speech app; we get words, use them on the phone and do not keep them.
- **So the answers stay "no data collected, no data shared" (opinion, medium to high confidence).** Google does not describe this case. Without `RECORD_AUDIO` there is no microphone declaration or consent screen to add.
- "Nothing can leave the phone" is no longer true as a sentence about voice search. Before this ships, `PRIVACY.md`, the store text and the comment in the manifest must say: *When you tap the speaking face, your phone's own speech app listens and may send your voice to its maker. Mala Counter never receives the recording, only the words, and does not store them.* Say it once in the app too.

## 8. To test on a phone

1. Voice search with no microphone permission in our manifest, also on a phone without Google's app.
2. What the speech window does without internet, and with Punjabi, Odia, Assamese, Nepali.
3. Speech together with the volume keys, the silent track and the tanpura; no bead lost before, during or after.
4. Which offline voices a cheap phone really has in each language.
