"""Batched CPU inference for maya-research/maya2-native (Apache-2.0), following the release engine's prompt,
sampling and stop rule (maya3/engine.py), with AMX/bf16 prepacked linears and a per-frame KV cache in the depth decoder."""
import sys, json, math, os
import numpy as np, torch, torch.nn.functional as F
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE+'/src/maya2-native')
from tts.tokens import extend_tokenizer, CONTRACT, AEOS_CLASS, N_CODES
from tts.model.depth_v2 import GROUP_OF_LEVEL
from maya3.guards import DurationPrior
from safetensors import safe_open
DT=torch.bfloat16

class PLin(torch.nn.Module):
    """oneDNN linear with the weight packed once"""
    def __init__(s, w, b=None):
        super().__init__(); s.b=b
        s.w=torch.ops.mkldnn._reorder_linear_weight(w.contiguous(), None); del w
    def forward(s, x): return torch.ops.mkldnn._linear_pointwise(x, s.w, s.b, "none", [], "")

def rot(x,c,s):
    a,b=x.chunk(2,-1); return x*c+torch.cat((-b,a),-1)*s

class Maya:
    def __init__(s, d=HERE+'/models/maya2', mimi=HERE+'/models/mimi'):
        from transformers import AutoTokenizer, MimiModel
        W={}
        for i in (1,2):
            with safe_open(f'{d}/model-0000{i}-of-00002.safetensors','pt') as f:
                for k in f.keys(): W[k]=f.get_tensor(k)
        s.tok,s.ids=extend_tokenizer(AutoTokenizer.from_pretrained(d+'/backbone'))
        pre='model.' if any(k.startswith('model.') for k in W) else ''
        g=lambda k: W.pop(pre+k).clone()
        c=json.load(open(d+'/backbone/config.json')); s.c=c
        s.nh,s.nkv,s.hd=c['num_attention_heads'],c['num_key_value_heads'],c.get('head_dim') or c['hidden_size']//c['num_attention_heads']
        s.eps=c['rms_norm_eps']; th=c.get('rope_theta') or c['rope_parameters']['rope_theta']
        s.inv=1/(th**(torch.arange(0,s.hd,2).float()/s.hd))
        b='backbone.lm.model.'; s.emb=g(b+'embed_tokens.weight'); s.L=[]
        for i in range(c['num_hidden_layers']):
            p=f'{b}layers.{i}.'
            l={n:PLin(g(p+f'self_attn.{n}_proj.weight')) for n in 'qkvo'}
            l.update({n:PLin(g(p+f'mlp.{n}_proj.weight')) for n in ('gate','up','down')})
            l.update(qn=g(p+'self_attn.q_norm.weight'),kn=g(p+'self_attn.k_norm.weight'),n1=g(p+'input_layernorm.weight'),n2=g(p+'post_attention_layernorm.weight'))
            s.L.append(l)
        s.norm=g(b+'norm.weight'); s.cb0=PLin(g('backbone.cb0_head.weight'))
        s.table=g('audio_in.table.weight'); s.anorm=g('audio_in.norm.weight')
        # speaker anchor for "no embedding" (named voices): null vector through the MLP
        x=F.gelu(F.linear(g('speaker_anchor.null_vec')[None],g('speaker_anchor.fc1.weight'),g('speaker_anchor.fc1.bias')))
        s.anchor=F.linear(x,g('speaker_anchor.fc2.weight'),g('speaker_anchor.fc2.bias'))[0]
        q='depth.'
        s.inp=PLin(g(q+'in_proj.weight')); s.up=PLin(g(q+'code_up.weight')); s.lo=g(q+'code_lo.weight'); s.lev=g(q+'level_emb.weight')
        s.G=[[{**{n:PLin(g(f'{q}groups.{a}.{l}.{n}.weight')) for n in ('qkv','o','f1','f2')},**{n:(g(f'{q}groups.{a}.{l}.{n}.weight'),g(f'{q}groups.{a}.{l}.{n}.bias')) for n in ('n1','n2')}} for l in range(4)] for a in range(11)]
        mem=g(q+'null_mem'); s.X=[]
        for l in range(4):
            k,v=F.linear(mem,g(f'{q}cross.{l}.kv.weight')).chunk(2,-1)
            # one memory token: attention weight is always 1, so the cross attention is a constant vector o(v)
            s.X.append(F.linear(v,g(f'{q}cross.{l}.o.weight')).view(1,1,-1)); [g(f'{q}cross.{l}.{n}') for n in ('q.weight','n.weight','n.bias')]
        s.dn=(g(q+'norm.weight'),g(q+'norm.bias')); s.H=[PLin(g(f'{q}heads.{i}.weight')) for i in range(31)]
        del W
        s.prior=DurationPrior(); s.mimi=MimiModel.from_pretrained(mimi).eval()
    def rms(s,x,w): return F.rms_norm(x,(x.shape[-1],),w,s.eps)
    def back(s,x,pos,mask,kv):
        B,T,_=x.shape
        a=pos[...,None].float()*s.inv; a=torch.cat((a,a),-1)[:,None]; co,si=a.cos().to(DT),a.sin().to(DT)
        for i,l in enumerate(s.L):
            h=s.rms(x,l['n1'])
            q=s.rms(l['q'](h).view(B,T,s.nh,s.hd),l['qn']).transpose(1,2)
            k=s.rms(l['k'](h).view(B,T,s.nkv,s.hd),l['kn']).transpose(1,2)
            v=l['v'](h).view(B,T,s.nkv,s.hd).transpose(1,2)
            q,k=rot(q,co,si),rot(k,co,si)
            n=kv['n']; K,V=kv['k'][i],kv['v'][i]
            K[:,:,n:n+T]=k; V[:,:,n:n+T]=v
            r=s.nh//s.nkv
            kk=K[:,:,:n+T].repeat_interleave(r,1); vv=V[:,:,:n+T].repeat_interleave(r,1)
            o=F.scaled_dot_product_attention(q,kk,vv,attn_mask=mask)
            x=x+l['o'](o.transpose(1,2).reshape(B,T,-1))
            h=s.rms(x,l['n2']); x=x+l['down'](F.silu(l['gate'](h))*l['up'](h))
        kv['n']+=T
        return s.rms(x[:,-1:],s.norm)[:,0]
    def samp(s,lg,gens):
        v,ix=lg.topk(64,-1); p=v.softmax(-1)
        u=torch.stack([torch.rand(64,generator=g) for g in gens]).clamp_min(1e-12)
        return ix.gather(1,(p/-u.log()).argmax(-1,keepdim=True))[:,0]
    def depth(s,h,cb0,gens,temp):
        B=h.shape[0]; out=[cb0]; E=[s.inp(h[:,None])+s.lev[:1]]; pg=-1
        for lv in range(1,32):
            E.append(s.up(F.embedding(out[-1]+(lv-1)*N_CODES,s.lo)[:,None])+s.lev[lv][None,None])
            g=GROUP_OF_LEVEL[lv]
            if g!=pg: x=torch.cat(E,1); cache=[None]*4; pg=g; causal=True
            else: x=E[-1]; causal=False
            T=x.shape[1]
            for l in range(4):
                b=s.G[g][l]
                q,k,v=b['qkv'](F.layer_norm(x,(1024,),*b['n1'])).view(B,T,3,16,64).permute(2,0,3,1,4).unbind(0)
                if lv>=9:
                    if cache[l] is not None: k=torch.cat((cache[l][0],k),2); v=torch.cat((cache[l][1],v),2)
                    cache[l]=(k,v)
                o=F.scaled_dot_product_attention(q,k,v,is_causal=causal)
                x=x+b['o'](o.transpose(1,2).reshape(B,T,1024))
                x=x+b['f2'](F.gelu(b['f1'](F.layer_norm(x,(1024,),*b['n2']))))
                x=x+s.X[l]
            lg=s.H[lv-1](F.layer_norm(x[:,-1],(1024,),*s.dn)).float()/temp
            out.append(s.samp(lg,gens))
        return torch.stack(out,1)
    @torch.inference_mode()
    def generate(s, items, voice='Vaidehi', temp=.9, dtemp=.7, rep=.8):
        """items: [(text, lang, seed)] -> [(wav float32 24k, reason)]"""
        rows=[]
        for t,l,_ in items:
            rows.append([s.ids[f'<|lang:{l}|>']]+s.tok(f'{{{voice}}}: {t.strip()}',add_special_tokens=False)['input_ids']+[s.ids[CONTRACT.audio]])
        B=len(rows); T=max(map(len,rows)); cap=[max(20,s.prior.cap_frames(t,l)) for t,l,_ in items]; mn=[max(4,int(.5*s.prior.expected_s(t,l)/.08)) for t,l,_ in items]
        M=T+max(cap)+2
        x=torch.zeros(B,T,s.emb.shape[1],dtype=DT); valid=torch.zeros(B,M,dtype=torch.bool); valid[:,T:]=True; pos=torch.zeros(B,T,dtype=torch.long)
        for i,r in enumerate(rows):
            x[i,T-len(r):]=s.emb[torch.tensor(r)]; x[i,-1]+=s.anchor; valid[i,T-len(r):T]=True; pos[i,T-len(r):]=torch.arange(len(r))
        m=torch.ones(T,T,dtype=torch.bool).tril()[None,None]&valid[:,None,None,:T]; m=m|torch.eye(T,dtype=torch.bool)[None,None]
        kv={'n':0,'k':[torch.zeros(B,s.nkv,M,s.hd,dtype=DT) for _ in s.L],'v':[torch.zeros(B,s.nkv,M,s.hd,dtype=DT) for _ in s.L]}
        h=s.back(x,pos,m,kv); n0=pos[:,-1]+1
        act=list(range(B)); gens=[torch.Generator().manual_seed(int(sd)) for *_,sd in items]; codes=[[] for _ in rows]; hz=[0.]*B; why=['']*B; f=0
        while act:
            lg=s.cb0(h).float()/temp
            for j,i in enumerate(act):
                for c in {int(c[0]) for c in codes[i][-12:]}: lg[j,c]-=rep
            v,ix=lg.topk(64,-1); p=torch.zeros_like(lg).scatter(1,ix,v.softmax(-1)); pa=p[:,AEOS_CLASS].tolist(); am=p.argmax(-1).tolist()
            keep=[]
            for j,i in enumerate(act):
                if f>=mn[i]:
                    hz[i]=1-(1-hz[i])*(1-pa[j])
                    if am[j]==AEOS_CLASS or pa[j]>=.35 or hz[i]>=.6: why[i]='eos'; continue
                if f>=cap[i]: why[i]='cap'; continue
                keep.append(j)
            if not keep: break
            if len(keep)<len(act):
                kj=torch.tensor(keep); act=[act[j] for j in keep]; h=h[kj]; p=p[kj]; valid=valid[kj]; n0=n0[kj]
                kv['k']=[a[kj] for a in kv['k']]; kv['v']=[a[kj] for a in kv['v']]
            p[:,AEOS_CLASS]=0
            G=[gens[i] for i in act]
            u=torch.stack([torch.rand(p.shape[1],generator=g) for g in G]).clamp_min(1e-12)
            cb0=(p/-u.log()).argmax(-1)
            fr=s.depth(h,cb0,G,dtemp)
            for j,i in enumerate(act): codes[i].append(fr[j].numpy())
            e=s.table[fr+torch.arange(32)*N_CODES].sum(1)/math.sqrt(32)
            e=F.rms_norm(e,(e.shape[-1],),s.anorm)
            n=kv['n']; h=s.back(e[:,None],(n0+f)[:,None],valid[:,None,None,:n+1],kv); f+=1
        res=[]
        for i in range(B):
            c=torch.from_numpy(np.stack(codes[i],1))[None]
            res.append((s.mimi.decode(c).audio_values[0,0].float().numpy(),why[i]))
        return res

if __name__=='__main__':
    import time, soundfile as sf
    torch.set_num_threads(3); t=time.time(); m=Maya(); print('load',time.time()-t,flush=True)
    S=[('यहाँ छुएँ। एक स्पर्श, एक मनका।','hi'),('आपकी माला यहाँ है। आगे गिनने के लिए छुएँ।','hi'),('Touch here. One touch is one bead.','en'),('Your mala waits here. Touch to go on counting.','en')]
    for b in (1,4):
        t=time.time(); r=m.generate([(a,l,1) for a,l in S[:b]]); d=time.time()-t; a=sum(len(w) for w,_ in r)/24000
        print(b,'audio',a,'RTF',d/a,[y for _,y in r],flush=True)
    os.makedirs(HERE+'/out/test',exist_ok=True)
    for i,(w,_) in enumerate(r): sf.write(f'{HERE}/out/test/{i}.wav',w,24000)
