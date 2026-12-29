import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
def g(a,s): return nd.gaussian_filter(a,s)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hx(h): return np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
def save(rgb,a,n): Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255).astype('uint8'),'RGBA').save(n)
def load(n,W,pad=60):
  im=Image.open(n).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>90)).getbbox());sc=W/im.width
  a=np.asarray(im).astype(np.float32)/255;a[...,:3]*=a[...,3:]
  a=np.dstack([np.asarray(Image.fromarray(a[...,i]).resize((W,int(im.height*sc)),Image.LANCZOS)) for i in range(4)])
  a=np.pad(a,((pad,pad),(pad,pad),(0,0)));al=np.clip(a[...,3],0,1);return a[...,:3]/np.maximum(al,.02)[...,None],al
def halftone(shape,p,ang=.5):
  yy,xx=np.mgrid[:shape[0],:shape[1]].astype(np.float32);u=(xx*np.cos(ang)+yy*np.sin(ang))/p;v=(-xx*np.sin(ang)+yy*np.cos(ang))/p
  return (np.cos(2*np.pi*u)+np.cos(2*np.pi*v))/4+.5
CREAM=hx('fffaf0');INK=hx('4a2a22')
def norm(Y,al):
  v=Y[al>.6];lo,hi=np.percentile(v,[3,97]);return np.clip((Y-lo)/(hi-lo),0,1)
def treat(n,W,pal,out,wood=None,woodpal=None,mode='A',outline=(20,26),keep=.25,gam=.85,clean=.0,sm=.9):
  rgb,al=load(n,W)
  if clean: al=ss(.38,.72,al);lab,k=nd.label(al>.3);sz=nd.sum(np.ones_like(al),lab,range(k+1));sz[0]=0;al*=(sz>400)[lab]
  Y=rgb@np.array([.35,.5,.15],np.float32);L=norm(Y,al);L=np.where(al>.5,L,.4)
  s=1.4 if sm<1 else 2.0;d=g(L,s)-.98*g(L,s*1.7);ink=np.clip(1-np.where(d>=-.006,1,1+np.tanh(45*(d+.006))),0,1)
  P=[hx(c) for c in pal];cell=halftone(al.shape,8.5)
  def tone(L,P,sm=sm):
    q=np.clip(g(L,sm)**gam*(len(P))-.0,0,len(P)-.001);i=q.astype(int);f=q-i;i2=np.minimum(i+1,len(P)-1);A=np.array(P)
    m=ss(-.12,.12,f-cell) if mode=='B' else ss(.45,.8,f)*.85+ss(-.1,.1,f-cell)*.15
    return A[i]*(1-m[...,None])+A[i2]*m[...,None]
  C=tone(L,P);C=C*(1-keep)+np.clip(rgb*1.15,0,1)*keep
  if wood is not None:
    w=wood(rgb,al)[...,None];C=C*(1-w)+tone(np.clip(L*1.6+.12,0,1),[hx(c) for c in woodpal])*w
  C=C*(1-ink[...,None]*.75)+hx(pal[0])*.55*ink[...,None]*.75
  D=nd.distance_transform_edt(al<.5);sd=g(D,3.5);c0,c1=outline
  thin=ss(4.5,3,g(D,1));cr=ss(c0+1.5,c0-1.5,sd);dk=ss(c1+1.5,c1-1.5,sd)
  o=INK*(1-cr[...,None])+CREAM*cr[...,None];o=o*(1-thin[...,None])+INK*thin[...,None];o=o*(1-al[...,None])+C*al[...,None]
  save(o,np.maximum(dk,al),out);print(out,o.shape)
WP=['4a2a22','7a4630','b0744a','e0ab74']
def wIpe(rgb,al):
  t=np.asarray(Image.open('ipetrunk.png'));im=Image.open('ipecut.png');bb=im.getchannel('A').point(lambda v:255*(v>90)).getbbox()
  t=Image.fromarray(t).crop(bb).resize((al.shape[1]-120,al.shape[0]-120));t=np.pad(np.asarray(t).astype(np.float32)/255,60)
  pk=g(((rgb[...,0]-rgb[...,1])>.13).astype(np.float32),1.5);return np.clip(t*(1-pk*1.4),0,1)
def wPau(rgb,al):
  yy,xx=np.mgrid[:al.shape[0],:al.shape[1]];y=(yy-60)/(al.shape[0]-120);x=(xx-60)/(al.shape[1]-120)
  return g(((y>.655)&(x>.38)&(x<.655)).astype(np.float32),7)
PI=['6d1f5c','b23a86','e86bb0','f9a9d3','ffe3f0'];PP=['1f4a33','2f7a3f','6cb53a','a9d64f','e9f29a']
BI=['5a1a4c','d8468f','ff9fca','fff0dc'];BP=['5c1218','d63a1c','ff9a4a','fff0c8']
J={'ipeA':lambda:treat('ipecut.png',1400,PI,'ipeA.png',wIpe,WP,'A',sm=1.7,gam=1.0),
'pauA':lambda:treat('treecut.png',1400,PP,'pauA.png',wPau,['5a2018','9a3d26','d8764a','ffc08a'],'A',clean=1),
'ipeB':lambda:treat('ipecut.png',1330,BI,'ipeB.png',None,None,'B',(9,15),0,gam=1.25,sm=1.3),
'pauB':lambda:treat('treecut.png',1330,['1f3b2c','3f8a3f','a9d64f','fff3c4'],'pauB.png',None,None,'B',(9,15),0,clean=1),
'blos':lambda:treat('bloscut.png',700,['7d2468','c9418f','f27fbd','fdb4d8','ffeaf4'],'blos.png2.png',None,None,'A',(16,22),.18,.8),
'slice':lambda:treat('slicecut.png',560,['5c1218','a8281c','e2502a','ff9a5a','ffe0b0'],'slice2.png',None,None,'A',(16,22),.35,.8)}
for k in sys.argv[1:]: J[k]()
