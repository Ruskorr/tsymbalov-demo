import json,re,urllib.request,concurrent.futures,html
from pathlib import Path
cars=json.loads(Path('data/ui-catalog.json').read_text('utf-8'))
def check(c):
 expected={int(re.search(r'/(\d+)\?single',p['source_url']).group(1)) for p in c['photos']};lo,hi=min(expected),max(expected);found=set();blocks={};errors=[]
 for anchor in sorted({lo,hi}):
  try:
   raw=urllib.request.urlopen('https://t.me/s/tsymbalovmarket/'+str(anchor),timeout=15).read().decode();parts=re.split(r'data-post="tsymbalovmarket/(\d+)"',raw)
   for i in range(1,len(parts),2):
    mid=int(parts[i]);body=parts[i+1];ids={int(x) for x in re.findall(r'class="tgme_widget_message_photo_wrap[^>]*href="https://t.me/tsymbalovmarket/(\d+)\?single"',body)}
    # Attribute order differs in some Telegram layouts.
    if not ids:ids={int(x) for x in re.findall(r'href="https://t.me/tsymbalovmarket/(\d+)\?single"[^>]*class="tgme_widget_message_photo_wrap',body)}
    found.update(ids);text=re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>',body,re.S);blocks[mid]={'photos':sorted(ids),'text':html.unescape(re.sub('<[^>]*>',' ',text.group(1)))[:250] if text else ''}
  except Exception as e:errors.append(str(e))
 relevant={k:v for k,v in blocks.items() if lo<=k<=hi+10};candidates=[x for k,v in relevant.items() if k<=hi or not v['text'] for x in v['photos'] if lo<=x<=hi+10 and x not in expected]
 return {'car':c['id'],'saved':len(expected),'expectedSourceIds':sorted(expected),'missingInSourceResponse':sorted(expected-found),'additionalCandidates':sorted(set(candidates)),'relatedPosts':relevant,'errors':errors}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:result=list(pool.map(check,cars))
Path('research/album-check-2026-11-22.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf-8')
print(json.dumps([{k:x[k] for k in ['car','saved','missingInSourceResponse','additionalCandidates','errors']} for x in result],ensure_ascii=False))
