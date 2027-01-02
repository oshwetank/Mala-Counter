import sys,os,json,glob; V='/home/user/voice'; F=os.getcwd(); sys.path.insert(0,V); os.chdir(V)
import numpy as np,soundfile as sf,torch; torch.set_num_threads(4); from judge import Ear,sim,prosody,missed
fs=sorted(glob.glob(F+'/vo/*.wav')); old=json.load(open(F+'/heard.json')) if os.path.exists(F+'/heard.json') else {}; new=[f for f in fs if f not in old]
if new:
    ear=Ear(); new.sort(key=os.path.getsize)
    for i in range(0,len(new),8):
        W=[sf.read(f,dtype='float32')[0] for f in new[i:i+8]]
        for f,w,h in zip(new[i:i+8],W,ear(W,['hi']*len(W))): j=json.load(open(f[:-4]+'.json')); old[f]=dict(heard=h,text=j['text'],stop=j['stop'],sim=round(sim(j['text'],h,'hi'),3),miss=missed(j['text'],h,'hi'),sec=round(len(w)/24000,2),**prosody(w,24000,j['text']))
        json.dump(old,open(F+'/heard.json','w'),ensure_ascii=False,indent=1)
def segs(f,gap=.13):
    w,_=sf.read(f); h=240; e=np.sqrt(np.convolve(w**2,np.ones(480)/480,'same'))[::h]; on=e>e.max()*.045; o=[];last=-99
    for i,x in enumerate(on):
        if x:
            if (i-last)*.01>gap: o.append(round(i*.01,2))
            last=i
    return o
for f in sorted(old): r=old[f]; r['segs']=segs(f); print(os.path.basename(f)[:-4],r['stop'],r['sim'],r['miss'],r['sec'],'f0',r['f0'],'std',r['std'],r['segs'],r['heard'])
json.dump(old,open(F+'/heard.json','w'),ensure_ascii=False,indent=1)
