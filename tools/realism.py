"""How photo-like is the light? python tools/realism.py picture... Real cafe photos measured: dark 25 to 49 %, colour 0.05 to 0.20"""
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB').resize((400, 500)), 'f4') / 255
    print(f"{f.split('/')[-1]:16} dark {100 * (a.mean(2) < .15).mean():4.0f} %   colour {(a.max(2) - a.min(2)).mean():.2f}   bright {100 * (a.mean(2) > .92).mean():4.0f} %")
