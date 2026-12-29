import numpy as np,sys
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf,estimate_foreground_ml
def poly(S,ps,k=1,smooth=0):
  m=Image.new('L',S,0);d=ImageDraw.Draw(m)
  for p in ps:d.polygon([(x*k,y*k) for x,y in p],fill=255)
  a=np.asarray(m).astype(np.float32)/255;return nd.gaussian_filter(a,smooth) if smooth else a
def big(m):
  l,n=nd.label(m);s=nd.sum(np.ones(m.shape),l,range(n+1));s[0]=0;return l==s.argmax()
def save(n,rgb,a,w,sh):
  Image.fromarray((np.dstack([rgb,a]).clip(0,1)*255).astype('uint8'),'RGBA').save(n+'cut.png')
  for k,v in(('wood',w),('shade',sh)):Image.fromarray((v.clip(0,1)*255).astype('uint8')).save(n+k+'.png')
def under(a,dy,s): return nd.gaussian_filter(np.roll(a,dy,0),s)
def ipe():
  K=2;im=Image.open('lv/551951604.jpg').convert('RGB').crop((380,120,1600,1300));w0,h0=im.size;im=im.resize((w0*K,h0*K),3);I=np.asarray(im).astype(np.float32)/255;h,w=I.shape[:2]
  R,G,B=[nd.gaussian_filter(I[...,i],1.5) for i in range(3)];Y=I.mean(2)
  P=poly((w,h),[[(20,340),(60,270),(130,220),(180,185),(235,120),(290,55),(420,25),(530,5),(640,30),(760,40),(890,80),(1000,140),(1040,230),(1070,310),(1130,350),(1180,470),(1195,590),(1190,665),(1090,672),(1010,640),(930,600),(860,585),(780,600),(690,592),(600,612),(520,600),(420,590),(340,572),(290,500),(200,470),(100,460),(30,430)]],K)>.5
  pink=(R>G+.07)&(R>.33)&P
  sil=nd.binary_closing(nd.binary_opening(pink,iterations=1),iterations=26)&P;sil=big(nd.binary_opening(sil,iterations=5));rn=np.random.default_rng(3).standard_normal((h,w)).astype(np.float32);nz=nd.gaussian_filter(rn,22);nz/=nz.std();n2=nd.gaussian_filter(rn,8);nz=nz+.5*n2/n2.std();sil|=(nd.distance_transform_edt(P)+nz*20)>84;sil=nd.binary_fill_holes(big(sil&P))
  # trunk and the two big limbs, by hand; made thicker because the card shows it as an old giant
  T=poly((w,h),[[(520,560),(560,640),(574,690),(552,725),(553,800),(556,870),(530,930),(500,985),(486,1040),(498,1108),(540,1108),(538,1030),(556,985),(576,935),(590,895),(596,850),(592,790),(594,730),(622,680),(660,640),(720,642),(800,622),(900,606),(900,560)],[(470,560),(500,605),(530,650),(560,690),(585,650),(552,618),(530,590)]],K,2)
  T=nd.gaussian_filter(T,9);T=np.clip((T-.42)/.16,0,1);yq=np.mgrid[:h,:w][0];T=T*np.where(yq<700*K,np.clip((.60-nd.gaussian_filter(Y,1))/.12,0,1),1);T=T*nd.binary_dilation(big(T>.4),iterations=2)
  U=nd.binary_closing(np.pad(sil|(T>.4),50),iterations=26)[50:-50,50:-50]&(yq<648*K)&~(T>.3);wv=poly((w,h),[[(600,540),(612,588)]+[(x,606+7*np.sin(x/9.)+5*np.sin(x/4.)) for x in range(640,1000,6)]+[(1010,640),(1010,540)]],K)>.5;sil=nd.binary_fill_holes(big(sil|U|wv))
  dark=(Y<.42)&(R>=G-.01);palm=(wv&(Y>.3))|(poly((w,h),[[(150,170),(330,190),(400,250),(455,280),(470,420),(470,560),(330,600),(190,600),(150,420)]],K)>.5);dark&=~palm;ok=nd.binary_closing(pink,iterations=2)|dark
  bl=np.asarray(Image.open('ipecut3.png').convert('RGBA')).astype(np.float32)/255;S0=420
  ii=nd.uniform_filter((bl[...,3]>.98).astype(np.float32),S0);pk=nd.uniform_filter((bl[...,0]>bl[...,1]+.12).astype(np.float32),S0);py,px=np.unravel_index((ii*3+pk).argmax(),ii.shape)
  t=bl[py-S0//2:py+S0//2,px-S0//2:px+S0//2,:3];b=(t[...,2]>t[...,0]-.02)|(t[...,0]<t[...,1]+.1);b=nd.gaussian_filter(nd.binary_dilation(b,iterations=2).astype(np.float32),1)[...,None];t=t*(1-b)+np.roll(t,(130,90),(0,1))*b;t=np.vstack([np.hstack([t,t[:,::-1]]),np.hstack([t[::-1],t[::-1,::-1]])]);t=np.tile(t,(h//(2*S0)+1,w//(2*S0)+1,1))[:h,:w]
  t=(t-t.mean((0,1)))+I[pink].mean(0)*np.array([.9,.82,.9]);todo=~ok;src=ok&~palm&P&(Y<.93);src=src&(nd.uniform_filter(pink.astype(np.float32),25)>.45)
  for dy,dx in((60,-660),(-60,-820),(140,-520),(-160,-600),(200,-900),(-40,60),(60,-90),(120,140)):
    m=np.roll(src,(dy,dx),(0,1))&todo;t=np.where(m[...,None],np.roll(I,(dy,dx),(0,1))*.96,t);todo=todo&~m
  q=nd.gaussian_filter((sil&~ok).astype(np.float32),1)[...,None];C=I*(1-q)+t*q
  wood=nd.gaussian_filter((sil&dark&~pink&(nd.uniform_filter((dark&~pink).astype(np.float32),15)>.55)).astype(np.float32),1.5)
  F=estimate_foreground_ml(I.astype(float),T.astype(float)).astype(np.float32)
  H=1240*K;yy,xx=np.mgrid[:H,:w].astype(np.float32);Yo=np.interp(np.arange(H)/K,[0,640,1240],[0,640,1106]);ax=np.interp(Yo,[600,700,800,870,930,985,1040,1108],[585,585,574,580,566,535,512,518])*K
  k=nd.gaussian_filter1d(np.interp(np.arange(H)/K,[600,680,740,900,1100,1200,1240],[1.0,1.4,2.0,2.1,2.3,2.8,3.4]),45);ax=nd.gaussian_filter1d(ax,40);sx=ax[:,None]+(xx-ax[:,None])/k[:,None];sy=np.repeat(Yo[:,None]*K,w,1).astype(np.float32)
  rm=lambda a:nd.map_coordinates(a,[sy,sx],order=1,mode='constant')
  Ta=rm(T);TC=np.dstack([rm(F[...,i]) for i in range(3)]);pad=lambda a:np.pad(a,((0,H-h),(0,0))+((0,0),)*(a.ndim-2))
  sa=pad(nd.gaussian_filter(sil.astype(np.float32),1.5));C=pad(C);wood=pad(wood)
  a=np.maximum(sa,Ta);O=TC*(1-sa[...,None])+C*sa[...,None];Wd=Ta*(1-sa)+wood*sa
  save('ian3',O,a,Wd,1-.55*under(sa,50,30)*(1-sa))
def pau():
  im=Image.open('lv/658652986.jpg').convert('RGB');I=np.asarray(im).astype(np.float64)/255;h,w=I.shape[:2]
  L=[(272,0),(310,80),(345,135),(368,185),(366,400),(366,640),(370,830),(388,940),(394,1040),(397,1180),(398,1340),(516,1340),(518,1200),(520,1130),(530,1060),(560,1000),(600,890),(640,780),(670,680),(690,580),(698,470),(700,330),(725,260),(735,180),(755,130),(800,80),(845,0),(780,0),(740,60),(708,95),(690,60),(665,0),(605,0),(612,30),(650,120),(658,180),(650,270),(640,420),(640,520),(625,620),(600,720),(560,790),(535,895),(522,950),(500,930),(482,860),(478,790),(475,650),(478,520),(488,400),(490,250),(490,180),(505,100),(525,50),(550,0),(410,0),(415,20),(395,60),(385,92),(360,50),(330,0)]
  m=poly((w,h),[L],1.536)>.5;tri=np.full((h,w),.5);tri[nd.binary_erosion(m,iterations=9,border_value=1)]=1;tri[~nd.binary_dilation(m,iterations=13)]=0
  s=2;Ta=estimate_alpha_cf(I[::s,::s],tri[::s,::s]);Ta=np.asarray(Image.fromarray((Ta*255).astype('uint8')).resize((w,h),3)).astype(np.float64)/255;Ta=np.clip((Ta-.25)/.5,0,1);Ta*=big(Ta>.3)
  F=estimate_foreground_ml(I,Ta)
  c=Image.open('treecut.png').convert('RGBA');bb=c.getchannel('A').point(lambda v:255*(v>90)).getbbox();c=c.crop(bb);cw=1500;c=np.asarray(c.resize((cw,int(c.height*cw/c.width)),3)).astype(np.float32)/255
  H=1760;hv=1000;top=H-hv;yy,xx=np.mgrid[:H,:cw].astype(np.float32);kx=.70*(1+1.0*np.clip((yy-top)/hv-.62,0,1)**2*4);ky=hv/2048
  cx0=720;x0=cw*.45;sx=(xx-x0)/kx+cx0;sy=(yy-top)/ky;rm=lambda a:nd.map_coordinates(a.astype(np.float32),[sy,sx],order=1,mode='constant')
  ta=rm(Ta);TC=np.dstack([rm(F[...,i]) for i in range(3)])
  ch=int(c.shape[0]*.72);y,x=np.mgrid[:ch,:cw];ca=np.clip((c[:ch,:,3]-.38)/.34,0,1);lim=c.shape[0]*(.635+.035*np.sin(x/61.)+.02*np.sin(x/23.)+.01*np.sin(x/7.));ca=np.where((y>lim)&(x>cw*.36)&(x<cw*.64),0,ca);ca=nd.gaussian_filter(ca*nd.binary_dilation(big(ca>.4),iterations=2),.8)
  dy=330;A=np.zeros((H,cw),np.float32);A[dy:dy+ch]=ca;C=np.zeros((H,cw,3),np.float32);C[dy:dy+ch]=c[:ch,:,:3]
  # a second, smaller layer of the same crown behind, so the top is full and round like an old tree
  bs=.80;bw=int(cw*bs);bh=int(ch*bs);B4=np.dstack([c[:ch,:,:3],ca]);B4=np.asarray(Image.fromarray((B4[:,::-1]*255).clip(0,255).astype('uint8')).resize((bw,bh),3)).astype(np.float32)/255
  Ab=np.zeros((H,cw),np.float32);Cb=np.zeros((H,cw,3),np.float32);bx=150;Ab[10:10+bh,bx:bx+bw]=B4[...,3];Cb[10:10+bh,bx:bx+bw]=B4[...,:3]
  Cb*=(1-.62*under(A,-25,38))[...,None]
  O=TC*(1-A[...,None])+(Cb*(1-A[...,None])+C*A[...,None]) if 0 else np.where((A+Ab)[...,None]>0,0,TC)
  O=TC*(1-Ab[...,None])+Cb*Ab[...,None];O=O*(1-A[...,None])+C*A[...,None];cov=np.maximum(A,Ab)
  save('pan3',O,np.maximum(cov,ta),ta*(1-cov),1-.6*under(cov,60,34)*(1-cov))
{'ipe':ipe,'pau':pau}[sys.argv[1]]()
