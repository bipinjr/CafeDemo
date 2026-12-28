import sys
from cafe import *
import build as BB
import prim
from build import sc,mats,cam
bpy=BB.bpy
k=sys.argv[1]
for o in list(bpy.data.objects):
    if o.type in('MESH','LIGHT'): bpy.data.objects.remove(o)
prim.B.clear(); B_=prim.B
def mat(name,col,rough=.6,bump=0,scale=60,col2=None,sss=0,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Base Color'].default_value=(*col,1); p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.02,.012,.006); p.inputs['Subsurface Scale'].default_value=.4
    tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6; L.new(tc.outputs['Object'],n.inputs['Vector'])
    if bump: bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
    if col2: r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*col2,1); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color'])
    mats[name]=m; MATS[name]=(None,(1,1),rough,0); return name
h=hexc
brown=mat('crust',h('b9722c'),.55,.5,70,h('e2a452'),.1); bread=mat('bread',h('f0cf93'),.8,.7,140,h('fae6bf'),.2); syr=mat('syrup',h('8a3b0c'),.06,0); cream=mat('cream',h('fff6e6'),.45,.12,30,None,.3); cera=mat('cera',h('f4ede0'),.12); choco=mat('choco',h('3c1c10'),.5,.5,120,h('5a2d18')); spon=mat('sponge',h('f2d28c'),.85,.8,150,h('fbe7b4'),.2); berry=mat('berry',h('a8142a'),.18,.3,240); blue=mat('blue',h('2b2f5e'),.4,.1,200); br=mat('br',h('d9a04a'),.22,0,60,None,0,1); cof=mat('cof',h('b27a44'),.35,.2,90,h('e6c08e')); leaf=mat('lf',h('2f7a3c'),.35,.15,50,h('5a9d48')); pink=mat('pinkc',h('e9a9a0'),.5,.15,40,None,.3)
froth=mat('froth',h('e7c79a'),.45,.2,90,h('f7e6c8'),.2)
def lat(m,prof,n=64,M=None): 
    P=[]; 
    for i in range(len(prof)-1): P+=[prof[i]]
    lathe('V',m,prof,n,W3,M,cap=False)
def rb(m,sx,sy,sz,r,M,n=5): V,F=rbox(sx,sy,sz,r,n,4); emit('V',m,V,F,W3,M,smooth=True)
def ball(m,r,M,sq=1): lathe('V',m,[(r*math.sin(t),-r*sq*math.cos(t)) for t in np.linspace(0,pi,14)],22,W3,M,cap=False)
def plate(R_=1.35,col=cera): lat(col,[(0,.0),(R_*.55,0),(R_*.6,.03),(R_*.95,.13),(R_,.15),(R_*.995,.17),(R_*.94,.16),(R_*.62,.07),(R_*.55,.05),(0,.05)],96)
def mint(x,y,z): 
    for a in(0,2.1,4.2): leafblade('V',(x,y,z),a,.6,.26,.09,h('4f9a4a'),1,8,.35)
if k=='1':
    plate()
    V=[];n=26
    for s in(-1,1):
        for i in range(n): t=i/(n-1); V.append((-1.15+2.3*t,s*.42*math.sin(pi*(t*.96+.02))**.55,.12+.05*math.cos(t*9)+(.10*abs(t-.5)*2)**2*4))
    V+= [(-1.15+2.3*i/(n-1),0,.085+(.10*abs(i/(n-1)-.5)*2)**2*4) for i in range(n)]
    emit('V',leaf,V,[(i,i+1,2*n+i+1,2*n+i) for i in range(n-1)]+[(2*n+i,2*n+i+1,n+i+1,n+i) for i in range(n-1)],W3,T(0,0,.03,.5),smooth=True)
    for i in range(3): M=T(-.16+.16*i,.02*i,.27+i*.215,.25+.3*i,ry=-.06*i); rb(brown,1.06,.94,.2,.09,M); rb(bread,1.075,.9,.11,.05,M)
    lat(syr,[(0,.02),(.26,.018),(.33,0),(.35,-.03)],40,T(.18,.04,.83)); 
    for a,l in((.4,.42),(2.4,.3),(4.2,.36),(5.4,.3)): tube('V',syr,[(.18+.3*math.cos(a),.04+.3*math.sin(a),.83),(.18+.5*math.cos(a),.04+.44*math.sin(a),.79),(.18+.56*math.cos(a),.04+.5*math.sin(a),.79-l)],.045,10,r2=.055)
    ball(cream,.2,T(.14,.06,.95),.8)
    for x,y,z in((.36,-.12,.92),(-.06,-.16,.93),(.3,.26,.93),(.75,-.55,.2),(.9,-.3,.22)): ball(berry,.095,T(x,y,z),1.15)
    for x,y,z in((.1,-.27,.9),(.62,-.7,.19),(-.12,.18,.92)): ball(blue,.075,T(x,y,z),.95)
    mint(.16,.08,1.08)
if k=='2':
    lat(br,[(0,.02),(.7,.02),(.78,.06),(.92,.42),(1.0,.45),(1.0,.48),(.9,.47),(.75,.1),(0,.08)],96); lat(cof,[(0,.17),(.77,.17)],64)
    lat(br,[(0,.1),(.4,.1),(.42,.14),(.56,1.42),(.66,1.46),(.66,1.49),(.54,1.47),(.41,.2),(0,.2)],96)
    lat(cof,[(0,1.36),(.53,1.36)],64)
    for i in range(170): a=i*2.4; q=.5*math.sqrt(i/170); ball(froth,R(.022,.055),T(q*math.cos(a),q*math.sin(a),1.385+.05*(1-q*1.6)),.6)
if k=='3':
    plate()
    rb(spon,1.0,.92,.6,.05,T(0,0,.37)); rb(cream,1.04,.96,.17,.07,T(0,0,.71)); lat(cream,[(0,.055),(.8,.055),(.92,.075),(.97,.07)],64)
    for x,y,s in((-.22,.16,1),(.2,-.1,.9)): 
        for j in range(4): lat(cream,[(.17*s*(1-j*.23),0),(.2*s*(1-j*.23),.04),(.14*s*(1-j*.25),.085)],40,T(x,y,.77+j*.066))
    for x,y,z in((.2,-.1,1.05),(-.36,-.28,.87),(.38,.3,.87),(.9,-.5,.18)): ball(berry,.1,T(x,y,z),1.1)
    for i in range(70): x,y=R(-.45,.45),R(-.42,.42); rb(bread,.07,.02,.008,.003,T(x,y,.805,R(0,6),rx=R(-.4,.4)),1)
    mint(-.2,.2,1.05)
if k=='4':
    lat(cera,[(.45,-.45),(.5,-.43),(.16,-.32),(.13,-.1),(.3,-.02),(1.2,0),(1.28,.03),(1.28,.06),(1.18,.045),(0,.045)],96)
    z=.045
    for c_,hh in((choco,.24),(pink,.08),(choco,.24),(pink,.08),(choco,.24)): lat(c_,[(0,z),(.84,z),(.86,z+.02),(.86,z+hh-.02),(.84,z+hh),(0,z+hh)],80); z+=hh
    lat(cream,[(.86,z-.06),(.9,z-.02),(.88,z+.06),(.8,z+.09),(0,z+.09)],80)
    for i in range(16): 
        a=i*2*pi/16; L_=[.3,.18,.42,.24][i%4]; tube('V',cream,[(.84*math.cos(a),.84*math.sin(a),z+.03),(.9*math.cos(a),.9*math.sin(a),z-.02),(.9*math.cos(a),.9*math.sin(a),z-L_)],.07,12,r2=.06); ball(cream,.066,T(.9*math.cos(a),.9*math.sin(a),z-L_),1)
    for i in range(38): a=i*2.4; q=.62*math.sqrt(i/38); ball(berry if i%3 else blue,.1 if i%3 else .08,T(q*math.cos(a),q*math.sin(a),z+.15+.08*(1-q)),1.1)
    mint(0,0,z+.28)
BB.OB.clear(); BB.build()
w=sc.world.node_tree.nodes['Background']; w.inputs[0].default_value=(1,.93,.84,1); w.inputs[1].default_value=.75
def L(loc,e,col,s):
    d=bpy.data.lights.new('x','AREA'); d.energy=e; d.color=col; d.size=s; o=bpy.data.objects.new('x',d); o.location=loc; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector((0,0,.4))-Vector(loc)).to_track_quat('-Z','Y'); sc.collection.objects.link(o)
L((-3,-2.4,3.6),330,(1,.86,.66),1.2); L((3.2,2.4,2.4),190,(1,.8,.6),1.6); L((2.5,-3.5,1.4),45,(.85,.9,1),2.5)
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.exposure=-.35
cam.data.type='PERSP'; d=dict(zip('1234',(5.6,4.6,5.2,5.9)))[k]; tz=dict(zip('1234',(.4,.72,.42,.45)))[k]
cam.location=(0,-d*math.cos(.62),tz+d*math.sin(.62)); cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=(Vector((0,0,tz))-cam.location).to_track_quat('-Z','Y'); cam.data.lens=58; cam.data.sensor_width=36
sc.render.resolution_x=sc.render.resolution_y=640; sc.cycles.samples=40; sc.render.filepath=f'./out/dish-{k}.png'; bpy.ops.render.render(write_still=True)
