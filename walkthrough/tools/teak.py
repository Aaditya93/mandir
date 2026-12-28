# One-off: makes ../assets/finishes/teak.jpg, the grain of the wooden furniture, from the Poly Haven texture dark_wood (CC0).
# Only the grain is kept, at an even brightness, so that each piece of furniture sets its own colour. The grain runs up the picture.
# Run: uv run --no-project --with pillow --with numpy python tools/teak.py dark_wood_diff_1k.jpg
import sys,numpy as np
from pathlib import Path
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').rotate(90),'f')/255
a=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4);l=(a@[.2126,.7152,.0722])[...,None]
# Broad differences go, so the repeat of the picture does not show.
n=l.shape[0];f=np.fft.rfft2(l[...,0]);y=np.fft.fftfreq(n)[:,None]*n;x=np.fft.rfftfreq(n)[None]*n;low=np.exp(-(x*x+y*y)/8);low[0,0]=0
l2=np.maximum(l[...,0]-np.fft.irfft2(f*low,s=(n,n))*.8,.004)[...,None]
tone=(l2/l2.mean())**.62;tone=.25*tone/tone.mean();hue=(a/np.maximum(l,1e-4));hue/=hue.mean((0,1));out=np.clip(tone*(1+(hue-1)*.25),0,1)
print('mean for means in light.js:',np.round(out.mean((0,1)),4))
out=np.where(out<.0031308,out*12.92,1.055*out**(1/2.4)-.055)
Image.fromarray((out*255+.5).astype('u1')).save(Path(__file__).resolve().parent.parent/'assets/finishes/teak.jpg',quality=86,optimize=True)
