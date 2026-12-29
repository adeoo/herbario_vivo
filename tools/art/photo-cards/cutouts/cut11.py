# Art critique fixes (29 Dec 2026) for finished cards.   cut11.py <name>
_s=open('cut10.py').read();exec(_s.split("if __name__")[0] if "if __name__" in _s else _s.rsplit("\n",2)[0] if _s.rstrip().splitlines()[-1].startswith(("globals","{")) else _s)
def png(n): return np.asarray(Image.open(n).convert('RGBA')).astype(np.float32)/255
def grey(n): return np.asarray(Image.open(n).convert('L')).astype(np.float32)/255
def ir2():
  # ipe-roxo Ancestral: same crown, a straight strong trunk instead of the bent one
  P=png('ian3cut.png');h,w=P.shape[:2];W0=grey('ian3wood.png');C=Cv(h+40,w,no)
  C.wood(wrap(h+40,w,[(1085,h+260),(1095,2300),(1130,1900),(1170,1620),(1205,1400)],[300,236,182,160,120],'ia',500))
  q=np.zeros_like(C.D);q[:h]=P;yy=np.mgrid[:h+40,:w][0];q[...,3]*=np.clip((1490-yy)/40.,0,1);wd=np.zeros((h+40,w),np.float32);wd[:h]=W0;wd*=q[...,3];lay(C.D,q);C.leaf=np.maximum(C.leaf,q[...,3]-wd);C.wd=np.maximum(C.wd*(1-q[...,3]),wd);C.end('ir2',55,h+20)
def pb2():
  # pau-brasil Ancestral: one full round crown instead of two stacked ones
  c=png('panccut.png');c=c.copy();c[640:]=0;yy,xx=np.mgrid[:c.shape[0],:c.shape[1]];c[...,3]*=~((yy>560)&(xx>560)&(xx<860));A=crop(c);h,w=A.shape[:2]
  L=piece(A,A[...,3],[(0,330),(200,160),(420,40),(760,60),(900,300),(820,560),(400,600),(100,560)],(0,0));L=crop(L);Rr=crop(piece(A,A[...,3],[(700,40),(1000,60),(1250,160),(1480,300),(1500,480),(1250,560),(900,560),(720,360)],(0,0)))
  T=png('pan3cut.png').copy();T[:900]=0;W0=grey('pan3wood.png');T[...,3]*=np.maximum(W0,0);H,W=2150,2050;C=Cv(H,W,no);ox,oy=240,200
  C.put(A,1010,760,1.25,1,0,.6);q=np.zeros_like(C.D);q[oy:oy+1760,ox:ox+1500]=T;q[1100:1320]=0;C.wood(wrap(H,W,[(ox+660,1500),(ox+640,1250),(ox+620,1000)],[118,112,90],'pb')) if 'pb' in SRC else None;q[oy:oy+1760,ox:ox+1500]=T;C.wood(q)
  for l in[(L,1360,380,.95,1,-10),(Rr,640,420,.95,1,8),(A,1000,420,.78,0,0),(L,420,880,.85,0,8),(Rr,1620,860,.95,0,-6),(L,1330,700,.95,1,-4),(Rr,720,720,1.0,1,10),(A,1010,950,1.05,0,0),(L,1000,620,.8,0,6),(L,960,1180,.5,0,4),(Rr,820,1200,.45,1,0),(Rr,1200,1190,.42,0,0)]:C.put(*l)
  dome(C,egg(1010,720,960,690,.92,seed=5),26);C.end('pb2',55)
def si1b():
  # sibipiruna Bloom: it is called Bloom, so it gets its real yellow flower spikes
  D=png('b1/si1cut.png');wd=grey('b1/si1wood.png');fl=grey('b1/si1flow.png');sh=grey('b1/si1shade.png');J=np.clip(img('209435305'),0,1)**.9;R,Gr,B,Y=ch(J);s=nd.binary_opening((B>R+.05)&(B>Gr-.02),iterations=1);m=keep(holes(~s,200),3000);a=nd.gaussian_filter(m.astype(np.float32),1);F=fg(J,a);pc=lambda l:crop(piece(F,a,l,(0,0)))
  S=[pc(l) for l in([(300,140),(700,120),(820,330),(640,520),(320,500),(220,330)],[(800,130),(1180,150),(1300,400),(1100,560),(820,520),(740,330)],[(1300,420),(1640,360),(1800,600),(1700,860),(1380,820),(1260,640)])];h,w=wd.shape;keepw=wd>.5
  for i,(x,y,k,ro) in enumerate([(430,190,.4,-10),(560,90,.46,6),(840,110,.44,10),(1040,220,.38,16),(370,400,.34,-14),(470,300,.44,0),(760,330,.42,-6),(1000,450,.38,8),(400,580,.34,10),(620,540,.36,-8),(1120,620,.32,12),(270,700,.3,-10),(420,780,.32,4),(900,700,.34,0)]):
    q,al=over(D,S[i%3],x,y,1.,i%2,ro,k);y_=soft(yelm(D[q][...,:3]),1.2)*al;fl[q]=fl[q]*(1-al)+y_;wd[q]*=1-al
  D=D.astype(np.float32);fin('si1b',D,wd,sh,fl)
def pi2b():
  # pitanga Ancestral: rounder and taller crown, no hanging corner
  P=png('b1/pi2cut.png');W0=grey('b1/pi2wood.png');h,w=W0.shape;lf=P.copy();lf[...,3]*=1-W0;pc=lambda l:crop(piece(lf,lf[...,3],l,(0,0)));A=pc([(300,330),(560,220),(800,60),(1100,40),(1290,140),(1290,520),(1180,760),(700,740),(330,680)]);B=pc([(20,540),(200,330),(420,300),(600,420),(640,700),(420,800),(120,790)]);E=pc([(520,300),(820,160),(1000,200),(1050,520),(900,700),(600,660)])
  H,W=1560,1600;C=Cv(H,W,no);ox,oy=130,330;q=np.zeros_like(C.D);w0=np.zeros((H,W),np.float32);q[oy:oy+h,ox:ox+w]=P;w0[oy:oy+h,ox:ox+w]=W0
  for l in[(A,760,470,.9,1,0,.8),(B,320,780,1.,0,0,.8),(B,1290,800,1.,1,0,.8)]:C.put(*l)
  wq=q.copy();wq[...,3]*=w0;C.wood(wq);q[...,3]*=1-w0;q[...,3]*=~pol(q,[(1080,1140),(1500,900),(1560,1400),(1120,1400)]);lay(C.D,q);C.leaf=np.maximum(C.leaf,q[...,3])
  for l in[(E,560,420,.95,0,-8),(B,1350,700,.85,1,-6),(E,980,330,.9,1,6),(A,800,440,.62,0,-4),(B,1240,950,.7,1,8),(E,1200,520,.8,0,12),(B,420,650,.7,0,10),(E,700,1010,.7,0,0),(E,900,1050,.62,1,0),(B,560,1080,.5,0,0)]:C.put(*l)
  dome(C,egg(790,650,745,610,.98,seed=8),20);C.end('pi2b',40)
def ir1():
  # ipe-roxo Bloom: the shaded half of the crown gets the same light as the sunny half
  P=png('ipecut3.png');W0=grey('ipetrunk.png');c,a=P[...,:3],P[...,3];m=soft(pinkm(c)&(a>.8),2)*(a>.8);g=lambda x,s:nd.gaussian_filter(x.astype(np.float32),s);n=g(m,26)+1e-3;D=P.copy()
  y=c.mean(2);lm=g(y*m,26)/n;sd=np.sqrt(g((y-lm)**2*m,26)/n)+.03;T,SD=np.percentile(lm[m>.5],85),np.percentile(sd[m>.5],80);ny=np.clip(T+(y-lm)*np.clip(SD/sd,.7,2.2),0.05,1);k=(ny/(y+.02))[...,None];hue=np.array([1.22,.72,1.06],np.float32);col=np.clip(c*k*.45+ny[...,None]*hue*.55,0,1);w=(g(m,2)*np.clip((T-lm)/.08,0,1))[...,None];D[...,:3]=c*(1-w)+col*w
  wd=np.clip(W0*(1-1.4*g(m,2)),0,1);fin('ir1',D.astype(np.float32),wd)
globals()[sys.argv[1]]()
