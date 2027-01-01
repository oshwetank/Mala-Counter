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
  ]
}
## data/paths.json : the traditions within Hinduism, array of
`id`, `sa`, `en`, `ur`, `tile` (whose picture stands for it), `main` (shown first, best known first), `ids` (also belong to it), `days`. A day has `sa`, `en`, optional `ur`, `ids` (whose day), `src` (required) and exactly one of: `wd` weekday 0 = Sunday · `ti` lunar days 1..30 that rule at sunrise · `fest` the English name of a festival in `web/src/days.ts`. Why and from where: `docs/research/traditions.md`.

## Mala material ids (data/malas.json)
rudraksha tulsi chandan rakta-chandan sphatik kamalgatta haldi moti moonga vaijayanti
lava rose-quartz tiger-eye amethyst turquoise bodhi rosewood lotus-seed agate olive-wood glass-green ivory-white navaratna silver knotted-wool
