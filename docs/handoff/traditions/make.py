import json,re,os
R='/home/user/Mala-Counter/'
E=json.load(open(R+'data/deities/hindu.json')); ids={e['id']:e for e in E}
fests={l.split('|')[7]:1 for l in re.findall(r"^(?:const F = `)?(h[a-z]?\|.*)$",open(R+'web/src/days.ts').read(),re.M) if l.count('|')==9}
fests={ (l.split('|')[8]):1 for l in open(R+'web/src/days.ts').read().replace('const F = `','').split('\n') if re.match(r'h[a-z]?\|',l) and l.count('|')>=9}
cred=json.load(open(R+'assets/deity/CREDITS.json'))
D='https://www.drikpanchang.com/vrats/'; W='https://en.wikipedia.org/wiki/'; WK=D+'weekdays/deities-weekdays-fasting.html'
K='https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/03_vratAdhikArin_and_related_topics/'
SP='https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc225559.html'
# checked: page = page text read in this research; repo = source already recorded in data/practice.json, not re-read; no = no page read
def d(w,sa,en,i,src,chk='page',note='',ti=None):
    o={'when':w,'sa':sa,'en':en,'ids':i.split(),'src':src,'checked':chk}
    if ti:o['ti']=ti
    if note:o['note']=note
    return o
F=lambda n:{'fest':n}
EK=d(F('Ekadashi'),'एकादशी','Ekadashi','vishnu',D+'ekadashidates.html','page','days.ts uses the Smarta rule; Vaishnava lineages sometimes keep the next day (docs/research/calendars.md)',[11,26])
PR=d(F('Pradosh'),'प्रदोष','Pradosh','shiva',D+'pradoshdates.html','page','decided after sunset',[13,28])
MS=d(F('Masik Shivaratri'),'मासिक शिवरात्रि','Masik Shivaratri','shiva',D+'masik-shivaratri-dates.html','page','decided at midnight',[29])
SK=d(F('Sankashti Chaturthi'),'संकष्टी चतुर्थी','Sankashti Chaturthi','ganesha',D+'sankashti-chaturthi-dates.html','page','decided at moonrise; mostly western and southern India',[19])
VC=d({'ti':[4]},'विनायक चतुर्थी','Vinayaka Chaturthi','ganesha',D+'vinayaka-chaturthi-dates.html','page','decided at midday')
MD=d({'ti':[8]},'मासिक दुर्गाष्टमी','Masik Durgashtami','durga',D+'masik-durgashtami-dates.html')
GC=d(F('Ganesh Chaturthi'),'गणेश चतुर्थी','Ganesh Chaturthi','ganesha',D+'vinayaka-chaturthi-dates.html')
SH=d(F('Maha Shivaratri'),'महाशिवरात्रि','Maha Shivaratri','shiva',D+'masik-shivaratri-dates.html')
JA=d(F('Janmashtami'),'जन्माष्टमी','Janmashtami','krishna',W+'Ashtami','page','Smarta and Vaishnava dates can differ by a day')
NV=d(F('Sharad Navaratri'),'शारदीय नवरात्रि','Sharad Navaratri','durga',W+'Shaktism')
def n(f,sa,i,note=''): return d(F(f),sa,f,i,'','no',note)
MON=d({'wd':1},'सोमवार','Monday','shiva',WK); WED=d({'wd':3},'बुधवार','Wednesday','ganesha',WK); TUEM=d({'wd':2},'मंगलवार','Tuesday','kartikeya',WK,'page','mainly Tamil custom')
THU=d({'wd':4},'गुरुवार','Thursday','vishnu',WK)
SUN=d({'wd':0},'रविवार','Sunday','surya',SP,'repo')
RS=d(F('Ratha Saptami'),'रथ सप्तमी','Ratha Saptami','surya','','no','named as the chief sun festival in a search result only')
G=lambda *g:[e['id'] for e in E if e['group'] in g]
P=[]
def p(id,sa,en,ur,main,groups,extra,sym,tile,days,src):
    m=main.split(); rest=[i for i in G(*groups)+extra.split() if i not in m]
    P.append({'id':id,'sa':sa,'en':en,'ur':ur,'main':m,'groups':groups,'ids':list(dict.fromkeys(rest)),'symbol':sym,'tile':tile,'days':days,'src':src})
HD=W+'Hindu_denominations'
p('shaiva','शैव','Shaiva','شیو','shiva mahakal kashi-vishwanath nataraja kala-bhairava dakshinamurti parvati ganesha kartikeya ardhanarishvara',['shiva','jyotirlinga'],'khandoba jyotiba mangeshi manjunatha gorakhnath muthappan ayyappa adi-shankaracharya ramana-maharshi om','trishula; tripundra (three lines of ash)','shiva',
 [MON,PR,MS,d({'ti':[23]},'कालाष्टमी','Kalashtami','kala-bhairava',D+'masik-kalashtami-dates.html','page','ashtami must prevail at night, so it may fall on saptami'),SH,
  d(F('Kala Bhairava Jayanti'),'कालभैरव जयंती','Kala Bhairava Jayanti','kala-bhairava',D+'masik-kalashtami-dates.html'),d({'wd':0},'रविवार','Sunday','kala-bhairava',WK),n('Kartika Purnima','कार्तिक पूर्णिमा','shiva')],[HD,W+'Shaivism',W+'Tilaka'])
p('shakta','शाक्त','Shakta','شاکت','durga kali lakshmi saraswati tripura-sundari parvati ambika chamunda bagalamukhi kamakhya',['navadurga','mahavidya','shakti','ashtalakshmi'],
 ' '.join(i for i in G('regional') if i not in 'golu-devta baba-balak-nath ramdevji gogaji tejaji jhulelal khandoba jyotiba mangeshi manjunatha muneeswaran karuppasamy ayyanar ayyappa muthappan'.split())+' gayatri ramakrishna sarada-devi kala-bhairava','Shri Yantra (Shri Chakra, Srikula); red dot on the forehead','durga',
 [MD,d({'ti':[8,23]},'अष्टमी','Ashtami','durga',K,'repo'),d({'ti':[9,24]},'नवमी','Navami','durga',K,'repo'),
  d({'wd':5},'शुक्रवार','Friday','lakshmi santoshi',WK,'page','source names Santoshi and Vaibhava Lakshmi; Friday for Lalita or Devi in general was not verified'),d({'wd':2},'मंगलवार','Tuesday','kali durga',SP,'repo'),d({'wd':6},'शनिवार','Saturday','kali',WK,'page','east-Indian custom probable, region not stated by the source'),
  NV,n('Chaitra Navaratri · New Year','चैत्र नवरात्रि','durga'),n('Durga Ashtami','दुर्गा अष्टमी','durga'),n('Maha Navami','महा नवमी','durga'),
  d(F('Diwali'),'काली पूजा','Kali Puja (night of Diwali)','kali',W+'Kali_Puja','page','eastern India: Bengal, Assam, Odisha (region from general knowledge); elsewhere Lakshmi'),n('Vasant Panchami','वसंत पंचमी','saraswati'),n('Sheetala Ashtami','शीतला अष्टमी','sheetala','mostly north and west India')],[HD,W+'Shaktism',W+'Tilaka'])
p('vaishnava','वैष्णव','Vaishnava','ویشنو','vishnu krishna rama radha-krishna hanuman lakshmi-narayan venkateswara jagannath vitthal narasimha',['vishnu','avatar'],'lakshmi padmavathi ashtalakshmi-x raghavendra chaitanya ramanuja swaminarayan dnyaneshwar tukaram jalaram neem-karoli-baba mahalasa yamuna'.replace(' ashtalakshmi-x',''),'shankha and chakra; urdhva pundra (upright mark)','vishnu',
 [EK,THU,JA,n('Rama Navami','राम नवमी','rama'),n('Devshayani Ekadashi','देवशयनी एकादशी','vitthal vishnu'),n('Dev Uthani Ekadashi','देवउठनी एकादशी','vishnu'),n('Nirjala Ekadashi','निर्जला एकादशी','vishnu'),n('Gita Jayanti','गीता जयंती','krishna'),n('Radha Ashtami','राधा अष्टमी','radha'),n('Narasimha Jayanti','नृसिंह जयंती','narasimha'),n('Rath Yatra','रथ यात्रा','jagannath'),n('Govardhan Puja','गोवर्धन पूजा','krishna'),
  d(F('Purnima'),'पूर्णिमा','Purnima','satyanarayan',D+'purnimasidates.html','page','Satyanarayan puja may fall a day earlier',[15]),d({'wd':2},'मंगलवार','Tuesday','hanuman',WK),n('Hanuman Janmotsav','हनुमान जन्मोत्सव','hanuman','other dates in parts of the south')],[HD,W+'Vaishnavism',W+'Tilaka'])
p('smarta','स्मार्त','Smarta','سمارت','shiva vishnu durga surya ganesha kartikeya gayatri adi-shankaracharya',['main'],'sharadamba kamakshi dakshinamurti dattatreya parvati lakshmi-narayan','Panchayatana: five deities, one in the centre','adi-shankaracharya',
 [SUN,MON,WED,THU,EK,PR,MS,VC,SK,MD,d({'ti':[7,22]},'सप्तमी','Saptami','surya',K,'repo'),d({'ti':[6]},'षष्ठी','Shashthi','kartikeya',D+'skanda-sashti-dates.html'),RS,SH,GC,JA,NV,n('Rama Navami','राम नवमी','rama')],[HD,W+'Panchayatana_puja',W+'Shanmata',W+'Smarta_tradition'])
p('ganapatya','गाणपत्य','Ganapatya','گانپتیہ','ganesha shiva parvati vishnu surya durga',[],'kartikeya','modaka and elephant face (not verified as sect sign); red mark of sandal paste on the forehead','ganesha',
 [WED,VC,SK,GC,n('Ganesh Jayanti','गणेश जयंती','ganesha','mostly Maharashtra'),n('Sakat Chauth','सकट चौथ','ganesha','north India')],[HD,W+'Ganapatya',W+'Tilaka'])
p('kaumara','कौमार','Kaumara','کومار','kartikeya shiva parvati ganesha meenakshi dakshinamurti',[],'kamakshi abirami muneeswaran karuppasamy ayyanar','vel (spear) and peacock (general knowledge, page not checked)','kartikeya',
 [TUEM,d({'ti':[6]},'षष्ठी','Skanda Shashthi','kartikeya',D+'skanda-sashti-dates.html','page','preferred on the day panchami and shashthi meet, so it may be a day early')],[HD,W+'Kaumaram',W+'Shanmata'])
p('all','सभी','All / not sure','سب','ganesha shiva vishnu krishna rama hanuman durga lakshmi saraswati kali surya kartikeya',sorted({e['group'] for e in E}),'','Om','om',
 [SUN,MON,d({'wd':2},'मंगलवार','Tuesday','hanuman',WK),WED,THU,d({'wd':5},'शुक्रवार','Friday','lakshmi',WK),d({'wd':6},'शनिवार','Saturday','shani','https://vishvasa.github.io/kalpAntaram/dharmaH/nibandhaH/en/kANe/history/v5p1/1_Vratas_and_Utsavas/13_List_of_Vratas_and_Utsavas/','repo')],[HD])
P[-1]['note']='days: also every h-line of web/src/days.ts'
if not os.path.exists(R+'assets/deity/om.jpg'): P[-1]['tile']='ganesha'
bad=[]
for q in P:
    for i in q['main']+q['ids']+[q['tile']]+sum((x['ids'] for x in q['days']),[]):
        if i not in ids: bad.append(i)
    if not os.path.exists(R+f"assets/deity/{q['tile']}.jpg"): bad.append('tile '+q['tile'])
    if not 6<=len(q['main'])<=12: bad.append('main '+q['id'])
    for x in q['days']:
        if 'fest' in x['when'] and x['when']['fest'] not in fests: bad.append(x['when'])
        if x['checked']!='no' and not x['src']: bad.append(x)
    c=[x['checked'] for x in q['days']]; print(q['id'],len(q['main']),len(q['ids']),{k:c.count(k) for k in set(c)})
print('BAD',bad); s=set(sum((q['main']+q['ids'] for q in P[:-1]),[])); print('ONLY IN ALL',[i for i in ids if i not in s])
json.dump(P,open('paths.json','w'),ensure_ascii=False,indent=1)
