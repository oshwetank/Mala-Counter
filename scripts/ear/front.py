# The ear's front end, streaming by nature: 16 kHz -> 40 log-mel bands every 10 ms, less the slow mean of each band. ear.c does the same sums.
import numpy as np, scipy.signal as sg
SR=16000; W=400; H=160; NF=512; NB=40
def mel():
    m=lambda f:1127*np.log(1+f/700); e=np.linspace(m(100),m(7600),NB+2); b=m(np.arange(NF//2+1)*SR/NF); F=np.zeros((NB,NF//2+1),np.float32)
    for i in range(NB): F[i]=np.maximum(0,np.minimum((b-e[i])/(e[i+1]-e[i]),(e[i+2]-b)/(e[i+2]-e[i+1])))
    return F
F=mel(); WIN=np.hanning(W+1)[:W].astype(np.float32)
def logmel(x):
    """x float -1..1 -> (T,40) natural log of band power"""
    x=x-.97*np.concatenate([x[:1],x[:-1]]); n=1+(len(x)-W)//H
    s=np.lib.stride_tricks.sliding_window_view(x,W)[::H][:n]*WIN; p=np.abs(np.fft.rfft(s,NF,axis=1))**2
    return np.log(p.astype(np.float32)@F.T+1e-10)
A=1/300.   # time constant of the slow mean: 3 s
def norm(L,m0=None):
    """mean that runs along; starts as the mean of the first 30 frames"""
    m=L[:30].mean(0) if m0 is None else m0; z,_=sg.lfilter([A],[1,A-1],L,axis=0,zi=((1-A)*m)[None])
    return ((L-z)/4).astype(np.float32)
