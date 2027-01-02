# python mix.py out.wav : narration, music and a few sounds on one clock (tl.json, words.json).
# Rules (owner, 2 Jan 2027: no disturbance behind the voice): one narrator, one take, one chain; no rushes of air, no rumble, no buzz; a sound only where a bead or the bell is seen;
# while somebody speaks the music stays at least 15 dB under the voice; between the sentences of the narration there is silence, not hiss.
import sys,subprocess,json,numpy as np; from scipy import signal as sg
SR=48000; T=json.load(open('tl.json')); L=json.load(open('words.json'))['lines']; S,Vt=T['s'],T['v']; N=int(T['end']*SR); rng=np.random.default_rng(3); db=lambda x:10**(x/20); B=60/97*4
def load(f,ss=0,t=None,af=None,ch=2):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else[])+['-i',f]+(['-af',af] if af else[])+['-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True); assert r.stdout,(f,r.stderr[:300]); return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(float)
def fade(x,a=.004,b=.02):
    x=x.copy(); n,m=int(a*SR),int(b*SR); x[:n]*=(np.sin(np.linspace(0,np.pi/2,n))**2)[:,None]; x[-m:]*=(np.cos(np.linspace(0,np.pi/2,m))**2)[:,None]; return x
def add(buf,x,t,g=0,pan=0):
    i=int(t*SR); n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*db(g)*np.array([min(1,1-pan),min(1,1+pan)])
def lufs(x):
    b=sg.sosfilt(sg.butter(2,60,'hp',fs=SR,output='sos'),x,axis=0); p=np.array([(b[i:i+19200]**2).sum(1).mean() for i in range(0,max(1,len(b)-19200),4800)]); l=10*np.log10(p+1e-12); p=p[l>l.max()-22]; return 10*np.log10(p.mean())
t_=lambda s:np.arange(int(s*SR))/SR; st=lambda x:np.stack([x,x],-1)
def click(k):      # two hard seeds touching: short wooden modes, no hiss
    t=t_(.14); f=1250*(1+.07*rng.standard_normal()); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/d) for a,r,d in((1,1,.012),(.5,1.83,.007),(.25,2.71,.005),(.5,.52,.02)))*(1-np.exp(-t/.0006)); return fade(st(x/abs(x).max()),.0002,.03)
CL=[click(i) for i in range(7)]; cn=[0]
def bead(t,g,pan=0): cn[0]+=1; add(fx,CL[cn[0]%7],t,g+rng.uniform(-.7,.7),pan)
def bell(s,f):
    t=t_(s); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/d) for a,r,d in((1,1,2.6),(.45,2.0,1.6),(.28,2.76,.9),(.12,5.4,.35),(.25,.5,3),(.4,1.003,2.4)))*(1-np.exp(-t/.004)); return fade(st(x/abs(x).max()),.002,.8)
music,vo,fx=[np.zeros((N,2)) for _ in range(3)]
V=[]; C='highpass=f=75,equalizer=f=220:t=q:w=1:g=-1,equalizer=f=3200:t=q:w=1.1:g=1.2,acompressor=threshold=-22dB:ratio=2:attack=15:release=180:knee=6'
full={f:load(f,af=C,ch=1)[:,0] for f in {x['f'] for x in L.values()}}; gain={}
for f in full: gain[f]=-17-lufs(st(np.concatenate([full[f][int(x['a']*SR):int(x['b']*SR)] for x in L.values() if x['f']==f])))      # one gain for a whole take: its own rise and fall stays
for k,x in L.items():
    a=x['a']; t=Vt[k]-(min(x['w'].values())-a); y=fade(st(full[x['f']][int(a*SR):int(x['b']*SR)]),.03,.05); V.append((t,t+len(y)/SR)); add(vo,y,t,gain[x['f']]+(-1 if k in('01','02') else 0))
# music: a tanpura in the dark, then the band on the first bar; at 108 it steps back
add(music,fade(load('/home/user/Mala-Counter/dist/audio/tanpura.mp3',0,T['M']+1.2,'aloop=loop=3:size=480000'),1.5,1.2),0,-19)
m=load('mus/Vadodora_Chill_Mix.mp3',.04,T['end']-T['M']+.5,'highpass=f=50:p=2,equalizer=f=75:t=q:w=1:g=-5,highshelf=f=7000:g=-5'); add(music,fade(m,.005,3.4),T['M'],-8)
i0,i1=int((T['full']-.15)*SR),int((S[8]-.02)*SR); g=np.ones(N); g[i0:i1]=0; k=np.hanning(int(.5*SR)); k/=k.sum(); g=sg.fftconvolve(g,k,'same').clip(0,1)[:,None]; lp=sg.sosfiltfilt(sg.butter(2,500,'lp',fs=SR,output='sos'),music,axis=0); music=music*g+lp*(1-g)*db(-8)
env=np.zeros(N)
for a,b in V: env[int(max(0,a-.25)*SR):int((b+.25)*SR)]=1
k=np.hanning(int(.9*SR)); k/=k.sum(); env=sg.fftconvolve(env,k,'same').clip(0,1); music*=db(-11.5*env)[:,None]
# sounds, each on the frame that causes it
for x,_ in T['nums']: bead(x-.06,-20)
for a in T['taps']: bead(a,-19 if any(x-.1<a<y for x,y in V) else -15)
for a in T['cnt']: bead(a,-19)
add(fx,bell(6,523.25),Vt['04']-.1,-30); add(fx,bell(7,261.63),T['full'],-17); add(fx,bell(7,523.25),T['full']+.01,-24); add(fx,bell(6,392),Vt['19']-.12,-32)
mix=music+vo+fx
for n,x in(('music',music),('vo',vo),('fx',fx)): print(n,round(lufs(x),1))
r=lambda x:np.sqrt((x**2).mean())+1e-9; W=[20*np.log10(r(vo[int(a*SR):int(b*SR)])/r((music+fx)[int(a*SR):int(b*SR)])) for a,b in V]; print('voice over everything else, each sentence, dB:',[round(x) for x in W]); assert min(W)>=13.5
q=np.ones(N,bool); [q.__setitem__(slice(int(a*SR),int(b*SR)),False) for a,b in V]; print('narration track between sentences: %.0f dB'%(20*np.log10(r(vo[q]))))
def save(x,f,g): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=90:level=false,aresample=48000','-c:a','pcm_s24le',f],input=x.astype(np.float32).tobytes(),check=True)
def meter(f): e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1]; g=lambda k:float(e.split(k)[1].split()[0]); return g('I:'),g('LRA:'),g('Peak:')
g=0
for _ in range(3): save(mix,sys.argv[1],g); I,R,P=meter(sys.argv[1]); g+=-14-I
print('I',I,'LRA',R,'TP',P); save(vo,'vo.wav',0)
