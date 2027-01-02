# Mala Counter: start here

Multi-faith japa / tasbih / rosary counter. `README.md` = what it is and how to build. `docs/README.md` = map of all documents. `docs/research/` = why, with sources. `data/SCHEMA.md` = data format. This file = rules, state and traps.

## What the owner asked for
- A visual bond with the deity, not a mere counter. Many deities and faiths, a few main ones first. Genuine-looking 3D malas in many materials, following real counting customs.
- Extremely light, works on very old phones. Little text, simple navigation. Hindi first, plus the major Indian languages, Sanskrit and Urdu.
- The first list of 1 Jan 2027 is `docs/handoff/owner-request.md`, the second `docs/handoff/owner-request-2.md`; the second goes before older points, and the third, `docs/handoff/owner-request-3.md`, before both; the fourth, `docs/handoff/owner-request-4.md` (2 Jan 2027: counting by voice, mantras to listen to, sounds per deity, the film's narration), before all.
- At the start: language, then one faith, several or all, then inside each faith one tradition, several or all ("all" on top). Only what was chosen is shown. No word may ever demean or offend anyone: `docs/research/wording.md`.
- Date and muhurat small at the top of the first page, then the person's own deity and mala (in sight without scrolling), then days of their own deities before others. The compass stays there. The app's name is "Mala Counter" (owner, 1 Jan 2027; not "Mala"), or the phone's language; never Hindi by default. String `app` = product, `mala` = the beads. The ids (`app.mala`), Xcode project and storage keys keep the old word. Pastel, researched colours per faith.
- Main thing: distraction-free japa. Calendar, direction and customs of the day are there for who looks.
- One gesture = one bead. The head bead never disappears. A long buzz when a mala completes, also in the dark.
- Goals of any size, also 1.5 lakh, broken into steps.
- Tap to count; volume keys count forward and back, also with the phone locked. Folders, days, totals per deity.
- Android + iPhone + web now. Raspberry Pi is a long-term idea only.
- Keep GitHub always updated. Accuracy above all: verify, question assumptions, say plainly what is not tested.

## Rules
- No runtime libraries, no ads, no login, no network permission. Location: rough only, asked only after a touch, never sent, left out of the saved copy. ES5 output; CSS for Chrome 37 / Safari 11 (old WebViews go blank on newer syntax).
- Never lose a bead. Time presses when they are MADE (event clock, own thread), never when handled. `scripts/stall_test.mjs` guards this.
- Islamic entries never show a being: only Makkah, Madinah and other mosques and holy places, different ones for different dhikr (owner's third list), with the plain words as an equal choice. Sikh: Sri Harmandir Sahib, never a picture of a Guru or of Waheguru. Photos of places: `assets/places/`, facts and licences in `data/places.json`. Mantras that are by custom received from a Guru carry `guru` and a note (owner, 2 Jan 2027; before, they were left out).
- A picture ships only with a licence record in `assets/deity/CREDITS.json` and a thumbnail (`python3 scripts/thumbs.py`). Its file name must be an entity id. CC BY needs a named maker, shown under Settings, "Picture credits". The owner wants the murti itself first, never a temple building in its place (a real temple may be one swipe behind it: `data/places.json`), and Shiva alone and calm. Pictures ship as WebP (made by `thumbs.py`), with JPEG kept as the source.
- Customs carry a source and are called custom; no promises. Sikh: no lucky days, colours, directions. Islam: no recommended numbers without a hadith.
- The counting rules live in three places that must agree: `web/src/engine.ts`, `Counter.java`, `Counter.swift`.
- The repo is public: no names, e-mails or keys.

## Map
- `web/src/main.ts` screens and input · `engine.ts` counting · `mala.ts` bead drawing · `store.ts` saving and backup · `native.ts` bridge to the shells · `i18n.ts` and `words.ts` 15 languages, with `words3.ts` (guide, search) and `words4.ts` (by faith) · `theme.ts` colours per faith · `icons.ts` icons, ornaments, logo · `plan.ts` vows · `guide.ts` direction and customs (facts: `data/practice.json`) · `tour.ts` the spoken guide (one chapter per page, `BOOK` in `main.ts`) · `voice.ts` recorded clips, then the phone's voice. More pictures of one entry: `data/pictures-more.json`; places: `for` = whose, `only` = which traditions.
- **The ear** (counting by voice): `ear/ear.c` (web as WASM by `sh ear/build.sh`, iPhone) and `Ear.java` must be changed together, `test/ear.test.mjs` compares them; `web/src/ear.ts` the page's side and the learning, `sounds.ts` letters to sounds (the same rules as `scripts/ear/ph.py`), `Voice.java`, `Hear.swift` the microphone, `web/ear/ear.bin` the network. `vo.nameFor('m', text)` is the key of a mantra for recordings (`web/voice/m`) and for the learned sayings (`st.S.er`). `char.ts` sounds per deity.
- `web/src/compass.ts` heading, true north (World Magnetic Model 2025, **renew before 2030**), great circle; `Sense.java`, `Sense.swift` the sensors and the location. `paths.ts` traditions; `S.ps[faith]` holds the choice ('all' or ids with commas), `ONLY` in `days.ts` the days only some keep. Data: `data/paths.json`, `names.json`, `temples.json`, `places.json`.
- Calendar: `sky.ts` Sun and Moon · `cal.ts` dates of each faith · `days.ts` festivals and the hour that decides each · `names.ts` names. Tests compare with `test/panchang-fixtures.json` (printed almanacs).
- Flow: lang > path (faiths) > sect > who > how > today; then four tabs (today, explore, cal, journey), `edit`, `set`, and `japa` for counting.
- Ordered prayers (tasbih 33/33/34, rosary) are `mantras[i].phases`; a practice stores `ph` = i+1.
- `android/.../CountService.java` counts while locked, `MainActivity.java` hosts the page. Counts made while locked go to a journal, handed to the page on return; repeats are harmless.
- Every write goes to two places: localStorage and `keep()` in `native.ts` (files on Android, IndexedDB on the web). At start the newer one wins (`recover` in `store.ts`). iPhone has only the first.
- `store/appstore/` the same for the App Store, with the review risk. `data/blur.json` (from `thumbs.py`) = three colours that hold the place of each picture. `SITE_URL` at build time switches on the link preview.
- `store/` texts, graphics and answers for Google Play, with the steps for the owner · `PRIVACY.md` the public privacy policy, linked from the settings (`vPriv`).
- `ios/App/Keys.swift` volume keys; `Keys.countWhenLocked` switches the locked part off if App Review objects.
- `docs/catalogue/` is made from `data/` by `npm run catalogue`: run it after every change of data or pictures, or `npm test` fails. It also checks numbers and links in the documents. A new version needs `CHANGELOG.md`, `README.md` and `llms.txt`.
- `scripts/`: `build.mjs`, `bake-beads.mjs [ids]` (renders beads from `bead.glsl`), `device/lock_test.py`, `icons.mjs` (all icon files from the mark in `icons.ts`), `store.mjs` (Google Play graphics), `dev/shots.mjs` (screenshots), `dev/ci-phones.sh <run>` (phone results), `dev/artifact-page.mjs <folder>` (private preview page).

## State, 2 Jan 2027 (version 1.4.0, the fourth list, in pull request 11; 1.3.0 is with the owner for Play)
| Part | State |
|---|---|
| Web | Works. Seen in current Chromium from 320x480 to 1366x768, upright and sideways. About 60,000 random touches in 1,300 routes without a wrong count (`scripts/routes.mjs`). Script memory 2.5 MB, page process about 105 MB |
| Android, emulators | 1.4.0 passed the whole locked test on API 29, 31, 33, 34 (two images), 35, 36 (run 53324923168): 14 presses, first press after locking, sound server killed, page and app killed, deep sleep, a mala completed in the dark |
| Real phones | The owner reported that 0.2.0 did not count while locked; model and maker unknown. 0.3.0 and later were changed for this but are NOT tested on a real phone. Settings has a locked test that shows the facts of the phone: ask for that screenshot. Compass, location, spoken help and voice search: NOT tested on any real phone |
| iPhone | 1.4.0 builds, passes its unit tests and opens in the simulator. Locked counting, compass and location NOT tested |
| Data | 411 entries, 274 with a picture, 68 photos of places, 25 beads, 21 traditions. The web build is 36 MB, the Android app 24 MB (15 MB of the web build are the recorded mantras in two formats) |
| Counting by voice | `docs/research/counting-by-voice.md`: 2 % error with computer voices, 2 to 3 false counts in an hour of talk. NOT tried by any person or on a real phone |
| Mantras to hear | 452 of 595 texts recorded (`web/voice/m`, `scripts/voice/mantras.py`); checked by a recogniser only, NOBODY has listened |
| Voice | Recorded clips (`web/voice`) for 11 languages; as, ur, ne, sa use the phone's voice (no voice with a clean licence that says them properly). Checked by speech recognition only, NOBODY has listened |
| Words | The new sentences and the names in 12 scripts were NOT read by native readers |

CI runs on every push (`[skip ci]` in the message skips it; a new push cancels a running one). On API 33 and 34 the emulator program often dies ("EMULATOR DIED") and the job passes on a later try; a red mark there may be that, so read the log. A wrong count is never retried.

## Open work
0. The owner approved 1.3.0 (2 Jan 2027) and has the bundle for Play without a signature; only they can sign it with their upload key (`docs/signing.md`). The film is in `film/README.md`. The owner and native speakers should listen to the recorded voice (`scripts/voice/README.md`); a good reader could record as, ur, ne, sa.
1. The owner has the 1.4.0 test file (2 Jan 2027). Wanted: counting by voice with real people, in a quiet and in a loud room, also locked. Then the locked test in the settings, then the compass against another compass. If a maker freezes the app, the row "allow in background" opens that maker's page; pocket mode (moon button) works on every phone.
2. Signing: every CI build has a different debug key, so a new APK will not install over an old one, and uninstalling erases counts (save a backup first). CI is ready for one permanent key (`scripts/ci-sign.sh`); the owner must make it and add the repository secrets: `docs/signing.md`.
3. Pictures: the owner will look through the 1.0.0 set and ask for changes. Some shrines share the picture of their parent form (`same_as`), five have none, and gayatri has weak rights: lists in `docs/research/art.md`. Islamic entries and Sikh aniconic ones never get a picture. Chhinnamasta is shown as in her temple.
4. Native readers must check names, translations and mantras, Urdu first; a scholar of each faith should check `docs/research/practice.md`. Nepali readers get the lunar date but not Bikram Sambat day numbers (no simple rule). 48 lesser-known Hindu mantras have no source (`docs/research/hindu.md`).
5. Public web address: not chosen. GitHub Pages or any host can serve `dist/`; ask the owner first.
6. Google Play: everything is ready in `store/README.md`. Only the owner can open the account, pay, verify, make the video and upload; a new personal account needs 12 testers for 14 days first. Review risk: the silent track when no sound is chosen. Apple: `store/appstore/README.md`; the owner decided (1 Jan 2027) that the first iPhone version counts while locked, knowing that Apple may reject it; switch it off only after a rejection. Both stores already have an app named exactly "Mala Counter", so the store title is "Mala Counter: Japa & Tasbih".
7. No licence file: the owner has not decided.

## Traps already paid for
- The ear: never tune its rules on one mantra. Use `scripts/ear/lab.py` and `tune.py`, and look at false counts in talk and in noise too.
- What a person taught is kept as the numbers of the sounds the network HEARD: a new `ear.bin` must keep the order in `ph.py`, or it is worthless.
- Every picture needs a point in `data/focus.json` ([x, y of the face, half the head's width, top of the crown], parts of the picture): the face, not the photo, is centred in the mala. `scripts/layout_test.mjs` measures it on 231 pages.
- A recorded clip is named by the hash of its sentence: change one word of a `g_*`, `path`, `sectq`, `choose` or `nohr` text and that language is incomplete, and `npm test` fails until the clip is made again or the language's folder is removed.
- A linga or murti of another place under the name of a shrine must say so in `place`; one that could be mistaken for the shrine's own is not used (Kedarnath).
- Names of places are written by hand for every script: turning Devanagari letter by letter gives wrong Tamil, Bengali and Malayalam.
- Two contacts of one finger bounce must be sent in the same call in a test; on a loaded machine they drift apart and rightly count as two.
- In `mala.ts` the turned mala mirrors about the middle of its own ring, not of the screen: on wide screens every second mala was once drawn over the words.
- `words4.ts` is generated text in a fixed order of 15 languages (`en hi sa mr ne bn as gu pa or ta te kn ml ur`); `node scripts/dev/str.mjs key1,key2 en,hi` prints strings.
- Theme colours `var(--x)` are replaced by `paint` for old WebViews. No `gap`, no grid. Newer Chromium has `DeviceOrientationEvent.requestPermission` too: always listen as well, or the needle never starts.
- On the picture a sideways swipe turns the picture, below it pulls a bead: tests must flick below it. Within 1.6 s after a bead a touch on the compass counts as a bead.
- A width rule for tablets also hits unfolded, nearly square phones: look at 720x720 (`node scripts/store.mjs fold`).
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
