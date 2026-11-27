from PIL import Image,ImageDraw
from pathlib import Path
q=Path('research/qa-final-v4')
for k in ['hero','import','sale','detailing','parts']:
 out=Image.new('RGB',(1200,440),'#10151d');d=ImageDraw.Draw(out)
 for i,p in enumerate([Path('research/qa-assets-v2')/f'{k}-1440.png',q/f'{k}-1440.png']):
  im=Image.open(p);im.thumbnail((600,400));out.paste(im,(i*600,(440-im.height)//2+10));d.text((i*600+10,10),'BEFORE' if not i else 'AFTER',fill='white')
 out.save(q/f'{k}-comparison.jpg',quality=92)
for name in ['hover','tap']:
 frames=[]
 for state in ['off','on','off']:
  im=Image.open(q/f'{name}-{state}.png').convert('RGB');im.thumbnail((640,450));frames.append(im)
 frames[0].save(q/f'{name}-states.gif',save_all=True,append_images=frames[1:],duration=700,loop=0)
