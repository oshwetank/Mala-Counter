# Publishing Mala Counter on the App Store

Rules checked on 1 January 2027. If a form differs, answer what is true of the app, not what stands here.

| File | For |
|---|---|
| `en.txt` | Name, subtitle, promotional text, keywords, description. Hindi: take the texts of `../listing/hi-IN.txt` |
| `../graphics/ios-en/iphone-*.jpg`, `../graphics/ios-hi/iphone-*.jpg` | iPhone 6.9 inch, 1290 x 2796 |
| `../graphics/ios-en/ipad-*.jpg` | iPad 13 inch, 2064 x 2752 (needed, because the app runs on iPad) |
| `PRIVACY.md` (top of the repository) | Privacy policy |

**The name.** Another app on the App Store is already called exactly "Mala Counter", and [names must be unique](https://developer.apple.com/app-store/review/guidelines/). So the store name is "Mala Counter: Japa & Tasbih"; under the icon it says "Mala Counter".

## Steps (only the owner can do these)

1. **Account.** Join the [Apple Developer Program](https://developer.apple.com/programs/enroll/): US$99 a year, identity check.
2. **App record.** In App Store Connect: Apps, +, New App, iOS. Language English, bundle ID `app.mala` (register it first under Identifiers), SKU `mala-counter`. The bundle ID can never be changed after the first upload.
3. **Build and upload**, on a Mac with [Xcode 26 or later](https://developer.apple.com/news/upcoming-requirements/):

   ```bash
   npm ci && npm run build && rm -rf ios/www && cp -R dist ios/www && rm -f ios/www/voice/*/*.ogg && cd ios && xcodegen && open Mala.xcodeproj
   ```

   Target Mala, Signing & Capabilities: choose your team. Device "Any iOS Device", then Product, Archive, Distribute App, App Store Connect.
4. **Test on a real iPhone** through TestFlight. Counting on a locked iPhone has never been tested on a device.
5. **Fill in the page** with the texts, pictures and answers here. Category **Lifestyle**. Support URL: `https://github.com/oshwetank/mala-counter/issues`.
6. **Submit for review.**

## Answers

- **App Privacy:** Data Not Collected. The rough location, asked only after a tap, is used on the phone alone; Apple counts data as collected only when it is sent off the device. Privacy policy: `https://github.com/oshwetank/mala-counter/blob/HEAD/PRIVACY.md`.
- **Microphone:** used on the phone alone, for counting by voice and for the person's own recording. Nothing is sent, so nothing is "collected".
- **Encryption:** none (already answered in the app's Info.plist).
- **Age rating:** some traditional pictures show weapons, and a few (Chhinnamasta, Tara) show blood or severed heads. Say so where the form asks about violence. No for the rest: no web access, chat, gambling, purchases or user content that others see.
- **Content rights:** the app contains third-party pictures, and you have the rights: each has a licence record in `assets/deity/CREDITS.json`. Settle the doubt about `gayatri` first (`docs/research/art.md`).
- **Sign-in:** none.

## The risk, plainly

Two guidelines can be read against the volume keys. 2.5.9 says that apps which alter the functions of the volume switches will be rejected; 2.5.4 allows background audio only for its real purpose, and the app plays a silent track on a locked phone when no sound is chosen.

**Decided by the owner on 1 January 2027: the first version counts while locked.** Test it on a real iPhone first (step 4) and paste the review notes below, which say openly what the app does.

If Apple rejects it: `Keys.countWhenLocked = false` in `ios/App/Keys.swift` ends counting on a locked iPhone. Then also take out the line about the locked phone in the description, and hide the two locked rows of the settings on iPhone. If a reviewer objects to the volume keys as well, tapping and the earphone buttons remain.

### Review notes, to paste

> Mala Counter counts prayers on a string of beads. No login. Choose English, Hindu, Shiva, Begin; each tap moves one bead.
> Volume keys: while the counting screen is open, volume up counts a bead and volume down takes one back, so that people can pray with closed eyes. The volume is put back after each press. This can be switched off in Settings, "Volume buttons".
> Microphone: touch the microphone on the counting screen, allow it, and say "Om Namah Shivaya" several times: each one moves a bead. The sound is worked on in memory on the phone and never stored or sent. It may go on with the phone locked, because people pray with closed eyes; the orange mark of iOS is shown all the time.
> Background audio: Settings, choose Tanpura or Rain, return to the counting screen, lock the phone: the sound goes on, and the volume keys and earphone buttons go on moving the beads. If no sound is chosen, a silent track keeps the count alive while the phone is locked. This can be switched off in Settings, "Count when locked".
