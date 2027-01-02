import glob,json,numpy as np,soundfile as sf; from front import logmel
J=[];N=0
with open('f/noise.u8','wb') as o:
    for f in sorted(glob.glob('raw/noise/*.wav'))[60:]:
        x=sf.read(f,dtype='float32')[0]; x=x if x.ndim==1 else x[:,0]
        if len(x)<16000 or (x**2).mean()<1e-9: continue
        L=logmel(x[:16000*60]); q=np.clip((L-L.max())*10+230,0,255).astype(np.uint8); o.write(q.tobytes()); J.append([N,len(q),[]]); N+=len(q)
json.dump(J,open('f/noise.json','w')); print(len(J),N/360000)
