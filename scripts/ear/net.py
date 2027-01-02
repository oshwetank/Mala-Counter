import torch,torch.nn as nn,torch.nn.functional as Fn
from ph import P
class Block(nn.Module):
    def __init__(s,c,k,r):
        super().__init__(); s.l,s.r=k-1-r,r; s.dw=nn.Conv1d(c,c,k,groups=c,bias=False); s.b1=nn.BatchNorm1d(c); s.pw=nn.Conv1d(c,c,1,bias=False); s.b2=nn.BatchNorm1d(c)
    def forward(s,x): return x+s.b2(s.pw(Fn.relu(s.b1(s.dw(Fn.pad(x,(s.l,s.r)))))))
class Ear(nn.Module):
    """40 bands at 100 a second -> sounds at 50 a second; sees 0.2 s ahead"""
    def __init__(s,c=192,n=9,k=9,r=1):
        super().__init__(); s.cfg=(c,n,k,r); s.stem=nn.Conv1d(40,c,5,stride=2,bias=False); s.b0=nn.BatchNorm1d(c); s.bl=nn.ModuleList([Block(c,k,r) for _ in range(n)]); s.out=nn.Conv1d(c,len(P),1)
    def forward(s,x):                    # (B,T,40) -> (B,T/2,P) log probs
        h=Fn.relu(s.b0(s.stem(Fn.pad(x.transpose(1,2),(2,2)))))
        for b in s.bl: h=b(h)
        return s.out(h).transpose(1,2).log_softmax(-1)
