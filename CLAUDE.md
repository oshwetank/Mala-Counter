# Mala Counter: start here

Multi-faith japa / tasbih / rosary counter. `README.md` = what it is and how to build. `docs/README.md` = map of all documents. `docs/research/` = why, with sources. `data/SCHEMA.md` = data format. This file = rules, state and traps.

## What the owner asked for
- A visual bond with the deity, not a mere counter. Many deities and faiths, a few main ones first. Genuine-looking 3D malas in many materials, following real counting customs.
- Extremely light, works on very old phones. Little text, simple navigation. Hindi first, plus the major Indian languages, Sanskrit and Urdu.
- One faith is chosen at the start and only that space is shown. The app's name is "Mala Counter" (owner, 1 Jan 2027; not "Mala"), or the phone's language; never Hindi by default. String `app` = product, `mala` = the beads. The ids (`app.mala`), Xcode project and storage keys keep the old word. Pastel, researched colours per faith.
- Main thing: distraction-free japa. Calendar, direction and customs of the day are there for who looks.
- One gesture = one bead. The head bead never disappears. A long buzz when a mala completes, also in the dark.
- Goals of any size, also 1.5 lakh, broken into steps.
- Tap to count; volume keys count forward and back, also with the phone locked. Folders, days, totals per deity.
- Android + iPhone + web now. Raspberry Pi is a long-term idea only.
- Keep GitHub always updated. Accuracy above all: verify, question assumptions, say plainly what is not tested.

## Rules
- No runtime libraries, no ads, no login, no network permission. ES5 output; CSS for Chrome 37 / Safari 11 (old WebViews go blank on newer syntax).
- Never lose a bead. Time presses when they are MADE (event clock, own thread), never when handled. `scripts/stall_test.mjs` guards this.
- Islamic entries never show a being: only Makkah and Madinah themselves, with the plain words as an equal choice (owner, 1 Jan 2027). Sikh: Sri Harmandir Sahib, never a picture of a Guru or of Waheguru. Photos of places: `assets/places/`, facts and licences in `data/places.json`. Mantras marked `diksha` are filtered out at build.
- A picture ships only with a licence record in `assets/deity/CREDITS.json` and a thumbnail (`python3 scripts/thumbs.py`). Its file name must be an entity id. CC BY needs a named maker, shown under Settings, "Picture credits". The owner wants the murti itself, never a temple building, and Shiva alone and calm. Aim at 32 KB each; busy photos go up to 75 KB.
- Customs carry a source and are called custom; no promises. Sikh: no lucky days, colours, directions. Islam: no recommended numbers without a hadith.
- The counting rules live in three places that must agree: `web/src/engine.ts`, `Counter.java`, `Counter.swift`.
- The repo is public: no names, e-mails or keys.

## Map
- `web/src/main.ts` screens and input · `engine.ts` counting · `mala.ts` bead drawing · `store.ts` saving and backup · `native.ts` bridge to the shells · `i18n.ts` and `words.ts` 15 languages x 125 strings · `theme.ts` colours per faith · `icons.ts` icons, ornaments, logo · `plan.ts` vows · `guide.ts` direction and customs (facts: `data/practice.json`).
- Calendar: `sky.ts` Sun and Moon · `cal.ts` dates of each faith · `days.ts` festivals and the hour that decides each · `names.ts` names. Tests compare with `test/panchang-fixtures.json` (printed almanacs).
- Flow: lang > path > who > how > today; then four tabs (today, explore, cal, journey), `edit`, `set`, and `japa` for counting.
- Ordered prayers (tasbih 33/33/34, rosary) are `mantras[i].phases`; a practice stores `ph` = i+1.
- `android/.../CountService.java` counts while locked, `MainActivity.java` hosts the page. Counts made while locked go to a journal, handed to the page on return; repeats are harmless.
- Every write goes to two places: localStorage and `keep()` in `native.ts` (files on Android, IndexedDB on the web). At start the newer one wins (`recover` in `store.ts`). iPhone has only the first.
- `store/appstore/` the same for the App Store, with the review risk. `data/blur.json` (from `thumbs.py`) = three colours that hold the place of each picture. `SITE_URL` at build time switches on the link preview.
- `store/` texts, graphics and answers for Google Play, with the steps for the owner · `PRIVACY.md` the public privacy policy, linked from the settings (`vPriv`).
- `ios/App/Keys.swift` volume keys; `Keys.countWhenLocked` switches the locked part off if App Review objects.
- `docs/catalogue/` is made from `data/` by `npm run catalogue`: run it after every change of data or pictures, or `npm test` fails. It also checks numbers and links in the documents. A new version needs `CHANGELOG.md`, `README.md` and `llms.txt`.
- `scripts/`: `build.mjs`, `bake-beads.mjs [ids]` (renders beads from `bead.glsl`), `device/lock_test.py`, `icons.mjs` (all icon files from the mark in `icons.ts`), `store.mjs` (Google Play graphics), `dev/shots.mjs` (screenshots), `dev/ci-phones.sh <run>` (phone results), `dev/artifact-page.sh` (private preview page).

## State, 1 Jan 2027 (version 1.1.0: new name, package for the App Store)
| Part | State |
|---|---|
| Web | Works. Seen in current Chromium and in real Chromium 38 (2014) |
| Google Play | CI builds the app bundle (`play` artifact). Not uploaded yet |
| Android, emulators | 1.0.0 passed the whole locked test on API 29, 31, 33, 34 (two images), 35, 36: 14 presses, deep sleep off the charger with the volume at 0 and at full, page and app killed, a mala completed in the dark with its long buzz |
| Real phones | The owner reported that 0.2.0 did not count while locked; model and maker unknown. 0.3.0 and later were changed for this but are NOT tested on a real phone. Settings has a locked test that shows the facts of the phone: ask for that screenshot |
| iPhone | 1.1.0 builds and opens in the simulator. Locked counting NOT tested; needs a Mac, a device and an Apple Developer account |
| Data | 411 entries, 245 pictures for 274 entries, 25 beads. The web build is 14 MB, half of it pictures |

CI runs on every push (`[skip ci]` in the message skips it; a new push cancels a running one). On API 33 and 34 the emulator program often dies ("EMULATOR DIED") and the job passes on a later try; a red mark there may be that, so read the log. A wrong count is never retried.

## Open work
0. **Start here: `docs/handoff/README.md`.** The owner's requests of 1 Jan 2027 (counting screen, profiles, Hindu traditions, first-time guide, voice, yantras, route testing, then new videos in `film/`), with research and a design plan. None of it is built.
1. Owner's real-phone result with 1.1.0: the locked test in the settings. If a maker freezes the app, the row "allow in background" opens that maker's page; pocket mode (moon button) works on every phone.
2. Signing: every CI build has a different debug key, so a new APK will not install over an old one, and uninstalling erases counts (save a backup first). CI is ready for one permanent key (`scripts/ci-sign.sh`); the owner must make it and add the repository secrets: `docs/signing.md`.
3. Pictures: the owner will look through the 1.0.0 set and ask for changes. 20 shrines share the picture of their parent form (`same_as`), five have none, and gayatri has weak rights: lists in `docs/research/art.md`. Islamic entries and Sikh aniconic ones never get a picture. Chhinnamasta is shown as in her temple.
4. Native readers must check names, translations and mantras, Urdu first; a scholar of each faith should check `docs/research/practice.md`. Nepali readers get the lunar date but not Bikram Sambat day numbers (no simple rule). 48 lesser-known Hindu mantras have no source (`docs/research/hindu.md`).
5. Public web address: not chosen. GitHub Pages or any host can serve `dist/`; ask the owner first.
6. Google Play: everything is ready in `store/README.md`. Only the owner can open the account, pay, verify, make the video and upload; a new personal account needs 12 testers for 14 days first. Review risk: the silent track when no sound is chosen. Apple: `store/appstore/README.md`; the owner decided (1 Jan 2027) that the first iPhone version counts while locked, knowing that Apple may reject it; switch it off only after a rejection. Both stores already have an app named exactly "Mala Counter", so the store title is "Mala Counter: Japa & Tasbih".
7. No licence file: the owner has not decided.

## Traps already paid for
- The CSS is applied by script (`paint`). Until then `index.html` shows only the splash: what it hides there (`#app`, `#toast`) the style sheet must show again, or the Undo of the toast is dead.
- Chromium writes localStorage to disk up to a minute late: 30 beads, then a kill, left 0. `scripts/crash_test.mjs` guards this; never write counts with localStorage alone.
- The system may take the WebView's own process while the phone is locked. Without `onRenderProcessGone` that kills the whole app and the counting with it.
- The editor works on a copy of the mala: `save` must take the counts from the live one.
- Where a locked volume key goes differs by version and maker. Every road is open at once: a remote session on top, a playing session under it, a silent track, and the volume read ten times a second. Do NOT choose by version again, and do NOT go back to the `VOLUME_CHANGED` broadcast: since Android 14 it is merged and delayed for background apps (3 of 14 presses arrived).
- While a message alert sounds, Android turns the RINGER with the volume key, not the music (`volume_changed: [2,...]`; `AudioService.getActiveStreamType`). One press in twelve was lost on fresh Android 13 emulators until `CountService.alerts` watched that level too. The music level alone is never enough.
- A locked phone drops volume keys when the SYSTEM hears no music, and our own track keeps saying "playing" after the system lost it: ask `isMusicActive`, not the track. `lock_test.py` kills the sound server to check this.
- Android 16 does not call `onBackPressed` for apps that target it: the back action is registered as a callback too (`MainActivity.back`).
- `stopService` right after `startForegroundService` crashes the app: the service is told to end (`CountService.tell`).
- A new vibration cuts off the running one: beads after a finished mala are counted but do not tick for 2.4 s.
- Phones without month names for Punjabi, Odia, Assamese, Nepali, Urdu print "M12": `date()` in `main.ts` uses our own names there.
- The screen may go off before the service exists (seen on Android 16), so the service also checks for itself.
- `adb emu event` key presses never reached the phone; the test writes to the kernel input device as root.
- The WebView of the Android 12 emulator image (91) shows the page but gives screen readers an empty tree from the third welcome page on; the phone test then touches known places. Not understood; newer WebViews (109 and later) are fine.
- On the Android 10 and 12 images the phone test touches the locked-test row at a fixed place (`SPOT` in `lock_test.py`): a new row in the settings moves it, and the test then opens the wrong thing and reads as a wrong count.
- The emulators run with the network off (`install.sh`): on Android 10 a configuration fetched by Google's services killed the system process in the middle of the presses (`ConfigUpdateInstallReceiver`, out of memory), and 2 of 14 counted.
- A freshly started page shows nothing to the first `uiautomator` look: look again before calling a screen empty.
- `-gpu guest` does nothing on the API 33 image (it falls back to swiftshader). Each CI retry uses another graphics path instead.
- Emulator 37.3.10 crashes often, so CI pins build 13701740. Cloud sessions have no KVM: emulators there are too slow, use CI.
- Maven Central may answer 429; `settings.gradle` uses Google's mirror first, for build plugins as well as test libraries.
- `node --test test/` fails on Node 22; use the glob in `package.json`.
- There is no `main`: GitHub's default branch is `claude/trusting-davinci-ulvjs1`, and pull requests go into it.
