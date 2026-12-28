"""Pictures for the ideas page. Re-run after new renders: python3 ~/w/ideas/make_img.py
Uses the final st-*.png when it exists, else the low-res lo-*.png, else an earlier test render."""
from pathlib import Path
from PIL import Image, ImageOps
OUT, IMG = Path.home() / 'w/out', Path(__file__).parent / 'img'
# page name: (render name, last fallback, size)
PICS = {
    'day-wide': ('wide-day', 'hero_day.png', (1280, 720)),
    'day-tall': ('tall-day', None, (270, 480)),
    'night-tall': ('tall-night', None, (270, 480)),
    'courtyard-tall': ('court-day', None, (270, 480)),
    'swing-tall': ('swing-day', None, (270, 480)),
    'counter-tall': ('counter-day', None, (270, 480)),
    'window-wide': ('window-day', 'window_day.png', (480, 270)),
}
IMG.mkdir(exist_ok=True)
for name, (render, spare, size) in PICS.items():
    src = next((p for p in (OUT / f'st-{render}.png', OUT / f'lo-{render}.png', OUT / (spare or '-')) if p.is_file()), None)
    if not src:
        print('MISSING', name); continue
    ImageOps.fit(Image.open(src).convert('RGB'), size, Image.LANCZOS).save(IMG / f'{name}.webp', quality=80, method=6)
    print(f'{name}.webp from {src.name}, {(IMG / f"{name}.webp").stat().st_size // 1024} KB')
