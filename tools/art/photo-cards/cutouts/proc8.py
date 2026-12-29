# proc7.py <key> : batch 1, photo cut-out -> sticker picture in k/
import sys
_s=open('proc6.py').read().split("J[sys.argv[1]]()")[0].replace("SH={'ian3':'ian3shade.png','pan3':'pan3shade.png'}.get(sys.argv[1])","SH=None");_s=_s.replace("  Lb=local(L,al*w+1e-3","  if FL is not None:\n    fm=FL[0](rgb,al).astype(np.float32);Lf=local(L,al*fm+1e-3,30*sc,.55);Lf=sharp(sharp(Lf,4*sc,.35),1.3*sc,.7);FC=grad(ss(-.02,1.02,Lf),FL[1]);C=C*(1-fm[...,None])+(FC*(1-FL[2])+np.clip(rgb*1.15,0,1)*FL[2])*fm[...,None]\n  Lb=local(L,al*w+1e-3");FL=None;exec(_s)
GC=['123f3a','1c7552','4fb257','a8de6c','f0fac4'];GD=['23402a','47792f','8aba3a','cde468','f9f9c8'];GP=['14402e','237a3c','58b13a','b2dc50','f6f3a8'];WC=['3a2320','70493a','a87c5c','d9b48c','f8e4c2'];WD=['4a2a1e','94603f','d39c70','f3cfa6','fff2de'];CRM=['cf9a3a','ffe183','fff4c0','fffdee','ffffff']
def T(n,o,W,pal,wood,wpal,keep,ev,sh=False,**k):
  global SH;SH='b1/'+n+'shade.png' if sh else None;treat3('b1/'+n+'cut.png',W,pal,'k/'+o+'.png',wf('b1/'+n) if wood=='map' else wood,wpal,keep,ev,**k)
def flower(n,o,W,gam=.75,sat=1.15,lift=1.0,ink=.25,sc=2):
  # flowers and fruits keep their own photo colours, only clearer, plus the outlines
  rgb,al=load('b1/'+n+'cut.png',W*sc,60*sc);rgb=rgb.astype(np.float32);al=ss(.3,.75,al.astype(np.float32));Y=rgb.mean(2);v=Y[al>.6];hi=np.percentile(v,97);C=np.clip(rgb/hi,0,1)**gam*lift
  m=C.mean(2,keepdims=True);C=np.clip(m+(C-m)*sat,0,1);L=C.mean(2);d=np.clip((L-g(L,1.5*sc))*.9+(L-g(L,6*sc))*.35,-.2,.2);C=np.clip(C+d[...,None],0,1)
  k0=ss(.05,.16,g(L,4.5*sc)-g(L,1.2*sc))*al;C=C*(1-k0[...,None]*ink)+hx('5a2a1c')*k0[...,None]*ink
  D=nd.distance_transform_edt(al<.5)/sc;sd=g(D,3.5*sc);thin=ss(4.5,3,g(D,sc));cr=ss(20.8,19.2,sd);k=ss(26.8,25.2,sd);O=INK*(1-cr[...,None])+CREAM*cr[...,None];O=O*(1-thin[...,None])+INK*thin[...,None];O=O*(1-al[...,None])+C*al[...,None];save(O,np.maximum(k,al),'k/'+o+'.png');print(o)

def bloom(n,o,W,pal,hue,q=(3,97),sat=1.1):
  # strong yellow or pink flowers lose their veins in the photo: read the light again and lay the plant's own palette over it
  import colorsys;p=f'b1/{n}cut.png';A=np.asarray(Image.open(p)).astype(np.float32)/255;C=A[...,:3];al=A[...,3];L=C@np.array([.35,.55,.1],np.float32)
  L=L+.9*(L-g(L,A.shape[1]/40))+.6*(L-g(L,A.shape[1]/200));h=(C.max(2)-C.min(2))/(C.max(2)+1e-3);H=np.asarray(Image.fromarray((np.clip(C,0,1)*255).astype(np.uint8)).convert('HSV')).astype(np.float32)[...,0]/255
  m=ss(.35,.55,h)*(np.abs((H-hue+.5)%1-.5)<.07);m=g(m.astype(np.float32),2);v=L[(al>.6)&(m>.5)];l=np.percentile(v,q);t=np.clip((L-l[0])/(l[1]-l[0]),0,1);P=np.array([hx(c) for c in pal]);x=t*(len(pal)-1);i=np.clip(x.astype(int),0,len(pal)-2);f=(x-i)[...,None];R=P[i]*(1-f)+P[i+1]*f
  R=C*(1-m[...,None])+R*m[...,None];Image.fromarray((np.dstack([np.clip(R,0,1),al])*255).astype(np.uint8)).save(f'b1/{n}pcut.png');flower(n+'p',o,W,1.0,sat)

def mapf(n):
  def f(rgb,al):
    p=120;bb=Image.open('b1/'+n+'cut.png').getchannel('A').point(lambda v:255*(v>90)).getbbox();t=Image.open(f'b1/{n}flow.png').crop(bb).resize((al.shape[1]-2*p,al.shape[0]-2*p));return np.pad(np.asarray(t).astype(np.float32)/255,p)
  return f
def TF(n,o,W,pal,wpal,keep,ev,fpal=None,fk=.2,**k):
  global FL;FL=(mapf(n),fpal,fk) if fpal else None;T(n,o,W,pal,'map',wpal,keep,ev,1,**k)
GS=['1d4426','2f7d34','7cc142','c9e85e','f8f8b8'];YS=['b86a08','f0a412','ffc91e','ffe04a','fff6b0'];WS=['34241e','6a4a38','a37c5c','d6b48c','f8e6c6']
GQ=['17403a','236a50','4ba36a','9ad58a','e8f8c8'];VQ=['3d1a78','7a35c8','a85cf0','cf9aff','f2e0ff'];WQ=['43281e','8a5a3c','c89268','ecc8a0','fff0dc']
GR=['1c4a28','2c8438','64c04c','b4e46a','f4fac0'];MP=['7a0c5c','c81e8c','f04cb4','ff8ed2','ffd8f0'];WR=['3c2018','7c4a2e','b98254','e4bc88','fcecd0']
GJ=['12402c','1f7044','4aa84c','9ed85c','eef8b0'];OJ=['a84a08','e8820c','ffb01e','ffd44a','fff2b0'];WJ=['3a3230','75675e','aa9c8c','d8ccb8','f8f0e0']
GG=['0e3c30','147048','30a858','88dc6c','e4f8b8'];WG=['3c2418','84583a','c49a70','eed0a4','fff4dc']
kw=dict(k1=.3,k2=.7,ik=.6,bark=.5,bk=.6,wr=(-.15,1.0))
GI=['2a5a1c','4f9430','8cc63f','c8e860','f4f8b4'];YI=['c9760a','ffae0c','ffcc1e','ffe250','fff8bc'];WI=['32261e','6a5444','a48a70','d8c2a2','f8ecd4']
GP=['1e4634','4a8a52','8cc070','c8e492','f6f8d0'];WP=['4a4630','7e7852','aaa67c','ebe5c6','fffbea']
GB=['163c26','2a6c38','5ca63e','a8d85a','eef6b0'];PB=['9c1454','e03080','ff60a6','ff9ecb','ffe0ee'];WB=['30382a','66724e','9eaa7c','d2d8ae','f4f6de']
GA=['16402c','2c7440','66a83c','aed456','eef4b0'];RA=['6e0f14','b81e1e','e8402c','ff8a5c','ffd0a8'];OA=['8a2410','d8501c','f58a30','ffb860','ffe4b0'];WA=['3a1f1a','7a4636','b57a58','e2b48c','fbe8cc']
GM=['12402e','22704a','4ca060','9cd07c','e8f4b8'];VM=['5a1a8a','a83cc8','ea78d0','ffc4e8','ffffff'];WM=['3a2a30','745860','a88e8e','d8c4bc','f8ece4']
def lift(n,q): return None
IR=['861e70','d848a2','f976be','ffaed9','ffe6f3'];PB_=['163c2c','2b7038','62ad38','a9d64f','f1f6b0'];PW=['4a1a14','8a3420','cc6a40','f2ab74','ffe0b8'];WI2=['3a2320','70493a','a87c5c','d9b48c','f8e4c2'];GPi=['14402e','237a3c','58b13a','b2dc50','f6f3a8']
GQ4=['14402a','25743a','54ac3e','a4da56','f0f6ac'];WJ4=['3a2a28','75584c','b0907a','e0c6aa','faeeda'];GO=['1c4a26','357c36','72b440','bfe064','f6f6b4'];WGO=['4c2e24','8e5c44','c89674','ecc8a4','fff0da'];YG=['a86c08','e6a81a','ffd034','ffe66e','fffbd0']
IW=['a9b0dc','dfe4fa','fbfbff','ffffff','ffffff'];GIW=['4a3f5c','8d86ac','cfd0ec','f6f6ff','ffffff'];GIB=['24523c','4a8a50','86c06a','c4e48a','f6f8cc'];WIB=['2c2630','5c4a54','967e80','ccb4a8','f4e6d8'];GE=['12463e','1f7c62','54b47c','a6dc9a','f2faD8'.lower()];WE=['4a4650','847e80','bcb4ac','e6dfd0','fdf9ee'];GC=['123e34','1f7050','4ca262','98d27e','ecf6bc'];WC=['3a2820','74523c','ac8460','dcb890','f8e8cc'];RC=['8a0c20','cc1a30','f23c48','ff7a78','ffd0c4']
W_=['8a7f86','cbbfc2','f6efe8','ffffff','ffffff']
GCR=['24564c','4a8c72','86c092','c6e8b0','f8fce0'];PCR=['a01860','e23a88','ff6aa8','ffa8cc','ffe6f0'];GJU=['143e28','2a7a3c','6cb84a','b8e070','f8f8c4'];WJU=['5a5650','8e8a7e','c0baa8','e6e0cc','fdf8ea'];OJU=['b06a14','e8a028','ffc852','ffe08a','fff6d0'];VJU=['1c1230','3c2a5c','6a5090','a890c8','e8dcf4']
GGP=['164434','2a8050','60b858','b0e07a','f4f8c0'];WGP=['4a4238','82786a','b8ae9c','e4dcc8','fcf6e6'];GJT=['1c4a30','347a3c','70ac40','b8d860','f4f4b0'];WJT=['3e3230','786660','ac9c94','dcd0c6','f8f2ea'];BJT=['4a1c14','8a3c24','b8623c','e09a6c','fcdcb8']
Q={
'ir1':lambda:TF('ir1','ipe-roxo-1',1400,IR,WI2,.18,.4,**kw),
'ir2':lambda:TF('ir2','ipe-roxo-2',1430,IR,WI2,.18,.4,**kw),'pb2':lambda:TF('pb2','pau-brasil-2',1440,PB_,PW,.36,.4,**kw),'si1b':lambda:TF('si1b','sibipiruna-1',1080,GS,WS,.3,.45,YS,.3,**kw),'pi2b':lambda:TF('pi2b','pitanga-2',1430,GPi,WI2,.26,.3,**kw),
'si0':lambda:TF('si0','sibipiruna-0',620,GS,WS,.34,.3,**kw),
'si1':lambda:TF('si1','sibipiruna-1',1080,GS,WS,.3,.45,YS,.45,**kw),
'si2':lambda:TF('si2','sibipiruna-2',1440,GS,WS,.3,.4,YS,.5,**kw),
'si3a':lambda:bloom('si3a','sibipiruna-3a',860,['c98a0a','f2b01a','ffcb22','ffdc48','ffee9a'],.15),
'si3b':lambda:bloom('si3b','sibipiruna-3b',860,['c98a0a','f2b01a','ffcb22','ffdc48','ffee9a'],.15),
'qu0':lambda:TF('qu0','quaresmeira-0',760,GQ,WQ,.34,.3,**kw),
'qu1':lambda:TF('qu1','quaresmeira-1',1160,GQ,WQ,.28,.5,VQ,.2,**kw),
'qu2':lambda:TF('qu2','quaresmeira-2',1430,GQ,WQ,.28,.5,VQ,.2,**kw),
'qu3a':lambda:flower('qu3a','quaresmeira-3a',980,.75,1.15),
'qu3b':lambda:flower('qu3b','quaresmeira-3b',900,.8,1.2),
'pr0':lambda:TF('pr0','primavera-0',560,GR,WR,.34,.3,**kw),
'pr1':lambda:TF('pr1','primavera-1',1120,GR,WR,.25,.4,MP,.2,**kw),
'pr2':lambda:TF('pr2','primavera-2',1440,GR,WR,.25,.4,MP,.2,**kw),
'pr3a':lambda:bloom('pr3a','primavera-3a',1000,['8a1466','c62a92','ea4cb0','f77cc6','ffbfe2'],.85),
'pr3b':lambda:bloom('pr3b','primavera-3b',1000,['8a1466','c62a92','ea4cb0','f77cc6','ffbfe2'],.85),
'je0':lambda:TF('je0','jeriva-0',700,GJ,WJ,.34,.3,**kw),
'je1':lambda:TF('je1','jeriva-1',1080,GJ,WJ,.28,.5,**kw),
'je2':lambda:TF('je2','jeriva-2',1420,GJ,WJ,.3,.4,OJ,.6,**kw),
'je3':lambda:flower('je3','jeriva-3',1300,.8,1.2),
'gu3c':lambda:flower('gu3c','guaimbe-3a',1080,.75,1.15),
'gu3d':lambda:flower('gu3d','guaimbe-3b',900,1.35,1.35),
'gu0':lambda:TF('gu0','guaimbe-0',860,GG,WG,.34,.25,**kw),
'gu1':lambda:TF('gu1','guaimbe-1',1120,GG,WG,.28,.35,**kw),
'gu2':lambda:TF('gu2','guaimbe-2',1430,GG,WG,.28,.35,**kw),
'ia0':lambda:TF('ia0','ipe-amarelo-0',760,GI,WI,.34,.3,**kw),'ia1':lambda:TF('ia1','ipe-amarelo-1',1150,GI,WI,.24,.45,YI,.1,**kw),'ia2':lambda:TF('ia2','ipe-amarelo-2',1400,GI,WI,.24,.4,YI,.1,**kw),
'ia3a':lambda:bloom('ia3a','ipe-amarelo-3a',1000,['b06406','ee9a0e','ffbe1e','ffd848','fff0a0'],.14),'ia3b':lambda:bloom('ia3d','ipe-amarelo-3b',1150,['b06406','ee9a0e','ffbe1e','ffd848','fff0a0'],.14),
'pf0':lambda:TF('pf0','pau-ferro-0',820,GP,WP,.3,.35,YS,.45,**kw),'pf1':lambda:TF('pf1','pau-ferro-1',1150,GP,WP,.3,.45,YS,.45,**kw),'pf2':lambda:TF('pf2','pau-ferro-2',1440,GP,WP,.3,.4,YS,.45,**kw),
'pf3a':lambda:flower('pf3a','pau-ferro-3a',1050,.7,1.35),'pf3b':lambda:flower('pf3b','pau-ferro-3b',1050,.85,1.1),
'pa0':lambda:TF('pa0','paineira-0',620,GB,WB,.34,.3,**kw),'pa1':lambda:TF('pa1','paineira-1',1150,GB,WB,.3,.45,PB,.35,**kw),'pa2':lambda:TF('pa2','paineira-2',1430,GB,WB,.3,.4,PB,.35,**kw),
'pa3a':lambda:flower('pa3a','paineira-3a',1100,.75,1.25),'pa3b':lambda:flower('pa3b','paineira-3b',1000,.8,1.2),
'ar0':lambda:TF('ar0','aroeira-0',900,GA,WA,.34,.3,OA,.4,**kw),'ar1':lambda:TF('ar1','aroeira-1',1130,GA,WA,.3,.45,RA,.4,**kw),'ar2':lambda:TF('ar2','aroeira-2',1440,GA,WA,.3,.4,RA,.4,**kw),
'ar3a':lambda:flower('ar3a','aroeira-3a',980,.8,1.15),'ar3b':lambda:flower('ar3b','aroeira-3b',760,.8,1.15),
'ma0':lambda:TF('ma0','manaca-0',860,GM,WM,.34,.35,VM,.35,**kw),'ma1':lambda:TF('ma1','manaca-1',1130,GM,WM,.3,.45,VM,.35,**kw),'ma2':lambda:TF('ma2','manaca-2',1420,GM,WM,.3,.4,VM,.35,**kw),
'ma3a':lambda:flower('ma3a','manaca-3a',1250,.85,1.2),'ja0':lambda:TF('ja0','jabuticaba-0',620,GQ4,WJ4,.34,.3,**kw),'ja1':lambda:TF('ja1','jabuticaba-1',1130,GQ4,WJ4,.3,.45,W_,.4,**kw),'ja2':lambda:TF('ja2','jabuticaba-2',1430,GQ4,WJ4,.34,.4,W_,1.,**kw),'ja3a':lambda:flower('ja3a','jabuticaba-3a',900,.8,1.25),'ja3b':lambda:flower('ja3b','jabuticaba-3b',900,.85,1.1),
'go0':lambda:TF('go0','goiabeira-0',860,GO,WGO,.34,.3,**kw),'go1':lambda:TF('go1','goiabeira-1',1130,GO,WGO,.28,.45,W_,.4,**kw),'go2':lambda:TF('go2','goiabeira-2',1420,GO,WGO,.28,.4,YG,.5,**kw),'go3a':lambda:flower('go3a','goiabeira-3a',900,.85,1.3),'go3b':lambda:flower('go3b','goiabeira-3b',900,.8,1.2),
'ib0':lambda:TF('ib0','ipe-branco-0',800,GIB,WIB,.34,.3,**kw),'ib1':lambda:TF('ib1','ipe-branco-1',1100,GIW,WIB,.3,.4,IW,.12,**kw),'ib2':lambda:TF('ib2','ipe-branco-2',1430,GIW,WIB,.3,.4,IW,.12,**kw),'ib3a':lambda:flower('ib3a','ipe-branco-3a',1000,.6,1.),'ib3b':lambda:flower('ib3b','ipe-branco-3b',1000,.55,1.),
'em0':lambda:TF('em0','embauba-0',800,GE,WE,.36,.3,**kw),'em1':lambda:TF('em1','embauba-1',1080,GE,WE,.32,.4,**kw),'em2':lambda:TF('em2','embauba-2',1430,GE,WE,.32,.4,**kw),'em3a':lambda:flower('em3a','embauba-3a',1100,.7,1.3),'em3b':lambda:flower('em3b','embauba-3b',800,.8,1.2),
'ca0':lambda:TF('ca0','caliandra-0',620,GC,WC,.34,.3,**kw),'ca1':lambda:TF('ca1','caliandra-1',1130,GC,WC,.32,.4,RC,.35,**kw),'ca2':lambda:TF('ca2','caliandra-2',1430,GC,WC,.32,.4,RC,.35,**kw),'ca3a':lambda:flower('ca3a','caliandra-3a',1050,1.15,1.25),'ca3b':lambda:flower('ca3b','caliandra-3b',1100,1.05,1.25),
'cr0':lambda:TF('cr0','cravo-do-mato-0',980,GCR,WJT,.34,.3,**kw),'cr1':lambda:TF('cr1','cravo-do-mato-1',1250,GCR,WJT,.32,.35,PCR,.75,**kw),'cr2':lambda:TF('cr2','cravo-do-mato-2',1430,GCR,WJT,.32,.35,PCR,.75,**kw),'cr3a':lambda:flower('cr3a','cravo-do-mato-3a',1000,.85,1.15),'cr3b':lambda:flower('cr3b','cravo-do-mato-3b',1100,.85,1.15),'crb':lambda:TF('crb','cravo-branch',1300,GCR,WI,.34,.4,**kw),
'ju0':lambda:TF('ju0','jucara-0',860,GJU,WJU,.34,.3,**kw),'ju1':lambda:TF('ju1','jucara-1',1130,GJU,WJU,.3,.4,OJU,.4,**kw),'ju2':lambda:TF('ju2','jucara-2',1400,GJU,WJU,.3,.4,VJU,.2,**kw),'ju3a':lambda:flower('ju3a','jucara-3a',1100,.75,1.15),'ju3b':lambda:flower('ju3b','jucara-3b',900,.95,1.1),
'gp0':lambda:TF('gp0','guapuruvu-0',980,GGP,WGP,.34,.3,**kw),'gp1':lambda:TF('gp1','guapuruvu-1',1100,GGP,WGP,.3,.4,YS,.45,**kw),'gp2':lambda:TF('gp2','guapuruvu-2',1430,GGP,WGP,.3,.4,YS,.45,**kw),'gp3a':lambda:flower('gp3a','guapuruvu-3a',760,.8,1.15),'gp3b':lambda:flower('gp3b','guapuruvu-3b',1100,.8,1.25),
'jt0':lambda:TF('jt0','jatoba-0',860,GJT,WJT,.34,.3,**kw),'jt1':lambda:TF('jt1','jatoba-1',1150,GJT,WJT,.3,.4,W_,.7,**kw),'jt2':lambda:TF('jt2','jatoba-2',1430,GJT,WJT,.3,.4,BJT,.6,**kw),'jt3a':lambda:flower('jt3a','jatoba-3a',1000,.75,1.1),'jt3b':lambda:flower('jt3b','jatoba-3b',1000,.8,1.2),
'ma3b':lambda:flower('ma3b','manaca-3b',860,.8,1.3)}
if __name__=='__main__':Q[sys.argv[1]]()
