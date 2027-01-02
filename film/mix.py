# python mix.py out.wav : narration, music and sounds on one clock (tl.json, best.json)
import sys,subprocess,json,numpy as np; from scipy import signal as sg
SR=48000; T=json.load(open('tl.json')); best=json.load(open('best.json')); S,Vt,D=T['s'],T['v'],T['d']; N=int(T['end']*SR); rng=np.random.default_rng(3); db=lambda x:10**(x/20); B=60/97*4
def load(f,ss=0,t=None,af=None,ch=2):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else[])+['-i',f]+(['-af',af] if af else[])+['-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True); assert r.stdout,(f,r.stderr[:300]); return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(float)
def fade(x,a=.004,b=.02):
    x=x.copy(); n,m=int(a*SR),int(b*SR); x[:n]*=np.linspace(0,1,n)[:,None]; x[-m:]*=np.linspace(1,0,m)[:,None]; return x
def add(buf,x,t,g=0,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*db(g)*np.array([min(1,1-pan),min(1,1+pan)])
def lufs(x):
    b=sg.sosfilt(sg.butter(2,60,'hp',fs=SR,output='sos'),x,axis=0); p=np.array([(b[i:i+19200]**2).sum(1).mean() for i in range(0,len(b)-19200,4800)]+[(b**2).sum(1).mean()]); L=10*np.log10(p+1e-12); p=p[L>L.max()-22]; return 10*np.log10(p.mean())
st=lambda x:np.stack([x,x],-1)
def t_(s): return np.arange(int(s*SR))/SR
def click(k):      # two hard seeds touching: short wooden modes
    t=t_(.16); f=1450*(1+.09*rng.standard_normal()); x=sum(a*np.sin(2*np.pi*f*r*t+rng.uniform(0,6))*np.exp(-t/d) for a,r,d in((1,1,.011),(.7,1.83,.007),(.5,2.71,.005),(.35,.52,.018))); n=rng.standard_normal(len(t))*np.exp(-t/.0022); x+=.8*sg.sosfilt(sg.butter(2,[900,7000],'bp',fs=SR,output='sos'),n); return fade(st(x/abs(x).max()),.0004,.03)
CL=[click(i) for i in range(7)]; cn=[0]
def bead(t,g=-15,pan=0): cn[0]+=1; add(fx,CL[cn[0]%7],t,g+rng.uniform(-1,1),pan+rng.uniform(-.1,.1))
def buzz(s):
    t=t_(s); e=np.minimum(1,t/.03)*np.minimum(1,(s-t)/.06); x=np.tanh(1.6*(np.sin(2*np.pi*172*t)+.5*np.sin(2*np.pi*344*t+.4)+.25*np.sin(2*np.pi*516*t)))*(1+.15*np.sin(2*np.pi*23*t))*e; return st(x*.5)
def bell(s=7,f=523.25):
    t=t_(s); x=sum(a*np.sin(2*np.pi*f*r*(1+d_)*t)*np.exp(-t/d) for a,r,d,d_ in((1,1,3,0),(.6,2.0,2.1,.001),(.5,2.76,1.3,0),(.35,5.4,.6,0),(.25,.5,3.4,0),(.5,1.003,2.8,0),(.2,8.93,.25,0))); return fade(st(x/abs(x).max()),.002,.6)
def whoosh(s=1.0,up=True):
    n=rng.standard_normal((int(s*SR),2)); t=np.linspace(0,1,len(n)); o=np.zeros_like(n); K=24; L=len(n)//K
    for c in (0,1):
        f,tt,Z=sg.stft(n[:,c],SR,nperseg=1024); c0=300*2**(4*(tt/s if up else 1-tt/s)); Z*=np.exp(-((np.log2(np.maximum(f,20))[:,None]-np.log2(c0)[None])/.75)**2); y=sg.istft(Z,SR,nperseg=1024)[1]; o[:len(y),c]=y[:len(o)]
    o*=(np.sin(np.pi*t)**2)[:,None]; return o/abs(o).max()
def boom(s=2.6): t=t_(s); x=np.sin(2*np.pi*(44*t+38*.12*(1-np.exp(-t/.12))))*np.exp(-t/.7)*np.minimum(1,t/.006); return fade(st(x),.001,.3)
music,vo,fx=[np.zeros((N,2)) for _ in range(3)]
# narration, each line at the same loudness, in a small quiet room
V=[]
for k,f in best.items():
    x=load(f['file'],af='highpass=f=70,equalizer=f=200:t=q:w=1:g=1,equalizer=f=3400:t=q:w=1.2:g=1.6,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160'); x=fade(x*db(-17-lufs(x)),.005,.03); t=Vt[k]; V.append((t,t+len(x)/SR)); add(vo,x,t,-1.5 if k in('01','02') else 0)
ir=rng.standard_normal((int(.9*SR),2))*np.exp(-t_(.9)/.16)[:,None]; ir=sg.sosfilt(sg.butter(2,[250,4500],'bp',fs=SR,output='sos'),ir,axis=0); ir[:int(.014*SR)]=0; ir/=np.sqrt((ir**2).sum(0)); vo+=db(-19)*sg.fftconvolve(vo,ir,axes=0)[:N]
# music: a tanpura in the dark, then the band on the first bar; it holds its breath at 108
add(music,fade(load('/home/user/Mala-Counter/dist/audio/tanpura.mp3',0,T['M']+1.5),1.5,1.5),0,-15)
m=load('mus/Vadodora_Chill_Mix.mp3',.04,T['end']-T['M']+.5); add(music,fade(m,.005,3.2),T['M'],-5)
i0,i1=int(T['full']*SR),int((S[8]-.02)*SR); w=int(.5*SR); g=np.ones(N); g[i0-int(.1*SR):i1]=db(-22); k=np.hanning(int(.24*SR)); k/=k.sum(); g=sg.fftconvolve(g,k,'same'); lp=sg.sosfilt(sg.butter(2,420,'lp',fs=SR,output='sos'),music,axis=0); q=((g-db(-22))/(1-db(-22))).clip(0,1)[:,None]; music=music*q+lp*(1-q)*db(-7)
env=np.zeros(N)
for a,b in V: env[int(max(0,a-.12)*SR):int((b+.10)*SR)]=1
k=np.hanning(int(.42*SR)); k/=k.sum(); env=sg.fftconvolve(env,k,'same'); music*=db(-12.5*env)[:,None]
# sounds, each on the frame that causes it
for x,_ in T['nums']: bead(x-.02,-9); bead(x+.06,-16)
add(fx,buzz(.35),T['lost']-.05,-13,.3); add(fx,buzz(.35),T['lost']+.45,-13,.3)
for i in range(46): bead(S[1]+.3+2.9*(i/46)**.7+rng.uniform(0,.05),-25+9*(i/46),rng.uniform(-.7,.7))
add(fx,bell(),Vt['04']-.05,-19); add(fx,bell(6,392),Vt['19']-.1,-19)
for a in T['taps']: bead(a,-9)
for j in (2,3,4,5,6,8,9,10): add(fx,whoosh(1.1),S[j]-.65,-24 if j in(3,4,6) else -21)
add(fx,boom(),S[2]-.02,-13); add(fx,boom(),T['full'],-10); add(fx,buzz(1.9),T['full'],-14); add(fx,bell(8,261.63),T['full']+.02,-15); add(fx,boom(),S[8],-14)
for x in T['god'][1:]: add(fx,whoosh(.7),x-.5,-27)
for i in range(25): bead(S[5]+.1+i*.045,-17,(i%9-4)/6)
for a in T['cnt']: bead(a,-11)
for i in range(60): bead(S[8]+.1+3.2*(1-(1-i/60)**1.0),-27+6*(i/60),rng.uniform(-.6,.6))
add(fx,bell(3,784),T['help'],-22)
for x in T['g17']: add(fx,whoosh(.35),Vt['17']+x+.3,-23)
bead(Vt['18']+.05,-10)
mix=music+vo+fx
for n,x in(('music',music),('vo',vo),('fx',fx)): print(n,round(lufs(x),1))
va=np.concatenate([np.arange(int(a*SR),int(b*SR)) for a,b in V]); va=va[va<N]; print('voice over the rest while speaking: %.1f dB'%(20*np.log10(np.sqrt((vo[va]**2).mean())/np.sqrt(((music+fx)[va]**2).mean()))))
def save(x,f,g): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=90:level=false,aresample=48000','-c:a','pcm_s24le',f],input=x.astype(np.float32).tobytes(),check=True)
def meter(f): e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1]; g=lambda k:float(e.split(k)[1].split()[0]); return g('I:'),g('LRA:'),g('Peak:')
g=0
for _ in range(3): save(mix,sys.argv[1],g); I,R,P=meter(sys.argv[1]); g+=-14-I
print('I',I,'LRA',R,'TP',P)
