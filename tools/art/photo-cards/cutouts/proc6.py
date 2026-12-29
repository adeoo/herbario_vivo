import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
exec(open('proc2.py').read().split("J={")[0])
def grad(L,P):
  A=np.array([hx(c) for c in P]);x=np.clip(L,0,1)*(len(P)-1);i=np.minimum(x.astype(int),len(P)-2);f=(x-i)[...,None];return A[i]*(1-f)+A[i+1]*f
def local(Y,al,s,amt):
  # even out light and shade so the dark half shows its detail too
  w=np.maximum(g(al,s),.03);m=g(Y*al,s)/w;v=np.sqrt(np.maximum(g(((Y-m)**2)*al,s)/w,1e-4))
  return Y*(1-amt)+np.clip(.5+(Y-m)/(v*4.4),0,1)*amt
def sharp(L,s,k): return L+(L-g(L,s))*k
SH=None
def treat3(n,W,pal,out,wood,wpal,keep,ev,clean=0,sc=2,bark=.8,k1=.35,k2=.9,ik=.7,bk=1.0,wr=(0,1)):
  rgb,al=load(n,W*sc,60*sc)
  if clean: al=ss(.38,.72,al);lab,k=nd.label(al>.3);sz=nd.sum(np.ones_like(al),lab,range(k+1));sz[0]=0;al*=(sz>400*sc*sc)[lab]
  rgb=rgb.astype(np.float32);al=al.astype(np.float32)
  Y=rgb@np.array([.35,.5,.15],np.float32);L=norm(Y,al);L=np.where(al>.5,L,.35)
  w=wood(rgb,al).astype(np.float32)
  Lc=local(L,al,45*sc,ev);Lc=sharp(sharp(Lc,5*sc,k1),1.3*sc,k2)
  C=grad(ss(-.05,1.05,Lc),pal)
  ph=np.clip(rgb*(np.clip(Lc,0,1.2)/np.maximum(Y,.06))[...,None]*.92,0,1)
  C=C*(1-keep)+ph*keep
  Lb=local(L,al*w+1e-3,22*sc,bark);Lb=sharp(sharp(Lb,4*sc,.5*bk),1.2*sc,bk);B=grad(ss(*wr,Lb),wpal)
  C=C*(1-w[...,None])+B*w[...,None]
  if SH:
    p=120;bb=Image.open(n).getchannel('A').point(lambda v:255*(v>90)).getbbox();S=np.pad(np.asarray(Image.open(SH).crop(bb).resize((al.shape[1]-2*p,al.shape[0]-2*p))).astype(np.float32)/255,p,mode='edge');C=C*(S*w+1-w)[...,None]
  # ink only in the real gaps between the clumps
  M=np.where(w>.5,Lb,Lc);d=g(M,1.2*sc)-g(M,4.5*sc);ink=ss(.10,.24,-d)*ss(.42,.18,g(M,1*sc))*al
  dk=(hx(pal[0])*.55)*(1-w[...,None])+hx(wpal[0])*.7*w[...,None]
  C=C*(1-ink[...,None]*ik)+dk*ink[...,None]*ik
  C=np.clip(C,0,1)
  D=nd.distance_transform_edt(al<.5)/sc;sd=g(D,3.5*sc);thin=ss(4.5,3,g(D,sc));cr=ss(20.8,19.2,sd);k=ss(26.8,25.2,sd)
  o=INK*(1-cr[...,None])+CREAM*cr[...,None];o=o*(1-thin[...,None])+INK*thin[...,None];o=o*(1-al[...,None])+C*al[...,None]
  save(o,np.maximum(k,al),out);print(out,o.shape)
WPI=['3a2019','6b3d2a','a5704a','dba878','f7dcb4']
def wIpe2(rgb,al):
  p=120;t=Image.open('ipetrunk.png');bb=Image.open('ipecut3.png').getchannel('A').point(lambda v:255*(v>90)).getbbox()
  t=np.pad(np.asarray(t.crop(bb).resize((al.shape[1]-2*p,al.shape[0]-2*p))).astype(np.float32)/255,p)
  pk=g((((rgb[...,0]-rgb[...,1])>.13)&((rgb[...,2]-rgb[...,1])>.04)).astype(np.float32),2);return np.clip(t*(1-pk*1.6),0,1)
def wPau2(rgb,al):
  p=120;yy,xx=np.mgrid[:al.shape[0],:al.shape[1]];y=(yy-p)/(al.shape[0]-2*p);x=(xx-p)/(al.shape[1]-2*p)
  return g(((y>.655)&(x>.38)&(x<.655)).astype(np.float32),14)

def wf(n,k=1):
  def f(rgb,al):
    p=120;bb=Image.open(n+'cut.png').getchannel('A').point(lambda v:255*(v>90)).getbbox();t=Image.open(n+'wood.png').crop(bb).resize((al.shape[1]-2*p,al.shape[0]-2*p))
    return np.pad(np.asarray(t).astype(np.float32)/255,p)*k
  return f
none=lambda rgb,al:al*0
PB=['4a1a14','8a3420','cc6a40','f2ab74','ffe0b8']
J={'isap':lambda:treat3('isapcut.png',860,['1c4630','2f8040','6cbc42','b4e05c','f4f8bb'],'isapC.png',none,WPI,.35,.35,1),
'psap':lambda:treat3('psapcut.png',520,['1a4430','2f7d38','74c03c','c3e758','f8f8b4'],'psapC.png',none,PB,.35,.3,1),
'ianc':lambda:treat3('ianc2cut.png',1000,['7a1a66','cc3c98','f56cb8','ffa6d6','ffe2f1'],'iancC.png',wf('ianc2'),WPI,.16,.35,bark=.6,k1=.35,k2=.6,ik=.65,bk=.6,wr=(-.2,1.1)),
'panc':lambda:treat3('panccut.png',1300,['163c2c','2b7038','62ad38','a9d64f','f1f6b0'],'pancC.png',wf('panc'),PB,.38,.4,1,bark=.6,bk=.6,wr=(-.1,1.1))}
SH={'ian3':'ian3shade.png','pan3':'pan3shade.png'}.get(sys.argv[1])
J['ian3']=lambda:treat3('ian3cut.png',1430,['7a1a66','cc3c98','f56cb8','ffa6d6','ffe2f1'],'iancC.png',wf('ian3'),WPI,.18,.4,bark=.45,k1=.3,k2=.55,ik=.6,bk=.45,wr=(-.4,1.0))
J['pan3']=lambda:treat3('pan3cut.png',1340,['163c2c','2b7038','62ad38','a9d64f','f1f6b0'],'pancC.png',wf('pan3'),PB,.38,.4,1,bark=.6,bk=.7,wr=(-.1,1.1))
YE=['d08a10','f6b810','ffcf1a','ffdf3a','fff3a0'];RD=['5a0812','9c1420','d3222c','ee4a3a','ff8a6a']
def red(rgb,al): return g(((rgb[...,0]>rgb[...,1]*1.75)&(al>.6)).astype(np.float32),2.5);PK=['5a1450','b8388c','f070b8','ffa6d6','ffe6f3']
def tw(rgb,al): return np.clip(g(((rgb.max(2)-rgb.min(2)<.24)&(rgb.mean(2)<.62)&(al>.5)).astype(np.float32),4)*1.8-.5,0,1)
PK=['8a1f74','d04aa4','f684c4','ffb4de','fff0f8']
J['f1']=lambda:treat3('f1cut.png',800,YE,'f1C.png',red,RD,.25,.25,k1=.3,k2=.5,ik=.3,bark=.3,bk=.2,wr=(-.2,1.2))
J['f2']=lambda:treat3('f2cut.png',960,YE,'f2C.png',red,RD,.25,.25,k1=.3,k2=.5,ik=.3,bark=.3,bk=.2,wr=(-.2,1.2))
J['br']=lambda:treat3('brcut.png',1750,PK,'brC.png',tw,WPI,.32,.45,k1=.3,k2=.6,ik=.4)
J[sys.argv[1]]()