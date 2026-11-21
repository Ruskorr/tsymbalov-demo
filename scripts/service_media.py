from project_paths import originals_root, project_path, logical_path
import json,base64
from pathlib import Path
from PIL import Image
R=Path.cwd();p=R/'research/service-download.tmp';items=json.loads(p.read_text(encoding='utf-8-sig'))
(originals_root()/'services').mkdir(exist_ok=True);(R/'assets/services').mkdir(exist_ok=True)
for x in items:
 dest=project_path(f"originals/services/detail-{x['i']}.jpg")
 if not dest.exists():dest.write_bytes(base64.b64decode(x['data'].split(',')[1]))
 Image.open(dest).save(R/f"assets/services/detail-{x['i']}.webp",'WEBP',quality=86)
p.unlink()
s=json.loads((R/'data/services.json').read_text(encoding='utf-8'))
for x in s:
 x['sources']=['https://t.me/tsymbalov_auto/2098']
 if x['id']=='detailing':x.update(contact='tsymbalovauto',photos=[f'assets/services/detail-{i}.webp' for i in range(len(items))],items=['Полная и частичная оклейка','Полировка','Уход за кожей','Керамическое покрытие'],sources=['https://t.me/tsymbalov_auto/2490','https://t.me/tsymbalov_auto/2227'])
 if x['id']=='classic':x['items'].append('Хранение коллекционных автомобилей')
 if x['id']=='parts':x['items']=['Запчасти и покрышки из Германии']
 if x['id']=='import':x['sources'].append('https://t.me/tsymbalov_auto/1815')
(R/'data/services.json').write_text(json.dumps(s,ensure_ascii=False,indent=2),encoding='utf-8')
