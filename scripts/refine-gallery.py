"""One-pass gallery conversion from retained source; never upscale or sharpen."""
from pathlib import Path
from PIL import Image,ImageOps,ImageChops,ImageStat
import json,math,io
from project_paths import originals_root
root=Path.cwd();cars=json.loads((root/'data/ui-catalog.json').read_text('utf-8'));archive=originals_root();stats=[]
for c in cars:
 id=c['id'].split('-')[-1]
 for i,p in enumerate(c['photos'],1):
  source=archive/id/f'{i:02}.jpg'
  if not source.exists():continue
  im=ImageOps.exif_transpose(Image.open(source)).convert('RGB');im.thumbnail((1920,1920));dest=root/p['path'];before=dest.stat().st_size
  if i==1:
   samples={}
   for quality in [86,92]:
    b=io.BytesIO();im.save(b,'WEBP',quality=quality,method=6);b.seek(0);test=Image.open(b).convert('RGB');mse=sum(v*v for v in ImageStat.Stat(ImageChops.difference(im,test)).rms)/3;samples[str(quality)]={'bytes':len(b.getvalue()),'psnr':round(10*math.log10(255**2/mse),2)}
   stats.append({'car':id,'sourceSize':im.size,'samples':samples})
   cover=dest.with_name('cover.webp');small=im.copy();small.thumbnail((400,400));small.save(cover,quality=88,method=6);c['coverSmall']=cover.relative_to(root).as_posix()
  im.save(dest,'WEBP',quality=92,method=6)
  p['width'],p['height']=im.size
(root/'research/gallery-conversion-2026-11-22.json').write_text(json.dumps(stats,indent=2),'utf-8');(root/'data/ui-catalog.json').write_text(json.dumps(cars,ensure_ascii=False,indent=2),'utf-8');print('Converted from source:',sum(len(c['photos']) for c in cars),'photos; samples:',len(stats))
