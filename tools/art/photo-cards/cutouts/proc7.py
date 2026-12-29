# proc7.py <key> : batch 1, photo cut-out -> sticker picture in k/
import sys
_s=open('proc6.py').read().split("J[sys.argv[1]]()")[0].replace("SH={'ian3':'ian3shade.png','pan3':'pan3shade.png'}.get(sys.argv[1])","SH=None");exec(_s)
GC=['123f3a','1c7552','4fb257','a8de6c','f0fac4'];GD=['23402a','47792f','8aba3a','cde468','f9f9c8'];GP=['14402e','237a3c','58b13a','b2dc50','f6f3a8'];WC=['3a2320','70493a','a87c5c','d9b48c','f8e4c2'];WD=['4a2a1e','94603f','d39c70','f3cfa6','fff2de'];CRM=['c79a62','f2dfb0','fff8e2','ffffff','ffffff']
def T(n,o,W,pal,wood,wpal,keep,ev,sh=False,**k):
  global SH;SH='b1/'+n+'shade.png' if sh else None;treat3('b1/'+n+'cut.png',W,pal,'k/'+o+'.png',wf('b1/'+n) if wood=='map' else wood,wpal,keep,ev,**k)
def flower(n,o,W,gam=.75,sat=1.15,lift=1.0,ink=.25,sc=2):
  # flowers and fruits keep their own photo colours, only clearer, plus the outlines
  rgb,al=load('b1/'+n+'cut.png',W*sc,60*sc);rgb=rgb.astype(np.float32);al=ss(.3,.75,al.astype(np.float32));Y=rgb.mean(2);v=Y[al>.6];hi=np.percentile(v,97);C=np.clip(rgb/hi,0,1)**gam*lift
  m=C.mean(2,keepdims=True);C=np.clip(m+(C-m)*sat,0,1);L=C.mean(2);d=np.clip((L-g(L,1.5*sc))*.9+(L-g(L,6*sc))*.35,-.2,.2);C=np.clip(C+d[...,None],0,1)
  k0=ss(.05,.16,g(L,4.5*sc)-g(L,1.2*sc))*al;C=C*(1-k0[...,None]*ink)+hx('5a2a1c')*k0[...,None]*ink
  D=nd.distance_transform_edt(al<.5)/sc;sd=g(D,3.5*sc);thin=ss(4.5,3,g(D,sc));cr=ss(20.8,19.2,sd);k=ss(26.8,25.2,sd);O=INK*(1-cr[...,None])+CREAM*cr[...,None];O=O*(1-thin[...,None])+INK*thin[...,None];O=O*(1-al[...,None])+C*al[...,None];save(O,np.maximum(k,al),'k/'+o+'.png');print(o)
Q={
'cl0':lambda:T('cl0','clusia-0',620,GC,none,WC,.35,.3,k1=.3,k2=.6,ik=.5),
'cl1':lambda:T('cl1','clusia-1',1130,GC,none,WC,.34,.35,1,k1=.3,k2=.7,ik=.65),
'cl2':lambda:T('cl2','clusia-2',1370,GC,'map',WC,.30,.55,k1=.35,k2=.8,ik=.6,bark=.35,bk=.9,wr=(-.15,.9)),
'cl3a':lambda:flower('cl3a','clusia-3a',900,.7,1.35),
'cl3b':lambda:flower('cl3b','clusia-3b',760,.6,1.35),
'de0':lambda:T('de0','dedaleiro-0',620,GD,'map',WD,.36,.35,k1=.3,k2=.7,ik=.5,bark=.5,bk=.4),
'de1':lambda:T('de1','dedaleiro-1',900,GD,'map',WD,.34,.3,1,k1=.3,k2=.7,ik=.6,bark=.5,bk=.6,wr=(-.2,1.1)),
'de2':lambda:T('de2','dedaleiro-2',1420,GD,'map',WD,.32,.4,1,k1=.3,k2=.7,ik=.6,bark=.5,bk=.7,wr=(-.2,1.1)),
'de3':lambda:flower('de3','dedaleiro-3',1500,.65,1.25),
'pi0':lambda:T('pi0','pitanga-0',760,GP,none,WC,.4,.25,k1=.3,k2=.6,ik=.45),
'pi1':lambda:T('pi1','pitanga-1',1240,CRM,'map',WC,.18,.25,1,k1=.25,k2=.5,ik=.25,bark=.6,bk=.6,wr=(-.3,1.1)),
'pi2':lambda:T('pi2','pitanga-2',1420,GP,'map',WC,.26,.3,1,k1=.3,k2=.6,ik=.6,bark=.6,bk=.6,wr=(-.3,1.1)),
'frB':lambda:flower('frB','pitanga-fr',420,.75,1.2),
'pi3':lambda:flower('pi3','pitanga-3',1250,.98,1.25)}
if __name__=='__main__':Q[sys.argv[1]]()
