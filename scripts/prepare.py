import json,re,html
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(p): return json.loads((ROOT/p).read_text(encoding='utf-8-sig'))
def save(p,d): (ROOT/p).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
posts=read('research/announcements.json')
pages=read('research/album-pages.json')
manifest=[]
for p in posts:
    page=next(x for x in pages if x['requested']==p['id'])
    msgs=page['messages']; index=next((i for i,x in enumerate(msgs) if x['id'].endswith('/'+p['id'])),None)
    photos=list(p['photos'])
    if index is not None:
        for following in msgs[index+1:]:
            if following.get('text') or not following['photos']: break
            photos.extend(following['photos'])
    p['photos']=list({x['post']:x for x in photos}.values())
    for i,photo in enumerate(p['photos'],1):
        manifest.append(dict(photo,car=p['id'],order=i,path=f"originals/{p['id']}/{i:02}.jpg"))
save('research/announcements.json',posts)
save('research/photo-manifest.json',manifest)
print('Photos selected',len(manifest))
