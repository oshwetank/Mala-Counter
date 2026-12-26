# Sacred pictures: sources, method, doubts

Pictures: `assets/deity/<id>.jpg`, 480x640, progressive JPEG, at most 45 KB each. Records: `assets/deity/CREDITS.json`.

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

## Missing: no picture the owner has approved yet
- Hindu: chamunda, pratyangira, bala-tripura-sundari, manasa, shashthi, nageshwar, batuk-bhairav (first choice turned down); varahi, abirami, kanyakumari, golu-devta; bahuchara, khodiyar, vishwakarma, lakshmana, mookambika, vindhyavasini (only modern prints with unclear rights were found at first); meldi (nothing found).
- Saints: swami-samarth. Jain: navkar, abhinandananatha.

### Held back after a second look at the file page
- hanuman, `Salasar_Balaji.jpg`: the watermark of the temple's own live-darshan account; the uploader is somebody else.
- ayyappa, `Ayyappan_images.jpg`: the file page says "Author unknown".
- navkar, `Carved-in-white-marble7.jpg`: copied from a community website, author unknown.
- abhinandananatha, `Abhinandan_Swami.jpg`: source "friend", author unknown, tagged public domain.
- golu-devta, `GoluDev.jpg`: the file on Commons is damaged, with torn lines across the murti.

### Leads
- shirdi-sai-baba: `Baba stone.jpg` on Commons, taken before 1918, photographer unknown. Only a 330 px copy could be downloaded and no early printing was found that proves the US status.
- sarada-devi: `Holy mother sarada.jpg` on Commons gives no author, only "probably 1890" and a website as source.
- tukaram, navagraha: Ravi Varma Press prints on Commons (`Tukaram by Raja Ravi Varma.jpg`, `Navagraha.jpg`), about 450 px wide, dated only "before 1945". A museum copy with a date would settle both.
- manasa: Wellcome sjp8249c is captioned "MANASA" but is crude work.
- kamadhenu: Wellcome x4hb4e7t and Met 78260 show the cow with all gods, but are titled Go-Lakshmi, and are landscape format.
- varahi: Gopinatha Rao vol. I part 2, plate CXIX, a very small photograph.
- vitthal in colour: theindianportrait.com item 6310 claims all rights; the V&A set from Tiruchirappalli is for non-commercial use. Permission would be needed.

### Rejected after looking
- Commons `Jnandev.jpg` (Ravi Varma Press, captioned Shri Dnyandev) shows a mature man with moustache and red turban, unlike the young Dnyaneshwar. The caption alone was not enough.
- Wellcome hg6jkd24 was first chosen for venkateswara. Nothing on it names him: it has disc, conch, two consorts, Garuda and Hanuman, which fits other forms of Vishnu. Replaced by the Met picture.
- Wellcome print "Shukra and Rambha": the sage Shuka, not the planet. Wellcome "Chamunda" (V0046297): a Devi on a tiger, and its caption does not name Chamunda. Two Wellcome prints called Mahalakshmi are not the Kolhapur image.
- Commons `Ayyappa Swamy bazaar art c.1950's.jpg`: too recent for the US.
- Cleveland 2009.315 and 2003.114.b (vamana, parashurama), Chicago 151423 and 214077 (chamunda): tiny, rough or broken.
- allah: no calligraphy whose full reading could be verified. Such entries stay without a figure in any case.

### Hanuman
The owner asked for a picture without blood. Now: the Ravi Varma Press print "Mahavir Hanuman" with the mountain and the mace, named on the print itself. Its date is uncertain (Commons: 1910s, a dealer: 1920s). Before it, a print of him opening his chest was used (Commons `Ravivarmapress.jpg`).

## Doubts
- Photographs of murtis (0.3.2): the licence is the photographer's. Indian law allows photographs of sculpture kept permanently in a place open to the public (Copyright Act 1957, section 52(1)(s) and (t)); some temples forbid cameras inside all the same.
- mallikarjuna, vaishno-devi, khatu-shyam and others show a statue, a cave or a replica near the shrine and not the shrine's own murti: `place` says so.
- All nine navpad entries share one file (`same_as` in the record): the Siddhachakra, which holds all nine padas.
- shitalanatha looks computer-made; the uploader calls it own work.
- divine-mercy: Kazimirowski died in 1939; painted 1934, so US status is open. ramana-maharshi: photograph by G. G. Welling, 1948.
- jeen-mata (195 px), ghantakarna (207 px) and brahmacharini (372 px wide) are small files and look soft.
- sita is a detail of a Kalighat painting of Rama's court; Rama's sleeve shows at the left edge. The Commons print called "Sita in exile" is documented as a copy of Ravi Varma's Shakuntala, so it was rejected.
- sita-ram shows the whole court. Lakshmana is painted green like Rama; the museum says so too.
- durga, kartikeya, kalki, shani: attributed to Raja Ravi Varma (d. 1906) on Commons with no exact date. Public domain follows from his death; the attribution is the uploader's.
- varaha: "circa 1930", so it may be slightly after the US 1931 line. Indian protection had lapsed before 1996, so US copyright was not restored.
- ambika, hanuman, shiva, matsya, kurma, gaja-lakshmi: dates (c. 1910s) come from uploaders, not from a museum.
- durga shows the goddess with two lions, not the buffalo-slaying form.
- tripura-bhairavi is titled only "Bhairavi", from a Mahavidya series.
- lakshmi-narayan is Vishnu resting on Shesha, with Lakshmi beside him and Brahma above.
- tara includes severed heads, as her iconography requires.
- tripura-bhairavi has a few small black specks from the original print.
- manjushri is the four-armed form with bow and arrow; the title is the museum's.
- mahavira is a manuscript page with old losses at the top.
- surya is small and dark red in a mandala of 1379.
- venkateswara: named by the Met and made at Tirupati; upper hands hold disc and conch, lower right hand gives, lower left rests at the hip.
- chitragupta, mangal, tripura-sundari: the name comes from an inscription or caption on the picture. For chitragupta the museum title reads "Chandragupta (?)", but the pencil note reads "Chethragooptha" and he is writing. tripura-sundari is inscribed "Shri Vidya Devi", which is a name of the same goddess.
- ayyappa is a bronze of Shasta from Sasthamkotta, Kerala. The book says Shasta, not Ayyappa, and he stands with bow and arrow, not in the seated Sabarimala pose.
- ayyanar is the same god on an elephant, captioned Aiyanar.
- vamana shows the giant Trivikrama form, not the dwarf.
- chaitanya is the six-armed form (Shadbhuja), not the usual dancing saint.
- gayatri is one roundel of a print and is identified by the Sanskrit caption beneath it; it is the morning form on a swan, not the five-headed one. Part of the caption shows.
- chhinnamasta (Wellcome w46aj5h6) shows the severed head and the blood, as her form requires; the owner asked for it on 25 Dec 2026. Cropped above the couple below her.
- yamuna (Gopinatha Rao, 1916, plate CLV) was found and left out: the stone is too worn to show a face.
- chandraprabha is cropped to the chest from a 600 px copy, so it is slightly soft.
- kashi-vishwanath: a human-looking bust with moustache and snakes. The identity rests on the Met's title.
- satyanarayan is a black and white line print; hayagriva, nandi, rukmini, sudarshana, bhadrakali, vitthal and ayyappa are black and white book plates.
- vitthal and kolhapur-mahalakshmi are pictures of the actual temple images; the second is a weak, grainy plate.
- subhadra is the middle face between Jagannath and Balarama.
- kubera: the Met dates it "12th century (?)".
- parashurama, khandoba, garuda, indra, virabhadra: Wellcome gives only wide date ranges.
- balarama and vamana: Minneapolis marks them Public Domain, not CC0.
- ramakrishna: the uploader credits Abinash Chandra Dna and says 1885; other sources say 1883-84. The same portrait was printed in San Francisco in 1912.
- shesha is the plate captioned Ananta, another name of Shesha.
- Photographs of Harmandir Sahib and the Kaaba were found too, but no entry uses them, so they are not in the repository.
