import sys
from PIL import Image
base='/tmp/claude-tool-results/54d42ae6-d3da-54e0-8ed6-96af199473c7/'
# args: week:filename ...
for a in sys.argv[1:]:
    w,f=a.split(':',1)
    im=Image.open(base+f).convert('RGB')
    h=round(im.width*672/1568)
    im=im.crop((0,0,im.width,h))
    im.save(f'/home/claude/tolich-web/src/art/w{int(w):02d}.webp','WEBP',quality=74)
    print(w, im.size)
