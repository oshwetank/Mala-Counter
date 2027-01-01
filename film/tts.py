import json,base64,urllib.request,sys
def tts(text,out,spk,pace=1.0,temp=0.6,lang='hi-IN'):
    b=json.dumps(dict(text=text,target_language_code=lang,model='bulbul:v3',speaker=spk,pace=pace,temperature=temp,speech_sample_rate=48000,output_audio_codec='wav')).encode()
    r=urllib.request.Request('https://api.sarvam.ai/text-to-speech',b,{'content-type':'application/json','api-subscription-key':'dummy'})
    try: d=json.load(urllib.request.urlopen(r,timeout=90))
    except urllib.error.HTTPError as e: raise SystemExit(e.read().decode()[:400])
    open(out,'wb').write(base64.b64decode(d['audios'][0]))
if __name__=='__main__':
    T='कुछ चीज़ें गिनी नहीं जातीं। बस, फेरी जाती हैं। एक मनका। एक नाम।'
    for s in sys.argv[1:]: tts(T,f'vo/aud_{s}.wav',s,0.9); print(s)
