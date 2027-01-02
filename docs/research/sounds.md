# Sounds and voices that fit each deity

The owner's wish of 2 January 2027: not one sound for all, but one that fits the character and the stories of each, some heavy, some light. **Nobody has listened to the result: it was mixed and checked by measurement only.** A person with a good ear should go through the twelve loops and say which to change.

## What belongs to whom

The choice follows what the deity holds or is worshipped with. It is a suggestion ("chosen for Shiva"), marked as such in the app; every other sound, and silence, is one touch away. Silence is what the app starts with.

| Character | For | Sound behind the japa | Voice that says the mantra |
|---|---|---|---|
| Heavy, still | Shiva, Bhairava, Narasimha, Shani, the Jyotirlingas | damaru (Hanuman: forest) | mature, slow |
| Light, clear | Krishna, Kartikeya, Vitthal, Khatu Shyam | bansuri; harmonium where kirtan is the custom | young, bright |
| Strong | Durga, Kali, the Mahavidyas | mridangam | strong, a woman |
| Gentle | Lakshmi, Saraswati, Parvati, Sita, Radha | veena; for the rivers, flowing water | gentle, a woman |
| Calm | Ganesha, Vishnu, Rama, the others | conch for Vishnu, fire for Surya and Agni, tanpura for the rest | steady |
| Buddhist, Jain | | singing bowls | warm, clear |
| Christian | | far bells | mature, a woman |
| Sikh | | harmonium, as in kirtan | steady |
| Islam | | **no instrument and no bell is offered**, only night, rain, water, birds | none: the Arabic is not recorded, see below |

The lists are in `web/src/char.ts`; the recorder of the mantras (`scripts/voice/mantras.py`) reads the same lists. The tick of a bead and the bell of a whole mala change with the character too: a low wooden knock and a deep bell for Shiva, a light tap and a small bell for Krishna. Those two are made by the app itself and need no file.

- **Islam.** Opinions on instruments differ among Muslims and many hold them to be out of place beside dhikr, so the app offers none. The same respect keeps the app from letting a machine read Arabic prayers: a wrong vowel can change the meaning. A person can record their own or their teacher's voice.
- **Harmonium for Gurbani** is what ragis commonly play today; older tradition prefers strings. Silence is always there.

## The loops

`web/audio/<name>.mp3`, mono, 32 kHz, 40 kbit/s, 24 to 44 seconds, together about 2.3 MB. The end of each loop runs into its beginning. Everything comes from recordings that their makers gave away under CC0; `data/sounds.json` is the record, and the app shows it under Settings, picture credits. Tanpura and rain are from the earlier versions.

| Loop | What was done | From |
|---|---|---|
| `flute` | three bansuri phrases over the app's tanpura | [bansuri set](https://freesound.org/people/PhonosUPF/sounds/490809/) by PhonosUPF, [bansuri set 4](https://freesound.org/people/PhonosUPF/sounds/490812/) by PhonosUPF, [bansuri set 7](https://freesound.org/people/PhonosUPF/sounds/490818/) by PhonosUPF |
| `veena` | a stretch of free playing, a little room added | [Veena_Recording.wav](https://freesound.org/people/iskweldog/sounds/216060/) by iskweldog |
| `damaru` | single beats, slow, far apart, over a low tanpura | [One-Beat Damaru](https://freesound.org/people/pbimal/sounds/813255/) by pbimal |
| `drum` | one mridangam pattern three times over the tanpura | [Mridangam Jati](https://freesound.org/people/ajaysm/sounds/194579/) by ajaysm |
| `conch` | one long breath, then the tanpura alone | [Conch.wav](https://freesound.org/people/RoofDog/sounds/78974/) by RoofDog |
| `harmonium` | a held chord | [Harmonium Drone1](https://freesound.org/people/easy_thunder/sounds/264407/) by easy_thunder |
| `bowl` | bowls, struck one after another | [Tibetan Singing Bowls.wav](https://freesound.org/people/phluidbox/sounds/161478/) by phluidbox |
| `church` | bells from far away | [Distant_Church_Bells.wav](https://freesound.org/people/uniuniversal/sounds/663380/) by uniuniversal |
| `river` | a small stream | [Gentle Stream Natural Stream Sound](https://freesound.org/people/BurghRecords/sounds/446019/) by BurghRecords |
| `forest` | blackbirds at dawn | [blackbirds at dawn.wav](https://freesound.org/people/squashy555/sounds/341675/) by squashy555 |
| `night` | crickets | [Crickets At Night - Raw sound](https://freesound.org/people/Defelozedd94/sounds/522299/) by Defelozedd94 |
| `fire` | wood burning, the loud cracks softened | [Fire in the stove](https://freesound.org/people/mcmikai/sounds/532191/) by mcmikai |

Bansuri, conch and bells were brought to the pitch of the tanpura under them; the pitch was measured, not heard. All loops have about the same loudness, and drop to a quarter while the app listens or speaks.
