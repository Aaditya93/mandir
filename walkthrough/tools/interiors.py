# Turns the artwork made for the rooms into the pictures the model loads (assets/finishes). The artwork is in reference/interiors/textures, which is not in git, so keep the finished files.
# Usage: uv run --with pillow --with numpy tools/interiors.py [folder with the artwork]
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
here = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent / 'reference/interiors/textures'
out = here / 'assets/finishes'

def save(im, name, quality=84):
    im.convert('RGB').save(out / (name + '.jpg'), quality=quality, subsampling=0, optimize=True)
    print(name, im.size, (out / (name + '.jpg')).stat().st_size // 1024, 'KB')

def period(im, lo, hi):
    # The step in pixels at which the picture repeats best, along x. Returns None when nothing repeats well.
    g = np.asarray(im.convert('L').resize((im.width // 2, im.height // 2)), float)
    g -= g.mean()
    best = max(range(lo // 2, hi // 2), key=lambda d: (g[:, d:] * g[:, :-d]).sum() / np.sqrt((g[:, d:] ** 2).sum() * (g[:, :-d] ** 2).sum()))
    score = (g[:, best:] * g[:, :-best]).sum() / np.sqrt((g[:, best:] ** 2).sum() * (g[:, :-best] ** 2).sum())
    return best * 2, score

def art(name, size):
    p = src / (name + '.png')
    if not p.exists():
        print('missing', name)
        return None
    return Image.open(p).convert('RGB')

for name, size in [('mural_tree', (640, 960)), ('mural_fruit', (640, 960)), ('mural_herbs', (640, 960)), ('mural_pond', (1200, 800)), ('mural_lotus', (640, 960)), ('mural_bloom', (1024, 1024)), ('mural_nursery', (1536, 1024)), ('dhurrie_campus', (768, 1152)), ('ceiling_rose', (640, 640)), ('marble_lotus', (768, 768))]:
    im = art(name, size)
    if im: save(im.resize(size, Image.LANCZOS), name)

im = art('floor_lotus', None)
if im:
    # Cut to the outer ring: the model lays it as a round piece.
    a = np.asarray(im, float); ring = (a[..., 0] - a[..., 1] > 40); ys, xs = np.where(ring); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    save(im.crop((x0 + 2, y0 + 2, x1 - 1, y1 - 1)).resize((1024, 1024), Image.LANCZOS), 'floor_medallion', 88)

im = art('border_inlay', None)
if im:
    a = np.asarray(im, float); rows = np.where((a[..., 0] - a[..., 2]).mean(1) > 20)[0]; band = im.crop((0, rows[0], im.width, rows[-1] + 1))
    step, score = period(band, 300, 700); print('border repeats every', step, 'px,', round(score, 2))
    save(band.crop((0, 0, step, band.height)).resize((512, round(512 * band.height / step)), Image.LANCZOS), 'border_inlay', 90)

# The small band of diamonds of the concept pictures: indigo diamonds and maroon triangles on white between sandstone lines. Drawn here, four times as large, and reduced.
W, H = 256 * 4, 256 * 4
im = Image.new('RGB', (W, H), (240, 233, 221)); d = ImageDraw.Draw(im)
for y0, y1, c in [(0, .13, (190, 126, 97)), (.13, .17, (122, 36, 48)), (.83, .87, (122, 36, 48)), (.87, 1, (190, 126, 97))]: d.rectangle([0, H * y0, W, H * y1], fill=c)
d.polygon([(W * .5, H * .22), (W * .80, H * .5), (W * .5, H * .78), (W * .20, H * .5)], fill=(39, 64, 126))
for x in (0, W):
    d.polygon([(x - W * .16, H * .22), (x + W * .16, H * .22), (x, H * .40)], fill=(122, 36, 48)); d.polygon([(x - W * .16, H * .78), (x + W * .16, H * .78), (x, H * .60)], fill=(122, 36, 48))
im = im.resize((256, 256), Image.LANCZOS); a = np.asarray(im, float); a += np.random.default_rng(4).normal(0, 4, a.shape[:2])[..., None]
save(Image.fromarray(a.clip(0, 255).astype('uint8')), 'inlay_diamond', 90)

# Prints and cane repeat of themselves: the picture is cut to a whole number of its own repeats, so no blend is needed.
def beat(im, axis):
    g = np.asarray(im.convert('L').resize((im.width // 2, im.height // 2)), float)
    g = (g - g.mean()) if axis == 1 else (g - g.mean()).T
    n = g.shape[1]
    score = lambda d: (g[:, d:] * g[:, :-d]).sum() / np.sqrt((g[:, d:] ** 2).sum() * (g[:, :-d] ** 2).sum())
    lo = int(n * .55)
    return max(range(lo, int(n * .93)), key=lambda d: score(d) + .02 * d / n) * 2

for name in ('print_maroon', 'print_indigo', 'cane_weave'):
    im = art(name, None)
    if im:
        w, h = beat(im, 1), beat(im, 0)
        print(name, im.size, 'cut to', w, h)
        x, y = (im.width - w) // 2, (im.height - h) // 2
        save(im.crop((x, y, x + w, y + h)).resize((640, 640), Image.LANCZOS), name)
