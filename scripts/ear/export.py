import sys,struct,numpy as np,torch; from net import Ear; from ph import P
def fold(w,bn,b=None):
    g=(bn.weight/torch.sqrt(bn.running_var+bn.eps)).detach(); return (w*g.view(-1,*[1]*(w.dim()-1))).detach().numpy(),(bn.bias-bn.running_mean*g).detach().numpy()
def rows(W,b):
    o=b''
    for w,x in zip(W.reshape(len(W),-1),b): s=abs(w).max()/127+1e-12; o+=struct.pack('<f',s)+np.clip(np.round(w/s),-127,127).astype(np.int8).tobytes()+struct.pack('<f',x)
    return o
def export(pt,out):
    sd=torch.load(pt); sd=sd.get('sd',sd); c=sd['stem.weight'].shape[0]; n=len([k for k in sd if k.endswith('.dw.weight')]); k=sd['bl.0.dw.weight'].shape[2]; net=Ear(c,n,k); net.load_state_dict(sd); net.eval()
    w,b=fold(net.stem.weight,net.b0); o=b'EAR1'+bytes([c&255,n,k,1,len(P),c>>8,0,0])+rows(w.transpose(0,2,1),b)
    for l in net.bl: w,b=fold(l.dw.weight,l.b1); o+=rows(w,b); w,b=fold(l.pw.weight,l.b2); o+=rows(w,b)
    o+=rows(net.out.weight.detach().numpy(),net.out.bias.detach().numpy()); open(out,'wb').write(o); return net,len(o)
if __name__=='__main__': print(export(sys.argv[1],sys.argv[2])[1])
