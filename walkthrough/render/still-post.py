# Camera finish for the pictures of still.py: soft glow, slight vignette, fine grain. Usage: uv run --no-project --with pillow --with numpy python still-post.py in.png out.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im,'f')/255
hot=np.clip((a-.80)/.2,0,1)*a;g=sum(np.asarray(Image.fromarray((hot*255).astype('u1')).filter(ImageFilter.GaussianBlur(W*q)),'f')/255*k for q,k in((.004,.10),(.018,.09)))
a=1-(1-a)*(1-g);y,x=np.mgrid[-1:1:H*1j,-1:1:W*1j];a*=(1-.13*np.clip((x*x+y*y)/2,0,1)**1.4)[...,None]
r=np.random.default_rng(3);n=r.normal(0,1,(H,W,1))*.7+r.normal(0,1,(H,W,3))*.3;l=a.mean(2,keepdims=True);a+=n*.011*(1-.6*l)
Image.fromarray((a.clip(0,1)*255+.5).astype('u1')).save(sys.argv[2],quality=94)
