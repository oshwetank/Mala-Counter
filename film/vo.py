import sys,os,json,time; sys.path.insert(0,'/home/user/voice'); os.chdir('/home/user/voice')
import numpy as np,soundfile as sf,torch; torch.set_num_threads(3)
M,F='Ritvik','Ishwari'
L=[('01',F,'एक सौ चार... एक सौ पाँच... एक सौ...'),('02',F,'अरे... कितना हुआ था?'),('03',M,'मन, नाम में रहे। गिनती... हम रख लेंगे।'),('04',M,'माला काउंटर।'),
('05',M,'एक स्पर्श... एक मनका।'),('06',F,'बस? इतना ही?'),('07',M,'बस, इतना ही।'),('08',F,'और सामने... मेरे अपने इष्ट।'),
('09',M,'शिव हों या राम, माँ लक्ष्मी हों या गणपति।'),('10',M,'मंत्र हो, सिमरन हो, तस्बीह हो, या रोज़री... हर आस्था का अपना रंग, अपनी रीत।'),
('11',F,'रुद्राक्ष, तुलसी, चंदन, मोती... पच्चीस तरह के मनके।'),('12',M,'आज की तिथि, व्रत और त्योहार... सब आपके सामने।'),
('13',M,'और एक सौ आठ पूरे होते ही, फ़ोन एक लंबे कंपन से बता देता है।'),('14',F,'आँखें खोलने की... ज़रूरत ही नहीं।'),
('15',M,'संकल्प सवा लाख का हो, तो भी... बस, एक-एक मनका करके।'),('16',F,'पंद्रह भाषाएँ। और जहाँ अटकें, वहाँ मदद।'),
('17',M,'न विज्ञापन। न लॉगिन। न इंटरनेट।'),('18',F,'बस आप... और आपकी प्रार्थना।'),('19',M,'माला काउंटर। एक मनका... एक नाम।')]
from maya_cpu import Maya; from judge import prosody
t=Maya(); O='/home/user/film/vo'; os.makedirs(O,exist_ok=True); R=[]
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
for v in (M,F):
    J=[(x,'hi',1000*int(i)+k+int(sys.argv[1]),i) for i,w,x in L if w==v and (not only or i in only) for k in range(4)]
    for a in range(0,len(J),12):
        for j,(w,why) in zip(J[a:a+12],t.generate([x[:3] for x in J[a:a+12]],voice=v)):
            if len(w)<6000: continue
            f=f'{O}/{j[3]}-{j[2]}.wav'; sf.write(f,w,24000); json.dump(dict(text=j[0],stop=why,voice=v),open(f[:-4]+'.json','w'),ensure_ascii=False)
        print(v,a,flush=True)
