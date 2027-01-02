# Hindu traditions: paths, their days and their signs
Why the app offers seven Hindu paths, and which days belong to each. Data: `data/paths.json`. The hour that decides a festival is in `calendars.md`, direction and food in `practice.md`; neither is repeated here.

**How far to trust this.** Most pages were read as long extracts, not whole. The traditions rest mainly on Wikipedia and Britannica; no scholarly book was read through and no priest was asked. Every day is a custom, kept differently by region and family. Some pages promise results; none of that was copied.

## 1. The paths
In a survey of 2019-2020, 71% of Hindus in India named no sect or did not know theirs, and 84% of believers felt close to more than one god ([Pew](https://www.pewresearch.org/religion/wp-content/uploads/sites/7/2021/06/PF_06.29.21_India.full_.report.pdf)). So "All / not sure" is a full answer and should be as easy to choose as any other.

| Path | In one line | Source |
|---|---|---|
| Shaiva | Shiva is supreme; linga and Nataraja | [1](https://en.wikipedia.org/wiki/Shaivism) |
| Shakta | The Goddess is supreme: Tripura Sundari (Srikula), Kali (Kalikula) | [1](https://en.wikipedia.org/wiki/Shaktism) |
| Vaishnava | Vishnu and his avatars, above all Krishna and Rama | [1](https://en.wikipedia.org/wiki/Hindu_denominations) |
| Smarta | Five deities as forms of one; the chosen one in the centre | [1](https://en.wikipedia.org/wiki/Panchayatana_puja) |
| Ganapatya | Ganesha is supreme; mainly Maharashtra | [1](https://www.britannica.com/topic/Ganapatya), [2](https://en.wikipedia.org/wiki/Ganapatya) |
| Kaumara | Murugan is supreme; mainly Tamil | [1](https://en.wikipedia.org/wiki/Kaumaram) |
| All | No path chosen | - |

**Saura is not an eighth path.** Britannica calls the sect "no longer prominent in India" and names Surya among the five Smarta deities ([1](https://www.britannica.com/topic/Saura-sect)); another encyclopaedia puts its rapid decline after the 15th century ([2](https://www.encyclopedia.com/environment/encyclopedias-almanacs-transcripts-and-maps/saura-hinduism)). Against this, Wikipedia still finds a small movement in Bihar, Jharkhand and eastern Uttar Pradesh ([3](https://en.wikipedia.org/wiki/Hindu_denominations)). Surya, Sunday, Saptami and Ratha Saptami are under Smarta. The owner named Saura, so the last word is his; such a path would hold only `surya` and `gayatri`.

**Smaller traditions need no change of the main lists.** Lingayats worship Shiva alone ([1](https://www.britannica.com/topic/Lingayat)): `shiva` is there. Varkaris: `vitthal`. Ramanandis: `rama` ([1](https://www.britannica.com/topic/Ramanandi)). Gaudiya and ISKCON: `krishna`, `radha-krishna`. Pushtimarg (`shrinathji`) and Swaminarayan are in the longer list. Members may prefer their own name to the name of the path.

## 2. Debatable choices
- **Khandoba** under Shaiva: a form of Shiva ([1](https://en.wikipedia.org/wiki/Khandoba)), with traits of Surya ([gazetteer](https://gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/aurangabad/CHAP03/RELIGION.html)).
- **Jyotiba** under Shaiva: the district's page gives several accounts ([1](https://kolhapur.gov.in/en/jotibahill)).
- **Manjunatha** under Shaiva: Shiva, with Madhva (Vaishnava) priests and Jain administrators ([1](https://theindosphere.com/hindu-pantheon/manjunatha)).
- **Hanuman** under Vaishnava, **Ayyappa** under Shaiva, **Dattatreya** under Smarta: each belongs to more than one path. Our judgement.
- Regional mothers under Shakta, gurus, and Tamil guardian deities under Kaumara: our judgement, no source.
- **Friday** is Lakshmi's and Santoshi's day ([1](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html)) and a day for Lalita, by the closing verses of her Thousand Names ([2](https://www.symb-ol.org/app/download/27711418/Lalita+Sahasranama-TPH-edited.pdf)). Tamil temples keep it for Amman too ([3](https://temple.dinamalar.com/en/new_en.php?id=2059)). That row carries two addresses in `src`, with a space between.
- **Regional**: Kali Puja on Diwali night (elsewhere Lakshmi), Sheetala Ashtami, Ganesh Jayanti, Sakat Chauth. Hanuman's birthday is on other dates in the south ([1](https://en.wikipedia.org/wiki/Hanuman_Jayanti)).
- Vaishnava lineages may keep Ekadashi and Janmashtami a day later than the app.

## 3. Lunar days: the sunrise is not always right
`ti` counts 1 to 30 from the day after new moon. `hr` uses the letters of `web/src/days.ts` and says when the lunar day must be running; without `hr`, at sunrise. Compared with the dates we could read at Drik Panchang for 2026-2027 (Delhi; Skanda Shashthi Chennai, 2025-2027):

| Row | `hr` | Matches | Sunrise would give another day |
|---|---|---|---|
| Vinayaka Chaturthi, [dates](https://www.drikpanchang.com/vrats/vinayaka-chaturthi-dates.html?geoname-id=1261481&year=2026) | m, midday | 16 of 16 | 7 of 27 months |
| Kalashtami, [dates](https://www.drikpanchang.com/vrats/masik-kalashtami-dates.html?geoname-id=1261481&year=2026) | p, dusk | 11 of 11 | 16 of 26 |
| Skanda Shashthi, [dates](https://www.drikpanchang.com/vrats/skanda-sashti-dates.html?geoname-id=1264527&year=2026) | s, sunset; the first day if two | 35 of 35 | 14 of 27 |
| Masik Durgashtami, [dates](https://www.drikpanchang.com/vrats/masik-durgashtami-dates.html?geoname-id=1261481&year=2026) | sunrise | 15 of 15 | - |

For Kalashtami, midnight gives only 8 of 11. Ashtami, Navami and Saptami at sunrise are our assumption: the source names the lunar day, not the hour.

## 4. Murugan's days that the calendar does not have yet
Worked out with `sky.ts` for Chennai and compared with printed dates. Not in `data/paths.json`, because `days.ts` has no such festivals. Nakshatras and signs count from 0.

| Day | Star, Sun in | 2025 | 2026 | 2027 | 2028 | Compared |
|---|---|---|---|---|---|---|
| [Thaipusam](https://www.drikpanchang.com/festivals/thaipusam/tamil-thaipusam-date.html?geoname-id=1264527&year=2027) | Pushya 7, Makara 9 | 11 Feb | 1 Feb | 22 Jan | 9 Feb | 11 of 11, 2022-2032 |
| [Panguni Uthiram](https://www.drikpanchang.com/festivals/panguni-uthiram/panguni-uthiram-date.html?geoname-id=1264527&year=2026) | Uttara Phalguni 11, Meena 11 | 11 Apr | 1 Apr | 22 Mar | 8 Apr | 10 of 10, 2021-2030 |
| [Vaikasi Visakam](https://www.drikpanchang.com/festivals/vaikasi-visakam/vaikasi-visakam-date-time.html?geoname-id=1264527&year=2026) | Vishakha 15, Vrishabha 1 | 9 Jun | 30 May | 20 May | 5 Jun | 9 of 9, 2022-2030 |
| [Karthigai Deepam](https://www.drikpanchang.com/festivals/karthigai-deepam/karthigai-deepam-date-time.html?geoname-id=1264527&year=2026) | Krittika 2, Vrischika 7 | 3 Dec | 24 Nov | 11 Dec | 1 Dec | 7 of 7, 2023-2029, see below |
| [Soorasamharam](https://www.drikpanchang.com/vrats/skanda-sashti-dates.html?geoname-id=1264527&year=2026) | Kartika, bright 6th, sunset | 27 Oct | 15 Nov | 4 Nov | - | 3 of 3 |

- **Thaipusam, Uthiram, Visakam.** Take the run of the star whose middle lies in that solar month; if two, the later. If on a day it touches the full-moon tithi holds at sunrise and the star begins before that day's sunset, take that day. Otherwise the first day with the star at sunrise; otherwise the day it begins. The full-moon step is **our reading**, fitted to these same dates: Drik says only that star and full moon meet, and [another almanac](https://panchangtime.com/methodology/nakshatra-festivals) calls the hour unresolved.
- **Krittika, monthly.** The first day whose sunset has the star; if none has, the evening on which it begins. 26 of 26 in [2026](https://www.drikpanchang.com/vrats/masik-karthigai-dates.html?geoname-id=1264527&year=2026) and 2027. The star is Murugan's ([1](http://murugan.org/temples/tiruttani.htm)). Deepam is the one in Vrischika; if two, the later.
- **Deepam 2025**: Drik prints 4 December, but the temple at Tiruvannamalai lit the lamp on [3 December](https://www.thehindu.com/news/national/tamil-nadu/festive-fervour-returns-to-tiruvannamalai-on-maha-deepam-day/article70353851.ece). The rule agrees with the temple.
- The Tamil Nadu holiday lists have the same Thaipusam for [2025](https://cdnbbsr.s3waas.gov.in/s3b5f1e8fb36cd7fbeb7988e8639ac79e9/uploads/2025/01/2025010235.pdf), [2026](https://www.tn.gov.in/sites/default/holidays/public_e_708_2025.pdf) and [2027](https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf). Tiruchendur held [Soorasamharam](https://www.thehindu.com/news/cities/Madurai/tiruchendur-witnesses-grand-soorasamharam-amid-chants-by-lakhs-of-devotees/article71705092.ece) on 15 November 2026.
- Temples that use the older Vakya almanac may differ. Not compared.

## 5. Signs, for a line icon of 24 x 24
| Path | What it is | Draw | Source |
|---|---|---|---|
| Shaiva | Tripundra: three level lines of ash, with or without a dot | Three level strokes, one dot on the middle one. Or a trident | [1](https://www.britannica.com/topic/tilak), [2](https://en.wikipedia.org/wiki/Tripundra) |
| Shakta | Sri Chakra: nine triangles, 4 up and 5 down, round a dot; two rings of petals; a square with four gates | One triangle up, one down, a dot, a circle. This is simplified: never call it a Sri Yantra | [1](https://en.wikipedia.org/wiki/Sri_Yantra) |
| Vaishnava | Urdhva pundra: upright lines joined below, often with a centre line | A tall U and one centre stroke. Lineages differ (Y, U, black line, leaf) | [1](https://www.britannica.com/topic/tilak), [2](https://en.wikipedia.org/wiki/Urdhva_Pundra) |
| Smarta | Panchayatana: five deities, four at the corners, one in the centre | Five dots, the centre one larger (the size is our choice) | [1](https://en.wikipedia.org/wiki/Panchayatana_puja) |
| Ganapatya | A red round mark on the forehead | An elephant face with one tusk; a plain dot says too little | [1](https://www.britannica.com/topic/Ganapatya) |
| Kaumara | Vel: a long spear with a leaf-shaped head | Upright shaft; leaf blade, broad low down, pointed on top | [1](http://www.kataragama.org/research/krishnapillai.htm), [2](https://murugan.org/research/kanmani.htm) |
| All | Om | The letter ॐ | - |

No single forehead mark was found for Shakta or Smarta. Five dots and the elephant face are our icons, not marks that people wear.

## 6. Still open, and who should check
- A practising member or priest of each path: the main lists, the placements in section 2, the signs.
- A Tamil temple priest or almanac maker: section 4, above all the full-moon step.
- An Urdu reader: the Urdu names of the paths. The days have no Urdu yet.
- Left out, not verified: Gupt Navaratri, monthly Janmashtami, Fridays for Murugan.
