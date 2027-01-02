# the network once over every scene, then thousands of searches: python lab.py make x.bin ; then import
import os,sys,json,pickle,glob,ctypes,numpy as np,concurrent.futures as cf
os.environ['EARLIB']='earlab.so'; os.environ['LOO']='1'; os.environ.setdefault('N','18')
import bench as b,lib,soundfile as sf
L=lib.L; FP=ctypes.POINTER(ctypes.c_float); L.lab_to.argtypes=[FP,ctypes.c_int]; L.lab_path.argtypes=[FP,ctypes.c_int,ctypes.c_void_p]
K=[k for k in b.M if k!='om']; C=['clean','fast','soft','whisper','fan','noise10','talk','room','gated']; S=b.S0
def net(x):
    n=len(x)//320+10; a=np.zeros((n,28),np.float32); L.ear_clear(); L.ear_reset(); L.lab_to(a.ctypes.data_as(FP),n); lib.spelled(); y=(np.clip(x,-1,1)*32767).astype(np.int16)
    for i in range(0,len(y)-319,320): L.ear_hear(y[i:i+320].tobytes(),320)
    return a[:L.lab_n()].copy()
def job(a):
    mod,kind,*r=a; lib.load(mod)
    if kind=='s': k,s,c=r; return a,net(b.scene(k,s,c,sum(map(ord,k+s+c))))
    if kind=='w': k,s=r; os.environ['LEARN']='1'; return a,b.ways(k,s,'x')
    return a,net(sf.read(r[0],dtype='float32')[0][:16000*900])
if __name__=='__main__':
    mod=sys.argv[2]; J=[(mod,'f',f) for f in ('t/talk_hi_in.wav','t/talk_en_us.wav')]; W=set()
    for i,k in enumerate(K):
        for j,c in enumerate(C):
            for d in (0,4): s=S[(i*3+j+d)%8]; J.append((mod,'s',k,s,c)); W.add((mod,'w',k,s))
    with cf.ProcessPoolExecutor(4) as e: R=dict((a[1:],r) for a,r in e.map(job,J+sorted(W)))
    pickle.dump(R,open(mod+'.lab','wb'))
