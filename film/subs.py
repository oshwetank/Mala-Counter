# subtitles from the same clock as the film: out/*.hi.srt and out/*.en.srt
import json
T=json.load(open('tl.json')); L=json.load(open('words.json'))['lines']; K=sorted(L,key=T['v'].get); f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
for l in('hi','en'):
    o=[]
    for i,k in enumerate(K):
        a=T['v'][k]; e=max(T['e'][k]+.3,a+1.1); e=min(e,T['v'][K[i+1]]-.04) if i+1<len(K) else e; o.append(f'{i+1}\n{f(a)} --> {f(e)}\n{L[k][l]}\n')
    open(f'out/mala-counter-film.{l}.srt','w').write('\n'.join(o))
