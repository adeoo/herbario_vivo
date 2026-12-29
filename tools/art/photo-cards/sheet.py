import sys;from PIL import Image
ids=sys.argv[1].split(',');lv=sys.argv[2];w=int(sys.argv[3]) if len(sys.argv)>3 else 500;h=int(w*2120/1600)
W=Image.new('RGB',(w*len(lv),h*len(ids)),(253,240,210))
for r,i in enumerate(ids):
  for c,l in enumerate(lv):
    try:m=Image.open(f'out/{i}-{l}-all.png').convert('RGBA').resize((w,h),3);W.paste(m,(c*w,r*h),m)
    except FileNotFoundError:pass
W.save('v.png')
