# the C core and the trained network must say the same
import sys,numpy as np,torch,soundfile as sf,time; from export import export; import lib,front; from ph import P
net,n=export(sys.argv[1],sys.argv[1].replace('.pt','.bin')); lib.load(sys.argv[1].replace('.pt','.bin')); print('bytes',n)
x=sf.read('t/talk_hi_in.wav',dtype='float32')[0][:16000*30]
o=net(torch.from_numpy(front.norm(front.logmel(x))[None])).argmax(-1)[0].numpy(); a=[int(v) for i,v in enumerate(o) if v and (i==0 or v!=o[i-1])]
lib.L.ear_reset(); lib.setm([]); t=time.time(); lib.hear(x); dt=time.time()-t; b=lib.spelled(); print(len(a),len(b),'same',sum(p==q for p,q in zip(a,b)),'time for 30 s:',round(dt,2)); print(' '.join(P[i] for i in a[:80])); print(' '.join(P[i] for i in b[:80]))
