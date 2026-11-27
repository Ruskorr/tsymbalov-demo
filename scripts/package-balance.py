from PIL import Image,ImageDraw
from pathlib import Path
q=Path('research/qa-balance');out=Image.new('RGB',(1200,720),'#10151d');d=ImageDraw.Draw(out)
for i,k in enumerate(['selection','import','classic','sale','detailing','parts']):
 im=Image.open(q/f'{k}-1440.png');im.thumbnail((400,320));x=i%3*400;y=i//3*360;out.paste(im,(x,y+30));d.text((x+10,y+10),k,fill='#a7bfd3')
out.save(q/'six-directions.jpg',quality=95)
for k in ['hero','selection','import','classic']:
 im=Image.open(q/f'{k}-1440.png');im.thumbnail((1000,600));im.save(f'assets/scenes/{k}-preview.webp',quality=90)
