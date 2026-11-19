import json,re
from pathlib import Path
R=Path.cwd();cars=json.loads((R/'data/catalog.json').read_text(encoding='utf-8-sig'))
for c in cars:
 c['make']={'BMW':'BMW','ALPINA':'Alpina','MERCEDES':'Mercedes-Benz','VW':'Volkswagen','AUDI':'Audi','PORSCHE':'Porsche','NISSAN':'Nissan','KIA':'Kia','BENTLEY':'Bentley'}.get(c.get('make'),c.get('make'))
 t=c.get('description','').split('Контакты')[0].split('Стоимость:')[0]
 t=re.sub(r'@\w+|#\w+','',t)
 if c['id'].endswith('4492'):t='Ferrari 360 Challenge Stradale. Доступен к заказу в формате офф-маркет предложения.'
 if c['id'].endswith('1690'):t='Alpina B10 Bi-Turbo. Прибыла в Москву. Пробег 56 250 км.'
 if c['id'].endswith('3726'):t=t.replace('В пути','').replace('В Москве через три недели, доступен к бронированию.','')
 t=re.sub(r'Гаранти[^\n]*|инвест потенциал[^\n]*','',t,flags=re.I)
 c['description']=t.strip();c['engine']=None
 c['transmission']=next((v for v in ['АКПП','МКПП','DCT','PDK','SMG'] if v in (c.get('transmission') or '')),None)
 c['drive']=next((v for k,v in [('полн','Полный'),('задн','Задний'),('передн','Передний')] if k in (c.get('drive') or '')),None)
 for p in c['photos']:p.pop('original',None)
(R/'data/ui-catalog.json').write_text(json.dumps(cars,ensure_ascii=False,indent=2),encoding='utf-8')
services=[('selection','Подбор и диагностика','Помогаем найти и проверить автомобиль.',['Подбор под ключ','Выездная диагностика','Сопровождение сделки']),('import','Цымбалов Импорт','Автомобили под заказ. Обсудите с менеджером желаемую модель и условия доставки.',['Поиск автомобиля','Импорт автомобилей']),('sale','Комиссионная продажа','Поможем с продажей вашего автомобиля.',['Комиссионная продажа']),('classic','Цымбалов Классика','Редкие автомобили в уникальном состоянии.',['Коллекционные автомобили']),('detailing','Ц Детейлинг','Уход за автомобилем и внимание к деталям.',['Защитная оклейка']),('parts','Ц Запчасти','Обратитесь к менеджеру по вопросу запчастей.',['Запчасти'])]
out=[]
for id,name,desc,items in services:
 out.append(dict(id=id,name=name,description=desc,items=items,contact='tsymbalovauto' if id=='classic' else 'tsymbalov_manager',phone='+79267870549' if id=='classic' else '+79299288992',sources=['https://tsymbalov-auto.ru/'],photos=[]))
(R/'data/services.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
