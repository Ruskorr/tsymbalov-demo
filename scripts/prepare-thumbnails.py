from pathlib import Path
from PIL import Image
from project_paths import originals_root
import json
r=Path.cwd();cars=json.loads((r/'data/ui-catalog.json').read_text(encoding='utf8'));ar=originals_root()
for c in cars:
 id=c['id'].split('-')[-1]
 for i,p in enumerate(c['photos'],1):
  original=ar/id/f'{i:02}.jpg';src=original if original.exists() else r/p['path'];im=Image.open(src).convert('RGB')
  target=r/'assets/cars'/id/f'{i:02}-thumb.webp'
  if not target.exists():im.thumbnail((160,160));im.save(target,quality=82,method=6)
  p['thumbnail']=target.relative_to(r).as_posix()
 c['cover']=c['photos'][0]['path']
(r/'data/ui-catalog.json').write_text(json.dumps(cars,ensure_ascii=False,indent=2),encoding='utf8')
p=r/'src/main.js';s=p.read_text(encoding='utf8').replace('src="/${p.path}" alt="" loading="lazy" width="64"','src="/${p.thumbnail||p.path}" alt="" loading="lazy" width="64"');p.write_text(s,encoding='utf8')
p=r/'scripts/build.mjs';s=p.read_text();s=s.replace("await copyFile(p.path,'dist/'+p.path);","await copyFile(p.path,'dist/'+p.path);if(p.thumbnail)await copyFile(p.thumbnail,'dist/'+p.thumbnail);");p.write_text(s)
p=r/'scripts/check.mjs';s=p.read_text().replace('c.length,25','c.length,27').replace(')).size,25',')).size,27').replace("length,20","length,22").replace('25 cards','27 cards');s=s.replace('await access(p.path);','{await access(p.path);if(p.thumbnail)await access(p.thumbnail);}')
p.write_text(s)
