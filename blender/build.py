from cafe import *
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def img(n,alpha=False):
    im=bpy.data.images.load(f'./tex/{n}.png',check_existing=True); return im
mats={}
def material(name):
    if name in mats: return mats[name]
    tex,_,ro,me=MATS.get(name,(None,None,.9,0)); m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; bs=N['Principled BSDF']; bs.inputs['Roughness'].default_value=ro; bs.inputs['Metallic'].default_value=me
    at=N.new('ShaderNodeVertexColor'); at.layer_name='tint'; col=at.outputs[0]
    if tex:
        ti=N.new('ShaderNodeTexImage'); ti.image=img(tex); uv=N.new('ShaderNodeUVMap'); uv.uv_map='UV'; L.new(uv.outputs[0],ti.inputs[0])
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L.new(ti.outputs[0],mx.inputs[6]); L.new(at.outputs[0],mx.inputs[7]); col=mx.outputs[2]
        if name in('floor','stone','wood','wood_dark','plaster','clay','gtile','patt','fabric'):
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value={'gtile':.35,'fabric':.25}.get(name,.2); bp.inputs['Distance'].default_value=.004; L.new(ti.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],bs.inputs['Normal'])
        if name=='cane': L.new(ti.outputs[1],bs.inputs['Alpha'])
    L.new(col,bs.inputs['Base Color'])
    out=N['Material Output']
    if name in('lantern','bulb','street'):
        em=N.new('ShaderNodeEmission'); em.name='EM'; L.new(col,em.inputs[0]); em.inputs[1].default_value=0
        if name=='lantern':
            wm=N.new('ShaderNodeMix'); wm.name='WM'; wm.data_type='RGBA'; wm.blend_type='MULTIPLY'; wm.inputs[0].default_value=1; wm.inputs[7].default_value=(1,1,1,1); L.new(col,wm.inputs[6]); L.new(wm.outputs[2],em.inputs[0])
        if name=='street': L.new(em.outputs[0],out.inputs[0])
        else: ad=N.new('ShaderNodeAddShader'); L.new(bs.outputs[0],ad.inputs[0]); L.new(em.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],out.inputs[0])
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
for g in('S','B','L'): OB[g].visible_shadow=False
OB['S'].visible_diffuse=False; OB['S'].visible_glossy=True; OB['B'].visible_diffuse=False; OB['L'].visible_diffuse=False
# lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; WN=w.node_tree; bg=WN.nodes['Background']
lights={'day':[],'night':[]}
def light(mode,typ,name,loc,energy,col,**k):
    d=bpy.data.lights.new(name,typ); d.energy=energy; d.color=col
    rot=k.pop('rot',None); 
    for a,b in k.items(): setattr(d,a,b)
    o=bpy.data.objects.new(name,d); o.location=loc
    if rot is not None: o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector(rot).to_track_quat('-Z','Y')
    sc.collection.objects.link(o); lights[mode].append(o); return o
light('day','SUN','sun',(0,0,9),7.5,(1,.86,.66),angle=.02,rot=(.42,.80,-.66))
for c,ww in zip(WIN,WW): light('day','AREA','winfill',(c,-.35,1.6),120,(.88,.94,1),shape='RECTANGLE',size=ww,size_y=1.9,rot=(0,1,-.1))
light('day','AREA','door',(1.9,-.35,1.4),95,(.9,.95,1),shape='RECTANGLE',size=1.4,size_y=2.4,rot=(0,1,0))
warm=(1,.69,.40)
for i,(x,y,z,r,t) in enumerate(LAMPS):
    if t=='lantern': light('night','POINT','l',(x,y,z),6+62*r*r*2.2,warm,shadow_soft_size=r*.8); light('day','POINT','ld',(x,y,z),5+40*r*r,(1,.75,.48),shadow_soft_size=r*.8)
    elif t=='pend': light('night','SPOT','p',(x,y,z+.02),30,warm,shadow_soft_size=.04,spot_size=2.2,spot_blend=.6); light('day','SPOT','pd',(x,y,z+.02),16,(1,.75,.48),shadow_soft_size=.04,spot_size=2.2,spot_blend=.6)
    else: light('night','POINT','c',(x,y,z),2.2,(1,.5,.18),shadow_soft_size=.02)
for y in(3.9,4.8,5.7,6.6,7.2): light('night','AREA','fairy',(11.2,y,3.12),9,(1,.64,.32),shape='RECTANGLE',size=3.3,size_y=.1,rot=(0,0,-1))
light('night','AREA','books',(6.1,9.35,3.45),17,warm,shape='RECTANGLE',size=5.4,size_y=.06,rot=(0,.45,-1))
light('night','AREA','case',(1.8,4.3,1.48),4,(1,.8,.55),shape='RECTANGLE',size=.4,size_y=1.4,rot=(0,0,-1))
light('night','AREA','mural',(12.3,1.5,3.5),14,warm,shape='RECTANGLE',size=.1,size_y=1.8,rot=(.6,0,-1))
light('night','AREA','bbar',(.3,5.4,2.5),9,warm,shape='RECTANGLE',size=.06,size_y=4,rot=(-.2,0,-1))
light('night','SUN','moon',(0,0,9),.12,(.5,.65,1),angle=.05,rot=(.3,.6,-1))
def mode(m):
    for k,L in lights.items():
        for o in L: o.hide_render=(k!=m); o.hide_viewport=(k!=m)
    st=mats['street'].node_tree.nodes; st['EM'].inputs[1].default_value=1.6 if m=='day' else 1.1
    [n for n in st if n.type=='TEX_IMAGE'][0].image=img('street_'+m)
    mats['lantern'].node_tree.nodes['EM'].inputs[1].default_value=.25 if m=='day' else 1.35; mats['lantern'].node_tree.nodes['WM'].inputs[7].default_value=(1,1,1,1) if m=='day' else (1,.66,.27,1)
    mats['bulb'].node_tree.nodes['EM'].inputs[1].default_value=4 if m=='day' else 22
    if m=='day': bg.inputs[0].default_value=(.55,.72,1,1); bg.inputs[1].default_value=1.5
    else: bg.inputs[0].default_value=(.03,.06,.2,1); bg.inputs[1].default_value=.9
    sc.view_settings.exposure=EXPO[m]
EXPO={'day':.45,'night':.12}
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
sc.cycles.max_bounces=8; sc.cycles.diffuse_bounces=5; sc.cycles.glossy_bounces=3; sc.cycles.transparent_max_bounces=8; sc.cycles.sample_clamp_indirect=6; sc.cycles.caustics_reflective=False
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
def shot(name,m,loc,look,lens=22,res=(1280,720),spp=48):
    mode(m); cam.location=loc; cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y'); cam.data.lens=lens; cam.data.sensor_fit='AUTO'; cam.data.clip_start=.05
    sc.render.resolution_x,sc.render.resolution_y=res; sc.cycles.samples=spp; sc.render.filepath=f'./out/{name}.png'; bpy.ops.render.render(write_still=True)
