# Yantras: sources, method, doubts

Drawings: `assets/yantra/<entity id>.svg`, made by `node scripts/yantra.mjs` (our own geometry, nothing traced). Figures, sources and the initiation note: `data/yantra.json`. Read on 1 January 2027.

## Method
- A figure ships only when two sources that were read agree on its core. "Medium" below means that they differ in a part, or that one may depend on the other (HM on MM, Khanna's plate on SP). Scans were read as text (machine-read, so letter errors are possible) and the printed figure was then looked at on the page.
- Sources, short names used below:
  - **SP**: Shakta-pramoda (Khemraj, Bombay), a manual with a yantra verse and a woodcut per deity: [scan](https://archive.org/details/shakta-pramod).
  - **MM**: Mantra-mahodadhi of Mahidhara, Sanskrit with Hindi and a plate section: [scan](https://archive.org/details/mantra-mahodadhi_202112); also R. K. Rai's English volume 2.
  - **HM**: Hindi Mantra-maharnava, ed. R. K. Rai, [goddesses](https://archive.org/details/cuas_hindi-mantra-maharnava-devi-khand-by-ram-kumar-rai-sanskrit-and-hindi-tantr) and [gods](https://archive.org/details/FvPq_hindi-mantra-maharnava-devata-khanda-edited-and-hindi-trans.-by-ram-kumar-roy-ta), with plates. It quotes MM in places, so the two are not fully independent.
  - **ST**: Sharada-tilaka, [English notes and translation](https://archive.org/details/IeDs_the-sharada-tilaka-tantram-with-notes-and-translations-by-many-scholars-shri-gar).
  - **Khanna**: Madhu Khanna, Yantra (1979); its Mahavidya plate follows SP. **Magee**: translations at [shivashakti.com](https://shivashakti.com/).

## Shipped
"Plain" = hexagon, eight petals, earth square with four gates.

| Id | Agreeing sources | Sure? |
|---|---|---|
| tripura-sundari | Verse in SP (nine rings), Huet, sriyantraresearch.com | high |
| kali | SP verse and woodcut, Magee (two Tantras), Khanna | high |
| bhuvaneshwari | SP verse and woodcut, ST, HM | high |
| tara (plain) | MM text and plate, SP puja text, HM | high |
| dhumavati (plain) | SP, HM, Khanna | high |
| kamalatmika, lakshmi (plain) | SP (her puja is addressed to Shri), HM for five Lakshmi mantras, Khanna | high |
| ganesha | Magee, ST; SP has the same parts in another order | high |
| shiva (plain) | SP (six-syllable mantra) and HM (five-syllable mantra) | high |
| vishnu (plain) | SP; HM has the same with a further ring for the twelve-syllable mantra | medium |
| durga | MM text and plate (the Navarna yantra), Rai; HM adds a ring of 64 | medium |
| bagalamukhi | MM text and plate, HM plate | medium |
| matangi | MM and ST, word for word the same build | medium |
| chhinnamasta | SP verse and woodcut, Magee, Khanna | medium |
| tripura-bhairavi | SP and HM plate; the verse is in ST and MM too | medium |

Several deities share the plain figure. SP gives it as the rule "where the text names no yantra" (anukta-kalpa), and prints it in their own chapters.

## Where the sources disagree
- **kali**: MM has a hexagon and three triangles, and its editor calls the one with five triangles the main form. We follow SP and the Kali texts: five.
- **tara**: SP's woodcut and Khanna show one triangle in the lotus, but SP's own puja text and MM have the hexagon.
- **chhinnamasta**: MM has a triangle in a hexagon; HM draws both together. We follow the verse in her own chapter of SP.
- **tripura-bhairavi**: the text says "nine yonis". SP and HM print nine nested triangles; Khanna's plate follows SP, though her text also speaks of a hexagon. For Bala Tripurasundari the same word means one triangle with eight round it (Magee, MM). A lineage may expect that one.
- **bagalamukhi**: SP has only the lotus of eight petals.
- **matangi**: SP and Khanna have the plain figure; HM adds a hexagon round the triangle.
- **durga**: SP has another yantra for Durga herself (nine corners, three circles, eight petals, two squares).
- **vishnu**: ST and MM describe a lotus without a hexagon.
- **Direction of a single triangle** is seldom in the verse; it is taken from the printed figures: down for the goddesses, up for Ganesha.

## Sri Yantra
- Build: G. Huet, [Sri Yantra Geometry](http://sriyantraresearch.com/References/Gerard%20Huet.pdf) (Theoretical Computer Science 281, 2002). Five numbers fix the nine triangles, one condition makes all lines meet. Our own code repeats his published heights to three decimals.
- No text fixes one single figure. We add one condition: the centre of the innermost triangle is the centre of the circles ([argued here](http://sriyantraresearch.com/Optimal/optimal_sri_yantra.htm)). The script takes the solution nearest to Huet's.
- The script checks the finished figure on its own: three lines meet at 31 points, largest error far under 0.1 % of the radius; 43 small triangles = 14 + 10 + 10 + 8 + the innermost one. The bindu is a point and is not counted. A failed check stops the script.
- It is the flat form with the point of the largest shakti triangle down, as in Huet and most prints. Some lineages turn it round, and some leave out the three circles or the gates.

## Initiation
- The puja of the nine enclosures needs Shri-vidya initiation; who has none may sit with a printed Sri Chakra and look: [Eternal Raga](https://eternalraga.com/en/eternal-gyan/tantra-mantra-yantra/navavarana-puja), a modern site. Kamakshi temple's Friday puja is open to onlookers (same page). [Vedadhara](https://www.vedadhara.com/earning-the-right-to-worship-sri-yantra) also asks for a guru's leave to worship.
- Magee on Kali: a yantra without its syllables, or drawn by someone not initiated, or without the rite that gives it life, is not fit for worship. Khanna: before that rite it is "a mere design". So our drawings are pictures to look at, and the app must not call them installed, energised or a substitute for a puja yantra.
- No old text was found that forbids or allows looking at the bare figure. Stricter teachers may object, most of all for the Mahavidyas.
- `diksha: "note"` marks the ten Mahavidyas and Durga; `"open"` is for Lakshmi, Ganesha, Shiva and Vishnu, whose worship is common in homes.
- No seed syllables are drawn. SP prescribes them for Tara and Chhinnamasta; they belong to the puja.

## Turned down
- **hanuman**: HM prints the plain figure, but MM has a lotus and square without the hexagon, and no second source with the hexagon was read. The closest to ready of this list.
- **navagraha**: a square of nine fields (Khanna) or nine number squares. Both are only names and numbers; the number squares were not verified.
- **siddhachakra**: nine parts on a lotus, each a figure or a sacred phrase ([Jainpedia](https://jainpedia.org/themes/principles/holy-symbols/siddhacakra)). Without them only an empty flower is left. The entry already has a picture of the real one.
- **sudarshana**: no description found in the books above.
- **saraswati**: no figure for her alone that two sources share.

## Still to check
- A Shri-vidya teacher: the Sri Yantra, its direction and the wording of the note. A Shakta teacher: the five "medium" goddesses.
- Colours (gold, red, dark ground) are ours and carry no meaning; no source read here prescribes them for the whole figure.
- HM and SP were read from scans; the English ST is a loose translation and was not compared with the Sanskrit.
- HM also prints the plain figure for Rama, Krishna, Narasimha and Surya: easy to add after a second source.
