# Handoff (written 1 Jan 2027)

**Update for 1.2.0: tasks 1 to 7 below and the [second list](owner-request-2.md) are built.** The [third list](owner-request-3.md) came after that and goes before older points. What is open stands in [CLAUDE.md](../../CLAUDE.md#open-work). Task 8, the videos, waits until the owner has approved the app. The rest of this page is kept as it was written.

Read `CLAUDE.md` first, then this file. The owner asked for the work below; at the time of writing none of it was built.
Order the owner set: **first the app, then the videos.** They want finished work, not stage-by-stage questions. They explicitly allowed running many agents for research and testing.

| File | What it holds |
|---|---|
| `owner-request.md` | The owner's own words, in short numbered points. The measure of "done" |
| `plan.md` | Design decisions and traps, worked out against the code. Not built |
| `voice.md` | Spoken help, voice search, own photos: what each platform allows, with code |
| `ux-research.md` | Usability for every age and literacy level: 12 ranked rules, sources, what is unfinished |
| `traditions/` | Hindu traditions: which deities, which days (`paths.json`), sources and doubts |
| `yantra/` | Only leads; **no yantra is drawn yet**, and which ones need initiation is not researched |
| `../../film/README.md` | The videos: state, feedback, how to rebuild |

## Tasks
1. Finish what the research files mark as open; move the lasting parts to `docs/research/`.
2. Counting screen: back, bead button, undo, black screen, picture/yantra/own photo.
3. Profiles for several people on one phone.
4. Hindu traditions, and a home screen for several deities.
5. First-time guide, spoken help, voice search, mantra search.
6. Icons, symbols of the faiths, own pictures, yantras.
7. Test hundreds of routes automatically and with agents playing different people; fix what they find.
8. Afterwards: new videos with the feedback in `film/README.md`.

Then: new version number, `CHANGELOG.md`, `README.md`, `llms.txt`, `npm run catalogue`, new store pictures (`scripts/store.mjs`), `PRIVACY.md` and the in-app privacy text if voice search ships, and a new bundle signed with the owner's upload key.

## State of the stores
- Google Play: account paid and verified. The owner had uploaded 1.1.0 and met two screens: the AI-content declaration, and an automatic-protection error that says SDK 24 is needed. Advice given: switch automatic protection off for the release, then upload the bundle again. Result unknown.
- The **upload key** (`mala-counter-upload-key.p12`) and its password were sent to the owner privately. They are not here and must never be committed. Ask the owner for them when a new bundle has to be signed.
- Apple: needs a Mac and a developer account; see `store/appstore/README.md`.
