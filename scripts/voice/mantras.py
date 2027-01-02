"""Records every mantra once, with the ready-made voices of Maya 2 Native (Apache-2.0), on an ordinary computer.
  python mantras.py <work folder> [tries]     run again to go on; only what is missing or not yet good is made
Voice, pace and room follow the character of the deity (docs/research/sounds.md; the same lists are in web/src/char.ts). Sanskrit is given to the model
in Devanagari as Hindi and in Telugu letters as Telugu, whose readers speak every final vowel; an independent recogniser writes down what it hears, and the
reading whose sounds are nearest to the mantra is kept. Clips are named as voice.ts names them, over 'm|<text>'. Nobody has listened: see README.md."""
import json,os,re,sys,subprocess,time,zlib
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.realpath(__file__))+'/../..'; SP=json.load(open(ROOT+'/data/speech.json',encoding='utf8')); sys.path[:0]=[HERE,ROOT+'/scripts/ear']
def name(s,l='m'):
    h=0x811c9dc5
    for b in memoryview((l+'|'+s).encode('utf-16-le')).cast('H'): h^=b; h=(h*0x01000193)&0xffffffff
    return '%08x'%h
ch=open(ROOT+'/web/src/char.ts',encoding='utf8').read(); LIST={k:re.search(k+r" = '([^']*)'",ch)[1].split() for k in('HEAVY','LIGHT','FIERCE','SOFT')}
FEM='(devi|mata|lakshmi|shwari|sundari|amman|amba|maihar|shakti|kali|gauri|mai)$'
def cast(e,T):
    """(voice, pace): mature and slow for Shiva, bright for Krishna, strong for Durga, gentle for Lakshmi, steady for the others"""
    i,g=e['id'],e.get('group','')
    if i in LIST['HEAVY'] or g=='jyotirlinga': return ('Vasant',.9)
    if i in LIST['LIGHT']: return ('Nakul',.97)
    if i in LIST['FIERCE'] or g=='mahavidya' and i not in LIST['SOFT']: return ('Charvi',.94)
    if i in LIST['SOFT'] or g in('ashtalakshmi','river'): return ('Ahana',.94)
    if T=='hindu' and (g in('shakti','navadurga') or re.search(FEM,i) or re.search('यै नमः',e['mantras'][0]['t'])): return ('Jahnavi',.93)
    if T=='jain': return ('Siddhant',.93)
    if T=='buddhist': return ('Satvik',.9)
    if T=='christian': return ('Malini',.97)
    return ('Anirban',.92)
def script(s):
    for a,b,l in((0x900,0x97f,'hi'),(0x980,0x9ff,'bn'),(0xa00,0xa7f,'pa'),(0xa80,0xaff,'gu'),(0xb80,0xbff,'ta'),(0xd00,0xd7f,'ml'),(0x20,0x7f,'en')):
        if all(a<=ord(c)<=b or c in ' .,;!?।॥…•-\u2019\u0964\u0965\u200d\u200c' for c in s): return l
    return ''
def jobs():
    o={}
    for f in('hindu','jain','buddhist','sikh','christian','other'):
        for e in sorted(json.load(open(f'{ROOT}/data/deities/{f}.json',encoding='utf8')),key=lambda e:e['rank']):
            for m in e['mantras']:
                for t in [p['t'] for p in m['phases']] if m.get('phases') else [m['t']]:
                    if not t or t in o: continue
                    w=SP.get(t,{}).get('full',t); l=script(w)
                    if not l or '…' in w: continue                    # Tibetan, Chinese, Urdu: no voice here that says them properly
                    L=m.get('lang') or ('sa' if l=='hi' else l); v,p=cast(e,f); o[t]=dict(k=name(t),t=t,w=re.sub('[•॥।]+',',',w).strip(' ,'),l='mr' if l=='hi' and L=='mr' else l,sa=l=='hi' and L not in('hi','mr'),v=v,p=p,id=e['id'])
    return list(o.values())
def forms(j):
    a=[(j['w'],j['l'])]
    if j['sa']:
        a.insert(0,(''.join(chr(ord(c)+0x300) if '\u0901'<=c<='\u094d' else c for c in j['w'].replace('ॐ','ओम्').replace('ँ','ं')),'te'))
    return a
W={'aA':.3,'sS':.25,'tT':.25,'dD':.25,'iu':.9,'ie':.5,'uo':.5,'nm':.5,'vb':.4,'pf':.3,'kg':.5,'cj':.5,'td':.5,'rl':.7}; W.update({k[::-1]:v for k,v in list(W.items())})
def near(a,b):
    """1 = the same sounds"""
    D=list(range(len(b)+1))
    for i,x in enumerate(a):
        p,D[0]=D[0],D[0]+(.3 if x=='h' else 1)
        for k,y in enumerate(b): p,D[k+1]=D[k+1],min(p+(0 if x==y else W.get(x+y,1)),D[k+1]+(.3 if x in'ha' else 1),D[k]+(.3 if y in'ha' else 1))
    return 1-D[-1]/max(1,len(a))
deva=lambda t:''.join(chr(ord(c)-(0x80 if c<'\u0a00' else 0x280)) if '\u0980'<=c<='\u09ff' or '\u0b80'<=c<='\u0bff' else c for c in t)      # Bengali and Tamil letters by their place in the table
def expect(j):
    import ph; j=dict(j,w=deva(j['w']))
    return [x for x in ph.sounds(j['w'].replace(',',' '),'sa' if j['sa'] else j['l'])] if j['l']!='en' else list(re.sub('[^a-z]','',j['w'].lower()))
def heard(h,j):
    import ph
    if j['l']=='en': return list(re.sub('[^a-z]','',h.lower()))
    h=deva(h); return ph.sounds(h,'hi' if re.search('[\u0900-\u097f]',h) and not j['sa'] else 'sa')
def finish(w):
    """rumble out, silence trimmed, the same loudness for all (spoken parts at -20 dB), no click at either end"""
    import numpy as np; from scipy.signal import butter,sosfiltfilt
    w=sosfiltfilt(butter(2,60,'high',fs=24000,output='sos'),np.asarray(w,np.float64)); h=240; e=np.sqrt(np.convolve(w**2,np.ones(h)/h,'same')); on=np.where(e>e.max()*.02)[0]; w=w[max(0,on[0]-1200):on[-1]+2400]
    e=np.convolve(w**2,np.ones(2400)/2400,'same'); w*=10**(-20/20)/np.sqrt(e[e>e.max()*.02].mean()); w[:480]*=np.sin(np.linspace(0,np.pi/2,480))**2; w[-1200:]*=np.cos(np.linspace(0,np.pi/2,1200))**2; return w
def soften(x):
    """a vowel that starts hard is heard as 'pom' instead of 'om': it opens over 60 ms"""
    import numpy as np; e=np.sqrt(np.convolve(x**2,np.ones(240)/240,'same')); a=max(0,int(np.argmax(e>.05*e.max()))-120); y=x[a:].copy(); y[:1440]*=np.sin(np.linspace(0,np.pi/2,1440))**2; return np.concatenate([np.zeros(600),y])
def encode(wav):
    b=wav[:-4]; q=['ffmpeg','-v','error','-y','-i',wav,'-map_metadata','-1','-ac','1']
    subprocess.run(q+['-c:a','libopus','-b:a','20k','-vbr','on','-application','audio','-frame_duration','40',b+'.ogg'],check=True); subprocess.run(q+['-ar','24000','-c:a','aac','-b:a','28k','-movflags','+faststart',b+'.m4a'],check=True)
if __name__=='__main__':
    out=sys.argv[1]; tries=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 4; st=sys.argv[3] if len(sys.argv)>3 else ''; cap=float(os.environ.get('SECS','1e9')); raw=out+'/raw'; os.makedirs(raw,exist_ok=True); rp=out+'/report.json'; R=json.load(open(rp)) if os.path.exists(rp) else {}; J=jobs(); ONLY=os.environ.get('ONLY','').split()
    if os.environ.get('KEYS'): J=[j for j in J if j['k'] in os.environ['KEYS'].split()]
    if ONLY: J=[j for j in J if j['id'] in ONLY]
    good=lambda j:R.get(j['k'],{}).get('sim',0)>=.93 and R[j['k']]['stop']=='eos'
    if not st:
        for s in('gen','ear'): subprocess.run([sys.executable,*sys.argv[:2],str(tries),s],check=True)
    elif st=='gen':
        import numpy as np,soundfile as sf; from maya_cpu import Maya; import torch; torch.set_num_threads(int(os.environ.get('TH','4'))); N=8; T=[]
        for j in J:
            n=R.get(j['k'],{}).get('tries',0)
            if good(j) or n>=tries: continue
            F=forms(j)
            for a in range(n,min(tries,n+2)):
                f=f"{raw}/{j['k']}-{a}.wav"
                if not os.path.exists(f): w,l=F[a%len(F)]; T.append((j['v'],len(w),w if w[-1] in '.!' else w+'.',l,f))
        T.sort(); tts=Maya() if T else 0; t0=time.time(); au=0; i=0
        while i<len(T) and time.time()-t0<cap:
            B=[x for x in T[i:i+N] if x[0]==T[i][0]]; i+=len(B)
            for x,(w,why) in zip(B,tts.generate([(x[2],x[3],zlib.crc32(x[4][-14:].encode())%99991) for x in B],voice=B[0][0],temp=.75,dtemp=.6)): sf.write(x[4],w,24000,subtype='FLOAT'); json.dump([why,x[3],x[0]],open(x[4][:-3]+'json','w')); au+=len(w)/24000
            print('gen',i,'/',len(T),f'x{(time.time()-t0)/au:.2f}',flush=True)
    else:
        import numpy as np,soundfile as sf; from asr import Asr; import scipy.signal as sg
        ear=Asr(); K={j['k']:j for j in J}; fs=sorted((f for f in os.listdir(raw) if f.endswith('.json')),key=lambda f:os.path.getsize(raw+'/'+f[:-4]+'wav')); rng=np.random.default_rng(3); t0=time.time()
        for i in range(0,len(fs),8):
            if time.time()-t0>cap: break
            B=[f for f in fs[i:i+8] if f.split('-')[0] in K]; X=[sf.read(raw+'/'+f[:-4]+'wav',dtype='float32')[0] for f in B]; M=[json.load(open(raw+'/'+f)) for f in B]
            for f,x,m in zip(B,X,M):
                h=ear(x,24000); k,n=f[:-5].split('-'); j=K[k]; s=near(expect(j),heard(h,j)); q=s-(.3 if m[0]!='eos' else 0); o=R.get(k); T1=max(int(n)+1,o['tries'] if o else 0)
                if not o or q>o['score']:
                    y=finish(x); y=soften(y) if expect(j)[:2]==['o','m'] else y; os.makedirs(out+'/m',exist_ok=True); g=f'{out}/m/{k}.wav'; sf.write(g,y,24000)
                    wet=(.10 if j['v'] in('Vasant','Satvik') else .06); nn=int(24000*1.3); r=rng.standard_normal(nn)*10**(-3*np.arange(nn)/nn); r[:300]=0; r=sg.sosfilt(sg.butter(1,3200,'lp',fs=24000,output='sos'),r); r/=np.sqrt((r**2).sum()); y=np.concatenate([y,np.zeros(14000)]); y=y+wet*2*sg.fftconvolve(y,r)[:len(y)]; y[-7000:]*=np.cos(np.linspace(0,np.pi/2,7000))**2; sf.write(g,y*min(1,.84/abs(y).max()),24000)
                    subprocess.run(['ffmpeg','-v','error','-y','-i',g,'-af',f"atempo={j['p']}",g[:-4]+'.t.wav'],check=True); os.replace(g[:-4]+'.t.wav',g); encode(g); R[k]=dict(id=j['id'],t=j['t'],heard=h,sim=round(s,3),score=round(q,3),stop=m[0],form=m[1],voice=m[2],sec=round(len(y)/24000/j['p'],1))
                R[k]['tries']=T1
            json.dump(R,open(rp,'w'),ensure_ascii=False,indent=0)
            for f in fs[i:i+8]: os.remove(raw+'/'+f); os.remove(raw+'/'+f[:-4]+'wav')
        G=[j for j in J if j['k'] in R]; print(len(J),'mantras',len(G),'made',sum(map(good,G)),'good; mean',round(float(np.mean([R[j['k']]['sim'] for j in G])),3),flush=True)
