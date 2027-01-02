// Observances and weekday customs, as data. Checked against published dates in test/sky.test.mjs. Sources: docs/research/calendars.md, practice.md
import { Fest } from './cal';
/**
 * One line each: faiths | lunar month (0 = Chaitra, counted new moon to new moon; * = every month) | tithi 0..29 | hour that decides | flags | deity | weight 1..3 | Devanagari | English | Urdu
 * hours: r sunrise, e sunrise by the Ekadashi rule, d before dawn, v forenoon, k forenoon by the Akshaya rule, m midday, a afternoon, s sunset, p dusk, n midnight, c moonrise. flags: 2 = the later of two days, + = the day after, <7 = seven days before, 0 = only when nothing greater falls on it, y = with 0: only a greater day of the same deity hides it, x = also in the extra month
 */
const F = `h|*|10|e|x0|vishnu|2|एकादशी|Ekadashi|ایکادشی
h|*|25|e|x0|vishnu|2|एकादशी|Ekadashi|ایکادشی
h|*|12|p|x0|shiva|1|प्रदोष|Pradosh|پردوش
h|*|27|p|x0|shiva|1|प्रदोष|Pradosh|پردوش
h|*|18|c|x0|ganesha|1|संकष्टी चतुर्थी|Sankashti Chaturthi|سنکشٹی چترتھی
h|*|3|m|x0y|ganesha|1|विनायक चतुर्थी|Vinayaka Chaturthi|ونایک چترتھی
h|*|5|s|x0y|kartikeya|1|स्कन्द षष्ठी|Skanda Shashthi|اسکند ششٹھی
h|*|22|p|x0y|kala-bhairava|1|कालाष्टमी|Kalashtami|کالاشٹمی
h|*|28|n|x0|shiva|1|मासिक शिवरात्रि|Masik Shivaratri|ماسک شیوراتری
hj|*|14|r|x0|satyanarayan|1|पूर्णिमा|Purnima|پورنیما
hj|*|29|r|x0||1|अमावस्या|Amavasya|اماوسیہ
h|0|0|r||durga|3|चैत्र नवरात्रि · नववर्ष|Chaitra Navaratri · New Year|چیتر نوراتری
h|0|8|m||rama|3|राम नवमी|Rama Navami|رام نومی
h|0|14|r||hanuman|3|हनुमान जन्मोत्सव|Hanuman Janmotsav|ہنومان جنموتسو
h|1|2|k||lakshmi|2|अक्षय तृतीया|Akshaya Tritiya|اکشے ترتیا
h|1|8|m||sita|1|सीता नवमी|Sita Navami|سیتا نومی
h|1|13|s|2|narasimha|1|नृसिंह जयंती|Narasimha Jayanti|نرسنگھ جینتی
h|1|14|r|||2|बुद्ध पूर्णिमा|Buddha Purnima|بدھ پورنیما
h|1|29|a|||1|वट सावित्री|Vat Savitri|وٹ ساوتری
h|1|29|r|2|shani|1|शनि जयंती|Shani Jayanti|شنی جینتی
h|2|9|r|2|ganga|1|गंगा दशहरा|Ganga Dussehra|گنگا دسہرہ
h|2|10|e||vishnu|2|निर्जला एकादशी|Nirjala Ekadashi|نرجلا ایکادشی
h|2|14|a|||1|वट पूर्णिमा|Vat Purnima|وٹ پورنیما
h|3|1|r||jagannath|2|रथ यात्रा|Rath Yatra|رتھ یاترا
h|3|10|e||vitthal|3|देवशयनी एकादशी|Devshayani Ekadashi|دیوشینی ایکادشی
h|3|14|r|2||3|गुरु पूर्णिमा|Guru Purnima|گرو پورنیما
h|4|2|r|2|parvati|1|हरियाली तीज|Hariyali Teej|ہریالی تیج
h|4|4|r||naga-devata|1|नाग पंचमी|Nag Panchami|ناگ پنچمی
h|4|14|r|2||2|रक्षाबंधन|Raksha Bandhan|رکشا بندھن
h|4|22|n||krishna|3|जन्माष्टमी|Janmashtami|جنم اشٹمی
h|5|2|r|2|parvati|1|हरतालिका तीज|Hartalika Teej|ہرتالیکا تیج
h|5|3|m||ganesha|3|गणेश चतुर्थी|Ganesh Chaturthi|گنیش چترتھی
h|5|7|m|2|radha|2|राधा अष्टमी|Radha Ashtami|رادھا اشٹمی
h|5|13|r|2|vishnu|1|अनंत चतुर्दशी|Anant Chaturdashi|اننت چتردشی
h|5|15|a|||1|पितृ पक्ष आरंभ|Pitru Paksha begins|پتر پکش
h|5|29|a|||2|सर्वपितृ अमावस्या|Sarva Pitru Amavasya|سرو پتر اماوسیہ
h|6|0|r||durga|3|शारदीय नवरात्रि|Sharad Navaratri|شاردیہ نوراتری
h|6|7|r||durga|2|दुर्गा अष्टमी|Durga Ashtami|درگا اشٹمی
h|6|8|a||durga|2|महा नवमी|Maha Navami|مہا نومی
h|6|9|a||rama|3|विजयादशमी|Vijayadashami|وجے دشمی
h|6|14|p||lakshmi|2|शरद पूर्णिमा|Sharad Purnima|شرد پورنیما
h|6|18|c|||2|करवा चौथ|Karwa Chauth|کروا چوتھ
h|6|27|p||dhanvantari|2|धनतेरस|Dhanteras|دھنتیرس
h|6|28|d|2|krishna|1|नरक चतुर्दशी|Naraka Chaturdashi|نرک چتردشی
h|6|29|p||lakshmi|3|दीपावली|Diwali|دیوالی
h|7|0|r|2|krishna|2|गोवर्धन पूजा|Govardhan Puja|گووردھن پوجا
h|7|1|a|||1|भाई दूज|Bhai Dooj|بھائی دوج
h|7|5|s||kartikeya|2|सूरसंहारम|Soorasamharam|سورسمہارم
h|7|5|s|2|surya|2|छठ पूजा|Chhath Puja|چھٹھ پوجا
h|7|10|e||vishnu|3|देवउठनी एकादशी|Dev Uthani Ekadashi|دیو اٹھنی ایکادشی
h|7|14|r|2|shiva|2|कार्तिक पूर्णिमा|Kartika Purnima|کارتک پورنیما
h|7|22|p||kala-bhairava|1|कालभैरव जयंती|Kala Bhairava Jayanti|کال بھیرو جینتی
h|8|4|r|2|rama|1|विवाह पंचमी|Vivah Panchami|وواہ پنچمی
h|8|10|r|2|krishna|2|गीता जयंती|Gita Jayanti|گیتا جینتی
h|8|14|p||dattatreya|2|दत्त जयंती|Datta Jayanti|دتّ جینتی
h|9|18|c||ganesha|1|सकट चौथ|Sakat Chauth|سکٹ چوتھ
h|9|29|r|2||1|मौनी अमावस्या|Mauni Amavasya|مونی اماوسیہ
h|10|3|m||ganesha|1|गणेश जयंती|Ganesh Jayanti|گنیش جینتی
h|10|4|v||saraswati|3|वसंत पंचमी|Vasant Panchami|بسنت پنچمی
h|10|6|d||surya|1|रथ सप्तमी|Ratha Saptami|رتھ سپتمی
h|10|14|r|||1|माघी पूर्णिमा|Maghi Purnima|ماگھی پورنیما
h|10|28|n||shiva|3|महाशिवरात्रि|Maha Shivaratri|مہا شیوراتری
h|11|14|p|||2|होलिका दहन|Holika Dahan|ہولیکا دہن
h|11|14|p|+||3|होली|Holi|ہولی
h|11|22|r|2|sheetala|1|शीतला अष्टमी|Sheetala Ashtami|شیتلا اشٹمی
j|0|12|r||mahavira|3|महावीर जन्म कल्याणक|Mahavir Janma Kalyanak|مہاویر جنم کلیانک
j|0|6|r||siddhachakra|2|नवपद ओली|Navpad Oli|نوپد اولی
j|1|2|k||rishabhanatha|2|अक्षय तृतीया · वर्षीतप पारणा|Akshaya Tritiya · Varshitap|اکشے ترتیا
j|3|13|r|||1|चातुर्मास आरंभ|Chaturmas begins|چاترماس
j|5|3|r|2<7||3|पर्युषण|Paryushan|پریوشن
j|5|3|r|2||3|संवत्सरी|Samvatsari|سموتسری
j|5|4|r|2<7||3|पर्युषण · पंचमी परंपरा|Paryushan (Panchami custom)|پریوشن (پنچمی)
j|5|4|r|2||3|संवत्सरी · पंचमी परंपरा|Samvatsari (Panchami custom)|سموتسری (پنچمی)
j|5|15|r|2||3|क्षमावाणी|Kshamavani|کشماوانی
j|5|4|r|2||3|दशलक्षण पर्व|Das Lakshan|دش لکشن
j|5|13|r|||2|अनंत चतुर्दशी|Anant Chaturdashi|اننت چتردشی
j|6|6|r|2|siddhachakra|2|नवपद ओली|Navpad Oli|نوپد اولی
j|6|29|p||mahavira|3|महावीर निर्वाण · दीपावली|Mahavir Nirvana · Diwali|مہاویر نروان
j|7|4|r|2||2|ज्ञान पंचमी|Gyan Panchami|گیان پنچمی
j|8|10|r|||2|मौन एकादशी|Maun Ekadashi|مون ایکادشی
j|8|24|r||parshvanatha|2|पार्श्वनाथ जन्म कल्याणक|Parshvanath Janma Kalyanak|پارشوناتھ جنم کلیانک
b|*|14|r|x0|shakyamuni|1|पूर्णिमा उपोसथ|Full-moon Uposatha|پورنیما اپوستھ
b|*|29|r|x0||1|अमावस्या उपोसथ|New-moon Uposatha|اماوسیہ اپوستھ
b|*|7|r|x0||1|अष्टमी|Eighth day|اشٹمی
b|*|22|r|x0||1|अष्टमी|Eighth day|اشٹمی
b|1|14|r||shakyamuni|3|बुद्ध पूर्णिमा|Vesak · Buddha Purnima|بدھ پورنیما
b|3|14|r||shakyamuni|2|आषाढ़ पूर्णिमा · धम्मचक्र|Asalha · Dhammachakka|آساڑھ پورنیما
b|6|9|a|||3|धम्मचक्र प्रवर्तन दिन|Dhammachakra Pravartan Din|دھما چکر پرورتن دن
b|6|14|r|||1|पवारणा|Pavarana|پوارنا
b|10|14|r|||2|माघ पूर्णिमा|Magha Puja|ماگھ پورنیما
s|6|29|p|||2|बंदी छोड़ दिवस|Bandi Chhor Divas|بندی چھوڑ دیوس
s|7|14|r|||3|श्री गुरु नानक देव जी गुरपुरब|Sri Guru Nanak Dev Ji Gurpurab|شری گرو نانک دیو جی گرپورب
s|11|15|r|2||2|होला मोहल्ला|Hola Mohalla|ہولا محلہ
s|2|3|r|2||3|श्री गुरु अर्जन देव जी शहीदी गुरपुरब|Shaheedi Gurpurab of Sri Guru Arjan Dev Ji|شہیدی گرپورب شری گرو ارجن دیو جی
s|5|0|r|2||2|श्री गुरु ग्रंथ साहिब जी: पहला प्रकाश|First Parkash of Sri Guru Granth Sahib Ji|شری گرو گرنتھ صاحب جی: پہلا پرکاش
s|8|4|r|2||3|श्री गुरु तेग़ बहादुर जी शहीदी गुरपुरब|Shaheedi Gurpurab of Sri Guru Tegh Bahadur Ji|شہیدی گرپورب شری گرو تیغ بہادر جی
s|9|6|r|||3|श्री गुरु गोबिंद सिंह जी गुरपुरब|Sri Guru Gobind Singh Ji Gurpurab|شری گرو گوبند سنگھ جی گرپورب`;
export interface Lunar extends Fest { T: string; m: number; t: number; h: string; two: boolean; next: number; low: boolean; adh: boolean; its: boolean }
export const FEST: Lunar[] = F.split('\n').map(l => { const p = l.split('|'), f = p[4]; return { T: p[0], m: p[1] === '*' ? -1 : +p[1], t: +p[2], h: p[3], two: f.indexOf('2') >= 0, next: f.indexOf('+') >= 0 ? 1 : f.indexOf('<') >= 0 ? -7 : 0, low: f.indexOf('0') >= 0, its: f.indexOf('y') >= 0, adh: f.indexOf('x') >= 0, d: p[5], big: +p[6], s: p[7], e: p[8], u: p[9] }; });

/**
 * Murugan's days, ruled by the Moon's star while the Sun stands in a sign: star 0..26 | sign 0..11, * = every month | rule | weight | Devanagari | English | Urdu | Tamil.
 * Rules: s = the day whose sunset has the star; m = the day on which star and full moon meet. Worked out and compared in docs/research/traditions.md, section 4.
 * Only Tamil readers and the Kaumara path see them: elsewhere these days are not in the almanacs people use.
 */
export interface Star extends Fest { k: number; z: number; r: string }
export const STAR: Star[] = `2|7|s|2|कार्तिगै दीपम|Karthigai Deepam|کارتیگئی دیپم|கார்த்திகை தீபம்
2|*|s|1|कृत्तिका|Krittika|کرتیکا|கார்த்திகை
7|9|m|2|तै पूसम|Thaipusam|تھائی پوسم|தைப்பூசம்
11|11|m|2|पंगुनि उत्तिरम|Panguni Uthiram|پنگونی اتھیرم|பங்குனி உத்திரம்
15|1|m|1|वैकासि विशाखम|Vaikasi Visakam|ویکاسی وساکم|வைகாசி விசாகம்`.split('\n').map(l => { const p = l.split('|'); return { k: +p[0], z: p[1] === '*' ? -1 : +p[1], r: p[2], big: +p[3], s: p[4], e: p[5], u: p[6], N: { ta: p[7] }, d: 'kartikeya' }; });

export interface Dated extends Fest { T: string; t: number }
const D = (s: string): Dated[] => s.split('\n').map(l => { const p = l.split('|'); return { T: p[0], t: +p[1], d: p[2], big: +p[3], s: p[4], e: p[5], u: p[6] }; });
/** Common calendar, month * 100 + day; a negative number -1-s = the day the Sun enters sign s. */
export const GREG = D(`h|-1|surya|2|मेष संक्रांति · वैसाखी · विषु|Mesha Sankranti · Baisakhi · Vishu|میش سنکرانتی
h|-10|surya|3|मकर संक्रांति · पोंगल|Makar Sankranti · Pongal|مکر سنکرانتی
b|414||3|डॉ. बाबासाहेब आंबेडकर जयंती|Dr Babasaheb Ambedkar Jayanti|ڈاکٹر بابا صاحب امبیڈکر جینتی
b|1014||2|धम्मदीक्षा स्मृति, 1956|Dhamma Diksha of 1956|دھما دیکشا، ۱۹۵۶ کی یاد
b|1206||2|महापरिनिर्वाण दिन · डॉ. बाबासाहेब आंबेडकर|Mahaparinirvan Din · Dr Babasaheb Ambedkar|مہاپری نروان دن · ڈاکٹر بابا صاحب امبیڈکر
h|-6|vishwakarma|1|विश्वकर्मा पूजा|Vishwakarma Puja|وشوکرما پوجا
c|1225|jesus|3|क्रिसमस|Christmas|کرسمس
c|1224||2|क्रिसमस की पूर्वसंध्या|Christmas Eve|کرسمس کی شام
c|106|jesus|2|प्रभु प्रकाश|Epiphany|عید ظہور
c|101|mother-mary|2|मरियम, ईश्वर की माता|Mary, Mother of God|مریم مادرِ خدا
c|202||1|प्रभु का मंदिर में अर्पण|Presentation of the Lord|ہیکل میں نذر
c|319||1|संत यूसुफ़|Saint Joseph|مقدس یوسف
c|325|mother-mary|2|प्रभु जन्म का संदेश|Annunciation|بشارت
c|613|st-anthony|1|संत अंतोनी|Saint Anthony|مقدس انطونی
c|624||1|संत योहन का जन्म|Birth of John the Baptist|یوحنا کی پیدائش
c|629||1|संत पेत्रुस और पौलुस|Saints Peter and Paul|پطرس اور پولس
c|703||2|संत थोमस|Saint Thomas, Apostle of India|مقدس توما
c|806|jesus|1|प्रभु का रूपांतरण|Transfiguration|تبدیلی صورت
c|815|mother-mary|3|मरियम का स्वर्गारोहण|Assumption of Mary|عروج مریم
c|908|velankanni|2|मरियम का जन्म · वेलंकन्नी|Birth of Mary · Velankanni|ولادت مریم
c|1007|holy-rosary|2|रोज़री की माता|Our Lady of the Rosary|تسبیح کی مریم
c|1101||3|सब संतों का पर्व|All Saints|تمام مقدسین
c|1102||2|मृत विश्वासियों का स्मरण|All Souls|مرحوم ایمانداروں کی یاد
c|1203||1|संत फ़्रांसिस ज़ेवियर|Saint Francis Xavier|مقدس فرانسس زیویر
c|1208|mother-mary|2|निष्कलंक गर्भागमन|Immaculate Conception|بے داغ حمل`);
/** Days from Easter Sunday. */
export const EASTER = D(`c|-46||3|राख बुधवार|Ash Wednesday|راکھ کا بدھ
c|-7||2|खजूर रविवार|Palm Sunday|کھجوروں کا اتوار
c|-3||2|पुण्य बृहस्पतिवार|Maundy Thursday|پاک جمعرات
c|-2|jesus|3|पुण्य शुक्रवार|Good Friday|مبارک جمعہ
c|-1||2|पुण्य शनिवार|Holy Saturday|پاک ہفتہ
c|0|jesus|3|ईस्टर|Easter|ایسٹر
c|7|divine-mercy|2|दिव्य करुणा रविवार|Divine Mercy Sunday|رحمتِ الٰہی کا اتوار
c|39|jesus|2|प्रभु का स्वर्गारोहण|Ascension|صعود مسیح
c|49||3|पेंतेकोस्त|Pentecost|پینتیکوست
c|60||2|प्रभु की देह|Corpus Christi|جسدِ مسیح
c|68|sacred-heart|2|येसु का पवित्र हृदय|Sacred Heart of Jesus|مقدس دل`);
/** Hijri month * 100 + day. The three nights stand on the day whose evening opens them. */
export const HFEST = D(`i|101||2|इस्लामी नया साल|Islamic New Year|اسلامی نیا سال
i|110||3|आशूरा|Ashura|عاشورہ
i|220||2|अरबईन · चेहलुम|Arbaeen · Chehlum|اربعین · چہلم
i|312||3|मीलादुन्नबी ﷺ|Milad un-Nabi ﷺ|میلاد النبی ﷺ
i|317||3|मीलादुन्नबी ﷺ · 17 रबीउल अव्वल|Milad un-Nabi ﷺ · 17 Rabi al-Awwal|میلاد النبی ﷺ · ۱۷ ربیع الاول
i|726||2|शबे मेराज|Shab-e-Meraj|شب معراج
i|814||2|शबे बरात|Shab-e-Barat|شب برات
i|901||3|रमज़ान आरंभ|Ramadan begins|آغاز رمضان
i|918||2|शबे क़द्र · 19 रमज़ान|Laylat al-Qadr · 19 Ramadan|شب قدر · ۱۹ رمضان
i|920||2|शबे क़द्र · 21 रमज़ान|Laylat al-Qadr · 21 Ramadan|شب قدر · ۲۱ رمضان
i|922||2|शबे क़द्र · 23 रमज़ान|Laylat al-Qadr · 23 Ramadan|شب قدر · ۲۳ رمضان
i|926||2|शबे क़द्र|Laylat al-Qadr|شب قدر
i|1001||3|ईदुल फ़ित्र|Eid al-Fitr|عید الفطر
i|1209||2|यौमे अरफ़ा|Day of Arafah|یوم عرفہ
i|1210||3|ईदुल अज़हा|Eid al-Adha|عید الاضحیٰ
i|1218||3|ईदे ग़दीर|Eid al-Ghadir|عید غدیر`);
/**
 * Days that only some within a faith keep, by their English name: the traditions that do. Whoever chose others, or only others, does not see them; whoever chose "all" does.
 * A leading ! = only for those who chose that tradition by name, because "all" already has the same day by the more common count. Sources: docs/research/sects.md, calendars.md
 */
export const ONLY: { [e: string]: string } = {
  'Milad un-Nabi ﷺ': 'sunni,sufi', 'Laylat al-Qadr': 'sunni,sufi', 'Milad un-Nabi ﷺ · 17 Rabi al-Awwal': 'shia', 'Arbaeen · Chehlum': 'shia', 'Eid al-Ghadir': 'shia', 'Laylat al-Qadr · 19 Ramadan': '!shia', 'Laylat al-Qadr · 21 Ramadan': '!shia', 'Laylat al-Qadr · 23 Ramadan': '!shia',
  Paryushan: 'murtipujak', Samvatsari: 'murtipujak', 'Paryushan (Panchami custom)': '!sthanakvasi,terapanth', 'Samvatsari (Panchami custom)': '!sthanakvasi,terapanth', 'Das Lakshan': 'digambar', 'Anant Chaturdashi': 'digambar', Kshamavani: 'digambar', 'Navpad Oli': 'murtipujak,sthanakvasi,terapanth',
  'Dr Babasaheb Ambedkar Jayanti': 'ambedkarite', 'Dhamma Diksha of 1956': 'ambedkarite', 'Dhammachakra Pravartan Din': 'ambedkarite', 'Mahaparinirvan Din · Dr Babasaheb Ambedkar': 'ambedkarite',
  'Mary, Mother of God': 'catholic,orthodox', Annunciation: 'catholic,orthodox', 'Assumption of Mary': 'catholic,orthodox', 'Birth of Mary · Velankanni': 'catholic,orthodox', 'Our Lady of the Rosary': 'catholic', 'Immaculate Conception': 'catholic', 'Divine Mercy Sunday': 'catholic', 'Corpus Christi': 'catholic', 'Sacred Heart of Jesus': 'catholic', 'Saint Anthony': 'catholic', 'Saint Francis Xavier': 'catholic', 'Saint Joseph': 'catholic'
};
/** Nanakshahi month * 100 + day; 0 = the first of every month. */
export const NFEST = D(`s|0||1|संगरांद|Sangrand|سنگراند
s|201||3|वैसाखी · ख़ालसा साजना|Vaisakhi · Khalsa Sajna|ویساکھی`);
/** Weekday, 0 = Sunday: colour and whom the day belongs to by custom. */
export const WEEK: { [T: string]: { [d: number]: { c: string; d: string[] } } } = {
  hindu: { 0: { c: 'red', d: ['surya'] }, 1: { c: 'white', d: ['shiva', 'chandra'] }, 2: { c: 'red', d: ['hanuman', 'mangal'] }, 3: { c: 'green', d: ['ganesha', 'budha'] }, 4: { c: 'yellow', d: ['vishnu', 'brihaspati'] }, 5: { c: 'white', d: ['lakshmi', 'shukra'] }, 6: { c: 'blue', d: ['shani', 'hanuman'] } }
};
/** Seasons of the western church, with the colour worn at the altar. */
export const SEASON: [string, string, string, string][] = [['आगमन काल', 'Advent', 'آمد کا موسم', 'purple'], ['क्रिसमस काल', 'Christmas season', 'کرسمس کا موسم', 'white'], ['चालीसा काल', 'Lent', 'روزوں کا موسم', 'purple'], ['पुण्य त्रिदिवस', 'Holy Triduum', 'مقدس سہ روزہ', 'red'], ['पास्का काल', 'Easter season', 'ایسٹر کا موسم', 'white'], ['पेंतेकोस्त', 'Pentecost', 'پینتیکوست', 'red'], ['सामान्य काल', 'Ordinary Time', 'عام دن', 'green']];
/** Mysteries of the rosary by weekday (John Paul II, Rosarium Virginis Mariae, 2002). */
export const MYST: [string, string, string][] = [['महिमा के भेद', 'Glorious mysteries', 'جلالی بھید'], ['आनंद के भेद', 'Joyful mysteries', 'خوشی کے بھید'], ['दुख के भेद', 'Sorrowful mysteries', 'غم کے بھید'], ['महिमा के भेद', 'Glorious mysteries', 'جلالی بھید'], ['ज्योति के भेद', 'Luminous mysteries', 'نورانی بھید'], ['दुख के भेद', 'Sorrowful mysteries', 'غم کے بھید'], ['आनंद के भेद', 'Joyful mysteries', 'خوشی کے بھید']];
