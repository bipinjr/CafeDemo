import sys; from build_modern import *
import time
which=sys.argv[1]; m=sys.argv[2]; res=int(sys.argv[3]); spp=int(sys.argv[4])
for x in mats.values():
    bs=x.node_tree.nodes.get('Principled BSDF')
    if bs: bs.inputs['Metallic'].default_value=0
OB['G'].hide_render=True
mode(m); t=time.time()
ob=OB[which]; bpy.context.view_layer.objects.active=ob; ob.select_set(True)
b=sc.render.bake; b.use_pass_color=False; b.use_pass_direct=True; b.use_pass_indirect=True; b.margin=6; b.margin_type='EXTEND'
sc.cycles.samples=spp; sc.cycles.use_adaptive_sampling=False
if which in 'AF':
    me=ob.data; uv=me.uv_layers.new(name='LM'); me.uv_layers.active=uv
    for l in me.uv_layers: l.active_render=(l.name=='UV')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=.9,island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=5/res/1.0,shape_method='AABB' if which=='F' else 'CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT'); 
    a=np.zeros(len(me.loops)*2,'f'); me.uv_layers['LM'].data.foreach_get('uv',a); np.save(f'bkm/{which}_lm.npy',a.reshape(-1,2)); print('uv',time.time()-t,a.min(),a.max(),flush=True)
    im=bpy.data.images.new('bk',res,res,float_buffer=True,is_data=True)
    for s in ob.material_slots:
        N=s.material.node_tree.nodes; n=N.new('ShaderNodeTexImage'); n.image=im; N.active=n
    b.target='IMAGE_TEXTURES'
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},uv_layer='LM')
    p=np.empty(res*res*4,'f'); im.pixels.foreach_get(p); np.save(f'bkm/{which}_{m}.npy',p.reshape(res,res,4)[...,:3].astype('f2'))
else:
    me=ob.data; c=me.color_attributes.new('bk','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=c
    b.target='VERTEX_COLORS'; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
    p=np.empty(len(me.loops)*4,'f'); c=me.color_attributes['bk']; c.data.foreach_get('color',p); np.save(f'bkm/{which}_{m}.npy',p.reshape(-1,4)[:,:3].astype('f2'))
print(which,m,time.time()-t,flush=True)
