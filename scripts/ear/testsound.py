# Makes test/ear/said.raw: one mantra of our own recordings said eight times, each a little faster or slower, with pauses and a quiet hiss.
# 16 kHz, 16 bit, one channel. python testsound.py <recording.wav> test/ear/said.raw
import sys,numpy as np,soundfile as sf
from scipy.signal import resample_poly
x,sr=sf.read(sys.argv[1],dtype='float64'); x=resample_poly(x,2,3) if sr==24000 else x; assert sr in(16000,24000)
x*=.06/np.sqrt((x**2).mean()); r=np.random.default_rng(3); o=[np.zeros(12000)]
for i in range(8):
    q=r.uniform(.93,1.07); o+=[np.interp(np.arange(0,len(x)-1,q),np.arange(len(x)),x)*10**(r.uniform(-4,2)/20),np.zeros(int(r.uniform(.25,.6)*16000))]
y=np.concatenate(o+[np.zeros(16000)]); y+=r.standard_normal(len(y))*.0008; (np.clip(y,-1,1)*32767).astype('<i2').tofile(sys.argv[2]); print(len(y)/16000,'s')
