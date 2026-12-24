# Malas: materials, anatomy and how counting works

Data for the bead renderer is in `data/malas.json` (25 materials). This file holds the sources and the parts that data cannot carry.

**Reliability.** Many material pages below belong to sellers. They are good for what a bead looks like, weak for spiritual claims. "Default" marks our own choice, not a finding. Hex colours are our estimates from descriptions; none were sampled from photographs. Local names were written from general knowledge and need a native check, especially `lotus-seed`, `kamalgatta`, `bodhi`, `rosewood` and all modern gemstones.

## 1. Materials

Fields: `shape`; `ratio` = length along the hole / width; `mm` = usual width range for a hand-held mala; `colors` = base, dark, light (navaratna: nine stones in order).

| id | What the renderer must get right | Sources |
|---|---|---|
| rudraksha | Five uneven grooves, unbroken from pole to pole; thorny bumps between; off-round; rough hole. Nepal beads 14-35 mm with deep grooves, Java beads 6-15 mm and finer. Hand malas are usually 7-8 mm, so model the Java look | [vedicshop](https://vedicshop.store/blogs/rudraksha/real-5-mukhi-rudraksha-four-tests), [divinehindu](https://www.divinehindu.in/blogs/news/5-mukhi-rudraksha-benefits), [drgtl](https://drgtl.com/guides/real-vs-fake-rudraksha-identification-guide), [size](https://purusharthbharat.store/blog/how-to-use-a-japa-mala) |
| tulsi | Light, irregular turned wood, visible pores, pith at an off-centre hole; straw to honey, darkening with handling | [divinehindu](https://www.divinehindu.in/blogs/news/original-vs-fake-tulsi-mala-how-to-check), [mayapur.store](https://mayapur.store/165-tulsi-mala), [aalacart](https://aalacart.com/journal/how-to-wear-tulsi-kanthi-mala) |
| chandan | Pale golden brown, very fine close grain, satin | [divinehindu](https://www.divinehindu.in/blogs/news/original-vs-fake-chandan-sandalwood-how-to-check) |
| rakta-chandan | Deep red to red-purple, dense, fine wavy grain, soft sheen; saffron tassel; Devi, Hanuman, Ganesha, Surya | [purusharthbharat](https://purusharthbharat.store/blog/red-sandalwood-mala-meaning-uses), [everestart](https://everestartstudios.com/blogs/product-insights-ritual-guidance/sandalwood-vs-red-sandalwood-vs-agarwood-mala) |
| sphatik | Refractive index 1.544-1.553; wispy veils inside, not round bubbles; 6-8 mm, round or diamond cut. Double refraction is not visible in small beads, so skip it | [divinehindu](https://www.divinehindu.in/blogs/news/original-vs-fake-sphatik-crystal-how-to-check), [aalacart](https://aalacart.com/journal/sphatik-mala), [panditnmshrimali](https://www.panditnmshrimali.com/blog/sphatik-mala-original) |
| kamalgatta | True lotus (Nelumbo) seed: oval, deep brown to near black, 8-12 mm; one listing gives about 15.5 x 11 mm, hence ratio 1.4; yellow tassel on one | [astrovidhi](https://www.astrovidhi.com/product/kamal-gatte-ki-mala), [jupiterkart](https://www.jupiterkart.com/product-page/kamal-gatta-mala-lotus-seed-108), [devshoppe](https://www.devshoppe.com/products/kamal-gatta-lotus-seed-mala-for-mahalakshmi-japas-and-sadhana-ordinary-quality) |
| haldi | Carved root, irregular, matte, yellow, 6.5-8 mm, knotted cotton thread | [indiamart](https://www.indiamart.com/babulalramchand/malas-and-rosaries.html), [tikaimports](https://tikaimports.com/products/knotted-haldi-turmeric-mala-pbm75k), [panditnmshrimali](https://www.panditnmshrimali.com/products/haldi-mala) |
| moti | Layered nacre glow, off-round, faint colour shift | [igtlrc](https://igtlrc.org/pearl), [iigj](https://iigj.org/2026/10/21/how-to-identify-real-pearls) |
| moonga | Opaque, wavy parallel lines like wood grain, tiny pits, waxy to porcelain polish | [ratnagems](https://ratnagems.com/red-coral-moonga-buying-guide), [drgtl](https://drgtl.com/guides/red-coral-moonga-identification), [use](https://validvastu.com/q/japa-mala-placement-types-vastu) |
| vaijayanti | Job's tears (Coix lacryma-jobi): teardrop, porcelain gloss, white, grey or bluish, naturally holed, 7-8 mm | [soulgenie](https://www.soulgenie.com/vaijanti-mala), [Britannica](https://www.britannica.com/plant/Jobs-tears), [philippinestudies.uk](https://philippinestudies.uk/mapping/carving-tears) |
| lava | Vesicular basalt: matte, porous, charcoal; beads sold at 6, 8, 10 mm | [mldcrystal](https://mldcrystal.com/blogs/crystal-guide/lava-stone), [myrollerstone](https://en.myrollerstone.com/Blogs/lava-stone/mala-lava-stone-composition-number-of-beads-uses) |
| rose-quartz | Translucent, turbid, milky pink | [Britannica](https://www.britannica.com/topic/rose-quartz), [geology.com](https://geology.com/gemstones/rose-quartz) |
| tiger-eye | Golden brown, bright band that moves with rotation | [jtr.org](https://jtr.org/us/en/books/certified-gemologist/quartz-family) |
| amethyst | Uneven colour zoning | [quartzpage](http://www.quartzpage.de/amethyst.html) |
| turquoise | Opaque, dark matrix veins; 8 mm misbaha listing | [CIBJO](https://cibjo.org/wp-content/uploads/2023/09/CIBJO-GLB-gem-materials-definitions.pdf), [boutiqueottoman](https://www.boutiqueottoman.com/product/turquoise-stone-33-beads-misbaha) |
| bodhi | "Moon and stars" is a rattan-palm seed, ivory, small holes and black dots, ages to amber; one listing 8 mm high x 10 mm wide, hence ratio 0.8. "Bodhi seed" is a trade family, not the Bodhi tree | [J. Ethnobiology](https://ethnobiomed.biomedcentral.com/articles/10.1186/1746-4269-10-15), [size](https://www.rudraksha-mala-jewelry.com/products/moon-and-star-mala-beads-bodhi-seed), [ageing](https://easternstory.com/story/bodhi-seed-mala-guide) |
| rosewood | Red-brown to dark brown, clear grain, polished, 8 mm | [buddhistmala](https://www.buddhistmala.com/store/rosewood_imported.html), [karmacarpets](https://www.karmacarpets.com/wooden-mala-beads) |
| lotus-seed | The pale beads sold as "lotus seed" are normally the same palm seed as `bodhi`, not Nelumbo. Kept as a separate look; never show it as Lakshmi's kamalgatta | [Wikipedia](https://en.wikipedia.org/wiki/Japamala), [tibetanspirit](https://tibetanspirit.com/products/lotus-seed-wrist-mala), [karmacarpets](https://www.karmacarpets.com/best-mala-beads) |
| agate | Banded; brown, black, green, red; silver separators, matching tassel; carnelian translucent red-brown | [sevensajada](https://sevensajada.dk/collections/agate-tasbih), [bellamysworld](https://bellamysworld.com/blog/different-types-tasbih-beads) |
| olive-wood | Honey or cream with dark streaks, 7-12 mm | [pieceofholyland](https://www.pieceofholyland.com/blogs/christian-articles/what-makes-a-good-olive-wood-rosary), [kufiya](https://www.kufiya.org/products/olive-wood-oasis-prayer-beads) |
| glass-green | Size only: 8 mm glass beads with an 11 mm guru. Look is general knowledge | [himalayanmart](https://himalayanmartonline.com/product/8-mm-glass-108-beads-meditation-prayer-japa-mala) |
| ivory-white | **No source.** Treated as a colour. Do not name or imply real ivory | - |
| navaratna | Nine gems for nine planets | [drgtl](https://drgtl.com/guides/navratna-nine-gems-overview), [talwarsons](https://www.talwarsons.com/blogs/journal/navratna-jewellery-guide) |
| silver | **No source for silver beads.** Steel (sarbloh) malas of 108 exist for simran; this look can serve them | [sikhvirasat](https://sikhvirasat.ca/accessories/maala/sarabloh-mala-108beads-simran) |
| knotted-wool | Prayer rope of wool or silk knots, each tied from 7 or 9 crosses, near-round; Jain white cotton; Sikh wool, black or white | [Wikipedia](https://en.wikipedia.org/wiki/Prayer_rope), [e-sotiriou](https://e-sotiriou.gr/en/pos-plekete-komposkoini-kompos), [jainsattva](https://shop.jainsattva.com/products/white-108-beads-soot-cotton-jain-mala-soot-mala-for-jaap-pooja), [sikhvirasat](https://sikhvirasat.ca/accessories/maala/mala-maala-malairon-wool-large-black-108beads) |

**Material and deity pairing is custom, not rule.** One seller's guide says no pairing is strict ([vedicshop](https://vedicshop.store/blogs/rituals-festivals/mala-mantra-rudraksha-tulsi-sphatik-karungali)); another source says no material makes a mantra work ([mahakatharadio](http://mahakatharadio.com/learn/japa-mala)). Suggest the paired mala first; always let the user change it.

**Defaults for the renderer (opinion).** Thread and tassel colours are defaults except the kamalgatta and red sandalwood tassels. What sells "genuine" is variation: per bead, vary size by about 4%, rotation fully, tint slightly. Repeated identical beads look plastic. On weak phones, bake each bead to a small sprite sheet instead of drawing live 3D.

## 2. Anatomy

| Part | What it is | Source |
|---|---|---|
| Sumeru / meru / guru bead | Extra, usually larger bead where the loop closes. Not counted, not crossed | [Ramakrishna Math encyclopaedia](https://references.rkmm.org/external/manual/a-concise-encyclopaedia-of-hinduism/article/japam%C4%81l%C4%81), [merekrishna](https://merekrishna.in/blogs/merekrishna-blog/japa-mala) |
| Bead numbers | 108; also 54 and 27; 64 and 32 are recorded | same encyclopaedia |
| Knots | Present in knotted haldi malas and others; keep beads apart | [tikaimports](https://tikaimports.com/products/knotted-haldi-turmeric-mala-pbm75k) |
| Bhum counters | Tibetan side strings of 10 small rings, ending in bell and vajra, hung at 21 or 27 beads from the guru bead | [kagyu.org.za](https://kagyu.org.za/johannesburg/the-origins-symbolism-and-use-of-a-buddhist-mala-with-108-beads) |
| ISKCON counter beads | Separate string for rounds, commonly 16 + 4 beads | [ccdas](https://www.ccdas.net/p/japa-counters), [harekrishnajapa](https://www.harekrishnajapa.com/archives/2207) |
| Misbaha | 99 beads, 2 separators making 33/33/33, one long imam bead, tassel; 33-bead form is also common | [British Museum](https://islamicworld.britishmuseum.org/collection/RRM53236), [Wikipedia](https://en.wikipedia.org/wiki/Misbaha) |
| Rosary | Crucifix, then Our Father, 3 Hail Marys, Glory Be; then 5 decades of 1 + 10; 59 beads | [USCCB](https://www.usccb.org/how-to-pray-the-rosary), [Britannica](https://www.britannica.com/topic/rosary), [bead count](https://kathmandurudraksha.com/blog/prayer-beads-in-every-religion) |
| Prayer rope | 33, 50 or 100 knots, a bead every 10 or 25, knotted cross, tassel | [Wikipedia](https://en.wikipedia.org/wiki/Prayer_rope) |
| Jain mala (navkarvali) | 108 for the attributes of the Panch Parmeshthi, plus 3 beads at the top; 27-bead form exists | [jainsattva](https://shop.jainsattva.com/blogs/news/navkarvali-what-is-a-jain-mala-and-why-is-it-called-navkarvali), [types](https://shop.jainsattva.com/blogs/news/jain-mala-guide-types-materials) |
| Sikh mala | 108 or 27 steel or iron, or 99-knot wool; number not fixed. Mala use is promoted only by certain groups, so do not present it as standard practice | [SikhiWiki](https://www.sikhiwiki.org/index.php/Mala) |

## 3. How counting works

**Hand and fingers.** Sources disagree:

- Right hand, bead on the middle finger, moved toward you by the thumb, index finger kept away: [BAPS](https://www.baps.org/Article/2011/Mantra-Part-4-2277.aspx), [Ramakrishna Math](https://references.rkmm.org/external/manual/a-concise-encyclopaedia-of-hinduism/article/japam%C4%81l%C4%81).
- Ring finger and thumb tips joined, bead drawn with the middle finger: [Sanatan Sanstha](https://www.sanatan.org/en/a/186896.html).
- Mala hangs from the ring finger: [Himalayan Institute](https://himalayaninstitute.org/online/string-of-pearls-how-to-use-a-mala); ring finger in Bengal and Assam Shakta use: [divyastotram](https://divyastotram.com/how-to-use-japa-mala).
- Left hand, over the index or middle finger, in Tibetan use: [kagyu.org.za](https://kagyu.org.za/johannesburg/the-origins-symbolism-and-use-of-a-buddhist-mala-with-108-beads). The Himalayan Art resource gives different fingers for different activities: [himalayanart](https://www.himalayanart.org/search/set.cfm?setID=6281).
- Left hand for the Orthodox prayer rope: [e-sotiriou](https://e-sotiriou.gr/en/pos-plekete-komposkoini-kompos).

So the index-finger rule is Hindu, not universal. Offer left and right layouts and show no hand by default.

**The meru.** Most Hindu sources: do not cross it. Touch it, turn the mala round, go back the way you came ([BAPS](https://www.baps.org/Article/2011/Mantra-Part-4-2277.aspx)). A review of the texts notes a mala without a meru may be crossed ([livepanditji](https://www.livepanditji.com/blog/mala-japa-niyam-mala-sanskar-sources)).

In the app: at 108 the meru arrives, the ring stops, a distinct cue plays, and the beads then travel the other way. The next press counts as 1; never force an extra press. The misbaha, rosary and prayer rope run on without reversing (default; no source found that they reverse).

**108 done, 100 credited.** One convention credits 100 per round and lets 8 cover mistakes ([Himalayan Institute](https://himalayaninstitute.org/online/string-of-pearls-how-to-use-a-mala)); Tibetan tallies do the same ([kagyu.org.za](https://kagyu.org.za/johannesburg/the-origins-symbolism-and-use-of-a-buddhist-mala-with-108-beads)). Others count all 108 ([utiltap](https://utiltap.com/mantra-calculator)). The gap is real:

| Goal | At 108 | At 100 |
|---|---|---|
| 1 lakh | 926 malas | 1,000 |
| 1.25 lakh | 1,158 | 1,250 |
| 24 lakh (Gayatri) | 22,223 | 24,000 |

Always store raw presses. Make crediting a display setting, 108 by default.

**Rounds and vows.**

- ISKCON: 16 rounds = 1,728 mantras = 27,648 names, about 2 hours ([guide](https://iskcondesiretree.com/profiles/blogs/how-to-chant-16-rounds-of-japa-daily-a-practical-guide-for-beginn)); 6-8 minutes a round ([harekrishnatemple](https://harekrishnatemple.com/japa.html)). 64 rounds (110,592 names) is treated as a lakh by some and argued strictly by others ([dharmavira](https://www.dharmavira.com/64-rounds-harinam)). The Panchatattva mantra comes before each round and is not counted ([harekrishnamandir](https://harekrishnamandir.org/blog/post/how-to-chant-hare-krishna-mahamantra)).
- Purascharana: a fixed total, often 1 lakh per syllable, with homa at one tenth ([Sanatan Sanstha](https://www.sanatan.org/en/why-is-purashcharan-performed-before-commencing-chanting-of-mantra.html)); 100,000 for most mantras in the [Amritananda forum](https://forum.amritananda.org/d/431-purascaranam-receiving-darsan-and-fulfilling-a-sankalpa); 125,000 as 10 malas a day for 125 days in the [Himalayan Institute](https://himalayaninstitute.org/online/advanced-meditation-how-to-do-a-purashcharana). The goal must be free-form with a daily quota worked out from it.
- After salah: 33 + 33 + 34 ([Misbaha](https://en.wikipedia.org/wiki/Misbaha)). The three phrases must advance on their own, with a cue at each change.

**Aids to counting are themselves debated in Islam.** Positions run from recommended (Jordan's Iftaa Department, naming electronic counters: [fatwa 4272](https://aliftaa.jo/QuestionPrintEn.aspx?QuestionId=4272)), through permissible but fingers better ([islamqa.info 128914](https://islamqa.info/en/answers/128914)), to innovation (al-Albani, as reported by [tasbih.info](https://tasbih.info/guide/are-tasbih-beads-bidah)). All those listed condemn display. The app should make no religious claim for itself and should not push sharing.

**Aloud, whispered, mental.** The Purascaryarnava ranks mental repetition highest ([Ramakrishna Math](https://references.rkmm.org/external/manual/a-concise-encyclopaedia-of-hinduism/article/pura%C5%9Bcary%C4%81r%E1%B9%87ava)); ISKCON teaches chanting loud enough to hear yourself ([krishna.com](http://wp.krishna.com/how-to-chant-on-beads)). Microphone counting would therefore fail many users. Do not depend on it.

**Hidden mala.** The bead bag hides the beads, index finger outside ([krishna.com](http://wp.krishna.com/how-to-chant-on-beads)). A dark, pocketable screen-off mode is the digital equivalent (our analogy).

**Likhit japa.** Writing the mantra is its own practice ([Sivananda](https://articles.sivananda.org/meditation-and-the-mind/likita-japa-a-practical-way-of-meditation)); one school values 1 written as 10 spoken ([utiltap, citing AWGP](https://utiltap.com/mantra-calculator)). Keep written counts separate, never merged by a multiplier.

## 4. Presets this implies

| Preset | Beads | End of round | Reverse |
|---|---|---|---|
| Hindu, Jain | 108 (54, 27) | meru | yes for Hindu; Jain not verified |
| Vaishnava | 108, with 16-round tally | head bead | yes |
| Tibetan | 108, tally by 10s and 100s | guru bead | not verified |
| Tasbih | 33/33/34, 33, 99, 100 | imam bead | no |
| Rosary | 5 x (1 + 10) plus lead-in | medal | no |
| Prayer rope | 33, 50, 100 | cross | no |
| Sikh | 108, 27, or open count | knot | not verified |
| Open | none | none | no |
