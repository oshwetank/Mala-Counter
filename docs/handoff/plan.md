# Design plan, worked out against the code. Nothing here is built.

The research files may overrule it. File names are in `web/src/` unless said otherwise.

## Counting screen (`index.html` `#japa`, `main.ts`, `app.css`)
- Top: back arrow (`IC.back`, not the chevron), name, sound, black screen. Back goes to where the person came from.
- New bar below the stage (about 84 px, 56 on tiny screens), so the canvas shrinks by itself: **−1** with the word for undo on the left, a **large bead button** in the middle, pictures on the right. No arrow at the bottom: it reads as "back".
- The bead button: let `pad()` handle the touch (it times presses by the event clock; `stall_test` guards this). Keep a click handler for keyboards and screen readers, ignored within 800 ms of a pad event, or one press counts twice.
- Tapping anywhere still counts. Pulling direction turns with each mala where that is the custom (`mala.flip()`), so the guide's arrow must ask for the direction and show it again after the first turns.

## Pictures, yantra, own photos
- Practice gets `ims` (own pictures) and `yn` (1 = yantra shown); `im` stays the chosen own picture. Extend `sound()` and `tidy()` in `store.ts`, or backups are refused and pictures deleted.
- Swipe sideways in the upper part of the screen changes the picture only when there are two or more; a tap there still counts a bead; in the lower part a pull is a bead. Dots show how many. The picture button opens a sheet of thumbnails with "add a photo" last.
- Islamic entries: no picture sheet. Rule in `CLAUDE.md`.

## Black screen
- Number, mantra and malas in clear amber; the same button in the same place at the top leaves it with **one tap**, with a word beside it. Drop "hold to open": slow fingers trigger it while counting.
- Cause of "nothing is visible": `MainActivity.pocket()` sets brightness to .01 and `App.swift` does the same. Try about .2 and look at it on a real phone.

## Profiles (`store.ts`)
- First person keeps today's keys (`s`, `p.*`, `l.*`, `i.*`). Others get a prefix `u<id>.`. One shared key `u`: list (id, name, colour, symbol, small photo) and the last one used. `keys('')` must then skip other people's keys; `recover()` must keep working on all of them.
- **Trap: beads counted while locked** arrive by practice id (`takeJournal`). If another profile is open, they would be refused and lost. Find the profile that owns the id, write there, come back. Write a test for it.
- Ask "who is praying?" only when there are two or more, only on a cold start, and not when the page was rebuilt in the middle of counting (`onRenderProcessGone`).
- Backup: whole phone when it has several people; an old backup replaces only the current person. Deleting a person needs a clear question.

## Home and traditions
- New setting `path` (Hindu only), asked after the faith with pictures; "all / not sure" is a full answer.
- Order: own deity (the next one not finished today) → special today in the own tradition (× removes it, settings bring it back) → the other malas of today with progress → date and sky → the rest.
- Practice gets `wd`, a bit mask of weekdays (0 = every day), for alternate days. When today's share is done, home offers the next mala.

## Guide and voice
- Steps per screen: element, sentence, moving hand. On the counting screen each step waits for the real gesture (tap, pull, −1, black screen, back). Skip always visible; replay from settings and from a speaker button on each screen.
- Choosing the language is a touch, so sound may start there; mute is one tap away.
- Key sentences as recorded clips, changing words by the phone's own voice; see `voice.md`.
- Search finds deities **and** mantras; a mantra list with search opens from the editor. Words like "calendar" or "settings" in voice search go to that page.

## Icons
Cog for settings; question mark for help; bars for the journey; a phone with a filled screen for the black screen (check in `ux-research.md`). A proper Khanda for Sikhs; signs for the Hindu traditions.

## Tests to update
`scripts/device/lock_test.py` walks the welcome pages and touches places by position (`SPOT`), so new pages and settings rows break it. `check-i18n.mjs` wants every new string in 15 languages. Keep ES5 and the CSS limits (no grid, no gap, `-webkit-flex`).
For route testing: a random walker in Playwright (`data-a` attributes name every action) that checks after each step: no error, a way back exists, no count lost, nothing outside the screen; then agents as first-time user, 70-year-old, non-reader, family of four, devotee of four gods.
