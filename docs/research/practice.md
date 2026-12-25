# Practice: direction, time, vows, days and malas
What matters to a person doing japa, zikr, simran, navkar, rosary or mantra. Data for the app: `data/practice.json`. Hands, fingers, the 100-of-108 rule, the hadith counts and the rosary form are already in `malas.md` and `faiths.md` and are not repeated.

**Labels.** *text* = a named scripture or old law digest. *institution* = a religious body, or a teacher whose work it publishes. *custom* = widely done, no text found. *seller* = only shops say so; never used in the data. "Seen in search only" = we read an extract, not the page.
**Limits.** Most texts were read in English translation; the Purashcharyarnava is Sanskrit from a rough scan (OCR), so verse numbers may be off by one or two. A priest or scholar of each faith should check this file before the app calls anything a rule.

## Rules for the app
1. **Show, never forbid.** No warning, no lost streak, no "wrong". The same books that list strict rules also free mental japa from them.
2. **Speak only inside the chosen faith.** No good-day or bad-day content for Sikhs. No Hindu day notes for anyone else.
3. **Say who says it**: "by custom", "the Shiva Purana says".
4. **Food**: say what others do, never what the user must do. Beside every fasting note: "Fasting is a choice. If you are ill, pregnant or on medicine, ask a doctor."
5. **No promises.** The texts promise wealth, victory and cures. Do not repeat them.

## 1. Direction
| Who | When | Face | Basis | Source |
|---|---|---|---|---|
| Hindu | Any japa | East or north | text: Shiva Purana, Vayaviya 2.14.20-23 | [SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html) |
| Hindu | Morning sandhya, Gayatri | East, standing | text: Ashvalayana Grihya 3.7.4 | [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v2p1/07_Upanayana/) |
| Hindu | Evening sandhya, Gayatri | **North-west** in the Grihya sutras; **west** in Gayatri Pariwar and common practice | text / institution | [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v2p1/07_Upanayana/), [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| Hindu | Night | North | institution: Divine Life Society | [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| Hindu | Before an image, the sun, a lamp or the guru | Face it; do not turn your back on it | text: Vayaviya 2.14.45-50; Hari-bhakti-vilasa 17.190 | [SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html), [HBV](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17) |
| Muslim | Zikr, dua | Qibla is good, **not required** | institution | [Islamweb](https://islamweb.net/en/fatwa/88283/facing-qibla-while-making-dua) |
| Jain | Meditation, jap | East or north | text: Yogashastra 4.136 | [Yogashastra](https://jainqq.org/pagetext/Yogashastra_of_Hemchandracharya/001709/143) |
| Jain | First bow | North-east, to Simandhar Swami | custom, in Pratikraman books | [Pratikraman](https://jainworld.jainworld.com/jainbooks/Books/PRatikraman%20-%20Narendra.htm) |
| Jain | One-lakh Navkar vow | East | institution | [Way of Life](https://jainqq.org/pagetext/Way_of_Life_Part_1/006513/216) |
| Sikh, Buddhist | Any | No rule found. Show no compass | - | [Rehat Maryada](https://www.sikhiwiki.org/index.php/SGPC_Rehat_Maryada) |
| Christian | Any | Early custom: east (Basil, On the Holy Spirit 27.66). No rule found for the rosary | text | [Basil](https://www.newadvent.org/fathers/3203.htm) |

- **For the app**: a small mark on the rim of the mala, off by default except where a direction is chosen. Facing the image comes first, so a phone showing the deity already meets the oldest rule.
- **A direction per deity** (Shiva north, Vishnu north-east, Devi south-east) was found only on *seller* pages. Not used. South appears in the texts only for harmful rites; do not offer it and do not explain it.
- **Qibla**: Kaaba 21.4225 N, 39.8262 E. Bearing from true north = atan2( sin(dL), cos(lat) x tan(21.4225) - sin(lat) x cos(dL) ), dL = 39.8262 - longitude. Checks: Delhi 266.6, Mumbai 280.1, Kolkata 278.2, Chennai 287.9, Srinagar 256.8 degrees. So "west" is not good enough. A phone compass gives magnetic north and is easily disturbed: show it as a help, not as proof.

## 2. Time
| Who | Best time | Basis | Source |
|---|---|---|---|
| Hindu | Before sunrise (brahma muhurta, about 4 a.m.); then dawn, noon, dusk | institution | [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| Hindu, Gayatri | From two hours before sunrise to one hour after sunset | institution | [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| Muslim | After Fajr until sunrise; after Asr until sunset | institution, from Quran 30:17 and others | [IslamQA](https://islamqa.info/en/answers/148174) |
| Muslim | Any moment: standing, sitting, lying (Quran 3:191); "at all moments" (Muslim 373) | text | [Quran](https://quran.com/3/191), [Muslim 373](https://sunnah.com/muslim:373) |
| Sikh | Amrit vela, the last three hours before dawn: bathe, repeat Waheguru | institution | [Rehat Maryada](https://www.sikhiwiki.org/index.php/SGPC_Rehat_Maryada) |
| ISKCON | Early morning, about two hours for 16 rounds | institution | [ISKCON Desire Tree](https://iskcondesiretree.com/profiles/blogs/how-to-chant-16-rounds-of-japa-daily-a-practical-guide-for-beginn) |
| Jain | Fixed vows have fixed times; Navkar itself at any time, in any state | institution | [Essence of Jainism](https://jainqq.org/pagetext/Essence_of_Jainism_Part_01/006768/64) |

- **Night japa: sources disagree.** Hari-bhakti-vilasa 17.134 and AWGP's older book say no; Divine Life says face north; AWGP's question book says night "is not a taboo" ([AWGP Q.5](https://www.awgp.org/en/literature/book/Gayatri_Sadhana_the_truth_and_distortions/v2.5)). Do not warn.
- **Forbidden prayer times do not stop zikr.** The hours after Fajr and after Asr, when extra salah is restricted, are the very hours praised for zikr ([IslamQA](https://islamqa.info/en/answers/148174)).

## 3. Sitting, handling, breaks, closing
| Point | What the sources say | Basis | Source |
|---|---|---|---|
| Seat | A mat of kusha, cotton or wool, not bare ground. Steady, back straight. Old lists include skins; AWGP forbids hides | text, institution | [HBV 17.67-69](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17), [AWGP](https://www.awgp.org/en/literature/book/Gayatri_Sadhana_the_truth_and_distortions/v2.5) |
| Clean | Bathe, clean clothes. If ill or travelling: wash hands and face, or do japa in the mind | institution | [AWGP](https://www.awgp.org/en/literature/book/Gayatri_Sadhana_the_truth_and_distortions/v2.5) |
| Hidden mala | Cover it with a cloth or bag; do not show it | text | [HBV 17.123-131](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17), [SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html) |
| Voice | Aloud, whisper, mind: each worth more than the one before (1, 100, 1,000 in Shiva Purana; tenfold steps in others) | text | [SP 2.14.24-29](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html), [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v2p1/17_Ahnika_and_AchAra/) |
| No clicking | Beads should not knock together | text | [Purashcharyarnava 6.282-289](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| Sneeze, yawn, speech | Sip water, or one slow breath, or look at the sun; then go on | text | [HBV 17.149-153](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17) |
| Called away | Wash, come back, add one mala | institution | [AWGP rule 15](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| Mala dropped | 100 more. Broken thread: restring, then 108 or 1,008 | text | [HBV 17.154](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17), [PA 6.289](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| Closing | Offer the japa to God: "guhyati-guhya-gopta tvam, grihana-asmat-kritam japam..." | text | [PA 6.1216-1219](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| Must it be counted? | "Japa without counting is fruitless" (old law books), against nama japa, which has no rules at all | text / institution | [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v2p1/17_Ahnika_and_AchAra/), [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |

**The freeing side, equally in the texts.** The five-syllable Shiva mantra works walking or standing, pure or not, with no lucky day needed (Vayaviya 2.14.63-67, [SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html)). A weak person does what he can (same chapter). For a slip, remember Vishnu and go on (HBV 17.148). Mental japa needs no mala, bath or seat ([AWGP Q.4, Q.6](https://www.awgp.org/en/literature/book/Gayatri_Sadhana_the_truth_and_distortions/v2.5)).

**Other faiths**
- **Muslim**: fingers are the Sunnah, "for they will be questioned" ([Abu Dawud 1501](https://sunnah.com/abudawud:1501)). Beads are allowed by many scholars; a costly, showy tasbih turned without attention is blamed ([IslamQA](https://islamqa.info/en/answers/128914)). So: no gold glitter in that faith, and fingers offered as a counting style.
- **Jain**: do not touch beads with the nail, do not cross the head knot, touch it to the eyes at the end ([Essence of Jainism p.63](https://jainqq.org/pagetext/Essence_of_Jainism_Part_01/006768/63)).
- **Buddhist** (Tibetan teaching, one site): off the floor, do not step over it, clean hands; end by giving the merit to all beings ([Buddha Weekly](https://buddhaweekly.com/?p=23303)).
- **Christian**: the beads lead to the Crucifix; counting is a means, not the aim; a short silence after each mystery ([Rosarium Virginis Mariae 27-36](https://www.vatican.va/content/john-paul-ii/en/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html)). **Leave a pause between decades; do not hurry the screen on.**

## 4. Long vows
**How many**
| Number | Where it comes from | Basis | Source |
|---|---|---|---|
| 1,000 a day, Tuesday to Tuesday | Mahanirvana Tantra 7.76-85 | text | [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p2/06_tAntrik_Doctrines_and_dharmashAstra/26_Introduction/) |
| 24,000 Gayatri | Nine days, 27 malas a day, 3-4 hours | institution | [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| 1 lakh | Least for a full vow | institution | [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| **1.25 lakh** | Gayatri in 40 days, or two months for the weak (AWGP); also for Om Namah Shivaya and other main mantras (Divine Life) | institution | [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf), [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| One lakh for each syllable | Namah Shivaya 5, Om Namo Narayanaya 8, Om Namo Bhagavate Vasudevaya 12, Gayatri 24 lakh. If impossible, half; never under 1 lakh | institution, from tantras | [Japa Yoga p.112](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| 4 lakh | Shiva mantra | text: Vayaviya 2.14.18 | [SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc226686.html) |
| 3.5 crore | Hare Rama mahamantra, Kali-Santarana Upanishad | text | in [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| 13 crore | Rama naam. Divine Life tells of a saint who did it; Gondavale devotees do 13 crore together each year (seen in search only) | institution | [Japa Yoga p.92](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf), [Gondavale](https://shrigondavalekarmaharaj.org) |
| 11,000; 51,000; **1.5 lakh** | **No text or institution found.** Good round numbers | custom | - |
| 1 lakh, 9 lakh Navkar | 5,000 a day for 20 days; a group did 9 lakh in nine days | institution, custom | [Essence p.64](https://jainqq.org/pagetext/Essence_of_Jainism_Part_01/006768/64), [Miracles of Navkar](https://www.jainqq.org/pagetext/Miracles_Of_Mahamantra_Navkar/032462/279) |
| 100,000 | Each part of the Buddhist ngondro; Gelug, Kagyu. Some traditions 108,000 or 130,000 | institution | [Study Buddhism](https://studybuddhism.com/en/advanced-studies/prayers-rituals/preliminaries/advice-concerning-ngondro-preliminary-practices) |
| + 11 percent | To cover mistakes in ngondro (seen in search only) | institution | [Thubten Chodron](https://thubtenchodron.org/?p=11643) |
| 9 days | Novena, for example before Pentecost and Christmas | institution | [Directory on Popular Piety](https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20020513_vers-direttorio_en.html) |

**Muslim numbers.** Only counts with a hadith are in `faiths.md`. For popular numbers such as 1.25 lakh ayat-e-karima **no hadith was found**, and scholars disagree: Egypt's [Dar al-Ifta](https://dar-alifta.org/en/fatwa/details/7793/invoking-god-in-numbers-that-are-not-found-in-the-sunna) welcomes more than the Sunnah numbers; [Fatawa Rashidiyyah](https://en.tohed.com/quranic-wazaif-and-reciting-the-divine-names-in-fixed-numbers-shari-ruling/) allows a fixed number if nobody calls it Sunnah or binding; others call fixing a number an innovation (last two seen in search only). So: the user may type any number; the app never suggests one without a hadith and never prints a reward for it.

**How it is kept**
| Question | Answer | Source |
|---|---|---|
| Same number daily? | Yes, neither less nor more | [HBV 17.191](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17), [PA 6.505, 1214](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp), [Japa Yoga](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf) |
| Missed a day? | **Disagree.** Strict: do not skip a day (PA 6.513, from Kularnava). Gentle: make it up the next day (AWGP rule 16). ISKCON writers also allow the next day in an emergency (seen in search only) | [PA](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp), [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| Birth or death at home (sutak)? | **Disagree.** AWGP: stop beads, japa in the mind, resume later, add 1,000. Digests: a vow already begun is not broken | [AWGP rule 17](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf), [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/03_vratAdhikArin_and_related_topics/) |
| When to begin? | Bright half of the month; Vaishakha, Margashirsha or when the Sun is in Makara; Devi: 8th or 14th of either half | [PA 6.36-38](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| Chaturmas? | PA 6.41-44: no *new* great vow while Vishnu sleeps, but daily japa goes on. Popular Shravana vows do the opposite, and some Shaktas disagree in the same book | [PA](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| What closes it? | Fire offering 1/10, water offering 1/10 of that, sprinkling 1/10, feeding 1/10. Who cannot: double the missing part in japa. Who cannot do that: simply worship with faith | [HBV 17.218-231](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17) |
| Eclipse vow | Japa from first contact to release counts as a full vow | [HBV 17.235-240](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17), [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/12_holikA_and_grahaNa/) |

**For the app**: the default repair is the gentle one, spread what is left over the days left. Offer one optional last step, "extra tenth in place of the fire offering" (Japa Yoga gives a tenth; other texts double it).

**How long it really takes**
| Mantra | Seconds each | From | 1.25 lakh takes |
|---|---|---|---|
| Sri Rama | 0.3 | Japa Yoga p.95, medium | 10 h |
| Om Namah Shivaya | 0.5 (slow 0.75) | same | 17-26 h |
| Om Namo Bhagavate Vasudevaya | 1 | same | 35 h |
| Hare Krishna mahamantra | 3.9-4.4 | [7-8 minutes a round](https://iskcondesiretree.com/profiles/blogs/how-to-chant-16-rounds-of-japa-daily-a-practical-guide-for-beginn) | 135-153 h |
| Gayatri | 3.7-4.9, or 7.5 | [AWGP](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) 27 malas in 3-4 h; Japa Yoga medium | 129-260 h |
| Navkar | 4-11 | [7 to 20 minutes a mala](https://jainqq.org/explore/032462/181) | 135-386 h |

The Japa Yoga speeds are for practised people and mental japa; a person tapping beads is slower. Use these only until the user's own pace is known. 1.25 lakh is 1,158 malas of 108: 29 a day for 40 days. 1.5 lakh is 1,389: 35 a day for 40 days, 14 a day for 100. (If only 100 are credited for each mala: 1,250 and 1,500.)

## 5. Days
**Hindu weekdays.** Text and living custom differ. The app should lead with custom; it is what people do.
| Day | Custom | Source | Shiva Purana, Vidyeshvara 14.26-35 ([SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc225559.html)) and vrata digests ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/13_List_of_Vratas_and_Utsavas/)) | Colour |
|---|---|---|---|---|
| Sun | Surya; Bhairava | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | Surya | red |
| Mon | Shiva | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | Lakshmi; but Somavara vrata = Shiva, Shravana Mondays above all | white |
| Tue | Hanuman; Murugan; Devi | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | Kali; Mangala-Chandi | red |
| Wed | Ganesha; Vitthal | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | Vishnu | green; text says blue garment, emerald |
| Thu | Vishnu; Guru, Sai, Dattatreya | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | the gods, for long life; Guru vrata = Brihaspati | yellow |
| Fri | Lakshmi; Santoshi | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | the gods; Varalakshmi | white; text says many colours |
| Sat | Shani; Hanuman; Kali | [Drik](https://www.drikpanchang.com/vrats/weekdays/deities-weekdays-fasting.html) | Rudra; Shani vrata | black, dark blue |

The colours are those of garments **given away** for each planet (Dharmasindhu p.135, [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p2/03_shAnti/21_Individual_shAntis/)). *Wearing* them that day is modern custom. Drik's own list is: Bhairava; Shiva; Hanuman and Murugan; Ganesha; Vishnu; Santoshi and Vaibhava Lakshmi; Kali. Vitthal and Krishna on Wednesday: [Wikipedia](https://en.wikipedia.org/wiki/Wednesday). Hanuman on Saturday and Guru, Sai or Dattatreya on Thursday are common knowledge without a source here. In the data, `src` is for the deity and `colorSrc` for the colour.

**Tithis.** `t` in the data: 1-15 bright half (15 = full moon), 16-30 dark half (30 = new moon). Entries 1-14 except Sankashti hold for both halves.
- **The lords of the tithis differ from book to book.** The table follows the Puranic list (Ratnamala: 3 Gauri, 4 Ganesha, 5 Nagas, 6 Skanda, 7 Surya, 8 Shiva, 9 Durga, 11-12 Vishnu, 14 Shiva, 15 Moon). Brihatsamhita 98 differs, for example 3 Vishnu, 4 Yama, 11 Shiva ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/03_vratAdhikArin_and_related_topics/)). The data gives 8 to Durga and Shiva and 13 to Shiva for Pradosh.
- **Ekadashi**: fast, Vishnu worship, vigil. Texts allow fruit, roots, milk and water to those who cannot fast ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/05_ekAdashI/)).
- **Pradosh**: Shiva in the first part of the night of the 13th. **Sankashti**: Ganesha at moonrise, then food. **Amavasya**: the ancestors; Monday, Tuesday and Thursday ones count most ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/13_List_of_Vratas_and_Utsavas/)).
- **Chaturmas**: Ashadha bright 11 to Kartika bright 12; people give up one food ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/06_chAturmAsya/)).
- **Pitru Paksha**: for the ancestors. By custom new ventures wait. **No source found that stops japa.**
- **Grahan**: japa is encouraged, even in sutak according to the Nirnayasindhu; no food meanwhile, bath after. Eastern writers are stricter about gifts and rites ([Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/12_holikA_and_grahaNa/)). Food rules here must carry the health note.
- **Navaratri colours**: the first colour follows the weekday on which Navaratri begins, then a fixed order ([Drik](https://www.drikpanchang.com/navratri/colors/navratri-nine-colors.html?year=2026)). 2026: orange, white, red, royal blue, yellow, green, grey, purple, peacock green. Popular in Gujarat and Maharashtra through newspapers; one report traces it to a 2003 newspaper campaign (seen in search only). **No scripture found. Label it "popular colours".**

**Other faiths**
| Faith | Days | Basis | Source |
|---|---|---|---|
| Muslim | Friday: more durood | text: Abu Dawud 1047 | [hadith](https://sunnah.com/abudawud:1047) |
| Sikh | **None.** The Rehat Maryada rejects belief in lucky times, days, omens and fasting on moon days. Sangrand and gurpurabs may be shown as gatherings only | institution | [SGPC](https://www.sikhiwiki.org/index.php/SGPC_Rehat_Maryada) |
| Jain | Parva tithis 5, 8, 14 (five a month) or 2, 5, 8, 11, 14, 15 of both halves (twelve). Many Shvetambara families avoid green vegetables then | institution | [Scientific Secrets of Jainism](https://jainqq.org/pagetext/Scientific_Secrets_of_Jainism/001603/298) |
| Buddhist | Uposatha at new and full moon: eight precepts, meditation | institution | [Access to Insight](https://www.accesstoinsight.org/ptf/dhamma/sila/uposatha.html) |
| Christian | Mysteries: Mon and Sat joyful, Tue and Fri sorrowful, Wed and Sun glorious, Thu luminous | institution | [RVM 38](https://www.vatican.va/content/john-paul-ii/en/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html) |
| Christian | Colours of the Mass (Roman rite): white Easter and Christmas seasons; red Pentecost, Good Friday, martyrs; green ordinary time; violet Advent and Lent; rose on two Sundays | institution | [GIRM 346](https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20030317_ordinamento-messale_en.html) |

## 6. Which mala for which deity
Main text: **Purashcharyarnava, wave 6, verses 175-216** ([scan](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp)), a digest that quotes older tantras. Also Hari-bhakti-vilasa 17 for Vaishnavas and Mantra Mahodadhi 10 for Bagalamukhi and Varahi. Changes to our lists (`malaFixes`; first = default):
| Entry | Now | Better | Why |
|---|---|---|---|
| ganesha | rakta-chandan, rudraksha, haldi | rudraksha, rakta-chandan, haldi; not tulsi | Purashcharyarnava 6.213 names rudraksha for Ganesha worshippers. Tulsi is not offered to him (Brahmavaivarta Purana, Ganesha-khanda 46). [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| shiva | rudraksha | rudraksha, sphatik | 6.186 names rudraksha and sphatik. Tulsi is left out by custom only: Shiva Purana Rudra 1.14.28 praises worship of Shiva with tulsi. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| vishnu | tulsi, vaijayanti, chandan | tulsi, kamalgatta, chandan, vaijayanti, rudraksha | Tulsi for Vaishnavas (6.175). Hari-bhakti-vilasa 17.74-113 also allows lotus seed and rudraksha. [source](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17) |
| krishna | tulsi, vaijayanti, chandan | tulsi, kamalgatta, chandan, vaijayanti | Hari-bhakti-vilasa 17.113: for the Gopala mantra, lotus seed and tulsi. No text found for vaijayanti as a counting mala. [source](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17) |
| surya | rakta-chandan, rudraksha | moonga, rakta-chandan, rudraksha | Coral for Sun mantras (6.186). Red sandal is custom. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| lakshmi | kamalgatta, sphatik | kamalgatta, sphatik, moti | Lotus seed for Lakshmi (6.183), pearl for Shakti mantras (6.186). [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| durga | rudraksha, rakta-chandan, sphatik, moonga | rudraksha, moti, rakta-chandan, sphatik, moonga | Pearl for Shakti mantras (6.186), rudraksha for Shaktas (6.213). One line (6.187) says rudraksha not by day for Shakti mantras: do not enforce. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| kali | rudraksha, rakta-chandan | rudraksha, sphatik, kamalgatta, rakta-chandan | 6.181 names sphatik or lotus seed for Kali and Tara worship when the special rite is not done. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| saraswati | sphatik, chandan | sphatik, moonga, moti, chandan | Coral and ruby for Saraswati (6.191-192). White sphatik, pearl and sandal are custom. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| tara | rudraksha | sphatik, kamalgatta, moonga, rudraksha | 6.181 gives sphatik or lotus seed; the Nila-tantra gives coral or crystal. [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| tripura-sundari | sphatik, rudraksha | rakta-chandan, sphatik, rudraksha | Red sandal for Tripura (6.175). [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| bhuvaneshwari | sphatik, rudraksha | sphatik, moti, rudraksha | Sphatik for Bhuvaneshwari (6.183). [source](https://archive.org/details/HewT_purascharyarnava-of-pratapa-singh-saha-part-2-ed.-by-dr.-rajanatha-tripathi-samp) |
| varahi | rudraksha | sphatik, kamalgatta, rudraksha | Mantra Mahodadhi 10.107: these for good purposes. It gives haldi only for a harmful rite, so leave haldi out. [source](https://archive.org/details/mantra-mahodadhi-hindi_202106) |
| gayatri | rudraksha, tulsi, sphatik | tulsi, chandan, rudraksha, sphatik | Gayatri Pariwar: tulsi or sandal for daily japa. The same book allows rudraksha in one place and limits it to tantric use in another. [source](https://ia601508.us.archive.org/8/items/super-science-of-gayatri-pandit-shriram-sharma-acharya/super-science-of-gayatri-pandit-shriram-sharma-acharya.pdf) |
| green-tara | turquoise, bodhi, chandan, lotus-seed | bodhi, lotus-seed, turquoise | Bodhi is good for every practice. The teaching puts turquoise with fierce practice, so not first. As jewellery it is loved for Tara. [source](https://buddhaweekly.com/?p=23303) |
| amitabha | rakta-chandan, bodhi, chandan, lotus-seed | bodhi, moonga, rakta-chandan | Bodhi for all; red coral for the powerful (red) family. [source](https://buddhaweekly.com/?p=23303) |
| padmasambhava | rudraksha, bodhi, chandan, lotus-seed | bodhi, moonga, rudraksha | Bodhi for all; red coral for powerful, raksha for fierce practice. [source](https://buddhaweekly.com/?p=23303) |
| navkar | chandan, sphatik, silver | chandan, sphatik, silver, moti | A Jain book ranks cotton thread beads as most suitable and plastic low; silver, pearl, crystal and sandal are praised. We have no cotton bead yet. [source](https://jainqq.org/pagetext/Essence_of_Jainism_Part_01/006768/63) |

**Checked, keep**: bagalamukhi haldi (text 6.183 and Mantra Mahodadhi 10); kamalatmika kamalgatta (6.183); bala-tripura-sundari sphatik (6.183); kartikeya rudraksha (six-faced = Kartikeya, 6.214); mangal moonga, chandra moti, budha green, brihaspati haldi (match the planets' gifts, [Kane](https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p2/03_shAnti/21_Individual_shAntis/)); rama and radha tulsi (Vaishnava, 6.175).
**No text found, custom only**: hanuman (all four of ours), rakta-chandan for Surya and Ganesha, haldi for Ganesha, vaijayanti for Krishna, shani agate, sikh and islamic materials. No one was found calling them wrong.
**Leave as they are**: matangi, dhumavati, chhinnamasta. The texts name seeds, animal teeth or bone. Rudraksha is a fair general stand-in ("in all tantras", 6.187).

**What is called forbidden, and how sure it is**
| Claim | Finding |
|---|---|
| No tulsi for Ganesha | Leaves: well supported, from the curse story in the Brahmavaivarta Purana ([Kamakoti](https://www.kamakoti.org/kamakoti/brahma%20vaivartha/bookview.php?chapnum=21)). The mala: custom, follows from it |
| No tulsi for Shiva | **Contradicted**: Shiva Purana, Rudra 1.14.28 praises it ([SP](https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc225982.html)). Do not say "forbidden" |
| No rudraksha for Vishnu | **Contradicted**: Hari-bhakti-vilasa 17.74-86 praises it ([HBV](https://anantasatsang.org/scripture/radha-bhakti/hari-bhakti-vilasa/vilasa-17)). Many Vaishnavas today still use only tulsi |
| No rudraksha for Devi | One line says "not by day" (6.187); another promises Shaktas quick success with it (6.213). Leave it in |

Any deity, any mala: Divine Life allows sphatik, tulsi or rudraksha for every mantra ([Japa Yoga p.112](https://www.universofilosofico.org/wp-content/uploads/2018/02/Japa-Yoga.pdf)). **Never lock a choice; only order the list.**

## 7. What could offend
1. Auspicious days, colours, fasts or a compass shown to Sikhs.
2. "You must face the qibla" for zikr, or an Islamic number shown as Sunnah without a hadith.
3. Materials the old books name: elephant ivory, human bone, animal teeth. Never show, name or imitate them. `ivory-white` must be described as a colour only.
4. Caste and gender limits. The old books contain them. The Purashcharyarnava also says that for women japa alone is enough (6.490-491). Show none of these limits.
5. Periods. AWGP advises mental japa then; other communities differ. The app says nothing about it, and a pause must never cost a woman her vow. A plain "pause my vow" with no reason asked covers this, illness and sutak.
6. Navaratri or weekday colours called scripture.
7. Harmful rites: the texts give directions, fingers and malas for hurting enemies. Leave all of it out.
8. Saying a tradition is wrong where sources disagree (evening direction, night japa, meru, tulsi and Shiva).

## 8. Not found or not checked
Any source for 11,000, 51,000 or 1.5 lakh. A text for a Hanuman mala. A primary page for the Gondavale total, the 2003 colour story and the ngondro 11 percent. The Ramakrishna Math booklet on japa (not online). SGPC's own copy of the Rehat Maryada (blocked to us; a mirror was used). Ramadan and last-ten-nights advice, and Digambara, Sthanakavasi and Terapanthi practice, were not researched. Nobody of these faiths has reviewed this file yet.
