"""assets/deity/<id>.jpg (the kept original, 480x640) -> w/<id>.webp for the counting screen, s/<id>.webp (180x240) for the lists.
Run after adding a picture: python3 scripts/thumbs.py [ids]. Only the two webp files go into the app. Each has a budget; a busy photo gives up pixels before it gives up clean edges."""
import glob, io, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
BUDGET = 24000
def enc(im, w, q):
    b = io.BytesIO(); (im if w == im.size[0] else im.resize((w, w * 4 // 3), Image.LANCZOS)).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def one(f):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); assert im.size[0] >= 480 and abs(im.size[0] / im.size[1] - .75) < .01, (f, im.size)
    if im.size[0] > 480: im = im.resize((480, 640), Image.LANCZOS)
    for w, q in ((480, 50), (480, 40), (480, 32), (420, 34), (400, 28), (384, 22)):
        b = enc(im, w, q)
        if len(b) <= BUDGET: break
    open(f'assets/deity/w/{n}.webp', 'wb').write(b); open(f'assets/deity/s/{n}.webp', 'wb').write(enc(im, 180, 46))
    t = im.resize((1, 3), Image.BOX); return n, ' '.join('%02x%02x%02x' % t.getpixel((0, y)) for y in range(3)), len(b)      # three colours from top to bottom: shown until the picture itself is there
if __name__ == '__main__':
    for d in 'ws': os.makedirs('assets/deity/' + d, exist_ok=True)
    F = sorted(glob.glob('assets/deity/*.jpg')); F = [f for f in F if not sys.argv[1:] or os.path.basename(f)[:-4] in sys.argv[1:]]
    with ProcessPoolExecutor() as ex: R = list(ex.map(one, F))
    blur = json.load(open('data/blur.json')); blur.update({n: c for n, c, _ in R}); json.dump(blur, open('data/blur.json', 'w'), indent=0, sort_keys=True)
    print(len(R), 'pictures, mean', sum(x[2] for x in R) // len(R), 'bytes, largest', max((x[2], x[0]) for x in R))
