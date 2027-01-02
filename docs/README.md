# Documents

## By reader

| You are | Start with |
|---|---|
| Continuing the work | [handoff](handoff/README.md): what the owner asked for on 1 Jan 2027, research and plan. Built in 1.2.0, except the videos |
| New here | [README](../README.md) |
| Reviewing the app for a store | [For reviewers](#for-reviewers) below, then [PRIVACY](../PRIVACY.md) and [store/README](../store/README.md) |
| Reviewing the code | [architecture](architecture.md), [testing](testing.md), then [CLAUDE.md](../CLAUDE.md) for the rules and known traps |
| Checking a mantra, name or prayer | The [catalogue](catalogue/README.md), then [CONTRIBUTING](../CONTRIBUTING.md) |
| Checking a custom, date or fast | [practice](research/practice.md) and [calendars](research/calendars.md) |
| Publishing it | [store/README](../store/README.md) and [signing](signing.md) |
| An automatic reader | [llms.txt](../llms.txt), and the JSON files in [`data/`](../data/SCHEMA.md) |

## For reviewers

| Question | Answer | Where to see it |
|---|---|---|
| Does it send data? | No. The Android app has no internet permission | [AndroidManifest.xml](../android/app/src/main/AndroidManifest.xml) |
| Which permissions? | Vibration, wake lock, foreground service, foreground service for media playback; rough location, asked only after a tap on "Use my location" and never sent | the same file |
| Why a media service? | It plays the sound chosen for prayer while the phone is locked, and the volume keys then move the beads. Without a chosen sound it plays a silent track, so that Android goes on handing over the keys | [architecture](architecture.md#counting-while-the-phone-is-locked) |
| Can the user stop it? | Yes: with the × in the notification, or the switches in the settings. Without a chosen sound it also ends by itself when the user goes to another app | [CountService.java](../android/app/src/main/java/app/mala/CountService.java) |
| Third-party code? | None in the app. Only build and test tools | [package.json](../package.json), [build.gradle](../android/app/build.gradle) |
| Where do the pictures come from? | Museums and photographers, each with maker and licence | [CREDITS.json](../assets/deity/CREDITS.json), and Settings, "Picture credits" in the app |
| What about faiths that show no images? | Islamic and Sikh entries show words, or a photo of a holy place (Makkah, Madinah, Sri Harmandir Sahib: `data/places.json`), never a being | [catalogue](catalogue/README.md) |

## Research

Each file gives its sources and its doubts.

| File | About |
|---|---|
| [hindu.md](research/hindu.md) | Hindu deities and mantras; which ones have no source |
| [traditions.md](research/traditions.md) | The paths within Hinduism: whom they worship, on which days, their signs |
| [sects.md](research/sects.md) | Traditions within the other faiths; pictures of holy places; why Sikhs are not asked |
| [wording.md](research/wording.md) | Words that respect everyone, and what was changed for that |
| [compass.md](research/compass.md) | The compass: how it works, how exact it is, location, temples |
| [yantra.md](research/yantra.md) | The yantras: which are drawn, from which sources, what was turned down |
| [faiths.md](research/faiths.md) | Sikh, Islamic, Jain, Buddhist, Christian and neutral entries |
| [malas.md](research/malas.md) | Beads, counts and handling customs |
| [practice.md](research/practice.md) | Direction, time, vows, days and customs |
| [calendars.md](research/calendars.md) | How each calendar is worked out and checked |
| [art.md](research/art.md) | Pictures: method, rights, doubts, what was turned down |
| [design.md](research/design.md) | Colours per faith, and the logo |
| [design-2.md](research/design-2.md) | The look since 1.3.0: light and dark colours with their contrast, spacing, words, movement, and what was taken from the design guides |
| [ux.md](research/ux.md) | Other counters, and the design rules taken from them |
| [voice.md](research/voice.md) | Spoken help and voice search: what each phone allows |
| [counting-by-voice.md](research/counting-by-voice.md) | How the app hears a mantra: what others do, what was built, how well it counts |
| [sounds.md](research/sounds.md) | Which sound and which voice fits which deity, and where the recordings come from |
| [platform.md](research/platform.md) | Volume keys, locked phones, old phones, stores |
| [real-phones.md](research/real-phones.md) | Why makers stop apps in the background |
