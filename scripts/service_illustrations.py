from pathlib import Path
import json
p=Path('data/services.json');s=json.loads(p.read_text(encoding='utf-8'));c=json.loads(Path('data/ui-catalog.json').read_text(encoding='utf-8'))
for x in s:
 if not x['photos']:
  chosen=next((a for a in c if (a['status']=='под заказ' if x['id']=='import' else a['id'].endswith('1294') if x['id']=='classic' else a['id'].endswith('2990'))),c[0])
  x['photos']=[v['path'] for v in chosen['photos'][:4]];x['sources'].append(chosen['source_url']);x['image_note']='Автомобили и детали из публикаций компании. Иллюстрации, не отдельные выполненные заказы.'
p.write_text(json.dumps(s,ensure_ascii=False,indent=2),encoding='utf-8')
