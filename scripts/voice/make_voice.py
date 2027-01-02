#!/usr/bin/env python3
"""make_voice.py sentences.json outdir [--langs hi,en] [--engine maya|mio|files] [--voice Vaidehi] [--tries 6]
sentences.json = {lang:{name:text}}. Writes <out>/<lang>/<name>.wav .ogg .m4a and <out>/report.json. Resumable: finished clips are skipped
(a changed text is made again). Speaking and checking run in turns as two processes, to stay near 7 GB of memory. More readings are made when speech-to-text does not hear the sentence. The best one is kept."""
import argparse,shutil,json,os,subprocess,sys,time,zlib
import numpy as np, soundfile as sf, torch, pyloudnorm
from scipy.signal import butter,sosfiltfilt
torch.set_num_threads(2)
from judge import Ear,sim,prosody,missed
SR=24000
def finish(w):
    w=sosfiltfilt(butter(2,55,'high',fs=SR,output='sos'),np.asarray(w,np.float64)-np.mean(w))
    h=SR//100; e=np.sqrt(np.convolve(w**2,np.ones(h)/h,'same')); on=np.where(e>e.max()*.02)[0]
    a,b=on[0]-int(.05*SR),on[-1]+int(.14*SR); w=np.pad(w,(max(0,-a),max(0,b-len(w))))[max(0,a):b+max(0,-a)]
    f=int(.02*SR); w[:f]*=np.sin(np.linspace(0,np.pi/2,f))**2; f=int(.1*SR); w[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2
    w*=10**((-18-pyloudnorm.Meter(SR,block_size=.4).integrated_loudness(w))/20)
    p=10**(-1.5/20)                                   # soft limiter for the few peaks above
    if abs(w).max()>p:
        k=int(.005*SR); from scipy.ndimage import maximum_filter1d,uniform_filter1d
        g=np.minimum(1,p/np.maximum(maximum_filter1d(abs(w),2*k+1),1e-9)); w=w*uniform_filter1d(g,k); w=np.clip(w,-p,p)
    return w.astype(np.float32)
def encode(wav):
    b=wav[:-4]; q=['ffmpeg','-v','error','-y','-i',wav,'-map_metadata','-1','-ac','1']
    subprocess.run(q+['-c:a','libopus','-b:a','18k','-vbr','on','-application','audio','-frame_duration','40',b+'.ogg'],check=True)
    subprocess.run(q+['-ar','24000','-c:a','aac','-b:a','24k','-movflags','+faststart',b+'.m4a'],check=True)
F0=(165,245)                                          # one person: the median pitch of a sentence stays in her range
def ok(r): return r['stop']=='eos' and not r['miss'] and r['similarity']>=.85 and F0[0]<=r['f0']<=F0[1]
def score(r,text):
    """words first; then melody that is neither flat nor wild, and an unhurried pace"""
    s=r['similarity']; s-=.02*max(0,3-r['std'])+.01*max(0,r['std']-6.5)
    s-=.1*len(r['miss'])
    if not F0[0]<=r['f0']<=F0[1]: s-=.25
    if r['stop']!='eos': s-=.5
    return s-.1*max(0,r['peak']-.99)
if __name__=='__main__':
    P=argparse.ArgumentParser(); P.add_argument('json'); P.add_argument('out'); P.add_argument('--langs'); P.add_argument('--engine',default='maya'); P.add_argument('--voice',default='Vaidehi')
    P.add_argument('--tries',type=int,default=6); P.add_argument('--first',type=int,default=2,help='readings per round'); P.add_argument('--good',type=float,default=.96); P.add_argument('--tag',help='language tag given to the model')
    P.add_argument('--script',help='write Devanagari text in this script for the model'); P.add_argument('--stage'); A=P.parse_args()
    S=json.load(open(A.json)); rp=A.out+'/report.json'; raw=A.out+'/.raw'; os.makedirs(raw,exist_ok=True); N=12
    R=json.load(open(rp)) if os.path.exists(rp) else {}; LL=A.langs.split(',') if A.langs else list(S)
    def put():
        json.dump(R,open(rp+'.tmp','w'),ensure_ascii=False,indent=1); os.replace(rp+'.tmp',rp)
    def need(l):
        o=[]
        for k,t in S[l].items():
            r=R.get(l+'/'+k,{})
            if r.get('text')!=t or not os.path.exists(f'{A.out}/{l}/{k}.m4a') or (not ok(r) and r['tries']<A.tries): o.append((k,r['tries'] if r.get('text')==t else 0))
        return o
    if A.stage is None:
        while any(need(l) for l in LL) or any(f.endswith('.wav') for f in os.listdir(raw)):
            for st in ('gen','ear'): subprocess.run([sys.executable]+sys.argv+['--stage',st],check=True)
            R=json.load(open(rp))
        for l in LL:
            a=[R2 for q,R2 in json.load(open(rp)).items() if q.startswith(l+'/')]; m=lambda x:round(float(np.mean([r[x] for r in a])),2)
            print('==',l,len(a),'clips sim',m('similarity'),'min',min(r['similarity'] for r in a),'pitch std',m('std'),'rate',m('rate'),'pass',sum(map(ok,a)),'left',[(r['key'],r['f0'],r['miss'],r['heard']) for r in a if not ok(r)],flush=True)
    elif A.stage=='gen':
        def say(t):
            if A.script:
                from indic_transliteration import sanscript as X; return X.transliterate(t,X.DEVANAGARI,getattr(X,A.script.upper())).replace('।','.')
            return t
        jobs=[]
        for l in LL: jobs+=sorted([(say(S[l][k]),A.tag or l,zlib.crc32((l+k).encode())%99991+n+j,l,k,n+j) for k,n in need(l) for j in range(A.first if n==0 else 2)],key=lambda x:len(x[0]))
        jobs=[j for j in jobs if not os.path.exists(f'{raw}/{j[3]}-{j[4]}-{j[5]}.wav')]
        if jobs:
            if A.engine=='maya':
                from maya_cpu import Maya; tts=Maya(); gen=lambda it:tts.generate(it,voice=A.voice)
            else:
                from mio import Mio; d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ref'); gen=Mio([os.path.join(d,f) for f in sorted(os.listdir(d))]).generate
            T=time.time(); au=0
            for i in range(0,len(jobs),N):
                J=jobs[i:i+N]; G=gen([x[:3] for x in J])
                for x,(w,why) in zip(J,G):
                    au+=len(w)/SR; w=finish(w) if len(w)>SR//2 and np.abs(w).max()>.01 else np.zeros(SR,np.float32)
                    f=f'{raw}/{x[3]}-{x[4]}-{x[5]}'; json.dump(dict(seed=x[2],stop=why,tag=x[1]),open(f+'.json','w')); sf.write(f+'.wav',w,SR)
                print('gen',J[0][3],i+len(J),'/',len(jobs),f'RTF {(time.time()-T)/au:.2f}',flush=True)
    else:
        fs=sorted(f[:-4] for f in os.listdir(raw) if f.endswith('.wav')); ear=Ear(); T=time.time(); au=0
        fs=sorted(fs,key=lambda f:os.path.getsize(f'{raw}/{f}.wav'))
        for i in range(0,len(fs),8):
            B=[f.split('-') for f in fs[i:i+8]]; W=[sf.read(f'{raw}/{f}.wav',dtype='float32')[0] for f in fs[i:i+8]]; H=ear(W,[b[0] for b in B]); au+=sum(map(len,W))/SR
            for (l,k,n),f,w,h in zip(B,fs[i:i+8],W,H):
                t=S[l][k]; m=json.load(open(f'{raw}/{f}.json')); r=dict(lang=l,key=k,text=t,heard=h,similarity=round(sim(t,h,l),3),miss=missed(t,h,l),seconds=round(len(w)/SR,2),**prosody(w,SR,t),seed=m['seed'],stop=m['stop'],engine=A.engine,voice=A.voice,tag=m['tag']+('/'+A.script if A.script else ''))
                r['score']=round(score(r,t),3); 
                if not ok(r) and F0[0]<=r['f0']<=F0[1] and r['stop']=='eos': os.makedirs(A.out+'/../cand',exist_ok=True); sf.write(f'{A.out}/../cand/{l}-{k}-{r["seed"]}.wav',w,SR); json.dump(r,open(f'{A.out}/../cand/{l}-{k}-{r["seed"]}.json','w'))
                o=R.get(l+'/'+k); q=max(int(n)+1,o['tries'] if o and o['text']==t else 0)
                if o is None or o['text']!=t or r['score']>o['score'] or not os.path.exists(f'{A.out}/{l}/{k}.m4a'):
                    os.makedirs(f'{A.out}/{l}',exist_ok=True); g=f'{A.out}/{l}/{k}.wav'; sf.write(g,w,SR); encode(g); R[l+'/'+k]=r
                R[l+'/'+k]['tries']=q
                r=R[l+'/'+k]; A2=A.out+'/../final/'+l; os.makedirs(A2,exist_ok=True)
                if ok(r): [shutil.copy(f'{A.out}/{l}/{k}{e}',A2) for e in ('.ogg','.m4a')]
            put()
            for f in fs[i:i+8]: os.remove(f'{raw}/{f}.wav'); os.remove(f'{raw}/{f}.json')
            print('ear',i+len(B),'/',len(fs),f'RTF {(time.time()-T)/au:.2f}',flush=True)
    if A.stage: print(A.stage,*[x.split()[1] for x in open('/proc/self/status') if x.startswith('VmHWM')],'kB peak',flush=True)
