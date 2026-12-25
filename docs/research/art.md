# Sacred pictures: sources, method, doubts

Pictures: `assets/deity/<id>.jpg`, 480x640, progressive JPEG, at most 45 KB each. Records: `assets/deity/CREDITS.json`.

## Method
- Sources: Wikimedia Commons API (`extmetadata` licence, artist, date), Metropolitan Museum API (`isPublicDomain`, CC0), Cleveland Museum of Art Open Access (CC0), Art Institute of Chicago API (`is_public_domain`, CC0), Library of Congress ("no known restrictions").
- Rule: artist died 60+ years ago, or an anonymous / press work published 60+ years ago (India), and published before 1931 (US). CC-BY, CC-BY-SA, undated modern bazaar prints and watermarked files were rejected. Museum CC0 copies were preferred over Commons uploads when both existed.
- Identity: taken from the museum or uploader's title and checked against the attributes visible in the picture (weapons, mount, colour, number of heads and arms).
- Editing: crop, resize, a light blur where the printing dots would waste bytes, and mild contrast levelling on a few thangkas. Nothing was repainted. Every crop was looked at.
- `focus` is the centre of the main face in the crop; `tint` is a darkened dominant colour from the edges.
- Wikimedia limits downloads of full-size originals; use the listed thumbnail sizes (960, 1280, 1920 px) and obey `Retry-After`.

## Missing: no good free picture found
vitthal, venkateswara, ayyappa, gayatri, chhinnamasta, chamunda, khandoba, infant-jesus, parashurama, vamana, ik-onkar, `allah` calligraphy.
- vitthal: one lead, [Panduranga.jpg](https://commons.wikimedia.org/wiki/File:Panduranga.jpg), painted in Tiruchirappalli 1820-25, public domain. The Commons file is only 311 px wide and the server refused the download. It needs a larger scan, or a photographer's permission for the Pandharpur image.
- venkateswara: only a c.1910 print where the deity is about 300 px wide.
- khandoba, gayatri: only small scans, undated or dated loosely.
- parashurama: better leads, public domain on Commons, not yet seen because Wikimedia limited our downloads: `Indian School, late 18th century - Parashurama, the sixth avatar of Vishnu. - RCIN 1005113.h - Royal Collection.jpg` (1210x1650) and `Mughal artist - Parashurama, the sixth incarnation of Vishnu. - RCIN 1005115.i - Royal Collection.jpg` (1092x1650).
- parashurama, vamana: free Ravi Varma prints exist (`Parashurama with axe.jpg`, `Vamana — Raja Ravi Varma.jpg`) but are about 460 px wide and were not downloaded because of the rate limit.
- Searched at the Cleveland Museum and the Art Institute of Chicago, and rejected after looking at them: vamana (Cleveland 2009.315: he is a tiny figure in the scene), parashurama and vamana (Cleveland 2003.114.b: a rough woodcut of all ten avatars), chamunda (Chicago 151423 and 214077: broken Nepalese plaques of the skeletal form, not the Mata worshipped at Chotila). Neither museum returned a picture of vitthal, venkateswara, ayyappa, gayatri, khandoba or chhinnamasta under those names.
- allah: nothing found whose full reading could be verified. The Met cenotaph cover carries Quranic text that was not transcribed.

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
- kali, tara and hanuman include severed heads or blood, as their iconography requires.
- tripura-bhairavi has a few small black specks from the original print.
- manjushri is the four-armed form with bow and arrow; the title is the museum's.
- mahavira is a manuscript page with old losses at the top.
- surya is small and dark red in a mandala of 1379.
- Photographs of Harmandir Sahib and the Kaaba were found too, but no entry uses them, so they are not in the repository.
