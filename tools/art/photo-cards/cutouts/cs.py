# cs.py <out prefix> <per sheet> <cell> <taxon ids,> [skip] : contact sheets from the CC0 list
import sys,subprocess,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
o,n,cell,tx=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(',');skip=int(sys.argv[5]) if len(sys.argv)>5 else 0;lim=int(sys.argv[6]) if len(sys.argv)>6 else 2
L=[l.rstrip('\n').split('\t') for l in open('/tmp/pb/meta/cc0.tsv')];L=[l for l in L if l[6] in tx][skip:skip+n*lim]
def get(l):
  f=f'/tmp/pb/th/{l[0]}.jpg'
  if not os.path.exists(f):subprocess.run(['curl','-sf','-o',f,f'https://inaturalist-open-data.s3.amazonaws.com/photos/{l[0]}/small.{l[1]}'])
  return f
with ThreadPoolExecutor(24) as p:F=list(p.map(get,L))
c=2000//cell
for s in range(0,len(L),n):
  r=-(-len(L[s:s+n])//c);W=Image.new('RGB',(c*cell,r*cell));d=ImageDraw.Draw(W)
  for k,(l,f) in enumerate(zip(L[s:s+n],F[s:s+n])):
    x,y=k%c*cell,k//c*cell
    try:a=Image.open(f).convert('RGB');a.thumbnail((cell-4,cell-14));W.paste(a,(x,y))
    except Exception:pass
    d.text((x,y+cell-13),l[0]+' '+l[3],fill='white')
  W.save(f'{o}{s//n}.png')
print(len(L))
