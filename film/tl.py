# Where everything starts. Scenes start on the bars of the music, sentences where the scene has room, pictures exactly on the words (words.json).
import json
B=60/97*4; L=json.load(open('words.json'))['lines']; M=8.55; bars=[3,6,8.75,11.75,14.25,16.25,19.75,22,24,28]; S=[0,M-.3]+[M+n*B for n in bars]
# the moment the FIRST word is heard, as distance from the start of its scene
AT={'01':(0,.55),'02':None,'03':(1,.75),'04':(1,5.45),'05':(2,1.0),'07':(2,3.95),'08':(3,-.35),'09':(3,2.75),'10':(4,.4),'11':(5,.45),'12':(6,.3),'13':(7,.15),'14':(7,6.3),'15':(8,.4),'16':(9,.4),'17':(10,.35),'20':(10,3.95),'18':(10,7.05),'19':(11,1.5)}
T={k:S[v[0]]+v[1] for k,v in AT.items() if v}; F={k:min(x['w'].values()) for k,x in L.items()}; T['02']=T['01']+F['02']-F['01']            # the hook is one take, left as it was said
W={k:{n:round(T[k]+t-F[k],3) for n,t in x['w'].items()} for k,x in L.items()}; E={k:T[k]+L[k]['b']-.1-F[k] for k in L}; w=lambda k:list(W[k].values())
full=E['13']+.12; beat=B/4; tap0=W['05']['स्पर्श']+.02; play=E['19']+.25; end=play+4.2; S.append(end)
tl=dict(s=S,v=T,e=E,w={k:w(k) for k in L},end=end,M=M,nums=[[a,n] for a,n in zip(w('01'),('104','105','10…'))],lost=w('02')[0]-.05,taps=[tap0+i*beat for i in range(8)],god=w('09'),full=full,cnt=[full-.8*k for k in(3,2,1)]+[full],lid=T['14']-.25,help=w('16')[2]-.12,only=T['18']-.3,free=T['20']-.2,play=play,tap0=tap0,endDir='r/end',trackN=144,endN=168,
 lang=['हिन्दी','English','मराठी','বাংলা','తెలుగు','தமிழ்','ગુજરાતી','اردو','ಕನ್ನಡ','മലയാളം','ଓଡ଼ିଆ','ਪੰਜਾਬੀ','অসমীয়া','संस्कृतम्','नेपाली'],track='r/track')
json.dump(tl,open('tl.json','w'),ensure_ascii=False,indent=1); open('tl.js','w').write('var TL='+json.dumps(tl,ensure_ascii=False)+';')
ks=sorted(T,key=T.get)
for i,k in enumerate(ks):
    n=ks[i+1] if i+1<len(ks) else None; s=max(j for j in range(12) if T[k]>=S[j]-.5); print(k,'scene',s+1,'%.2f-%.2f'%(T[k],E[k]),'pause after %.2f'%((T[n] if n else end)-E[k]),'| scene leaves %.2f later'%(S[s+1]-E[k]))
assert all(T[b]>E[a]+.15 for a,b in zip(ks,ks[1:])); print('end',round(end,2),'full',round(full,2))
