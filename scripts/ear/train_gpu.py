# The ear's network on a GPU (Kaggle, two T4): everything in memory, distortions made anew for every example. python train_gpu.py  (one process per network)
import os,sys,json,glob,time,math,subprocess,numpy as np
CFG=[(320,12),(224,11)]; MINUTES=float(os.environ.get('MINUTES','150')); P=27
if len(sys.argv)<2 or not sys.argv[1].isdigit():
    subprocess.run('nvidia-smi -L',shell=True); me=os.path.abspath(__file__) if '__file__' in globals() else 'train_gpu.py'
    Q=[subprocess.Popen([sys.executable,me,str(i)],env=dict(os.environ,CUDA_VISIBLE_DEVICES=str(i))) for i in range(2)]; sys.exit(max(q.wait() for q in Q))
import torch,torch.nn as nn,torch.nn.functional as Fn
me=int(sys.argv[1]); C,NL=CFG[me]; dev='cuda'; torch.manual_seed(me); rng=np.random.default_rng(me); g=torch.Generator(dev).manual_seed(me); OUT='/kaggle/working' if os.path.isdir('/kaggle/working') else '.'
class Block(nn.Module):
    def __init__(s,c,k,r,p):
        super().__init__(); s.l,s.r,s.p=k-1-r,r,p; s.dw=nn.Conv1d(c,c,k,groups=c,bias=False); s.b1=nn.BatchNorm1d(c); s.pw=nn.Conv1d(c,c,1,bias=False); s.b2=nn.BatchNorm1d(c)
    def forward(s,x): return x+Fn.dropout(s.b2(s.pw(Fn.relu(s.b1(s.dw(Fn.pad(x,(s.l,s.r))))))),s.p,s.training)
class Ear(nn.Module):
    def __init__(s,c,n,k=9,r=1,p=.05):
        super().__init__(); s.stem=nn.Conv1d(40,c,5,stride=2,bias=False); s.b0=nn.BatchNorm1d(c); s.bl=nn.ModuleList([Block(c,k,r,p) for _ in range(n)]); s.out=nn.Conv1d(c,P,1)
    def forward(s,x):
        h=Fn.relu(s.b0(s.stem(Fn.pad(x.transpose(1,2),(2,2)))))
        for b in s.bl: h=b(h)
        return s.out(h).transpose(1,2).log_softmax(-1)
src=os.path.dirname(sorted(glob.glob(os.environ.get('IN','/kaggle/input')+'/**/noise.u8',recursive=True))[0]); D=[]; I=[]; DV=[]; base=0
for f in sorted(glob.glob(src+'/*.json')):
    k=os.path.basename(f)[:-5]
    if not os.path.exists(f'{src}/{k}.u8') or k=='noise': continue
    J=json.load(open(f)); a=np.fromfile(f'{src}/{k}.u8',np.uint8).reshape(-1,40); D.append(torch.from_numpy(a)); cut=len(J)*(.97 if k[:2]=='sa' else .98)
    for i,(o,n,y) in enumerate(J): (I if i<cut else DV).append((k,base+o,n,y))
    base+=len(a)
D=torch.cat(D).to(dev); NZ=torch.from_numpy(np.fromfile(src+'/noise.u8',np.uint8).reshape(-1,40)).to(dev); print(me,C,NL,len(I),len(DV),D.shape,NZ.shape,flush=True)
rand=lambda *s:torch.rand(*s,device=dev,generator=g); randn=lambda *s:torch.randn(*s,device=dev,generator=g); uni=lambda a,b,*s:a+(b-a)*rand(*s)
A=1/300.
def norm(L):
    """the slow mean of each band, as in the app: starts as the mean of the first 30 frames"""
    T=L.shape[1]; m=L[:,:30].mean(1,keepdim=True); x=(L-m).double(); w=(1-A)**torch.arange(T,device=dev,dtype=torch.double); z=A*torch.cumsum(x/w[None,:,None],1)*w[None,:,None]; return ((x-z)/4).float()
def batch(its,aug):
    n=torch.tensor([i[2] for i in its],device=dev); o=torch.tensor([i[1] for i in its],device=dev); B=len(its); ny=torch.tensor([len(i[3]) for i in its],device=dev)
    q=uni(.72,1.35,B) if aug else torch.ones(B,device=dev); q=torch.maximum(q,2.5*ny/n); m=(n*q).long(); T=int(m.max()); T+=T&1
    t=torch.arange(T,device=dev)[None]; p=(t*((n-1)/(m-1).clamp(min=1))[:,None]); p=torch.minimum(p,(n-1)[:,None].float()); i0=p.long(); w=(p-i0)[...,None]; i1=torch.minimum(i0+1,(n-1)[:,None]); L=(D[o[:,None]+i0].float()*(1-w)+D[o[:,None]+i1].float()*w)/10
    if aug:
        # higher and lower voices: the bands are stretched
        s=1+(rand(B)<.6)*uni(-.13,.13,B); b=(torch.arange(40,device=dev)[None]*s[:,None]+uni(-.8,.8,B)[:,None]).clamp(0,38.99); j=b.long(); v=(b-j)[:,None,:]; J=j[:,None,:].expand(-1,T,-1); L=L.gather(2,J)*(1-v)+L.gather(2,J+1)*v
        L=L+Fn.interpolate(randn(B,1,5)*.55,size=40,mode='linear',align_corners=True)                                   # microphones
        top=L.flatten(1).topk(200,1)[0].mean(1)[:,None,None]; E=torch.full_like(L,-99)
        a=torch.randint(0,len(NZ)-T-1,(B,),device=dev,generator=g); N=NZ[a[:,None]+t].float()/10; N=N-N.flatten(1).topk(200,1)[0].mean(1)[:,None,None]; on=(rand(B)<.5)[:,None,None]; E=torch.where(on,top+N-uni(0,6,B)[:,None,None],E)     # noise, 0..26 dB below the voice
        r=torch.randperm(B,device=dev,generator=g); M=L[r]; on=(rand(B)<.2)[:,None,None]; E=torch.where(on,torch.logaddexp(E,M-M.flatten(1).topk(200,1)[0].mean(1)[:,None,None]+top-uni(2.3,6,B)[:,None,None]),E)                               # other people, 10..26 dB below
        on=(rand(B)<.5)[:,None,None]; h=top-uni(3,10,B)[:,None,None]+Fn.interpolate(randn(B,1,3)*.8,size=40,mode='linear',align_corners=True)+.45*randn(B,T,40); E=torch.where(on,torch.logaddexp(E,h),E)                                             # the microphone's own hiss: a soft voice
        L=torch.logaddexp(L,E); L=torch.where((rand(B)<.3)[:,None,None],L+torch.cumsum(randn(B,T,1)*.03,1),L)
    X=norm(L); k=t<m[:,None]
    if aug:
        for _ in range(2): a=uni(0,40,B); w=uni(0,7,B); f=torch.arange(40,device=dev)[None]; X=X*(~((f>=a[:,None])&(f<(a+w)[:,None])))[:,None,:]
        for _ in range(4): a=uni(0,1,B)*m; w=uni(0,14,B); X=X*(~((t>=a[:,None])&(t<(a+w)[:,None])))[...,None]
    return X*k[...,None],(m+1)//2,torch.tensor([y for i in its for y in i[3]],device=dev),ny
def ed(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[:]; d[0]=i
        for j,y in enumerate(b,1): d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(x!=y))
    return d[-1]
def test(net):
    net.eval(); E={}; r=np.random.default_rng(0); S=sorted([DV[i] for i in r.permutation(len(DV))[:700]],key=lambda x:x[2])
    with torch.no_grad():
        for a in range(0,len(S),32):
            X,l,_,_=batch(S[a:a+32],False); O=net(X).argmax(-1).cpu().numpy()
            for o,n,it in zip(O,l.tolist(),S[a:a+32]):
                h=[int(x) for i,x in enumerate(o[:n]) if x and (i==0 or x!=o[i-1])]; k=('sa' if it[0][:2]=='sa' else 'in')+('' if it[0][-1]=='0' else '*'); e=E.setdefault(k,[0,0]); e[0]+=ed(h,it[3]); e[1]+=len(it[3])
    net.train(); return {k:round(v[0]/v[1],3) for k,v in sorted(E.items())}
net=Ear(C,NL).to(dev); ema=Ear(C,NL).to(dev); ema.load_state_dict(net.state_dict()); print(me,sum(p.numel() for p in net.parameters()),flush=True)
LR=5e-3; opt=torch.optim.AdamW(net.parameters(),LR,weight_decay=.02); ctc=nn.CTCLoss(zero_infinity=True); I.sort(key=lambda x:x[2]); t0=time.time(); step=0; los=[]; last=t0; ep=0; done=False
def save(): torch.save(dict(cfg=(C,NL,9,1),sd={k:v.cpu() for k,v in ema.state_dict().items()}),f'{OUT}/ear{C}.pt')
def batches():
    J=sorted(I,key=lambda x:x[2]*rng.uniform(.93,1.07)); B=[]; a=0
    while a<len(J): n=max(8,min(192,int(70000/J[min(a+40,len(J)-1)][2]))); B.append(J[a:a+n]); a+=n
    return [B[i] for i in rng.permutation(len(B))]
net.train()
while not done:
    for b in batches():
        u=(time.time()-t0)/60/MINUTES
        if u>=1: done=True; break
        for q in opt.param_groups: q['lr']=LR*min(1,step/800)*(.5+.5*math.cos(math.pi*u))+5e-6
        X,l,Y,m=batch(b,True)
        with torch.autocast('cuda',torch.float16,enabled=False): lp=net(X)
        loss=ctc(lp.transpose(0,1),Y,l,m); opt.zero_grad(set_to_none=True); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(),1.); opt.step(); step+=1; los.append(loss.detach())
        d=min(.999,(1+step)/(10+step))
        with torch.no_grad():
            for a,c in zip(ema.state_dict().values(),net.state_dict().values()):
                if a.dtype.is_floating_point: a.lerp_(c,1-d)
                else: a.copy_(c)
        if time.time()-last>300: last=time.time(); print(me,C,step,f'{u:.2f} ep {ep} loss {torch.stack(los[-300:]).mean().item():.3f}',test(ema),flush=True); save()
    ep+=1
print('END',me,C,step,ep,test(ema),flush=True); save()
