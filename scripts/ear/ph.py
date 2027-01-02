# Text in an Indian script -> the speech sounds the small network knows. The same rules stand in web/src (sounds.ts).
import unicodedata
P=['_','a','A','i','u','e','o','k','g','c','j','T','D','t','d','p','b','m','n','y','r','l','v','s','S','h','f']; IX={p:i for i,p in enumerate(P)}
B=[0x900,0xa00,0xa80,0xb00,0xc00,0xc80,0xd00]   # blocks laid out like Devanagari
C=dict(zip('कखगघङचछजझञटठडढणतथदधनपबभमयरलळवशषसह','k k g g n c c j j n T T D D n t t d d n p b b m y r l l v S S s h'.split()))
V={'अ':'a','आ':'A','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ॠ':'ri','ऌ':'li','ए':'e','ऐ':'e','ओ':'o','औ':'o','ऍ':'e','ऑ':'o','ऎ':'e','ऒ':'o'}
M={'ा':'A','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','ॄ':'ri','े':'e','ै':'e','ो':'o','ौ':'o','ॅ':'e','ॉ':'o','ॆ':'e','ॊ':'o'}
LAB=set('pbm'); 
def deva(s):
    o=''
    for ch in unicodedata.normalize('NFC',s):
        c=ord(ch)
        if ch=='ੰ' or ch=='ਂ': o+='ं'; continue
        if ch=='ੱ': continue                         # Gurmukhi addak: doubles the next sound
        if ch=='ੴ': o+='इक ओंकार'; continue
        for b in B[1:]:
            if b<=c<b+0x80: c=c-b+0x900; break
        ch=chr(c)
        o+={'ॱ':'य'}.get(ch,ch)
    x=o
    for k,v in ((0x958,'क'),(0x959,'ख'),(0x95a,'ग'),(0x95b,'ज'),(0x95c,'ड'),(0x95d,'ढ'),(0x95e,'फ\u093c'),(0x95f,'य'),(0x929,'न'),(0x931,'र'),(0x934,'ल')): x=x.replace(chr(k),v)
    return x
def word(w,drop):
    """one word -> list of sounds; drop = the final and some inner short a are not spoken (Hindi, Marathi, Gujarati, Punjabi, Nepali)"""
    o=[]; i=0; n=len(w)
    while i<n:
        ch=w[i]
        nx=w[i+1] if i+1<n else ''
        if ch in C or ch in 'फ':
            c=C.get(ch,'p'); i+=1
            if i<n and w[i]=='\u093c': c='f' if ch=='फ' else c; i+=1
            o.append(c)
            if i<n and w[i]=='्': i+=1; 
            elif i<n and w[i] in M: o+=list(M[w[i]]); i+=1
            elif i<n and w[i]=='ः' : o.append('a')
            else: o.append('@')                     # a short a that is not written
        elif ch in V: o+=list(V[ch]); i+=1
        elif ch=='ॐ': o+=['o','m']; i+=1
        elif ch in 'ंँ':
            j=i+1; c=C.get(w[j],'') if j<n else ''
            if c=='' : o.append('m' if not drop else 'n')
            else: o.append('m' if c in LAB else 'n')
            i+=1
        elif ch=='ः': o+=['h'] + ([{'@':'a'}.get(o[-1],o[-1])] if o and o[-1] in 'aAiueo@' else []); i+=1
        else: i+=1
    vow=set('aAiueo@')
    if drop and len([x for x in o if x in vow])>1:
        if o and o[-1]=='@' and not (len(o)>2 and o[-3] not in vow and o[-2] in 'yrlv'): o.pop()
        k=len(o)-2
        while k>1:                                   # V C @ C V : the middle one falls
            if o[k]=='@' and k+2<len(o) and o[k-1] not in vow and o[k-2] in vow and o[k+1] not in vow and o[k+2] in vow: del o[k]; k-=1
            k-=1
    r=[]
    for x in o:
        x='a' if x=='@' else x
        if r and r[-1]==x and x not in 'aAiueo': continue
        r.append(x)
    return r
DROP={'hi','mr','gu','pa','ne'}
def sounds(text,lang):
    r=[]
    for w in deva(text).replace('।',' ').replace('-',' ').split():
        for x in word(w,lang in DROP):
            if r and r[-1]==x: continue
            r.append(x)
    return r
if __name__=='__main__':
    for t,l in (('ॐ नमः शिवाय','sa'),('ॐ नमः शिवाय','hi'),('हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे','sa'),('ਵਾਹਿਗੁਰੂ','pa'),('श्री राम जय राम जय जय राम','hi'),('ॐ त्र्यम्बकं यजामहे','sa'),('ఓం నమో వెంకటేశాయ','te'),('ॐ मणि पद्मे हूँ','sa'),('ॐ गं गणपतये नमः','sa'),('समझना चाहिए कमल','hi')): print(t,' '.join(sounds(t,l)))
