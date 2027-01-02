import sys,json,glob,time,math,numpy as np,torch,os; from net import Ear; from front import norm,A; from ph import P
torch.set_num_threads(int(os.environ.get('TH','4'))); torch.set_flush_denormal(True); rng=np.random.default_rng(int(sys.argv[3]) if len(sys.argv)>3 else 1); MIN=float(sys.argv[1]); out=sys.argv[2]; init=os.environ.get('INIT')
C=int(os.environ.get('C','192')); D={}; I=[]; dev=[]
for f in sorted(glob.glob('f/*.json')):
    k=f[2:-5]; J=json.load(open(f)); D[k]=np.memmap(f'f/{k}.u8',np.uint8,'r').reshape(-1,40); cut=len(J)*(.97 if k[:2]=='sa' else .98)
    for i,(o,n,y) in enumerate(J): (I if i<cut else dev).append((k,o,n,y))
print(len(I),len(dev),round(sum(x[2] for x in I)/360000,1),'h',flush=True)
def feat(it,aug):
    k,o,n,y=it; L=np.asarray(D[k][o:o+n],np.float32)/10
    if aug:
        q=rng.uniform(.75,1.3); m=int(n*q); 
        if m/2>len(y)*1.25: p=np.linspace(0,n-1,m); i=p.astype(int); w=(p-i)[:,None].astype(np.float32); L=L[i]*(1-w)+L[np.minimum(i+1,n-1)]*w
        L=L+np.interp(np.arange(40),np.linspace(0,39,5),rng.normal(0,.5,5)).astype(np.float32)
        if rng.random()<.35: L=np.maximum(L,L.max()-rng.uniform(4,10)+rng.normal(0,.4,L.shape).astype(np.float32))      # quiet voice just over the microphone's own hiss
    X=norm(L)
    if aug:
        for _ in range(2): a=rng.integers(0,36); X[:,a:a+rng.integers(0,7)]=0
        for _ in range(len(X)//250): a=rng.integers(0,len(X)); X[a:a+rng.integers(0,10)]=0
    return X
def batch(its,aug=True):
    F=[feat(i,aug) for i in its]; T=max(map(len,F)); X=np.zeros((len(F),T,40),np.float32)
    for i,f in enumerate(F): X[i,:len(f)]=f
    return torch.from_numpy(X),torch.tensor([(len(f)+1)//2 for f in F]),torch.tensor([p for i in its for p in i[3]]),torch.tensor([len(i[3]) for i in its])
def ed(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[:]; d[0]=i
        for j,y in enumerate(b,1): d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(x!=y))
    return d[-1]
def test(net):
    net.eval(); E={}; r=np.random.default_rng(0); S=[dev[i] for i in r.permutation(len(dev))[:400]]
    with torch.no_grad():
        for a in range(0,len(S),16):
            X,l,_,_=batch(S[a:a+16],False); O=net(X).argmax(-1).numpy()
            for o,n,it in zip(O,l,S[a:a+16]):
                h=[int(x) for i,x in enumerate(o[:n]) if x and (i==0 or x!=o[i-1])]; k=('sa' if it[0][:2]=='sa' else 'in')+('' if it[0][-1]=='0' else '*'); e=E.setdefault(k,[0,0]); e[0]+=ed(h,it[3]); e[1]+=len(it[3])
    net.train(); return {k:round(v[0]/v[1],3) for k,v in sorted(E.items())}
net=Ear(C); print(sum(p.numel() for p in net.parameters()),flush=True)
if init: net.load_state_dict(torch.load(init))
LR=float(os.environ.get('LR','4e-3')); opt=torch.optim.AdamW(net.parameters(),LR,weight_decay=.01); ctc=torch.nn.CTCLoss(zero_infinity=True); t0=time.time(); step=0; los=[]; last=t0
I.sort(key=lambda x:x[2]); B=[]; a=0
while a<len(I):
    n=max(4,min(48,int(24000/I[a][2]))); B.append(I[a:a+n]); a+=n
net.train()
while True:
    for b in rng.permutation(len(B)):
        u=(time.time()-t0)/60/MIN
        if u>=1: break
        for g in opt.param_groups: g['lr']=LR*min(1,step/300)*(.5+.5*math.cos(math.pi*u))+1e-5
        X,l,Y,m=batch(B[b]); loss=ctc(net(X).transpose(0,1),Y,l,m); opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_(net.parameters(),1.); opt.step(); los.append(loss.item()); step+=1
        if time.time()-last>240: last=time.time(); print(step,f'{u:.2f} ep {step/len(B):.2f} loss {np.mean(los[-300:]):.3f}',test(net),flush=True); torch.save(net.state_dict(),out)
    if u>=1: break
print('END',step,test(net),flush=True); torch.save(net.state_dict(),out)
