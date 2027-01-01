# Changelog

Newest first. Dates are of the merge into the main branch.

## 1.1.0 (1 January 2027)

The product is now called **Mala Counter**. Prepared for the App Store as well.

- iPhone: privacy manifest, scene life cycle (needed by the iOS 27 SDK), a text for the camera in the photo picker, built with Xcode 26. Listing, pictures and answers in [`store/appstore/`](store/appstore/README.md).
- First sight in a third of a second on a slow phone instead of 2.4 s: the mark stands in the page, scripts no longer block it, and nothing unstyled is shown.
- Pictures load when they come near the screen; their own colours hold the place. Sharper tiles on dense screens.
- Link previews for the web version, when it is built with its address.
- A wrong backup file is refused with a sentence instead of a cross; "Remove" is written on the button that removes; buttons answer to the touch; switches that are off can be seen better.
- Fixed on iPhone: every build called itself version 1.0.
- Fixed on tablets: cut temple tops, a thin line beside the picture.

## 1.0.0 (28 December 2026)

Prepared for Google Play.

- 44 new pictures of murtis and paintings; no temple buildings any more. Shrines without a free photo share the picture of their parent form.
- Privacy page in the settings, in 15 languages, and a public [privacy policy](PRIVACY.md).
- App bundle, listing, graphics and form answers in [`store/`](store/README.md).
- Fixed: the moon and sun covered the end of the date on narrow phones.

Since then, without a change to the app: sources for 45 more mantras, the [catalogue](docs/catalogue/README.md), and this set of documents.

## 0.3.2 (28 December 2026)

- 143 new and 16 replaced pictures, mostly photos of temples and murtis.
- "Picture credits" in the settings: place, title, maker and licence of each picture.

## 0.3.1 (25 December 2026)

- Fixed on Android: a press during a message alert went to the ringer and was lost.
- Fixed on Android: keys were dropped after the system had lost the app's silent track.

## 0.3.0 (25 December 2026)

A rebuild after the owner's first use on a real phone.

- One faith at a time, chosen in four short steps. Four tabs: Today, Deities, Calendar, Journey.
- One pull moves one bead. The head bead stays on screen.
- Goals and long vows, cut into days.
- A calendar for each faith, worked out on the phone.
- Locked counting uses every road at once; long buzz for a completed mala; pocket mode; a locked test in the settings.
- New logo; the name under the icon follows the phone's language.

## 0.2.0 (25 December 2026)

- Fixed: counts lost when the app was killed, when the page's process was taken, and when the editor was open.
- Support for one permanent signing key.

## 0.1.0 (24 December 2026)

- First version: web app, Android and iPhone shells, data for six faiths and a neutral set, locked-phone tests.
