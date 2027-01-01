# v/bin/python film.py <film> [still t t t | part i n | all]
import sys,json,os,math,subprocess,cv2,numpy as np; from functools import lru_cache; import comp; from comp import lay,grade
cv2.setNumThreads(1); FPS=24
def ease(t): t=min(1,max(0,t)); return t*t*t*(t*(6*t-15)+10)
def out(t): t=min(1,max(0,t)); return 1-(1-t)**3
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
# clip: (start, scene, src seconds, speed, options)  text: (name,t0,t1,x,y,scale)   vo: (file,t)
C=lambda t,s,a=0,v=1,**k:dict(t=t,s=s,a=a,v=v,**k)
bar=60/97.0*4
PROD=dict(fmt='ls',end=65.5,clips=[C(0,'bead',fin=1.2),C(6,'track',.3),C(11.2,'crane',.6,1,x=.5),C(16.8,'reveal',0,1,x=.4,ui=('count',-34)),C(23.6,'close',0,1,ui=('count',0)),C(30.5,'rows'),C(37.2,'key',.3),C(41.9,'head',0,.92,x=.25),C(47.3,'phones',ph='p'),C(53.2,'agate',0,.93),C(57.4,'end',0,1,x=.4,logo=1,fout=1.6)],
 text=[('b25',32.2,36.6,.5,.86,1),('n1',53.4,54.5,.5,.5,1.25),('n2',54.55,55.6,.5,.5,1.25),('n3',55.65,57.2,.5,.5,1.25),('logo',60.6,70,.5,.49,1)],
 vo=[('p/1',1.9),('p/3',6.5),('p/4',11.6),('p/5',17.2),('p/6',21.3),('p/7',24.1),('p/8',30.9),('p/9b',37.5),('p/9',42.1),('p/9c',48.0),('p/10',53.45),('p/11',57.7),('p/12',61.0)])
b=lambda n:n*bar
AD=dict(fmt='vt',end=b(11.5),clips=[C(0,'track',.15,1.05),C(b(1.5),'reveal',.7,1.1,ui=('count',-30)),C(b(4),'close',0,1,ui=('count',0)),C(b(5.5),'key',.45,1),C(b(6.5),'head',.3,1),C(b(8),'end',0,1.15,logo=1,fout=.7)],
 text=[('a1a',.12,1.55,.5,.19,1),('a1b',1.5,b(1.5)-.03,.5,.19,1),('a2a',b(1.5)+.25,b(1.5)+2.3,.5,.095,1),('a2b',b(1.5)+2.3,b(4)-.1,.5,.13,1),('a3',b(4)+.15,b(5.5)-.05,.5,.13,1),('a4',b(5.5)+.1,b(6.5)-.03,.5,.19,1),('a5',b(6.5)+.2,b(8)-.05,.5,.76,1),('n1',b(8)+.25,b(8)+1.2,.5,.535,1),('n2',b(8)+1.22,b(8)+2.15,.5,.535,1),('n3',b(8)+2.17,b(8)+3.3,.5,.535,1),('logoV',b(9.5),99,.5,.515,1),('a7',b(10)+.6,99,.5,.735,1)],
 vo=[('a/1',.2),('a/2',b(1.5)+.3),('a/3',b(4)+.15),('a/4',b(5.5)+.12),('a/5',b(6.5)+.25),('a/6',b(8)+.2),('a/7',b(9.5)+.1)])
def yt():
    V=[dur(f'vo/y/{i}.wav') for i in range(1,20)]; G={1:.35,2:.7,3:.35,4:.4,5:.5,6:1.0,7:.3,8:.5,9:.35,10:.9,11:.3,12:.9,13:.6,14:.6,15:.5,16:.6,17:.7,18:.5,19:0}; t=.7; T={}; 
    for i,d in enumerate(V,1): T[i]=(t,t+d); t+=d+G[i]
    s=lambda i:T[i][0]-.25; end=T[19][1]+3.6; L=lambda a,bb:s(bb)-s(a)
    cl=[C(0,'bead',0,6/ (s(2)+.05) if s(2)>6 else 1,fin=.6),C(s(2),'head',0,min(1,4.9/L(2,3))),C(s(3),'crane',0,6.9/L(3,4),x=.4),C(s(4),'end',0,6.9/L(4,5),x=.3,ptr=1),
     C(s(5),'track',0,1.0),C(s(5)+5.1,'track',5.1,-1.0),C(s(6)+.6,'crane',5.2,.5,x=.5),C(s(7),'rows',0,.8),C(s(8),'agate',0,3.9/3.4),C(s(8)+3.4,'phones',ph='t'),C(s(9),'phones',ph='r'),C(s(10),'rows',4.2,.7),
     C(s(11),'reveal',0,min(1,6.9/L(11,13)),x=.5,ui=('count',-60)),C(s(13),'close',0,1,ui=('count',0)),C(s(13)+6.2,'phones',ph='l'),C(s(14),'rows',0,.9),C(s(14)+3.2,'phones',ph='m'),C(s(15),'phones',ph='p'),C(s(16),'key',0,4.9/5.2),C(s(16)+5.2,'close',3.2,-.8,ui=None,dark=1),C(s(17),'agate',3.9,-.8),C(s(18),'bead',2.4,.9),C(s(19),'end',0,1.25,x=.4,logo=1,fout=1.8)]
    n=T[17]; o=(n[1]-n[0])
    tx=[('y0',.9,s(2)-.1,.5,.80,.9),('y3',T[3][0]+1.6,T[3][1],.5,.84,.8),('y4',T[4][1]-1.5,T[4][1]+.35,.5,.47,1.15),('y5',T[5][0]+2.6,T[5][1],.5,.88,1),('y8a',T[8][0]+.7,T[8][0]+3.05,.5,.86,1),('y8b',T[8][0]+3.5,T[8][1]+.3,.29,.38,1.45),('y8c',T[8][0]+5.5,T[8][1]+.3,.29,.54,1.45),('y9',T[9][0]+.3,T[9][1]+.2,.70,.5,1.3),('y10',T[10][0]+.3,T[10][1]+.6,.5,.5,1.2),('title',T[12][0]+1.2,T[12][1]+.7,.17,.5,.8),('y14',T[14][0]+.3,T[14][0]+3,.5,.86,1),
     ('y16',T[16][0]+4.9,T[16][1]+.35,.5,.84,1),('n1',n[0]+.3,n[0]+1.45,.5,.5,1.2),('n2',n[0]+1.5,n[0]+2.5,.5,.5,1.2),('n3',n[0]+2.6,n[1]+.45,.5,.5,1.2),('y18',T[18][0]+.5,T[18][1]+.35,.5,.84,1),('logo',T[19][0]+.1,999,.5,.49,1)]
    return dict(fmt='ls',end=end,clips=cl,text=tx,vo=[(f'y/{i}',T[i][0]) for i in T],T=T)
FILMS=dict(product=lambda:PROD,ad=lambda:AD,youtube=yt)
# ---- pictures
@lru_cache(8)
def src(d,i): 
    p=f'r/{d}/{i:04d}.png'; x=cv2.imread(p)
    if x is None: raise SystemExit('missing '+p)
    return x.astype(np.float32)/255
@lru_cache(4)
def flow(d,i):
    g=[cv2.cvtColor((x**.6*255).astype(np.uint8),cv2.COLOR_BGR2GRAY) for x in(src(d,i),src(d,i+2))]; D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); return D.calc(g[0],g[1],None),D.calc(g[1],g[0],None)
@lru_cache(8)
def last(d): return max(int(f[:4]) for f in os.listdir(f'r/{d}') if f[:4].isdigit() and f.endswith('.png') and 'tmp' not in f)
def plate(d,fr):
    fr=min(max(fr,0),last(d)-.001); i=int(fr//2)*2; u=(fr-i)/2
    if u<.04: return src(d,i)
    if u>.96: return src(d,i+2)
    a,c=src(d,i),src(d,i+2); f,k=flow(d,i); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); R=lambda x,g,q:cv2.remap(x,xx-g[...,0]*q,yy-g[...,1]*q,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return R(a,f,u)*(1-u)+R(c,k,1-u)*u
@lru_cache(6)
def ui(k,i):
    x=cv2.imread(f'ui/{k}/{max(0,min(i,len(os.listdir("ui/"+k))-1)):04d}.jpg')
    return x if x.shape[0]==2535 else np.vstack([np.repeat(x[:1],2535-x.shape[0],0),x])   # room for the phone's own status bar
@lru_cache(4)
def track(d): return json.load(open(f'r/{d}/track.json'))
@lru_cache(64)
def txt(n): x=cv2.imread(f'txt/{n}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255; x[...,:3]*=x[...,3:]; return x
def put(img,n,cx,cy,sc,a,blur=0,dy=0):
    h,w=img.shape[:2]; x=txt(n)
    k=sc*min(1,w*.94/(x.shape[1]-60)/sc) if w<1200 else sc; x=cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if abs(k-1)>.005 else x
    if blur>.3: x=cv2.GaussianBlur(x,(0,0),blur)
    th,tw=x.shape[:2]; M=np.float32([[1,0,cx*w-tw/2],[0,1,cy*h-th/2+dy]]); y=cv2.warpAffine(x,M,(w,h),flags=cv2.INTER_LINEAR)*a; return img*(1-y[...,3:])+y[...,:3]
# ---- floating phones: a slab turned in space, the app on its face
BW,BH,BR=1236,2601,206
@lru_cache(2)
def body():
    m=comp.mask(BW,BH,BR); rim=cv2.GaussianBlur(m,(0,0),5); g=np.linspace(.75,.28,BH)[:,None]*np.ones((1,BW)); x=np.dstack([g*.62,g*.72,g*.86]).astype(np.float32); inner=np.zeros((BH,BW),np.float32); inner[9:-9,9:-9]=comp.mask(BW-18,BH-18,BR-8); x=x*(1-inner[...,None])+.008*inner[...,None]; return x,m
def stand(img,u,cx,cy,hh,yaw,pitch=0,roll=0,a=1):
    h,w=img.shape[:2]; bx,m=body(); f=3.2; cyw,syw,cp,sp,cr,sr=math.cos(yaw),math.sin(yaw),math.cos(pitch),math.sin(pitch),math.cos(roll),math.sin(roll)
    def pr(x,y,z):
        x,z=x*cyw+z*syw,-x*syw+z*cyw; y,z=y*cp-z*sp,y*sp+z*cp; x,y=x*cr-y*sr,x*sr+y*cr; k=f/(f-z); return [cx*w+x*k*hh*h,cy*h+y*k*hh*h]
    W=BW/BH/2
    def quad(z): return np.float32([pr(-W,-.5,z),pr(W,-.5,z),pr(W,.5,z),pr(-W,.5,z)])
    S=np.float32([[0,0],[BW,0],[BW,BH],[0,BH]]); scale=hh*h/BH; mm=cv2.GaussianBlur(m,(0,0),max(.6,.42/scale)); 
    sh=cv2.warpPerspective(mm,cv2.getPerspectiveTransform(S,quad(-.1)+np.float32([0,.03*h])),(w,h)); sh=cv2.GaussianBlur(cv2.resize(sh,(w//4,h//4)),(0,0),h*.010); sh=cv2.resize(sh,(w,h)); img=img*(1-.7*a*sh[...,None])
    side=np.float32([.13,.18,.25])*(.6+.9*abs(math.sin(yaw)))
    for i in range(7):
        A=cv2.warpPerspective(mm,cv2.getPerspectiveTransform(S,quad(-.040*(1-i/7))),(w,h),flags=cv2.INTER_LINEAR)[...,None]*a; img=img*(1-A)+side*(.35+.65*abs(i/6-.5)*1.5)*A
    F=bx.copy(); U=u.astype(np.float32)/255; o=(BW-1170)//2; im=comp.mask(1170,2535,int(1170*.15)); F[o:o+2535,o:o+1170]=F[o:o+2535,o:o+1170]*(1-im[...,None])+(U**1.12)*im[...,None]*(.80 if U[200:400].mean()>.6 else .96)
    yy,xx=np.mgrid[0:BH,0:BW].astype(np.float32); q=xx/BW+yy/BH*.55-(.75+yaw*1.6); F=F+(np.exp(-(q/.16)**2)*.055)[...,None]
    F=cv2.GaussianBlur(F,(0,0),max(.5,.40/scale)) if scale<.8 else F; M=cv2.getPerspectiveTransform(S,quad(0)); A=cv2.warpPerspective(mm,M,(w,h),flags=cv2.INTER_LINEAR)[...,None]*a; G=cv2.warpPerspective(F*mm[...,None],M,(w,h),flags=cv2.INTER_LINEAR)*a; return img*(1-A)+G
@lru_cache(2)
def bokeh(w,h):
    x=cv2.resize(src('crane-ls',150),(w,h)); x=cv2.GaussianBlur(x,(0,0),w*.016)*.62; return x
@lru_cache(64)
def spot(h,w,cx,cy):
    yy,xx=np.mgrid[0:1:h*1j,0:1:w*1j].astype(np.float32); return np.exp(-(((xx-cx)/.19)**2+((yy-cy)/.13)**2)**1.3)[...,None]
def shade(x,cx,cy,k): return x*(1-float(k)*spot(x.shape[0],x.shape[1],cx,cy)).astype(np.float32)
@lru_cache(4)
def haze(w,h,k):
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j].astype(np.float32); c=np.float32([.085,.13,.05] if k=='t' else [.20,.11,.06]); x=.3 if k=='t' else -.3
    return (.10+1.0*np.exp(-((xx-x)**2*1.1+(yy+.1)**2*1.3)))[...,None]*c
def phones(kind,t,L,w,h,off=0):
    q=t/L; x=bokeh(w,h) if kind not in 'tr' else haze(w,h,kind); s=1.06+.05*q; M=np.float32([[s,0,(1-s)*w/2-20*q],[0,s,(1-s)*h/2]]); x=cv2.warpAffine(x,M,(w,h),borderMode=cv2.BORDER_REFLECT); e=lambda d:out((t-d)/1.1); k=q-.5
    if kind=='p':
        for n,d,cx,z,yw in(('cal',0,.235,.80,.42),('journey',.5,.765,.80,-.42),('today',.22,.5,.90,.0)): p=e(d); x=stand(x,ui(n,0),cx,.5+.03*math.sin(t*.8+d*9)*.3+.5*(1-p),z*(1+.03*q),yw*(1-.25*q)+.10*k*(n=='today')*2,.05,0,min(1,p*2))
    elif kind=='t': p=e(0); x=stand(x,ui('tasbih',int(t*24)),.69,.5+.4*(1-p),.92*(1+.03*q),-.38+.22*q,.04,.015,min(1,p*2))
    elif kind=='r': p=e(0); x=stand(x,ui('rosary',int(t*24)),.33,.5+.4*(1-p),.92*(1+.03*q),.38-.22*q,.04,-.015,min(1,p*2))
    elif kind=='l': p=e(0); x=stand(x,ui('last',int(t*24)),.5,.5+.3*(1-p),.94+.06*q,.34-.46*ease(q),.04,-.01,min(1,p*2))
    elif kind=='m':
        for n,d,cx,yw in(('vishnu',0,.31,.26),('count',.25,.69,-.26)): p=e(d); x=stand(x,ui(n,int(t*24)),cx,.5+.4*(1-p),(.90)*(1+.02*q),yw*(1-.2*q),.04,0,min(1,p*2))
    return x
def frame(F,clips,t):
    fmt=F['fmt']; w,h=(1920,1080) if fmt=='ls' else (1080,1920); i=max(j for j,c in enumerate(clips) if c['t']<=t+1e-6)
    def one(j):
        c=clips[j]; u=t-c['t']; L=(clips[j+1]['t'] if j+1<len(clips) else F['end'])-c['t']
        if c['s']=='phones': return phones(c['ph'],u,L,w,h)
        d=f"{c['s']}-{fmt}"; fr=(c['a']+u*c['v'])*24; x=cv2.resize(plate(d,fr),(w,h),interpolation=cv2.INTER_CUBIC); over=max(0,fr-last(d))/24
        if c.get('ui'): k,o=c['ui']; T=track(d); x=lay(x,ui(k,int(o+u*24)),T[int(min(max(fr,0),len(T)-1))])
        if over>0 and c['s']=='end': s=1+.006*over; x=cv2.warpAffine(x,np.float32([[s,0,(1-s)*w/2],[0,s,(1-s)*h/2]]),(w,h),flags=cv2.INTER_CUBIC)
        if c.get('dark'): x=x*.8
        if c.get('logo'):
            a=ease((u-1.6)/1.6)*.62 if fmt=='ls' else ease((u-.2)/1)*.55; yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j].astype(np.float32); m=np.exp(-((xx/(.62 if fmt=='ls' else .60))**4+((yy+.0)/(.68 if fmt=='ls' else .50))**4)); x=x*(1-a*m)[...,None]
        if c.get('fin'): x=x*ease(u/c['fin'])
        if c.get('fout'): x=x*(1-ease((t-(F['end']-c['fout']))/(c['fout']-.15)))
        return x
    x=one(i); c=clips[i]
    if i and c.get('x') and t-c['t']<c['x']: a=ease((t-c['t'])/c['x']); x=x*a+one(i-1)*(1-a)
    x=grade(x,int(round(t*24)),bloom=.03 if c['s']=='phones' else .16)
    fo=clips[-1].get('fout',0); g=1-ease((t-(F['end']-fo))/(fo-.15)) if fo else 1
    for n,a,bb,cx,cy,sc in F['text']:
        if a<=t<bb: p=ease((t-a)/.5); q=ease((bb-t)/.3) if bb<90 and bb<F['end'] else 1; x=x*(1-(.62*p*q*g*np.exp(-((np.linspace(0,1,h)-cy)/(.075 if n!='a5' else .095))**4)).astype(np.float32)[:,None,None]) if h>w and n[0]=='a' and n!='a7' else (shade(x,cx,cy,.6*p*q*g) if w>h else x); x=put(x,n,cx,cy,sc*(1+.012*(t-a)/max(1,min(bb,F['end'])-a)),p*q*g,14*(1-p)+6*(1-q))
    return (np.clip(x,0,1)*255+np.random.default_rng(1).random(x.shape,np.float32)*.0+.5).astype(np.uint8)
if __name__=='__main__':
    name,mode,*r=sys.argv[1:]; F=FILMS[name](); cl=F['clips']; N=int(round(F['end']*FPS)); os.makedirs('out',exist_ok=True)
    if mode=='info': print(N/24); [print(round(c['t'],2),c['s']) for c in cl]
    elif mode=='still':
        for t in r: cv2.imwrite(f'prev/{name}-{float(t):06.2f}.jpg',frame(F,cl,float(t)))
    else:
        i,n=map(int,r); a,bb=N*i//n,N*(i+1)//n; W,H=(1920,1080) if F['fmt']=='ls' else (1080,1920); o=f'out/{name}-{i:02d}.mp4'
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','medium','-crf','16','-threads','1','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o+'.tmp.mp4'],stdin=subprocess.PIPE)
        for k in range(a,bb): p.stdin.write(frame(F,cl,k/24).tobytes())
        p.stdin.close(); assert p.wait()==0; os.replace(o+'.tmp.mp4',o)
