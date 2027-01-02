# Data contract

The app shows little text and ships offline, so data is compact. All JSON is UTF-8.

## data/deities/<tradition>.json : array of
{
  "id": "ganesha",            // kebab-case ASCII, globally unique
  "sa": "गणेश",               // Name in Devanagari, in stem/common form. Auto-transliterated to the other Indic scripts.
  "en": "Ganesha",            // common English spelling
  "ur": "گنیش",               // Urdu, always given
  "names": {"ta":"விநாயகர்"}, // ONLY where the common name in that language differs from plain transliteration.
                              // codes: hi mr ne bn as gu pa or ta te kn ml
  "alt": "ganpati vinayaka",  // extra search words, lowercase latin
  "group": "main",            // main | shakti | vishnu | shiva | graha | guru | regional | ... (free, kebab-case)
  "rank": 1,                  // 1 = first-screen entity (max ~12 per tradition), 2 = common, 3 = long tail
  "color": "#8a2b12",         // DEEP saturated ground colour traditionally associated (white text must read on it)
  "malas": ["rudraksha"],     // recommended mala ids (below), best first
  "aniconic": true,           // OPTIONAL: must never be pictured as a figure
  "mantras": [
    {"t":"ॐ गं गणपतये नमः","la":"Om Gam Ganapataye Namah","n":108,"src":"https://..."}
    // src = a page on which this very text was read; "" = none found yet. Optional "via": the page is the list of names of that other entry.
    // t = original script; optional "ar":true if Arabic script; optional "lang": "sa|ar|pa|pi|bo|la|en|ta|hi..."
    // n = customary count per round
    // k = its kind: nama | jap | mool | gayatri | stuti (shown in this order; the order in the file never changes, because malas remember the place)
    // guru: true = by custom received from a Guru; the app says so beside it. Only where a source says it (the value may be the page that says it)
  ]
}
## data/speech.json : how a text is said, where that differs from how it is written
`{ "<mantra>": { "full": for the voice that records it, "ear": for counting by voice } }`, for example the numbers in "× 3" or a letter that stands for a seed syllable.

## data/paths.json : the traditions within each faith, array of
`id`, `T` (the faith; missing = hindu), `names` (the 15 languages), `sa`, `en`, `ur`, `tile` (whose picture stands for it), `main` (shown first, best known first), `ids` (also belong to it), `days`. A day has `sa`, `en`, optional `ur`, `ids` (whose day), `src` (required) and exactly one of: `wd` weekday 0 = Sunday · `ti` lunar days 1..30 that rule at sunrise · `fest` the English name of a festival in `web/src/days.ts`. Why and from where: `docs/research/traditions.md`, `docs/research/sects.md`. Days of other faiths that only some keep: `ONLY` in `web/src/days.ts`.

## data/names.json : names in the languages where spelling by rule is not good enough
`{ "<Devanagari name>": { "ta": "...", ... } }`. Read before the letter-by-letter conversion in `i18n.ts`. Doubtful ones: `docs/research/wording.md`.

## data/temples.json : the main temples of a deity
`{ "<entity id>": [{ "s": Devanagari, "e": English, "p": place, "ps": place in Devanagari, "la", "lo", "src": [pages] }] }`. Leave out what two sources do not agree on. `docs/research/compass.md`.

## data/places.json : photos of holy places behind the words of a faith
`id` (= `assets/places/<id>.webp`), `T`, `sa`, `en`, `ur`, `names`, `y` (how far down the building stands, 0 to 1), and the licence record `title artist license source_url`. The build stops without it.

## Mala material ids (data/malas.json)
rudraksha tulsi chandan rakta-chandan sphatik kamalgatta haldi moti moonga vaijayanti
lava rose-quartz tiger-eye amethyst turquoise bodhi rosewood lotus-seed agate olive-wood glass-green ivory-white navaratna silver knotted-wool
