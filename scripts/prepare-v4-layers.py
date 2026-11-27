from PIL import Image,ImageFilter,ImageChops,ImageDraw
from pathlib import Path
for p in Path('research/final-v4').rglob('*.png'):
 im=Image.open(p).convert('RGBA');a=im.getchannel('A');seed=a.point(lambda x:255 if x>=230 else 0)
 if p.stem not in ['part-spring','part-piston']:
  outside=seed.copy();ImageDraw.floodfill(outside,(0,0),128);seed=outside.point(lambda x:0 if x==128 else 255)
 mask=seed.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2));im.putalpha(mask if p.stem=='commission-covered-car' else ImageChops.multiply(a,mask))
 im=im.crop(im.getbbox());im.thumbnail((900,700));im.save(Path('assets/scene-layers')/(p.stem+'.webp'),lossless=True,method=6)

