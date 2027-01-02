# Mala Counter

[![ci](https://github.com/oshwetank/mala-counter/actions/workflows/ci.yml/badge.svg)](https://github.com/oshwetank/mala-counter/actions/workflows/ci.yml)

A japa, simran, zikr and rosary counter for phones. You see your deity, you hold a real-looking mala, and each touch moves one bead.

Android 5 to 16 · iPhone with iOS 14 or later · web. Version 1.4.0. No account, no ads, no internet permission.

| | | | |
|---|---|---|---|
| ![Counting Om Namah Shivaya on a rudraksha mala](store/graphics/en-IN/1-count.jpg) | ![Today: the lunar day and the mala in progress](store/graphics/en-IN/2-today.jpg) | ![Calendar with fasts and festivals](store/graphics/en-IN/4-calendar.jpg) | ![Tasbih Fatimah, 33, 33 and 34](store/graphics/en-IN/5-tasbih.jpg) |

**Contents:** [What it does](#what-it-does) · [State](#state) · [How it is built](#how-it-is-built) · [Build and test](#build-and-test) · [Data and respect](#data-and-respect) · [Documents](#documents) · [Rights](#rights)

## What it does

- **Your faith, several, or all.** Short steps at the first start: language, faith, tradition within it, deity. "All" always comes first. Then you see your own names, malas, colours and calendar.
- **Count** by tapping, by pulling one bead (one pull is always one bead), with the volume keys (up = forward, down = back), or with earphone buttons. On Android the volume keys also count while the phone is locked. A long buzz tells you that a mala is complete.
- **Count by voice.** Say the mantra, softly or aloud; the app hears it on the phone itself and moves the bead. Nothing is stored or sent ([how](docs/research/counting-by-voice.md)).
- **Hear each mantra**, or put your own master's voice in its place. Where a mantra is by custom received from a Guru, the app says so.
- **Any goal.** So many malas a day, or a sankalp such as 1,50,000, cut into days and steps. A missed day is spread over the rest.
- **The day.** Tithi, nakshatra, festivals and fasts, sunrise, the direction to face, and the customs of the day; Hijri, Nanakshahi, Jain, Buddhist and Christian calendars for the others. All worked out on the phone, without internet.
- **Which way.** A compass on the first page and while counting: the qibla, the direction of custom, or one of the main temples of 104 deities. Your location is asked for only when you tap the button, and stays on the phone.
- **Your picture, your colour, your sound.** The deity, the yantra, a photo of the holy place or your own picture; 70 colours behind the mala; 12 sounds, those that fit the deity first.
- **Several people, one phone.** Each with their own malas and counts.
- **Help that speaks**, and a search by voice where the phone offers one.
- **Made for each screen:** small phones, phones held sideways, tablets and the desktop.
- Follows real practice: the mala turns at the meru (guru) bead instead of crossing it; tasbih runs 33 · 33 · 34; the rosary follows its own prayers.
- **411** deities, names and prayers in 7 traditions, **25** bead materials, **15** languages. The name under the icon follows the language of the phone.
- Every bead is saved twice at once, so a crash or a closed app does not lose it (on iPhone: once).
- The app sends nothing. Voice search is done by the phone's own speech app. The Android app does not even ask for network permission: [privacy policy](PRIVACY.md).

## State

| Part | State |
|---|---|
| Web | Works. Seen in current Chromium and in Chromium 38 of 2014 |
| Android | Works. Counting while locked passes on emulators of Android 10, 12, 13, 14, 15 and 16. **Not yet confirmed on a real phone** |
| iPhone | Builds and opens in the simulator. **Counting while locked is not tested** |
| Stores | Texts, pictures and answers are in [`store/`](store/README.md) for Google Play and [`store/appstore/`](store/appstore/README.md) for the App Store; not published yet |
| Texts | Researched, not certified. Native readers and scholars have not checked them yet |

What is still open: [CLAUDE.md, "Open work"](CLAUDE.md#open-work). What changed: [CHANGELOG.md](CHANGELOG.md).

## How it is built

One small web app does everything you see. Thin native shells add only what a browser cannot do: volume keys, counting while locked, vibration, background sound.

```
data/      deities, traditions, beads (plain JSON; data/SCHEMA.md explains it)
web/       the app: TypeScript and Canvas 2D, no framework, no runtime libraries
scripts/   build, bead rendering, tests that need a browser or emulator
android/   Java shell, Android 5 to 16, no libraries
ios/       Swift shell, iOS 14+
docs/      research with sources
store/     texts, graphics and answers for Google Play and the App Store
test/      unit tests, with days from printed almanacs
```

| Choice | Why |
|---|---|
| One web core, native shells | One set of screens and counting rules for Android, iPhone and web. Later, a Raspberry Pi can open the same page |
| Beads rendered in 3D once, at build time | Real light and shadow, but the phone only draws small pictures, so a 2014 phone keeps up |
| ES5 output, CSS for Chrome 37 | Android 5 phones may never have received a newer WebView |
| Data stays on the phone | Prayer is private. Backup is a file you save yourself |

## Build and test

```bash
npm ci && npm run check && npm test && npm run build
```

```bash
npm run serve
```

For a public website, give the address, so that shared links show a picture: `SITE_URL=https://example.org/ npm run build`.

Android (needs JDK 21, Gradle 8.14, Android SDK 36), after the web build:

```bash
cd android && gradle testDebugUnitTest lintRelease assembleRelease
```

For Google Play, set `MALA_KEYSTORE`, `MALA_KEYSTORE_PASS` and `MALA_KEY_ALIAS` first. Without them the APK carries a debug key: fine for your own phone, not for the store. [Signing](docs/signing.md) explains how to make one permanent key, so that updates keep the counts.

iPhone (needs a Mac with Xcode 26 or later and `xcodegen`), after the web build:

```bash
cp -R dist ios/www && rm -f ios/www/voice/*/*.ogg && cd ios && xcodegen && open Mala.xcodeproj
```

Browser tests, with `npm run serve -- 8099` running in another shell:

```bash
node scripts/crash_test.mjs && node scripts/stall_test.mjs
```

Locked-phone test, with an Android emulator running and the release APK installed:

```bash
python3 scripts/device/lock_test.py
```

## Data and respect

- Calendars are calculated and checked against printed almanacs of 2024 to 2027. Local almanacs may differ by a day, and Islamic months begin when the Moon is seen.
- Customs (direction, colours, fasts) are named as custom, never as a promise. Sikh entries have no lucky days, colours or directions.
- Most mantras name the page they were read on. The [catalogue](docs/catalogue/README.md) lists every text with its source, and says so where none was found. Where a mantra is by custom received from a Guru, the app says so beside it.
- Islamic entries never show a being: only the holy places Makkah and Madinah, or plain words.
- Names and prayers were researched, not certified. Have a native reader check each language before a public launch.

## Documents

| Read this | For |
|---|---|
| [docs/README.md](docs/README.md) | The map of all documents, by reader |
| [docs/architecture.md](docs/architecture.md) | How the parts work together, and how a bead is counted while the phone is locked |
| [docs/testing.md](docs/testing.md) | What is tested, how, and what is not |
| [docs/catalogue/](docs/catalogue/README.md) | Every deity, mantra, prayer, bead and picture, with sources |
| [docs/research/](docs/README.md#research) | Why things are as they are, with sources |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to correct a text or send a change |
| [PRIVACY.md](PRIVACY.md) | Privacy policy |

## Rights

The owner has not chosen a licence yet, so the code and texts are **not** open source: all rights are reserved. Pictures of deities keep their own licences (public domain, CC0, CC BY, CC BY-SA and others), named with their makers in [`CREDITS.json`](assets/deity/CREDITS.json) and in the app.
