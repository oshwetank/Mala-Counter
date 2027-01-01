<!-- Report of a research agent, 1 Jan 2027, stopped early because of time. Kept as delivered. Mentions of a scratchpad mean a machine that is gone. Check before relying on it. -->
# Spoken help, voice search, own photos

No repository files changed. Nothing below was compiled or run on a device. "Inferred" means no document states it.

**Main points**
- The photo picker (part c) already works: `onShowFileChooser` in MainActivity, canvas resize to 420×560 JPEG in `main.ts:494`, camera text in `ios/project.yml`.
- Android WebView has no `speechSynthesis`, so a Java bridge is needed: https://github.com/mdn/browser-compat-data/blob/main/api/SpeechSynthesis.json
- Ship recorded MP3 clips for the key lines and use system TTS for the rest.

## 1. Android TTS
Docs: https://developer.android.com/reference/android/speech/tts/TextToSpeech

- **Manifest:** needs the `<queries>` entry below. No permission is listed.
- **Missing voice:** `LANG_MISSING_DATA` (-1) means not downloaded, `LANG_NOT_SUPPORTED` (-2) means none. Order: clip → offline voice → text only. Do not read Hindi with an English voice. `Engine.ACTION_INSTALL_TTS_DATA` opens the installer; the docs say not to assume it succeeded.
- **Offline:** take voices where `!isNetworkConnectionRequired()` and `KEY_FEATURE_NOT_INSTALLED` is absent.
- **Languages:** Google's TalkBack list has Bangla, English, Gujarati, Kannada, Malayalam, Marathi, Nepali, Punjabi, Tamil, Telugu, Urdu. Odia, Assamese and Sanskrit are absent; I did not see the Hindi line. Check at run time. https://support.google.com/accessibility/android/answer/11101402
- **Focus:** I found no focus request in AOSP's TTS client or service, so request it ourselves. `MAY_DUCK` ducks other apps automatically from Android 8: https://developer.android.com/media/optimize/audio-focus
- **Own ambience is not ducked:** AOSP skips automatic ducking inside one uid (`FocusRequester.frameworkHandleFocusLoss`), and our `focus` listener ignores `LOSS_TRANSIENT_CAN_DUCK`. Add `setVolume(.15f,.15f)` there and `.5f` on GAIN.
- **Volume keys (inferred):** the silent track never requests focus, so TTS should not stop it. Still, speak only while visible and stop in `onPause`; the locked loop holds the media volume. On the counting screen the keys count beads, so nobody can turn speech up there. If `STREAM_MUSIC` is 0, show a mute sign.

```xml
<queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries>
```
```java
private TextToSpeech tts; private boolean ttsOk;
private final AudioManager.OnAudioFocusChangeListener hush = f -> {};
// onCreate
tts = new TextToSpeech(this, s -> ttsOk = s == TextToSpeech.SUCCESS);
tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
  .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
  public void onStart(String i) {} public void onDone(String i) { quiet(); }
  public void onError(String i) { quiet(); } public void onStop(String i, boolean b) { quiet(); } });
void quiet() { ((AudioManager) getSystemService(AUDIO_SERVICE)).abandonAudioFocus(hush); }

private Voice voice(String tag) {
  if (!ttsOk) return null; Locale l = Locale.forLanguageTag(tag);
  if (tts.isLanguageAvailable(l) < TextToSpeech.LANG_AVAILABLE) return null;
  try { for (Voice v : tts.getVoices()) { Set<String> f = v.getFeatures();
    if (v.getLocale().getLanguage().equals(l.getLanguage()) && !v.isNetworkConnectionRequired()
      && (f == null || !f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) return v; }
  } catch (RuntimeException e) { /* faulty engine */ }
  return null;
}
@JavascriptInterface public boolean canSay(String tag) { return voice(tag) != null; }
@JavascriptInterface public void say(String tag, String t) { runOnUiThread(() -> {
  Voice v = voice(tag); if (v == null || !visible) return; tts.setVoice(v);
  ((AudioManager) getSystemService(AUDIO_SERVICE)).requestAudioFocus(hush,
    AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
  if (tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "g") != TextToSpeech.SUCCESS) quiet(); }); }
// onPause: tts.stop(); quiet();   onDestroy: tts.shutdown();
```

## 2. Android voice search
Docs: https://developer.android.com/reference/android/speech/RecognizerIntent

- **Permissions:** `SpeechRecognizer` requires RECORD_AUDIO; the intent's page lists no permission. Inferred: the recogniser app uses its own microphone and network rights, so we need neither. Confirm on a phone.
- **Availability:** no `<queries>` needed just to start it; catch `ActivityNotFoundException`. To hide the button beforehand with `resolveActivity`, add a queries intent for `android.speech.action.RECOGNIZE_SPEECH`. https://developer.android.com/training/package-visibility/use-cases
- **Offline:** `EXTRA_PREFER_OFFLINE` (API 23) "may have no effect", and audio is "likely" streamed to servers. Leave it off: forcing it may fail without a model.
- **Languages:** Google named bn, gu, kn, ml, mr, ta, te, ur in 2017, with Hindi already there: https://india.googleblog.com/2017/08/type-less-talk-more-in-eight-indian.html. I found no current official list; pa, or, as, ne, sa unconfirmed. Fall back to hi-IN and match loosely against names in all scripts.

```java
@JavascriptInterface public void hear(String tag, String prompt) { runOnUiThread(() -> {
  try { startActivityForResult(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_WEB_SEARCH)
    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, tag).putExtra(RecognizerIntent.EXTRA_PROMPT, prompt)
    .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5), 3);
  } catch (RuntimeException e) { js("MalaHeard(null)"); } }); }
// onActivityResult
if (code == 3) { List<String> r = res == RESULT_OK && d != null
    ? d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null;
  js("MalaHeard(" + (r == null ? "null" : new JSONArray(r)) + ")"); }
```

**Play form:** "collect" means sending data from your app off the device; passing user data to another app counts as sharing, with an exception for user-initiated actions. https://support.google.com/googleplay/android-developer/answer/10787469. We never hold the audio, so "no audio collected or shared" looks right, but Google does not address this case. Privacy text: "When you tap the microphone, your phone's own speech app listens and may send your voice to its maker's servers. Mala Counter never receives the recording, only the words, and does not store them."

## 3. Own photo
`onShowFileChooser` is API 21+ and minSdk is 21, so older APIs do not matter. `ACTION_GET_CONTENT` returns a temporarily readable URI, so no storage permission is needed. https://developer.android.com/reference/android/webkit/WebChromeClient

Existing code, enough as it is:
```java
picker = cb; startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT)
  .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), 1); return true;
// result: picker.onReceiveValue(u == null ? null : new Uri[]{u});
```
Keep this rather than a data-URL bridge. Two cases to test: HEIC photos (currently only "✕") and sideways photos on old WebViews. Only if those fail, decode natively (`BitmapFactory` with `inSampleSize`) and return a small JPEG.

## 4. iPhone
- **Speaking:** MDN's data lists `speechSynthesis` for iOS WebViews from 7. Native `AVSpeechSynthesizer` is the safer choice because we control the audio session shared with `Keys.swift`. Set `usesApplicationAudioSession` deliberately and test it with the volume keys.
- **Voices:** Apple lists Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Nepali, Odia, Punjabi, Sanskrit, Tamil, Telugu, English (India); **not Urdu**. This is the current iOS, so check `speechVoices()` at run time (our minimum is iOS 14). https://www.apple.com/ios/feature-availability/
- **Recognition:** `SFSpeechRecognizer` crashes without `NSSpeechRecognitionUsageDescription` and sends audio to Apple unless on-device: https://developer.apple.com/documentation/speech/asking-permission-to-use-speech-recognition. It also needs `NSMicrophoneUsageDescription`. `webkitSpeechRecognition` in WKWebView needs the speech key too: https://bugs.webkit.org/show_bug.cgi?id=239816
- **Recommendation:** first version uses a normal search field and the keyboard's microphone key, with no new permission. Among our Indian languages, Apple lists dictation for **Hindi only**.
- **File input:** works natively in WKWebView; the repository already relies on it.

## 5. Web
- **`speechSynthesis`:** Chrome 33, Safari 7, Firefox 49. Voices depend on the device; check `getVoices()` again after `voiceschanged`.
- **`webkitSpeechRecognition`:** Chrome 33+ (may use a server), Safari 14.1+ (Siri must be on). Sources disagree on Firefox and Android WebView, so show the button only if the API exists, and never use it inside the Android shell.
- Source: https://caniuse.com/speech-recognition

## 6. Recorded clips: yes, for key lines

| Format | Size per minute | Chrome 37 | Safari 11 |
|---|---|---|---|
| MP3, 32 kbps mono | 240 KB | yes | yes |
| MP3, 24 kbps | 180 KB | yes | yes |
| AAC, 24 kbps | 180 KB | yes | yes |
| Opus, 16 kbps | 120 KB | yes | only in CAF |

Sizes are arithmetic. Support is caniuse browser data (https://caniuse.com/opus), not WebView tests. Use **MP3, 24 kbps mono**: one file everywhere, and both shells already serve it.

- **Sarvam** covers 11 languages: hi, bn, ta, te, mr, gu, kn, ml, pa, od, en. **No Assamese, Nepali, Sanskrit or Urdu.** It exports MP3. https://docs.sarvam.ai/api-reference-docs/text-to-speech/convert
- Its code is `od-IN`; Android and the web use `or-IN`.
- One minute × 11 languages ≈ 2 MB on top of 14 MB. Aim for 12–15 lines of 3–4 seconds.
- On Android, play clips through `MediaPlayer` and `openFd`, as the ambience does.

Clips work offline with no installed voice, which suits people who cannot read. Use system TTS for changing text (deity names, counts). For the other four languages use system TTS where present, or a human recording. Have native speakers check every clip.

**Still open:** real-phone tests of speech with the locked volume keys, recogniser languages on a cheap Android phone, and Sarvam's terms for shipping its audio (not checked).
