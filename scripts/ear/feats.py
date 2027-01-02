# one source, several distorted copies -> uint8 log-mel (0.1 neper steps), so that training reads from memory
import sys,json,numpy as np,io,glob,os,scipy.signal as sg,soundfile as sf
from front import *; from ph import sounds,IX
src,copy=sys.argv[1],int(sys.argv[2]); rng=np.random.default_rng(hash((src,copy))%2**31 if 0 else sum(map(ord,src))*100+copy)
NO=[sf.read(f,dtype='float32')[0] for f in sorted(glob.glob('raw/noise/*.wav'))]; NO=[n if n.ndim==1 else n[:,0] for n in NO]; NO=NO[60:]   # the first 60 are kept for the tests
NO=[n/np.sqrt((n**2).mean()+1e-9) for n in NO if len(n)>8000]
def whisper(x):
    """voice taken out, breath put in: the slow envelope of the spectrum on random noise"""
    f,t,Z=sg.stft(x,SR,nperseg=512,noverlap=384); L=np.log(abs(Z)+1e-5); c=np.fft.irfft(L,axis=0); c[26:-26]=0; E=np.exp(np.fft.rfft(c,axis=0).real); E*=(.25+np.minimum(1,f/1500))[:,None]
    n=rng.standard_normal(len(x)); _,_,N=sg.stft(n,SR,nperseg=512,noverlap=384); k=min(E.shape[1],N.shape[1]); y=sg.istft(N[:,:k]*E[:,:k],SR,nperseg=512,noverlap=384)[1]; y=y[:len(x)]; y=np.pad(y,(0,len(x)-len(y))); return (y/(np.sqrt((y**2).mean())+1e-9)*np.sqrt((x**2).mean())).astype(np.float32)
def room(x):
    rt=rng.uniform(.08,.7); n=int(rt*SR); h=rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n); h[:int(rng.uniform(.001,.01)*SR)]=0; h*=rng.uniform(.2,1.0)/np.sqrt((h**2).sum()); h[0]=1; return sg.fftconvolve(x,h.astype(np.float32))[:len(x)]
def dist(x):
    r=rng.random
    if r()<.75: q=rng.uniform(.82,1.22); x=np.interp(np.arange(0,len(x)-1,q),np.arange(len(x)),x).astype(np.float32)   # higher or lower, quicker or slower
    if r()<.14: x=whisper(x)
    if r()<.45: x=room(x)
    if r()<.5:                                     # cheap microphones
        a=10**(rng.uniform(-9,9,5)/20); f=[0,300,1000,3000,8000]; x=sg.fftconvolve(x,sg.firwin2(129,f,a,fs=SR),'same').astype(np.float32)
    s=np.sqrt((x**2).mean())+1e-9
    if r()<.75:
        n=NO[rng.integers(len(NO))]; i=rng.integers(len(n)); n=np.resize(np.roll(n,-i) if len(n)<len(x)*3 else n[i:],len(x)); x=x+n*s*10**(-rng.uniform(0,28)/20)
    if r()<.5: n=np.cumsum(rng.standard_normal(len(x))) if 0 else sg.lfilter([1],[1,-rng.uniform(0,.97)],rng.standard_normal(len(x))); x=x+(n/n.std()*s*10**(-rng.uniform(4,35)/20)).astype(np.float32)
    return x
def items():
    if src=='sa':
        import pyarrow.parquet as pq
        for f in sorted(glob.glob('raw/train-*.parquet')):
            for b in pq.ParquetFile(f).iter_batches(64):
                for r in b.to_pylist(): yield sf.read(io.BytesIO(r['audio']['bytes']),dtype='float32')[0],r['text'],'sa'
    else:
        w=np.memmap(f'w/{src}.i16',np.int16,'r')
        for o,n,t,g in json.load(open(f'w/{src}.json')): yield np.asarray(w[o:o+n],np.float32)/32768,t,src[:2]
os.makedirs('f',exist_ok=True); J=[]; N=0; lim=float(os.environ.get('HOURS','6'))*360000
with open(f'f/{src}.{copy}.u8','wb') as out:
    for x,t,l in items():
        if any(c.isdigit() or (c.isascii() and c.isalpha()) for c in t) or len(x)<8000 or len(x)>SR*25: continue
        y=[IX[p] for p in sounds(t,l)]
        if len(y)<3 or len(y)>len(x)/SR*22: continue
        if copy: x=dist(x)
        L=logmel(x); m=L.max(); q=np.clip((L-m)*10+230,0,255).astype(np.uint8); out.write(q.tobytes()); J.append([N,len(q),y]); N+=len(q)
        if N>lim: break
json.dump(J,open(f'f/{src}.{copy}.json','w')); print(src,copy,len(J),round(N/360000,2),'h',flush=True)
