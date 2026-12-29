exec(open('cut7.py').read().split("if __name__")[0])
from scipy.spatial import cKDTree
from skimage.segmentation import felzenszwalb
def rgba(n): return np.asarray(Image.open(n).convert('RGBA')).astype(np.float32)/255
def over(D,S,x,y,m=1.0,mir=False,rot=0,k=1.0):
  # lay picture S (float rgba) on D with its centre at x,y
  im=Image.fromarray((S*255).clip(0,255).astype('uint8'));im=im.crop(im.getchannel('A').getbbox())
  if mir:im=im.transpose(0)
  im=im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),3)
  if rot:im=im.rotate(rot,3,expand=True)
  q=np.asarray(im).astype(np.float32)/255;H,W=D.shape[:2];x0=int(x-q.shape[1]/2);y0=int(y-q.shape[0]/2);a=max(0,-x0);b=max(0,-y0);q=q[b:H-y0 if y0+q.shape[0]>H else None,a:W-x0 if x0+q.shape[1]>W else None];y0=max(0,y0);x0=max(0,x0)
  s=D[y0:y0+q.shape[0],x0:x0+q.shape[1]];A=q[...,3:];s[...,:3]=s[...,:3]*(1-A)+q[...,:3]*m*A;s[...,3:]=np.maximum(s[...,3:],A)
  return (slice(y0,y0+q.shape[0]),slice(x0,x0+q.shape[1])),A[...,0]
def bark(h,w,pts,ws,v0=0,sp=1.0):
  # real bark of the species wrapped along a curve
  B=np.asarray(Image.open('big/664476729.jpg').convert('RGB')).astype(np.float32)/255;p=np.array(pts,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];s=np.arange(0,t[-1],2);P=np.c_[nd.gaussian_filter1d(np.interp(s,t,p[:,0]),14,mode='nearest'),nd.gaussian_filter1d(np.interp(s,t,p[:,1]),14,mode='nearest')];wd=nd.gaussian_filter1d(np.interp(s,t,ws),14,mode='nearest')/2
  yy,xx=np.mgrid[:h,:w];dd,ii=cKDTree(P).query(np.c_[xx.ravel(),yy.ravel()],distance_upper_bound=wd.max()+8);ii=np.minimum(ii,len(P)-1).reshape(h,w);dd=dd.reshape(h,w);tn=np.gradient(P,axis=0);tn/=np.hypot(*tn.T)[:,None]
  sg=(xx-P[ii,0])*tn[ii,1]-(yy-P[ii,1])*tn[ii,0];r=np.clip(sg/wd[ii],-1,1);y=(v0+s[ii]*sp)%3600;y=np.where(y>1800,3600-y,y)+120;ax=np.interp(y,[120,600,1000,1400,2000],[752,790,795,800,800])
  rn=nd.gaussian_filter(np.random.default_rng(len(pts)).standard_normal((h,w)),5);rn/=rn.std();a=np.clip((wd[ii]*(1+.07*rn)-dd)/1.5+.5,0,1);C=np.dstack([nd.map_coordinates(B[...,i],[y,ax-r*112],order=1) for i in range(3)]);return np.dstack([np.where(a[...,None]>0,C*(1-.35*np.clip(r,0,1)**2)[...,None],0),a]).astype(np.float32)
def de0():
  b=(500,800,1400,2010);K=2;I=load(664476749,b,K);h,w=I.shape[:2]
  L=[[(555,955),(615,910),(630,860),(690,850),(760,870),(770,885),(750,930),(700,955),(620,985)],[(795,885),(830,855),(890,860),(960,910),(985,985),(960,970),(925,965),(880,975),(840,940)],[(605,1080),(610,1040),(660,1010),(680,980),(770,975),(840,1015),(820,1045),(700,1065),(650,1085)],[(865,1030),(900,1000),(990,985),(1060,1010),(1130,1060),(1148,1115),(1080,1120),(1010,1100),(950,1070),(890,1055)],[(535,1200),(570,1140),(660,1080),(760,1065),(830,1080),(855,1110),(810,1165),(720,1215),(620,1265),(560,1260),(535,1235),(560,1215)],[(900,1155),(940,1130),(1010,1130),(1100,1180),(1170,1240),(1212,1325),(1190,1350),(1100,1335),(1010,1300),(940,1250),(905,1200)],[(575,1705),(575,1620),(610,1520),(680,1430),(780,1380),(880,1375),(930,1400),(910,1450),(830,1530),(760,1580),(700,1670),(650,1680),(600,1680)],[(970,1395),(1010,1375),(1080,1390),(1140,1440),(1165,1500),(1150,1520),(1090,1510),(1040,1520),(1000,1460)],[(1020,1550),(1060,1510),(1120,1505),(1190,1540),(1250,1610),(1310,1690),(1345,1780),(1355,1855),(1320,1865),(1250,1820),(1190,1760),(1110,1680),(1050,1610)],[(785,1880),(780,1790),(810,1700),(860,1630),(930,1595),(990,1605),(1000,1630),(980,1700),(930,1780),(860,1840),(800,1885)],[(655,1800),(690,1730),(700,1660),(760,1580),(870,1540),(930,1535),(960,1560),(960,1600),(900,1605),(850,1640),(800,1710),(780,1790),(780,1840),(700,1840)],[(1025,1680),(1060,1675),(1110,1700),(1160,1760),(1205,1850),(1215,1930),(1190,1970),(1130,1930),(1090,1870),(1050,1800),(1025,1720)],[(870,1910),(880,1840),(930,1790),(985,1700),(1000,1720),(990,1800),(930,1880)]]
  m=np.zeros((h,w),bool)
  for p in L:m|=nd.binary_dilation(nd.binary_opening(P_(h,w,[p],b,K),iterations=2),iterations=4)
  R,Gr,B,Y=ch(I);m&=~nd.binary_opening((R>Gr+.05)&(Y>.4),iterations=3)
  kk=np.asarray(Image.open('b1/de0-k.png').crop((500-384,800-716,1400-384,2010-716)).resize((w,h),3)).astype(np.float32)/255;m&=kk>.4
  st=[(765,800),(785,880),(815,920),(845,980),(865,1060),(885,1130),(905,1220),(930,1310),(950,1400),(975,1480),(990,1560),(1003,1640),(1025,1685)];S=bark(h,w,[((x-b[0])*K,(y-b[1])*K) for x,y in st],np.linspace(34,13,len(st)),900,.6)
  pt=[[(770,870),(790,882)],[(840,1015),(862,1025),(870,1025)],[(850,1105),(880,1115),(905,1150)],[(920,1400),(950,1398),(975,1400)],[(955,1545),(985,1530),(1030,1555)],[(985,1610),(1003,1640)]]
  for p in pt:
    q=bark(h,w,[((x-b[0])*K,(y-b[1])*K) for x,y in p],[13]*len(p),300,.6);S[...,:3]=np.where((q[...,3:]>S[...,3:]),q[...,:3],S[...,:3]);S[...,3]=np.maximum(S[...,3],q[...,3])
  m=keep(nd.binary_opening(m,iterations=6),4000)&~nd.binary_dilation(nd.binary_opening((R>Gr+.02)&(Y>.33),iterations=2),iterations=4)|nd.binary_erosion(m,iterations=16);a=nd.gaussian_filter(keep(m,4000).astype(np.float32),2);F=estimate_foreground_ml(I.astype(float),a.astype(float)).astype(np.float32);sa=S[...,3]
  O=F*(1-sa[...,None])+S[...,:3]*sa[...,None];r=lambda q:q[::-1,::-1].copy();save('b1/de0',r(O),r(np.maximum(a,sa)),r(sa),np.ones((h,w)))
def crown():
  b=(340,190,1250,1190);K=2;I=load(348738137,b,K);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(560,310),(600,260),(650,280),(670,320),(650,360),(690,365),(725,380),(725,410),(700,440),(745,480),(770,500),(790,540),(800,470),(800,400),(800,360),(810,310),(800,270),(830,215),(870,215),(925,200),(900,250),(950,290),(900,310),(945,365),(960,410),(930,450),(935,520),(910,560),(915,610),(890,650),(960,650),(1000,660),(1010,690),(1040,700),(1010,740),(1010,790),(1030,840),(1080,835),(1130,790),(1160,770),(1180,850),(1235,855),(1170,880),(1100,900),(1060,960),(1010,985),(930,995),(880,980),(830,1010),(820,1040),(760,1035),(700,1000),(640,990),(620,1060),(590,1150),(530,1180),(495,1140),(500,1090),(410,1085),(430,1030),(430,960),(420,900),(360,890),(370,860),(410,850),(350,800),(360,770),(420,770),(480,750),(530,720),(570,760),(620,730),(680,720),(700,690),(700,620),(680,560),(610,500),(600,460),(590,440),(560,380)]],b,K)
  A=nd.binary_dilation(A,iterations=8);g=(Gr>B+.08)&(Y>.3);m=grab(I,A,nd.binary_erosion(g,iterations=2),nd.binary_opening((Y<.16)|(R>Gr+.12),iterations=2),4)
  m=holes(keep(nd.binary_opening(m,iterations=3),2500),900);a=nd.gaussian_filter(m.astype(np.float32),1.3);out('deA',I,a)
def de1():
  # crown from cut7's first pass, trunk and branches wrapped in the real bark
  b=(400,60,1160,1800);K=2;h,w=(b[3]-b[1])*K,(b[2]-b[0])*K
  C=rgba('b1/de1cut.png');W=np.asarray(Image.open('b1/de1wood.png')).astype(np.float32)/255;a=C[...,3]*(1-W)
  I=load(348740060,b,K);R,Gr,B,Y=ch(I);g=nd.binary_opening((Gr>B+.09)&(Y>.3),iterations=2);yy,xx=np.mgrid[:h,:w];top=yy<(330-b[1])*K;near=nd.binary_dilation(g,iterations=5);bad=((abs(R-Gr)<.035)|(Y<.3));a=a*np.where(top,near&~nd.binary_opening((Y<.27)|(B>Gr-.015),iterations=2),1);a[(yy>(400-b[1])*K)&(yy<(560-b[1])*K)&(xx>(1040-b[0])*K)&(xx<(1060-b[0])*K)]*=1;junk=P_(h,w,[[(1035,320),(1012,350),(1040,370),(1070,310)],[(985,735),(985,802),(1012,818),(1080,818),(1080,720)]],b,K);a[junk]=0
  U=P_(h,w,[[(826,175),(824,150),(840,128),(855,118),(870,128),(872,140),(865,155),(850,180),(828,200)],[(835,232),(835,215),(850,195),(880,185),(910,173),(912,180),(880,200),(850,215)],[(777,183),(790,177),(808,195),(828,215),(800,200)],[(760,243),(775,232),(790,218),(812,210),(830,222),(830,228),(800,232),(785,236)],[(838,255),(842,245),(858,234),(875,245),(888,255),(860,252)],[(848,275),(855,262),(870,252),(890,262),(912,273),(880,277),(855,281)],[(776,322),(780,295),(795,275),(820,258),(840,272),(838,282),(810,300)],[(780,135),(790,145),(815,165),(825,190),(805,165)]],b,K)
  zone=(xx>(745-b[0])*K)&(yy<(288-b[1])*K);a=np.where(zone,U,a);C=C.copy();C[...,:3]=np.where((zone&U)[...,None],I,C[...,:3]);m=keep(nd.binary_opening(a>.5,iterations=2),500);a=nd.gaussian_filter((m&(a>.4)).astype(np.float32),1.2)
  X=np.zeros((h,w,4),np.float32);f=lambda p:[((x-b[0])*K,(y-b[1])*K) for x,y in p]
  for p,ws in[([(757,960),(850,918),(905,880)],[20,13,8]),([(748,990),(680,900),(630,860)],[20,13,8]),([(757,960),(779,850),(792,790),(781,690),(806,600),(855,512),(890,480),(885,400),(850,280),(840,200)],[24,20,18,17,15,13,12,11,9,6]),([(750,975),(741,880),(747,780),(741,688),(716,618),(700,555),(655,500),(610,420),(570,300),(545,240)],[28,24,21,19,17,15,13,12,9,6]),([(735,1370),(738,1290),(745,1180),(748,1080),(750,990),(751,955)],[74,56,48,44,38,26])]:
    q=bark(h,w,f(p),ws,300+len(p)*70,1.0);X[...,:3]=np.where(q[...,3:]>.5,q[...,:3],X[...,:3]);X[...,3]=np.maximum(X[...,3],q[...,3])
  O=X[...,:3]*(1-a[...,None])+C[...,:3]*a[...,None];save('b1/de1',O,np.maximum(a,X[...,3]),X[...,3]*(1-a),1-.45*under(a,40,24)*(1-a))
def de2():
  H,W=2560,2300;D=np.zeros((H,W,4),np.float32);cx=1150
  A=rgba('b1/deAcut.png');b=(340,190);cl=[]
  R,Gr,Y=A[...,0],A[...,1],A[...,:3].mean(2);A[...,3]*=~nd.binary_dilation(nd.binary_opening((R>Gr+.05)&(Y>.35),iterations=6),iterations=6)
  def sub(ps):
    m=P_(*A.shape[:2],[ps],b,2);q=A.copy();q[...,3]*=nd.gaussian_filter(m.astype(np.float32),1);q[...,3]*=keep(q[...,3]>.4,3000);return q
  left=sub([(340,740),(430,755),(520,690),(560,745),(606,745),(606,1200),(400,1200),(410,1050),(430,1000),(420,900),(355,890)])
  top=sub([(540,190),(980,190),(980,420),(950,650),(880,760),(800,860),(745,900),(690,840),(620,800),(620,740),(690,690),(690,600)])
  mid=sub([(640,1050),(640,960),(740,880),(780,760),(860,740),(890,800),(860,900),(850,1050)])
  rt=sub([(840,1010),(850,930),(900,880),(1010,870),(1080,820),(1130,760),(1240,840),(1170,900),(1080,1000)])
  O=rgba('b1/de1cut.png');wd=np.asarray(Image.open('b1/de1wood.png'))/255.;yh=int((985-60)*2);O=O[:yh].copy();O[...,3]*=np.where(np.mgrid[:yh,:O.shape[1]][0]>1700,1-wd[:yh],1)
  S={'l':left,'t':top,'m':mid,'r':rt,'o':O}
  # the forked trunk: photographed trunk below, limbs wrapped in the same bark
  limbs=[([(1150,1760),(1010,1480),(800,1220),(520,1040),(330,960)],[190,130,95,62,30]),([(1150,1760),(1290,1450),(1520,1220),(1800,1050),(1980,980)],[190,130,95,62,30]),([(1150,1800),(1140,1400),(1180,1000),(1150,600),(1160,300)],[200,140,100,62,26]),([(1010,1480),(900,1000),(760,640),(700,420)],[105,78,48,22]),([(1290,1450),(1420,980),(1570,620),(1640,430)],[105,78,48,22])]
  back=[('o',620,860,.95,0,25),('o',1680,860,.95,1,-22),('t',1150,790,1.1,0,0),('l',420,1160,1.0,0,20),('l',1900,1140,1.0,1,-20),('t',800,700,1.0,1,18),('t',1500,700,1.0,0,-18),('l',930,480,.8,0,30),('l',1390,480,.8,1,-30),('m',1160,360,1.0,1,170),('m',1150,1130,1.5,0,0)]
  front=[('l',300,1010,.95,0,-8),('r',2010,980,1.0,0,10),('t',560,700,.95,0,28),('t',1760,700,.95,1,-28),('l',860,520,.9,0,35),('l',1460,500,.9,1,-35),('o',1150,640,.72,0,0),('m',640,1230,1.15,1,10),('r',1690,1250,.9,0,-6),('r',980,1060,.95,1,-8),('m',1370,1090,1.2,0,-5),('l',1120,840,.85,1,-12),('m',830,860,1.1,0,18),('r',1540,860,.85,0,-20),('m',1890,820,1.0,1,-15)]
  leaf=np.zeros((H,W),np.float32)
  def put(l,m):
    for k,x,y,s,mi,ro in l:
      z,a=over(D,S[k],x,y,m,mi,ro,s*.8);leaf[z]=np.maximum(leaf[z],a)
  put(back,.5);T=rgba('b1/deTcut.png');lay=np.zeros((H,W),np.float32)
  def wood(q):
    a=q[...,3:]*(1-leaf[...,None]*0);D[...,:3]=D[...,:3]*(1-a)+q[...,:3]*a;D[...,3]=np.maximum(D[...,3],q[...,3]);leaf[...]*=1-q[...,3];lay[...]=np.maximum(lay,q[...,3])
  for n,(p,ws) in enumerate(limbs[::-1]):wood(bark(H,W,p,ws,200+n*330,1.1))
  q=np.zeros_like(D);over(q,T,cx,2110,1.0,0,0,.50*900/ (T.shape[0]*.5));q[...,3]*=np.clip((np.mgrid[:H,:W][0]-1690)/70.,0,1);wood(q)
  l0=leaf.copy();put([f for f in front[:7]],.86);put(front[7:],1.0)
  w=lay*(1-leaf);sh=1-.5*under(leaf,60,40)*(leaf<.5);save('b1/de2',D[...,:3],D[...,3],w,sh)
def cl1():
  # whole leaves only: colour patches that lie mostly inside a round bush shape
  b=(0,0,1534,2000);I=load(598269922,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  J=nd.zoom(I,(.5,.5,1),order=1);seg=felzenszwalb(J,scale=60,sigma=.7,min_size=60);yy,xx=np.mgrid[:J.shape[0],:J.shape[1]]*2
  rad=((xx-740)/600.)**2+((yy-860)/510.)**2;c=J.reshape(-1,3);n=seg.max()+1;q=np.bincount(seg.ravel(),minlength=n);mu=np.stack([np.bincount(seg.ravel(),c[:,i],n)/q for i in range(3)],1);ins=np.bincount(seg.ravel(),(rad<1).ravel(),n)/q
  green=(mu[:,1]>mu[:,2]+.055)&(mu[:,1]>=mu[:,0]-.01)&(mu.mean(1)>.2);ok=(ins>.6)&green&(q<9000);core=rad<.62;zz=lambda p:P_(h,w,[p],b,1)[::2,::2]
  no=zz([(0,580),(170,580),(200,690),(260,765),(340,765),(400,790),(400,840),(250,850),(0,850)])|zz([(930,330),(1110,330),(1110,560),(1060,620),(1010,530),(960,440)]);core&=~no;ok[np.unique(seg[no])]&=(np.bincount(seg.ravel(),no.ravel(),n)/q)[np.unique(seg[no])]<.5
  m=ok[seg]|core;m=np.asarray(Image.fromarray(m).resize((w,h),0));m=nd.gaussian_filter(m.astype(np.float32),2)>.5
  m=big(nd.binary_opening(m,iterations=5));m=holes(m,2500)
  bad=((R>Gr-.005)|(Y<.2))&(rad.repeat(2,0).repeat(2,1)[:h,:w]>.2)&~((Y>.6)&(R<.99));bad=nd.binary_opening(bad,iterations=1);I=np.where(nd.gaussian_filter(bad.astype(np.float32),1)[...,None]>.5,np.array([.12,.2,.08],np.float32)+Y[...,None]*np.array([.2,.3,.15],np.float32),I).astype(np.float32)
  out('cl1',I,nd.gaussian_filter(m.astype(np.float32),1.1))
def cl2():
  b=(0,300,1536,2000);I=load(618187146,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I);yy=np.mgrid[:h,:w][0]+b[1]
  k=np.asarray(Image.open('b1/cl2-k.png').crop(b)).astype(np.float32)/255
  T=P_(h,w,[[(640,1500),(700,1620),(670,1720),(612,1770),(625,1840),(660,1872),(700,1850),(760,1850),(800,1790),(880,1765),(925,1730),(925,1640),(890,1600),(890,1540),(900,1500),(880,1450),(700,1450)]],b,1)
  low=(yy>1650)|((yy>1585)&(Gr<R+.015));stone=((R>Gr-.01)&(Y>.42))|(Y>.6);a=np.clip((k-.3)/.45,0,1)*(~low);a*=~nd.binary_opening((yy>1480)&stone,iterations=2);a=a*nd.binary_dilation(big(a>.5),iterations=2)
  t=nd.gaussian_filter((T&~nd.binary_opening(stone,iterations=3)).astype(np.float32),1.2);wd=t*(1-np.clip((Gr-R)*14,0,1)*a);wd=wd*np.clip((yy-1470)/90.,0,1)*(1-np.clip((Gr-R-.015)*30,0,1)*(yy<1560));out('cl2',I,np.maximum(a,t),wd)
if __name__=='__main__':globals()[sys.argv[1]]()
