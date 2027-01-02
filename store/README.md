# Publishing Mala Counter on Google Play

For the iPhone: [appstore/README.md](appstore/README.md).

Everything the Play Console asks for, with the answers. Rules checked on 28 December 2026; target API level (36) again on 1 January 2027. Google changes its forms: if a question differs, answer what is true of the app, not what stands here.

| File | For |
|---|---|
| `listing/en-IN.txt`, `listing/hi-IN.txt` | App name, short and full description |
| `graphics/icon-512.png` | App icon, 512 x 512 |
| `graphics/feature.jpg` | Feature graphic, 1024 x 500 |
| `graphics/en-IN/`, `graphics/hi-IN/` | Eight phone screenshots each, 1080 x 1920. `node scripts/store.mjs` draws them again from the app |
| `graphics/*/fold-*.jpg` | Six foldable screenshots each: 1:1 and 4:3 unfolded, 10:16 folded. Optional. `node scripts/store.mjs fold` |
| `graphics/*/tab7-*.jpg`, `tab10-*.jpg`, `desktop-*.jpg` | Eight each for 7-inch tablets (1188 x 2112), 10-inch tablets (1620 x 2880) and Chromebooks (1920 x 1080). Optional |
| `PRIVACY.md` (top of the repository) | Privacy policy |

## How long it takes

A **personal** account made after 13 November 2023 must first run a [closed test](https://support.google.com/googleplay/android-developer/answer/14151465): at least 12 people, opted in for 14 days without a break. Then Google reviews the request, usually within 7 days. An older personal account, or an [organisation account](https://support.google.com/googleplay/android-developer/answer/13634885) (needs a D-U-N-S number, which is free), does not have this rule.

## Steps

1. **Account.** [play.google.com/console](https://play.google.com/console/signup): pay the one-time US$25 and verify identity. A new personal account must also verify a real Android phone with the Play Console app.
2. **Create app.** Name from `listing/en-IN.txt`, package `app.mala`, default language English (India), App, Free. The package name can never be changed later.
3. **Upload.** Testing, Closed testing, Create new release. Accept Play App Signing, then upload the signed `.aab`. It must be signed with the upload key (`docs/signing.md`); the bundle from CI carries a debug key until the key is in the repository secrets, and Play refuses that.
4. **Store listing.** Copy the texts and graphics above. Category **Lifestyle**. A contact e-mail is required and is public.
5. **App content.** The answers are below.
6. **Testers.** Add at least 12 e-mail addresses, send them the opt-in link, and ask them to stay for 14 days and to run the locked test in the settings.
7. **Apply for production** on the Dashboard, answer the questions about the test, then publish.

## App content: the answers

- **Privacy policy:** `https://github.com/oshwetank/mala-counter/blob/claude/trusting-davinci-ulvjs1/PRIVACY.md`. The same text is linked in the app, under Settings, Privacy. A page of your own is better in the long run: Google wants a page that visitors cannot edit, and this address breaks if the branch is renamed.
- **Ads:** no.
- **App access:** everything is open, no login.
- **Data safety:** "Does your app collect or share any of the required user data types?" No. The app has no internet permission. Voice search opens the phone's own speech app; our app gets back words only, never a recording, and keeps nothing (our reading of Google's text, `docs/research/voice.md` section 7). Microphone: counting by voice and the person's own recording work on the phone alone, so no audio is collected; the permission is asked for only after a tap. Location: the app asks for the rough place only after a tap on "Use my location" and uses it on the phone alone. Google counts data as collected only when it is sent off the device, so the answer stays No. A backup made by Android to the user's own Google account is not collection by you.
- **Target audience:** 13 and over. Do not add younger groups: they bring the Families rules.
- **Content rating:** category "All other app types". Violence: some traditional religious pictures show weapons, and a few (Chhinnamasta, Tara) show blood or severed heads. Say so where the form asks about violence or blood. No sexual content, language, drugs, gambling, purchases, chat or location sharing.
- **News, health, finance, government, COVID:** none of these.
- **Advertising ID:** not used.

### Foreground service

The form asks about `FOREGROUND_SERVICE_MEDIA_PLAYBACK`. Choose **Media playback**.

Description:

> The user starts a mala and chooses a sound to pray with (tanpura or rain). The sound goes on when the screen is locked. While it plays, the volume keys and earphone buttons move the prayer beads. A notification is shown the whole time, and it has a button to stop.

If it is delayed or interrupted:

> The sound stops in the middle of the prayer, and beads counted with the keys while the phone is locked are missed.

**`FOREGROUND_SERVICE_MICROPHONE`** (new in 1.4.0). Choose the closest use for the microphone (voice input). Description:

> The user taps "Count by voice" and says a mantra again and again; the app counts each one on the phone itself. Prayer is often done with the phone locked or laid aside, so the service goes on listening until the user stops it, leaves the mala or opens another app. A notification with a stop button is shown the whole time. No sound is stored or sent: the app has no internet permission.

If it is delayed or interrupted:

> Mantras that the user has said are not counted, and the count of the prayer is wrong.

**Second video:** open the app; open a mala; touch the microphone; allow it; say the mantra three times and the beads move; lock the phone; say it three times more; unlock: the count is six; stop it from the notification.

**Video for media playback** (30 seconds, a phone recording on YouTube as Unlisted): open the app; Settings; choose tanpura; go back and press Continue; the sound plays; lock the phone; the sound goes on; press volume up a few times; unlock; the count has moved; pull down the notification and stop it.

**The risk, plainly.** Google accepts this service type for playback that the user starts. The app also counts on a locked phone when no sound is chosen, and then it plays a silent track. A reviewer may object. If so, the change to make is: count while locked only when a sound is on. Do not hide this if Google asks.

## Before you press publish

- Run the locked test (Settings) on real phones. It has only been tested on emulators, Android 10 to 16.
- Read the open points in `CLAUDE.md` and the doubts about pictures in `docs/research/art.md`.
- For each new upload raise `versionCode` in `android/app/build.gradle`.
