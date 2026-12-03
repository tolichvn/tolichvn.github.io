import sys
from PIL import Image, ImageFilter
import numpy as np
BK='/home/claude/tolich-web/art-plan/backup/'
JOBS={
 'w02':[(325,178,344,226)],
 'w03':[(295,117,329,174),(347,101,373,161),(396,89,419,144),(412,104,426,146),(160,150,183,184),(683,78,701,131)],
 'w15':[(667,323,688,361),(720,295,739,341),(823,213,841,257),(867,193,884,223),(905,190,918,218)],
 'w49':[(1144,68,1183,151)],
}
for f,boxes in JOBS.items():
    im=Image.open(BK+f+'.webp').convert('RGB'); a=np.array(im).astype(int)
    for (x0,y0,x1,y1) in boxes:
        r=a[y0:y1,x0:x1]; med=np.median(r.reshape(-1,3),axis=0)
        d=np.sqrt(((r-med)**2).sum(-1)); mask=d>45
        # grow mask by 1px so anti-aliased edges go too
        m2=mask.copy(); m2[1:]|=mask[:-1]; m2[:-1]|=mask[1:]; m2[:,1:]|=mask[:,:-1]; m2[:,:-1]|=mask[:,1:]
        noise=np.random.normal(0,4,r.shape)
        r[m2]=(med+noise[m2]).clip(0,255)
        a[y0:y1,x0:x1]=r
    out=Image.fromarray(a.astype('uint8'))
    # soften patched regions slightly
    for (x0,y0,x1,y1) in boxes:
        reg=out.crop((x0,y0,x1,y1)).filter(ImageFilter.GaussianBlur(0.6)); out.paste(reg,(x0,y0))
    out.save(f+'.webp','WEBP',quality=80); print(f,'ok')
