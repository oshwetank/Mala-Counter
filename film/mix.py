# v/bin/python mix.py <film>
import sys,subprocess,numpy as np,json; from scipy import signal as sg; from film import FILMS,dur,bar
SR=48000; name=sys.argv[1]; F=FILMS[name](); N=int((F['end']+.0)*SR); cl=F['clips']; rng=np.random.default_rng(3)
def load(f,ss=0,t=None,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else[])+['-i',f]+(['-af',af] if af else[])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True); assert r.stdout,r.stderr[:300]; return np.frombuffer(r.stdout,np.float32).reshape(-1,2).copy()
db=lambda x:10**(x/20)
def fade(x,a=.004,b=.02):
    n,m=int(a*SR),int(b*SR); x[:n]*=np.linspace(0,1,n)[:,None]; x[-m:]*=np.linspace(1,0,m)[:,None]; return x
def add(buf,x,t,g=0,pan=0):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*db(g)*np.array([min(1,1-pan),min(1,1+pan)])
def norm(x,peak=-3): return x/np.abs(x).max()*db(peak)
def lufs(x):
    b=sg.sosfilt(sg.butter(2,60,'hp',fs=SR,output='sos'),x,axis=0); p=np.array([(b[i:i+19200]**2).sum(1).mean() for i in range(0,len(b)-19200,4800)]); L=10*np.log10(p+1e-12); p=p[L>L.max()-22]; return 10*np.log10(p.mean())
music,vo,fx=[np.zeros((N,2),np.float32) for _ in range(3)]
# narration: gentle clean-up, a touch of a quiet room
ir=rng.standard_normal((int(.55*SR),2))*np.exp(-np.arange(int(.55*SR))/SR/.11)[:,None]; ir=sg.sosfilt(sg.butter(2,[250,4200],'bp',fs=SR,output='sos'),ir,axis=0); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
V=[]
for f,t in F['vo']:
    x=load(f'vo/{f}.wav',af='highpass=f=75,equalizer=f=180:t=q:w=1:g=1.2,equalizer=f=3200:t=q:w=1.2:g=1.4,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=160'); x*=db(-17-lufs(x)); x=fade(x,.005,.03); V.append((t,t+len(x)/SR)); add(vo,x,t); w=np.stack([sg.fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1); add(vo,w,t,-21)
for (a,b),(c,_) in zip(V,V[1:]): assert b<c+.02,('narration overlaps',a,b,c)
# music
tone=lambda f,ss,g,a,b: add(music,fade(load(f,ss,F['end']-0),a,b),0,g)
if name=='product': tone('mus/Healing.mp3',92.42-19.3,2.5,1.5,3.2); tone('sfx/tanpura.ogg',22,-17,2.5,4)
elif name=='ad': tone('mus/Vadodora_Chill_Mix.mp3',.04+2*bar/4,-6,.005,1.6)
else: tone('mus/Meditation_Impromptu_02.mp3',0,8,.5,4); tone('sfx/tanpura.ogg',5,-19,2.5,4)
env=np.zeros(N)
for a,b in V: env[int(max(0,a-.12)*SR):int((b+.10)*SR)]=1
k=np.hanning(int(.42*SR)); k/=k.sum(); env=sg.fftconvolve(env,k,'same'); music*=db(-({'product':12,'ad':15,'youtube':12}[name])*env)[:,None]
music=sg.sosfilt(sg.butter(2,45,'hp',fs=SR,output='sos'),music,axis=0)
# real sounds, each on the frame that causes it
CL=[norm(fade(load('sfx/rosary.ogg',s-.004,.12),.002,.05),-6) for s in(4.38,5.79,3.30,3.89,5.22)]; n_=[0]
def bead(t,g=-15,pan=0): n_[0]+=1; add(fx,CL[n_[0]%5],t,g+rng.uniform(-1,1),pan+rng.uniform(-.08,.08))
vib=norm(load('sfx/vib.ogg',3.05,.95),-6); bell=norm(fade(load('sfx/bell.ogg',0,11),.004,3),-6); boom=norm(load('sfx/boom.ogg',0,6,af='lowpass=f=400'),-6); hand=norm(load('sfx/beads.ogg',14,4),-6)
def buzz(t,g=-17): 
    x=np.concatenate([vib,vib,vib])[:int(2.2*SR)].copy() if 0 else fade(np.concatenate([fade(vib.copy(),.02,.02),fade(vib.copy(),.02,.02)]),.03,.1); add(fx,x,t,g)
log=[]
for j,c in enumerate(cl):
    t0=c['t']; t1=cl[j+1]['t'] if j+1<len(cl) else F['end']; s=c['s']; v=c['v']; ev=[]
    if s=='track':
        for n in range(4):
            x=(2*n+.60-c['a'])/v     # the bead settles; source seconds -> film
            if 0<=x<t1-t0: ev.append(x); bead(t0+x,-16)
    if s=='agate':
        for n in range(2):
            x=(2*n+.66-c['a'])/v
            if 0<=x<t1-t0: ev.append(x); bead(t0+x,-17)
    if c.get('ui'):
        for q in range(8):
            x=(20+24*q-c['ui'][1])/24
            if 0<=x<t1-t0 and not(s=='reveal' and x<2.6/v): ev.append(x); bead(t0+x,-13)
    if s=='phones' and c['ph']=='l':
        for q in(20,44,68,92): bead(t0+q/24,-13)
        buzz(t0+92/24+.03)
    if s=='phones' and c['ph'] in('t','r'):
        for q in(16,40,64,88): 
            if q/24<t1-t0: bead(t0+q/24,-16,.25)
    if s=='key':
        for a in(1.1,2.5,3.9):
            x=(a-c['a'])/v
            if 0<=x<t1-t0: ev.append(x); add(fx,CL[1],t0+x-.01,-17); bead(t0+x+.05,-15)
    if s=='head' and name!='youtube': buzz(t0+(2.9 if name=='product' else 1.35))
    if s=='end':
        add(fx,fade(hand.copy(),.5,1.2),t0+.3,-25)
        if c.get('logo'): L=[x for x in F['text'] if x[0].startswith('logo')][0][1]; add(fx,bell,L-.02,-17 if name!='ad' else -19)
    if s=='reveal' : add(fx,boom,t0+(1.75/v if not c['a'] else .7),-19)
    log.append((s,round(t0,2),[round(t0+x,2) for x in ev]))
add(fx,bell,.25 if name!='ad' else -5,-24 if name!='ad' else -60)
mix=music+vo+fx
for n,x in(('music',music),('vo',vo),('fx',fx)): print(n,round(lufs(x),1))
va=np.concatenate([np.arange(int(a*SR),int(b*SR)) for a,b in V]); va=va[va<N]; print('voice over music+fx while speaking: %.1f dB'%(20*np.log10(np.sqrt((vo[va]**2).mean())/np.sqrt(((music+fx)[va]**2).mean()))))
def meter(f):
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1]; g=lambda k:float(e.split(k)[1].split()[0]); return g('I:'),g('LRA:'),g('Peak:')
def save(x,f,g,extra=''):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=90:level=false,aresample=48000'+extra,'-c:a','pcm_s24le',f],input=x.astype(np.float32).tobytes(),check=True)
g=0
for _ in range(4): save(mix,f'out/{name}.wav',g); I,R,P=meter(f'out/{name}.wav'); g+=-14-I
print(name,'I',I,'LRA',R,'TP',P); json.dump(dict(vo=V,log=log),open(f'out/{name}.json','w'))
save(music*1.0+fx,f'out/{name}-novoice.wav',g)
