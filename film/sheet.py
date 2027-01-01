import sys; from PIL import Image
fs=sys.argv[2:]; I=[Image.open(f).convert('RGB') for f in fs]; c=2 if I[0].width>I[0].height else 6; w=800 if c==2 else 330; I=[i.resize((w,i.height*w//i.width)) for i in I]; h=max(i.height for i in I)
W=Image.new('RGB',(c*w,-(-len(I)//c)*h)); [W.paste(x,(i%c*w,i//c*h)) for i,x in enumerate(I)]; W.save(sys.argv[1],quality=88)
