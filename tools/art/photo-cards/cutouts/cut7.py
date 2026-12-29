# batch 1 cut-outs: clusia, dedaleiro, pitanga.  cut7.py <name>
import numpy as np,sys,cv2
from PIL import Image
from scipy import ndimage as nd
exec(open('cut6.py').read().split('def ipe')[0].split('def poly')[0]);exec('def poly'+open('cut6.py').read().split('def poly')[1].split('def ipe')[0])
OUT='b1/'
def load(id,b,K=1):
  im=Image.open(f'big/{id}.jpg').convert('RGB').crop(b);im=im.resize((im.width*K,im.height*K),3);return np.asarray(im).astype(np.float32)/255
def P_(h,w,ps,b,K): return poly((w,h),[[(x-b[0],y-b[1]) for x,y in p] for p in ps],K)>.5
def grab(I,area,fg,bg,it=6,s=1):
  # splits plant from surroundings by colour, inside the hand-drawn area only
  J=(cv2.resize(I,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA)*255).astype('uint8')[...,::-1].copy();z=lambda m:cv2.resize(m.astype('uint8'),(J.shape[1],J.shape[0]),interpolation=0)>0
  m=np.full(J.shape[:2],cv2.GC_PR_FGD,'uint8');m[~z(area)]=cv2.GC_BGD;m[z(bg)]=cv2.GC_BGD;m[z(fg)&z(area)]=cv2.GC_FGD
  cv2.grabCut(J,m,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK);r=((m==1)|(m==3)).astype(np.float32);return cv2.resize(r,(I.shape[1],I.shape[0]),interpolation=cv2.INTER_LINEAR)>.5
def keep(m,mn): l,n=nd.label(m);s=nd.sum(m,l,range(n+1));s[0]=0;return (s>mn)[l]
def holes(m,mx): l,n=nd.label(~m);s=nd.sum(~m,l,range(n+1));s[0]=0;return m|((s<mx)&(s>0))[l]
def fine(I,m,e=3,d=3):
  t=np.full(m.shape,.5);t[nd.binary_erosion(m,iterations=e)]=1;t[~nd.binary_dilation(m,iterations=d)]=0
  a=estimate_alpha_cf(I.astype(float),t);return np.clip((a-.2)/.6,0,1)
def out(n,I,a,wood=None,sh=None):
  F=estimate_foreground_ml(I.astype(float),a.astype(float)).astype(np.float32);save(OUT+n,F,a,a*0 if wood is None else wood,a*0+1 if sh is None else sh)
  v=Image.open(OUT+n+'cut.png');W=Image.new('RGB',v.size,(255,0,255));W.paste(v,(0,0),v);W.thumbnail((1500,1500));W.save('v.png')
def ch(I): return I[...,0],I[...,1],I[...,2],I.mean(2)
def cl1():
  b=(0,0,1534,2000);I=load(598269922,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(0,210),(60,205),(130,270),(210,280),(285,310),(320,420),(330,490),(400,540),(480,530),(445,360),(500,300),(560,300),(575,260),(520,140),(450,110),(440,0),(600,0),(600,90),(690,100),(700,180),(770,190),(760,270),(760,350),(830,365),(900,410),(955,450),(985,520),(1050,540),(1060,640),(1110,640),(1100,570),(1190,540),(1240,500),(1330,500),(1330,600),(1360,680),(1420,700),(1420,650),(1534,650),(1534,1080),(1440,1180),(1360,1190),(1330,1310),(1190,1290),(1180,1380),(1240,1470),(1230,1530),(1100,1540),(1040,1650),(940,1600),(900,1590),(820,1500),(790,1430),(700,1400),(690,1450),(600,1510),(480,1530),(420,1660),(330,1640),(330,1530),(230,1520),(130,1610),(100,1530),(0,1660),(0,1540),(60,1400),(170,1330),(250,1370),(270,1260),(230,1150),(120,1220),(90,1160),(0,1140),(0,1100),(110,1090),(200,1080),(170,1010),(70,1000),(10,930),(20,900),(110,890),(200,870),(330,850),(400,830),(400,760),(270,760),(270,690),(170,670),(170,560),(20,530),(60,420),(40,350),(0,310)]],b,1)
  g=(Gr>B+.13)&(Gr>=R-.01)&(Y>.32)
  bgc=((abs(R-Gr)<.05)&(abs(Gr-B)<.05)&(Y>.45))|((R>Gr+.03)&(Y>.3))
  m=grab(I,A,nd.binary_erosion(g,iterations=2),nd.binary_opening(bgc,iterations=3),4)
  core=nd.binary_erosion(P_(h,w,[[(330,560),(500,480),(700,400),(900,480),(1150,720),(1250,900),(1200,1250),(1000,1400),(820,1280),(640,1330),(400,1400),(300,1150),(420,950),(420,750)]],b,1),iterations=1)
  E=nd.gaussian_filter(((((np.mgrid[:h,:w][1]-730)/680.)**2+((np.mgrid[:h,:w][0]-880)/600.)**2)<1).astype(float),1)>.5;m&=E;den=nd.gaussian_filter(nd.binary_closing(((Gr>B+.07)&(Y>.22)),iterations=2).astype(np.float32),13)>.5;m&=den|core
  m=big(keep(holes(m|core,900),900));m=nd.binary_opening(m,iterations=2)|(m&core);m=big(m);a=fine(I,m,2,2)
  out('cl1',I,a)
def pi1():
  b=(0,470,1536,1720);I=load(735455660,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(150,1310),(60,1170),(30,1110),(60,1040),(140,1060),(140,960),(200,950),(130,870),(180,850),(260,880),(240,830),(280,820),(330,860),(390,880),(280,800),(180,740),(180,690),(240,660),(330,680),(450,760),(500,770),(400,670),(400,630),(380,540),(480,570),(560,630),(600,600),(600,480),(680,480),(730,600),(800,590),(910,590),(980,690),(1080,680),(1080,740),(1150,670),(1210,680),(1210,740),(1290,760),(1390,700),(1410,600),(1470,560),(1500,560),(1520,650),(1440,740),(1390,830),(1330,880),(1400,900),(1500,890),(1536,900),(1536,950),(1490,1010),(1510,1080),(1490,1120),(1380,1150),(1280,1210),(1180,1230),(1130,1290),(1180,1340),(1170,1370),(1050,1340),(930,1330),(890,1390),(840,1360),(760,1350),(680,1310),(580,1370),(530,1370),(420,1320),(300,1300)]],b,1)
  g=(Y>.55)&(B<Gr-.05);m=grab(I,A,g,(Y<.12)|(B>R+.02),4);m|=g&A
  core=P_(h,w,[[(350,1000),(480,850),(650,760),(850,740),(1050,800),(1200,880),(1330,1000),(1250,1130),(1050,1230),(850,1290),(600,1270),(350,1230),(220,1130)]],b,1)
  den=nd.gaussian_filter(((Y>.5)&(B<Gr-.04)&(Gr<R+.06)).astype(np.float32),7)>.27;m&=den&~((abs(R-B)<.06)&(Y>.45))
  m=holes(m|core,250);m=big(nd.binary_dilation(m,iterations=1));m=big(nd.binary_opening(m,iterations=2))
  T=P_(h,w,[[(775,1290),(785,1340),(800,1390),(812,1430),(803,1480),(797,1530),(806,1590),(803,1650),(820,1668),(826,1660),(828,1610),(832,1580),(824,1540),(828,1480),(832,1420),(842,1370),(845,1280),(820,1280),(822,1340),(815,1375),(805,1350),(795,1290)]],b,1)
  a=nd.gaussian_filter((m).astype(np.float32),.9);Ta=nd.gaussian_filter(T.astype(np.float32),1)
  bad=(nd.gaussian_filter(((B>R)|((Y<.25)&(B>R-.02))).astype(np.float32),1)>.4)&m;I=np.where(bad[...,None],np.array([.42,.44,.22],np.float32)*(.5+Y[...,None]*.6),I)
  # trunk made a little thicker and shorter so it can carry the crown on a small card
  H=h;yy,xx=np.mgrid[:H,:w].astype(np.float32);top=850;sy=np.where(yy<top,yy,top+(yy-top)*1.0);k=1+.75*np.clip((yy-top)/60,0,1)+.5*np.clip((yy-1130)/70,0,1)**2;sx=815+(xx-815)/k
  rm=lambda q:nd.map_coordinates(q,[sy,sx],order=1);F=estimate_foreground_ml(I.astype(float),np.maximum(a,Ta).astype(float)).astype(np.float32);T2=rm(Ta);TC=np.dstack([rm(F[...,i]) for i in range(3)])
  O=TC*(1-a[...,None])+F*a[...,None];wd=T2*(1-a);out('pi1',O,np.maximum(a,T2),wd,1-.5*under(a,40,24)*(1-a))
def pi2():
  b=(0,400,1365,1590);I=load(423859411,b);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(60,1090),(110,1010),(110,900),(190,820),(180,760),(260,720),(330,730),(420,690),(480,610),(530,540),(640,560),(740,570),(810,500),(890,530),(960,440),(1010,430),(1060,460),(1100,480),(1130,440),(1150,480),(1140,560),(1200,560),(1240,620),(1260,700),(1280,800),(1240,900),(1260,1000),(1200,1080),(1190,1180),(1160,1220),(1120,1290),(1110,1400),(1080,1420),(1050,1370),(1000,1370),(950,1300),(870,1240),(800,1220),(700,1250),(600,1210),(560,1160),(470,1210),(390,1250),(320,1200),(210,1190),(110,1170)]],b,1)
  sky=(B>R+.03)&(Y>.55);m=A&~nd.binary_opening(sky,iterations=1)&~((B>R+.02)&(Y>.62));m=holes(m,120);m=big(nd.binary_opening(m,iterations=2))
  rn=np.random.default_rng(4).standard_normal((h,w));nz=nd.gaussian_filter(rn,9);nz/=nz.std();n2=nd.gaussian_filter(rn,4);nz=nz+.6*n2/n2.std();m&=nd.distance_transform_edt(A)+nz*9>11;m=big(m)
  T=P_(h,w,[[(505,1180),(560,1230),(590,1330),(612,1385),(620,1440),(612,1500),(600,1570),(640,1580),(700,1580),(720,1560),(735,1490),(745,1430),(770,1390),(815,1345),(880,1303),(925,1262),(945,1215),(915,1205),(885,1262),(800,1308),(775,1330),(765,1300),(775,1220),(735,1220),(735,1300),(712,1370),(705,1420),(695,1450),(670,1420),(660,1390),(665,1330),(655,1260),(645,1200),(620,1200),(640,1290),(637,1370),(620,1350),(605,1290),(580,1210),(550,1150)]],b,1)
  bad=(nd.gaussian_filter((B>R-.01).astype(np.float32),1)>.4)&m;I=np.where(bad[...,None],np.array([.27,.33,.16],np.float32)*(.55+Y[...,None]*.5),I)
  a=nd.gaussian_filter(m.astype(np.float32),.9);Ta=nd.gaussian_filter(T.astype(np.float32),1.2)*(1-a);out('pi2',I,np.maximum(a,Ta),Ta,1-.5*under(a,40,24)*(1-a))
def de1():
  b=(400,60,1160,1800);K=2;I=load(348740060,b,K);h,w=I.shape[:2];R,Gr,B,Y=ch(I)
  A=P_(h,w,[[(545,190),(590,215),(605,300),(690,320),(720,370),(715,400),(770,410),(800,420),(840,425),(815,350),(850,330),(815,310),(780,320),(770,280),(815,230),(760,235),(765,200),(800,180),(785,170),(800,120),(885,110),(890,160),(920,170),(860,220),(925,270),(870,280),(890,330),(950,340),(990,320),(1040,340),(1020,400),(1025,440),(1040,490),(1130,500),(1130,535),(1095,540),(1110,590),(1070,590),(1050,540),(1035,600),(1000,610),(990,560),(950,590),(890,580),(925,620),(945,680),(925,770),(860,790),(830,790),(850,840),(900,810),(960,840),(1000,770),(1045,745),(1055,790),(1000,850),(1050,860),(1100,930),(1020,960),(1000,990),(920,930),(910,980),(870,970),(860,930),(810,930),(800,830),(790,880),(740,900),(640,890),(580,890),(530,830),(570,790),(640,790),(740,770),(710,710),(660,690),(620,660),(575,650),(590,630),(650,650),(720,630),(700,580),(640,580),(590,580),(590,550),(650,540),(620,480),(560,460),(515,450),(500,400),(450,370),(450,330),(490,330),(530,340),(505,290),(550,280),(530,230)]],b,K)
  stem=P_(h,w,[[(743,1110),(745,1000),(742,960),(735,880),(742,780),(735,690),(712,620),(695,560),(650,500),(662,494),(708,552),(722,612),(748,685),(754,780),(748,880),(757,955),(764,940),(784,820),(790,790),(798,792),(794,830),(776,945),(762,985),(756,1110)],[(745,1000),(675,900),(683,898),(752,985)],[(760,960),(850,915),(853,922),(765,972)],[(775,690),(800,600),(850,510),(890,480),(895,488),(858,518),(810,606),(786,695)]],b,K)
  g=((Gr>B+.10)&(Gr>=R-.04)&(Y>.30));blue=(B>Gr)|(Y<.17)|((abs(R-Gr)<.03)&(abs(B-Gr)<.03)&(Y>.6))
  m=grab(I,A,nd.binary_erosion(g,iterations=2),nd.binary_opening(blue,iterations=2),5)
  m=nd.binary_opening(m,iterations=3);m=keep(m,700);m=holes(m,300)
  # trunk: the clear piece below the crossbar moved up under the crown, a bit thicker
  T=P_(h,w,[[(738,1165),(752,1165),(742,1290),(738,1400),(727,1500),(716,1600),(712,1740),(698,1740),(701,1600),(712,1500),(721,1400),(726,1290)]],b,K).astype(np.float32)
  yy,xx=np.mgrid[:h,:w].astype(np.float32);d=65*K;X0=(745-b[0])*K;kT=2.1;y0=(1098-b[1])*K
  axis=np.interp(np.arange(h)/K+b[1]+65,[1165,1290,1400,1500,1600,1740],[745,734,730,719.5,708.5,705]);axo=nd.gaussian_filter1d(np.interp(np.arange(h)/K+b[1],[1090,1200,1300,1450,1600],[749,743,740,738,737]),20)
  k=kT*(1+.5*np.clip((np.arange(h)/K+b[1]-1330)/90,0,1)**2);sx=(axis[:,None]-b[0])*K+(xx-(axo[:,None]-b[0])*K)/k[:,None];sy=yy+d
  F=estimate_foreground_ml(I.astype(float),np.maximum(nd.gaussian_filter((m|stem).astype(np.float64),1),T)).astype(np.float32);rm=lambda q:nd.map_coordinates(q,[sy,sx],order=1)
  T2=rm(nd.gaussian_filter(T,1.5))*(yy>=y0-20);T2*=yy<(1420-b[1])*K
  st=nd.gaussian_filter(nd.binary_dilation(stem,iterations=5).astype(np.float32),1.5);SC=np.array([.55,.45,.33],np.float32)*(.8+.5*np.clip(Y,0,1)[...,None])
  a=nd.gaussian_filter(m.astype(np.float32),1.3);TC=np.dstack([rm(F[...,i]) for i in range(3)]);low=np.maximum(T2,st);O=np.where((T2>st)[...,None],TC,SC);O=O*(1-a[...,None])+F*a[...,None]
  out('de1',O,np.maximum(a,low),low*(1-a))
if __name__=='__main__':globals()[sys.argv[1]]()
