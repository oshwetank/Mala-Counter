import cv2,numpy as np
def mask(w,h,r):
    m=np.zeros((h,w),np.float32); cv2.rectangle(m,(r,0),(w-r,h),1,-1); cv2.rectangle(m,(0,r),(w,h-r),1,-1)
    for x in(r,w-r-1):
        for y in(r,h-r-1): cv2.circle(m,(x,y),r,1,-1)
    return m
_m=None
def lay(img,ui,tr,gain=1.06):   # img float 0..1 BGR; ui 1170x2535 uint8
    global _m
    on=tr.get('on',1)
    if on<=0: return img
    h,w=img.shape[:2]; uh,uw=ui.shape[:2]
    if _m is None: _m=mask(uw,uh,int(uw*.122))
    c=np.float32([[p[0]*w,p[1]*h] for p in tr['c']])
    if min(p[2] for p in tr['c'])<=0: return img
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[uw,0],[uw,uh],[0,uh]]),c*4 if 0 else c)
    k=np.linalg.norm(c[1]-c[0])/uw; u=ui.astype(np.float32)/255; u=u*_m[...,None]
    if k<.8: s=.5/max(k,.1)*.85; u=cv2.GaussianBlur(u,(0,0),s); mm=cv2.GaussianBlur(_m,(0,0),s)
    else: mm=_m
    U=cv2.warpPerspective(u,M,(w,h),flags=cv2.INTER_LINEAR); A=cv2.warpPerspective(mm,M,(w,h),flags=cv2.INTER_LINEAR)[...,None]
    return img*(1-A*.25*on)+(1-img*.8)*U*gain*on
def grade(x,fr,bloom=.16,grain=.018,vig=.28):
    h,w=x.shape[:2]; x=np.clip(x,0,1); s=cv2.resize(x,(w//4,h//4),interpolation=cv2.INTER_AREA); hi=np.clip(s-.62,0,1)*1.8; b=cv2.GaussianBlur(hi,(0,0),w/130)+.6*cv2.GaussianBlur(hi,(0,0),w/40); b=cv2.resize(b,(w,h)); b=b*np.float32([.72,.9,1.1]); x=1-(1-x)*(1-np.clip(b*bloom*2.2,0,1))
    x=np.clip(x,0,1); l=x@np.float32([.114,.587,.299]); x=x+(np.float32([.030,.012,-.004])*(1-l[...,None])**4*.5)   # a breath of blue in the shadows
    x=np.clip(x,0,1)**.88; x=x*x*(3-2*x)*.35+x*.65
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j]; d=(xx*xx*.8+yy*yy*.8).astype(np.float32); x=x*(1-vig*np.clip(d-.25,0,2)**1.3)[...,None]
    r=np.random.default_rng(fr); g=cv2.GaussianBlur(r.standard_normal((h,w),np.float32),(0,0),.7); return np.clip(x+(g*grain*1.5)[...,None]*(.35+.65*(1-l[...,None])),0,1)
_d=None
def between(a,b):   # the middle frame, from optical flow both ways
    global _d
    if _d is None: _d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    g=[cv2.cvtColor((np.clip(x,0,1)**.6*255).astype(np.uint8),cv2.COLOR_BGR2GRAY) for x in(a,b)]; f=_d.calc(g[0],g[1],None); k=_d.calc(g[1],g[0],None); h,w=g[0].shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    A=cv2.remap(a,xx-f[...,0]/2,yy-f[...,1]/2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(b,xx-k[...,0]/2,yy-k[...,1]/2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); return (A+B)/2
