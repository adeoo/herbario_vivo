# batch 2 cut-outs: sibipiruna, quaresmeira, primavera, jeriva, guaimbe.   cut9.py <name>
exec(open('cut8.py').read().split("def de0")[0])
import os
def mask(n,b=None):
  k=Image.open(f'b1/{n}-k.png').convert('L');return np.asarray(k.crop(b) if b else k).astype(np.float32)/255
SRC={'si':('sibbark',[1500,2040],[850,830],[230,270]),'qu':('547661513',[20,1050],[985,1000],[480,430]),'pr':('524331184',[1430,1950],[300,270],[80,105]),'je':('286282230',[1230,2030],[752,786],[96,130]),'jb':('476801753',[1130,1880],[715,717],[32,34]),'gu':('346394947',[800,900,1000,1100,1200,1300],[1030,1010,975,925,868,845],[54,54,60,60,48,42])}
_C={}
def wrap(h,w,pts,ws,src,v0=0,sp=None,dark=.4):
  # real bark of the plant wrapped along a curve
  f,ys,xs,hs=SRC[src];B=_C.setdefault(f,np.asarray(Image.open(f'big/{f}.jpg').convert('RGB')).astype(np.float32)/255);p=np.array(pts,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];s=np.arange(0,t[-1],2);sm=lambda q:nd.gaussian_filter1d(np.interp(s,t,q),14,mode='nearest');P=np.c_[sm(p[:,0]),sm(p[:,1])];wd=sm(np.array(ws,float))/2
  sp=sp or hs[0]*2/max(np.mean(ws),1);x0,y0=np.maximum((P-wd.max()-10).min(0),0).astype(int);x1,y1=np.minimum((P+wd.max()+10).max(0),[w,h]).astype(int);yy,xx=np.mgrid[y0:y1,x0:x1];S=yy.shape
  dd,ii=cKDTree(P).query(np.c_[xx.ravel(),yy.ravel()],distance_upper_bound=wd.max()+8);ii=np.minimum(ii,len(P)-1).reshape(S);dd=dd.reshape(S);tn=np.gradient(P,axis=0);tn/=np.hypot(*tn.T)[:,None]
  sg=(xx-P[ii,0])*tn[ii,1]-(yy-P[ii,1])*tn[ii,0];r=np.clip(sg/wd[ii],-1,1);L=ys[-1]-ys[0];al=np.where((ii==0)|(ii>=len(P)-1),(xx-P[ii,0])*tn[ii,0]+(yy-P[ii,1])*tn[ii,1],0);y=(v0+2*L+(s[-1]-s[ii]-al)*sp)%(2*L);y=ys[-1]-np.where(y>L,2*L-y,y);ax=np.interp(y,ys,xs);hw=np.interp(y,ys,hs)
  rn=nd.gaussian_filter(np.random.default_rng(len(pts)+int(v0)).standard_normal(S),5);rn/=rn.std();a=np.clip((wd[ii]*(1+.05*rn)-dd)/1.5+.5,0,1);C=np.dstack([nd.map_coordinates(B[...,i],[y,ax-r*hw],order=1) for i in range(3)]);O=np.zeros((h,w,4),np.float32);O[y0:y1,x0:x1]=np.dstack([np.where(a[...,None]>0,C*(1-dark*np.clip(r,0,1)**2)[...,None],0),a]);return O
def lay(D,q):
  a=q[...,3:];D[...,:3]=D[...,:3]*(1-a)+q[...,:3]*a;D[...,3]=np.maximum(D[...,3],q[...,3])
def sil(m,k,seed=3,s1=9,s2=4):
  # ragged edge along a hand-drawn line
  rn=np.random.default_rng(seed).standard_normal(m.shape);n=nd.gaussian_filter(rn,s1);n/=n.std();q=nd.gaussian_filter(rn,s2);q/=q.std();p=np.pad(m,1);return big((nd.distance_transform_edt(p)[1:-1,1:-1]+(n+.7*q)*k*.5>k)&m)
def fin(n,D,wood=None,sh=None,flow=None):
  z=D[...,3]*0;save('b1/'+n,D[...,:3],D[...,3],z if wood is None else wood,z+1 if sh is None else sh)
  if flow is not None:Image.fromarray((flow.clip(0,1)*255).astype('uint8')).save(f'b1/{n}flow.png')
def pinkm(I): return ((I[...,0]>I[...,1]+.09)&(I[...,2]>I[...,1]+.06))
def yelm(I): return (I[...,0]>I[...,2]+.25)&(I[...,0]>I[...,1]*1.02)&(I[...,0]>.38)
def soft(m,s=1.2): return np.clip(nd.gaussian_filter(m.astype(np.float32),s)*1.6-.25,0,1)
def fg(I,a): return estimate_foreground_ml(I.astype(float),a.astype(float)).astype(np.float32)
def raw(n,lo=.3): 
  I=np.asarray(Image.open(f'b1/{n}.png').convert('RGB')).astype(np.float32)/255;a=np.clip((mask(n)-lo)/.45,0,1);a*=nd.binary_dilation(keep(a>.4,1500),iterations=2);return I,a
# ---- sibipiruna
def si0():
  I,a=raw('si0');h,w=a.shape;a=a*nd.binary_dilation(big(a>.35),iterations=2);D=np.zeros((h+260,w,4),np.float32)
  S=wrap(h+260,w,[(930,1350),(965,1700),(1000,1980),(1005,2380)],[22,40,50,60],'si');lay(D,S);q=np.dstack([fg(I,a),a]);A=a[...,None];D[:h,:,:3]=D[:h,:,:3]*(1-A)+q[...,:3]*A;D[:h,:,3]=np.maximum(D[:h,:,3],a);w_=S[...,3].copy();w_[:h]*=1-a;fin('si0',D,w_)
def sibcrown():
  b=(0,700,1152,2048);I=load('sib',b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(60,1590),(50,1540),(90,1480),(60,1400),(100,1290),(95,1235),(150,1235),(200,1175),(180,1100),(145,1040),(175,900),(230,855),(240,790),(320,765),(380,745),(480,740),(560,735),(700,735),(770,715),(830,750),(900,765),(1000,780),(1090,810),(1140,860),(1140,1040),(1060,1130),(970,1180),(1000,1250),(1040,1320),(990,1420),(1000,1500),(960,1590),(860,1640),(800,1740),(780,1890),(660,1890),(640,1760),(560,1850),(480,1850),(420,1810),(330,1790),(340,1720),(230,1730),(200,1670),(150,1640),(130,1610)]],b,1)
  tr=P_(h,w,[[(655,1690),(790,1690),(785,1900),(655,1900)]],b,1)
  m=sil(A,10,5)|(tr&A);sky=((B>R+.03)&(B>Gr-.02)&(Y>.42))|((Y>.72)&(B>R-.06));m=m&~nd.binary_opening(sky,structure=np.ones((2,2)));m=holes(m,260);m=big(nd.binary_opening(m,iterations=1))
  bad=nd.gaussian_filter((sky&m).astype(np.float32),1)[...,None]>.25;I=np.where(bad,np.array([.2,.3,.14],np.float32)+.12*Y[...,None],I).astype(np.float32);return I,m,b
def si1():
  # street tree: photographed crown and forks, the lower trunk continues in the plant's own bark
  I,m,b=sibcrown();h,w=m.shape;H,W=1440,1300;D=np.zeros((H,W,4),np.float32);R,Gr,B,Y=ch(I);o=70
  lay(D,wrap(H,W,[(778,1540),(784,1390),(788,1280),(792,1180),(792,1050)],[170,112,98,94,90],'si'));wd=D[...,3].copy()
  a=nd.gaussian_filter(m.astype(np.float32),.9);yy,xx=np.mgrid[:h,:w];a*=np.clip((1185-yy)/30.,0,1);F=fg(I,a);lf=piece(F,a,[(60,1240),(300,1230),(560,1300),(660,1420),(640,1640),(520,1760),(330,1720),(150,1620),(60,1500)],b)
  fl=np.zeros((H,W));over(D,lf,1010,770,.82,1,0,.72);over(D,lf,1030,560,.7,1,-10,.8)
  w0=np.zeros((H,W),np.float32);pr=P_(h,w,[[(610,1380),(655,1370),(690,1470),(700,1390),(760,1390),(800,1500),(770,1640),(790,1690),(785,1900),(655,1900),(655,1690),(680,1540)]],b,1);w0[:h,o:o+w]=soft(pr&(Gr<R+.02)&m,2)
  q=np.zeros((H,W,4),np.float32);q[:h,o:o+w]=np.dstack([F,a]);fl[:h,o:o+w]=soft(yelm(I)&m&(yy<560));lay(D,q);wd=np.maximum(wd*(1-q[...,3]),w0);low=q[...,3]*(1-w0);fin('si1',D,wd,1-.45*under(low,45,26)*(1-low),fl)
def piece(I,a,A,b,K=1):
  h,w=a.shape;m=sil(P_(h,w,[A],b,K),20,3,14,6);return np.dstack([I,a*nd.gaussian_filter(m.astype(np.float32),1)])
def si2():
  J=np.asarray(Image.open('big/209435305.jpg').convert('RGB')).astype(np.float32)/255;J=np.clip(J,0,1)**.9;R,Gr,B,Y=ch(J);h,w=Y.shape;s=nd.binary_opening((B>R+.05)&(B>Gr-.02),iterations=1);m=holes(~s,200);m=keep(nd.binary_opening(m,iterations=1),3000);a=nd.gaussian_filter(m.astype(np.float32),1);F=fg(J,a)
  z=(0,0);dome=piece(F,a,[(0,120),(1180,120),(1640,330),(1860,560),(1860,900),(1700,1010),(1500,980),(1200,1060),(900,1150),(500,1130),(200,1000),(0,900)],z);low=piece(F,a,[(380,560),(900,420),(1500,560),(1900,820),(1830,1080),(1300,1120),(900,1100),(500,1050)],z);gr=piece(F,a,[(20,560),(300,480),(560,600),(700,720),(640,900),(420,930),(150,900)],z)
  I2,m2,b=sibcrown();a2=nd.gaussian_filter(m2.astype(np.float32),.9);F2=fg(I2,a2);lf=piece(F2,a2,[(60,1240),(300,1230),(560,1300),(680,1420),(700,1700),(520,1760),(330,1720),(150,1620),(60,1500)],b);lr=piece(F2,a2,[(500,1210),(700,1160),(960,1180),(1050,1310),(960,1390),(700,1360),(600,1320)],b)
  H,W=2500,2300;D=np.zeros((H,W,4),np.float32);leaf=np.zeros((H,W),np.float32);wd=np.zeros((H,W),np.float32)
  def put(P,x,y,k,mi=0,ro=0,m=1.):
    q,al=over(D,P,x,y,m,mi,ro,k);leaf[q]=np.maximum(leaf[q],al)
  put(dome,900,800,.80,1,4,.62);put(dome,1400,800,.80,0,-4,.62);put(lf,600,1240,.95,0,0,.55);put(lf,1700,1240,.95,1,0,.55);put(lr,1150,1150,1.5,0,0,.5)
  for p,ws,v in[([(1150,2000),(980,1650),(700,1350),(420,1150)],[190,120,84,40],100),([(1150,2000),(1330,1640),(1620,1350),(1900,1150)],[190,120,84,40],500),([(1150,2050),(1130,1500),(1080,1050),(1000,700)],[200,130,90,40],900),([(1230,1800),(1300,1350),(1400,1000)],[130,90,44],300),([(1150,2580),(1150,2350),(1150,2150),(1150,1900)],[330,222,192,180],0)]:
    q=wrap(H,W,p,ws,'si',v);lay(D,q);leaf*=1-q[...,3];wd=np.maximum(wd,q[...,3])
  put(lf,460,1320,1.0,0,-6,.9);put(lf,1840,1320,1.0,1,6,.9);put(lr,860,1330,1.1,0,6,.9);put(lr,1480,1330,1.1,1,-6,.9);put(low,760,960,.80,1,8,.95);put(low,1550,960,.80,0,-8,.95);put(dome,880,690,.84,1,3,1);put(dome,1440,700,.84,0,-3,1);put(low,1150,560,.62,0,-14,1);put(low,1150,1040,.80,0,-14,1);put(gr,500,1130,.9,0,0,1);put(gr,1800,1130,.9,1,0,1)
  fl=soft(yelm(D[...,:3])&(leaf>.5));fin('si2',D,wd*(1-leaf),1-.55*under(leaf,60,40)*(leaf<.5),fl)
# ---- quaresmeira
def leafcut(I,ps,K=1): 
  h,w=I.shape[:2];m=nd.gaussian_filter((nd.distance_transform_edt(poly((w,h),[ps],K)>.5)>4.5).astype(np.float32),1);y,x=np.where(m>.3);s=(slice(y.min(),y.max()+1),slice(x.min(),x.max()+1));return np.dstack([I,m])[s]
def qu0():
  I=np.asarray(Image.open('big/351380558.jpg').convert('RGB')).astype(np.float32)/255
  c=np.zeros(I.shape[:2],'uint8');d_=Image.fromarray(c);dd=ImageDraw.Draw(d_)
  for x,y,r in[(820,795,62),(760,935,58),(728,1080,56),(800,880,34),(838,1000,40)]:dd.ellipse((x-r,y-r,x+r,y+r),fill=255)
  I=cv2.inpaint((I*255).astype('uint8'),np.asarray(d_),9,cv2.INPAINT_TELEA).astype(np.float32)/255
  A=leafcut(I,[(810,204),(850,225),(890,290),(925,390),(948,520),(950,640),(948,780),(930,890),(895,960),(862,998),(810,975),(765,905),(722,820),(700,680),(702,560),(718,440),(750,330),(785,240)])
  B=leafcut(I,[(565,1300),(610,1240),(700,1200),(800,1182),(860,1200),(920,1250),(1000,1330),(1070,1420),(1130,1500),(1190,1580),(1260,1640),(1302,1700),(1290,1735),(1210,1742),(1100,1725),(960,1690),(850,1650),(740,1600),(650,1545),(600,1480),(575,1400)])
  C=leafcut(I,[(352,1210),(380,1150),(440,1100),(520,1070),(610,1060),(680,1075),(740,1110),(745,1130),(680,1165),(590,1200),(500,1222),(410,1230)])
  E=leafcut(I,[(12,1440),(60,1360),(130,1290),(210,1245),(290,1240),(270,1290),(200,1340),(120,1390),(60,1420)])
  H,W=1700,1500;D=np.zeros((H,W,4),np.float32);cx=750;leafa=np.zeros((H,W),np.float32)
  def put(P,ang,x,y,L,mi=0,m=1.):  # base of the leaf at x,y ; ang = direction it points, 0 = up, + = right
    im=P;h,w=im.shape[:2];src={id(A):(0,'b'),id(B):(125,'tl'),id(C):(70,'l'),id(E):(-122,'r')}[id(P)][0]
    if mi:im=im[:,::-1];src=-src
    k=L/max(h,w);r=ang-src;rad=np.deg2rad(ang);l=L*.5*(1.0 if P is A else 1.12 if P is B else 1.0);q,al=over(D,im.copy(),x+np.sin(rad)*l,y-np.cos(rad)*l,m,0,-r,k);leafa[q]=np.maximum(leafa[q],al)
  st=wrap(H,W,[(cx,1760),(cx-10,1300),(cx+8,900),(cx,560),(cx,430)],[50,38,30,24,16],'qu',0)
  put(A,-36,cx,600,430,0,.72);put(A,40,cx,590,410,1,.72);lay(D,st);leafa*=1-st[...,3];w0=st[...,3].copy()
  for dx,y in((-90,1120),(95,1150)):
    t=wrap(H,W,[(cx,y+45),(cx+dx,y-5)],[24,16],'qu',0);lay(D,t);w0=np.maximum(w0,t[...,3])
  put(B,-66,cx-40,1130,540,1);put(B,72,cx+40,1165,590);put(C,-50,cx,880,460,1);put(C,58,cx,900,420);put(A,-62,cx,730,380);put(A,56,cx,740,420,1);put(A,3,cx,590,480);put(E,-26,cx,500,230,1);put(E,34,cx,500,250);fin('qu0',D,w0*(1-leafa))
def qupic():
  I,a=raw('qu1');h,w=a.shape;R,Gr,B,Y=ch(I);yy,xx=np.mgrid[:h,:w];bad=nd.binary_opening(((Y>.62)&(abs(R-Gr)<.08)&(yy>900))|((B>R+.03)&(B>Gr+.02)&(R<Gr+.02)&(Y>.6)),iterations=1);a=a*(1-nd.binary_dilation(bad,iterations=1));a[(yy>1450)&(xx<560)]=0;a=np.where((yy>1140)&(yy<1360)&(xx>540)&(xx<720)&(Gr>R-.03)&(Y>.3),0,a);return I,a
def clump():
  Ic,ac=raw('quF');cl=np.dstack([Ic,ac*nd.binary_dilation(big(ac>.4),iterations=2)*pinkm(Ic)])
  cl[...,3]=nd.gaussian_filter(big(nd.binary_closing(cl[...,3]>.4,iterations=6)).astype(np.float32),1)*np.clip(ac*2,0,1)
  return cl
def qu1():
  I,a=qupic();h,w=a.shape;H=h;X=np.zeros((H,w,4),np.float32);f=lambda l:l
  low=np.mgrid[:h,:w][0]>1320;T=poly((w,h),[[(690,1290),(740,1290),(790,1310),(830,1290),(860,1290),(840,1400),(845,1500),(0,0),(0,0)][:7]+[(770,1500),(775,1440),(700,1370)]])
  for p,ws,v in[([(872,1850),(846,1680),(815,1550),(800,1440)],[120,78,66,60],0),([(800,1460),(730,1370),(690,1250),(640,1100)],[56,46,38,20],300),([(800,1460),(800,1320),(870,1180),(1000,1020)],[56,46,38,20],600)]:lay(X,wrap(H,w,p,ws,'qu',v))
  wd=X[...,3].copy();q=np.zeros((H,w,4),np.float32);a2=a.copy();cutm=nd.binary_dilation(X[:h,:,3]>.4,iterations=22)&low[:h];lf=(I[...,1]>I[...,0]+.015)|pinkm(I);a2=np.where((np.mgrid[:h,:w][0]>1400)&(np.mgrid[:h,:w][1]<900)&(np.mgrid[:h,:w][1]>700),0,a2);a2*=nd.binary_dilation(keep(a2>.4,2500),iterations=1);q[:h]=np.dstack([fg(I,a2),a2]);fl=np.zeros((H,w));fl[:h]=soft(pinkm(I)&(a2>.4),1.5);D=X;zz=piece(np.clip(fg(I,a),0,1),a*(np.mgrid[:h,:w][0]<1400),[(0,560),(200,500),(520,560),(640,760),(600,1100),(560,1330),(300,1340),(60,1330),(0,1150)],(0,0));q0=np.zeros_like(q);z,_=over(q0,zz,1190,1010,.92,1,0,.8);fl=np.maximum(fl,soft(pinkm(q0)&(q0[...,3]>.4),1.5));qa=q[...,3:];q=np.dstack([q0[...,:3]*(1-qa)+q[...,:3]*qa,np.maximum(q0[...,3],q[...,3])]);
  cl=clump()
  for x,y,k,mi,ro in[(330,300,.17,0,10),(640,520,.18,1,-8),(980,360,.17,0,5),(240,800,.17,1,0),(820,860,.18,0,-15),(1240,640,.17,1,12),(1090,1040,.16,0,0),(480,1100,.17,0,8)]:
    z,al=over(q,cl,x,y,1.,mi,ro,k);fl[z]=np.maximum(fl[z],al)
  lay(D,q);D[...,3]=np.maximum(q[...,3],wd);fin('qu1',D,wd*(1-q[...,3]),1-.45*under(q[...,3],40,24)*(1-q[...,3]),fl)
def qu2():
  I,a=qupic();a=a*(np.mgrid[:a.shape[0],:a.shape[1]][0]<1400);F=fg(I,a);z=(0,0)
  top=piece(F,a,[(40,420),(120,160),(330,240),(600,130),(860,160),(1000,300),(1120,320),(1150,560),(1050,760),(800,840),(500,860),(200,830),(20,700)],z);lft=piece(F,a,[(0,560),(200,500),(520,560),(640,760),(600,1100),(560,1330),(300,1340),(60,1330),(0,1150)],z);mid=piece(F,a,[(400,600),(700,560),(960,640),(1100,820),(1000,1060),(850,1260),(660,1240),(500,1080)],z)
  cl=clump()
  H,W=2560,2300;D=np.zeros((H,W,4),np.float32);leaf=np.zeros((H,W),np.float32);wd=np.zeros((H,W),np.float32)
  def put(P,x,y,k,mi=0,ro=0,m=1.):
    q,al=over(D,P,x,y,m,mi,ro,k);leaf[q]=np.maximum(leaf[q],al)
  for l in[(top,700,720,1.1,1,8),(top,1600,740,1.1,0,-8),(lft,420,1180,1.0,0,0),(lft,1890,1200,1.0,1,0),(mid,1150,1050,1.6,0,0),(top,1150,560,1.1,0,0)]:put(*l,.5)
  for p,ws,v in[([(1150,1980),(960,1640),(700,1360),(400,1160)],[190,120,80,36],100),([(1150,1980),(1350,1620),(1640,1340),(1930,1160)],[190,120,80,36],500),([(1150,2050),(1160,1500),(1100,1000),(1120,650)],[200,120,80,34],900),([(990,1690),(880,1300),(800,950)],[104,70,34],300),([(1160,2640),(1160,2400),(1140,2200),(1150,1950)],[370,250,200,184],0)]:
    q=wrap(H,W,p,ws,'qu',v);lay(D,q);leaf*=1-q[...,3];wd=np.maximum(wd,q[...,3])
  for l in[(lft,340,1250,.92,0,-4,.92),(lft,1960,1260,.92,1,4,.92),(mid,780,1400,.95,1,0,.9),(mid,1540,1400,.95,0,0,.9),(top,560,840,.88,0,16,.96),(top,1760,860,.88,1,-16,.96),(mid,1150,1220,1.0,0,0,1),(top,1150,430,.98,0,0,1),(mid,850,900,1,0,10,1),(mid,1460,900,1,1,-10,1)]:put(*l)
  rn=np.random.default_rng(8)
  for x,y,k in[(330,1010,.26),(640,640,.25),(980,330,.26),(1330,430,.24),(1650,640,.27),(1990,1030,.25),(1130,790,.27),(820,1040,.23),(1480,1080,.25),(480,1400,.24),(1830,1420,.25),(1120,1300,.22)]:put(cl,x,y,k*1.05,int(rn.random()>.5),rn.uniform(-25,25),.95)
  fin('qu2',D,wd*(1-leaf),1-.5*under(leaf,60,40)*(leaf<.5),soft(pinkm(D[...,:3])&(leaf>.5),1.5))

# ---- primavera
def pr0():
  I,a=raw('pr0');h,w=a.shape;a*=nd.binary_dilation(big(a>.3),iterations=2);q=np.dstack([fg(I,a),a]);q=np.rot90(q,1).copy();h,w=q.shape[:2];H=h+240;D=np.zeros((H,w,4),np.float32);ys=np.where(q[-60:,:,3].max(0)>.5)[0];x=int(ys.mean());print('stem x',x,w,h)
  g=wrap(H,w,[(x,2060),(785,1500),(828,950),(815,800),(790,560),(840,420)],[26,24,20,18,14,9],'pr');g[...,:3]=np.array([.42,.52,.24])*(.6+g[...,:3].mean(2,keepdims=True));lay(D,g)
  S=wrap(H,w,[(x,h-120),(x+4,h+60),(x+2,H+60)],[26,30,40],'pr');lay(D,S);Q=np.zeros_like(D);Q[:h]=q;ws=S[...,3]*(1-Q[...,3]);lay(D,Q);fin('pr0',D,ws)
def prmass():
  I=np.asarray(Image.open('big/253987457.jpg').convert('RGB')).astype(np.float32)/255;h,w=I.shape[:2];R,Gr,B,Y=ch(I);sky=((B>R+.02)&(Y>.5))|((Y>.8)&(Gr>R-.08));m=holes(~nd.binary_opening(sky,iterations=1),200);m&=~((Y>.5)&(abs(R-Gr)<.05));m=keep(nd.binary_opening(m,iterations=1),1500)
  hot=np.clip((R-B)*3-.1,0,1)[...,None]*pinkm(I)[...,None];J=I.copy();J[...,2]=np.maximum(J[...,2],J[...,0]*.80*hot[...,0]+J[...,2]*(1-hot[...,0]));return J,nd.gaussian_filter(m.astype(np.float32),.9)
def prpieces():
  I,a=prmass();z=(0,0);p=lambda l:piece(I,a,l,z)
  return p([(20,480),(160,290),(330,180),(560,110),(760,40),(960,20),(1190,60),(1190,420),(1000,560),(980,900),(860,960),(560,900),(330,960),(60,860),(0,700)]),p([(0,700),(200,640),(480,600),(760,680),(980,700),(1000,900),(900,1050),(780,1290),(560,1300),(400,1260),(200,1260),(20,1300),(0,1000)]),p([(330,600),(560,480),(800,480),(1000,600),(1000,900),(860,1050),(620,1100),(400,1000)])
def prstems():
  # the real stems of one plant (77145177), every one with its own bend, thickness and bark
  I=np.asarray(Image.open('big/77145177.jpg').convert('RGB')).astype(np.float32)/255;b=(560,1080,1240,1790);I=I[b[1]:b[3],b[0]:b[2]];h,w=I.shape[:2];yy,xx=np.mgrid[:h,:w];m=np.zeros((h,w),bool)
  for p,ws in[([(612,1255),(640,1360),(680,1430),(735,1500),(790,1570),(815,1650),(832,1750)],[24,28,28,30,34,40,46]),([(655,1275),(700,1320),(760,1400),(790,1470),(800,1560)],[26,28,30,30,24]),
    ([(590,1105),(660,1160),(720,1210),(780,1260),(828,1310),(842,1400),(840,1500),(885,1560),(890,1650),(870,1740)],[26,34,38,44,60,48,46,50,56,60]),([(860,1150),(860,1300),(866,1480)],[20,20,18]),([(925,1090),(945,1170),(955,1290),(985,1420),(985,1530),(965,1620),(945,1700)],[20,22,22,24,26,30,34]),
    ([(800,1150),(870,1230),(930,1285),(1010,1330),(1035,1420),(1012,1510),(960,1590),(930,1680),(870,1760)],[34,40,46,44,42,50,60,60,50]),([(1112,1300),(1105,1420),(1075,1510),(1020,1590),(980,1660),(955,1750)],[24,28,36,42,34,30]),([(885,1412),(935,1440),(955,1490),(960,1560)],[26,36,36,40]),([(1098,1350),(1062,1440),(1072,1500)],[14,16,16]),([(870,1755),(950,1735)],[70,60])]:
    p=np.array(p,float)-[b[0],b[1]];t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];q=np.arange(0,t[-1],2);P=np.c_[np.interp(q,t,p[:,0]),np.interp(q,t,p[:,1])];wq=nd.gaussian_filter1d(np.interp(q,t,ws),8,mode='nearest')/2+1;P=np.c_[nd.gaussian_filter1d(P[:,0],7,mode='nearest'),nd.gaussian_filter1d(P[:,1],7,mode='nearest')];d,i=cKDTree(P).query(np.c_[xx.ravel(),yy.ravel()]);m|=(d<wq[i]).reshape(h,w)
  R,Gr,B,Y=ch(I);m&=~nd.binary_opening(Y>.66,iterations=3);m=big(holes(nd.gaussian_filter(m.astype(np.float32),2)>.5,60));g=nd.gaussian_filter(((Gr>R*1.0)).astype(np.float32),2)[...,None];I=I*(1-g)+g*(Y[...,None]*np.array([1.12,.98,.72],np.float32));a=nd.gaussian_filter(m.astype(np.float32),1.1);return np.dstack([np.clip(fg(I,a)*1.5,0,1),a]).astype(np.float32)
def pr1():
  A,Bq,C=prpieces();H,W=1500,1500;D=np.zeros((H,W,4),np.float32);leaf=np.zeros((H,W),np.float32);wd=leaf.copy()
  def put(P,x,y,k,mi=0,ro=0,m=1.):
    q,al=over(D,P,x,y,m,mi,ro,k);leaf[q]=np.maximum(leaf[q],al)
  put(Bq,540,760,.85,0,0,.5);put(Bq,960,760,.85,1,0,.5)
  T=prstems();z=np.zeros_like(D);over(z,T,750,1075,1,0,0,1.38);z[1545:]=0;lay(D,z);leaf*=1-z[...,3];wd=np.maximum(wd,z[...,3])
  put(A,560,560,.78,0,-6,.95);put(A,960,560,.78,1,6,.95);put(Bq,430,770,.62,0,-14,1);put(Bq,1080,770,.62,1,14,1);put(C,750,800,.9,0,0,.97);put(A,900,430,.7,1,0,1);put(A,620,430,.7,0,0,1);put(C,760,500,.95,0,0,1)
  D[...,3]*=nd.binary_dilation(keep(D[...,3]>.35,2500),iterations=2);fin('pr1',D,wd*(1-leaf),1-.5*under(leaf,45,28)*(leaf<.5),soft(pinkm(D[...,:3])&(leaf>.5),1.2))
def pr2():
  A,Bq,C=prpieces();H,W=2560,2300;D=np.zeros((H,W,4),np.float32);leaf=np.zeros((H,W),np.float32);wd=leaf.copy()
  def put(P,x,y,k,mi=0,ro=0,m=1.):
    q,al=over(D,P,x,y,m,mi,ro,k);leaf[q]=np.maximum(leaf[q],al)
  for l in[(A,760,760,1.1,0,0),(A,1540,760,1.1,1,0),(Bq,620,1200,.95,0,0),(Bq,1680,1200,.95,1,0),(C,1150,1000,1.4,0,0)]:put(*l,.5)
  I,al=raw('prT');T=np.dstack([fg(I,al),al]);
  for p,ws,v in[([(1130,1900),(930,1600),(680,1340),(420,1200)],[170,116,76,34],0),([(1190,1900),(1390,1580),(1640,1330),(1880,1200)],[170,116,76,34],200),([(1150,1950),(1160,1500),(1100,1050),(1130,700)],[180,120,80,34],100)]:
    q=wrap(H,W,p,ws,'pr',v);lay(D,q);leaf*=1-q[...,3];wd=np.maximum(wd,q[...,3])
  z=np.zeros_like(D);over(z,T,1130,2130,1,0,0,1.32);z[...,3]*=np.clip((np.mgrid[:H,:W][0]-1760)/60.,0,1);lay(D,z);leaf*=1-z[...,3];wd=np.maximum(wd,z[...,3])
  for l in[(Bq,470,1240,.86,0,0,.95),(A,1850,1230,.84,0,12,.95),(C,800,1350,.85,1,0,.92),(Bq,1500,1330,.72,0,-6,.92),(A,640,820,.92,0,-10,.97),(Bq,1700,860,.9,1,-8,.97),(A,960,560,.95,0,-4,1),(C,1400,600,.9,1,10,1),(Bq,1130,560,.72,1,6,1),(C,1200,1040,1.05,0,0,1),(A,760,1030,.8,1,14,1),(C,1600,1080,.8,1,-12,1),(Bq,1240,820,.6,0,10,1)]:put(*l)
  fin('pr2',D,wd*(1-leaf),1-.5*under(leaf,60,40)*(leaf<.5),soft(pinkm(D[...,:3])&(leaf>.5),1.2))
# ---- jeriva
def je0():
  K=2;b=(80,0,1250,1750);I=load(259787953,b,K);h,w=I.shape[:2]
  l=[[(330,0),(345,60),(385,170),(430,290),(480,410),(530,540),(585,690),(640,830),(690,960),(740,1090),(770,1210),(785,1330),(797,1500),(804,1640),(796,1650),(785,1500),(762,1360),(725,1220),(680,1080),(620,890),(570,740),(515,560),(470,420),(420,280),(370,140),(325,20)],
   [(815,1640),(812,1500),(822,1350),(832,1200),(850,1080),(868,960),(880,900),(905,740),(940,580),(975,430),(995,340),(1003,340),(1006,400),(1030,358),(1038,362),(1036,410),(1062,395),(1095,295),(1098,300),(1072,420),(1045,560),(1010,720),(970,870),(935,1000),(905,1130),(880,1290),(852,1420),(835,1550),(826,1640)],
   [(108,908),(180,950),(260,1000),(340,1060),(420,1130),(520,1220),(610,1310),(680,1410),(740,1510),(780,1620),(772,1622),(725,1530),(665,1430),(590,1330),(500,1240),(400,1150),(320,1085),(240,1020),(170,965)],
   [(812,1690),(822,1590),(845,1490),(880,1410),(930,1320),(990,1230),(1060,1150),(1125,1080),(1140,1085),(1090,1150),(1030,1230),(970,1310),(910,1400),(870,1490),(845,1580),(826,1690)]]
  p0=P_(h,w,l,b,K);R,Gr,B,Y=[nd.gaussian_filter(v,1.5) for v in ch(I)];g=(Gr>R+.012)&(Gr>B-.0)&(Y<.62);m=nd.binary_dilation(p0,iterations=7)&g|nd.binary_erosion(p0,iterations=9);m=keep(nd.binary_opening(nd.binary_closing(m,iterations=4),iterations=3),3000);I=np.where((~g&m)[...,None],np.array([.16,.3,.12],np.float32),I);m=nd.gaussian_filter(m.astype(np.float32),2);D=np.zeros((h+100,w,4),np.float32);q=np.dstack([np.clip(I*1.35,0,1),m]);S=wrap(h+100,w,[((806-80)*K,h+160),((806-80)*K,1690*K),((804-80)*K,1560*K)],[64,46,20],'je');lay(D,S);w0=S[...,3].copy();w0[:h]*=1-m;Q=np.zeros_like(D);Q[:h]=q;br=Q.copy();br[...,3]*=P_(h+100,w,[[(800,1660),(815,1350),(840,1060),(900,600),(960,280),(1120,270),(1080,600),(960,1050),(900,1330),(845,1640)]],b,K);piv=(810-80)*K,1640*K;import math
  for an,k,mm in((-52,.62,1.),(52,.6,.85),(-14,.86,.8)):
    im=Image.fromarray((br*255).clip(0,255).astype('uint8'));t=math.radians(an);c_,s_=math.cos(t)/k,math.sin(t)/k;im=im.transform(im.size,Image.AFFINE,(c_,s_,piv[0]-c_*piv[0]-s_*piv[1],-s_,c_,piv[1]+s_*piv[0]-c_*piv[1]),3);z=np.asarray(im).astype(np.float32)/255;z[...,:3]*=mm;lay(D,z)
  lay(D,Q);D=np.asarray(Image.fromarray((D*255).astype('uint8')).resize((w*2//3,(h+100)*2//3),3)).astype(np.float32)/255;w0=np.asarray(Image.fromarray(w0).resize((w*2//3,(h+100)*2//3)));fin('je0',D,w0)
def palm(I,area,lo,hi):
  R,Gr,B,Y=ch(I);a=1-ss_(lo,hi,B-np.maximum(R,Gr)*1.0);return a*area
def ss_(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def je1():
  b=(0,0,1300,2048);I=load(476801753,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(0,800),(60,740),(100,600),(200,520),(330,500),(460,560),(440,480),(330,480),(200,430),(120,360),(120,280),(200,150),(340,180),(480,220),(620,300),(680,380),(740,240),(770,90),(890,20),(970,40),(1010,110),(1120,50),(1235,130),(1220,340),(1080,540),(1040,690),(1160,690),(1190,800),(1170,870),(1140,1030),(1060,1000),(1100,1180),(960,1250),(860,1230),(790,1160),(760,1110),(660,1110),(640,1000),(620,960),(480,960),(330,960),(250,905),(100,940),(40,880)]],b,1)
  s=B-(R+Gr)/2;a=1-ss_(.10,.24,s);a=np.where((Y>.72),0,a)*A;yy,xx=np.mgrid[:h,:w];wire=(yy>890)&(xx<600)&(yy>940-0*xx);a=np.where(wire,0,a);a*=nd.binary_dilation(keep(a>.35,220),iterations=2)
  T=P_(h,w,[[(643,970),(665,940),(700,925),(740,925),(760,960),(770,1060),(750,1110),(690,1115),(664,1100)]],b,1)&(s<.12);a=np.maximum(a,nd.gaussian_filter(T.astype(np.float32),1));F=fg(I,a);H=1950;D=np.zeros((H,w,4),np.float32);S=wrap(H,w,[(718,1990),(716,1880),(717,1500),(714,1100),(714,1070)],[130,104,88,84,76],'jb',0);lay(D,S);w0=S[...,3].copy();q=np.zeros_like(D);q[:H]=np.dstack([F,a])[:H];lay(D,q);wd=np.maximum(w0*(1-q[...,3]),nd.gaussian_filter(T.astype(np.float32),1)[:H]);wd=np.where((I[:H,:,1]>I[:H,:,0]+.02)&(yy[:H]<960),0,wd);fin('je1',D,wd,1-.35*under(q[...,3]*(np.mgrid[:H,:w][0]<1100),40,24)*(1-q[...,3]))
def je2():
  b=(0,0,2048,1551);I=load(426338985,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  s=B-(R+Gr)/2;a=1-ss_(.10,.25,s);yy,xx=np.mgrid[:h,:w];A=(~((yy>1290)&(xx>1130))&~((xx>1600)&(yy<430))&~((yy>1200)&(xx>1650))&~(yy>1425)|((yy<1551)&(xx>1040)&(xx<1140)&(yy>1300))&~((yy>1330)&(xx>600)&(xx<1050)));A&=~P_(h,w,[[(1290,110),(1350,110),(1355,200),(1295,420),(1262,445),(1262,330),(1300,180)]],b,1);a=a*A;a*=nd.binary_dilation(keep(a>.35,500),iterations=2);F=fg(I,a)
  Fr=np.asarray(Image.open('big/473418149.jpg').convert('RGB')).astype(np.float32)/255;hf,wf_=Fr.shape[:2];g=(Fr[...,0]>Fr[...,2]+.22)|((Fr[...,1]>Fr[...,2]+.2)&(Fr[...,1]>.35));P=poly((wf_,hf),[[(200,60),(420,0),(640,40),(780,150),(810,500),(800,900),(810,1300),(720,1700),(540,1960),(330,1940),(200,1700),(120,1300),(110,900),(180,500)]])>.5;g=big(nd.binary_opening(nd.binary_closing(g&P,iterations=5),iterations=7));fr=np.dstack([Fr,nd.gaussian_filter(g.astype(np.float32),1)])
  H,W=2280,2140;o=46;D=np.zeros((H,W,4),np.float32);S=wrap(H,W,[(1130+o,2370),(1126+o,2240),(1122+o,2050),(1116+o,1700),(1112+o,1330),(1118+o,1290)],[220,184,160,142,118,100],'je',0);lay(D,S);w0=S[...,3].copy();q=np.zeros_like(D);yk=np.clip((1400-yy)/50.,0,1);tk=(xx>1040)&(xx<1210)&(yy>1290);q[:h,o:o+w]=np.dstack([F,np.where(tk,a*yk,a)]);lay(D,q);cr=q[...,3].copy();T=np.zeros((H,W));T[:h,o:o+w]=P_(h,w,[[(1060,1030),(1190,1030),(1200,1200),(1190,1330),(1150,1420),(1070,1420),(1050,1290),(1050,1130)]],b,1);wd=np.maximum(w0*(1-cr),nd.gaussian_filter((T>0).astype(np.float32),1.5)*cr)
  fl=np.zeros((H,W),np.float32)
  for x,y,k,mi,ro in[(1290,1330,.27,0,7),(985,1350,.25,1,-7)]:
    z,al=over(D,fr,x,y,1.,mi,ro,k);wd[z]*=1-al;fl[z]=np.maximum(fl[z],al)
  z=np.zeros((H,W));z[:h,o:o+w]=((I[...,0]>I[...,2]+.10)&(Y>.55)&(P_(h,w,[[(1190,1040),(1220,900),(1270,740),(1290,760),(1290,880),(1460,870),(1460,980),(1330,1110),(1240,1110)]],b,1)));fl=np.maximum(fl,soft(z>0,1.5));fin('je2',D,wd,1-.35*under(cr*(np.mgrid[:H,:W][0]<1330),40,24)*(1-cr),fl)
# ---- guaimbe
def leafmask(id,seedpoly,b=None):
  I=np.asarray(Image.open(f'big/{id}.jpg').convert('RGB')).astype(np.float32)/255;h,w=I.shape[:2];A=poly((w,h),[seedpoly])>.5;return I,A
def gu0():
  I=np.asarray(Image.open('big/631909146.jpg').convert('RGB')).astype(np.float32)/255;h,w=I.shape[:2];R,Gr,B,Y=ch(I);g=(Gr>R+.05)&(Gr>B+.03)
  A=P_(h,w,[[(855,1420),(760,1470),(640,1530),(600,1525),(560,1480),(540,1430),(450,1440),(450,1420),(540,1380),(440,1310),(425,1290),(560,1300),(700,1330),(660,1230),(590,1130),(550,1050),(550,1000),(640,1060),(740,1160),(800,1320),(830,1320),(760,1160),(690,1060),(655,930),(665,900),(760,1010),(830,1130),(870,1230),(790,1060),(765,880),(775,775),(830,840),(900,1050),(935,1130),(940,1080),(850,900),(830,790),(850,750),(890,820),(960,1000),(990,1060),(920,900),(870,740),(905,655),(940,720),(990,860),(1010,920),(960,790),(935,700),(960,620),(1000,680),(1060,860),(1080,850),(1010,680),(1000,580),(1025,565),(1080,660),(1130,750),(1115,700),(1170,615),(1200,620),(1190,680),(1330,650),(1320,680),(1230,760),(1360,690),(1350,770),(1200,860),(1380,830),(1370,900),(1190,945),(1420,915),(1410,950),(1250,1000),(1430,1020),(1420,1070),(1260,1090),(1450,1080),(1430,1130),(1270,1180),(1080,1200),(1000,1270),(975,1360),(1130,1345),(1280,1360),(1400,1380),(1370,1430),(1290,1470),(1100,1460),(1000,1450),(1150,1480),(1260,1540),(1340,1575),(1300,1610),(1200,1590),(1020,1530),(1010,1540),(1100,1630),(1170,1720),(1220,1785),(1150,1780),(1060,1690),(1070,1830),(1040,1830),(1000,1750),(965,1630),(910,1680),(870,1770),(860,1740),(880,1630),(850,1610),(880,1560),(890,1470)]],(0,0),1)
  m=big(nd.binary_opening(A&(g|((Gr>R)&(Y>.25))),iterations=2));m=holes(m,300);L=np.dstack([I,nd.gaussian_filter((nd.distance_transform_edt(m)>1.5).astype(np.float32),1)]);by=np.mgrid[:h,:w]
  s=(slice(550,1850),slice(420,1460));L=L[s];bx,byy=860-420,1395-550
  fin('gu3d',L)
  J,aj=raw('gu3a');M=np.dstack([fg(J,aj),aj]);yy_,xx_=np.where(aj>.5);M=M[yy_.min():yy_.max()+1,xx_.min():xx_.max()+1]
  H,W=1950,1800;D=np.zeros((H,W,4),np.float32);wd=np.zeros((H,W),np.float32);cx,cy=900,1840
  def stemg(p,ws):
    q=wrap(H,W,p,ws,'gu',0);n=np.linspace(0,1,W)[None,:,None];q[...,:3]=np.array([.36,.56,.2],np.float32)*(.55+.9*q[...,:3].mean(2,keepdims=True)*0+.35);
    d=nd.distance_transform_edt(q[...,3]>.5);q[...,:3]*=(.6+.55*np.clip(d/12,0,1))[...,None];lay(D,q)
  cor=wrap(H,W,[(cx,2020),(cx,1880),(cx,1770)],[170,150,90],'gu',0,1.4);lay(D,cor);wd=np.maximum(wd,cor[...,3])
  def leafat(P,px,py,ax,ay,k,mi,ro,m=1.):   # attach the leaf's stalk point (px,py) to (ax,ay)
    hh,ww=P.shape[:2];u=(px-ww/2)*(-1 if mi else 1)*k;v=(py-hh/2)*k;t=np.deg2rad(-ro);c,s_=np.cos(t),np.sin(t);over(D,np.where(P[...,3:]>0,P,0),ax-(u*c-v*s_),ay-(u*s_+v*c),m,mi,ro,k)
  Mb=(int(M.shape[1]*.886),int(M.shape[0]*.47))
  L2=L.copy();yy0,xx0=np.where(L[...,3]>.02);L=L[yy0.min():yy0.max()+1,xx0.min():xx0.max()+1];bx-=xx0.min();byy-=yy0.min()
  stemg([(cx-8,1860),(cx-130,1560),(cx-330,1130)],[42,34,24]);stemg([(cx+18,1860),(cx+170,1560),(cx+360,1280)],[40,32,22]);stemg([(cx,1860),(cx-10,1400),(cx+30,900)],[44,36,26]);
  leafat(L,bx,byy,cx-330,1130,.62,1,8,.92);leafat(M,*Mb,cx+360,1280,.5,1,-14,.95);leafat(L,bx,byy,cx+30,900,.86,0,24,1);
  D[...,3]=np.clip(D[...,3],0,1);wd=wd*(D[...,1]<D[...,0]+.04);fin('gu0',D,nd.gaussian_filter(wd,1))
def gucrown():
  b=(0,300,1305,1500);I=load(618175855,b);h,w=I.shape[:2];k=np.asarray(Image.open('b1/gu1-k.png')).astype(np.float32)/255;a=np.zeros((h,w),np.float32);src=k[300-204:1500-204];a[:src.shape[0],:src.shape[1]]=src[:h,:w];a=np.clip((a-.3)/.4,0,1);yy,xx=np.mgrid[:h,:w];a[(xx>1140)&(yy+300<850)]=0;a*=nd.gaussian_filter(sil(P_(h,w,[[(0,470),(180,340),(400,330),(560,345),(780,335),(960,450),(1010,620),(1130,760),(1225,860),(1225,1010),(1130,1060),(1010,1060),(940,1130),(925,1260),(840,1340),(720,1330),(640,1240),(600,1370),(440,1370),(360,1420),(180,1385),(120,1290),(0,1240)]],b,1),16,4,11,5).astype(np.float32),1);a*=nd.binary_dilation(big(a>.4),iterations=2);R,Gr,B,Y=ch(I);a*=~nd.binary_opening((R>Gr+.03)&(Y>.3),iterations=2);F=np.clip(fg(I,a),0,1)**.8;return np.dstack([F,a.astype(np.float32)]).astype(np.float32),b
def gu1():
  C,b=gucrown();h,w=C.shape[:2];o=190;H,W=1500,w+o+30;D=np.zeros((H,W,4),np.float32);lf=np.zeros((H,W),np.float32)
  P=C.copy();P[...,3]*=sil(P_(h,w,[[(700,560),(960,560),(1220,760),(1225,1010),(1000,1050),(760,1050),(700,800)]],b,1),12);
  q,al=over(D,P,o+80,760-300+90,.8,1,0,1.0);lf[q]=np.maximum(lf[q],al);q,al=over(D,P,o+170,1010-300+60,.6,1,-14,1.0);lf[q]=np.maximum(lf[q],al)
  S=wrap(H,W,[(o+545,1580),(o+540,1400),(o+555,1150),(o+560,800)],[150,120,112,96],'gu',0,1.0);lay(D,S);lf*=1-S[...,3]
  for p in([(o+530,1240),(o+400,1330),(o+330,1470),(o+300,1560)],[(o+570,1220),(o+690,1320),(o+740,1470),(o+760,1560)],[(o+520,1280),(o+470,1380),(o+440,1560)]):lay(D,wrap(H,W,p,[30,26,22,20][:len(p)],'pr',50,1.5,.5))
  wd=D[...,3]*(1-lf);Q=np.zeros_like(D);Q[:h,o:o+w]=C;lay(D,Q);wd=wd*(1-Q[...,3]);D[...,3]=np.clip(D[...,3],0,1);fin('gu1',D,wd,1-.5*under(np.maximum(lf,Q[...,3]),50,30)*(1-Q[...,3]))
def gu2():
  C,b=gucrown();H,W=2650,2300;D=np.zeros((H,W,4),np.float32);leaf=np.zeros((H,W),np.float32);wd=leaf.copy();h,w=C.shape[:2]
  L=C.copy();L[...,3]*=sil(P_(h,w,[[(0,330),(400,330),(560,480),(520,900),(560,1390),(260,1420),(0,1250)]],b,1),12);Rr=C.copy();Rr[...,3]*=sil(P_(h,w,[[(600,330),(980,420),(1230,760),(1225,1010),(980,1080),(920,1360),(660,1330),(640,800)]],b,1),12)
  def put(P,x,y,k,mi=0,ro=0,m=1.):
    q,al=over(D,P,x,y,m,mi,ro,k);leaf[q]=np.maximum(leaf[q],al)
  def wood(p,ws,v=0,sp=None,dk=.4,sr='gu'):
    q=wrap(H,W,p,ws,sr,v,sp,dk);lay(D,q);leaf[...]*=1-q[...,3];wd[...]=np.maximum(wd,q[...,3])
  put(L,640,900,1.0,0,8,.5);put(Rr,1720,860,1.0,0,-8,.5);put(C,1150,720,1.0,1,0,.5)
  for p in([(1060,1500),(860,1750),(760,2100),(700,2740)],[(1280,1450),(1480,1750),(1560,2150),(1620,2740)],[(1100,1650),(980,1950),(930,2300),(900,2740)],[(1240,1650),(1380,1950),(1430,2350),(1460,2740)],[(1010,1400),(720,1600),(560,1900),(500,2300),(470,2740)],[(1340,1350),(1620,1560),(1750,1950),(1800,2740)]):wood(p,[40,34,30,28,28][:len(p)],60,1.4,.5,'pr')
  wood([(1160,2760),(1150,2300),(1000,1850),(900,1450),(860,1100)],[250,215,180,165,140],0,.62);wood([(1190,2760),(1200,2300),(1330,1800),(1440,1400),(1470,1050)],[250,205,185,165,140],300,.62)
  for l in[(L,470,1130,.86,0,0,.95),(Rr,1850,1130,.95,0,0,.95),(C,700,820,.88,1,0,.97),(C,1600,800,.88,0,0,.97),(C,1140,560,.92,0,0,1),(Rr,1020,1180,.7,1,0,1),(Rr,1330,1190,.7,0,0,1)]:put(*l)
  fin('gu2',D,wd*(1-leaf),1-.5*under(leaf,60,40)*(leaf<.5))

def simple(n,g=1.):
  I,a=raw(n);a*=nd.binary_dilation(big(a>.4),iterations=2);fin(n,np.dstack([np.clip(fg(I,a)*g,0,1),a]).astype(np.float32))
def je3():
  I,a=raw('je3');h,w=a.shape
  from scipy.interpolate import splprep,splev
  import cv2
  def sp(p):
    p=np.array(p+[p[0]],float);t,_=splprep(p.T,s=0,per=1);x,y=splev(np.linspace(0,1,500),t);return np.stack([x,y],1)
  f1=[(960,555),(880,620),(818,730),(797,850),(810,970),(850,1080),(915,1180),(1000,1250),(1060,1262),(1150,1235),(1260,1150),(1335,1040),(1378,920),(1382,800),(1362,700),(1310,610),(1260,560),(1130,470)]
  f2=[(1500,480),(1420,550),(1378,650),(1376,770),(1395,890),(1450,1000),(1540,1075),(1650,1108),(1760,1080),(1860,1000),(1925,890),(1955,780),(1945,680),(1900,590),(1880,540),(1800,440),(1650,390)]
  st=[(905,310),(870,370),(890,430),(1000,440),(1010,500),(1100,480),(1290,560),(1330,540),(1390,470),(1500,470),(1700,420),(1850,440),(1930,500),(1985,430),(2010,370),(2025,300),(1960,235),(1850,225),(1760,235),(1700,175),(1580,180),(1500,250),(1360,300),(1230,325),(1180,350),(1050,325)]
  m=np.zeros((h,w),np.uint8)
  for q in(f1,f2,st):cv2.fillPoly(m,[np.round(sp(q)).astype(np.int32)],255)
  m=nd.gaussian_filter(m.astype(np.float32)/255,2);fin('je3',np.dstack([I[...,:3] if I.max()<=1.01 else I[...,:3]/255.,m]).astype(np.float32))
def si3b():
  # the bud has an insect scar: fill it in from the skin around it
  import cv2
  simple('si3b');p='b1/si3bcut.png';A=np.asarray(Image.open(p)).copy();m=np.zeros(A.shape[:2],np.uint8);cv2.ellipse(m,(283,588),(40,36),-20,0,360,255,-1);cv2.ellipse(m,(362,664),(58,40),-50,0,360,255,-1)
  A[...,:3]=cv2.inpaint(A[...,:3].copy(),m,9,cv2.INPAINT_TELEA);Image.fromarray(A).save(p)
if __name__=='__main__':
  n=sys.argv[1];globals()[n]() if n in globals() else simple(n)
