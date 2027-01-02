# Changelog

Newest first. Dates are of the merge into the main branch.

## 1.4.0 (not merged yet)

The [fourth list of wishes](docs/handoff/owner-request-4.md).

- **Counting by voice.** Say the mantra, softly or aloud, and the app counts it. It listens inside the phone: nothing is stored, nothing is sent, and the app still has no internet permission. The first time, say the mantra three times, so that it knows your way of saying it. It starts only when you touch the microphone ([how it hears, and how well](docs/research/counting-by-voice.md)).
- **Hear the mantra** before you say it: recordings inside the app, read in a voice that fits the deity. Arabic, Urdu, Tibetan and Chinese are not recorded; there you can record your own.
- **Your own recording** in its place, for example your master's voice. It stays on the phone.
- **More mantras**: 602 instead of 473. Name mantras first, then the mool mantra, then the others; each carries its kind.
- **A note where a mantra is by custom received from a Guru** (20 mantras).
- **Twelve sounds** for japa, and each deity is offered its own first: damaru and river for Shiva, flute for Krishna, veena for Saraswati. The tick of the bead and the bell change too ([why these](docs/research/sounds.md)).
- **Seventy colours**: fourteen, in five shades each. White words are easy to read on all of them (measured: contrast 4.5 or more).
- Quiet movement, small windows in the middle of the screen, titles exactly centred, and the first page no longer moves when its letters arrive.

## 1.3.0 (merged on 2 Jan 2027)

The [third list of wishes](docs/handoff/owner-request-3.md), after the owner had seen 1.2.0.

- **The deity stands exactly in the middle of the mala.** The picture, the yantra or the name fills the whole inside. Each face was measured by hand, so that it is the face that is centred and not the photo.
- **One mala, one button** on the first page. Your other malas are round pictures below it. The date stays small at the top.
- **Dark mode**: as the phone is set, or always light, or always dark. New colours, a fine paper grain and an ornament of its own for each faith, by day and by night ([why these](docs/research/design-2.md)).
- **The guide goes where you go.** Touching something else no longer cuts it off: it explains the page you went to, and takes up the old one when you come back. A "?" button stands on every page.
- **A natural voice** for the guide, recorded inside the app, so it speaks without internet ([how](docs/research/voice.md)). Eleven languages are recorded; Assamese, Urdu, Nepali and Sanskrit use the phone's own voice.
- **New pictures**: 29 better or first pictures of murtis, lingas and old prints, second murtis to choose from (Siddhivinayak, Ram Lalla), and 31 real temples, from Somnath to Kedarnath, one swipe behind the murti ([sources and doubts](docs/research/art.md)).
- **34 more holy places of the other faiths**: every dhikr and simran has pictures of its own (Makkah, Madinah, al-Quds and great mosques; Sri Harmandir Sahib from dawn to day, Hemkund Sahib, Hazur Sahib, Nankana Sahib, Anandpur Sahib), and Jain, Buddhist and Christian places stand behind the pictures there were.
- **Gentle movement**: pages slide in, the ring of beads fills up, a soft light answers each bead. None of it for those who have switched movement off in their phone.
- Repaired: on wide screens every second mala was drawn over the words; the buttons of a long window were below the edge.
- New check `scripts/layout_test.mjs`: 231 pages in 8 sizes are measured for centre, size of touch, overflow and jumps.

## 1.2.0 (not merged yet)

A new design, and the two lists of wishes of 1 January 2027.

**Who you are**
- One faith, several or all. Inside each faith one tradition, several or all: six Hindu sampradayas; Sunni, Shia and Sufi; Theravada, Mahayana, Vajrayana and Dr Ambedkar's path; Digambar, Murtipujak, Sthanakvasi and Terapanth; Catholic, Orthodox and Protestant. Sikhs are not asked ([why](docs/research/sects.md)).
- The days follow the tradition: Ghadir and Arbaeen, both dates of Milad and of Samvatsari, Kshamavani, Dr Ambedkar's days.
- Several people on one phone, each with their own malas.
- Every sentence reviewed in 15 languages, so that none offends ([wording](docs/research/wording.md)). Names of deities and days written properly in each script.

**Counting**
- A bead button, a clear "one back", a black screen, and the finished malas always in sight.
- Choose the picture (deity, yantra, your own, or a photo of Makkah, Madinah or Sri Harmandir Sahib) and the colour behind the mala. The beads have a rim of light, so they stand out on any colour.
- Yantras, drawn after the texts.

**Direction**
- A compass from the phone's own sensors, corrected to the true north, on the first page and while counting. The qibla, the direction of custom, or the main temples of your deity (104 deities so far). Your location only if you tap the button ([how exact](docs/research/compass.md)).

**Look**
- New design with one font family, one set of sizes and new icons. The date card is small; your mala comes first.
- Built for each screen: small and large phones, sideways, tablets, desktop.
- 10 MB instead of 14.

**Help**
- A first-time guide that can speak, voice search and a search for mantras that forgives spelling.

Not tested: real phones (compass, location, voice, counting while locked), and no native reader has checked the new words.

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
