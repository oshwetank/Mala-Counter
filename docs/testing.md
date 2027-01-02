# Testing

CI ([`ci.yml`](../.github/workflows/ci.yml)) runs all of this on every push. A wrong count is never retried; only an emulator program that died is started again.

| What | How | Command |
|---|---|---|
| Types | TypeScript compiler | `npm run check` |
| Counting, vows, saving, calendar | Unit tests. Dates are compared with printed almanacs in [`panchang-fixtures.json`](../test/panchang-fixtures.json) | `npm test` |
| Translations | Every language has every string, with the same number places and no stray script | `npm test` |
| Catalogue and documents | Pages match the data; numbers in the README are right; links between documents work | `npm test` |
| Crash | The browser is killed in mid-count | `node scripts/crash_test.mjs` |
| Busy phone | Presses made while the page hangs all count | `node scripts/stall_test.mjs` |
| What people ran into | Seven scenes from test users, kept as about 30 checks | `node scripts/people_test.mjs` |
| Hundreds of ways through the app | Random routes in 15 languages, all faiths and nine sizes. After every touch: the count is exact, nothing hangs over the side or lies under something else, and "back" leads home | `node scripts/routes.mjs` |
| Android rules and service | Unit tests and lint | `gradle testDebugUnitTest lintRelease` in `android/` |
| Locked phone | Real key presses on seven emulators, below | `python3 scripts/device/lock_test.py` |
| iPhone rules | Unit tests in the simulator, then the app is opened | see `ci.yml` |

The crash, busy-phone and people tests need Playwright and `npm run serve -- 8099` in another shell.

## The locked-phone test

It runs on Android 10, 12, 13, 14 (two images), 15 and 16 and writes to the phone's own key device, as a finger would.

1. 12 presses up and 2 down while locked: all 14 must count.
2. The first press right after locking, ten times.
3. The ringer level moves, as during a message alert.
4. The sound server is killed.
5. The page's process is killed while locked, then the whole app after a tap.
6. Deep sleep off the charger, with the volume at zero and at full.
7. A mala is completed in the dark, with its long buzz.
8. The locked test in the app's settings.

## Not tested

- Counting while locked on **any real phone**. Makers such as Xiaomi, Vivo and Oppo stop apps in ways that emulators do not show.
- Counting while locked on an iPhone.
- The compass and the location on any real phone; the spoken guide and voice search with real voices.
- Opening a picture's source link from inside the Android and iPhone app.
- Names, translations and mantras by native readers; customs by scholars of each faith.
