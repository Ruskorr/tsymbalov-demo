"""Package captured browser frames; does not touch source photographs or models."""
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[1]
qa = root / 'research/qa-assets-v2'
for kind in ['hero', 'selection', 'import', 'classic']:
    with Image.open(qa / f'{kind}-1440.png') as image:
        image.thumbnail((1000, 600))
        image.save(root / f'assets/scenes/{kind}-preview.webp', quality=90)
for kind in ['hero', 'selection', 'import', 'classic', 'sale', 'detailing', 'parts']:
    files = sorted((qa / 'frames').glob(f'{kind}-*.png'))
    if not files:
        continue
    frames = []
    for file in files:
        with Image.open(file) as im:
            im.thumbnail((640, 360))
            frames.append(im.convert('RGB').copy())
    frames[0].save(qa / f'{kind}-motion.gif', save_all=True, append_images=frames[1:], duration=500, loop=0, optimize=True)
    selected = [frames[round((len(frames)-1)*i/5)] for i in range(6)]
    sheet = Image.new('RGB', (960, 420), '#10151d')
    draw = ImageDraw.Draw(sheet)
    for i, im in enumerate(selected):
        im=im.copy();im.thumbnail((320,190));x=i%3*320;y=i//3*210
        sheet.paste(im,(x+(320-im.width)//2,y+20));draw.text((x+8,y+4),f'{kind}: frame {round((len(frames)-1)*i/5)}',fill='#c7d5e0')
    sheet.save(qa / f'{kind}-sequence.jpg', quality=88)
print('Updated four previews and seven GIF/sequence records.')

