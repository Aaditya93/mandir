# Makes the picture of the rock under the ship (its shape is drawn in ship.js):
#   finishes/mountain.jpg    weathered rock, 2.7 m a tile, toned to the client's picture: grey-brown with dark stains and tan where it is worn
#   finishes/mountain_n.jpg  its fine relief (normal map, OpenGL direction)
# The rock is "Rock Face 03" from polyhaven.com (CC0). Give the two 2k files: diffuse and OpenGL normal.
# Usage: uv run --with numpy --with pillow python tools/mountain.py rock_face_03_diff_2k.jpg rock_face_03_nor_gl_2k.jpg
import pathlib,sys
import numpy as np
from PIL import Image
OUT=pathlib.Path(__file__).resolve().parent.parent/'assets/finishes'
N=1024
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((N,N),Image.LANCZOS),'f4')/255
def blur(a,s):
 f=np.fft.fftfreq(N);k=np.exp(-2*(np.pi*s)**2*(f[:,None]**2+f[None]**2));return np.real(np.fft.ifft2(np.fft.fft2(a)*k)).astype('f4')
lum=a@np.array([.3,.59,.11],'f4')
# Even out the broad light and dark, so that the repeat does not show, and spread the fine contrast.
d=lum-blur(lum,120);d=np.clip(.5+d/d.std()*.17,0,1)[...,None]
tint=a/np.maximum(lum,.05)[...,None];tint=1+(tint-tint.mean((0,1)))*.7
dark,mid,pale=[np.array(c,'f4') for c in ((.125,.115,.108),(.37,.333,.288),(.60,.525,.43))]
c=np.where(d<.5,dark+(mid-dark)*d*2,mid+(pale-mid)*(d*2-1))*tint
Image.fromarray((np.clip(c,0,1)*255+.5).astype('u1')).save(OUT/'mountain.jpg',quality=88)
n=np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((N,N),Image.LANCZOS),'f4')/127.5-1
n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255+.5).astype('u1')).save(OUT/'mountain_n.jpg',quality=88)
