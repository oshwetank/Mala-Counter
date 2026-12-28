# Platform research: volume keys, locked phones, old phones, stores

What each platform really allows, with the source. "Seen" means tested here; "read" means taken from documentation or source code.

## Android: volume keys while locked

A locked phone does not deliver key events to apps. Volume keys go to the system, which passes them to the active media session. An app can own that session.

| Android | What happens to a volume press when our session is "remote" | What this app does |
|---|---|---|
| 5 – 11 (API 21–30) | The press is handed straight to the session's `VolumeProvider` | Remote session. The phone's volume never moves |
| 12 – 15 (API 31–35) | From 12L the system only does so if the session belongs to a media route (`MediaSessionRecord.canHandleVolumeKey`) | Local session plus a silent track. The press moves the media volume; we read the volume ten times a second and put it back. (Not the "volume changed" broadcast: since Android 14 the system merges and delays it for background apps) |
| 16+ (API 36) | The restriction was relaxed again | Remote session |

- Read in the Android source, [frameworks/base](https://android.googlesource.com/platform/frameworks/base/+/refs/heads). API: [MediaSession](https://developer.android.com/reference/android/media/session/MediaSession), [VolumeProvider](https://developer.android.com/reference/android/media/VolumeProvider).
- A volume press does not wake a sleeping processor, so a partial wake lock is held while listening, for at most 20 idle minutes.
- The service listens only while the screen is off or the lock screen is up. In every other app the keys do their normal job.
- The service must start while the app is still visible ([background start limits](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)). It has type `mediaPlayback` ([service types](https://developer.android.com/develop/background-work/services/fgs/service-types)), which also meets [Android 17's background audio rules](https://developer.android.com/about/versions/17/changes/bg-audio).
- Some makers kill background services anyway: [Xiaomi](https://dontkillmyapp.com/xiaomi), [Vivo](https://dontkillmyapp.com/vivo), [Oppo](https://dontkillmyapp.com/oppo), [Samsung](https://dontkillmyapp.com/samsung). Each bead is written to disk as it is counted, so a kill stops counting but loses nothing.

## iPhone: volume keys while locked

- iOS has no volume key event. The public signal is [`AVAudioSession.outputVolume`](https://developer.apple.com/documentation/avfaudio/avaudiosession/outputvolume), which changes on each press. We read the change and move the volume back through [`MPVolumeView`](https://developer.apple.com/documentation/mediaplayer/mpvolumeview).
- A locked iPhone suspends an app that is not playing audio. Counting while locked therefore needs the `audio` background mode with a sound (or silence) playing.
- **Review risk.** [App Review guidelines](https://developer.apple.com/app-store/review/guidelines) 2.5.4 (background modes only for their purpose) and 2.5.9 (altering standard switches) can both be read against this. `Keys.countWhenLocked` in `ios/App/Keys.swift` turns the locked part off for a store build. The chosen tanpura or rain sound is a genuine use of background audio; silence is the weak case.
- Buttons on a [Live Activity](https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities) need the phone unlocked, so they do not solve it.
- Earphone next / previous buttons are the officially supported way to count without looking. Both platforms handle them.

## Web

A page cannot see volume keys on a phone, nor run while the phone is locked. The web app offers a dark "pocket" screen: the display stays on, black, and the whole surface counts. Locked counting needs the installed Android or iPhone app.

## Old phones

- Android 5.0 shipped with a WebView from [Chromium 37](https://developer.android.com/about/versions/android-5.0). Chrome dropped Android 5 after version 95 and [Android 8 and 9 after 138](https://support.google.com/chrome/thread/352616098/sunsetting-chrome-support-for-android-8-0-oreo-and-android-9-0-pie?hl=en).
- So scripts are compiled to ES5 and styles to Chrome 37 / Safari 11. Seen working in real Chromium 38 (2014) and 42 (2015).

## Stores

- Google Play requires new apps to [target API 36](https://developer.android.com/google/play/requirements/target-sdk). This app does.
- Every form, text and graphic for Google Play is ready in `store/`.
- The foreground service type has to be [declared in Play Console](https://support.google.com/googleplay/android-developer/answer/13392821).
