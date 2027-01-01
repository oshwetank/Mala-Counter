import sys,subprocess,json,concurrent.futures as cf
def go(f):
    r=subprocess.run(['curl','-s','-m','60','https://api.sarvam.ai/speech-to-text','-H','api-subscription-key: dummy','-F',f'file=@{f};type=audio/wav','-F','model=saaras:v3','-F','language_code=hi-IN'],capture_output=True,text=True).stdout
    try: return f,json.loads(r).get('transcript',r[:200])
    except Exception: return f,r[:200]
if __name__=="__main__":
  with cf.ThreadPoolExecutor(4) as ex:
      for x in ex.map(go,sys.argv[1:]): print(*x)
