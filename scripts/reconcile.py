from project_paths import originals_root, project_path, logical_path
import json,re,html
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text(encoding='utf-8-sig'))
def save(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
def plain(t):return html.unescape(re.sub('<[^>]+>',' ',t.replace('<br>','\n'))).strip()
cat=read('data/catalog.json');rev=read('data/needs-review.json');excluded=[];decisions=[]
for c in list(rev):
 id=c['id'].split('-')[-1];reason=c['missing_or_conflicting'][0]
 if id in ['3042','4032']:
  rev.remove(c);excluded.append({'id':c['id'],'source_url':c['source_url'],'reason':reason});decision='исключено'
 elif id in ['1690','3726']:
  rev.remove(c);cat.append(c);c['status']='в наличии';c['status_source']='https://t.me/tsymbalovmarket/'+('1690' if id=='1690' else '4404');decision='в наличии'
  c['missing_or_conflicting'][0]='Год не установлен: 1990 в объявлении, 1994 в закрепе; прибытие подтверждено' if id=='1690' else 'Старый статус в пути обновлён сообщением 4404: ссылка именно на этот экземпляр и текст приехал в Москву'
 else:
  decision='требует проверки'
  if c['id'].startswith('unlinked'):
   title=c['title'];reason=('Строка В ПРОЦЕССЕ не задаёт статус продажи; отдельная карточка не найдена' if 'ПРОЦЕССЕ' in title else 'В закрепе нет ссылки на карточку; список ближайших поступлений 4565 противоречит заголовку наличия')
   c['missing_or_conflicting']=[reason];c['review_sources']=['https://t.me/tsymbalovmarket/1144','https://t.me/tsymbalovmarket/4565']
  if id=='4203':c['review_sources']=['https://t.me/tsymbalovmarket/4203','https://t.me/tsymbalovmarket/4397','https://t.me/tsymbalovmarket/1144'];c['missing_or_conflicting'][0]='4397 подтверждает начало пути; текущий закреп называет наличием, отдельное прибытие не подтверждено'
  if id=='4596':c['missing_or_conflicting']=['Торги 19.11.2026: результат и сохранение предложения после торгов не опубликованы в проверенных источниках']
 decisions.append({'id':c['id'],'decision':decision,'reason':c['missing_or_conflicting'][0],'sources':c.get('review_sources',[c['source_url']])})
existing=read('research/photo-manifest.json');mapping={x['post']:x for x in existing if (project_path(x['path'])).exists()};new=[]
audits=read('research/album-audit.json')+read('research/additional-albums.json')
albums={}
for a in audits:
 groups=[]
 for m in sorted(a['messages'],key=lambda m:m['id']):
  if m['id']<a['id']:continue
  if m['id']!=a['id'] and (m.get('text') or not m['photos']):break
  groups.extend(m['photos'])
 albums[str(a['id'])]=list({x['post']:x for x in groups}.values())
for p in read('research/additional-offers.json'):
 id=str(p['id'])
 if id not in ['4530','4502','4480','3991','4492','4223']:continue
 t=plain(p['text']);review=id in ['4492','4223']
 c={'id':'tsymbalovmarket-'+id,'make':{'4502':'Porsche','4480':'Ferrari','3991':'BMW','4223':'Mercedes-Benz'}.get(id),'model':{'4530':'16M Bianco Avus','4502':'964 turbo 3.6','4480':'296 GTS','3991':'318i G21 LCI','4492':'360 Challenge Stradale / F12 TDF','4223':'G450d MANUFAKTUR'}[id],'year':{'4480':2024,'3991':2023,'4223':2025}.get(id),'price':{'4480':31560000,'3991':4540000}.get(id),'currency':'RUB' if id in ['4480','3991'] else None,'mileage_km':{'4530':4791,'4502':23400,'4480':1600,'3991':33400,'4223':7200}.get(id),'description':t,'source_url':'https://t.me/tsymbalovmarket/'+id,'status':None if review else 'под заказ','status_source':'https://t.me/tsymbalovmarket/'+id,'published_at':p.get('date'),'collected_at':'2026-11-19','photos':[],'missing_or_conflicting':[]}
 if review:c['missing_or_conflicting']=['Смешанный пост: F12 TDF продан, 360 доступен к заказу; фото требуется разделить по экземплярам' if id=='4492' else 'Торги 29.09.2026 уже прошли; исход не указан. Прогнозы ставок и стоимости не являются точной ценой']
 else:c['missing_or_conflicting']=['Неуказанные характеристики не дополнены; цена и доступность отражают публикацию, без подтверждения менеджером']
 (rev if review else cat).append(c)
for c in cat+rev:
 c['checked_at']='2026-11-19';id=c['id'].split('-')[-1]
 if id not in albums:continue
 photos=[];nextindex=max([int(Path(x['path']).stem) for x in existing if x['car']==id]+[0])+1
 for i,p in enumerate(albums[id],1):
  if p['post'] in mapping:x=mapping[p['post']]
  else:
   x=dict(p,car=id,order=i,path=f'originals/{id}/{nextindex:02}.jpg');nextindex+=1;mapping[p['post']]=x;new.append(x)
  photos.append({'path':x['path'].replace('originals/','assets/cars/').replace('.jpg','.webp'),'original':x['path'],'source_url':p['post'],'order':i})
 c['photos']=photos
 # Replace brittle decimal-truncating extraction with complete evidence-bearing paragraphs.
 t=c.get('description','');paragraphs=t.split('\n\n')
 if 'engine' in c:c['engine']=next((x for x in paragraphs if re.search('двигател|мотор',x,re.I)),None)
 if 'condition' in c:c['condition']=next((x for x in paragraphs if re.search('владел|состоян|ДТП|пробег',x,re.I)),None)
save('data/catalog.json',cat);save('data/needs-review.json',rev);save('data/excluded.json',excluded+[{'id':'4492-F12','reason':'F12 TDF — ПРОДАНО','source_url':'https://t.me/tsymbalovmarket/4492'}]);save('research/review-decisions.json',decisions);save('research/missing-photos.json',new)
print('catalog',len(cat),'review',len(rev),'new photos',len(new))
