import ctypes,numpy as np,os
from ph import sounds,IX,P
L=ctypes.CDLL(os.environ.get('EARLIB','/home/user/ear/libear.so'))
L.ear_strict.argtypes=[ctypes.c_float]; L.ear_level.restype=ctypes.c_float
def load(f): b=open(f,'rb').read(); assert L.ear_load(b,len(b))
def soft(s):
    """sounds that many people do not say: the om before, the last a, the h a that echoes"""
    o=[0]*len(s); n=len(s)
    if n>5 and s[0]==IX['o'] and s[1]==IX['m']: o[0]=o[1]=1
    if n>4 and s[-1]==IX['a']: o[-1]=1
    if n>6 and s[-2]==IX['h']: o[-2]=1
    return o
def setm(ways):
    L.ear_clear()
    for s in ways: assert L.ear_add(bytes(s),bytes(soft(s)),len(s)),len(s)
def ids(t,l='sa'): return [IX[p] for p in sounds(t,l)]
def hear(x,block=320):
    """x float; answers the times (s) at which a mantra was counted"""
    y=(np.clip(x,-1,1)*32767).astype(np.int16); o=[]
    for i in range(0,len(y)-block+1,block):
        b=y[i:i+block].tobytes(); r=L.ear_hear(b,block); o+=[(i+block)/16000]*r
    return o
def spelled():
    b=ctypes.create_string_buffer(1024); n=L.ear_sounds(b,1024); return [b.raw[i] for i in range(n)]
