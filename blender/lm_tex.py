# surface pictures, evening/day surroundings and the two fallback stills for the viewer
import os,sys,numpy as np
from PIL import Image,ImageFilter
O='../pages/view/3d/'; os.makedirs(O,exist_ok=True); T='./tex/'
S=dict(floor=1024,patt=1024,stone=1024,plaster=1024,clay=1024,gtile=512,wood=1024,wood_dark=1024,fabric=512,cane=256,terrazzo=512,mural=1024,sign=768,board=768,street_day=1024,street_night=1024)
for n,s in S.items():
    im=Image.open(T+n+'.png'); a=im.mode in('RGBA','LA') and n=='cane'; im=im.convert('RGBA' if a else 'RGB'); w,h=im.size; k=min(1,s/max(w,h)); im=im.resize((round(w*k),round(h*k)),Image.LANCZOS); im.save(O+n+'.webp',quality=90,method=6); print(n,w,h,im.size,os.path.getsize(O+n+'.webp')>>10)
for m,mx in(('day',6.),('night',3.)):
    f=f'./bk/env_{m}.exr'
    if os.path.exists(f):
        import bpy; r=bpy.data.images.load(f); r.colorspace_settings.is_data=True; w,h=r.size; p=np.empty(w*h*r.channels,'f4'); r.pixels.foreach_get(p); e=p.reshape(h,w,-1)[::-1,:,:3]
        a=(np.clip(e/mx,0,1)**(1/3)*255).round().astype('u1'); im=Image.fromarray(a)
    else:
        print('STAND-IN env',m); im=Image.open(f'./out/hero_{m}.png').convert('RGB').resize((512,512)).filter(ImageFilter.GaussianBlur(6)); w=Image.new('RGB',(1024,512)); w.paste(im,(0,0)); w.paste(im.transpose(0),(512,0)); im=w.point(lambda v:int((v/255)**.75*(150 if m=='day' else 130)))
    im.resize((1024,512)).save(O+f'env_{m}.webp',quality=82,method=6)
    for c in(f'st-wide-{m}',f'hero_{m}'):
        if os.path.exists(f'./out/{c}.png'): Image.open(f'./out/{c}.png').convert('RGB').save(O+f'still-{m}.webp',quality=82,method=6); print('still',c); break
print('total KB',sum(os.path.getsize(O+f) for f in os.listdir(O))>>10)
