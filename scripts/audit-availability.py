import json,re,html,urllib.request,concurrent.futures
from pathlib import Path
r=Path.cwd();review=json.loads((r/'data/needs-review.json').read_text(encoding='utf8'));cars=json.loads((r/'data/ui-catalog.json').read_text(encoding='utf8'))
ids={x['id'].split('-')[-1] for x in cars+review if x['id'].startswith('tsymbalovmarket-')}|{'1144','4032','3042','4565'}
def get(id):
 try:
  raw=urllib.request.urlopen('https://t.me/s/tsymbalovmarket/'+id,timeout=20).read().decode();frag=raw.split('data-post="tsymbalovmarket/'+id+'"',1)[1];m=re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>',frag,re.S);body=m.group(1) if m else ''
  return dict(id=id,text=html.unescape(re.sub('<[^>]*>','',body.replace('<br>','\n'))),html=body,links=re.findall(r'href="(https://t.me/tsymbalovmarket/\d+)"',body))
 except Exception as e:return dict(id=id,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:result=list(ex.map(get,sorted(ids)))
(r/'research/availability-2026-11-22.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
for x in result:
 if x['id'] in [a['id'].split('-')[-1] for a in review]+['4032','1144']:print(x['id'],x.get('text',x.get('error'))[:2200])
