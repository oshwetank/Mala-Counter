import cv2,sys,numpy as np
c=cv2.VideoCapture(sys.argv[1]); p=None; D=[];B=[];K=[]
while 1:
    ok,f=c.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32); B.append(g.mean()); K.append(cv2.Laplacian(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),cv2.CV_32F).std()); D.append(0 if p is None else np.abs(g-p).mean()); p=g
D,B,K=map(np.array,(D,B,K)); m=np.median(D); print('frames',len(D),'cuts',[round(i/24,2) for i in range(1,len(D)) if D[i]>6*m and D[i]>3*max(D[i-1],.3)]); print('black',[round(i/24,2) for i in range(len(B)) if B[i]<2][:5],'...'); 
e,o=D[2::2],D[3::2]; n=min(len(e),len(o)); print('even/odd step ratio %.2f'%(np.median(e[:n])/np.median(o[:n])),'sharpness even/odd %.2f'%(np.median(K[::2])/np.median(K[1::2])))
