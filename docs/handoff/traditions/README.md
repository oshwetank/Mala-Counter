# Hindu paths: notes (stopped early; gaps are marked)

`paths.json` is made by `make.py` (checks every id, tile file and festival name). Extra fields beyond the request:
- `tile`: entity whose picture stands for the path.
- `days[].checked`: **page** = page text read in this research; **repo** = source already recorded in `data/practice.json`, not re-read; **no** = nothing read, `src` empty. **Do not ship "no" rows as sourced.**
- `when.fest` = the exact English name in `web/src/days.ts` (festivals there have no id). `ti` beside it is information only: Pradosh, Masik Shivaratri and Sankashti are decided at dusk, midnight and moonrise, so use the festival, not the sunrise tithi.
- `groups` may be wider than the truth; `ids` lists every member already.

## Traditions
- **Shaiva**: Shiva is the supreme god, worshipped as linga and as Nataraja; lineages include Shaiva Siddhanta, Nath, Lingayat, Kashmir. Mark: tripundra, three lines of ash. [1](https://en.wikipedia.org/wiki/Hindu_denominations) [2](https://en.wikipedia.org/wiki/Shaivism) [3](https://en.wikipedia.org/wiki/Tilaka)
- **Shakta**: the Goddess is the supreme power. Srikula (Tripura Sundari) is strongest in the south, Kalikula (Kali) in the north and east; the Shri Chakra is the central sign of Srividya. [1](https://en.wikipedia.org/wiki/Shaktism)
- **Vaishnava**: Vishnu and his avatars, above all Krishna and Rama; Sri Vaishnava, Ramanandi, Gaudiya, Pushtimarg, Warkari, Swaminarayan. Mark: urdhva pundra. [1](https://en.wikipedia.org/wiki/Hindu_denominations) [2](https://en.wikipedia.org/wiki/Tilaka)
- **Smarta**: five deities (Shiva, Vishnu, Devi, Surya, Ganesha) as forms of one Brahman, the chosen one in the centre; with Skanda it is Shanmata. Linked by tradition to Adi Shankara; finds suggest the practice is older. [1](https://en.wikipedia.org/wiki/Panchayatana_puja) [2](https://en.wikipedia.org/wiki/Shanmata)
- **Ganapatya**: Ganesha is the supreme being; prominent in Maharashtra, 17th-19th century, around Chinchwad and Morgaon. Red mark. [1](https://en.wikipedia.org/wiki/Ganapatya)
- **Kaumara**: Murugan (Kartikeya) is supreme; Tamil country, Karnataka, Sri Lanka, diaspora. [1](https://en.wikipedia.org/wiki/Kaumaram)
- **Saura: left out as its own path** to stay at seven. Described today as "a very small movement except in Bihar, Jharkhand, and Eastern Uttar Pradesh" [1](https://en.wikipedia.org/wiki/Hindu_denominations). Surya, Sunday, Saptami and Ratha Saptami are in Smarta. The owner named Saura: ask, or swap.

## Debatable deities (our judgement, not sourced unless linked)
- Hanuman: Rama's devotee, and an avatar of Shiva for Shaivas ([1](https://en.wikipedia.org/wiki/Hanuman)). Placed in Vaishnava only.
- Ayyappa: son of Shiva and Mohini, a bridge between both ([1](https://en.wikipedia.org/wiki/Ayyappan)). Placed in Shaiva.
- Dattatreya: has a sampradaya of his own ([1](https://en.wikipedia.org/wiki/Hindu_denominations)). Placed in Smarta.
- Lakshmi: Shakta and Vaishnava. Santoshi, Sheetala, Manasa and regional mothers: under Shakta as goddesses; many worshippers would not call themselves Shakta.
- Ramakrishna and Sarada Devi under Shakta, Gorakhnath under Shaiva (Nath), Neem Karoli Baba and Jalaram under Vaishnava, Muthappan, Manjunatha, Jyotiba and Khandoba under Shaiva, Tamil guardian deities under Kaumara: general knowledge. Khandoba's Shaiva status was looked for and not found in the text read.
- Found only under "all": see the list `make.py` prints (grahas, devas, some rivers, folk heroes, Sai Baba and other gurus).

## Not verified / missing
- All days with `checked: no`, mainly yearly festivals, Ratha Saptami and Chaitra Navaratri.
- Friday as a day of Devi in general, or of Lalita: only Lakshmi and Santoshi are confirmed.
- Skanda Shashthi (Kartika S6), Thaipusam, Panguni Uthiram, Krittika: the source page names the first, but `days.ts` has none; the last three need a nakshatra. Without them Kaumara has few special days.
- Gupt Navaratri (Magha, Ashadha S1-9): not verified, left out.
- Masik Janmashtami: seen in a search result only, left out.
- Signs for Smarta, Saura and Kaumara are not in the Tilaka article.
- Urdu names are our transliteration; no Urdu reader checked them. Urdu is missing in `days`.
- Mostly Wikipedia for the traditions; no scholarly book was read. A person from each tradition should check the lists.
- Practices carry no promises: the pages read do make some, and none was copied.
