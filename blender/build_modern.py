import os
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from modern import *
sc=bpy.context.scene
def img(n,alpha=False):
    im=bpy.data.images.load(os.path.abspath(f'tex/{n}.png'),check_existing=True); return im
mats={}
def material(name):
    if name in mats: return mats[name]
    tex,_,ro,me=MATS.get(name,(None,None,.9,0)); m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; bs=N['Principled BSDF']; bs.inputs['Roughness'].default_value=ro; bs.inputs['Metallic'].default_value=me
    at=N.new('ShaderNodeVertexColor'); at.layer_name='tint'; col=at.outputs[0]
    if tex:
        ti=N.new('ShaderNodeTexImage'); ti.image=img(tex); uv=N.new('ShaderNodeUVMap'); uv.uv_map='UV'; L.new(uv.outputs[0],ti.inputs[0])
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L.new(ti.outputs[0],mx.inputs[6]); L.new(at.outputs[0],mx.inputs[7]); col=mx.outputs[2]
        if name in('cement','conc','paver','tile','ash','fabric'):
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value={'tile':.35,'fabric':.25}.get(name,.2); bp.inputs['Distance'].default_value=.004; L.new(ti.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],bs.inputs['Normal'])
        if name=='cane': L.new(ti.outputs[1],bs.inputs['Alpha'])
    L.new(col,bs.inputs['Base Color'])
    out=N['Material Output']
    if name in('neon','bulb'):
        em=N.new('ShaderNodeEmission'); em.name='EM'; L.new(col,em.inputs[0]); em.inputs[1].default_value=0
        if 1: ad=N.new('ShaderNodeAddShader'); L.new(bs.outputs[0],ad.inputs[0]); L.new(em.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],out.inputs[0])
    if name=='glass':
        tr=N.new('ShaderNodeBsdfTransparent'); gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.02; mi=N.new('ShaderNodeMixShader'); mi.inputs[0].default_value=.08; L.new(tr.outputs[0],mi.inputs[1]); L.new(gl.outputs[0],mi.inputs[2]); L.new(mi.outputs[0],out.inputs[0])
    mats[name]=m; return m
OB={}
def build():
    groups={}
    for (g,m),b in B.items(): groups.setdefault(g,[]).append((m,b))
    for g,L in groups.items():
        V=[];F=[];UVs=[];TI=[];MI=[];SM=[];o=0; ms=[]
        for k,(m,b) in enumerate(L):
            ms.append(m); v=np.concatenate(b['v']); V.append(v)
            F+= [tuple(i+o for i in f) for f in b['f']]; UVs+= b['uv']; TI+=b['t']; MI+=[k]*len(b['f']); SM+=b['s']; o+=len(v)
        V=np.concatenate(V); me=bpy.data.meshes.new(g); me.from_pydata(V.tolist(),[],F); 
        assert len(me.polygons)==len(F),g
        for m in ms: me.materials.append(material(m))
        me.polygons.foreach_set('material_index',MI); me.polygons.foreach_set('use_smooth',SM)
        uv=me.uv_layers.new(name='UV'); uv.data.foreach_set('uv',np.array([c for f in UVs for c in f],'f').ravel())
        ca=me.color_attributes.new('tint','BYTE_COLOR' if 0 else 'FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',np.array([(*t,1) for t,f in zip(TI,F) for _ in f],'f').ravel())
        me.update(); ob=bpy.data.objects.new(g,me); sc.collection.objects.link(ob); OB[g]=ob
        if g!='A': 
            bpy.context.view_layer.objects.active=ob; ob.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.7,keep_sharp_edges=True) if hasattr(bpy.ops.object,'shade_smooth_by_angle') else None; ob.select_set(False)
        print(g,len(V),len(F),ms)
build()
OB['B'].visible_shadow=False; OB['B'].visible_diffuse=False
# lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; WN=w.node_tree; bg=WN.nodes['Background']
lights={'day':[],'night':[]}
def light(mode,typ,loc,energy,col,**k):
    d=bpy.data.lights.new('l',typ); d.energy=energy; d.color=col; rot=k.pop('rot',None)
    for a,b in k.items(): setattr(d,a,b)
    o=bpy.data.objects.new('l',d); o.location=loc
    if rot is not None: o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector(rot).to_track_quat('-Z','Y')
    sc.collection.objects.link(o); lights[mode].append(o)
light('day','SUN',(0,0,9),5.2,(1,.90,.76),angle=.018,rot=(-.62,.60,-.72))
warm=(1,.74,.46); pink=(1,.12,.38); blue=(.20,.34,1)
for x,y,z,r,t in LAMPS:
    if t=='globe': light('night','POINT',(x,y,z),20 if r>.12 else 15,warm,shadow_soft_size=r)
    else: light('night','AREA',(x,y,z-.03),26,(1,.80,.58),shape='RECTANGLE',size=5.4,size_y=.05,rot=(0,0,-1))
light('night','AREA',(.12,2.5,2.35),95,pink,shape='RECTANGLE',size=2.6,size_y=.6,rot=(1,0,-.15))
light('night','AREA',(.3,2.5,.05),7,pink,shape='RECTANGLE',size=2.4,size_y=.1,rot=(1,0,0))
for y in(4.6,6.0,7.4,8.8): light('night','AREA',(11.1,y,3.15),7,(1,.70,.38),shape='RECTANGLE',size=3.4,size_y=.08,rot=(0,0,-1))
light('night','SPOT',(11.0,6.0,.5),90,(1,.45,.62),shadow_soft_size=.05,spot_size=1.5,spot_blend=.8,rot=(0,.35,1)); light('night','SPOT',(11.7,7.6,.5),60,(1,.5,.6),shadow_soft_size=.05,spot_size=1.6,spot_blend=.8,rot=(-.25,-.25,1))
light('night','AREA',(12.7,6.6,.42),9,blue,shape='RECTANGLE',size=.1,size_y=6,rot=(-.2,0,1))
light('night','AREA',(3.7,9.85,1.6),11,warm,shape='RECTANGLE',size=5.2,size_y=.05,rot=(0,-.2,-1)); light('night','AREA',(8.2,9.8,2.2),7,warm,shape='RECTANGLE',size=1.6,size_y=.05,rot=(0,-.2,-1))
light('night','AREA',(9.4,-.5,3.9),14,pink,shape='RECTANGLE',size=6.5,size_y=.2,rot=(0,-.4,-1)); light('night','AREA',(4.1,6.85,.1),8,pink,shape='RECTANGLE',size=5.4,size_y=.05,rot=(0,-1,-.3))
light('night','SUN',(0,0,9),.16,(.42,.52,1),angle=.08,rot=(-.5,.5,-1))
def mode(m):
    for k,L in lights.items():
        for o in L: o.hide_render=(k!=m); o.hide_viewport=(k!=m)
    mats['bulb'].node_tree.nodes['EM'].inputs[1].default_value=.6 if m=='day' else 8; mats['neon'].node_tree.nodes['EM'].inputs[1].default_value=.4 if m=='day' else 7
    if m=='day': bg.inputs[0].default_value=(.62,.76,1,1); bg.inputs[1].default_value=.95
    else: bg.inputs[0].default_value=(.05,.055,.16,1); bg.inputs[1].default_value=.55
    sc.view_settings.exposure=EXPO[m]
EXPO={'day':0,'night':.35}
sc.render.engine='CYCLES'
_p=bpy.context.preferences.addons['cycles'].preferences; _p.compute_device_type='OPTIX'; _p.get_devices()
for _d in _p.devices: _d.use=_d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
sc.cycles.max_bounces=8; sc.cycles.diffuse_bounces=5; sc.cycles.glossy_bounces=3; sc.cycles.transparent_max_bounces=8; sc.cycles.sample_clamp_indirect=6; sc.cycles.caustics_reflective=False
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
def shot(name,m,loc,look,lens=22,res=(1280,720),spp=48):
    mode(m); cam.location=loc; cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y'); cam.data.lens=lens; cam.data.sensor_fit='AUTO'; cam.data.clip_start=.05
    sc.render.resolution_x,sc.render.resolution_y=res; sc.cycles.samples=spp; sc.render.filepath=os.path.abspath(f'out/{name}.png'); bpy.ops.render.render(write_still=True)
