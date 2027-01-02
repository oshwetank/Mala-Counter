# Hindu dataset: research notes

Data: `data/deities/hindu.json`. 215 entries (rank 1: 12, rank 2: 70, rank 3: 133), 243 mantras, 195 with a source URL, 48 with `"src":""` (all rank 3).
Sources read or excerpted in the first round: 336 pages on 96 sites (table at the end). Most are devotional websites, not scholarly editions.

## How it was built

- Every rank 1 and rank 2 mantra was seen on the page in its `src`. Two were seen only in roman script and written in Devanagari by us: Khodiyar, Jhulelal. At rank 3 the same is true of Kheer Bhavani.
- On 28 December 2026 the 93 mantras then without a source were compared by script with 269 lists of names on drikpanchang.com and stotranidhi.com, and the rest searched for. 45 were found letter for letter (anusvara and class nasal count as the same). 35 stand on a page about the same deity. 10 stand in the list of a related one, named in `via`, for example `jwala-devi` among the thousand names of Durga: the words are attested, but not that this shrine uses them. Matches that name somebody else were not used, such as Subhadra as a name of Saraswati, or Nandi as a name of Shiva.
- Rank 3 without a source is a plain "ॐ + dative + नमः" naam mantra, declined by us. For folk deities where a Sanskrit dative would be an invention, the entry uses a jaikara in the local language instead (Ramdevji, Gogaji, Tejaji, Golu Devta, Jyotiba, Meldi and similar). These are also unsourced.
- `n` is 108 throughout. Sources agree on 108 per mala. A few pages also state totals (ISKCON practice of 16 rounds a day; navagraha anushthan totals from 7,000 for Surya to 23,000 for Shani at grahaguru.in). These are goals, not round sizes, so they are not in the data.
- `ur`, `names` and `color` are our own work. Native names were **not** checked against a source. A native reader should review them, Urdu first.

## Rank 1 second sources

| Deity | Mantra | Also seen at |
|---|---|---|
| Ganesha | ॐ गं गणपतये नमः | astrobhava.com/mantra/ganapathi-mula, vedikmarg.in ganesh-beej-mantra |
| Shiva | ॐ नमः शिवाय | astrobhava.com/mantra/panchakshari, vedikmarg.in om-namah-shivaya |
| Shiva | Mahamrityunjaya | sanghaone.com, drikpanchang.com |
| Vishnu | ॐ नमो भगवते वासुदेवाय | astrobhava.com/mantra/dwadashakshara |
| Krishna | Hare Krishna mahamantra | hinducalculator.com, iskcon.org (names the mantra) |
| Rama | श्री राम जय राम जय जय राम | astrobhava.com/mantra/rama, vedikmarg.in ram-taraka-mantra |
| Hanuman | ॐ श्री हनुमते नमः | vedikmarg.in hanuman-mool-mantra |
| Durga | ॐ दुं दुर्गायै नमः | astrobhava.com/mantra/durga, vedikmarg.in durga-mantra |
| Lakshmi | ॐ श्रीं लक्ष्म्यै नमः | one source; the Mahalakshmi forms come from two others |
| Saraswati | ॐ ऐं सरस्वत्यै नमः | astrobhava.com/mantra/saraswathi |
| Kali | ॐ क्रीं कालिकायै नमः | astrobhava.com, tirth.com, asivanayoga.com |
| Surya | ॐ घृणिः सूर्याय नमः | adiveda.in |
| Murugan | ॐ शरवणभवाय नमः | astrobhava.com/mantra/subrahmanya, eternalraga.com |

## Initiation (diksha)

**Since 2 January 2027 (the owner's fourth list)** such mantras are offered with a note: "By custom this mantra is received from a Guru before it is recited." In the data this is `guru: true`; 19 mantras carry it, and none of them is the one that a new mala starts with.

- Bagalamukhi's 36-syllable mantra is a stambhana (restraining) mantra; the app does not suggest it by default.
- Before, these were left out because sources describe them as initiation-only or tantric: 22-syllable Dakshina Kali, Panchadashi, Tara and Chhinnamasta mool mantras, 12-syllable Manasa. astrobhava.com also says the full mantras of Matangi, Bhairavi, Dhumavati, Kamalatmika, Varahi, Pratyangira and Bala are given at initiation. These deities carry a plain naam mantra.
- Gayatri: astrobhava.com says no initiation is needed. Orthodox practice ties it to upanayana. It is not flagged.
- Navarna is widely printed for public japa, but some lineages treat it as a diksha mantra, so it carries the note (since 1.4.0). The note is a custom told, not a lock: nothing is hidden.
- Dattatreya: astrobhava.com says the longer seed forms belong to an initiated rite. Only the public short form is used.
- Varkaris receive a tulsi mala in a small initiation, but राम कृष्ण हरी is open to all (anantasatsang.org, vishwakosh.marathi.gov.in).

## Mala choice

| Deity | Used in data | Disagreement |
|---|---|---|
| Vishnu, Krishna, Rama | tulsi | Little. Vaijayanti and chandan also given |
| Shiva, Bhairava, Kali | rudraksha | Many forbid tulsi for Shiva |
| Ganesha | rakta-chandan, rudraksha, haldi | No consensus on first choice |
| Hanuman | rudraksha, rakta-chandan, moonga, tulsi | Sites differ on all four |
| Lakshmi | kamalgatta, sphatik | jyotishshastra.com assigns kamalgatta to defeating enemies |
| Saraswati | sphatik | Little |
| Durga | rudraksha, rakta-chandan, sphatik, moonga | Varies by site |
| Bagalamukhi, Brihaspati | haldi | Little |
| Chandra / Mangal / Budha / Shukra | moti / moonga / green / sphatik | Budha is emerald in sources; `glass-green` stands in |
| Surya | rakta-chandan, rudraksha | Ruby is also given; no such id |
| Shani | rudraksha, agate | Sapphire is also given |

devta.app calls rudraksha valid for every deity; validvastu.com says it is ineffective for Vishnu. The app should recommend a mala, never block one. Rank 3 regional deities use a family default (Devi and Shiva forms rudraksha, Vaishnava forms tulsi) without a source each.

## Spelling decisions

- गं, never गँ. नमः with visarga, never a colon. Chandrabindu appears only in Hindi words (बाँके, माँ).
- Errors found in sources and not copied: "नमोः" on the drikpanchang Vishnu page, "लक्ष्मीभयो" and "महालक्ष्मयै" on its Lakshmi page, "सरवणभवाय" for शरवणभवाय on some sites.
- Nasals are normalised to the class nasal in Sanskrit (मार्तण्ड, सप्तशृङ्ग्यै, विन्ध्यवासिन्यै); some source pages print anusvara. Marathi text keeps anusvara (दिगंबरा).
- Kept as printed although the grammar is loose: "ॐ देवी स्कन्दमातायै नमः" (strict dative स्कन्दमात्रे), "देवी" before a dative in the Navadurga set, "नैना देव्यै", "बालक नाथाय", "आशापूरायै", "श्री राधाकृष्णाय".
- कल्किने, नन्दिने, विश्वकर्मणे, ब्रह्मणे are correct datives of consonant stems, not typos.
- Ayyappa: the call is Tamil/Malayalam, and its Devanagari spelling is unsettled. The data uses the everyday Tamil spelling சுவாமியே சரணம் ஐயப்பா; the source page prints a transliterated ஸ்வாமியே ஶரணம் அய்யப்பா.
- instaastro.com's Mahavidya page mislabels mantras and was not used.

## Lists that vary

- Dashavatara: Balarama, Buddha, Krishna, Vithoba and Jagannath trade places by region. The `avatar` group has eight; Rama and Krishna are in `main`. Buddha is left out here because the claim is contested and he has his own entry in the Buddhist file.
- Ashtalakshmi: astrobhava.com prints Vira and Aishwarya where the data has Dhairya and Vidya. Both are among the eight names on drikpanchang.com, which is now their source.
- Regional identities are often merged (Renuka/Yellamma, Banashankari/Shakambhari, Khandoba/Mallanna/Mailar, Dwarkadhish/Ranchhodrai). They are one entry with search aliases. Not every community accepts the merge.

## Open doubts

1. 48 rank 3 entries have no source for their mantra: sita-ram, ranganatha, badrinath, lakshmana, subhadra, batuk-bhairav, nandi, naga-devata, navagraha, shashthi, chintpurni, nanda-devi, golu-devta, danteshwari, bamleshwari, kaila-devi, sachiya-mata, tanot-mata, ramdevji, gogaji, tejaji, meldi, umiya, jyotiba, mumbadevi, shantadurga, mangeshi, mahalasa, mookambika, sharadamba, manjunatha, kanaka-durga, angalamman, akhilandeshwari, abirami, kanyakumari, karuppasamy, ayyanar, muthappan, samaleswari, tarini, biraja, vayu, kamadhenu, sarada-devi, ramana-maharshi, adi-shankaracharya, dnyaneshwar. Near forms seen: "जै बाबा रामदेव" (missionkuldevi.in) for ramdevji, "सूर्यादि नवग्रहेभ्यो नमः" (karmkandvidhi.in) for navagraha, "श्रीशङ्कराचार्यवर्याय नमः" (Sringeri Sharada Peetham) for adi-shankaracharya, "जय श्री गोलू देवा" (tirth.com) for golu-devta.
2. Weak single sources: Khatu Shyam, Baba Balak Nath, Muneeswaran, Naina Devi, Ashapura, Vishalakshi, Gorakhnath (all tirth.com); Karni Mata (pavitragranth.com); Kheer Bhavani and Khodiyar (hindu-blog.com).
3. Neem Karoli Baba: राम राम is the practice he taught, not a mantra to him. The "ॐ श्री नीम करोली बाबा नमः" found online is ungrammatical and was left out.
4. Vaishno Devi: ॐ वैष्णव्यै नमः is one of the 108 names of Durga; no page of the shrine with it was found.
5. Jhulelal's mantra comes from a Wikipedia infobox. Community review is advised.
6. Kamakhya's sanctum has no image, only the yoni stone. She is not marked `aniconic`, but a figure may be the wrong picture for her.
7. Hinglaj, Sachiya, Shantadurga and other goddess datives use one of several name forms.
8. The Om entry is marked `aniconic` because it is a syllable, not because of a prohibition.

## Sources

"Used by" lists the entries that cite the page in `src`. A dash means read for cross-checking, mala guidance or background.

| Page | Used by |
|---|---|
| https://adiveda.in/reading/mantra/surya-mantras | - |
| https://www.anantasatsang.org/scripture/haripath | - |
| http://anantasatsang.org/tradition/varkari/the-way | vitthal |
| https://asivanayoga.com/blogs/yoga-mantras/kali-mantra | - |
| https://astrobhava.com/mantra | - |
| https://astrobhava.com/mantra/agni-mantra/ | agni |
| https://astrobhava.com/mantra/andal-ashtothram/ | andal |
| https://astrobhava.com/mantra/annapoorna/ | - |
| https://astrobhava.com/mantra/ardhanarishwara/ | ardhanarishvara |
| https://astrobhava.com/mantra/ashtalakshmi-mantra/ | adi-lakshmi, dhanya-lakshmi, gaja-lakshmi, santana-lakshmi, vijaya-lakshmi, dhana-lakshmi |
| https://astrobhava.com/mantra/bagalamukhi/ | bagalamukhi |
| https://astrobhava.com/mantra/bala-tripura-sundari/ | - |
| https://astrobhava.com/mantra/balaram-mantra/ | balarama |
| https://astrobhava.com/mantra/batuk-bhairav-mantra/ | - |
| https://astrobhava.com/mantra/bhadrakali-mantra/ | bhadrakali |
| https://astrobhava.com/mantra/bhairavi/ | - |
| https://astrobhava.com/mantra/bhoo-varaha/ | varaha |
| https://astrobhava.com/mantra/bhuvaneshwari/ | bhuvaneshwari |
| https://astrobhava.com/mantra/brahma-mantra/ | - |
| https://astrobhava.com/mantra/brahmacharini-mantra/ | brahmacharini |
| https://astrobhava.com/mantra/brihaspati/ | - |
| https://astrobhava.com/mantra/budha/ | - |
| https://astrobhava.com/mantra/chamundeshwari-ashtottara-shatanamavali | chamunda, chamundeshwari |
| https://astrobhava.com/mantra/chandra/ | chandra |
| https://astrobhava.com/mantra/chandraghanta-mantra/ | chandraghanta |
| https://astrobhava.com/mantra/chitragupta-mantra/ | chitragupta |
| https://astrobhava.com/mantra/dakshinamoorthy/ | dakshinamurti |
| https://astrobhava.com/mantra/dattatreya-mantra/ | dattatreya |
| https://astrobhava.com/mantra/dhanvantari/ | dhanvantari |
| https://astrobhava.com/mantra/dhumavati/ | - |
| https://astrobhava.com/mantra/durga/ | - |
| https://astrobhava.com/mantra/dwadashakshara/ | - |
| https://astrobhava.com/mantra/gan-gan-ganat-bote/ | gajanan-maharaj |
| https://astrobhava.com/mantra/ganapathi-mula/ | - |
| https://astrobhava.com/mantra/garuda-mantra/ | - |
| https://astrobhava.com/mantra/gayatri-devi/ | gayatri |
| https://astrobhava.com/mantra/hanuman/ | hanuman |
| https://astrobhava.com/mantra/haripath/ | - |
| https://astrobhava.com/mantra/hayagreeva/ | hayagriva |
| https://astrobhava.com/mantra/indra-mantra/ | indra |
| https://astrobhava.com/mantra/kala-bhairava/ | - |
| https://astrobhava.com/mantra/kalaratri/ | kalaratri |
| https://astrobhava.com/mantra/kali-mantra | - |
| https://astrobhava.com/mantra/kalki-mantra/ | kalki |
| https://astrobhava.com/mantra/kamadeva-mantra/ | - |
| https://astrobhava.com/mantra/kamakhya-mantra/ | - |
| https://astrobhava.com/mantra/kamakshi/ | kamakshi |
| https://astrobhava.com/mantra/kamalatmika/ | - |
| https://astrobhava.com/mantra/karuppasamy-mantra/ | - |
| https://astrobhava.com/mantra/katyayani/ | katyayani |
| https://astrobhava.com/mantra/ketu/ | - |
| https://astrobhava.com/mantra/krishna/ | krishna |
| https://astrobhava.com/mantra/kurma-mantra/ | kurma |
| https://astrobhava.com/mantra/kushmanda-mantra/ | kushmanda |
| https://astrobhava.com/mantra/lakshmi/ | lakshmi |
| https://astrobhava.com/mantra/lakshmi-narayana/ | lakshmi-narayan |
| https://astrobhava.com/mantra/mahagauri-mantra/ | mahagauri |
| https://astrobhava.com/mantra/mahalakshmi/ | lakshmi, kolhapur-mahalakshmi |
| https://astrobhava.com/mantra/manasa-devi-mantra/ | manasa |
| https://astrobhava.com/mantra/mangal/ | - |
| https://astrobhava.com/mantra/mariamman-thalattu/mariamman-thalattu-tamil.pdf | - |
| https://astrobhava.com/mantra/matangi/ | - |
| https://astrobhava.com/mantra/matsya-mantra/ | matsya |
| https://astrobhava.com/mantra/meenakshi/ | meenakshi |
| https://astrobhava.com/mantra/narasimha/ | narasimha |
| https://astrobhava.com/mantra/narasimha-108-names | - |
| https://astrobhava.com/mantra/nataraja/ | nataraja |
| https://astrobhava.com/mantra/navagraha-beej-mantra/ | shani |
| https://astrobhava.com/mantra/navratri-mantra/ | - |
| https://astrobhava.com/mantra/panchakshari/ | mahakal |
| https://astrobhava.com/mantra/parshuram-mantra/ | - |
| https://astrobhava.com/mantra/parvati-mantra/ | - |
| https://astrobhava.com/mantra/pratyangira/ | - |
| https://astrobhava.com/mantra/radha-krishna-mantra/ | - |
| https://astrobhava.com/mantra/rahu/ | - |
| https://astrobhava.com/mantra/rama/ | - |
| https://astrobhava.com/mantra/santoshi-mata/ | santoshi |
| https://astrobhava.com/mantra/saraswathi/ | - |
| https://astrobhava.com/mantra/satyanarayana-mantra/ | satyanarayan |
| https://astrobhava.com/mantra/shailaputri-mantra/ | shailaputri |
| https://astrobhava.com/mantra/shakambhari-mantra/ | - |
| https://astrobhava.com/mantra/shani/ | - |
| https://astrobhava.com/mantra/sheetala-mantra/ | - |
| https://astrobhava.com/mantra/shiva/ | - |
| https://astrobhava.com/mantra/shukra/ | - |
| https://astrobhava.com/mantra/siddhidatri-mantra/ | siddhidatri |
| https://astrobhava.com/mantra/sita-mantra/ | - |
| https://astrobhava.com/mantra/skandamata-mantra/ | skandamata |
| https://astrobhava.com/mantra/subrahmanya/ | - |
| https://astrobhava.com/mantra/sudarshana/ | sudarshana |
| https://astrobhava.com/mantra/surya/ | surya |
| https://astrobhava.com/mantra/swami-samarth-mantra/ | swami-samarth, swami-samarth |
| https://astrobhava.com/mantra/swamiye-saranam-ayyappa/ | ayyappa |
| https://astrobhava.com/mantra/tulsi-mantra/ | - |
| https://astrobhava.com/mantra/vaishno-devi-mantra/ | - |
| https://astrobhava.com/mantra/vamana/ | vamana |
| https://astrobhava.com/mantra/varahi/ | - |
| https://astrobhava.com/mantra/varuna-mantra/ | varuna |
| https://astrobhava.com/mantra/veerabhadra-mantra/ | virabhadra |
| https://astrobhava.com/mantra/venkateswara/ | venkateswara |
| https://astrobhava.com/mantra/vishnu/ | - |
| https://astrobhava.com/mantra/vishwakarma-mantra/ | vishwakarma |
| https://astrosage.com/mantra/dattatreya-mantra.asp | - |
| https://astrosage.com/mantra/navgrah-mantra.asp | - |
| https://babalokenath.org/ | lokenath |
| https://bahucharamata.online/mantras | - |
| https://bhagwanam.com/chamundeshwari-mangalam-stotra | - |
| https://www.bhajanbaan.com/bhajan/swami-samarth-tarak-mantra-lyrics | - |
| https://www.bhaktiarohan.com/en/mantra/om-ghrini-suryaya-namah | - |
| https://www.bhaktibharat.com/aarti/shri-jhulelal-om-jai-doolah-deva | - |
| https://www.bhaktibharat.com/mantra/narasimha-mantra | narasimha |
| https://www.bhaktibreakfastclub.com/mantraglossary5 | - |
| https://www.bhaktiras.net/stotram/janmangal-stotram | - |
| https://bharatmetrolocator.com/aarti/bahuchar-mata-ki-aarti | bahuchara |
| https://biplov.dev/en/blog/shree-tulaja-bhawani-stotram | - |
| https://brahmabhakti.com/devi-devata/shree-swami-samarth/shree-swami-samarth-tarak-mantra | - |
| https://brahmabhakti.com/stotra-sangrah/tulja-bhavani-stotra | - |
| https://devbappa.com/saptashrungi-devi-stotra-in-marathi | - |
| https://devkatha.com/karni-mata-ji-chalisa | - |
| https://devta.app/blog/jap-mala-ke-prakar-kaun-si-mala-kis-devta-ke-liye | - |
| https://dharmagya.app/mantras/gayatri | - |
| http://dharmasthan.in/aartis/jai-jai-ram-krishna-hari | vitthal |
| http://dharmasthan.in/festivals/maha-shivaratri/maha-shivratri-mantras | - |
| https://www.dharmsaar.com/chalisa/jhulelal-chalisa | - |
| https://divyamworld.co/sai-mantra/english | - |
| https://download.baps.org/Data/Sites/1/Media/DownloadableFile/ExamBooks/2025-09-08-Hindu%20RitesandRituals-web.pdf | - |
| https://www.drikpanchang.com/hindu-goddesses/lakshmi/ashta-lakshmi/ashta-lakshmi.html | - |
| https://www.drikpanchang.com/vedic-mantra/goddesses/durga/durga-mantras.html | durga |
| https://www.drikpanchang.com/vedic-mantra/goddesses/lakshmi/lakshmi-mantras.html | - |
| https://www.drikpanchang.com/vedic-mantra/goddesses/saraswati/saraswati-mantras.html | saraswati |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-ganesha/ganesha-mantras.html | ganesha, ganesha |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-hanuman/hanuman-mantras.html | hanuman |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-krishna/krishna-mantras.html | - |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-rama/rama-mantras.html | rama, rama |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-shiva/mantra/maha-mrityunjaya-mantra.html | - |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-shiva/shiva-mantras.html | shiva |
| https://www.drikpanchang.com/vedic-mantra/gods/lord-vishnu/vishnu-mantras.html | - |
| https://en.wikipedia.org/wiki/Dashavatara | - |
| https://en.wikipedia.org/wiki/Jhulelal_(Hinduism) | jhulelal |
| https://en.wikipedia.org/wiki/Khandoba | - |
| https://en.wikipedia.org/wiki/Kuladevata | - |
| https://en.wikipedia.org/wiki/Mahavidya | - |
| https://en.wikipedia.org/wiki/Navadurga | - |
| https://en.wikipedia.org/wiki/Shantadurga | - |
| https://en.wikipedia.org/wiki/Swaminarayan_Mantra | swaminarayan |
| https://en.wikipedia.org/wiki/Warkari | - |
| https://eternalraga.com/en/mantras | - |
| https://eternalraga.com/en/mantras/japa/om-sharavanabhavaya-namah | - |
| https://www.evivek.com/Encyc/2024/1/13/Saint-Tukaram-s-Ram-Bhakti-.html | tukaram |
| https://getnitya.com/en/shiva/mahamrityunjaya-mantra | - |
| https://grahaguru.in/hi/blog/navgrah-mantra-upay | - |
| http://www.gururaghavendra1.org/sats/RAN_3.pdf | - |
| https://handwiki.org/wiki/Religion:Khodiyar | - |
| https://hindi.hindutone.com/pooja-slokas-and-mantras/japamala-guide | - |
| https://www.hindu-blog.com/2010/01/sri-khodiyar-mata-jayanti-goddess.html | khodiyar |
| https://www.hindu-blog.com/2019/06/how-to-worship-goddess-ragnya-mata-in.html | kheer-bhavani |
| https://www.hindu-blog.com/2024/05/how-to-chant-neem-karoli-baba-in-hindu.html | - |
| https://hinducalculator.com/mantra/ | - |
| https://hinducalculator.com/mantra/durga-mantra/ | - |
| https://hinducalculator.com/mantra/ganesha-mool-mantra/ | - |
| https://hinducalculator.com/mantra/hare-krishna-maha-mantra | chaitanya |
| https://hinducalculator.com/mantra/hare-krishna-maha-mantra?lang=kok | - |
| https://hinducalculator.com/mantra/kartikeya-mantra | kartikeya, kartikeya |
| https://hinducalculator.com/mantra/om-pranava-mantra/ | om |
| https://hinducalculator.com/mantra/parvati-mantra/ | parvati, parvati |
| https://hinducalculator.com/mantra/rama-taraka-mantra/ | - |
| https://hindugallery.com/sri-guruvayurappan-pancha-rathna-stotram | guruvayurappan |
| https://hindutone.com/pooja-slokas-and-mantras/surya-gayatri-mantra | - |
| https://hinduwisdom.in/mantra/gayatri-mantra | - |
| https://www.ikhodal.com/desk | - |
| https://instaastro.com/hi/mantras/das-mahavidhya/ | - |
| https://ioustotra.blogspot.com/2018/07/shri-renuka-sahasra-nam-stotra.html | - |
| https://iskcon.org/beliefs/meditation.php | - |
| https://www.jagran.com/spiritual/religion-importance-of-different-japa-mala-for-different-god-and-goddesses-kis-devi-devta-ke-liye-kare-kon-se-jaap-mala-use-22964031.html | - |
| https://jyotishshastra.com/jyotish/mantra-arti-chalisa-pdf/mantra-japa-hetu-mala-ki-upyogita-prakar-prabhav-types-of-chain-there-effects-and-usefulness-in-mantra-chanting-in-hindi | - |
| https://learn-sanskrit.org/mantras | - |
| https://www.lotussculpture.com/blog/8-murugan-mantras-quotes-hymns-murugan-lord-subramaniyan | - |
| https://mahakatha.com/mantras/subramanya/om-saravanabhavaya-namah/lyrics-in/ta | - |
| https://maharashtratimes.com/astro/festival/ashadhi-ekadashi-2024-why-does-warkari-always-say-ram-krishna-hari-in-pandharpur-wari-in-marathi/articleshow/111451644.cms | vitthal |
| https://www.mantra.tips/en/deities/jagannath | - |
| https://mantra.tips/en/deities/venkateswara | - |
| https://mantra.tips/en/mantras/sri-raghavendra-stotra | raghavendra |
| https://mantradeepika.com/mahalakshmi-mantra | - |
| https://mantrapedia.info/mantra/om-saravanabhavaya-namaha | - |
| https://marathiglobalvillage.com/kuldevata-dhyanmantra | radha-krishna, vindhyavasini, tulja-bhavani, renuka, ekvira, yogeshwari |
| https://mauhurtikarudraksha.com/blog/jaap-mala-buying-guide | - |
| https://mcgill.scholaris.ca/server/api/core/bitstreams/ae2f18ca-9227-41a9-8383-ca9fcc20d1ea/content | - |
| https://meerasubbarao.wordpress.com/2025/10/08/sri-raghavendra-swami-gayatri-mantra-trayah | - |
| https://mind.university/library/consciousness/mantra/hare-krishna | - |
| https://nakshtratak.com/en/mantra/mahamrityunjaya-mantra | - |
| https://nkbmeditation.org/blog/ram-ram-jaap-neem-karoli-baba-mantra | neem-karoli-baba |
| https://novaspiritualindia.com/tulja-bhavani-stotra-lyrics | - |
| https://www.okhaharan.com/2021/02/khodiyar-kavach-gujarati.html | - |
| https://omsaravanabhava.org/murugan-mantras.html | kartikeya |
| https://pavitragranth.com/blog/japa-mala-ka-mahatva | - |
| https://pavitragranth.com/blog/kis-mantra-kis-devi-devta-ke-liye-kaun-si-mala | - |
| https://pavitragranth.com/chalisa/shree-karni-mata-chalisa | karni-mata |
| https://pdfseva.net/khodiyar-chalisa-gujarati | - |
| https://pomantra.com/om-shri-raghavendraya-namaha-1008-times-chanting-sri-raghavendra-swamy | - |
| https://pujadeep.com/prayers/gayatri-mantra/ | - |
| https://pujadeep.com/prayers/surya-namaskar-mantras | - |
| https://references.rkmm.org/external/manual/a-concise-encyclopaedia-of-hinduism/article/japam%C4%81l%C4%81?p=03408e62817b3af3099725755af0978b04fddd5ece0745ea1b7f78cbb5508433 | - |
| http://saibrama.blogspot.com/2009/09/sai-bhajan-book.html | - |
| https://saiguru.org.uk/sdc_download/1649?key=qrfjbsbxd5yeb7crvjvk5uulpatn1w | shirdi-sai-baba |
| https://www.saisanantonio.org/wp-content/uploads/2018/01/Sai-Baba-Mangala-Harathi.pdf | - |
| https://www.sanatanaaradhana.com/en/mantra/shri-kartikeya-ke-mantra | - |
| https://sanatanhindu.co.in/complete-guide-to-chamundeshwari | - |
| https://sanghaone.com/mantras/mahamrityunjaya-mantra | - |
| https://sanskritdocuments.org/doc_deities_misc/akkalakoTa108.html | - |
| https://sanskritdocuments.org/doc_devii/mUkAmbikAstotra.html | - |
| https://sanskritdocuments.org/doc_devii/rAdhAmahAmantrAH.html | - |
| https://sanskritdocuments.org/doc_devii/reNukA108nAmastotra.pdf | - |
| https://sanskritdocuments.org/doc_devii/reNukAkhaDgamAlAmantra.pdf | - |
| https://sanskritdocuments.org/doc_devii/shAntAdurgApraNAmamantraH.html | - |
| https://sanskritdocuments.org/doc_vishhnu/rAmakRRiShNaharimarAThI.html | - |
| https://sanskritdocuments.org/doc_vishhnu/yugalamantrakramaH.html | radha-krishna |
| https://sanskritdocuments.org/doc_z_misc_navagraha/navagrahajapamantra.html | - |
| https://www.santsahitya.in/articles/varkari-sampradaya | - |
| https://sevacart.com/wisdom/mantras/narasimha | - |
| https://shlokam.org/navratri.htm | - |
| https://shlokam.org/shloka/ashta-lakshmi-stotram.htm | - |
| https://shlokam.org/shloka/ayyappa-saranu-ghosha.htm | - |
| https://shlokam.org/shloka/sri-shashti-devi-stotram.htm | - |
| https://shlokam.org/shloka/sri-vasavi-kanyaka-paramesvari-ashtottara-sata-naamaavali.htm | vasavi |
| https://shlokam.org/shloka/venkateswara-ashtottara-sata-namavali.htm | venkateswara |
| https://www.shrigmap.org/resources.html | - |
| https://shubhpanchang.com/chalisa/ramdev-chalisa | - |
| https://shubhpanchang.com/hi/god/hindu-goddes/dash-mahavidhya | - |
| https://srath.com/spirituality/mantra/om-hrim-ritam-mantra | ramakrishna |
| https://www.srigajananmaharajsanstan.com/blog/gajanan-maharaj-aarti-mantra-lyrics-meaning | - |
| https://www.ssbhakthi.com/en/ashtothram/chamundeshwari-ashtottara-shatanamavali | - |
| https://www.swaminarayan.faith/media/3789/janamangal-katha-saar-english.pdf | - |
| http://www.swaminarayan.nu/satsang/index.shtml | - |
| https://www.swamisamarth.co.in/mr/posts/namasmaran | - |
| https://swarnsiddhi.com/mantra/shiva | shiva |
| https://www.tirth.com/blog/kali-mantra | - |
| https://www.tirth.com/blog/shiv-mantra | - |
| https://tirth.com/blog/surya-mantra | - |
| https://www.tirth.com/mantra | - |
| https://www.tirth.com/mantra/ashapura-maa-mantra | ashapura |
| https://www.tirth.com/mantra/ayyappa-mantra | - |
| https://www.tirth.com/mantra/baba-balak-nath-mantra | baba-balak-nath |
| https://www.tirth.com/mantra/bagalamukhi-mantra | - |
| https://www.tirth.com/mantra/banashankari-mantra | banashankari |
| https://www.tirth.com/mantra/chhinnamasta-mantra | - |
| https://www.tirth.com/mantra/chowdeshwari-mantra | - |
| https://www.tirth.com/mantra/dattatreya-mantra | dattatreya |
| https://www.tirth.com/mantra/gajanan-maharaj-mantra | - |
| https://www.tirth.com/mantra/ganga-mantra | - |
| https://www.tirth.com/mantra/garuda-mantra | - |
| https://www.tirth.com/mantra/guru-gorakhnath-mantra | gorakhnath |
| https://www.tirth.com/mantra/jagannath-mantra | - |
| https://www.tirth.com/mantra/jwalamukhi-mantra | - |
| https://www.tirth.com/mantra/kamakhya-mantra | kamakhya |
| https://www.tirth.com/mantra/khandoba-mantra | khandoba |
| https://www.tirth.com/mantra/khatu-shyam-baba-mantra | khatu-shyam |
| https://www.tirth.com/mantra/kubera-mantra | - |
| https://www.tirth.com/mantra/lakshman-mantra | - |
| https://www.tirth.com/mantra/mariamman-mantra | mariamman |
| https://www.tirth.com/mantra/muneeswaran-mantra | muneeswaran |
| https://www.tirth.com/mantra/nag-devta-mantra | - |
| https://www.tirth.com/mantra/naina-devi-mantra | naina-devi |
| https://www.tirth.com/mantra/nandi-mantra | - |
| https://www.tirth.com/mantra/narmada-mantra | narmada |
| https://www.tirth.com/mantra/om-padmanabhaya-namah-mantra | padmanabha |
| https://www.tirth.com/mantra/om-sai-ram-mantra | shirdi-sai-baba |
| https://www.tirth.com/mantra/parvati-mantra | - |
| https://www.tirth.com/mantra/radha-mantra | radha |
| https://www.tirth.com/mantra/ram-krishna-hari-mantra | - |
| https://www.tirth.com/mantra/rukmini-mantra | rukmini |
| https://www.tirth.com/mantra/santoshi-mata-mantra | - |
| https://www.tirth.com/mantra/saptashrungi-mantra | saptashrungi |
| https://www.tirth.com/mantra/sheetla-beej-mantra | sheetala |
| https://www.tirth.com/mantra/sita-mantra | sita |
| https://www.tirth.com/mantra/tara-mantra | - |
| https://www.tirth.com/mantra/tripura-sundari-mantra | - |
| https://www.tirth.com/mantra/varuna-mantra | - |
| https://www.tirth.com/mantra/vishalakshi-beej-mantra | vishalakshi |
| https://www.tirth.com/mantra/yamuna-mantra | - |
| https://www.tirth.com/mantra?bhagwan=dei-goddess-ashapura-maa | - |
| https://www.tirth.com/mantra?bhagwan=dei-goddess-vishalakshi | - |
| https://www.tirth.com/mantra?bhagwan=dei-guru-gorakhnath | - |
| https://www.tirth.com/mantra?bhagwan=dei-khatu-shyam-baba | - |
| https://www.tirth.com/mantra?bhagwan=dei-lord-ayyappa | - |
| https://www.tirth.com/mantra?bhagwan=dei-lord-chaitanya-mahaprabhu-gouranga | - |
| https://www.tirth.com/mantra?bhagwan=dei-lord-padmanabha | - |
| https://www.tirth.com/mantra?bhagwan=dei-sai-baba-of-shirdi | - |
| https://www.tirth.com/mantra?bhagwan=dei-sheetla-mata | - |
| https://www.tirth.com/mantra?bhagwan=dei-vithoba | - |
| https://www.triptotemples.com/webstories/view/powerful-mantras-of-khatu-shyam | - |
| https://validvastu.com/q/japa-mala-placement-types-vastu | - |
| https://vedanta.org/arati | - |
| https://vedicvani.org/blog/powerful-surya-mantras | - |
| https://vedikmarg.in/bhakti/mantra | - |
| https://vedikmarg.in/bhakti/mantra/annapurna-mantra | - |
| https://vedikmarg.in/bhakti/mantra/budh-beej-mantra | budha |
| https://vedikmarg.in/bhakti/mantra/chandra-beej-mantra | chandra |
| https://vedikmarg.in/bhakti/mantra/dhanvantari-mantra | - |
| https://vedikmarg.in/bhakti/mantra/durga-mantra | - |
| https://vedikmarg.in/bhakti/mantra/dwarkadhish-mantra | dwarkadhish |
| https://vedikmarg.in/bhakti/mantra/ganesh-beej-mantra | - |
| https://vedikmarg.in/bhakti/mantra/gayatri-mantra | - |
| https://vedikmarg.in/bhakti/mantra/guru-beej-mantra | brihaspati |
| https://vedikmarg.in/bhakti/mantra/hanuman-beej-mantra | - |
| https://vedikmarg.in/bhakti/mantra/hanuman-mool-mantra | - |
| https://vedikmarg.in/bhakti/mantra/hare-krishna-maha-mantra | krishna |
| https://vedikmarg.in/bhakti/mantra/jagannath-mantra | jagannath |
| https://vedikmarg.in/bhakti/mantra/kaal-bhairav-mantra | kala-bhairava |
| https://vedikmarg.in/bhakti/mantra/kali-mantra | kali |
| https://vedikmarg.in/bhakti/mantra/ketu-beej-mantra | ketu |
| https://vedikmarg.in/bhakti/mantra/kuber-mantra | kubera |
| https://vedikmarg.in/bhakti/mantra/mahalakshmi-beej-mantra | lakshmi |
| https://vedikmarg.in/bhakti/mantra/mangal-beej-mantra | mangal |
| https://vedikmarg.in/bhakti/mantra/navarna-mantra | durga |
| https://vedikmarg.in/bhakti/mantra/om-ghrini-suryaya-namah | surya |
| https://vedikmarg.in/bhakti/mantra/om-kleem-krishnaya-namah | krishna |
| https://vedikmarg.in/bhakti/mantra/om-namah-shivaya | - |
| https://vedikmarg.in/bhakti/mantra/om-namo-bhagavate-vasudevaya | vishnu |
| https://vedikmarg.in/bhakti/mantra/om-namo-narayanaya | vishnu |
| https://vedikmarg.in/bhakti/mantra/om-shri-ramaya-namah | - |
| https://vedikmarg.in/bhakti/mantra/radha-mantra | radha, banke-bihari |
| https://vedikmarg.in/bhakti/mantra/radhavallabh-mantra | - |
| https://vedikmarg.in/bhakti/mantra/rahu-beej-mantra | rahu |
| https://vedikmarg.in/bhakti/mantra/ram-taraka-mantra | - |
| https://vedikmarg.in/bhakti/mantra/sainatha-dashanama-mantra | - |
| https://vedikmarg.in/bhakti/mantra/santoshi-mata-mantra | - |
| https://vedikmarg.in/bhakti/mantra/saraswati-mantra | saraswati |
| https://vedikmarg.in/bhakti/mantra/shani-mantra | shani |
| https://vedikmarg.in/bhakti/mantra/shri-krishna-sharanam-mama | shrinathji |
| https://vedikmarg.in/bhakti/mantra/shukra-beej-mantra | shukra |
| https://vedikmarg.in/bhakti/mantra/surya-beej-mantra | surya |
| https://vhoriginal.com/2026/12/jap-mala-deepak-puja-ke-niyam-chart-hindi.html | - |
| https://vignanam.org/devanagari/shiva-panchakshari-stotram.html | - |
| https://vishwakosh.marathi.gov.in/32473 | - |
| https://warkari.wordpress.com/2023/04/16/haripath | - |
| https://worldofhindus.com/aarti/shiv-mantra | shiva |
