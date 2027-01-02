# subtitles from the same clock as the film: out/*.hi.srt and out/*.en.srt
import json,re
T=json.load(open('tl.json')); src=open('vo.py').read(); HI=dict(re.findall(r"\('(\d\d)',[MF],'([^']+)'\)",src))
EN={'01':'One hundred and four… one hundred and five… one hundred and…','02':'Oh… how many was that?','03':'Let your mind stay with the name. We will keep the count.','04':'Mala Counter.','05':'One touch… one bead.','06':'That is all?','07':'That is all.','08':'And before me… the one I pray to.','09':'Shiva or Ram, Mother Lakshmi or Ganapati.','10':'Mantra, simran, tasbih or rosary… every faith has its own colour, its own way.','11':'Rudraksha, tulsi, sandalwood, pearl… twenty-five kinds of beads.','12':"Today's tithi, fasts and festivals… all before you.",'13':'And when one hundred and eight are complete, the phone tells you with one long vibration.','14':'No need to open your eyes at all.','15':'Even if the vow is a lakh and a quarter… one bead at a time.','16':'Fifteen languages. And help wherever you are stuck.','17':'No ads. No login. No internet.','18':'Only you… and your prayer.','19':'Mala Counter. One bead… one name.'}
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000); K=sorted(HI)
for l,D in(('hi',HI),('en',EN)):
    o=[]
    for i,k in enumerate(K):
        a=T['v'][k]; e=a+T['d'][k]+.25; e=min(e,T['v'][K[i+1]]-.04) if i+1<len(K) else e; o.append(f'{i+1}\n{f(a)} --> {f(e)}\n{D[k]}\n')
    open(f'out/mala-counter-film.{l}.srt','w').write('\n'.join(o))
