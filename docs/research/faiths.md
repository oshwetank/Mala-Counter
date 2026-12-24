# Faiths other than Hindu: findings for data and UI

Data: `data/deities/{islam,sikh,jain,buddhist,christian,other}.json`, `data/traditions.json`. Mantra sources are in each mantra's `src`; `""` means no source was seen.

## Optional fields added to the contract

| Field | On | Meaning |
|---|---|---|
| `phases` `[{t,la,n}]` | mantra | Ordered steps in one round. `n` of the mantra = sum of the phases. |
| `free` | mantra | The source prescribes no count. `n` is only our default; let the user change it and never call it "required". |
| `mean`, `no` | entry | Short English meaning; position in an ordered list (99 names, 24 Tirthankaras, matching traditional order). |
| `seq` | entry | The counter steps through every entry of that `group`, one per bead (`asma-ul-husna` walks the 99 names). |
| `symbol`, `symbolD` | entry | Emblem to draw; `symbolD` is the Digambara variant. |
| `hue` | entry | True traditional colour when `color` is a darkened stand-in for legibility (gold, white, ...). |
| `gunas` | entry | Number of attributes of a Jain navpad (12, 8, 36, 25, 27 = 108). |

`terms.count` in traditions.json is the name of the practice. `rounds`: `reverse` = turn back at the head bead, `continue` = keep going.

## Islam: zikr / tasbih

- **Beads:** 33, 99 or 100, with dividers after 33 and 66. The head bead (imam) is not counted.
- **Direction:** one direction; the round closes at the imam and starts again: `continue`.
- **Hand:** right hand; counting on fingers is preferred by many scholars. Beads are widely allowed as an aid; some (al-Albani) call them an innovation.
- **Counts:** Bukhari 5361 gives 33 SubhanAllah, 33 Alhamdulillah, 34 Allahu Akbar at bedtime. Muslim 2727a has the same counts and names the takbir first. After salah: 33/33/34 (Muslim 596a) or 33/33/33 plus the tahlil once (Muslim 597a). The Shia Tasbih al-Zahra order is 34 Allahu Akbar, 33 Alhamdulillah, 33 SubhanAllah (Sistani, ruling 1108), so it is a separate entry.
- **Terms:** "zikr" and "tasbih" in India (Arabic "dhikr"). Not "japa", not "mantra", not "deity".
- **Do not:** picture Allah, any prophet or companion; put the text on a lock screen or wallpaper by default (the name of Allah showing in a toilet is disliked, so offer a hide-text mode); cut off Quran or adhan audio; push streaks as showing off; claim a reward or fixed number that has no source.

## Sikh: naam simran

- **Beads:** 108, 27 (often iron, worn at the wrist), 99-knot wool.
- **Status of the mala:** Sikh Encyclopedia rejects mechanical bead counting. Keep the count quiet on this screen and let the Naam lead.
- **Direction:** no Sikh source found for turning back at the head bead. Set to `continue`; editorial choice.
- **Images:** the Rehat Maryada bars idols and bowing to pictures. The SGPC directive of 28 Dec 2025 prohibits films, animation and AI visuals of the Gurus, their families and Guru Granth Sahib. All entries are `aniconic`; draw only the Ik Onkar (or the Khanda, a later emblem).
- **Terms:** "simran", "naam japna". Not "deity", "puja" or "murti".
- **Do not:** add entries for individual Gurus as if they were deities, animate or generate Gurus, set Gurbani as decoration, alter its spelling, or mix it with Hindu entries. Greetings (Fateh, Sat Sri Akal) are deliberately not offered as counted text.

## Jain: jaap / navkarvali

- **Beads:** 108, also 27. 108 = Arihant 12 + Siddha 8 + Acharya 36 + Upadhyaya 25 + Sadhu 27.
- **Direction:** handling of the meru varies between communities; `reverse` is the default, make it switchable.
- **Navkar:** Shvetambara recite nine lines, Digambara commonly the first five ("Namokar"). Both variants are present. It salutes qualities, names no person and asks for nothing.
- **Navpad colours:** white, red, yellow, green, black, then white for the four virtues; 20 malas a day during Oli.
- **Tirthankara emblems where Digambara lists differ:** 5 ruddy goose, 10 wishing tree, 14 bear, 18 fish. Digambara also give Suparshvanatha as green and Mallinatha as gold.
- **Images:** Sthanakvasi and Terapanthi reject image worship: offer emblem-only mode. Digambara figures are unadorned with lowered eyes; Shvetambara figures are adorned with open eyes. Never dress a Digambara image or mix the two.
- **Do not:** suggest pearl, coral, ivory, silk or leather; show food or flowers being harmed; say a Tirthankara "grants wishes" (Padmavati, Ghantakarna and others are protectors, not Tirthankaras).

## Buddhist

- **Beads:** 108 plus an uncounted guru bead; 27, 54 and 21 for the wrist. Turn round at the guru bead, never cross it: `reverse`.
- **Hand and counters:** left hand is usual in Tibetan practice. Counter strings of ten rings record rounds and tens. Some Tibetan practitioners log 100 per round of 108 to allow for slips: useful as a setting.
- **Materials:** crystal for peaceful, lotus seed for increasing, red sandalwood for magnetising, rudraksha for wrathful; bodhi seed suits all.
- **Colours:** Shakyamuni gold, Medicine Buddha lapis, Amitabha red, Manjushri orange, Avalokiteshvara white.
- **Ambedkarite Buddhists:** the 22 vows reject Hindu deities and the idea that Buddha is an avatar of Vishnu. Keep Buddha out of every Vishnu list for these users and do not show Hindu deities beside him. Practice is vandana (homage), centred on Trisharan and Namo Buddhaya; bead japa is not central. Dr Ambedkar is honoured beside the Buddha but is not a counting entry here.
- **Do not:** place Buddha at the bottom edge, under buttons or as a loading spinner; use his image as mere decoration; present tantric mantras as needing no teacher.

## Christian

- **Rosary:** 59 beads: 6 Our Father, 53 Hail Mary. By bead: 1, 3, then five decades of 1 + 10. The Glory Be falls on the chain, so it is not a bead and not in `phases`. The crucifix carries the Sign of the Cross and Creed.
- **Direction:** no guru bead; the loop returns to the medal: `continue`.
- **Divine Mercy:** on the same beads: three opening prayers, five decades of 1 + 10, then "Holy God" three times.
- **Jesus Prayer:** knotted wool rope of 33, 50, 100 or 300, left hand; Orthodox.
- **Infant Jesus:** 15 beads: 3 Our Father, 12 Hail Mary. **St Anthony:** 13 sets of 3. **Sacred Heart:** the 30 small beads are counted.
- **India:** Velankanni (feast 29 Aug to 8 Sep), Infant Jesus at Bangalore and Nashik.
- **Terms:** "prayer", "Rosary", "mala vinti". Not "japa", "mantra" or "deity".
- **Do not:** treat the rosary as jewellery or a charm; call Mary or saints gods; assume every Christian prays the rosary (most Protestants do not; editorial knowledge, not sourced), so keep "Jesus" as a plain entry.

## Other

- **Zoroastrian:** no standard bead string found. Counts depend on the prayer: Ashem Vohu and Yatha Ahu Vairyo are said 2 + 1 in the kusti, 3 + 5 in Sarosh Baj, 12 + 21 in Hosh-bam, 10 + 10 in Hormazd Yasht. Defaults are 3 and 21. Head covered, facing light. Symbol: fire.
- **Baha'i:** Allah-u-Abha 95 times daily after washing hands and face. Beads (95, or 19 plus 5) are optional. Never show Baha'u'llah or the Bab. Symbol: nine-pointed star.
- **Neutral:** breath, peace, gratitude, compassion, silence, free count. Editorial, no religious claim. Zen breath counting runs 1 to 10. Reciting a rosary or mantra six times a minute slowed breathing in 23 adults (BMJ 2001): a pacing idea, not a health claim.

## Shared UI rules

1. Ask for tradition once; show only that tradition until the user opens another.
2. Honour `aniconic`: calligraphy, light and pattern only.
3. Use the tradition's own word for the count.
4. Offer a hide-text mode for every faith.
5. Let users edit any count and change the turn-back rule.

## Sources

Pages opened, or whose text was seen as a search excerpt. Many were excerpts, not full reads.

| Topic | URLs |
|---|---|
| Tasbih counts | https://sunnah.com/bukhari:5361 , https://sunnah.com/muslim:2727a , https://sunnah.com/bukhari:6318 , https://sunnah.com/muslim:596a , https://sunnah.com/muslim:597a , https://www.sistani.org/english/book/48/2245/ |
| Other zikr | https://sunnah.com/bukhari:6403 , https://sunnah.com/tirmidhi:3383 , https://sunnah.com/bukhari:6307 , https://sunnah.com/bukhari:3370 , https://ihadis.com/en/bukhari/hadith/4563 , https://daroodetaj.com/short-darood-sharif , https://duas.org/salwaat.htm |
| 99 names | https://islamone.app/99-names-of-allah , https://www.britannica.com/topic/99-names-of-God , https://sunnah.com/tirmidhi:3507 ; api.aladhan.com list used as a cross-check |
| Muslim etiquette | https://tasbih.info/guide/how-to-use-a-tasbih , https://islamqa.info/en/answers/72235 , https://islamqa.info/en/answers/128914 , https://www.islamweb.net/en/fatwa/475279 |
| Sikh | https://www.sikhiwiki.org/index.php/Mool_Mantar , https://www.sikhiwiki.org/index.php/Mala , https://www.thesikhencyclopedia.com/maala-rosary , https://sgpc.net/wp-content/uploads/2013/06/Sikh_Rehat_Maryada_English.pdf , https://hs.sgpc.net/Film_&_AI_Directive.php , https://www.sikhcoalition.org/about-sikhs/faq , https://en.wikipedia.org/wiki/Khanda_(Sikh_symbol) |
| Jain | https://vedictithi.com/jain/navkar-mantra , https://jainuniversity.org/wp-content/uploads/2018/10/11-Panch-Parmeshthi-1.pdf , https://jainuniversity.org/wp-content/uploads/2018/10/07-Jain-Lanchan.pdf , https://www.britannica.com/topic/Tirthankara , https://www.jainpuja.com/jain-puja/Shri-Rishabhdev-Ji.aspx , https://isupportjainism.blogspot.com/2017/09/japmantrasuchi.html , https://www.msjs.org.au/resources/library/knowledge-base/festivals/navpadji-oli , https://shop.jainsattva.com/blogs/news/navkarvali-what-is-a-jain-mala-and-why-is-it-called-navkarvali , https://www.britannica.com/topic/Sthanakavasi |
| Buddhist mantras | http://www.visiblemantra.org/ (per-deity pages in `src`), https://ommantra.org/mantras , https://buddhistbharat.in/gathas-for-worshiping-the-buddha , http://buddhistsofindia.blogspot.com/2013/09/blog-post_19.html |
| Buddhist practice | https://tricycle.org/magazine/mala-beads-history , https://www.buddhanet.net/e-learning/history/b_beeds , https://buddhistresources.com/practices-rituals/chanting-mantras/buddhist-mala-beads , https://tricycle.org/article/himalayan-buddhist-art-101-color-activity-iconography , https://www.himalayanart.org/items/90520 , https://baws.in/vows , https://tricycle.org/article/ambedkar-dalit-buddhism |
| Christian | https://www.usccb.org/how-to-pray-the-rosary , https://guidecatholic.com/blog/how-many-beads-on-a-rosary , https://www.usccb.org/prayers/how-pray-chaplet-divine-mercy , https://www.oca.org/orthodoxy/the-orthodox-faith/spirituality/prayer-fasting-and-almsgiving/the-jesus-prayer , https://www.mainlinechristian.org/how-to-use-a-prayer-rope , https://www.ewtn.com/catholicism/library/little-crown-of-the-infant-jesus-of-prague-11846 , https://dioceseofjhansi.com/rosary , https://stbenedictchurch.org/files/2022/03/Urdu-Rosary.pdf |
| Zoroastrian | https://www.avesta.org/ka/ka_part1.htm , https://indiadigital.org/religion-center/zoroastrian-prayers , https://zoroastrians.net/wp-content/uploads/2008/10/yatha-ahoo-vairyo-our-small-prayer1.pdf |
| Baha'i | https://www.bahai.org/library/authoritative-texts/bahaullah/kitab-i-aqdas/5 , https://bahaipedia.org/Allah-u-Abha , https://bahai9.com/wiki/Prayer_beads , https://bahai.works/Lights_of_Guidance/Reverence |
| Breath | https://www.bmj.com/content/323/7327/1446 , https://www.themathesontrust.org/library/susokukan-zen-counting |
| Hindu turning rule | https://www.livepanditji.com/blog/mala-japa-niyam-mala-sanskar-sources |

The jain-rosary and sikh-rosary pages on dharma-beads.net showed gambling spam; they are not used or cited.

## Open doubts

1. **99 names:** the list (Tirmidhi 3507) is graded weak by many; Bukhari and Muslim give only the number. The "Ya ..." forms were made by dropping the article from a list checked by script against two sources, not copied from a vocative list. No count is prescribed.
2. **Kunthunatha:** his mantra follows the pattern of the other 23, but that line was not seen, so `src` is empty.
3. **Devanagari made from Latin:** sources gave IAST for Shakyamuni, White Tara, Amitabha, Maitreya, Vajrasattva (100 syllables), and Latin for eight of the nine Navpad lines.
4. **Medicine Buddha:** wording differs between sources; no Sanskrit manuscript edition exists.
5. **Weak sources:** Ghantakarna (podcast listing), Nakoda Bhairav (closing line of a chalisa), Chakreshvari and Ambika (single source each; Chakreshvari's text is a forceful protective formula, review before showing).
6. **Not found:** a Gautam Swami mantra, a Sikh rule on the head bead, a Zoroastrian bead string.
7. **Avestan** is in Devanagari and Gujarati from one site and needs a Parsi reader.
8. **Regional-script names** and Urdu names are mostly editorial and need native readers.
9. **Symbols:** the crescent is a customary, not scriptural, sign of Islam. The Jain swastika is normal in India but may be misread abroad; use the ahimsa palm there.
10. **Hindi rosary wording** varies by diocese.
