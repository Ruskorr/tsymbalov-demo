from PIL import Image,ImageDraw
from pathlib import Path
root=Path('.'); ids=['hero','selection','import','sale','classic','detailing','parts'];sheet=Image.new('RGB',(1050,840),'#11151a');d=ImageDraw.Draw(sheet)
for i,k in enumerate(ids):
 im=Image.open(root/'research/screenshots'/('final-'+k+'.png')).convert('RGB'); im.thumbnail((960,600));im.save(root/'assets/scenes'/(k+'-preview.webp'),quality=91)
 im.thumbnail((350,250)); x=(i%3)*350;y=(i//3)*280;sheet.paste(im,(x,y+25));d.text((x+8,y+8),k,fill='white')
sheet.save(root/'research/screenshots/final-scenes-sheet.jpg',quality=90)
