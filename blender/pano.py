from build import *
import sys
cam.data.type='PANO'; cam.data.panorama_type='EQUIRECTANGULAR'; sc.view_settings.view_transform='Raw' if 0 else 'Standard'
try: sc.view_settings.look='None'
except: pass
for m in('day','night'):
    mode(m); sc.view_settings.exposure=0; cam.location=(5.6,3.7,1.5); cam.rotation_mode='XYZ'; cam.rotation_euler=(pi/2,0,0)
    sc.render.resolution_x,sc.render.resolution_y=1024,512; sc.cycles.samples=48; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath=f'./bk/env_{m}.exr'; bpy.ops.render.render(write_still=True)
