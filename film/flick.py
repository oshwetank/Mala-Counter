import sys,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
import os; D=sys.argv[1]; N=len(os.listdir(D))
def g(i):
    im=Image.open(f'{D}/{i:05d}.jpg');im.draft('L',(480,270));return np.asarray(im.convert('L').resize((240,135)),dtype=np.float32)
with P(3) as p:a=np.stack(list(p.map(g,range(N))))
d=np.abs(np.diff(a,axis=0)).reshape(N-1,15,9,16,15).mean((2,4)).max((1,2))
for i in range(3,N-4):
    n=np.median(np.r_[d[i-3:i],d[i+1:i+4]])
    if d[i]>6 and d[i]>4*n+2: print(i+1,round((i+1)/30,2),round(float(d[i]),1),round(float(n),1))
