from project_paths import originals_root, project_path, logical_path
import json,base64,hashlib
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
R=Path(__file__).resolve().parents[1]
seen={}; result=[]
for batch in sorted((R/'research/tmp').glob('photos-*.json')):
    for item in json.loads(batch.read_text(encoding='utf-8-sig')):
        if 'data' not in item: result.append(item); continue
        data=base64.b64decode(item['data'].split(',',1)[1]); h=hashlib.sha256(data).hexdigest()
        p=project_path(item['path']);p.parent.mkdir(parents=True,exist_ok=True)
        if h in seen: result.append({'path':item['path'],'duplicate_of':seen[h]}); continue
        if not p.exists(): p.write_bytes(data)
        seen[h]=item['path']
        with Image.open(p) as im:
            im.load(); size=im.size
            dest=R/'assets/cars'/p.parent.name/(p.stem+'.webp');dest.parent.mkdir(parents=True,exist_ok=True)
            im=ImageOps.exif_transpose(im);im.thumbnail((1600,1600));im.save(dest,'WEBP',quality=86,method=6) if not dest.exists() else None
        result.append({'path':item['path'],'optimized':dest.relative_to(R).as_posix(),'sha256':h,'width':size[0],'height':size[1]})
(R/'research/photo-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print('Processed',len(result),'unique',len(seen),'errors',sum('error' in x for x in result))

