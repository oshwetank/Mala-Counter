# Design research 2: palettes, dark mode, texture, motion, plain use

For the owner's [third list](../handoff/owner-request-3.md). Written 1 Jan 2027. Adds to [design.md](design.md) and replaces its palettes in 1.2; the ornament and "never as decoration" tables there stay in force.

**Labels.** *Excerpt*: only passages of the page were read, through a search or fetch tool. *Own*: our opinion or general knowledge, no source looked up. No page was read from start to end, so nothing is marked *read*. No person of any faith, and nobody who cannot read, has tried these choices yet.

## 0. Ten decisions
1. Two palettes per faith, 12 tokens each, below. Every pair is measured.
2. Light is the default for reading. Dark follows the phone; one switch with three pictures: sun, moon, phone.
3. At most **two gradients on a screen**: the page wash at the top, and the one main button. All else is flat.
4. One ornament per screen, at the edge. Gold is a thin line or a light, never text on a light page.
5. One filled button per screen. Everything else is a row, a picture or an icon with a word.
6. Three surfaces with different shapes: the page (no box), the arch (the deity), the sheet. No row of equal boxed icons on Today.
7. Tabs fade (out 80 ms, in 180 ms). Deeper screens slide 24 px and fade (240 ms). Sheets rise (300 ms). No bead ever waits for motion.
8. The picture stands in the exact centre of the mala. A yantra fills at least 86% of the free inner width.
9. Every touchable thing is at least 48 px, with 8 px between two of them.
10. Every screen can be used with pictures, numbers and voice alone.

## 1. Palettes

### 1.1 From which materials
Materials are sourced; the hex values are our own choice, not measured from objects. In the app these are colours of things, never "lucky colours".

| Faith | Material and token | Source |
|---|---|---|
| Hindu | Kumkum `acc`, vermilion `hi`; sandalwood paste `bg`, haldi in it `bg2`; lamp brass `gold`; tulsi leaf `two` | Kumkum is turmeric turned red with lime ([Varanasi Pooja](https://varanasipooja.com/pooja-materials), excerpt); lamps of clay or brass ([Britannica](http://www.britannica.com/technology/diya), excerpt); tulsi, kumkum, chandan as puja materials ([BAPS](https://download.baps.org/Data/Sites/1/Media/DownloadableFile/ExamBooks/2025-09-08-Hindu%20RitesandRituals-web.pdf), excerpt) |
| Islam | Green of the dome at Madinah `acc`; copper turquoise `hi`; cobalt `two`; white tile `bg`, `card` | The dome has been green since 1837 ([Madain Project](https://madainproject.com/green_dome), excerpt); Iznik: cobalt, turquoise, green on white ([Harvard](https://harvardartmuseums.org/index.php/collections/object/160669), excerpt); Multan: cobalt, turquoise, white ([Met](https://www.metmuseum.org/articles/using-color-to-link-cultures), excerpt) |
| Sikh | Surmai (grey-blue) `acc`, `deep`; basanti `bg`, `bg2`, `gold` | The two flag colours of the Rehat Maryada, confirmed in 2024 in place of kesri ([Indian Express](https://indianexpress.com/article/explained/explained-culture/kesri-basanti-history-politics-colour-holy-nishan-sahib-9519057), [SikhNet](https://sikhnet.com/news/reverting-nishan-sahib-traditional-colors%C2%A0%C2%A0%C2%A0%C2%A0%C2%A0), excerpts). So kesri is **not** the lead colour; `two` is a dark amber for words |
| Jain | White marble `bg`, `card`; saffron and sandal paste (kesar) `acc`, `hi`; green of the flag `two` | Dilwara is white marble ([Encyclopedia of Jainism](https://encyclopediaofjainism.com/111052-2), excerpt); sandal paste with saffron on nine points of the image ([account after Babb](https://www.divinehindu.in/blogs/news/kesar-chandan-agarbatti-saffron-sandalwood-guide), excerpt); flag colours ([Jainpedia](https://jainpedia.org/article/themes/principles/holy-symbols), excerpt). The old accent was the Hindu red |
| Buddhist | Maroon robe `acc`; madder red `hi`; jackfruit ochre `two`; butter lamp `gold` | Tibetan red earth and saffron, Thai jackfruit wood ([Abhayagiri](https://www.abhayagiri.org/tales/2-two-making-robes), excerpt); maroon in Myanmar ([study](https://www.sanshinji.org/uploads/8/8/4/5/88451174/development_of_monastic_robe.pdf), excerpt). Lamp colour: own |
| Christian | Ultramarine `acc`; lighter window blue `hi`; ruby glass `two`; old gold `gold`; pale stone `bg` | Ultramarine made from lapis, from deep blue to pale grey ([Bodleian](https://www.bodleian.ox.ac.uk/about/libraries/our-work/conservation/exploring-ultramarine), excerpt). Blue as Mary's colour: sources in design.md. Window colours: own |
| Other | Still water `acc`, `hi`; sand `gold`; clay `two` | Own. No religious sign |

### 1.2 Method
- Colours were set in OKLCH and written out as hex; chroma was lowered where sRGB could not show it. Equal roles have nearly equal lightness in each faith, so one layout works for all.
- Lightness, light mode: page 0.97, tinted page 0.92, card 0.99, ink 0.25, soft 0.46, accent 0.36 to 0.52. Dark mode: page 0.195, card 0.24, tinted 0.285, line 0.37, accent 0.70 to 0.80, ink 0.94.
- **Dark is not an inverted light.** Apple: dimmer grounds, brighter foregrounds, not plain inversions; a raised layer is lighter ([HIG](https://developer.apple.com/design/human-interface-guidelines/dark-mode), excerpt). Material: dark grey `#121212` and not black, less colour in large areas, desaturated accents, higher means lighter ([Material](https://material.io/design/color/dark-theme.html), excerpt). Our page has about that lightness but keeps the faith's hue (chroma 0.008 to 0.03).
- **Shadows do little in the dark** (same Apple and Material sources). Use the lighter card and a 1 px `line`.
- **Light stays the default for reading.** Dark letters on light were read better by younger and by older people ([Piepenbrock 2013](https://www.tandfonline.com/doi/abs/10.1080/00140139.2013.790485?journalCode=terg20), excerpt). Some people with cataract may gain from dark ([NN/g](https://www.nngroup.com/articles/dark-mode), excerpt).
- **Switch.** Apple advises against a switch inside an app (HIG above). We keep one, because old Androids have no dark setting (own). Default: as the phone.

### 1.3 The values
```ts
// 12 tokens: bg bg2 card ink soft acc on gold line deep two hi
export const LOOK: { [t: string]: Look } = {
  hindu: L('fdf3e8 fadfbf fffcf8 371b16 704f42 a72120 fefbf7 e3a641 e0c8ad 491112 335b2e c43512'),
  islam: L('eff8f5 ceede2 fbfefd 082a25 425f5a 10603c fbfefd d3af5d b9d3cb 023124 204c96 00736b'),
  sikh: L('fcf8e4 f9e8ac fefdf7 16213a 49566c 253b69 fefdf7 f4af2d dbcea2 112144 964609 2b5693'),
  jain: L('f7f6f3 ece6dd fefdfc 28201b 61554e a3490f fefdfc e3b03d d4cec5 3e1e11 225a39 ae5f0a'),
  buddhist: L('fdf2ec f2ddd3 fefbf9 33171b 6c4b4c 75192c fefbf9 e9ad37 ddc5bc 3e0e18 7b5318 9e312b'),
  christian: L('f2f6fc d8e6fb fcfdfe 18213b 4a5770 224aad fcfdfe d7b05e c0cde0 132154 86223c 006fb9'),
  other: L('f1f7f9 d3e9ee fcfdfe 0f2931 445d64 01606e fcfdfe d6ac72 bdd0d5 022e3a 8a4a26 12766d')
};
export const DARK: { [t: string]: Look } = {
  hindu: L('1e110e 3c231a 2b1b16 f2eade c6b29f f0775c 1b0a08 eab358 53382e 2b0707 93c88c f6925c'),
  islam: L('0b1814 163029 11231e e5f0ea a4bcb5 62c795 02140d dfbc6e 2b4640 011d14 89b6ef 64d4c5'),
  sikh: L('0e1523 1f2a41 171f31 f2eddd a9b7c9 e6b557 0b1326 f5b845 324058 08132f 8eb6e8 e8cb60'),
  jain: L('191512 2f2923 241f1b efece8 bbb5ac e9a05e 190f09 ecbd57 473f37 24110a 88c99e edb963'),
  buddhist: L('1e1113 3b2225 2c191c f4e9e1 c9afa8 e49082 1d090c eeb950 533738 27070d dcb970 eea770'),
  christian: L('101421 202a3f 181f2f e9edf4 abb7c9 80aef2 0a1023 e0be75 344056 091235 ea98a6 81c7f4'),
  other: L('0d171a 1a2d34 142226 e7eef0 a5babf 72c1cd 041318 e1ba82 2f444a 001b23 e7a57d 7fd3c5')
};
```
`Look` needs the new field `hi`, and `L` must set `hi: x[11]`.

**The same in all faiths, in dark mode (`FIX`).** `ok` `#7fcf97` and `bad` `#ff9d8f` reach 7.0 or more on every dark ground. In light mode the present `ok` `#1c7a3f` falls to 4.1 on tinted pages: use `#17693a` (5.1). `bad` `#b3261e` stays (5.0).

### 1.4 Measured contrast
Computed by script with the WCAG formula. "Mid" = how much colour the middle of the button gradient keeps (1 = all; below 0.85 would look grey).

| Palette | ink/bg | soft/bg | soft/bg2 | acc/card | acc/bg2 | on/acc | on/hi | two/card | two/bg2 | line/bg | white/deep | card/bg | Mid |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| light hindu | 14.4 | 6.6 | 5.7 | 7.1 | 5.7 | 7.1 | 5.3 | 7.7 | 6.1 | 1.5 | 15.3 | 1.07 | 1.05 |
| light islam | 14.2 | 6.4 | 5.6 | 7.5 | 6.1 | 7.5 | 5.6 | 8.2 | 6.6 | 1.5 | 14.3 | 1.07 | 1.02 |
| light sikh | 15.0 | 7.0 | 6.1 | 10.8 | 9.0 | 10.8 | 7.2 | 6.5 | 5.4 | 1.5 | 15.9 | 1.05 | 1.15 |
| light jain | 14.8 | 6.7 | 5.8 | 5.9 | 4.8 | 5.9 | 4.7 | 8.0 | 6.5 | 1.4 | 15.0 | 1.06 | 1.01 |
| light buddhist | 14.9 | 6.9 | 5.8 | 10.6 | 8.3 | 10.6 | 7.0 | 6.6 | 5.2 | 1.5 | 16.4 | 1.07 | 1.08 |
| light christian | 14.7 | 6.7 | 5.8 | 7.8 | 6.3 | 7.8 | 5.2 | 8.9 | 7.2 | 1.5 | 15.3 | 1.06 | 1.07 |
| light other | 14.0 | 6.5 | 5.6 | 7.1 | 5.7 | 7.1 | 5.4 | 6.7 | 5.4 | 1.5 | 14.4 | 1.06 | 1.02 |
| dark hindu | 15.4 | 9.0 | 7.1 | 5.9 | 5.2 | 6.9 | 8.4 | 8.6 | 7.5 | 1.7 | 18.5 | 1.11 | 1.05 |
| dark islam | 15.6 | 9.0 | 7.0 | 7.9 | 6.8 | 9.1 | 10.6 | 7.8 | 6.7 | 1.8 | 17.7 | 1.11 | 1.06 |
| dark sikh | 15.6 | 9.0 | 7.0 | 8.7 | 7.6 | 9.8 | 11.6 | 7.8 | 6.8 | 1.7 | 18.3 | 1.11 | 1.01 |
| dark jain | 15.4 | 8.9 | 7.1 | 7.5 | 6.6 | 8.7 | 10.5 | 8.5 | 7.5 | 1.8 | 18.1 | 1.11 | 0.99 |
| dark buddhist | 15.4 | 8.9 | 7.1 | 6.8 | 6.0 | 7.9 | 9.5 | 8.9 | 7.8 | 1.7 | 18.7 | 1.10 | 0.99 |
| dark christian | 15.6 | 9.0 | 7.1 | 7.3 | 6.3 | 8.3 | 10.3 | 7.5 | 6.5 | 1.8 | 18.3 | 1.12 | 1.06 |
| dark other | 15.5 | 9.0 | 7.1 | 7.9 | 7.0 | 9.2 | 10.8 | 7.8 | 6.9 | 1.8 | 17.8 | 1.11 | 1.00 |

Also checked, all pass: ink on card and bg2 at 7 or more; soft on card, accent on bg, second on bg and the middle of the gradient at 4.5 or more; line on card at 1.25 or more.

**Limits to respect**
- `card` against `bg` is only 1.05 to 1.12. A card needs its line or shadow, or it should not be a card.
- `line` separates; it does not mark a control. The edge of a switch or a field needs 3:1: use `soft`.
- `gold` on a light page is 1.8 to 2.0: ornament only. On dark pages it is 9.7 or more.
- White text on the counting ground is safe on `deep`, and on a light spot of `acc` up to 33% strength (8.6 or more). Over a photo it still needs the scrim of 2.1.

## 2. Gradients and texture

### 2.1 Recipes
| Where | Recipe | Why |
|---|---|---|
| Page wash | `linear-gradient(180deg, bg2 0, bg 280px)` on the content, not fixed to the window | Two close colours; all text passes on both |
| Main button | `linear-gradient(100deg, acc, hi)`, 1 px light line inside the top edge at 18% white | Looks pressable. Hues lie near each other, so the middle stays clean |
| Counting ground | `radial-gradient(ellipse at 50% 38%, glow, deep 72%)`; glow = 25 to 33% `acc` in `deep`, written as hex | A lamp behind the deity. In dark mode use 25% |
| Words on a photo | `deep` from 0 to 86% in six stops: 0/0, 20/10, 40/29, 60/53, 80/75, 100/86 (place/strength in %) | Eased stops avoid the hard edge of a plain fade ([CSS-Tricks](https://css-tricks.com/easing-linear-gradients), excerpt). Stop values: own |

- **Grey middle.** Browsers mix in sRGB, so far-apart hues meet in grey ([Comeau](http://www.joshwcomeau.com/css/make-beautiful-gradients), excerpt). `in oklch` needs Chrome 111 or Safari 16.2 ([dsyn](https://dsyn.studio/blog/css-gradient-vivid-readable-no-banding), excerpt). We may not use it: keep hues near, or add a worked-out middle stop in hex.
- **Fade to nothing.** Write `rgba(r,g,b,0)` of the same colour, not `transparent` (own).
- **Stripes.** They come from too few colour steps over many pixels. Chrome 154 dithered CSS gradients in one test, Firefox did not; noise laid on top hides but does not remove them ([gradients.sh](https://gradients.sh/blog/gradient-banding), excerpt). Old WebViews: not tested. So keep the page wash short (280 px) and the dark glow strong enough.
- **Never** animate a gradient, and never a gradient in letters.

### 2.2 Texture and its cost
- One ready-made tile, 96 x 96 px, grey noise with alpha, lossless, under 4 KB, as a `background-image` on the page only. Strength: 3% light, 4% dark. Cards stay smooth, so they look like another material (own).
- Not `feTurbulence` at run time: SVG filters are listed as "fast to slow", blur as slow without a graphics chip ([web.dev](https://web.dev/articles/understanding-css), excerpt).
- Not `mix-blend-mode`: it starts with Chrome 41 ([MDN data](https://github.com/mdn/browser-compat-data/blob/main/css/properties/mix-blend-mode.json), excerpt), and we support 37. No `backdrop-filter`, no blur: a large blur made one mobile page take seconds ([Knecht](https://knecht.works/updates/mobile-performance), excerpt).
- On weak phones (`navigator.deviceMemory` at or under 1, or Android under 7) leave the tile out (own).

### 2.3 Ornament
| Faith | Use | Strength and place | Do not |
|---|---|---|---|
| Hindu | Toran of mango leaves and marigolds; or a lamp-brass line | Top edge of Today, `gold`, 60% light, 40% dark | No Om, deity or swastika as a pattern. Hindu groups list sacred images on floors, feet and low places as offence ([HAF](https://www.hinduamerican.org/projects/commercial-use-hindu-images-guide), excerpt) |
| Islam | Eight-point star and octagon net, as in a [jali](https://www.metmuseum.org/-/media/files/learn/for%20educators/publications%20for%20educators/islamic%20teacher%20resource/unit3.pdf) (excerpt) | Top wash, `acc` at 6 to 8% | No Quran verse or Allah's name as ornament: a [fatwa](https://www.islamweb.net/en/fatwa/247618/Making-shapes-in-calligraphy-with-verses-of-the-Quran) calls it a loss of respect (excerpt). No living beings |
| Sikh | Flower sprays, as in the inlaid marble at Sri Harmandir Sahib ([book](https://archive.org/download/TheGoldenTemple-HistoryArtAndArchitecture/TheGoldenTemple-HistoryArtAndArchitecture_text.pdf), excerpt) | Corners, `gold`, 40% | Ik Onkar is treated as scripture and is for spiritual use only; the Khanda needs care ([Sikh Civil Rights](https://ascr.com.au/other-sikh-items-of-significance), excerpt). Neither as a pattern |
| Jain | Rings of a carved marble ceiling with a lotus in the middle, as at [Dilwara](https://www.studiomatrx.org/architecture-canon/dilwara-temples) (excerpt) | Tone on tone, `line` colour | No swastika or Tirthankar as pattern |
| Buddhist | Lotus petals; hem of robe patches (rice-field pattern, [Abhayagiri](https://www.abhayagiri.org/tales/2-two-making-robes), excerpt) | Bottom of the header, 10% `acc` | No Buddha as decoration or low on the page ([Thai ministry](https://surveillance.m-culture.go.th/web-upload/migrate/surveillance/download/article/article_20210429114805.pdf), excerpt). No prayer flags as a strip |
| Christian | Pointed arch, or the rings of a round window | Frame of the picture, 1.5 px `gold` | No cross as a bullet or plus sign (own) |
| Other | Water rings | 6% `acc` | No sign of any faith |

## 3. What good apps do
| # | App | What they do | What we do |
|---|---|---|---|
| 1 | Groww | "Eliminate clutter", fewest steps to the last stage ([interview](https://www.gadgets360.com/apps/features/groww-fintech-startup-neeraj-singh-cto-co-founder-indian-startups-101-2557876), excerpt) | From opening to the first bead: one touch |
| 2 | Groww, first use | Home shows where you stopped, as one call to act ([designer](https://joeyshiner.com/work/transforming-growws-onboarding-to-turn-new-users-into-confident-investors), excerpt) | Today = your deity, where you are, one button "Continue" |
| 3 | Groww, holdings | The screen most used is kept the simplest; rarer needs are handled without showing them to all ([designer](https://www.kaushikmurali.com/portfolio), excerpt) | Counting screen: picture, beads, number. Direction, sound and lock sit behind one button |
| 4 | Zerodha Kite | One minimal app for beginners and professionals ([YourStory](https://yourstory.com/2020/04/product-roadmap-online-brokerage-zerodha-evolution), excerpt); a user says its colours "do not interfere with our concentration on numbers" ([YourStory](https://yourstory.com/2020/11/app-kite-zerodha-speed-simplicity-first-time-stock-trader), excerpt) | Number in `ink`, large, even digits. Accent only on what can be touched |
| 5 | Headspace | Took several content tabs out of the main navigation in favour of Today and Explore ([Apple](https://developer.apple.com/news?id=fkfnhq8u), excerpt) | Four tabs at most; Today never shows a catalogue |
| 6 | Gentler Streak, Apple Design Award 2024 | Encourages, does not press; compares you with yourself only ([Apple](https://developer.apple.com/design/awards/2024), excerpt) | No broken-streak message, no red zero. Before the first mala Journey shows a picture and a start button, not three zeros |
| 7 | Calm (studio concept, not the shipped app) | The nature scene stays the centre and runs on behind the page; length is on the card ([Humbleteam](http://humbleteam.com/work/calm), excerpt) | The picture runs to the edges on counting; "about 7 min" beside the button |
| 8 | Pillars | No ads, no account, place stays in the phone ([Pillars](https://thepillarsapp.com/prayer-app-without-ads), excerpt) | Already so. Say it once, with a lock picture |
| 9 | Muslim Pro | Reviews complain of full-screen ads in a prayer app ([Google Play](https://play.google.com/store/apps/details?hl=en&id=com.bitsmedia.android.muslimpro), excerpt) | Nothing ever covers the prayer: no rating request, no tip over the beads |
| 10 | Hallow | Choose guide, length and background music ([Hallow](https://hallow.com/features), excerpt) | Voice, length and sound: three choices, with good ones already set |

Tarteel: nothing useful about its design was found, so nothing is claimed.

## 4. Motion
**Numbers.** Most motion belongs between 100 and 400 ms; 500 ms starts to drag ([NN/g](https://www.nngroup.com/articles/animation-duration), excerpt). Curves from [Material 3](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) (excerpt): *enter* `cubic-bezier(.05,.7,.1,1)`, *leave* `cubic-bezier(.3,0,.8,.15)`, *move* `cubic-bezier(.2,0,0,1)`. Material now prefers springs; these curves are its older system, and right for old CSS.

| Moment | What moves | Time, curve |
|---|---|---|
| Press | scale 1 to .97 | 80 ms in, 140 ms out |
| Tab to tab | Old fades out, then new fades in from scale .985. Bar stands still. No slide: it would promise a swipe ([Material](https://material.io/design/motion/the-motion-system.html), excerpt) | 80 + 180 ms, enter |
| Deeper, back | New comes 24 px from the reading side (mirrored in Urdu) and fades; back is the reverse | 240 ms enter; 180 ms leave |
| Today to counting | The picture grows from its arch to the full screen (`transform` on one copy), the beads fade in after | 360 ms, enter; weak phone: 200 ms fade |
| Sheet | translateY 100% to 0; scrim to 45% | 300 ms enter; 200 ms leave |
| Bead | As now. Follows the finger; never queues | 160 ms or less |
| Mala complete | One ring of light: scale .9 to 1.15, opacity .5 to 0. Once, with the long buzz | 900 ms |
| Idle on counting | Lamp glow: opacity .85 to 1. Only when untouched for 4 s, stops at the first touch | 4 s each way |
| First sight of Today | Header, main block, rows: 40 ms apart, 8 px up. Once per opening, never on each tab | 220 ms each |

- **Only `transform` and `opacity`**: the two properties the compositor handles alone ([web.dev](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count), excerpt). Not height, shadow, colour or blur.
- At most two moving layers at once. Set `will-change` just before, remove after; each layer costs memory (same source). Write `-webkit-` forms as well (own).
- **Input first.** Apple: do not make people wait for motion, and avoid motion on very frequent actions ([HIG](https://developer.apple.com/design/human-interface-guidelines/motion), excerpt). Touches count during every transition.
- **Reduced motion.** Motion set off by a touch must be possible to switch off ([WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html?output=1), excerpt). Then: 120 ms fade only, no glow, no ring, no stagger. Chrome 37 does not know the query, so also a switch in the settings (own).
- If two frames in a row take over 32 ms, drop to fades until the next start (own).

## 5. Checklist
| Topic | Rule | Check in this app |
|---|---|---|
| Apple HIG | Hit region 44 x 44 pt at least ([buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), excerpt) | Close crosses, pencil, small arrows over the picture |
| Material 3 | 48 x 48 dp; four classes of text, not ten sizes ([targets](https://m3.material.io/foundations/designing/structure), excerpt; sizes: own) | Sizes 13, 16, 20, 28 and one large number; nothing under 13 |
| Optical centre | Uneven shapes look wrong at the exact middle; build the shift into the icon ([HIG icons](https://developer.apple.com/design/human-interface-guidelines/icons), excerpt) | Play, flame, arrow, lotus in circles: shift 2 to 4% toward the light side |
| Centre of the mala | Owner's wish: exact centre | Centre of the picture's frame = centre of the bead loop, within 2 px at 320, 360, 412, 720 wide. Inside the frame the face sits at 42 to 45% of the height |
| Yantra | Fill the loop (own) | Free width = loop width minus one bead. Round yantra: 86 to 92% of it. A square one fits by its **corners**: side = 0.707 x that, so give it a rounder, wider loop |
| Affordance | Weak signs cost time and certainty ([NN/g](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty?lm=flat-design&pt=youtubevideo), excerpt) | Touchable = filled, or chevron, or icon in `acc`. Facts never look so: "0 / 3 mala" must not be a pill |
| No ghost buttons | Thin outline buttons are a known weak sign ([NN/g](https://www.nngroup.com/articles/flat-design-best-practices?lm=icon-usability&pt=article), excerpt) | "New mala" and "Speak": row with a filled round icon, no gold outline |
| Front-loading | People see about the first two words of a list item ([NN/g](https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning), excerpt) | Name first, then kind. "Lakshmi · Friday", not "Deity of today: Lakshmi". Check in all 15 languages |
| Microcopy | Plain verbs, the same word for the same thing (own) | One word per action; no sentence on Today; errors say what to do |
| Icons with words | Icons need a visible word ([NN/g](https://www.nngroup.com/articles/icon-usability), excerpt) | All tabs and controls; spoken name on long press |
| Blur hash | A few numbers hold the picture's place. Real BlurHash needs a script to decode ([BlurHash](https://blurha.sh/), [cost](https://responsive-image.dev/usage/lqip), excerpts) | Keep `data/blur.json` (three colours, no decoder). Cross-fade 160 ms. No flash of white in dark mode |
| Layout shift | 0.1 or less; give every picture its size ([web.dev](https://web.dev/articles/optimize-cls), excerpt) | Arch, tiles, festival row, location text and count digits keep their height. Aim at 0 |
| Semantic tokens | Name the role, not the colour; parts point to roles ([Material](https://m3.material.io/foundations/design-tokens/overview), excerpt) | No hex in `app.css` outside tokens. Search for `#` there: each one is a dark-mode fault |
| Targets | 24 px is the legal floor, 44 the better one ([WCAG](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), excerpt) | Measure by script at 320 px; flag anything under 48 |
| Dark mode | Test both, also with raised contrast (HIG, above) | White photos: dim by 8%. Maps, yantras, moon and icons in both |

**For people who cannot read**
| Finding | Source | Do here |
|---|---|---|
| Text-free screens with voice were strongly preferred; numerals can stay | [Medhi 2006](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/medhi_ictd2006.pdf), excerpt | Large numbers; a picture for each choice |
| Half-abstract drawings work better than bare symbols; voice on **every** part; help on **every** screen | same | Speaker at the same place on every screen; hold anything to hear its name |
| Keep the way flat and in a line, even if longer | [Medhi 2013](https://cutrell.org/papers/Medhi-CHI2013-Hierarchy.pdf), excerpt | Start: one question per screen. Nothing needed daily deeper than one step |
| Avoid menus that scroll, typing, deep levels | [Medhi 2011](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf), excerpt | Main button in sight at 320 x 480 without scrolling; search also by voice and picture |
| Voice and picture together can confuse; drawings beat photos in one test | [Medhi 2007](https://archives.iw3c2.org/www2007/papers/paper764.pdf), excerpt | One thing lit while one thing is said. Photos for deities, drawings for actions |
| A "universal" house icon was taken for a village hut | [Interactions](https://interactions.acm.org/archive/view/july-august-2007/user-centered-design-for-development1), excerpt | Try the four tab icons with five people who cannot read |

## 6. Signs of AI-made design
Measured on web pages (300 by models, 132 ordinary, 123 prize winners) the strong signs were small spaced capitals over headings, pills over headings, coloured glows, grids of icon cards, and gradients, in 61% against 25%; purple was no proof ([design-bench](https://github.com/ombhojane/design-bench/blob/main/docs/REPORT-phase0.md), excerpt). One repository, not reviewed by others. Lists by designers add cards in cards, one radius for all, and "cream with terracotta" as the new cliché ([Superorbit](https://superorbit.app/blog/ai-designed-ui-checklist), excerpt).

Seen in our screenshots of 1.2.0, and the answer (own):
| Sign | Where | Instead |
|---|---|---|
| The same white rounded box with a line, 20 px, for everything | Every tab | Page blocks have no box. Only three radii: 8 (small), 16 (sheet, card), full (round button). The deity has the arch |
| Three equal boxes with an icon and two words | Today: colour, mala, direction | One line of small facts, or one row each with a real object. A white circle for "white" looks empty: show a cloth or flower |
| Pills for everything | Filters, counts, sound, "New mala", "Speak" | Pill only for a filter that can be chosen. Facts are plain text |
| Everything has the same weight | Today: five blocks of equal strength | One block takes half of the first view; the rest drops to 16 px and `soft` |
| Navy-violet date strip in every faith | Top of Today | Date as plain text on the wash, with the real moon; colour from `deep` of the faith |
| Purple app mark beside the name | Top of Today | No mark there; the deity is the brand |
| Three zeros in a row | Journey | See Gentler Streak above |
| Month grid twice | Calendar and Journey look alike | Journey as a string of beads, one per day, filled by malas done |
| Cream everywhere | Hindu, Buddhist, Jain nearly the same | Now apart: sandal peach, rose clay, grey marble |
| Same spacing everywhere | 12 px between all blocks | 8 inside a group, 16 between rows, 32 between groups |
| Texts float away from their picture | Islam and Sikh: one fact in an empty wide box | Picture at the reading edge, words 12 px beside it, one common left line at 16 px |
| Gradients on all parts | Risk of this redesign | The limit of two (section 0) |

**Last test before shipping:** blur the screenshot of each screen. One thing must stand out. If two do, take one away.

## 7. Not verified
- Colours were judged on contrast and on one swatch sheet in Chromium, not on phones, in sunlight, or by people with colour-blindness.
- No scholar or member of any faith has seen these palettes or ornaments.
- Cost of the noise tile and the transitions on an Android 5 phone.
- The numbers marked *own* are starting values: look, then change.
