# masks.py name:id[:x0,y0,x1,y1 fractions] ... -> b1/<name>.png (crop) + b1/<name>-k.png (mask), and a sheet
import sys,numpy as np
from PIL import Image
exec(open('seg.py').read().split("tree=Image")[0])
S=ort.InferenceSession('m/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx')
def rr(im):
  a=np.asarray(im.resize((1024,1024),3),np.float32)/255;a=((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
  o=S.run(None,{S.get_inputs()[0].name:a})[0][0,0]
  if o.min()<0 or o.max()>1:o=1/(1+np.exp(-o))
  return Image.fromarray((o*255).astype('uint8')).resize(im.size,3)
A=sys.argv[1:];c=4;s=500;W=Image.new('RGB',(2000,s*-(-len(A)//c)),(255,0,255))
for k,t in enumerate(A):
  p=t.split(':');im=Image.open(f'big/{p[1]}.jpg').convert('RGB')
  if len(p)>2:
    b=[float(v) for v in p[2].split(',')];im=im.crop((int(b[0]*im.width),int(b[1]*im.height),int(b[2]*im.width),int(b[3]*im.height)))
  m=rr(im);im.save(f'b1/{p[0]}.png');m.save(f'b1/{p[0]}-k.png');q=im.copy();q.putalpha(m);q.thumbnail((s-4,s-4));W.paste(q,(k%c*s,k//c*s),q)
W.save('v.png')
