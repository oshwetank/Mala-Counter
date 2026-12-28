# Architecture

One web page holds all screens and counting rules. Two thin shells (Java for Android, Swift for iPhone) show that page and add what a browser cannot do.

```mermaid
flowchart LR
  data["data/*.json"] --> build["scripts/build.mjs"]
  art["assets/deity"] --> build
  web["web/src (TypeScript)"] --> build
  build --> dist["dist/: one page, ES5"]
  dist --> site["Web"]
  dist --> android["android/: WebView + CountService"]
  dist --> ios["ios/: WKWebView + Keys"]
```

## The page (`web/src`)

| File | Job |
|---|---|
| `main.ts` | Screens, taps, keys |
| `engine.ts` | The counting rules. No screen, no storage |
| `store.ts` | Saving, recovery after a crash, backup |
| `native.ts` | The only way to talk to a shell |
| `mala.ts` | Draws the beads on a canvas, only while something moves |
| `sky.ts`, `cal.ts`, `days.ts`, `names.ts` | Sun and Moon, the date in each faith, festivals, names |
| `guide.ts`, `plan.ts` | Direction and customs of the day; long vows cut into days |
| `i18n.ts`, `words.ts`, `translit.ts` | 15 languages; Devanagari turned into the other Indian scripts |
| `theme.ts`, `icons.ts`, `sound.ts` | Colours per faith, icons, sounds |

The order of screens: language, path, deity, how it works. Then four tabs: Today, Deities, Calendar, Journey.

## The build

`scripts/build.mjs` checks the data and stops on a fault: a repeated id, an unknown bead, a prayer whose parts do not add up, or a CC BY picture without a maker. It leaves out mantras marked `diksha` and pictures without a licence record. TypeScript becomes ES5, because an old phone may still have the web engine of 2014. Beads were rendered in 3D once (`scripts/bake-beads.mjs`), so the phone only draws small pictures.

## Counting rules

One step forward adds a bead. The last bead of a round adds a round and turns the mala at the head bead. One step back undoes a bead of the same day, never of an earlier day.

These rules stand in three places that must agree: [`engine.ts`](../web/src/engine.ts), [`Counter.java`](../android/app/src/main/java/app/mala/Counter.java) and [`Counter.swift`](../ios/App/Counter.swift). Each has its own tests.

## Never losing a bead

- A press gets the time at which it was **made**, not the time at which a busy phone got round to it.
- A browser may write `localStorage` to disk a minute late. So each write also goes to a second store: files on Android, IndexedDB on the web. At the start the newer copy wins. The iPhone has only the first store.
- A backup file is checked field by field, and restored completely or not at all.

## Counting while the phone is locked

```mermaid
sequenceDiagram
  participant K as Volume key
  participant S as CountService
  participant D as Journal on disk
  participant P as Page
  P->>S: session: mala, position, goal
  Note over S: screen goes off
  K->>S: press, with its time
  S->>D: time and + or -
  S-->>K: tick, or a long buzz when a mala is complete
  Note over P: phone is unlocked
  S->>P: journal
  P->>P: replay the entries not yet seen
```

- Which part of Android receives a volume key on a locked phone differs by version and maker. So every road is open at once: a remote media session, a playing one, a silent track, and a look at the volume ten times a second. The volume the user had is put back.
- The service takes the keys only while the screen is off or locked. In other apps they do their normal job, also while a chosen sound goes on playing.
- Journal entries carry their time, so handing them over twice does no harm.
- iPhone: `Keys.swift` watches the output volume while audio plays. `Keys.countWhenLocked` switches this off.

Reasons and sources: [platform.md](research/platform.md) and [real-phones.md](research/real-phones.md).

## Data

Plain JSON, described in [SCHEMA.md](../data/SCHEMA.md). `npm run catalogue` turns it into the readable [catalogue](catalogue/README.md).
