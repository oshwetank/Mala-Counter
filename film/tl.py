# where everything starts. Music enters with scene 2; from there scenes start on its bars.
import json,glob,os,soundfile as sf
B=60/97*4; best=json.load(open('best.json')) if os.path.exists('best.json') else {}
est=dict(zip(['%02d'%i for i in range(1,20)],[4.6,1.8,3.6,1.2,2.4,1.3,1.4,2.6,4.6,6.6,4.6,4.0,4.8,2.2,3.8,3.8,3.2,2.6,3.2])); D={k:(sf.info(best[k]['file']).duration if k in best else est[k]) for k in est}
M=7.4; b=lambda n:M+n*B                       # M: the moment the music enters
bars=[2.5,6,9,12,14,16,20,22,24.5,27.5]; S=[0]+[M-.3]+[b(x) for x in bars]; 
T={'01':.5}; T['02']=T['01']+D['01']+.75; T['03']=M+.1; T['04']=S[2]-1.45; T['05']=S[2]+1.05; T['06']=T['05']+D['05']+.45; T['07']=T['06']+D['06']+.2; T['08']=S[3]-.55; T['09']=T['08']+D['08']+.3
T['10']=S[4]+.35; T['11']=S[5]+.45; T['12']=S[6]+.35; full=b(13.5+4+2-.0) ; T['13']=S[7]+.1; full=T['13']+D['13']+.1; T['14']=full+2.4; T['15']=S[8]+.3; T['16']=S[9]+.25; T['17']=S[10]+.3; T['18']=T['17']+D['17']+.45; T['19']=S[11]+2.0
end=T['19']+D['19']+2.6; S.append(end); m=best.get
V=lambda k,d: best.get(k,{}).get('marks',d)   # seconds inside a sentence where its words start
g9=V('09',[0,1.1,1.9,3.2]); tl=dict(s=S,v=T,d=D,end=end,M=M,nums=[[T['01']+x,n] for x,n in zip(V('01',[0,1.6,3.2]),('104','105','10…'))],lost=T['01']+D['01']+.25,taps=[S[2]+1.35+i*B/4*(1) for i in range(8)],gap5=V('05',[0,1.1])[1],god=[T['09']+x for x in g9],g11=V('11',[0,.8,1.5,2.1,2.9])[1:],g12=V('12',[.5,1.3,2.1]),full=full,lid=T['14']-.2,help=T['16']+V('16',[0,1.6])[1],g17=V('17',[0,1.1,2.1]),only=T['18']-.25,g19=V('19',[0,1.4])[1],
 lang=['हिन्दी','English','मराठी','বাংলা','తెలుగు','தமிழ்','ગુજરાતી','اردو','ಕನ್ನಡ','മലയാളം','ଓଡ଼ିଆ','ਪੰਜਾਬੀ','অসমীয়া','संस्कृतम्','नेपाली'],track='r/track',trackN=144,end_='r/end',endN=168)
tl['cnt']=[full-.8*k for k in(3,2,1)]+[full]
tl['tap0']=tl['taps'][0]; tl['endDir']='r/end'
json.dump(tl,open('tl.json','w'),ensure_ascii=False,indent=1); open('tl.js','w').write('var TL='+json.dumps(tl,ensure_ascii=False)+';')
for a,c in zip(S,S[1:]): print(round(a,2),round(c-a,2),end=' | ')
ks=sorted(T); print('end',round(end,1)); [print('OVERLAP',k,n,round(T[k]+D[k]-T[n],2)) for k,n in zip(ks,ks[1:]) if T[k]+D[k]>T[n]+.02]
