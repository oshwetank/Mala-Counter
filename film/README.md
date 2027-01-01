# The videos: state on 1 Jan 2027

| Film | State |
|---|---|
| Ad, 9:16, 28 s | Finished, sent to the owner |
| Product film, 16:9, 65 s | All scenes were rendered and checked as stills; the final file was never made |
| YouTube, 16:9, 2:05 | The same |

The rendered frames (1.6 GB) and the app recordings were on a temporary machine and are gone. The owner wants a different film anyway: read point "Videos" in `docs/handoff/owner-request.md` before reusing anything. Do the app first, because the screens will change.

Pipeline: `set.py` + `scenes.py` Blender as a Python module (Cycles, 4 samples + denoise, about 7 s a frame on 4 cores; `run.sh` is the queue) → `cap.mjs` records the real app on a fake clock → `film.py` lays it on the phone, grades, cuts (`comp.py` helpers) → `text.mjs` titles → `tts.py`, `lines.py`, `retake.py` narration (Sarvam `bulbul:v3`, speaker ashutosh), `stt.py` checks the words → `mix.py` sound → `fin.sh` joins → `qa.py`, `sheet.py` checks → `subs.py` subtitles. Paths in the scripts point to `/home/user/film`.

What worked: real macro rudraksha, warm lamp light, the real app on the phone, cuts on the beat, bead clicks from a real rosary. Music: Kevin MacLeod, CC BY 4.0, credit required; sources in `upload-texts-and-credits.txt`. Facts come from `docs/research/malas.md`.
What did not: one voice at one pitch, one mala as the only actor. Sarvam's licensing page allows commercial use: https://docs.sarvam.ai/api/getting-started/commercial-licensing
