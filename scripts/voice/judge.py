"""Objective checks: speech-to-text round trip (Meta omniASR LLM 1B v2, Apache-2.0) and prosody numbers (Praat)."""
import os, re, unicodedata, math, numpy as np, torch
HERE=os.path.dirname(os.path.abspath(__file__))
CODE=dict(en='eng_Latn',hi='hin_Deva',sa='hin_Deva',mr='mar_Deva',ne='npi_Deva',bn='ben_Beng',gu='guj_Gujr',pa='pan_Guru',ta='tam_Taml',te='tel_Telu',kn='kan_Knda',ml='mal_Mlym',ur='urd_Arab')
CODE['as']='asm_Beng'; CODE['or']='ory_Orya'
def norm(t):
    """drop punctuation and spaces; fold spelling variants that sound the same"""
    t=unicodedata.normalize('NFD',t.lower())
    t=re.sub('[\u093c\u09bc\u0a3c\u0abc\u0b3c\u200b-\u200f]','',t)                      # nukta, joiners
    for b in (0x900,0x980,0xA00,0xA80,0xB00,0xB80,0xC00,0xC80,0xD00):
        nas=''.join(chr(b+o) for o in (0x19,0x1e,0x23,0x28,0x2e)); v=chr(b+0x4d)
        t=re.sub(f'[{nas}]{v}(?=[{chr(b+0x15)}-{chr(b+0x2e)}])',chr(b+2),t)               # nasal + virama = anusvara
        t=t.replace(chr(b+1),chr(b+2))                                                       # chandrabindu = anusvara
        t=t.replace(chr(b+0x3f)+chr(b+0x2f),chr(b+0x3f)+chr(b+0x2f))
    t=t.replace('\u0a70','\u0a02').replace('\u0a71','')                                    # tippi, addak
    t=t.replace('ي','ی').replace('ك','ک').replace('ۂ','ہ').replace('ھ','ہ').replace('أ','ا')
    return ''.join(c for c in t if unicodedata.category(c)[0] in 'LMN')
def sim(a,b,l=''):
    from rapidfuzz.distance import Levenshtein as L
    a,b=fold(a,l),fold(b,l); return max(0.,1-L.distance(a,b)/max(1,len(a)))
SAME={'hi':[('यह','ये'),('वह','वो'),('हैं','है'),('ओर','और')],'en':[('too','to'),('two','to')]}
SKIP=set('is a an the in of or and it है हैं यह ये वह को से का की के में और या कि'.split())
# letters that are spoken alike in that language, so that the recogniser may write either
ALIKE={'bn':['ণন','ষশ','সশ','যজ'],'as':['ণন','ষশ','সশ','যজ','ছচ','টত','ঠথ','ডদ','ঢধ'],'ne':['णन','षस','शस','वब'],'ta':['நன','ணன'],'ur':['صس','ثس','ذز','ضز','ظز','طت','حہ','هہ'],'or':['ଣନ','ଷସ','ଶସ'],
 'sa':['षश','णन','ळल']}
def fold(t,l=''):
    if l=='ur': t=re.sub('ہ(?=\\W|$)','ا',t.replace('ۃ','ہ')); t=t.replace('ع','')
    if l=='ml': t=re.sub('[ുൂ്](?=\\W|$)','',t)      # a final half u is written either way
    if l=='or': t=re.sub('୍(?=\\W|$)','',t)
    t=norm(t)
    if l=='sa': t=re.sub('[\u0903\u093d]|ह[\u093e\u093f\u0940\u0947\u0948]?|\u094d','',t).replace('म','\u0902')
    if l=='te': t=t.replace('ళ్ళ','ళ్ల')
    if l=='mr': t=t.replace('व्ह','व')
    for a,b in ALIKE.get(l,[]): t=t.replace(a,b)
    for b in (0x900,0x980,0xA00,0xA80,0xB00,0xB80,0xC00,0xC80,0xD00):      # long and short i, u are often written for each other
        for a,c in ((0x40,0x3f),(0x42,0x41),(0x08,0x07),(0x0a,0x09)): t=t.replace(chr(b+a),chr(b+c))
    return t
WRONG={'mr':[('जोडलेले','जोडलेल्या')],'gu':[('એ',' તી ')],'ml':[('മാല','മാലെ')]}     # (word, other word that the loose rule would let through)
def missed(text,heard,l):
    """words of the text that were not heard: short words exactly, words of 7 and more signs with one sign of difference"""
    from rapidfuzz.distance import Levenshtein as L
    hs=heard; norm_raw=re.sub(r'\s+',' ',heard)
    out=[w for w,b in WRONG.get(l,[]) if w in text and b in heard]
    if l=='or' and 'କ’ଣ' in text and not re.search('(?<!\\S)କ[’\']?ଣ(?!\\S)',heard): out.append('କ’ଣ')
    if l=='hi': hs=re.sub('ें(?=\\W|$)','े',hs)
    H=fold(hs,l)
    for w in re.split('[\u0964\u0965]|'+r'[^\w\u0900-\u0d7f\u0600-\u06ff\u200b-\u200f]+',text):
        f=fold(re.sub('ें$','े',w) if l=='hi' else w,l)
        if l=='ml' and w.endswith('ൂ') and not re.search(re.escape(w)+r'(?=\W|$)',norm_raw): out.append(w); continue      # the request form: its long end must be heard
        if not f or w.lower() in SKIP or any(w.lower()==a and fold(b,l) in H for a,b in SAME.get(l,[])): continue
        if f in H: continue
        n=len(f)
        if n>=7 and any(L.distance(f,H[i:i+m])<=1 for m in (n-1,n,n+1) for i in range(max(1,len(H)-m+1))): continue
        out.append(w)
    return out
class PLin(torch.nn.Module):
    def __init__(s,l):
        super().__init__(); s.b=l.bias; s.w=torch.ops.mkldnn._reorder_linear_weight(l.weight.data.contiguous(),None); s.weight=torch.empty(0,dtype=l.weight.dtype)
    def forward(s,x): return torch.ops.mkldnn._linear_pointwise(x,s.w,s.b,"none",[],"")
def pack(m):
    for n,c in list(m.named_children()):
        if type(c) is torch.nn.Linear: setattr(m,n,PLin(c))
        else: pack(c)
class Ear:
    def __init__(s,d=HERE+'/models/omni'):
        from transformers import AutoProcessor, AutoModelForMultimodalLM, OmniASRForConditionalGeneration
        s.p=AutoProcessor.from_pretrained(d); s.m=OmniASRForConditionalGeneration.from_pretrained(d,dtype=torch.bfloat16).eval(); pack(s.m)
    @torch.inference_mode()
    def __call__(s,wavs,langs,sr=24000):
        from scipy.signal import resample_poly
        out=[]
        for i in range(0,len(wavs),8):
            w=[resample_poly(x,2,3).astype(np.float32) for x in wavs[i:i+8]]
            x=s.p.apply_transcription_request(w,language=[CODE[l].lower() for l in langs[i:i+8]])
            x={k:(v.to(torch.bfloat16) if v.is_floating_point() else v) for k,v in x.items()}
            g=s.m.generate(**x,max_new_tokens=20+int(7*max(map(len,w))/16000*2.2),do_sample=False)
            out+=[t.strip() for t in s.p.batch_decode(g[:,x['input_ids'].shape[1]:],skip_special_tokens=True)]
        return out
def prosody(w,sr,text):
    import parselmouth
    w=np.asarray(w,np.float64); snd=parselmouth.Sound(w,sr); f=snd.to_pitch_ac(time_step=.01,pitch_floor=75,pitch_ceiling=500,very_accurate=True).selected_array['frequency']
    v=f[f>0]; 
    if len(v)<10: return dict(f0=0,std=0,rng=0,rate=0,pause=0,peak=float(abs(w).max()))
    st=12*np.log2(v/np.median(v)); st=st[abs(st)<11]
    h=int(.02*sr); e=np.array([np.sqrt((w[i:i+h]**2).mean()) for i in range(0,len(w)-h,h)]); loud=np.where(e>e.max()*.03)[0]
    act=e[loud[0]:loud[-1]+1]; q=act<e.max()*.03; runs=[len(r) for r in ''.join('1' if z else '0' for z in q).split('0') if len(r)>=7]
    d=len(act)*.02; n=len([c for c in unicodedata.normalize('NFD',text) if unicodedata.category(c)[0]=='L'])
    return dict(f0=round(float(np.median(v)),1),std=round(float(st.std()),2),rng=round(float(np.percentile(st,95)-np.percentile(st,5)),1),rate=round(n/max(.1,d-sum(runs)*.02),1),pause=round(sum(runs)*.02,2),peak=round(float(abs(w).max()),3))
