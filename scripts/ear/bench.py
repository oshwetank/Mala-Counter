# 108 said, how many counted? Voices and noises that were not in the training. Every case runs on its own core.
import sys,json,glob,numpy as np,soundfile as sf,scipy.signal as sg,concurrent.futures as cf,os,random
M=json.load(open('tts/texts.json')); N=int(os.environ.get('N','54')); TXT=dict(M)
NO=sorted(glob.glob('raw/noise/*.wav'))[:60]
def trim(x):
    e=np.convolve(abs(x),np.ones(320)/320,'same'); i=np.where(e>.012*abs(x).max()/.5)[0]; return x[i[0]:i[-1]+1]
def whisper(x,rng):
    import feats0 as f; f.rng=rng; return f.whisper(x)
def scene(k,s,cond,seed):
    rng=np.random.default_rng(seed); W=[trim(sf.read(f,dtype='float32')[0]) for f in sorted(glob.glob(f'tts/{k}~{s}~*.wav'))[(1 if os.environ.get('LOO') else 0):]]; W=[w/np.sqrt((w**2).mean())*.06 for w in W]; o=[np.zeros(8000,np.float32)]
    for i in range(N):
        w=W[rng.integers(len(W))]; q=rng.uniform(.93,1.07); w=np.interp(np.arange(0,len(w)-1,q),np.arange(len(w)),w).astype(np.float32)
        if cond=='whisper': w=whisper(w,rng)
        g=rng.uniform(0,.15) if cond=='fast' else rng.uniform(.05,.7); o+=[w*10**(rng.uniform(-3,3)/20),np.zeros(int(g*16000),np.float32)]
    x=np.concatenate(o+[np.zeros(24000,np.float32)])
    if cond!='gated': x=x+rng.standard_normal(len(x)).astype(np.float32)*(.0008)
    if cond=='soft': x=x*.05+rng.standard_normal(len(x)).astype(np.float32)*.0008      # ~12 dB over the hiss
    if cond[:3]=='fan': n=sg.lfilter([1],[1,-.95],rng.standard_normal(len(x))); x=x+(n/n.std()*.06*10**(-10/20)).astype(np.float32)
    if cond[:5]=='noise':
        sn=float(cond[5:] or 10); n=np.concatenate([(lambda a:a/np.sqrt((a**2).mean()+1e-9))(sf.read(NO[j],dtype='float32')[0].reshape(-1)) for j in rng.integers(0,60,12)]); n=np.resize(n,len(x)); x=x+n*.06*10**(-sn/20)
    if cond=='talk': t=sf.read('t/talk_en_us.wav',dtype='float32')[0]; i=rng.integers(len(t)//2); t=np.resize(t[i:],len(x)); x=x+t/np.sqrt((t**2).mean())*.06*10**(-12/20)   # a television in the room
    if cond=='room': n=8000; h=rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n); h*=.6/np.sqrt((h**2).sum()); h[0]=1; x=sg.fftconvolve(x,h)[:len(x)]
    return np.clip(x,-1,1)
def ways(k,s,c):
    import lib; w=[lib.ids(M[k])]
    if os.environ.get('LEARN'):
        F=sorted(glob.glob(f'tts/{k}~{s}~*.wav')); rng=np.random.default_rng(5); lib.setm(w)
        for f in [F[0]]*3:
            x=trim(sf.read(f,dtype='float32')[0]); x=x/np.sqrt((x**2).mean())*.06; q=rng.uniform(.9,1.1); x=np.interp(np.arange(0,len(x)-1,q),np.arange(len(x)),x).astype(np.float32); x=np.concatenate([np.zeros(12000,np.float32),x,np.zeros(16000,np.float32)]); x+=rng.standard_normal(len(x)).astype(np.float32)*.0015
            lib.L.ear_reset(); lib.spelled(); lib.hear(x); y=lib.spelled()
            if len(y)>1: w.append(y)
    return w
S0=['shubh','priya','aditya','ritu','rahul','neha','ratan','kavya']
def one(a):
    import lib; k,s,c,mod,lam=a
    if not lib.L.ear_time.__doc__ and getattr(lib,'_m',None)!=mod: lib.load(mod); lib._m=mod
    lib.L.ear_strict(lam); lib.setm(ways(k,s,c)); lib.L.ear_reset(); x=scene(k,s,c,hash((k,s,c))%9999 if 0 else sum(map(ord,k+s+c))); return k,s,c,len(lib.hear(x))
def false(a):
    import lib; k,f,mod,lam=a; lib.load(mod); lib.L.ear_strict(lam); lib.setm(ways(k,S0[sum(map(ord,k))%8],'x')); lib.L.ear_reset(); x=sf.read(f,dtype='float32')[0]; x=x[:16000*900]; return k,f,len(lib.hear(x))*3600/(len(x)/16000)
if __name__=='__main__':
    mod=sys.argv[1]; lam=float(sys.argv[2]) if len(sys.argv)>2 else 1; C=(sys.argv[3] if len(sys.argv)>3 else 'clean,fast,gated,soft,whisper,fan,noise10,talk,room').split(','); S=['shubh','priya','aditya','ritu','rahul','neha','ratan','kavya']; K=[k for k in M if k!='om']
    J=[(k,S[(i*3+j)%8],c,mod,lam) for i,k in enumerate(K) for j,c in enumerate(C)]
    with cf.ProcessPoolExecutor(int(os.environ.get('TH','4'))) as e:
        T={}; 
        for k,s,c,n in e.map(one,J): T[k,c]=n
        FA={}
        for k,f,n in e.map(false,[(k,f,mod,lam) for k in K for f in ('t/talk_hi_in.wav','t/talk_en_us.wav')]): FA.setdefault(k,[]).append(round(n,1))
    print('of',N,' '*6,*[f'{c:>8}' for c in C],'  false/hour hi, en')
    for k in K: print(f'{k:12}',*[f'{T[k,c]:8}' for c in C],'  ',FA[k])
    print('mean |err| %',*[f'{np.mean([abs(T[k,c]-N) for k in K])/N*100:7.1f}' for c in C])
