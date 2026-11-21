from project_paths import originals_root, project_path, logical_path
import json,base64,hashlib
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text(encoding='utf-8-sig'))
def save(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
for x in read('research/tmp/new-photos.json'):
 if 'data' not in x:continue
 p=project_path(x['path']);p.parent.mkdir(parents=True,exist_ok=True)
 if not p.exists():p.write_bytes(base64.b64decode(x['data'].split(',',1)[1]))
 q=R/x['path'].replace('originals/','assets/cars/').replace('.jpg','.webp');q.parent.mkdir(parents=True,exist_ok=True)
 if not q.exists():Image.open(p).save(q,'WEBP',quality=86,method=6)
manifest=read('research/photo-manifest.json')+read('research/missing-photos.json');save('research/photo-manifest.json',manifest)
hashes={};validation=[]
for p in sorted((originals_root()).rglob('*.jpg')):
 h=hashlib.sha256(p.read_bytes()).hexdigest()
 with Image.open(p) as im:im.load();w,ht=im.size
 path=logical_path(p);q=path.replace('originals/','assets/cars/').replace('.jpg','.webp')
 item={'path':path,'optimized':q,'sha256':h,'width':w,'height':ht}
 if h in hashes:item['duplicate_of']=hashes[h]
 else:hashes[h]=path
 validation.append(item)
save('research/photo-validation.json',validation)
for name in ['catalog','needs-review']:
 d=read('data/'+name+'.json');assert len({c['id'] for c in d})==len(d)
 for c in d:
  for p in c.get('photos',[]):assert (R/p['path']).is_file(),p['path']
photos=sorted((R/'assets/cars').rglob('*.webp'))
for part in range(0,len(photos),100):
 group=photos[part:part+100];sheet=Image.new('RGB',(1200,((len(group)+9)//10)*110),'white');draw=ImageDraw.Draw(sheet)
 for i,p in enumerate(group):
  with Image.open(p) as im:im.load();thumb=ImageOps.contain(im,(118,88));sheet.paste(thumb,((i%10)*120,(i//10)*110))
  draw.text(((i%10)*120,(i//10)*110+89),p.parent.name+'/'+p.stem,fill='black')
 sheet.save(R/f'research/tmp/contact-{part//100}.jpg')
print('photos',len(photos),'duplicates',sum('duplicate_of' in x for x in validation))

