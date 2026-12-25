# Mala: start here

Multi-faith japa / tasbih / rosary counter. `README.md` = what it is and how to build. `docs/research/` = why, with sources. `data/SCHEMA.md` = data format. This file = rules, state and traps.

## What the owner asked for
- A visual bond with the deity, not a mere counter. Many deities and faiths, a few main ones first. Genuine-looking 3D malas in many materials, following real counting customs.
- Extremely light, works on very old phones. Little text, simple navigation. Hindi first, plus the major Indian languages, Sanskrit and Urdu.
- Tap to count; volume keys count forward and back, also with the phone locked. Folders, days, totals per deity.
- Android + iPhone + web now. Raspberry Pi is a long-term idea only.
- Keep GitHub always updated. Accuracy above all: verify, question assumptions, say plainly what is not tested.

## Rules
- No runtime libraries, no ads, no login, no network permission. ES5 output; CSS for Chrome 37 / Safari 11 (old WebViews go blank on newer syntax).
- Never lose a bead. Time presses when they are MADE (event clock, own thread), never when handled. `scripts/stall_test.mjs` guards this.
- Islamic entries never show a picture. Mantras marked `diksha` are filtered out at build.
- A picture ships only with a licence record in `assets/deity/CREDITS.json` and a thumbnail (`python3 scripts/thumbs.py`). Its file name must be an entity id.
- The counting rules live in three places that must agree: `web/src/engine.ts`, `Counter.java`, `Counter.swift`.
- The repo is public: no names, e-mails or keys.

## Map
- `web/src/main.ts` screens and input · `engine.ts` counting · `mala.ts` bead drawing · `store.ts` saving and backup · `native.ts` bridge to the shells · `i18n.ts` 15 languages x 48 strings.
- Ordered prayers (tasbih 33/33/34, rosary) are `mantras[i].phases`; a practice stores `ph` = i+1.
- `android/.../CountService.java` counts while locked, `MainActivity.java` hosts the page. Counts made while locked go to a journal, handed to the page on return; repeats are harmless.
- Every write goes to two places: localStorage and `keep()` in `native.ts` (files on Android, IndexedDB on the web). At start the newer one wins (`recover` in `store.ts`). iPhone has only the first.
- `ios/App/Keys.swift` volume keys; `Keys.countWhenLocked` switches the locked part off if App Review objects.
- `scripts/`: `build.mjs`, `bake-beads.mjs [ids]` (renders beads from `bead.glsl`), `device/lock_test.py`, `dev/shots.mjs` (screenshots), `dev/ci-phones.sh <run>` (phone results), `dev/artifact-page.sh` (private preview page).

## State, 25 Dec 2026 (version 0.2.0)
| Part | State |
|---|---|
| Web | Works. Seen in current Chromium and in real Chromium 38 and 42 |
| Android, app open | Works on emulators, API 29, 33, 34, 35, 36 |
| Android, locked volume keys, final release APK | 0.2.0 passes on API 29, 35, 36, also when the page or the whole app is killed in mid-count. API 33 and 34 passed on earlier versions; with 0.2.0 the emulator keeps crashing before the test. Others untested |
| Real phones | NOT tested by us. Waiting for the owner's own test (10 presses while locked) |
| iPhone | Builds, unit tests pass, opens in the simulator. Locked counting NOT tested; needs a Mac, a device and an Apple Developer account |
| Data | 411 entries, 61 pictures, 25 beads |

CI runs on every push (`[skip ci]` in the message skips it; a new push cancels a running one). The red marks on `locked-phone (33)` and `(34, default)` were the emulator program dying ("EMULATOR DIED"), not wrong counts. A wrong count is never retried.

## Open work
1. Owner's real-phone result; then fixes for makers that kill background apps (Xiaomi, Vivo, Oppo, Samsung). Already there: settings has a row that opens the phone's page for the app, where makers keep their background switches.
2. Signing: every CI build has a different debug key, so a new APK will not install over an old one, and uninstalling erases counts (save a backup first). CI is ready for one permanent key (`scripts/ci-sign.sh`); the owner must make it and add the repository secrets: `docs/signing.md`.
3. Pictures missing: vitthal, venkateswara, ayyappa, gayatri, khandoba and others; doubts about some prints are in `docs/research/art.md`. Owner has been asked about Hanuman (blood) and Durga (four arms); no answer yet.
4. Native readers must check names, translations and mantras, Urdu first. 93 lesser-known Hindu mantras have no source (`docs/research/hindu.md`).
5. Public web address: not chosen. GitHub Pages or any host can serve `dist/`; ask the owner first.
6. Stores: Play developer account and declaration of the media-playback service; Apple review risk in `docs/research/platform.md`.
7. No licence file: the owner has not decided.

## Traps already paid for
- Chromium writes localStorage to disk up to a minute late: 30 beads, then a kill, left 0. `scripts/crash_test.mjs` guards this; never write counts with localStorage alone.
- The system may take the WebView's own process while the phone is locked. Without `onRenderProcessGone` that kills the whole app and the counting with it.
- The editor works on a copy of the mala: `save` must take the counts from the live one.
- Android 12L-15 give volume keys to a "remote" session only with a routing session, so a silent track is played and the volume is read ten times a second. Do NOT go back to the `VOLUME_CHANGED` broadcast: since Android 14 it is merged and delayed for background apps (3 of 14 presses arrived).
- The screen may go off before the service exists (seen on Android 16), so the service also checks for itself.
- `adb emu event` key presses never reached the phone; the test writes to the kernel input device as root.
- A freshly started page shows nothing to the first `uiautomator` look: look again before calling a screen empty.
- `-gpu guest` does nothing on the API 33 image (it falls back to swiftshader). Each CI retry uses another graphics path instead.
- Emulator 37.3.10 crashes often, so CI pins build 13701740. Cloud sessions have no KVM: emulators there are too slow, use CI.
- Maven Central may answer 429; `settings.gradle` uses Google's mirror first, for build plugins as well as test libraries.
- `node --test test/` fails on Node 22; use the glob in `package.json`.
- There is no `main`: GitHub's default branch is `claude/trusting-davinci-ulvjs1`, and pull requests go into it.
