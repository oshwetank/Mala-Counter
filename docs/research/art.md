# Sacred pictures: sources, method, doubts

Pictures: `assets/deity/<id>.jpg`, 480x640, progressive JPEG, at most 45 KB each. Records: `assets/deity/CREDITS.json`.

## Method
- Sources: Wikimedia Commons API (`extmetadata` licence, artist, date), Metropolitan Museum API (`isPublicDomain`, CC0), Cleveland Museum of Art Open Access (CC0), Art Institute of Chicago API (`is_public_domain`, CC0), Library of Congress ("no known restrictions"), Wellcome Collection (Public Domain Mark only), Minneapolis Institute of Art (Public Domain), and old books at the Internet Archive.
- Books that paid off: E. A. Rodrigues, The Complete Hindoo Pantheon (Madras 1842; captioned colour plates of the planets and direction guardians); T. A. Gopinatha Rao, Elements of Hindu Iconography (1914-16); H. Krishna Sastri, South-Indian Images of Gods and Goddesses (1916); N. Macnicol, Psalms of Maratha Saints (1919).
- Rule: artist died 60+ years ago, or an anonymous / press work published 60+ years ago (India), and published before 1931 (US). CC-BY, CC-BY-SA, undated modern bazaar prints and watermarked files were rejected. Museum CC0 copies were preferred over Commons uploads when both existed.
- Identity: taken from the museum or uploader's title and checked against the attributes visible in the picture (weapons, mount, colour, number of heads and arms).
- Editing: crop, resize, a light blur where the printing dots would waste bytes, and mild contrast levelling on a few thangkas. Small dust specks on the white paper of the Rodrigues plates were removed, and kolhapur-mahalakshmi was made greyscale with more contrast. Nothing was repainted. Every crop was looked at.
- `focus` is the centre of the main face in the crop; `tint` is a darkened dominant colour from the edges.
- Wikimedia limits downloads of full-size originals; use the listed thumbnail sizes (960, 1280, 1920 px) and obey `Retry-After`.

## Missing: no good free picture found
- Hindu: chamunda, bahuchara, khodiyar, meenakshi, dhanvantari, lakshmana, vishwakarma, manasa, navagraha (as a group), varahi, kamadhenu, naga-devata, all nine navadurga, most jyotirlingas and regional mothers.
- Saints: shirdi-sai-baba, sarada-devi, tukaram, dnyaneshwar, adi-shankaracharya, ramanuja, gorakhnath, ramana-maharshi, swami-samarth, gajanan-maharaj, lokenath, swaminarayan, jalaram, raghavendra, neem-karoli-baba.
- Jain: all missing Tirthankaras except chandraprabha and neminatha. Their images differ only by a small emblem, so an unnamed one must not be used.
- Christian: divine-mercy (painted 1943, probably still protected), infant-jesus, velankanni, our-father, glory-be.
- Not every one of these names was searched in every source: Wikimedia limited us for the whole session, and its categories after "Adi Shankara" were not read.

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
- sita is a detail of a Kalighat painting of Rama's court; Rama's sleeve shows at the left edge. The Commons print called "Sita in exile" is documented as a copy of Ravi Varma's Shakuntala, so it was rejected.
- sita-ram shows the whole court. Lakshmana is painted green like Rama; the museum says so too.
- durga, kartikeya, kalki, shani: attributed to Raja Ravi Varma (d. 1906) on Commons with no exact date. Public domain follows from his death; the attribution is the uploader's.
- varaha: "circa 1930", so it may be slightly after the US 1931 line. Indian protection had lapsed before 1996, so US copyright was not restored.
- ambika, hanuman, shiva, matsya, kurma, gaja-lakshmi: dates (c. 1910s) come from uploaders, not from a museum.
- durga shows the goddess with two lions, not the buffalo-slaying form.
- kala-bhairava is a Nepalese festival mask of Bhairava, not the Kashi form with a dog.
- tripura-bhairavi is titled only "Bhairavi", from a Mahavidya series.
- lakshmi-narayan is Vishnu resting on Shesha, with Lakshmi beside him and Brahma above.
- krishna is cropped from a Radha-Krishna print; Radha's arm shows at the right edge.
- kali and tara include severed heads or blood, as their iconography requires.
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
- chhinnamasta (Wellcome w46aj5h6, public domain) was found and left out: severed head and blood, and a couple below her. The owner confirmed on 25 Dec 2026 that she stays without a picture.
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
