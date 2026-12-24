"""assets/deity/<id>.jpg -> assets/deity/s/<id>.jpg (180x240, for the picker). Run after adding a picture: python3 scripts/thumbs.py"""
import glob, os
from PIL import Image
os.makedirs('assets/deity/s', exist_ok=True); n = 0
for f in glob.glob('assets/deity/*.jpg'):
    im = Image.open(f).convert('RGB'); assert im.size[0] >= 480 and abs(im.size[0] / im.size[1] - .75) < .01, (f, im.size)
    im.resize((180, 240), Image.LANCZOS).save('assets/deity/s/' + os.path.basename(f), quality=74, optimize=True); n += 1
print(n, 'thumbnails')
