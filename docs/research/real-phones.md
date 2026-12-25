# Real phones: why locked counting can fail, and a design that holds

Written 25 Dec 2026 after the owner's report "it does not count when the phone is closed". Phone model unknown. Nothing here was tried on a real phone by us.
Marks: **read** = taken from source code, documentation or a report by someone else (link given). **seen** = seen in our own code or CI. **guess** = our conclusion, not proven.

## Short answer

1. First ask which app was tested. The web page can never count while locked, and it does not say so (**seen**: `web/src/main.ts` only hides the row).
2. On Android 5-11 and 16+ our service plays **no sound at all** (**seen**: `listen()` starts the silent track only in `watchVolume()`). A phone maker's battery manager then sees an idle app and freezes it. This exact fault, with this exact cure, is documented on vivo.
3. On Android 12-15 we depend on putting the volume back. If the phone refuses, counting stops at the end of the volume range.
4. The CI test cannot see any of this: stock Android, always on charge, about 20 seconds locked.

## 1. Likely faults, ranked

| # | Fault | Android | Confidence | Evidence |
|---|---|---|---|---|
| A | Owner tested the web preview, or an iPhone | any | cannot be known; ask | **seen** |
| B | Maker freezes the app, or drops the volume keys, because no Android sound is playing | our remote route: 5-11, 16+ | high as a real fault; high for vivo/iQOO, medium for others | A player developer read the logs of a vivo iQOO 15 (Android 16): the phone "freezes app in 1-5 seconds on screen off, volume keys dropped when screen is off". Playing silence through Android's own audio cured it. **read** [logs](https://forum.powerampapp.com/topic/31319-poweramp-builds-1026-1032/page/19), [cure](https://forum.powerampapp.com/topic/31319-poweramp-builds-1026-1032/page/20) |
| C | Freezer or cleaner stops us in spite of the foreground service and the wake lock | all | medium | Samsung froze a foreground service after 3 minutes, switched its wake lock off, and thawed it "reason: charging". **read** [tracker](https://issuetracker.google.com/issues/179644471). Xiaomi's freezer skips an app that uses GPS, audio or the vibrator (`AurogonImmobulusMode`, `isUidActive`). **read** [decompiled code](https://github.com/chrmhoffmann/miui-services/tree/main/sources/com/miui/server/greeze) |
| D | The phone refuses `setStreamVolume`. With the volume already at maximum, volume-up then changes nothing and **no** press is counted; from the middle it stops after some presses | local route: 12-15 | medium on OnePlus / Oppo / Realme, low elsewhere | OxygenOS "blocks the normal way for an app to set the media volume"; the default media route still works. Tested by its author on OxygenOS 17 only. **read** [Fine Volume](https://github.com/bisak/fine-volume). Older versions: **guess** |
| E | Do-not-disturb that also silences media. The key then does not move the volume | 12-15 | low to medium (people do switch it on for puja) | `volumeAdjustmentAllowedByDnd` **read** [AudioService](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/audio/AudioService.java) |
| F | Loud-sound limit with earphones: volume-up is refused above the safe level | 12-15 | low | `willDisplayWarningAfterCheckVolume`, same file. **read** |
| G | A music app takes the first place in the session list while locked, so its volume moves and we hear nothing | remote route | low | `MediaSessionStack.onPlaybackStateChanged` moves a session that starts playing to the top. **read** [source](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/media/MediaSessionStack.java) |
| H | Phone not locked from the counting screen (home first, then lock), or app swiped away | all | medium as a misunderstanding | By our design: `onStop` and `onTaskRemoved` stop the service. **seen** |

### Checked and not the cause (stock Android)

- **Other sessions, focus, position, speed.** Stock Android picks the first session whose state is "playing" and that can handle volume. It does not ask for sound, focus, position or speed. **read** [stack](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/media/MediaSessionStack.java), [state](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/media/java/android/media/session/PlaybackState.java). Still use speed 1 and unknown position, as [Japa](https://github.com/bobstrickland/Japa) and Fine Volume do.
- **Screen off.** The key goes to `sendVolumeKeyEvent(..., musicOnly = true)`. "Music only" matters only if *no* session is found: then the press is thrown away unless the music stream is active. **read** [PhoneWindowManager](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/policy/PhoneWindowManager.java), [MediaSessionService](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/media/MediaSessionService.java). So a running silent track also saves the case where our session is passed over.
- **A track of zeros.** "Stream active" is kept by the audio policy per output, not by loudness ([AudioPolicyManager](https://android.googlesource.com/platform/frameworks/av/+/refs/heads/android14-release/services/audiopolicy/managerdefault/AudioPolicyManager.cpp)). While it runs, the system's audio thread holds its own wake lock ([Threads.cpp](https://android.googlesource.com/platform/frameworks/av/+/refs/heads/android14-release/services/audioflinger/Threads.cpp)): a second guard if ours is switched off. **read**
- **Notification permission.** Not needed to start a foreground service, and media-session notifications are exempt. **read** [docs](https://developer.android.com/develop/ui/views/notifications/notification-permission). Do not ask for it.
- **Start limits.** We start in `onPause`, still visible: allowed. **read** [docs](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start). But a refusal is swallowed silently (**seen**, `start()`), so it must be recorded.
- **Android 16 / 17 sound rules.** On 17, sound and volume calls from the background need a foreground service; we have one, started while visible. **read** [docs](https://developer.android.com/about/versions/17/changes/bg-audio)
- **Volume 0.** We move it to 1 first. **seen**

### The Android number is the wrong test for the route

`canHandleVolumeKey` changed inside versions. **read**, compared by tag:

| Tag | Remote session without a media route |
|---|---|
| 12.0.0_r1 | works |
| [12.0.0_r26](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-12.0.0_r26/services/core/java/com/android/server/media/MediaSessionRecord.java) to [15.0.0_r1](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r1/services/core/java/com/android/server/media/MediaSessionRecord.java) | skipped |
| [15.0.0_r36](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r36/services/core/java/com/android/server/media/MediaSessionRecord.java), [16.0.0_r1](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-16.0.0_r1/services/core/java/com/android/server/media/MediaSessionRecord.java), 17.0.0_r1 | works |

Users also report it working on Samsung 13 and some OnePlus 12. **read** [tracker](https://issuetracker.google.com/issues/201546605). A skipped session is passed over, not fatal: the search goes on to the next one.

### Other points

- **Volume steps.** OxygenOS has 160 levels and one press moves 10. **read** [Fine Volume](https://github.com/bisak/fine-volume). Our `presses()` caps this correctly (**seen**), but the resting level must be a full step from both ends, not `max - 1`.
- **Xiaomi.** Two quick volume-down presses while locked can open the camera, but not while sound is playing. **read** [decompiled code](https://github.com/chrmhoffmann/miui-services/blob/main/sources/com/android/server/policy/BaseMiuiPhoneWindowManager.java). One more reason for the silent track.
- **Fingerprint under the glass.** On a Mi A3 the volume keys were dead with the screen off until the fingerprint icon was switched off. **read** [report](https://xdaforums.com/t/volume-keys-not-working-when-screen-is-off-locked.3961373)
- **Bluetooth earphones.** They report volume back; that could be read as a press on the local route. **guess**. The remote route is free of it.
- **Slow phone, home button.** `onPause` asks for a foreground service and `onStop` may stop it before it has called `startForeground`; Android then crashes the app (`SERVICE_FOREGROUND_CRASH_MSG`). **read** [ActiveServices](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/am/ActiveServices.java). Unlikely, cheap to avoid.

## 2. Ways to count, ranked

| Way | Reliability | Play risk | Verdict |
|---|---|---|---|
| **Pocket mode, proximity**: our page stays in front; `PROXIMITY_SCREEN_OFF_WAKE_LOCK` turns the display off in a pocket or face down | Best expected with a dark display. The phone stays awake, so keys arrive as normal key events and nothing freezes. **read** [PowerManager](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/core/java/android/os/PowerManager.java), [Notifier](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/power/Notifier.java). OnePlus once blocked volume keys in this state during calls "by design". **read** [2017](https://community.oneplus.com/thread/708459) | none; needs only `WAKE_LOCK` | Build |
| **Pocket mode, black**: screen on, black, lowest brightness, touches ignored, hold to leave | Certain: ordinary key events. Another japa app chose only this. **read** [example](https://charyxlabs.tech/apps/mala-japa-counter) | none | Build; the certain fallback |
| `setShowWhenLocked(true)` on the counting screen | After power, one more press shows the mala and keys work again; reported as a workaround. **read** [tracker, #197](https://issuetracker.google.com/issues/201546605). Does nothing while the display is off. Shows the mala without unlocking | none | Build, as a choice |
| **Two sessions + silent track + volume reading** (section 3) | Good on stock; much better on makers' phones than now | medium: the service type is for user-started playback ([Play](https://support.google.com/googleplay/android-developer/answer/13392821)); a chosen tanpura or rain sound is the honest case | Build; main way for a truly locked phone |
| Earphone next / previous, Bluetooth ring | Good; goes to the app that last played sound, so it too wants the track | none | Keep |
| +1 on the lock-screen notification | Works, but needs the screen lit and a look | none | Keep |
| Own MediaRouter2 route | A stock workaround for 12-15; reported not to work on 12.1. **read** [tracker, #193](https://issuetracker.google.com/issues/201546605) | low | No: heavy, not better |
| Accessibility key filter | Gets **no** keys with the screen off: the filter skips events not passed to the user. **read** [source](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/accessibility/java/com/android/server/accessibility/AccessibilityInputFilter.java); Key Mapper needs root for it. **read** [docs](https://keymapper.app/includes/trigger-options/trigger-when-screen-off) | high: [declaration and disclosure](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en) | No |
| Double press of power | Opens the camera or is the emergency gesture; no public event for apps. **guess** | - | No |

**iPhone.** Developers report that `outputVolume` no longer follows changes made in the background on iOS 18, even with background audio; one says background audio helped. **read** in search extracts only, the page itself did not open: [1](https://developer.apple.com/forums/thread/813242), [2](https://developer.apple.com/forums/thread/799104). One counter says plainly "use Pocket mode instead of locking the phone" ([SnapCount](https://snapcount.app/docs/apps)); another claims locked counting ([listing](https://mwm.ai/apps/tasbeeh-volume-button-counter/6762412198)). So: Pocket mode first on iPhone, locked counting as a bonus after a real test. Playing only silence is a known review risk. **read** [plugin notes](https://github.com/boogie/cordova-plugin-boogie-volumebuttons)

## 3. The robust locked design (Android)

1. On **every** Android version start the silent track in `listen(true)`. After `play()` check `getState()` and `getPlayState()`; every few seconds check that it still plays and rebuild it if not. If tanpura or rain is on, use that instead.
2. **Two sessions**, both "playing", unknown position, speed 1, both with the callback: L local, made active first; R remote with the `VolumeProvider`, made active last, so on top. If R may take the key, `onAdjustVolume` counts it. If not, the search falls to L, the volume moves, and the reader counts it. No version test. (**guess** from the stock source above; prove it in CI on 29, 33-36.)
3. Always read the volume as well. One press must arrive by one way only; the 140 ms rule guards a phone that sends both. Note which way arrived.
4. Resting level: `step = max > 100 ? 10 : 1`, `base = clamp(now, step, max - step)`. After setting, read back. If refused, try `MediaRouter.getDefaultRoute().requestSetVolume(base)` (as [Fine Volume](https://github.com/bisak/fine-volume/blob/main/app/src/main/java/io/github/bisak/finevolume/Volume.java) does), then `adjustStreamVolume` step by step. If all fail, record it and recommend Pocket mode.
5. If a player takes the top place: set R to paused and playing again, at most 6 times in 10 s (the same limit as Fine Volume).
6. In `onStop` send the service a stop action rather than `stopService`.
7. Cost: silence uses battery. The same developer first said "50%+", later measured a "minimal increase" on an iQOO. **read** (links in B). Keep the 20-minute idle stop.

## 4. The buzz when a mala completes

- Android 10-17: a background app may vibrate only with certain usages; `USAGE_ALARM` is one, and is allowed in battery saver too. We already use it. **read** [10](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android10-release/services/core/java/com/android/server/VibratorService.java), [13](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android13-release/services/core/java/com/android/server/vibrator/VibrationSettings.java), [15](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android15-release/services/core/java/com/android/server/vibrator/VibrationSettings.java)
- It is still blocked by: the phone's main vibration switch or alarm vibration set to off (13+), some phones on a wireless charger (15+) (same files), and do-not-disturb that also blocks alarms. **read** [ZenModeHelper](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/notification/ZenModeHelper.java)
- **A fault of ours:** a new vibration replaces the running one of equal rank ([VibratorManagerService](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android15-release/services/core/java/com/android/server/vibrator/VibratorManagerService.java), **read**). The round buzz lasts 610 ms; the next bead's 26 ms tick cuts it off. People chanting fast may never feel it (**seen** in `after()` and `buzz()`).
- Do: round pattern on 600, off 150, on 600, off 150, on 900 ms (2.4 s) at full strength (`createWaveform(timings, amplitudes, -1)`, 255; the length is a **guess**, test in a pocket). For those 2.4 s bead ticks stay silent but are still **counted**. The page needs the same rule. When the goal is reached, play it twice.
- A freeze (B, C) also kills the buzz: the same cure serves both.
- iPhone: Core Haptics stops in the background ([Apple](https://developer.apple.com/documentation/corehaptics/preparing-your-app-to-play-haptics)). `AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)` is reported to work there with the audio background mode ([report](https://stackoverflow.com/questions/21173798/ios-background-service-vibrate-phone), 2014-15), and not while recording. Strength and length are fixed: send it three times, 0.6 s apart. **read**; not tested on a locked phone.

## 5. Settings the user must change, by maker

Always also: open recent apps and lock the app's card; switch battery saver off. Names move between versions.

| Maker | Path | Direct page (each may be missing) |
|---|---|---|
| Xiaomi, Redmi, Poco | Settings > Apps > Mala > Battery saver (or Power) > **No restrictions**; Settings > Apps > **Background autostart** > on. [1](https://llcloud.app/guides/stop-xiaomi-killing-apps/), [2](https://howtosimply.com/guides/how-to-allow-autostart-for-an-app-on-a-xiaomi-phone), [3](https://dontkillmyapp.com/xiaomi) | `com.miui.powerkeeper/.ui.HiddenAppsConfigActivity` + extra `package_name`; `com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity` |
| vivo, iQOO | Settings > Battery > **Background power consumption management** > Mala > allow; Settings > Apps > Autostart > on. [1](https://llcloud.app/guides/stop-vivo-killing-apps), [2](https://dontkillmyapp.com/vivo) | `com.vivo.permissionmanager/.activity.BgStartUpManagerActivity`; `com.iqoo.secure/.ui.phoneoptimize.BgStartUpManager` |
| Oppo, Realme | Settings > Apps > App management > Mala > Battery usage > **Allow background activity**, **Allow auto launch**. [1](https://llcloud.app/guides/stop-oppo-realme-killing-apps), [2](https://dontkillmyapp.com/realme) | `com.coloros.safecenter/.permission.startup.StartupAppListActivity`, then `.startupapp.StartupAppListActivity` |
| OnePlus | The same as Oppo. [1](https://llcloud.app/guides/stop-oneplus-killing-apps) | `com.oneplus.security/.chainlaunch.view.ChainLaunchAppListActivity` (old) |
| Samsung | Settings > Battery > Background usage limits > **Never auto sleeping apps** > + Mala; app info > Battery > **Unrestricted**. [1](https://www.samsung.com/us/support/answer/ANS10002534), [2](https://dontkillmyapp.com/samsung) | Official: action `com.samsung.android.sm.ACTION_OPEN_CHECKABLE_LISTACTIVITY`, package `com.samsung.android.lool`, extra `activity_type` = 2. [Samsung](https://developer.samsung.com/mobile/app-management.html) |
| Motorola, others | Settings > Apps > Mala > App battery usage > tap the words > **Unrestricted**. [1](https://dontkillmyapp.com/motorola) | app info page |

- Names of the pages: **read** in [AutoStarter](https://github.com/judemanutd/AutoStarter/blob/master/autostarter/src/main/java/com/judemanutd/autostarter/AutoStartPermissionHelper.kt), [a 2026 list](https://www.codewithkarani.com/blog/oem-autostart-battery-optimisation-android-deep-links) and [another](https://github.com/thtbee/nectarlink/blob/main/android/app/src/main/kotlin/app/nectarlink/android/core/BackgroundAccess.kt). Undocumented except Samsung's.
- Open safely: try each inside `try { startActivity } catch (RuntimeException)` (missing page, or not exported: `SecurityException`), then `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`, then `ACTION_APPLICATION_DETAILS_SETTINGS`. Do not ask the package manager first: Android 11+ hides other packages.
- **`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`**: Play forbids the direct request unless the core function breaks without it, and its list of accepted cases has no counter or player. **read** [docs](https://developer.android.com/training/monitoring-device-state/doze-standby#exemption-cases). Do not declare it in the store build. Opening the settings list needs no permission; `isIgnoringBatteryOptimizations()` may be read freely. Stock foreground services with a wake lock do not need the exemption for this; makers have their own lists.

## 6. Self-test ("Does it count when closed?")

Offer it after the first mala, and as a row in settings. One picture per step, few words.

1. "Press the power button." Start the service as in real use, with a test counter that never touches real totals.
2. "Wait 10 seconds. Press volume up 3 times." Buzz at the first press that arrives. (vivo freezes within 1-5 seconds, so a test without the wait would pass wrongly.)
3. "Unlock."
4. Result: 3 = green tick. 0-2 = the maker's settings page, then test again. Fails twice = switch Pocket mode on as the usual way.
5. A longer test, "keep it closed for 5 minutes, off the charger, then press 3 times", because Samsung froze after 3 minutes and never on charge.

Write each fact to a file when it happens, so that a kill leaves a trace. One screen for a screenshot, no personal data:

| Group | Facts |
|---|---|
| Phone | maker, model, Android number, security patch, `Build.DISPLAY`, app version, web or app |
| Start | service asked / started / refused (exception name), `startForeground` result, time from pause to start |
| Screen | screen-off heard (time), or found by looking; screen on; unlocked |
| Alive | a mark every second while locked: count and **longest gap** (over 3 s = frozen or asleep); process id before and after; on 11+ last `getHistoricalProcessExitReasons` |
| Keys | arrivals by route (remote, volume, earphone); last 10 as time and way; presses dropped by the 140 ms rule |
| Volume | maximum, start, resting, now; steps seen; "put back" tried / refused; fixed volume; output (speaker, wired, Bluetooth) |
| Sound | track state, play state, `getPlaybackHeadPosition` moves; `isMusicActive`; other active players (number only) |
| Limits | battery saver, `isIgnoringBatteryOptimizations`, `isBackgroundRestricted`, standby bucket, do-not-disturb filter, ringer mode, charging |
| Buzz | has vibrator, amplitude control, last pattern sent |

How to read it: no service = start fault. Long gap = freezer (B, C). No gap, no keys, volume unmoved = keys dropped or do-not-disturb (B, E). Volume moved but not put back = D.

## 7. Order of work

1. Ask the owner: phone model; installed app or web page; does the app count on volume keys while open?
2. Silent track on all versions, two sessions, checked volume reset (section 3).
3. Long protected round buzz (section 4).
4. Pocket mode: volume keys, proximity, lowest brightness (section 2).
5. Self-test and facts screen (section 6); maker pages (section 5). A web page must say that closed counting needs the app.
6. CI: `dumpsys battery unplug`, 5 minutes locked, music volume at maximum and at 0, a run where the volume may not be set, and a round completed at speed.
