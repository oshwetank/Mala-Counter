# Calendars: rules, sources, doubts

Test data: `test/panchang-fixtures.json` (made from the sources below, not from our own code). Ordering of trust: **[RP]** Rashtriya Panchang, the Government of India almanac ([explanation](https://packolkata.imd.gov.in/panchang/en/explanation), [eras](https://packolkata.imd.gov.in/panchang/en/eras), [regional months](https://packolkata.imd.gov.in/panchang/en/regional-calendars), books [2024-25](https://packolkata.imd.gov.in/download.php?file=EnglishRP2425.zip), [2025-26](https://packolkata.imd.gov.in/download.php?file=EnglishRP2526.zip), [2026-27](https://packolkata.imd.gov.in/download.php?file=EnglishRP2627.zip)); **[Drik]** Drik Panchang year lists for New Delhi ([2025](https://www.drikpanchang.com/calendars/hindu/hinducalendar.html?geoname-id=1261481&year=2025), [2026](https://www.drikpanchang.com/calendars/hindu/hinducalendar.html?geoname-id=1261481&year=2026), [2027](https://www.drikpanchang.com/calendars/hindu/hinducalendar.html?geoname-id=1261481&year=2027)); then other sites.
**Tested** = we ran the rule against published dates and give the score. **Not verified** = no source, or only one weak one.

## 1. Hindu panchang

### The five limbs (all [RP])
The Hindu day runs from **sunrise to sunrise**. Whatever runs at sunrise names the day. S = Sun, M = Moon, degrees.

| Limb | Rule | Count |
|---|---|---|
| Tithi | (M - S) / 12 | 30: Shukla 1-15 (15 = Purnima), Krishna 1-15 (15 = Amavasya) |
| Karana | (M - S) / 6 | 60 halves. 1st = Kimstughna; then Bava, Balava, Kaulava, Taitila, Garaja, Vanija, Vishti 8 times round; last three Shakuni, Chatushpada, Naga |
| Nakshatra | sidereal M / 13°20' | 27, from Ashwini |
| Yoga | (sidereal S + sidereal M) / 13°20' | 27, from Vishkambha |
| Vara | weekday, changes at sunrise | 7 |

- **Repeated tithi** (vriddhi): one tithi at two sunrises. **Skipped** (kshaya): it touches no sunrise. Show the skipped one inside the day in which it ran.
- **Sunrise**: RP uses the upper edge of the Sun with refraction (altitude -50'). Drik is within a minute of it. Counting the centre of the disc without refraction gives about 4 minutes later (arithmetic; we did not check which almanacs do so).

### Months
- A month runs from new moon to new moon. Its name is that of the solar sign the Sun is in at the starting new moon: Meena gives Chaitra, Mesha gives Vaishakha, and so on [RP].
- **Extra month (adhika)**: Sun in the same sign at both new moons. It comes first and has the name of the normal (nija) month after it. **Lost month (kshaya)**: the Sun enters two signs in one month.
- Our own run with Swiss Ephemeris, 1950-2100: 58 extra months; next Jyeshtha 2026 (17 May to 15 June), Chaitra 2029, Bhadrapada 2031. Lost months only in 1963-64 and 1982-83. One project says [1983 only](https://github.com/surendrajat/panchang/blob/main/docs/METHODOLOGY.md); we found both. None until after 2100, so no lost-month screen is needed.

| Naming | Month ends at | States [RP] |
|---|---|---|
| Amanta | new moon | Maharashtra, Gujarat, Andhra and Telangana, Karnataka |
| Purnimanta | full moon | UP, Bihar, MP, Rajasthan, north-west India |

The bright half has the same name in both. In the dark half, purnimanta uses the **next** month's name. In an extra month both halves keep the same name [RP table, 17 May to 14 June 2026].
Solar calendars are the main ones in Tamil Nadu, Kerala, Bengal, Assam, Odisha and Punjab.

### Years
| Era | Starts | Rule | In force |
|---|---|---|---|
| Vikram (Chaitradi, north) | Chaitra S1 | CE + 57 from that day | 2083 from 19 Mar 2026 |
| Vikram (Kartikadi, Gujarat) | Kartika S1, after Diwali | CE + 57 from that day | 2083 from 10 Nov 2026 |
| Shaka (Maharashtra, Karnataka, Andhra) | Chaitra S1 | CE - 78 from that day | 1948 from 19 Mar 2026 |
| Shaka, civil (government) | 22 March (21 in a leap year) | CE - 78 | 1948 from 22 Mar 2026 |
| Bengali San | Bengali Vaisakha 1 | | 1433 from 15 Apr 2026 |
| Kollam (Kerala) | Simha 1 | | 1202 from 17 Aug 2026 |

Trap: on 19 March 2026 Amavasya still ran at sunrise (to 06:53) and S1 touched no sunrise. The new year was kept that day although the sunrise tithi was the last of the old year.

### Ayanamsa (Lahiri)
`deg = 23.857092 + 1.396888 T + 0.000307 T²`, T = Julian centuries from J2000. This is the **mean** value: we fitted it to Swiss Ephemeris and it agrees to better than 0.1" for 1950-2100. RP prints this plus nutation (24°13'30" on 22 March 2026). Nutation cancels if the same is done to the planet and the ayanamsa: leave it out of both, or put it in both. Definition: 23°15'00" on 21 March 1956 [RP].

### Solar months (day on which month 1 is counted)
Rules from the [RP note on Indian calendars](https://packolkata.imd.gov.in/INDIAN_CALADAR_PAC.pdf); second source [hindu-blog](https://www.hindu-blog.com/2019/04/hindu-solar-calendars-differences.html). Sankranti = the Sun enters a sidereal sign. "Tested" = 24 month starts of 2024-25 and 2026-27.

| Region | Month starts | Tested |
|---|---|---|
| Odisha, Punjab, Haryana | the day (sunrise to sunrise) of the sankranti | 24/24; a sankranti at 00:27 counts for the day before |
| Tamil Nadu | same day if before **sunset**, else next | 24/24 |
| Kerala | same day if before **3/5 of daylight** (about 13:12), else next | 23/24; RP prints 13 April 2024 for a sankranti at 21:04, the rule says 14 |
| Bengal, Assam | the day after; after midnight, the day after that | 23/24; RP prints 16 Dec 2026, the rule says 17 |

The note itself says that real almanacs depart from these rules at times. Vakya almanacs in Tamil Nadu differ more: Pongal 2026 was 15 January by the state holiday, 14 January by Lahiri.

### Parts of the day (daylight D = sunset - sunrise; night N = next sunrise - sunset)
| Part | Rule | Source |
|---|---|---|
| Rahu Kalam, 1/8 of D | Sun to Sat: part 8, 2, 7, 5, 6, 4, 3 | [1](https://vedicdrishti.in/panchang/methodology), [2](https://astroscorpio.com/rahu-kaal) |
| Yamaganda | 5, 4, 3, 2, 1, 7, 6 | same |
| Gulika | 7, 6, 5, 4, 3, 2, 1 | same |
| Abhijit | 8th of 15 parts of D. Left out on Wednesday | [3](https://vedangam.org/jyotisha/panchanga/muhurta) |
| Brahma muhurta | 14th of 15 parts of N. Many use a flat 96 to 48 minutes before sunrise | [4](https://kaalakshi.ai/learn/brahma-muhurta) |
| Pradosh | first 1/5 of N | [5](https://panchangtime.com/methodology/pradosh-vrat) |
| Nishita (midnight) | 8th of 15 parts of N | [6](https://hindulab.com/panchang/calculation-methodology) |
| Arunodaya | 96 minutes before sunrise | [7](https://epandit.in/en/tyohar/ekadashi) |
| Madhyahna, aparahna | 3rd and 4th of 5 parts of D | [8](https://mokshology.com/learn/festival-days) |

## 2. How to compute it
| Step | Method | Worst error 1950-2100 against Swiss Ephemeris |
|---|---|---|
| Sun | Meeus low precision (ch. 25) | 36" |
| Sun, better | the same + 5 small terms (Venus, Jupiter, Moon, long period) | 17" |
| Moon longitude | Meeus ch. 47, largest terms + 3 extra | 30 terms 67", 40 terms 29", 59 terms 15" |
| Moon latitude | 12 terms 120", 20 terms 58" | only for moonrise and the crescent |
| Clock (ΔT) | [NASA polynomials](https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html) | a flat 69 s is right for now; later values are forecasts |

The Moon gains 30" on the Sun in one minute of time. Against **1144 tithi ends printed by RP**:

| Moon terms | Worst | Over 1.5 min |
|---|---|---|
| 30 | 2.3 min | 31 |
| 40 | 1.3 min | 0 |
| 59 | 0.9 min | 0 |

Use 40 to 59 terms. Sunrise and sunset by the standard formula: within 1 minute of RP in Delhi, Mumbai, Chennai and Kolkata on 1121 days.
The Moon table came from [astronomia](https://github.com/commenthol/astronomia) (MIT). The five extra Sun terms are from memory of an older Meeus formula, with T counted from 1900; **we found no page for them**, only measured that they help.
**What stays uncertain**: when a tithi ends within 2 minutes of the deciding moment, two good almanacs may name different days. Say "close" rather than choose silently.

## 3. Festivals
The rule is: this tithi, in this part of the day. When two days qualify: *most* = the day with the larger share; *first*, *last* as named. The month is amanta. All 56 with dates are in the JSON. **Tested on 168 dates (2025-2027, New Delhi): 164 agree with Drik**; the other four are below.
Main text sources for the rules: Dharmasindhu table at [mokshology](https://mokshology.com/learn/festival-days), [Dharmasindhu ch. 1](https://vedicpupil.in/library/books/dharmasindhu/chapter-1), [panchangtime](https://panchangtime.com/methodology/festival-dates). *First* and *last* were often chosen by us because they fit three years. They are not all text rules.

| Decided at | Observances |
|---|---|
| Sunrise, first day | Chaitra S1 new year, Yamuna Chhath, Hanuman (Chaitra S15), Buddha Purnima, Rath Yatra (Ashadha S2), Nag Panchami (Shravana S5), Navaratri (Ashwina S1), Durga Ashtami |
| Sunrise, last day | Gangaur, Shani Jayanti, Ganga Dussehra (Jyeshtha S10), Guru Purnima, Hariyali, Kajari and Hartalika Teej, Raksha Bandhan, Anant Chaturdashi, Govardhan (Kartika S1), Kartika Purnima, Vivah Panchami, Gita Jayanti, Mauni Amavasya, Sheetala Ashtami |
| Before dawn | Ratha Saptami (Magha S7), Naraka Chaturdashi (Ashwina K14) |
| Forenoon | Vasant Panchami (Magha S5), Akshaya Tritiya (Vaishakha S3) |
| Midday, most | Rama Navami, Sita Navami, Ganga Saptami, Ganesh Chaturthi (Bhadrapada S4), Rishi Panchami, Bhishma Ashtami. Radha Ashtami: last |
| Afternoon, most | Vat Savitri (Vaishakha K15 amanta), Vat Purnima, Maha Navami, Vijayadashami, Bhai Dooj, Sarva Pitru Amavasya |
| Sunset, last | Narasimha Jayanti (Vaishakha S14), Chhath (Kartika S6) |
| Dusk, most | Holika Dahan, Dhanteras, **Diwali** (Ashwina K15), Sharad Purnima, Ahoi, Parashurama, Kala Bhairava, Dattatreya |
| Moonrise, first | Sankashti (every K4), Karwa Chauth (Ashwina K4), Sakat Chauth (Pausha K4) |
| Midnight, most | Maha Shivaratri (Magha K14), Janmashtami (Shravana K8), Kali Chaudas |

**Exceptions and ties**
| Date | Why |
|---|---|
| Holika 2026 | The rule gives 2 March, both almanacs 3 March: Bhadra (Vishti) covered the dusk of the 2nd. Holika is never lit in Bhadra; the [cut-offs](https://github.com/surendrajat/panchang/blob/main/docs/METHODOLOGY.md) are long. In 2027 the sky is almost the same, yet Drik says 21 and RP 22 March: not settled. Hard-code or show both |
| Akshaya Tritiya | Two forenoons can qualify. Later day if the tithi lasts 1/5 of D after its sunrise, else the earlier: fits Drik in all three years. RP differs for 2026 |
| Ganga Dussehra 2026 | Kept in the **extra** month (25 May). Bengal and Odisha: normal month, 24 June [RP] |
| Janmashtami 2027 | The midnight rule gives 24 August, Drik 25 August. Rohini is also weighed. Not solved |
| Karwa Chauth 2025 | K4 (9 Oct 22:55 to 10 Oct 19:39) ran at no moonrise. Then: the day with K4 at sunrise |

**Almanacs that disagree**
| Observance | Dates |
|---|---|
| Akshaya Tritiya 2026 | Drik 19 April, RP 20 April |
| Govardhan 2026 | RP 9 Nov, Drik 10 Nov |
| Holika 2027 (Holi the day after) | Drik 21 March, RP 22 March |
| Chhath 2025 | Drik 27 Oct, RP 28 Oct (may mean the morning offering) |
| Janmashtami 2025 | smarta 15, vaishnava 16 August; Tamil Sri Jayanti 14 September [RP] |
| Rama Navami 2026 | smarta 26, ISKCON 27 March |
| Vijayadashami 2026 | 20 Oct; Bengal and Kerala 21 Oct [RP] |
| Maha Shivaratri, Kashmir | one day earlier [RP] |
| Nag Panchami, Bengal | dark half: 15 July 2025, 3 Aug 2026 [RP] |
| Raksha Bandhan | the texts say afternoon without Bhadra. "S15 at sunrise, last" fits 2025-2027 only |

### Ekadashi
- **Smarta**: the day with S11 or K11 at sunrise; if at two sunrises, the second. If the ekadashi touches no sunrise, or the next dwadashi touches none, the **earlier** day. Tested: 74 of 74 against Drik.
- **Vaishnava**: if dashami still runs 96 minutes before sunrise, or ekadashi touches no sunrise: the next day. If **dwadashi** runs at two sunrises, fast on the first of them. Tested: 24 of 24 against the [ISKCON 2026 list](https://www.harekrishnavizag.org/blogs/iskcon-ekadashi-list). There is one more rule, for a full or new moon at two sunrises, that 2026 did not test: **not verified**.
- Days on which they part: 2025-03-25/26, 2025-06-06/07 (one ISKCON list has the 6th), 2025-06-21/22 [RP], 2025-11-01/02, 2025-12-30/31, 2026-07-10/11, 2026-08-23/24, 2026-11-20/21, 2027-01-18/19. Rules: [panchangtime](https://panchangtime.com/methodology/ekadashi), [epandit](https://epandit.in/en/tyohar/ekadashi).

### Monthly vrats
Each is tested against one published list for 2026. Other sites use other rules: [one](https://calendar.naamsetu.in/vrat) puts some Pradosh days a day later.

| Vrat | Rule | Tested |
|---|---|---|
| Pradosh (Shiva) | S13 and K13 at dusk, most | [13/13, Jan to June](https://www.jyotishasha.com/panchang/pradosh/2026) |
| Sankashti (Ganesha) | K4 at moonrise; both days: first | [13/13](https://swarnsiddhi.com/sankashti-chaturthi/2026). On 3 June 2026 some keep the 4th |
| Masik Shivaratri | K14 at midnight, most | [12/12](https://astroscorpio.com/masik-shivratri/2026) |
| Purnima, Amavasya | fast by afternoon or dusk, bath and gifts by sunrise | not tested; show the sunrise day with the times |

### Hanuman Jayanti by region
| Region | Day | 2027 |
|---|---|---|
| North, west | Chaitra S15 | 20 April |
| Odisha | Mesha Sankranti | 14 April |
| Telugu states | Vaishakha K10 (amanta) | 31 May |
| Karnataka | Margashirsha S13 | 11 December |
| Tamil Nadu, Kerala | Amavasya of solar Margazhi | 7 January and 27 December |
| Ayodhya and others | Ashwina K14 before dawn | day before Diwali |

Sources: [1](https://hanumanchalisapdf.in/hanuman-jayanti), [2](https://panchangbodh.com/hanuman-jayanti), RP for the last. RP says "S. India" for Chaitra S15; the other sources say north and west.

**Vat Savitri**: new moon in UP, Bihar, MP, Delhi; full moon in Maharashtra, Gujarat, Goa ([source](https://nidarshanavedh.com/festivals/vat-savitri)). Sources disagree about Odisha.

## 4. Islam
- The date begins at **sunset**. Months have 29 or 30 days and begin when the crescent is **seen**. No calculation can promise the date.
- Months: Muharram, Safar, Rabi al-Awwal, Rabi al-Thani, Jumada al-Ula, Jumada al-Akhira, Rajab, Shaban, Ramadan, Shawwal, Dhul Qadah, Dhul Hijja.

| Method | Fit with RP, 38 month starts, Apr 2024 to Apr 2027 |
|---|---|
| **Yallop q > +0.216** in any of Delhi, Mumbai, Chennai, Kolkata | **36** |
| The same, Mumbai only | 36 |
| Yallop q > -0.014, one city | 33 to 35; the rest a day early |
| Umm al-Qura + 1 day | 36 |
| Fixed 30-year table | about half; else a day ahead |

- The Mumbai form also gives **all 10 days we have as announced** in India in 2025-26, Bakrid of 28 May 2026 among them, where RP had printed the 27th. Ten is a small sample.
- Yallop: `q = (ARCV - (11.8371 - 6.3226 W + 0.7319 W² - 0.1018 W³)) / 10`, at sunset + 4/9 of the time to moonset; W = crescent width in arc minutes ([NAO Technical Note 69](https://www.moonsighting.org.uk/docs/NAO69_Yallop_1997.pdf)). **If the Moon sets before the Sun, it is not visible.**
- Umm al-Qura: the new moon comes before sunset at Mecca and the Moon sets after the Sun ([van Gent](https://webspace.science.uu.nl/~gent0113/islam/ummalqura_rules.htm)).
- Keep the user's -2 to +2 setting. Inside India dates differ too: Kerala kept Eid on 20 March 2026 and Kashmir Bakrid on 27 May 2026, a day before the rest.

| Day | Hijri | Announced or forecast (F) |
|---|---|---|
| New year | 1 Muharram | 27 Jun 2025, 17 Jun 2026 |
| Ashura | 10 Muharram | 6 Jul 2025, 26 Jun 2026 |
| Milad un-Nabi | 12 Rabi al-Awwal | 5 Sep 2025, 26 Aug 2026 (Shia custom: 17th, not verified) |
| Shab-e-Meraj | 27 Rajab, night before | 5-6 Jan 2027 F |
| Shab-e-Barat | 15 Shaban, night before | 23-24 Jan 2027 F |
| Ramadan | 1 Ramadan | 2 Mar 2025, 19 Feb 2026, 9 Feb 2027 F |
| Shab-e-Qadr | 27 Ramadan, night before (one of the last odd nights) | |
| Eid al-Fitr | 1 Shawwal | 31 Mar 2025, 21 Mar 2026, 10 Mar 2027 F |
| Eid al-Adha | 10 Dhul Hijja | 7 Jun 2025, 28 May 2026 |

## 5. Sikh
| | 2003 form ("Mool" supporters) | SGPC form in use now |
|---|---|---|
| Month starts | fixed: 14 Mar, 14 Apr, 15 May, 15 Jun, 16 Jul, 16 Aug, 15 Sep, 15 Oct, 14 Nov, 14 Dec, 13 Jan, 12 Feb ([source](https://makemecalendar.com/encyclopedia/nanakshahi-calendar)) | move with the sankranti; 2026-27: 14 Mar, 14 Apr, 15 May, 15 Jun, 16 Jul, 17 Aug, 17 Sep, 17 Oct, 16 Nov, 16 Dec, 14 Jan, 13 Feb ([source](https://punjabicalendar.in/nanakshahi-calendar)) |
| Gurpurabs | fixed solar dates, except Guru Nanak, Hola and Bandi Chhor | mostly lunar tithis |
| Year | CE - 1468 from 14 March: 558 now | the same |

The SGPC changed the 2003 calendar in 2010; the Mool side does not accept this ([resolutions](https://moolnanakshahicalendar.com/significant-resolutions), [paper](https://sikhresearchjournal.org/index.php/srj/article/download/104/71)). **Do not take a side: offer both, SGPC first, because gurdwaras in India follow it.**

| Day | SGPC | 2003 fixed |
|---|---|---|
| Guru Gobind Singh, parkash (Poh sudi 7) | 6 Jan 2025, 27 Dec 2025, 15 Jan 2027 | 5 Jan |
| Hola Mohalla | 15 Mar 2025, 4 Mar 2026 | lunar |
| Vaisakhi | 14 April (2025: also 13) | 14 Apr |
| Guru Arjan Dev, martyrdom (Jeth sudi 4) | 30 May 2025, 18 Jun 2026 | 16 Jun |
| Guru Granth Sahib, first parkash | 12 Sep 2026 | 1 Sep |
| Bandi Chhor | Diwali: 2025 20 or 21 Oct, 8 Nov 2026 | lunar |
| Guru Nanak, parkash (Kartika Purnima) | 5 Nov 2025, 24 Nov 2026, 14 Nov 2027 | lunar; Mool: 14 April |
| Guru Tegh Bahadur, martyrdom (Maghar sudi 5) | 24 or 25 Nov 2025, 14 Dec 2026 | 24 Nov |

Sources: [table](https://indiadigital.org/gurpurab), [2025](https://sikhizm.com/nanakshahi-calendar-2025), [557 and 558](https://www.gurudwara.ch/en/calendar), RP. The SGPC's own calendar is a picture PDF and its web page refused us, so these are copies. One list gives 31 May 2025 and 5 Jan 2026.

## 6. Jain
- Lunar, same tithis as section 1. Vira Nirvana Samvat = CE + 527 from the day after Diwali: 2553 from 10 Nov 2026 [RP].
- **Fast days**: 2, 5, 8, 11, 14 of each half (5, 8, 14 the main ones). Shvetambara (Tapa Gaccha) rule: a lost parva tithi moves to the day before, a doubled one is kept on the second day ([1](https://jainwaves.com/panchang)). Digambara take the first ([2](https://jain.nidarshanavedh.com/jain-festivals-2026)). A sangh's printed panchang decides. The "sunrise" may also be another moment (48 minutes after): **not verified**.

| Day | Rule | 2025 | 2026 | 2027 |
|---|---|---|---|---|
| Navpad Oli, spring | Chaitra S7-S15 | 5-13 Apr | 25 Mar-2 Apr | 12-20 Apr |
| Mahavir Janma | Chaitra S13 | 10 Apr | 31 Mar | 19 Apr (Mumbai, Ahmedabad: 18 in some) |
| Paryushan (Shvetambara) | 8 days ending on Samvatsari | 20-27 Aug | 8-15 Sep | 28 Aug-4 Sep |
| Samvatsari | Bhadrapada S4 (Murtipujak), S5 (Sthanakvasi, Terapanth) | 27 Aug | 15 Sep (16) | 4 Sep (5) |
| Das Lakshan (Digambara) | Bhadrapada S5-S14 | 28 Aug-6 Sep | 16-25 Sep | 5-14 Sep |
| Navpad Oli, autumn | Ashwina S7-S15 | 29 Sep-7 Oct | 17 or 18-26 Oct | 7-15 Oct |
| Mahavira Nirvana | Ashwina K15 | 21 Oct | 8 Nov (9) | 29 Oct |
| Jnana Panchami | Kartika S5 | 27 Oct | 14 Nov | |
| Mauna Ekadashi | Margashirsha S11 | 1 Dec | 20 Dec | |
| Parshvanath Janma | Margashirsha K10 (amanta) | 14 Dec | 2 Jan 2027 | |

Sources: RP, [Paryushan dates](https://galaxyoftools.com/paryushan-dates), [Paryushana](https://jain.nidarshanavedh.com/paryushana), [Oli](https://jainpedia.org/article/themes/practices/festivals/ayambil-oli). Count Paryushan **back** from Samvatsari, not forward from a tithi.

## 7. Buddhist
- **Uposatha**: new moon, full moon and the two quarters ([source](https://en.wikipedia.org/wiki/Uposatha)); tithi 8, 15, 23, 30 at sunrise is a fair guess for India. Thai orders use tables that differ by a day ([source](https://github.com/DaniilKi/pali-canon-claude/blob/main/docs/calendar.md)).
- **No one Buddhist calendar exists.** Vesak 2026: India 1 May, Sri Lanka 30 May, Thailand and Singapore 31 May. 2027: Sri Lanka 19 May, the others 20 May ([source](https://e-buddhism.com/buddhist-calendar)). For India: Vaishakha S15 at sunrise (12 May 2025, 1 May 2026, 20 May 2027).
- **Nava Buddhist**: Ambedkar Jayanti 14 April. Dhammachakra Pravartan Din at Nagpur goes by Vijayadashami (2 Oct 2025, [20 Oct 2026](https://newsonair.gov.in/millions-of-followers-pay-homage-to-dr-babasaheb-ambedkar-at-deekshabhoomi-on-70th-dhammachakra-pravartan-day/)); 14 October 1956 is the date of the event. Mahaparinirvan Diwas 6 December (from memory, not looked up). Do not call it Vijayadashami for these users.
- **Tibetan**: needs its own arithmetic with month and day tables; Phugpa and Tsurphu differ by a day and at times a month ([Janson](https://www2.math.uu.se/~svantejs/papers/calendars/tibet.pdf)). **Do not compute; ship a short table.** Losar (Phugpa): 18 Feb 2026, 7 Feb 2027; Tsurphu 17 Feb 2026 ([source](https://melong.online/the-cusp-in-tibetan-astrology-one-year-three-signs)). 28 Feb 2025: not verified.
- Era in India: Buddha Nirvana 2570 from 1 May 2026 [RP]. Sri Lanka and Thailand count differently.

## 8. Christian
- **Easter, western**: `a=Y%19, b=Y/100, c=Y%100, d=b/4, e=b%4, f=(b+8)/25, g=(b-f+1)/3, h=(19a+b-d-g+15)%30, i=c/4, k=c%4, l=(32+2e+2i-h-k)%7, m=(a+11h+22l)/451, n=h+l-7m+114`, month `n/31`, day `n%31+1` (whole-number division) ([source](https://en.wikipedia.org/wiki/Date_of_Easter)). Exact for every year.
- **Easter, orthodox**: `a=Y%4, b=Y%7, c=Y%19, d=(19c+15)%30, e=(2a+4b-d+34)%7, n=d+e+114`; Julian date, + 13 days until 2099. Many Kerala Orthodox and Jacobite parishes keep the western date: **not verified, let the user choose**.

| | 2025 | 2026 | 2027 |
|---|---|---|---|
| Ash Wednesday, E-46 | 5 Mar | 18 Feb | 10 Feb |
| Good Friday, E-2 | 18 Apr | 3 Apr | 26 Mar |
| **Easter** | 20 Apr | 5 Apr | 28 Mar |
| Easter, orthodox | 20 Apr | 12 Apr | 2 May |
| Ascension, E+39 (or the Sunday after) | 29 May | 14 May | 6 May |
| Pentecost, E+49 | 8 Jun | 24 May | 16 May |
| Corpus Christi, E+60 (or Sunday, E+63) | 19 Jun | 4 Jun | 27 May |
| Advent 1 (Sunday nearest 30 Nov) | 30 Nov | 29 Nov | 28 Nov |

| Season (Roman) | From, to | Colour |
|---|---|---|
| Advent | Advent 1 to 24 December | violet; rose allowed on Sunday 3 |
| Christmas | 25 December to the Baptism of the Lord (Sunday after 6 January) | white |
| Ordinary Time | to the day before Ash Wednesday; again from the Monday after Pentecost | green |
| Lent | Ash Wednesday to Maundy Thursday evening | violet; rose allowed on Sunday 4; red on Palm Sunday |
| Triduum | Good Friday red; Easter night white | |
| Easter | 50 days to Pentecost | white; Pentecost red |

Sources: [Missal, no. 346](https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal/girm-chapter-6), [seasons](https://liturgyoffice.org.uk/Calendar/Info/background1.shtml). The Syro-Malabar and Syro-Malankara churches have other seasons: do not show Roman colours to them. The Indian bishops' [Ordo](https://www.ccbi.in/post/liturgical-calendar-ordo-for-the-year-2026-2027) settles which feasts move to Sunday; we did not get inside it.

**Rosary**: Joyful Monday, Saturday; Sorrowful Tuesday, Friday; Glorious Wednesday, Sunday; Luminous Thursday ([Vatican](https://www.vatican.va/special/rosary/documents/misteri_en.html)). A suggestion, not a duty. The older pattern has no Luminous.

## 9. Zoroastrian (Parsi, Irani)
12 months of 30 days + 5 Gatha days = 365. The day begins at **sunrise**.

| Calendar | Leap day | New year | Khordad Sal | Zarthost no Diso |
|---|---|---|---|---|
| **Shahenshahi** (most Indian Parsis) | none: moves back a day every leap year | 15 Aug 2025, 2026, 2027; 14 Aug 2028. Year 1396 from 15 Aug 2026 | 20 Aug | 22 May |
| Kadmi | none, 30 days earlier | 16 Jul | 21 Jul | 22 Apr |
| Fasli | 6th Gatha day | 21 Mar, always | 26 Mar | 26 Dec |

Pure day-counting, exact: Shahenshahi 1 Farvardin 1396 = 15 August 2026, then 365 days a year. Muktad = the ten days before the new year (5-14 August 2026; some keep more). The user must pick the calendar. Sources: [1](https://makemecalendar.com/encyclopedia/zoroastrian-calendar), [2](https://parsi-calendar.hormazdaruwala.com/parsi-calendar-2027), [3](https://indiadigital.org/parsi-calendar), RP.

## 10. What the screen must say
| Where | Words, or the like |
|---|---|
| Any Hindu or Jain festival | "By calculation for (city). Your temple or family almanac comes first." |
| Ekadashi on a split day | Show both, named Smarta and Vaishnava |
| A date in the "disagree" table, or a tithi ending within 2 minutes of the deciding time | "Some almanacs: (other day)" |
| Every Islamic date | "Expected. The moon decides; follow your local announcement." + the adjustment |
| Sikh | "SGPC calendar" or "Nanakshahi 2003", always named |
| Samvatsari, Paryushan | "Sects differ by a day" |
| Vesak, Losar | name the country or school |
| Christian | "Roman calendar"; let other churches switch the colours off |

## 11. What was not possible
- Drik day pages mostly refused automated reading (403) and we stopped: three day rows only. Two of them are the only **Ujjain** rows. RP's Central Station has the latitude of Ujjain but lies at 82°30' E.
- No published daily panchang after April 2027. For May to December 2027 there are festival dates (Drik) and new and full moons ([astropixels](http://astropixels.com/ephemeris/phasescat/phases2001.html)).
- "Agrees with Drik" and "agrees with RP" are partly the same test: both use Lahiri and modern astronomy. Surya Siddhanta and Vakya almanacs may differ by hours in tithi ends.
- No priest, imam, granthi or scholar has checked this file.
