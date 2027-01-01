"""assets/deity/<id>.jpg -> assets/deity/s/<id>.jpg (180x240, for the picker). Run after adding a picture: python3 scripts/thumbs.py"""
import glob, json, os
from PIL import Image
os.makedirs('assets/deity/s', exist_ok=True); n = 0; blur = {}
for f in glob.glob('assets/deity/*.jpg'):
    im = Image.open(f).convert('RGB'); assert im.size[0] >= 480 and abs(im.size[0] / im.size[1] - .75) < .01, (f, im.size)
    im.resize((180, 240), Image.LANCZOS).save('assets/deity/s/' + os.path.basename(f), quality=74, optimize=True); n += 1
    # three colours from top to bottom: shown until the picture itself is there
    t = im.resize((1, 3), Image.BOX); blur[os.path.basename(f)[:-4]] = ' '.join('%02x%02x%02x' % t.getpixel((0, y)) for y in range(3))
json.dump(blur, open('data/blur.json', 'w'), indent=0, sort_keys=True)
print(n, 'thumbnails')
