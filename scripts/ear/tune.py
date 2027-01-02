import sys,pickle,ctypes,numpy as np,concurrent.futures as cf
import lab; from lab import L,K,C,lib,FP
R=pickle.load(open(sys.argv[1]+'.lab','rb')); D=dict(SUB=4.,DEL=1.5,INS=4.,WAIT=.05,HOLD=12,lam=1.,short=1.,minl=.0,learn=1,nl=3,EASY=2.2,HARD=1.2,LOST=.4,MORE=1.)
L.ear_load(open(sys.argv[1],'rb').read(),len(open(sys.argv[1],'rb').read()))
def run(x,ways):
    lib.setm(ways); L.ear_reset(); o=(ctypes.c_int*20000)(); return L.lab_path(x.ctypes.data_as(FP),len(x),o),o
def ev(p):
    p=dict(D,**p)
    for n in ('SUB','DEL','INS','WAIT','EASY','HARD','LOST','MORE'): ctypes.c_float.in_dll(L,n).value=p[n]
    ctypes.c_int.in_dll(L,'HOLD').value=int(p['HOLD']); E={c:[] for c in C}; F={}; Q={}
    for (kind,*r),x in R.items():
        if kind=='w': continue
        for k in ([r[0]] if kind=='s' else K):
            s=r[1] if kind=='s' else lab.S[sum(map(ord,k))%8] if 0 else [q[2] for q in R if q[0]=='w' and q[1]==k][0]
            W=R['w',k,s]; W=[W[0]]+[w for w in W[1:] if len(w)>=p['minl']*len(W[0])][:p['nl']] if p['learn'] else W[:1]
            n=len(W[0]); q=p['short']; L.ear_strict(p['lam']*(q+(1-q)*min(1,max(0,(n-4)/10)))); m=run(x,W)[0]
            if kind=='n': F[k].append(m*5); continue
            if kind=='s': E[r[2]].append(abs(m-18)/18*100); Q.setdefault((k,r[2]),[]).append(m)
            else: F.setdefault(k,[]).append(m*4)
    return p,{c:np.mean(v) for c,v in E.items()},F,Q
def show(r,full=0):
    p,E,F,Q=r; f=np.array([F[k] for k in K]); print({k:v for k,v in p.items() if v!=D[k]},' '.join(f'{c[:5]} {v:.1f}' for c,v in E.items()),f'| all {np.mean(list(E.values())):.1f} | false hi {f[:,0].mean():.0f} en {f[:,1].mean():.0f}; no rama: {f[K!=0][[i for i,k in enumerate(K) if k!="rama1"]].mean(0).round(1)}' if 0 else f'| all {np.mean(list(E.values())):.1f} | false hi/en {np.mean([F[k][0] for k in K if k!="rama1"]):.1f} {np.mean([F[k][1] for k in K if k!="rama1"]):.1f} noise {np.mean([F[k][2] for k in K if k!="rama1"]):.1f} rama {F["rama1"]}',flush=True)
    if full:
        for k in K: print(f'{k:10}',*[f'{str(Q[k,c]):9}' for c in C],F[k])
if __name__=='__main__':
    G=eval(sys.argv[2]); 
    with cf.ProcessPoolExecutor(4) as e:
        for r in e.map(ev,G): show(r,len(sys.argv)>3)
