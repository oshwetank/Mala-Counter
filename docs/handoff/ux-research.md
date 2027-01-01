<!-- Report of a research agent, 1 Jan 2027, stopped early because of time. Kept as delivered. Mentions of a scratchpad mean a machine that is gone. Check before relying on it. -->
# Usability research: partial report, stopped early at your request

**How I read each source**
- **[read]**: page text read directly.
- **[page]**: page fetched and summarised by a tool. Treat the quotes as near-exact.
- **[snippet]**: search extract only. Open the source before citing it as fact.
- **[judgement]**: my own design inference, no source.

No repository file was changed.

## 1. Low-literate and novice users
The Microsoft and University of Washington PDFs did not download, so this section is the weakest compared with what you asked for.

- **Every main choice = picture + short word + spoken word. Keep a help button in the same place on every screen.** Design work with illiterate domestic workers in three Bangalore slums: graphics plus voice was strongly preferred over text, and constant help mattered. Study [snippet]. https://courses.cs.washington.edu/courses/cse490c/18au/readings/medhi-2007.pdf
- **Do not rely on text alone, even for people who can read a little.** 90 low-literacy subjects in India, Kenya, the Philippines and South Africa: text interfaces were unusable for first-time users and error-prone for novices who can read. Study [snippet]. https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf
- **Keep menus shallow.** 60 people from low-income Indian communities: limited education goes with more difficulty in hierarchical navigation. Study [snippet]. https://www.microsoft.com/en-us/research/?p=164235
- **List or hierarchy on a phone: not settled here.** 20 non-literate users in Bangalore compared a 4-level hierarchy with 40 items over 7 list pages on a touch phone. I did not get the result, so do not quote a winner. https://microsoft.com/en-us/research/?p=164808
  - A separate abstract says a list showing everything at once worked best, but on a PC screen [snippet]. https://link.springer.com/doi/10.1007/978-3-642-40480-1_33
  - For this app [judgement]: at most two levels (group, then deity), large pictures, recent ones first.
- **Use images from daily life, plain language, and work offline.** Google Next Billion Users material. Official guidance [snippet]. https://developers.googleblog.com/building-better-products-for-new-internet-users/
- **Not verified:** photo vs drawing vs video ("Optimal audio-visual representations"), Google's voice playbook, and any study of swiping by low-literate users.

## 2. Older adults
- **Targets at least 1 cm × 1 cm, physically measured and well spaced.** NN/g, citing Parhi et al. 2006. Expert guideline resting on a study [page]. https://www.nngroup.com/articles/touch-target-size/
- **Main buttons about 14 mm; swipe areas about 17.5 mm.** Older adults did best above these sizes; spacing had no significant effect. Study, but I have only a later paper's citation of it [snippet]. Citing paper: https://mural.maynoothuniversity.ie/11919/1/daSilva_Investigating_EPCGI_2017.pdf · likely original: https://mural.maynoothuniversity.ie/6045/1/PS-Target-Spacing.pdf
- **No small buttons.** Older adults were slower overall, touch narrowed the gap compared with a mouse, and small buttons were a particular problem. Study [snippet]. https://faculty.washington.edu/wobbrock/pubs/chi-13.04.pdf
- **Every drag or swipe needs a tap alternative.** WCAG 2.2, 2.5.7, level AA. Official standard [page]. https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- **A gesture must not be the only way to do something important, and Back stays visible at the top.** Apple: people "expect to find a Back button in a top toolbar"; a swipe only supplements it. Official guideline [read]. https://developer.apple.com/design/human-interface-guidelines/gestures
- **Text can grow to 200%; contrast at least 4.5:1 (7:1 is the stricter level); no fixed time limits; navigation always in the same order.** W3C for older users; it adds that soft pastel backgrounds cut glare if contrast holds. Official [page]. https://www.w3.org/WAI/older-users/developing/
  - For this app [judgement]: aim at 7:1 on the counting screen, and do not let an important message vanish after a few seconds as the only chance to act.
- Apple also asks for 200% text and for haptics alongside sound cues. Official [read]. https://developer.apple.com/design/human-interface-guidelines/accessibility

## 3. First-time guide
- **No long slide tour. Let people move real beads.** Apple: "Teach through interactivity", "fast, fun, and optional", and nothing to memorise. Official [read]. https://developer.apple.com/design/human-interface-guidelines/onboarding
- **Skip always visible. Never show the guide again by itself. Replay it from help or settings.** Apple, same page [read].
- **One hint at a time, where and when it is needed.** NN/g: tutorials interrupt, are often skipped and do not improve task performance. Expert opinion citing studies; no sample sizes given [page]. https://www.nngroup.com/articles/onboarding-tutorials/
- **Arrows only for what is unusual** (volume keys, black screen, turning at the head bead), not for the gear. Apple: don't explain standard controls; prefer animation to long text; a tip suits at most three actions [read]. https://developer.apple.com/design/human-interface-guidelines/offering-help
- **Ask at the start only for what the app needs.** Language and content choices fit; visual themes should wait for settings. Expert opinion [page]. https://www.nngroup.com/articles/mobile-app-onboarding/
  - For this app [judgement]: ask language, path and deity; choose mala and theme by default.
- **Suggested guide [judgement]:** the voice says "touch the bead", a hand moves, and the user counts three real beads. Then one hint each for back, goal and black screen on first meeting them.

## 4. Icons
- **Icon + always-visible word.** NN/g: few icons are universal (home, print, search). In one study a clock icon for history was recognised, yet nobody clicked it. Expert guideline with study examples [page]. https://www.nngroup.com/articles/icon-usability/
- **Settings = gear, never a sun.** NN/g calls the gear a conventional sign for settings (tutorial page above) [page].
- **Back ≠ undo.** A back arrow at the top left leaves the screen. "One bead back" needs a different sign: Apple lists `arrow.uturn.backward` in its icon table, which I take to be undo [read, pairing not confirmed]. https://developer.apple.com/design/human-interface-guidelines/icons
  - Label it "1 bead back" and keep it away from the back arrow [judgement].
- **Conventional signs, not checked against Material:** person = profile, magnifier = search, microphone = speak, loudspeaker = listen, padlock = lock.

**Black screen that keeps counting** (I found no official guidance; all [judgement])
- Do not use a moon or sun: both suggest a light/dark theme or sleep.
- Use a phone outline with a dark screen, labelled "Screen off, counting on". A padlock suits only a real touch lock.
- Place it at the top right of the counting screen, as the owner asked, away from undo.
- On entry, show and speak for about 3 seconds: "Counting goes on. To return, …".
- Offer several ways out: the phone's Back button, plus a long press with a growing ring. A single tap must still count.
- Show a faint exit hint whenever the screen is touched. Return to the same bead with the same count.
- Keep the light/dark theme as a separate, labelled item in settings, and make sure its control is readable in both themes.

## 5. Profiles and shared phones
- **Shared phones are normal in the target group.** South Asian study: women's phones were often viewed as family devices, 58% used a PIN or pattern, and locks seldom kept close family out. Study [snippet]. https://www.usenix.org/conference/soups2018/presentation/sambasivan
- **No secretive per-profile lock by default.** A visible app lock could prompt "What are you hiding from me?" Same study [snippet].
- **About five profiles are enough to design for.** Netflix allows up to 5 per account. Industry practice [snippet]. https://help.netflix.com/en/node/10421
- **One profile: never ask.** A forum post from a single-person household complains about choosing every time. Weak, anecdotal [snippet]. https://forums.macrumors.com/threads/netflix-always-go-to-selected-user-profile.2192721
- **Flow [judgement]:** with two or more, show big faces or symbols plus names at a cold start, last user first and largest. Return straight to the running mala if the app was left briefly. Keep the current person's picture at the top of Today for switching. Ask before deleting a profile, and never mix counts.
- **Not checked:** Prime Video.

## 6. Counting apps
I read no Google Play page. The evidence is third-party summaries of reviews.
- **No ads; reset of one count separate from erasing everything; instant response to taps.** Complaints about "Mala" (com.sweetedge.japmala): disruptive ads, no precise reset, lag, few sounds. Weak [snippet]. https://chrome-stats.com/d/com.sweetedge.japmala
- **Never crash or show a blank count.** Similar complaints for "Japa Counter" (com.sweetedge.japacounter). Weak [snippet]. https://chrome-stats.com/d/com.sweetedge.japacounter
- **Not done:** tasbih apps, usual feature lists, what reviews praise.

## 7. Several practices
No source read; all [judgement].
- Today shows only what is due today, one large card each: picture, name, progress, and one "continue" action.
- The unfinished or last-used practice comes first; finished ones move down with a tick.
- Each practice has simple weekdays or "every other day". Others sit under "All".
- No streak shaming: a missed day is stated neutrally.

## Unfinished
- Full text of the Medhi papers and of the older-adult and shared-phone studies
- Material 3 (including its target size), and NN/g on seniors and on overlays
- Play Store reviews, habit-app patterns, black-screen modes in other apps
- Voice search. Check early: speech recognition often needs a network or a device service, which may conflict with the app's "no network permission" promise

## The 12 most important rules, ranked
1. Every important action works with one tap; swipes and volume keys are extras.
2. A visible back arrow at the top left of every inner screen always leaves the screen and never moves a bead.
3. Picture + word + voice on every main choice.
4. Main buttons about 14 mm, nothing under 1 cm.
5. Standard icons with visible words: gear = settings; undo differs from back.
6. Black screen: its own icon at the top right, a spoken way out, several exits, no lost count.
7. Two levels at most from Today to counting; the last practice is one tap away.
8. Learn by counting real beads: short, skippable, replayable.
9. Help and "listen" in the same place on every screen.
10. Text to 200%, contrast at least 4.5:1 (aim 7:1), no timeouts on decisions, both themes checked.
11. Profiles: ask only when there are two or more; last user first; no default lock.
12. Today shows only what is due; resetting one count is separate from erasing all; no ads.

Strongest support: 1, 2, 5, 8 and 10 (official guidance or NN/g pages). Rules 3, 4, 7, 9 and 11 rest at least partly on studies seen only as snippets. Rule 6, most of 12 and the details of 11 are judgement: test them with real users.
