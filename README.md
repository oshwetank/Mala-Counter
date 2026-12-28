# Mala

A japa, simran, zikr and rosary counter for phones. You see your deity, you hold a real-looking mala, and each touch moves one bead.

- **One faith at a time.** Four short steps at the first start: language, path, deity, how it works. After that only your own tradition is shown: its names, malas, colours and calendar.
- **Count** by tapping, by pulling one bead (one pull is always one bead), with the volume keys (up = forward, down = back), or with earphone buttons. On Android the volume keys also count while the phone is locked. A long buzz tells you that a mala is complete.
- **Any goal.** So many malas a day, or a sankalp such as 1,50,000, cut into days and steps. A missed day is spread over the rest.
- **The day.** Tithi, nakshatra, festivals and fasts, sunrise, the direction to face, and the customs of the day; Hijri, Nanakshahi, Jain, Buddhist and Christian calendars for the others. All worked out on the phone, without internet.
- Follows real practice: the mala turns at the meru (guru) bead instead of crossing it; tasbih runs 33 · 33 · 34; the rosary follows its own prayers.
- **411** deities, names and prayers in 7 traditions, **25** bead materials, **15** languages. The name under the icon follows the language of the phone.
- Every bead is saved twice at once, so a crash or a closed app does not lose it (on iPhone: once).
- No account, no ads, no internet. The Android app does not even ask for network permission.

## How it is built

One small web app does everything you see. Thin native shells add only what a browser cannot do: volume keys, counting while locked, vibration, background sound.

```
data/      deities, traditions, beads (plain JSON; data/SCHEMA.md explains it)
web/       the app: TypeScript and Canvas 2D, no framework, no runtime libraries
scripts/   build, bead rendering, tests that need a browser or emulator
android/   Java shell, Android 5 to 16, no libraries
ios/       Swift shell, iOS 14+
docs/      research with sources
store/     texts, graphics and answers for Google Play
```

| Choice | Why |
|---|---|
| One web core, native shells | One set of screens and counting rules for Android, iPhone and web. Later, a Raspberry Pi can open the same page |
| Beads rendered in 3D once, at build time | Real light and shadow, but the phone only draws small pictures, so a 2014 phone keeps up |
| ES5 output, CSS for Chrome 37 | Android 5 phones may never have received a newer WebView |
| Data stays on the phone | Prayer is private. Backup is a file you save yourself |

## Build

```bash
npm ci && npm run check && npm test && npm run build
```

```bash
npm run serve
```

Android (needs JDK 21, Gradle 8.14, Android SDK 36), after the web build:

```bash
cd android && gradle testDebugUnitTest lintRelease assembleRelease
```

For Google Play, set `MALA_KEYSTORE`, `MALA_KEYSTORE_PASS` and `MALA_KEY_ALIAS` first. Without them the APK carries a debug key: fine for your own phone, not for the store. [Signing](docs/signing.md) explains how to make one permanent key, so that updates keep the counts.

iPhone (needs a Mac with Xcode and `xcodegen`), after the web build:

```bash
cp -R dist ios/www && cd ios && xcodegen && open Mala.xcodeproj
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
- Every mantra carries a source where one was found. Those without are listed in `docs/research/hindu.md`. Mantras that need initiation (diksha) are not offered.
- Islamic entries never show a picture.
- Names and prayers were researched, not certified. Have a native reader check each language before a public launch.

Research: [Hindu](docs/research/hindu.md) · [other faiths](docs/research/faiths.md) · [malas and counting](docs/research/malas.md) · [other apps and design](docs/research/ux.md) · [platforms](docs/research/platform.md) · [real phones](docs/research/real-phones.md) · [calendars](docs/research/calendars.md) · [practice](docs/research/practice.md) · [colours and logo](docs/research/design.md)
