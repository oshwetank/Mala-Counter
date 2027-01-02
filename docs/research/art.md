# Sacred pictures: sources, method, doubts

Pictures: `assets/deity/<id>.jpg`, 480x640, progressive JPEG, about 32 KB each and up to 75 KB for busy photographs. Records: `assets/deity/CREDITS.json`.

## Method
- Sources: Wikimedia Commons API (`extmetadata` licence, artist, date), Metropolitan Museum API (`isPublicDomain`, CC0), Cleveland Museum of Art Open Access (CC0), Art Institute of Chicago API (`is_public_domain`, CC0), Library of Congress ("no known restrictions"), Wellcome Collection (Public Domain Mark only), Minneapolis Institute of Art (Public Domain), and old books at the Internet Archive.
- Books that paid off: E. A. Rodrigues, The Complete Hindoo Pantheon (Madras 1842; captioned colour plates of the planets and direction guardians); T. A. Gopinatha Rao, Elements of Hindu Iconography (1914-16); H. Krishna Sastri, South-Indian Images of Gods and Goddesses (1916); N. Macnicol, Psalms of Maratha Saints (1919).
- Rule for old pictures: artist died 60+ years ago, or an anonymous / press work published 60+ years ago (India), and published before 1931 (US). Museum CC0 copies were preferred over Commons uploads when both existed.
- Rule for photographs of temples and murtis (since 0.3.2, chosen by the owner one by one): CC0, public domain, CC BY, CC BY-SA or GODL-India, with the maker named. The app names title, maker and licence with links under Settings, "Picture credits" (`dist/credits.js`, made by `build.mjs`, which stops the build when a CC BY picture has no maker). `place` in the record says what is shown.
- Not used, whatever the licence tag says: a foreign watermark, "author unknown" on a recent photograph, a copy from a website or a printer, a file named after another deity than the one shown. Free-licence pictures stay under their own licence; whoever reuses them must name the maker.
- Identity: taken from the museum or uploader's title and checked against the attributes visible in the picture (weapons, mount, colour, number of heads and arms).
- Editing: crop, resize, a light blur where the printing dots would waste bytes, and mild contrast levelling on a few thangkas. Small dust specks on the white paper of the Rodrigues plates were removed, and kolhapur-mahalakshmi was made greyscale with more contrast. Nothing was repainted. Every crop was looked at.
- `focus` is the centre of the main face in the crop; `tint` is a darkened dominant colour from the edges.
- Wikimedia limits downloads of full-size originals; use the listed thumbnail sizes (960, 1280, 1920 px) and obey `Retry-After`.

## Murtis, not buildings (1.0.0)
On 28 December 2026 the owner asked for the murti or idol itself and no pictures of temple buildings, and asked for the rest to be added without another round of choices. All 38 building photos are gone. The owner will look through them afterwards.

- **No free photograph of the shrine's own murti was found** for these; they share the picture of the parent form (`same_as` in the record), and `place` never claims that it is that temple:
  - a decorated linga, temple not named: mahakal, kedarnath;
  - Durga of Adi Chitteswari temple, Kolkata: kamakhya, mumbadevi, saptashrungi, yogeshwari;
  - Devi Parashakti at Navaratri: abirami, akhilandeshwari, mookambika, kanyakumari;
  - sharadamba for sharda-maihar; krishna (Mathura) for dwarkadhish.
- **From another temple or festival of the same deity:** pashupatinath (Mandsaur, not Kathmandu), chamundeshwari (a village festival, not Mysuru), sharadamba (Mangaluru Dasara, not Sringeri), ashapura (Bengaluru, not Kutch), banashankari (Shakambhari at Nagewadi, not Badami).
- **Named by the photographer only:** mallikarjuna, badrinath, nanda-devi, bala-tripura-sundari, danteshwari.
- **Without a picture:** batuk-bhairav (the photos found were turned down twice), nakoda-bhairav, narmada, mahalasa, meldi. They show the lettered tile.
- shiva is Shiva alone in meditation (Parmarth Niketan, Rishikesh), as the owner asked in words; the linga chosen on the page now serves the jyotirlingas.
- shashthi shows Surya, who is worshipped with her at Chhath, not Chhathi Maiya herself.
- **Weak rights: gayatri.** Commons tags the bazaar print (about 1950) as public domain; its source is a dealer's page and it is signed. In India a work of a named artist is protected for 60 years after the artist's death. The owner chose it knowing this. The safe step is another picture.

### Shrines: what changed on 1 January 2027 (1.3.0)

The owner asked for pictures of Somnath, Kedarnath and the other shrines instead of one Shiva everywhere.

- **The temples' own web sites give no free pictures.** Somnath: personal, non-commercial use only. Tirumala and Vaishno Devi: written permission or consent. Kashi Vishwanath: all rights reserved. Badrinath-Kedarnath and Mahakaleshwar: no licence found. Puri, Siddhivinayak, Shirdi and Uttarakhand Tourism: the terms could not be read. Nothing was taken from them; all new pictures come from Wikimedia Commons and The Met.
- **The murti or the linga stands first, as the owner asked on 28 December 2026; the real temple is a further choice, one swipe away** (31 in `data/places.json`, `for` = whose). Somnath, Kedarnath, Badrinath, Kashi, Puri, Tirumala and the others are there.
- Each jyotirlinga without a free picture of its own linga now has a different linga instead of one for all. **They were taken at other places, and the credits say where** (Elephanta for Omkareshwar, Hampi for Grishneshwar, Kolanupaka for Trimbakeshwar and so on). A natural rock from Churdhar was found for Kedarnath but not used: it looks so much like Kedarnath's own that it would mislead. Kedarnath keeps the decorated linga shared with Mahakal.
- Second murtis and prints, also a swipe away (`data/pictures-more.json`): Siddhivinayak's own murti, Ram Lalla of Ayodhya, prints of Ganesha, Lakshmi and Kartikeya, Vitthal with Rukmini.
- Not the main shrine's murti, and said so in the credits: Vaishno Devi, Vishalakshi, Vitthal, Padmanabha, Banke Bihari, Chintpurni.
- Open: Satyanarayan and Vishnu show the same print. No better free picture yet for Yamuna, Kaveri, Umiya, Karni Mata, Ghantakarna, Banashankari, Kaila Devi, Sachiya Mata, Naga Devata, Kheer Bhavani. Batuk Bhairav: the only one found is fierce, and the owner asked for calm, so none is shown. Commons often refused searches, so better ones may exist.

### Places of the other faiths (1.3.0)

- The owner (third list) wants Muslim pictures to differ from one dhikr to another, and more pictures for Waheguru. `for` in `data/places.json` says which entry a place belongs to, the first named first; a place without `for` belongs to all entries of Islam or of the Sikh faith. **No being is shown in any Islamic picture**; crowds are far below and tiny.
- `only` = the traditions a place is shown to. Karbala and Najaf: Shia, or whoever chose all. Jain temples: Murtipujak (Girnar also Digambar), because Sthanakvasi and Terapanth do not worship in temples. St Peter's and Velankanni: Catholic.
- **Waheguru: gurdwaras only, never a picture of a Guru.** The [Sikh Rehat Maryada](https://sgpc.net) calls bowing before pictures of the Gurus contrary to gurmat (read by our helper, not by a Sikh scholar).
- Left out on purpose: the Potala (a flag on its roof), a close view of Harmandir Sahib whose maker sets conditions beyond the licence, a dim old photo of Bethlehem, Lourdes (patients can be recognised), a dome with Quranic text cut by the frame, the door of the Kaaba (hands, cut text).
- Doubts: Makkah from above is of 2010 and by night of 2012, before the mosque was enlarged; Girnar names no maker, so the uploader is credited. Not found or not reached: Ajmer Sharif, Patna Sahib, Bangla Sahib, Shikharji, Shravanabelagola, Sanchi, Deekshabhoomi, Santhome.
- The names of the places in all scripts are written by hand and wait for native readers.

### Turned down for their rights
- Scans of posters or cards uploaded as "own work": `Shri_Mangesh.jpg`, `Devi_Kanyakumari_-_Laminated_Poster.jpg`, `Khodiyaar_Ji.jpg`, `Abirami_Ma.jpg`, `Lord_Shiv_Shanker_-_panoramio.jpg`, `Shri.Rameshwar-01.jpg`.
- `Goddess_Akilandeswari.jpg` ("free to use without commercial purposes"), `Shakambaridevi.jpg` (from a website), `Kollur_Mookambika_painting.jpg` (age of the painting not shown).
- hanuman `Salasar_Balaji.jpg` (watermark), ayyappa `Ayyappan_images.jpg`, navkar `Carved-in-white-marble7.jpg`, abhinandananatha `Abhinandan_Swami.jpg` (makers unknown), golu-devta `GoluDev.jpg` (damaged file). Others are used instead.

### Leads
- shirdi-sai-baba: `Baba stone.jpg` on Commons, taken before 1918, photographer unknown. Only a 330 px copy could be downloaded and no early printing was found that proves the US status.
- sarada-devi: `Holy mother sarada.jpg` on Commons gives no author, only "probably 1890" and a website as source.
- tukaram, navagraha: Ravi Varma Press prints on Commons (`Tukaram by Raja Ravi Varma.jpg`, `Navagraha.jpg`), about 450 px wide, dated only "before 1945". A museum copy with a date would settle both.
- kamadhenu: Wellcome x4hb4e7t and Met 78260 show the cow with all gods, but are titled Go-Lakshmi, and are landscape format.
- vitthal in colour: theindianportrait.com item 6310 claims all rights; the V&A set from Tiruchirappalli is for non-commercial use. Permission would be needed.

### Rejected after looking
- Commons `Jnandev.jpg` (Ravi Varma Press, captioned Shri Dnyandev) shows a mature man with moustache and red turban, unlike the young Dnyaneshwar. The caption alone was not enough.
- Wellcome hg6jkd24 was first chosen for venkateswara. Nothing on it names him: it has disc, conch, two consorts, Garuda and Hanuman, which fits other forms of Vishnu. Replaced by the Met picture.
- Wellcome print "Shukra and Rambha": the sage Shuka, not the planet. Wellcome "Chamunda" (V0046297): a Devi on a tiger, and its caption does not name Chamunda. Two Wellcome prints called Mahalakshmi are not the Kolhapur image.
- Commons `Ayyappa Swamy bazaar art c.1950's.jpg`: too recent for the US.
- Cleveland 2009.315 and 2003.114.b (vamana, parashurama), Chicago 151423 and 214077 (chamunda): tiny, rough or broken.
- allah: no calligraphy whose full reading could be verified. Such entries stay without a figure in any case.

## Doubts
- Photographs of murtis (0.3.2): the licence is the photographer's. Indian law allows photographs of sculpture kept permanently in a place open to the public (Copyright Act 1957, section 52(1)(s) and (t)); some temples forbid cameras inside all the same.
- vaishno-devi, khatu-shyam and others show a statue, a cave or a replica near the shrine and not the shrine's own murti: `place` says so.
- All nine navpad entries share one file (`same_as` in the record): the Siddhachakra, which holds all nine padas.
- shitalanatha looks computer-made; the uploader calls it own work.
- divine-mercy: Kazimirowski died in 1939; painted 1934, so US status is open. ramana-maharshi: photograph by G. G. Welling, 1948.
- jeen-mata (195 px), ghantakarna (207 px) and brahmacharini (372 px wide) are small files and look soft.
- sita is a detail of a Kalighat painting of Rama's court; Rama's sleeve shows at the left edge. The Commons print called "Sita in exile" is documented as a copy of Ravi Varma's Shakuntala, so it was rejected.
- sita-ram shows the whole court. Lakshmana is painted green like Rama; the museum says so too.
- kalki, shani: attributed to Raja Ravi Varma (d. 1906) on Commons with no exact date; the attribution is the uploader's.
- varaha: "circa 1930", so it may be slightly after the US 1931 line. Indian protection had lapsed before 1996, so US copyright was not restored.
- ambika, matsya, kurma, gaja-lakshmi: dates (c. 1910s) come from uploaders, not from a museum.
- tripura-bhairavi is titled only "Bhairavi", from a Mahavidya series.
- lakshmi-narayan is Vishnu resting on Shesha, with Lakshmi beside him and Brahma above.
- tara includes severed heads, as her iconography requires.
- tripura-bhairavi has a few small black specks from the original print.
- manjushri is the four-armed form with bow and arrow; the title is the museum's.
- mahavira is a manuscript page with old losses at the top.
- surya is small and dark red in a mandala of 1379.
- chitragupta, mangal, tripura-sundari: the name comes from an inscription or caption on the picture. For chitragupta the museum title reads "Chandragupta (?)", but the pencil note reads "Chethragooptha" and he is writing. tripura-sundari is inscribed "Shri Vidya Devi", which is a name of the same goddess.
- ayyanar is the same god on an elephant, captioned Aiyanar.
- vamana shows the giant Trivikrama form, not the dwarf.
- chaitanya is the six-armed form (Shadbhuja), not the usual dancing saint.
- chhinnamasta (Wellcome w46aj5h6) shows the severed head and the blood, as her form requires; the owner asked for it on 25 Dec 2026. Cropped above the couple below her.
- chandraprabha is cropped to the chest from a 600 px copy, so it is slightly soft.
- kashi-vishwanath: a human-looking bust with moustache and snakes. The identity rests on the Met's title.
- satyanarayan is a black and white line print; hayagriva, nandi, rukmini, sudarshana, bhadrakali and vitthal are black and white book plates.
- vitthal and kolhapur-mahalakshmi are pictures of the actual temple images; the second is a weak, grainy plate.
- subhadra is the middle face between Jagannath and Balarama.
- kubera: the Met dates it "12th century (?)".
- parashurama, khandoba, garuda, indra, virabhadra: Wellcome gives only wide date ranges.
- balarama and vamana: Minneapolis marks them Public Domain, not CC0.
- ramakrishna: the uploader credits Abinash Chandra Dna and says 1885; other sources say 1883-84. The same portrait was printed in San Francisco in 1912.
- shesha is the plate captioned Ananta, another name of Shesha.
- Photographs of Harmandir Sahib and the Kaaba were found too, but no entry uses them, so they are not in the repository.
