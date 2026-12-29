"""What the shiny things in the modern cafe reflect, by day and by night, and its surface pictures -> ../pages/site/room"""
from build_modern import *
import numpy as np
from PIL import Image
O = '../pages/site/room/'
cam.data.type = 'PANO'; cam.data.panorama_type = 'EQUIRECTANGULAR'; sc.view_settings.view_transform = 'Standard'
for m, mx in (('day', 6.), ('night', 3.)):
    mode(m); sc.view_settings.exposure = 0; cam.location = (5.2, 4.4, 1.6); cam.rotation_mode = 'XYZ'; cam.rotation_euler = (pi / 2, 0, 0)
    f = os.path.abspath(f'bkm/env_{m}.exr'); sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.resolution_percentage = 100; sc.cycles.samples = 64; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.filepath = f; bpy.ops.render.render(write_still=True)
    r = bpy.data.images.load(f); r.colorspace_settings.is_data = True; w, h = r.size; p = np.empty(w * h * r.channels, 'f4'); r.pixels.foreach_get(p); e = p.reshape(h, w, -1)[::-1, :, :3]
    Image.fromarray((np.clip(e / mx, 0, 1) ** (1 / 3) * 255).round().astype('u1')).save(O + f'env_{m}.webp', quality=84, method=6)
for n, s in dict(cement=1024, conc=1024, paver=1024, tile=512, ash=1024, terrazzo=512, fabric=512, mboard=1024).items():
    im = Image.open(f'tex/{n}.png').convert('RGB'); w, h = im.size; k = min(1, s / max(w, h)); im.resize((round(w * k), round(h * k)), Image.LANCZOS).save(O + n + '.webp', quality=88, method=6)
