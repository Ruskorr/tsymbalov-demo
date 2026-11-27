from PIL import Image,ImageDraw
from pathlib import Path
q=Path('research/qa-precision');out=Image.new('RGB',(1200,720),'#10151d');d=ImageDraw.Draw(out)
for i,k in enumerate(['selection','import','classic','sale','detailing','parts']):
 im=Image.open(q/f'{k}-1440.png');im.thumbnail((400,320));x=i%3*400;y=i//3*360;out.paste(im,(x,y+30));d.text((x+10,y+10),k,fill='#a7bfd3')
out.save(q/'six-directions.jpg',quality=95)
for k in ['hero','selection','import','classic']:
 im=Image.open(q/f'{k}-1440.png');im.thumbnail((1000,600));im.save(f'assets/scenes/{k}-preview.webp',quality=90)


if (q/'record-0.5.png').exists():
 out=Image.new('RGB',(1200,450),'#101318');d=ImageDraw.Draw(out)
 for i,t in enumerate([.5,2,4.25,4.66,5.3,6.4,7.6,10.9,11.9,19.2]):
  im=Image.open(q/f'record-{t}.png');im.thumbnail((240,190));x=i%5*240;y=i//5*225;out.paste(im,(x,y+25));d.text((x+10,y+8),str(t)+'s',fill='white')
 out.save(q/'recording-frames.jpg',quality=94)
out=Image.new('RGB',(1200,800),'#101318');d=ImageDraw.Draw(out)
for i,(w,state) in enumerate([(1440,'pause'),(1440,'stop'),(390,'pause'),(390,'stop')]):
 im=Image.open(q/f'hero-{w}-{state}.png');im.thumbnail((600,360));x=i%2*600;y=i//2*400;out.paste(im,(x+(600-im.width)//2,y+30));d.text((x+10,y+8),f'{w}px {state}',fill='white')
out.save(q/'porsche-stops.jpg',quality=94)
