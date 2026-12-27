# python arac/izgara.py cikti.jpg sutun genislik kare1 kare2 …
import sys; from PIL import Image
o,s,g,*k=sys.argv[1:]; s=int(s); g=int(g); r=[Image.open(x).convert('RGB') for x in k]; h=max(int(g*i.height/i.width) for i in r)
t=Image.new('RGB',(s*g,h*-(-len(r)//s)))
for n,i in enumerate(r): t.paste(i.resize((g,int(g*i.height/i.width))),(n%s*g,n//s*h))
t.save(o,quality=88)
