import json,re,html
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text(encoding='utf-8-sig'))
def save(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
def match(pattern,t):
 m=re.search(pattern,t,re.I);return m.group(1).strip() if m else None
def number(s):return int(re.sub(r'\D','',s)) if s else None
posts=read('research/announcements.json'); links=read('research/availability-list.json')['links']
issues={'3042':'В закрепе, но в объявлении ПРОДАНО','4032':'В закрепе, но СНЯТ С ПРОДАЖИ','4176':'В закрепе наличия, но производство запланировано на январь 2027; изображения конфигуратора не доказывают внешний вид готовой машины','3726':'В закрепе наличия, но исходное объявление В ПУТИ; требуется сопоставить обновление 4404','4404':'В закрепе наличия, но В ПУТИ; три разных Porsche нельзя объединять','1690':'Год в закрепе 1994, в объявлении 1990; есть старое В ПУТИ и обновление Прибыла в Москву','4203':'В закрепе наличия, но выкуплен и ожидает отправку','3184':'Групповое предложение более 10 машин: нельзя представить одним экземпляром','4378':'Предложен только обмен, не обычная продажа'}
validation={x['path']:x for x in read('research/photo-validation.json')}
catalog=[];review=[]
for p in posts:
 t=p['text'];id=p['id'];title=next(x['title'] for x in links if x['url'].endswith('/'+id));parts=[x.strip() for x in title.split('|')]; name=parts[0]; year=number(parts[1]) if len(parts)>1 and re.fullmatch(r'\d{4}',parts[1]) else None
 price=number(match(r'Стоимость:\s*([\d\s]+)\s*руб',t));mileage=number(match(r'пробег[^\d\n]{0,35}([\d ]+)\s*км',t))
 car={'id':'tsymbalovmarket-'+id,'make':name.split()[0],'model':' '.join(name.split()[1:]),'year':year,'price':price,'currency':'RUB' if price else None,'mileage_km':mileage,'engine':match(r'((?:бензинов\w*\s+)?двигател[^\n.]+)',t),'power_hp':number(match(r'(\d+)\s*л\.с',t)),'fuel':'бензин' if re.search('бензинов',t,re.I) else ('дизель' if re.search('дизель',t,re.I) else None),'transmission':match(r'((?:АКПП|МКПП|РКПП|КПП|PDK|SMG-1|M DCT)[^,\n.]{0,35})',t),'drive':match(r'((?:полным|задним|передним|полный|задний|передний) привод\w*)',t),'body':match(r'(кабриолет|седан|универсал|купе|внедорожник|минивэн)',t),'color':match(r'(?:цвет(?:ом)? кузова|Окрашен[^–]+–)\s*[—–-]?\s*([^\n.]+)',t),'trim':match(r'(?:Основные опции:|Богатая комплектация|Бескомпромиссное оснащение)([\s\S]+?)(?:Стоимость:|Контакты)',t),'description':t,'condition':t.split('\n\n')[2] if len(t.split('\n\n'))>2 else None,'status':'в наличии' if id not in issues else None,'source_url':'https://t.me/tsymbalovmarket/'+id,'published_at':p.get('date'),'collected_at':'2026-11-18','status_source':'https://t.me/tsymbalovmarket/1144','missing_or_conflicting':[],'photos':[]}
 if id in issues:car['missing_or_conflicting'].append(issues[id])
 if id=='3541':car['mileage_km']=113865
 if id=='1690':car['year']=None
 if id=='3184':car['year']=None;car['price']=None;car['mileage_km']=None
 for i,photo in enumerate(p['photos'],1):
  path=f'originals/{id}/{i:02}.jpg';v=validation.get(path,{})
  if 'duplicate_of' in v:v=validation.get(v['duplicate_of'],{})
  if v.get('optimized') and not any(x['path']==v['optimized'] for x in car['photos']):car['photos'].append({'path':v['optimized'],'original':v['path'],'source_url':photo['post'],'order':i})
 for field in ['year','price','mileage_km','engine','power_hp','fuel','transmission','drive','body','color','trim']:
  if car[field] is None:car['missing_or_conflicting'].append('Не установлено поле '+field+'; см. исходный текст')
 if len(parts)>2 and mileage and number(parts[2]) and mileage!=number(parts[2]):car['missing_or_conflicting'].append('Пробег в закрепе: '+parts[2]+'; в карточке использован точный пробег из объявления')
 (review if id in issues else catalog).append(car)
for title in ['BMW M340iX | 2019 | 109 000 км','BMW M3 3.0 | В ПРОЦЕССЕ','MERCEDES W126 300 SE | В ПРОЦЕССЕ','SUBARU 22B | В ПРОЦЕССЕ','BUGATTI EB110 | В ПРОЦЕССЕ','ALPINA B6 | В ПРОЦЕССЕ','BMW M6 V10 | В ПРОЦЕССЕ','BMW M5 V10 | В ПРОЦЕССЕ','MERCEDES CLA | 2017 | 106 000 км']:
 review.append({'id':'unlinked-'+str(len(review)),'title':title,'status':None,'source_url':'https://t.me/tsymbalovmarket/1144','collected_at':'2026-11-18','photos':[],'missing_or_conflicting':['В закрепе отсутствует ссылка на отдельное объявление; статус В ПРОЦЕССЕ не интерпретирован']})
for channel in read('research/three-months.json'):
 for p in channel['messages']:
  if p['id']=='tsymbalovmarket/4596':review.append({'id':'tsymbalovmarket-4596','make':'BMW','model':'M5 E39','year':2000,'mileage_km':40421,'status':None,'source_url':'https://t.me/'+p['id'],'published_at':p.get('date'),'collected_at':'2026-11-18','photos':[],'missing_or_conflicting':['Предложение выкупа с торгов 19.11.2026; явно не назван статус под заказ; требуется проверка'],'description':html.unescape(re.sub('<[^>]+>',' ',p.get('text','')))})
save('data/catalog.json',catalog);save('data/needs-review.json',review)
print('Catalog',len(catalog),'review',len(review))
